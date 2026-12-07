import { db, requireUid, serverNow } from "../firebase";
import { roomTx } from "../roomService";
import { ref, set, get, update } from "firebase/database";

export const TURN_SECONDS = 45;

export const BOARD_SIZE = 19;
export const WIN_COUNT  = 5;

export const MODE_FREE  = "free";
export const MODE_BLOCK = "block";

const EMPTY = 0;

// ─── WIN DETECTION ────────────────────────────────────────────────────────────
export function checkWin(board, row, col, player, mode) {
  const DIRS = [[0,1],[1,0],[1,1],[1,-1]];
  for (const [dr, dc] of DIRS) {
    const result = countLine(board, row, col, dr, dc, player);
    if (mode === MODE_FREE) {
      if (result.count >= WIN_COUNT) return true;
    } else {
      if (result.count >= WIN_COUNT && result.openEnds >= 1) return true;
    }
  }
  return false;
}

function countLine(board, row, col, dr, dc, player) {
  let count = 1;
  let openEnds = 0;

  let r = row + dr, c = col + dc;
  while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
    count++; r += dr; c += dc;
  }
  if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && isEmptyCell(board[r][c])) openEnds++;

  r = row - dr; c = col - dc;
  while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
    count++; r -= dr; c -= dc;
  }
  if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && isEmptyCell(board[r][c])) openEnds++;

  return { count, openEnds };
}

function isEmptyCell(val) {
  return !val || val === EMPTY;
}

export function emptyBoard() {
  return Array(BOARD_SIZE * BOARD_SIZE).fill(EMPTY);
}

export function flatToGrid(flat) {
  const grid = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    grid.push(flat.slice(r * BOARD_SIZE, (r + 1) * BOARD_SIZE));
  }
  return grid;
}

export function cellIdx(row, col) {
  return row * BOARD_SIZE + col;
}

// ─── ROOM OPERATIONS ─────────────────────────────────────────────────────────
function genRoomId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export async function createCaroRoom(hostName, mode, opts = {}) {
  const uid = requireUid();
  const roomId = genRoomId();
  await set(ref(db, `rooms/${roomId}`), {
    status: "waiting",
    members: { [uid]: true },
    gameType: "caro",
    players: {
      player1: { name: hostName, avatar: opts.avatar || "", score: 0, online: true },
    },
    caro: { mode },
    createdAt: Date.now(),
  });
  return roomId;
}

export async function joinCaroRoom(roomId, playerName, opts = {}) {
  const uid = requireUid();
  // Transaction: 2 người cùng vào lúc phòng còn 1 chỗ → chỉ 1 người được ghế
  // player2 (trước đây cả 2 cùng ghi đè, cả 2 đều tưởng mình là player2).
  let error = "Phòng không tồn tại!";
  const ok = await roomTx(roomId, (room, commit) => {
    if (room.status === "playing") { error = "Game đang diễn ra!"; return; }
    if (room.status === "dissolved") { error = "Phòng đã đóng!"; return; }
    if (room.gameType !== "caro") { error = "Phòng này không phải caro!"; return; }
    if (room.players?.player2) { error = "Phòng đã đầy (2/2)!"; return; }
    commit({
      [`members/${uid}`]: true,
      "players/player2": { name: playerName, avatar: opts.avatar || "", score: 0, online: true },
      status: "ready",
    });
  });
  if (!ok) throw new Error(error);
  return "player2";
}

function roundUpdates(room) {
  const roles = Object.keys(room.players || {}).sort();
  const roundNumber = (room.caro?.roundNumber ?? 0) + 1;
  const swap = roundNumber % 2 === 0;

  const symbols = {};
  roles.forEach((r, i) => {
    const base = i % 2 === 0 ? "X" : "O";
    symbols[r] = swap ? (base === "X" ? "O" : "X") : base;
  });
  const firstRole = roles.find(r => symbols[r] === "X") ?? roles[0];

  return {
    status: "playing",
    "caro/board": emptyBoard(),
    "caro/currentTurn": firstRole,
    "caro/symbols": symbols,
    "caro/winner": null,
    "caro/winnerRole": null,
    "caro/timeoutLoser": null, // trước đây không xoá → nhãn "hết giờ" dính sang các ván sau
    "caro/moveCount": 0,
    "caro/lastMove": null,
    "caro/moveHistory": [],
    "caro/roundOver": false,
    "caro/rematch": null,
    "caro/undoRequest": null,
    "caro/roundNumber": roundNumber,
    "caro/turnStartedAt": serverNow(),
  };
}

export async function startCaroGame(roomId) {
  return roomTx(roomId, (room, commit) => {
    if (room.status === "playing") return; // bấm 2 lần không mở 2 ván
    if (Object.keys(room.players || {}).length < 2) return;
    commit(roundUpdates(room));
  });
}

/*
 * Mọi thao tác dưới đây chạy trong transaction (roomTx): đọc bàn cờ mới nhất,
 * kiểm tra lượt, rồi ghi. Trước đây get() rồi update(): bấm nhanh 2 ô → quân
 * thứ nhất biến mất; nước đi và hết giờ cùng lúc → cộng điểm 2 lần.
 */
export async function makeMove(roomId, playerRole, row, col) {
  return roomTx(roomId, (room, commit) => {
    const caro = room.caro;
    if (room.status !== "playing" || !caro || caro.roundOver) return;
    if (caro.currentTurn !== playerRole) return;
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;

    const idx = cellIdx(row, col);
    const boardRaw = caro.board ?? [];
    if (!isEmptyCell(boardRaw[idx])) return;

    const symbol = caro.symbols[playerRole];
    const newBoard = Array(BOARD_SIZE * BOARD_SIZE).fill(EMPTY);
    for (let i = 0; i < newBoard.length; i++) {
      if (!isEmptyCell(boardRaw[i])) newBoard[i] = boardRaw[i];
    }
    newBoard[idx] = symbol;

    const won = checkWin(flatToGrid(newBoard), row, col, symbol, caro.mode ?? MODE_FREE);
    const roles = Object.keys(room.players).sort();
    const nextRole = roles[(roles.indexOf(playerRole) + 1) % roles.length];
    const newHistory = [...(caro.moveHistory ?? []), { row, col, role: playerRole, symbol }];
    const isDraw = !won && newBoard.every(v => !isEmptyCell(v));

    const updates = {
      "caro/board": newBoard,
      "caro/lastMove": { row, col, role: playerRole },
      "caro/moveCount": newHistory.length,
      "caro/moveHistory": newHistory,
      "caro/undoRequest": null, // xóa request cũ nếu có khi đi nước mới
    };
    if (won) {
      updates["caro/winner"] = symbol;
      updates["caro/winnerRole"] = playerRole;
      updates["caro/roundOver"] = true;
      updates[`players/${playerRole}/score`] = (room.players[playerRole]?.score ?? 0) + 1;
    } else if (isDraw) {
      updates["caro/winner"] = "draw";
      updates["caro/roundOver"] = true;
    } else {
      updates["caro/currentTurn"] = nextRole;
      updates["caro/turnStartedAt"] = serverNow();
    }
    commit(updates);
  });
}

/**
 * Hết giờ → người đang tới lượt thua ván. Bất kỳ client nào cũng gọi được (người
 * kia rớt mạng thì client còn lại xử lý — trước đây chỉ người hết giờ tự xử, nên
 * họ thoát là game đứng mãi). turnKey = turnStartedAt client đã thấy: chỉ xử lý
 * đúng lượt đó, gọi trùng không cộng điểm 2 lần.
 */
export async function timeoutCaroTurn(roomId, loserRole, turnKey) {
  return roomTx(roomId, (room, commit) => {
    const caro = room.caro;
    if (room.status !== "playing" || !caro || caro.roundOver) return;
    if (caro.currentTurn !== loserRole || caro.turnStartedAt !== turnKey) return;
    if (serverNow() - turnKey < (TURN_SECONDS - 1) * 1000) return; // chưa hết giờ thật
    const winRole = Object.keys(room.players).find(r => r !== loserRole);
    if (!winRole) return;
    commit({
      "caro/winner": caro.symbols?.[winRole] ?? "X",
      "caro/winnerRole": winRole,
      "caro/roundOver": true,
      "caro/timeoutLoser": loserRole,
      "caro/undoRequest": null,
      [`players/${winRole}/score`]: (room.players[winRole]?.score ?? 0) + 1,
    });
  });
}

// ─── UNDO ─────────────────────────────────────────────────────────────────────

// Người đang chờ (không phải lượt mình) gửi yêu cầu đi lại
export async function requestUndo(roomId, playerRole) {
  return roomTx(roomId, (room, commit) => {
    const caro = room.caro;
    if (!caro || caro.roundOver || caro.undoRequest || caro.currentTurn === playerRole) return;
    if (!(caro.moveHistory ?? []).some(m => m.role === playerRole)) return;
    commit({ "caro/undoRequest": playerRole });
  });
}

// Đối thủ phản hồi: accept=true thì xóa nước cuối của requester, trả lượt về
export async function respondUndo(roomId, responderRole, accept) {
  return roomTx(roomId, (room, commit) => {
    const caro = room.caro;
    const requester = caro?.undoRequest;
    if (!caro || !requester || requester === responderRole) return;
    // ván đã kết thúc (vd. vừa hết giờ) → chỉ xoá yêu cầu, không dựng lại bàn cờ
    if (!accept || caro.roundOver) { commit({ "caro/undoRequest": null }); return; }

    const history = caro.moveHistory ?? [];
    let removedIdx = -1;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === requester) { removedIdx = i; break; }
    }
    if (removedIdx === -1) { commit({ "caro/undoRequest": null }); return; }

    const newHistory = history.filter((_, i) => i !== removedIdx);
    const newBoard = emptyBoard();
    newHistory.forEach(({ row, col, symbol }) => { newBoard[cellIdx(row, col)] = symbol; });
    const lastEntry = newHistory.length > 0 ? newHistory[newHistory.length - 1] : null;

    commit({
      "caro/board": newBoard,
      "caro/moveHistory": newHistory,
      "caro/moveCount": newHistory.length,
      "caro/lastMove": lastEntry ? { row: lastEntry.row, col: lastEntry.col, role: lastEntry.role } : null,
      "caro/currentTurn": requester,
      "caro/turnStartedAt": serverNow(),
      "caro/undoRequest": null,
    });
  });
}

// ─── REMATCH / PRESENCE ──────────────────────────────────────────────────────

/** Chơi lại: một transaction — 2 người bấm cùng lúc không mở 2 ván (đảo X/O 2 lần) */
export async function requestCaroRematch(roomId, playerRole) {
  return roomTx(roomId, (room, commit) => {
    const caro = room.caro;
    if (!caro?.roundOver || !room.players?.[playerRole]) return;
    const rematch = { ...(caro.rematch || {}), [playerRole]: true };
    const roles = Object.keys(room.players);
    if (roles.length >= 2 && roles.every(r => rematch[r] === true)) {
      commit(roundUpdates(room));
    } else {
      commit({ [`caro/rematch/${playerRole}`]: true });
    }
  });
}

export async function setCaroPlayerOnline(roomId, playerRole, online) {
  if (!roomId || !playerRole) return;
  try {
    await update(ref(db, `rooms/${roomId}/players/${playerRole}`), { online });
    if (!online) {
      const snap = await get(ref(db, `rooms/${roomId}`));
      const room = snap.val();
      if (room && room.status !== "finished") {
        await update(ref(db, `rooms/${roomId}`), { status: "dissolved" });
      }
    }
  } catch {
    // Ignore lỗi network khi tab đóng
  }
}
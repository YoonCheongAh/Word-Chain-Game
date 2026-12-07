import { serverNow } from "../firebase";
import { roomTx, onlineSlots } from "../roomService";

export const TURN_SECONDS = 15;
const START_LIVES = 3;

/**
 * Tra từ điển qua proxy /api/dictionary (vercel.json · vite.config.js).
 * Trả về "valid" | "invalid" | "error". "error" = không kiểm tra được (mất mạng,
 * API chậm/quá tải) → KHÔNG được tính là từ sai: trước đây lỗi mạng = mất máu.
 */
export async function checkWord(word) {
  if (!/^[a-z]+$/.test(word)) return "invalid";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`/api/dictionary/${encodeURIComponent(word)}`, { signal: ctrl.signal });
    if (res.ok) return "valid";
    if (res.status === 404) return "invalid";
    return "error";
  } catch {
    return "error";
  } finally {
    clearTimeout(timer);
  }
}

const STARTER_WORDS = [
  "apple", "dragon", "elephant", "jungle", "ocean",
  "planet", "rocket", "silver", "tiger", "winter",
  "brave", "castle", "flame", "glory", "honey",
  "knight", "lemon", "maple", "noble", "orbit",
];
const NEW_LETTERS = "abcdefghijklmnoprstw";

/** Thứ tự lượt = các slot sắp xếp (player1…playerN), bỏ người hết máu */
function getNextLivingPlayer(players, currentRole) {
  const order = Object.keys(players || {}).sort();
  const idx = order.indexOf(currentRole);
  for (let i = 1; i <= order.length; i++) {
    const cand = order[(idx + i) % order.length];
    if ((players[cand]?.lives ?? 0) > 0) return cand;
  }
  return currentRole;
}

function buildNewGame(players) {
  const online = onlineSlots(players);
  const firstWord = STARTER_WORDS[Math.floor(Math.random() * STARTER_WORDS.length)];
  const now = serverNow();
  const updates = {
    status: "playing",
    game: {
      chain: [firstWord],
      chainBy: ["_start"],
      usedWords: { [firstWord]: true },
      currentLetter: firstWord[firstWord.length - 1],
      turn: online[0],
      startedAt: now,
      turnStartedAt: now,
      timeoutCount: 0,
    },
  };
  // người offline lúc bắt đầu ngồi ngoài ván (0 máu) để không giữ lượt
  for (const r of Object.keys(players)) {
    updates[`players/${r}/lives`] = online.includes(r) ? START_LIVES : 0;
    updates[`players/${r}/rematch`] = false;
  }
  return updates;
}

export async function startGame(roomId) {
  return roomTx(roomId, (room, commit) => {
    if (room.status === "playing") return; // bấm 2 lần không bắt đầu lại
    if (onlineSlots(room.players).length < 2) return;
    commit(buildNewGame(room.players));
  });
}

/** Lượt đang chờ đúng là lượt client đã thấy (turnKey = turnStartedAt) */
function isSameTurn(room, role, turnKey) {
  const g = room.game;
  return room.status === "playing" && g?.turn === role && g.turnStartedAt === turnKey
    && (room.players?.[role]?.lives ?? 0) > 0;
}

/** -1 máu; hết máu → loại, chuyển lượt hoặc kết thúc ván. Trả về updates. */
function penaltyUpdates(room, role) {
  const players = room.players;
  const lives = Math.max(0, (players[role]?.lives ?? 1) - 1);
  const u = { [`players/${role}/lives`]: lives };
  if (lives > 0) return u;

  const after = { ...players, [role]: { ...players[role], lives: 0 } };
  const alive = Object.keys(after).filter(r => (after[r]?.lives ?? 0) > 0);
  if (alive.length <= 1) {
    u.status = "finished";
    u["game/winner"] = alive[0] ?? null;
  } else {
    u["game/turn"] = getNextLivingPlayer(after, role);
    u["game/turnStartedAt"] = serverNow();
  }
  return u;
}

/**
 * Gửi từ hợp lệ. Kiểm tra lại MỌI luật trên trạng thái mới nhất — trước đây
 * không kiểm tra gì, nên từ tới sau khi đã hết giờ vẫn được ghi (vừa mất máu
 * vừa được tính từ, chuỗi sai chữ cái).
 * @returns true nếu từ được chấp nhận
 */
export async function submitWord(roomId, role, word, turnKey) {
  return roomTx(roomId, (room, commit) => {
    if (!isSameTurn(room, role, turnKey)) return;
    const g = room.game;
    if (!/^[a-z]+$/.test(word) || word[0] !== g.currentLetter || g.usedWords?.[word]) return;
    commit({
      "game/chain": [...(g.chain || []), word],
      "game/chainBy": [...(g.chainBy || []), role],
      [`game/usedWords/${word}`]: true,
      "game/currentLetter": word[word.length - 1],
      "game/turn": getNextLivingPlayer(room.players, role),
      "game/turnStartedAt": serverNow(),
    });
  });
}

/** Từ không có trong từ điển → -1 máu (vẫn giữ lượt nếu còn máu) */
export async function rejectWord(roomId, role, turnKey) {
  return roomTx(roomId, (room, commit) => {
    if (!isSameTurn(room, role, turnKey)) return;
    commit(penaltyUpdates(room, role));
  });
}

/**
 * Hết giờ. Client của người đang tới lượt gọi ngay; client khác gọi dự phòng sau
 * vài giây (người kia rớt mạng / tab bị treo) — trước đây chỉ người đang tới lượt
 * xử lý nên họ mất kết nối là game đứng mãi. turnKey + transaction đảm bảo chỉ
 * trừ máu MỘT lần.
 */
export async function timeoutTurn(roomId, role, turnKey) {
  return roomTx(roomId, (room, commit) => {
    if (!isSameTurn(room, role, turnKey)) return;
    if (serverNow() - turnKey < (TURN_SECONDS - 1) * 1000) return; // chưa hết giờ thật
    const u = penaltyUpdates(room, role);
    if (u[`players/${role}/lives`] > 0) {
      // còn máu → giữ lượt, đổi chữ mới, tính giờ lại
      u["game/currentLetter"] = NEW_LETTERS[Math.floor(Math.random() * NEW_LETTERS.length)];
      u["game/turnStartedAt"] = serverNow();
      u["game/timeoutCount"] = (room.game.timeoutCount ?? 0) + 1;
    }
    commit(u);
  });
}

/** Chơi lại: một transaction; chỉ cần những người còn online đồng ý */
export async function requestRematch(roomId, role) {
  return roomTx(roomId, (room, commit) => {
    const players = room.players || {};
    if (room.status !== "finished" || !players[role]) return;
    const want = { ...players, [role]: { ...players[role], rematch: true } };
    const online = onlineSlots(want);
    if (online.length >= 2 && online.every(r => want[r].rematch === true)) {
      commit(buildNewGame(want));
    } else {
      commit({ [`players/${role}/rematch`]: true });
    }
  });
}

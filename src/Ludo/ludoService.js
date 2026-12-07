import { db } from "../firebase";
import { ref, runTransaction } from "firebase/database";
import { rejoinRoom } from "../roomService";

export const LUDO_COLORS = ["r", "g", "y", "b"];

// ─── BOARD DATA ───────────────────────────────────────────────────────────────
// POINTS[i] = [row, col] — derived from jQuery source by swapping [col, row]
// Board is a 15×15 grid (600px / 40px per cell)
// getPawnPixel in LudoApp uses pt[0]=row(Y), pt[1]=col(X)
export const POINTS = [
    // Main path: indices 0–54
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6],           // 0–6   (left side going right, row 8)
    [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6],             // 7–12  (going down col 6)
    [14, 7], [14, 8],                                         // 13–14 (bottom-right corner)
    [13, 8], [12, 8], [11, 8], [10, 8], [9, 8], [8, 8],              // 15–20 (going up col 8)
    [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14],             // 21–26 (going right row 8)
    [7, 14], [6, 14],                                         // 27–28 (right corner)
    [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [6, 8],              // 29–34 (going left row 6)
    [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],                  // 35–40 (going up col 8)
    [0, 7], [0, 6],                                           // 41–42 (top-left corner)
    [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6],                  // 43–48 (going down col 6)
    [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],                  // 49–54 (going left row 6)
    // Index 55: entry to red home column
    [7, 0],                                                 // 55
    // Red home column: row 7, cols 1–6 (indices 56–61)
    [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],                  // 56–61
    // Green home column: col 7, rows 13–8 (indices 62–67)
    [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],              // 62–67
    // Yellow home column: row 7, cols 13–8 (indices 68–73)
    [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8],              // 68–73
    // Blue home column: col 7, rows 1–6 (indices 74–79)
    [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],                  // 74–79
    // Red (bottom-left)
    [10, 1], [10, 4], [13, 1], [13, 4],   // 80–83

    // Green (bottom-right)
    [10, 10], [10, 13], [13, 10], [13, 13], // 84–87

    // Yellow (top-right)
    [1, 10], [1, 13], [4, 10], [4, 13],   // 88–91

    // Blue (top-left)
    [1, 1], [1, 4], [4, 1], [4, 4],       // 92–95
];

export const START_POSITIONS = {
    r: [80, 81, 82, 83],
    g: [84, 85, 86, 87],
    y: [88, 89, 90, 91],
    b: [92, 93, 94, 95],
};

// Full path each color travels (62 steps: 56 common + 6 home column)
export const PATH = {
    r: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61],
    g: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 62, 63, 64, 65, 66, 67],
    y: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 68, 69, 70, 71, 72, 73],
    b: [42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 74, 75, 76, 77, 78, 79],
};

// Star/safe squares have been REMOVED. Capture is allowed on every square of
// the track (including the star squares) and on the entry square.
export const SAFE_SQUARES = new Set([]);

// ─── PURE GAME LOGIC ─────────────────────────────────────────────────────────

export function rollDie() {
    return Math.floor(Math.random() * 6) + 1;
}

/**
 * Whether these dice earn the player an extra roll (same-player rolls again
 * instead of passing to the next player).
 * CHANGED: a 1 used to also grant an extra turn — that carve-out is removed.
 * Only a 6 (or, for a future two-dice mode, double sixes) grants it now.
 */
export function isSecondChance(dice) {
    if (!dice || dice.length === 0) return false;
    if (dice.length === 1) return dice[0] === 6;
    // Two dice: only double sixes grant an extra turn.
    return dice[0] === 6 && dice[1] === 6;
}

export function shouldPassTurn(dice) {
    return !isSecondChance(dice);
}

/**
 * Whether these dice allow bringing a pawn OUT of the yard.
 * Only a 6 opens the yard — same condition as isSecondChance now that the
 * "1 also counts" carve-out has been removed from both rules. Kept as a
 * separate named function for readability at the call site.
 */
export function canEnterFromYard(dice) {
    return Array.isArray(dice) && dice.includes(6);
}

/**
 * Calculate all legal moves for the current player.
 * @param {Array}  pawns      - array of pawn objects for current player
 * @param {Array}  dice       - rolled dice values e.g. [4]
 * @param {string} color      - 'r'|'g'|'y'|'b'
 * @param {object} cachePath  - map of boardPosition → {id, color, slot} | null
 * @returns {Array} moves     - [{pawnId, startIndex, distance, captureId}]
 */
export function calcAvailableMoves(pawns, dice, color, cachePath) {
    const moves = [];
    const pathArr = PATH[color];
    const diceSum = dice.reduce((a, b) => a + b, 0);
    // CHANGED: entering from the yard now requires a 6 specifically —
    // it used to accept isSecondChance(dice), which also fired on a 1.
    const canEnter = canEnterFromYard(dice);

    for (const pawn of pawns) {
        if (pawn.complete) continue;

        // ----- INACTIVE pawn (still in the yard) -----
        if (!pawn.active) {
            if (!canEnter) continue;                     // need a 6 to enter
            const entryPos = pathArr[0];
            const blocker = cachePath?.[entryPos];
            if (!blocker || blocker === null) {
                // empty entry square → can enter
                moves.push({ pawnId: pawn.id, startIndex: 0, distance: 0, captureId: null });
            } else if (blocker.color !== color && !SAFE_SQUARES.has(entryPos)) {
                // enemy on entry and it's NOT a safe square → can capture
                moves.push({ pawnId: pawn.id, startIndex: 0, distance: 0, captureId: blocker.id });
            }
            // own pawn on entry OR enemy on a safe entry → blocked
            continue;
        }

        // ----- ACTIVE pawn (already on the track) -----
        const curIdx = pathArr.indexOf(pawn.position);
        if (curIdx === -1) continue;                     // should never happen
        const newIdx = curIdx + diceSum;
        if (newIdx >= pathArr.length) continue;          // overshoot → illegal

        let blocked = false;
        let captureId = null;

        // sweep every square we would pass over (including the landing square)
        for (let i = curIdx + 1; i <= newIdx; i++) {
            const sq = pathArr[i];
            const occ = cachePath?.[sq];

            if (!occ || occ === null) continue;          // empty → fine

            if (occ.color === color) {
                // own pawn blocks the path
                blocked = true;
                break;
            }
            // enemy on a safe square in the middle → jump over (safe only protects from capture)
            if (i < newIdx && SAFE_SQUARES.has(sq)) {
                continue;
            }
            if (i < newIdx) {
                // enemy in the middle → cannot jump over
                blocked = true;
                break;
            }
            // i === newIdx → enemy exactly on the landing square
            if (SAFE_SQUARES.has(sq)) {
                // landing on a safe square with an enemy → treat as blocked
                blocked = true;
                break;
            }
            // enemy on a normal square → we can capture it
            captureId = occ.id;
        }

        if (blocked) continue;                           // move not possible
        moves.push({ pawnId: pawn.id, startIndex: curIdx + 1, distance: diceSum, captureId });
    }

    return moves;
}

// ─── BOARD OCCUPANCY ─────────────────────────────────────────────────────────
/**
 * Bản đồ ô → quân đang đứng, DỰNG LẠI TỪ VỊ TRÍ QUÂN mỗi lần cần.
 * Trước đây dùng `ludo.cachePath` lưu riêng trên Firebase — một bản sao có thể
 * lệch khỏi vị trí quân thật (ghi đè đồng thời, reconnect...) khiến luật ăn
 * quân / chặn đường sai. Vị trí quân là nguồn sự thật duy nhất.
 */
export function buildOccupancy(playerData) {
    const occ = {};
    for (const [slot, pd] of Object.entries(playerData || {})) {
        for (const p of pd?.pawns || []) {
            if (p.active && !p.complete) occ[p.position] = { id: p.id, color: pd.color, slot };
        }
    }
    return occ;
}

/** Danh sách slot theo thứ tự lượt (player1 → player4) */
function turnOrder(ludo) {
    return Object.keys(ludo.playerData || {}).sort();
}

function nextSlot(ludo, role) {
    const order = turnOrder(ludo);
    const i = order.indexOf(role);
    return order[(i + 1) % order.length];
}

/** Chuyển sang trạng thái "chờ tung" — của người kế tiếp nếu passTurn */
function toRollPhase(ludo, role, passTurn) {
    ludo.dice = [];
    ludo.phase = "roll";
    if (passTurn) ludo.currentTurn = nextSlot(ludo, role);
    ludo.turnSeq = (ludo.turnSeq || 0) + 1;
}

/*
 * Mọi thao tác ghi đều dùng runTransaction + kiểm tra lượt/phase trên dữ liệu
 * MỚI NHẤT của server. Trước đây là get() rồi update(): bấm nhanh 2 lần (hoặc
 * 2 tab) sẽ tung lại xúc xắc / đi 2 nước / chuyển lượt 2 lần.
 * Lưu ý: callback có thể được gọi lần đầu với null (chưa có cache) — trả về
 * null để SDK lấy dữ liệu thật từ server rồi gọi lại, KHÔNG trả undefined
 * (undefined = huỷ transaction).
 */
function ludoTx(roomId, fn) {
    return runTransaction(ref(db, `rooms/${roomId}/ludo`), (ludo) => {
        if (ludo === null) return null;
        return fn(ludo);
    });
}

// ─── FIREBASE FUNCTIONS ───────────────────────────────────────────────────────

// ─── RECONNECT (F5) ──────────────────────────────────────────────────────────
// Ủy thác cho rejoinRoom (roomService) — logic dùng chung: xác nhận seat cũ,
// đánh dấu online, KHÔNG dissolve. Trả về {role, status} để vào đúng màn hình.
export async function rejoinLudo(roomId, role) {
    return rejoinRoom(roomId, role);
}

function buildInitialLudo(players) {
    const playerSlots = Object.keys(players || {}).sort();
    const colorMap = {};
    playerSlots.forEach((slot, i) => { colorMap[slot] = LUDO_COLORS[i]; });

    const playerData = {};
    playerSlots.forEach(slot => {
        const color = colorMap[slot];
        playerData[slot] = {
            color,
            score: 0,
            pawns: START_POSITIONS[color].map((pos, i) => ({
                id: i + 1,
                color,
                active: false,
                position: pos,
                complete: false,
            })),
        };
    });

    return {
        playerData,
        colorMap,
        currentTurn: playerSlots[0],
        dice: [],
        phase: "roll",
        roundOver: false,
        winner: null,
        cachePath: {},
        rematch: {},
        turnSeq: 0,
    };
}

export async function startLudoGame(roomId) {
    await runTransaction(ref(db, `rooms/${roomId}`), (room) => {
        if (room === null) return null;
        if (room.status === "playing" && room.ludo && !room.ludo.roundOver) return; // đã bắt đầu
        room.status = "playing";
        room.ludo = buildInitialLudo(room.players);
        return room;
    });
}

export async function rollDiceFirebase(roomId, role) {
    await ludoTx(roomId, (ludo) => {
        if (ludo.roundOver || ludo.currentTurn !== role || ludo.phase !== "roll") return;
        ludo.dice = [rollDie()];
        ludo.phase = "move";
        ludo.lastRolledBy = role;
        ludo.turnSeq = (ludo.turnSeq || 0) + 1;
        return ludo;
    });
}

/**
 * Đi quân. Nước đi được KIỂM TRA LẠI trên trạng thái mới nhất: chỉ chấp nhận
 * nếu đúng lượt, đúng phase và pawnId nằm trong danh sách nước hợp lệ.
 * Trả về { captured, winner } theo kết quả THẬT đã ghi, hoặc null nếu bị từ chối.
 */
export async function movePawn(roomId, role, move) {
    let outcome = null;
    const res = await ludoTx(roomId, (ludo) => {
        outcome = null;
        if (ludo.roundOver || ludo.currentTurn !== role || ludo.phase !== "move") return;
        const pd = ludo.playerData?.[role];
        const dice = ludo.dice || [];
        if (!pd || dice.length === 0) return;

        const occ = buildOccupancy(ludo.playerData);
        const legal = calcAvailableMoves(pd.pawns, dice, pd.color, occ);
        if (!legal.some(m => m.pawnId === move.pawnId)) return;

        const pathArr = PATH[pd.color];
        const pawn = pd.pawns.find(p => p.id === move.pawnId);
        if (!pawn.active) {
            pawn.active = true;
            pawn.position = pathArr[0];
        } else {
            const newIdx = pathArr.indexOf(pawn.position) + dice.reduce((a, b) => a + b, 0);
            pawn.position = pathArr[newIdx];
            if (newIdx === pathArr.length - 1) {
                pawn.complete = true;
                pawn.active = false;
            }
        }

        // Ăn quân: theo bàn cờ thật lúc này, không tin captureId của client
        let captured = false;
        const victim = !pawn.complete ? occ[pawn.position] : null;
        if (victim && victim.slot !== role && !SAFE_SQUARES.has(pawn.position)) {
            const vPd = ludo.playerData[victim.slot];
            const vPawn = vPd.pawns.find(p => p.id === victim.id);
            if (vPawn) {
                vPawn.active = false;
                vPawn.position = START_POSITIONS[vPd.color][vPawn.id - 1];
                captured = true;
            }
        }

        // giữ cachePath cho client cũ còn đọc field này
        ludo.cachePath = buildOccupancy(ludo.playerData);

        const won = pd.pawns.every(p => p.complete);
        if (won) {
            ludo.roundOver = true;
            ludo.winner = role;
            ludo.phase = "done";
            ludo.dice = [];
            ludo.rematch = {};
            pd.score = (pd.score || 0) + 1;
            ludo.turnSeq = (ludo.turnSeq || 0) + 1;
        } else {
            toRollPhase(ludo, role, shouldPassTurn(dice));
        }
        outcome = { captured, winner: won, complete: won };
        return ludo;
    });
    return res.committed ? outcome : null;
}

export async function passTurnFirebase(roomId, role) {
    await ludoTx(roomId, (ludo) => {
        if (ludo.roundOver || ludo.currentTurn !== role) return;
        toRollPhase(ludo, role, true);
        return ludo;
    });
}

// ─── xử lý khi tung xúc xắc xong nhưng KHÔNG có nước đi hợp lệ ───────────────
// Tôn trọng rule "tung được 6 thì được tung tiếp": nếu là 6 mà vẫn không có
// nước đi, người chơi giữ lượt và tung lại; ngược lại chuyển lượt.
export async function handleNoMoves(roomId, role) {
    await ludoTx(roomId, (ludo) => {
        if (ludo.roundOver || ludo.currentTurn !== role || ludo.phase !== "move") return;
        const pd = ludo.playerData?.[role];
        const dice = ludo.dice || [];
        if (!pd || dice.length === 0) return;
        // Bàn cờ mới nhất có nước đi → không bỏ lượt
        if (calcAvailableMoves(pd.pawns, dice, pd.color, buildOccupancy(ludo.playerData)).length > 0) return;
        toRollPhase(ludo, role, shouldPassTurn(dice));
        return ludo;
    });
}

/**
 * Bỏ lượt người đang treo (mất kết nối / AFK). Bất kỳ client nào cũng có thể
 * gọi; `expectedSeq` đảm bảo chỉ bỏ đúng lượt đã hết giờ, và nhiều client gọi
 * cùng lúc thì chỉ một lần có hiệu lực.
 */
export async function skipStalledTurn(roomId, expectedSeq) {
    await ludoTx(roomId, (ludo) => {
        if (ludo.roundOver || (ludo.turnSeq || 0) !== expectedSeq) return;
        toRollPhase(ludo, ludo.currentTurn, true);
        return ludo;
    });
}

/**
 * Chơi lại: chỉ bắt đầu ván mới khi TẤT CẢ người chơi còn online đã bấm.
 * (Bản cũ cộng thừa 1 → một người bấm là cả phòng bị kéo vào ván mới.)
 */
export async function requestLudoRematch(roomId, role) {
    await runTransaction(ref(db, `rooms/${roomId}`), (room) => {
        if (room === null) return null;
        const ludo = room.ludo;
        if (!ludo?.roundOver) return;
        ludo.rematch = { ...(ludo.rematch || {}), [role]: true };

        const online = Object.entries(room.players || {})
            .filter(([, p]) => p?.online !== false)
            .map(([slot]) => slot);
        const allReady = online.length >= 2 && online.every(slot => ludo.rematch[slot]);
        if (allReady) {
            const players = Object.fromEntries(online.map(slot => [slot, room.players[slot]]));
            room.ludo = buildInitialLudo(players);
            room.status = "playing";
        }
        return room;
    });
}

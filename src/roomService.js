import { db, requireUid } from "./firebase";
import { ref, set, get, update, onValue, remove, onDisconnect, runTransaction } from "firebase/database";

function genRoomId() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export async function createRoom(hostName, opts = {}) {
  const uid = requireUid();
  const roomId = genRoomId();
  const avatar = opts.avatar || "";
  await set(ref(db, `rooms/${roomId}`), {
    status: "waiting",
    members: { [uid]: true },
    players: {
      player1: { name: hostName, avatar, lives: 3, online: true, rematch: false },
    },
    game: null,
    createdAt: Date.now(),
  });

  // Chỉ đánh dấu offline khi mất kết nối, KHÔNG dissolved
  onDisconnect(ref(db, `rooms/${roomId}/players/player1/online`)).set(false);

  return roomId;
}

export async function joinRoom(roomId, playerName, opts = {}) {
  const uid = requireUid();
  const snap = await get(ref(db, `rooms/${roomId}`));
  if (!snap.exists()) throw new Error("Phòng không tồn tại!");

  const room = snap.val();
  if (room.status === "playing") throw new Error("Game đang diễn ra!");
  // Vào phòng đã kết thúc sẽ đổi status → "ready" và đá cả phòng khỏi màn hình kết quả
  if (room.status === "finished") throw new Error("Ván vừa kết thúc, thử lại sau giây lát!");
  if (room.status === "dissolved") throw new Error("Phòng đã đóng!");

  // Mỗi game có số người tối đa riêng (Ludo / Word Chain chỉ hỗ trợ 4)
  const maxPlayers = Math.min(6, opts.maxPlayers || 6);
  const players = room.players || {};
  const slots = ["player1", "player2", "player3", "player4", "player5", "player6"].slice(0, maxPlayers);
  const taken = Object.keys(players);
  if (taken.length >= maxPlayers) throw new Error(`Phòng đã đầy (${maxPlayers}/${maxPlayers})!`);

  const nextSlot = slots.find(s => !taken.includes(s));
  const avatar = opts.avatar || "";

  const updates = {};
  updates[`members/${uid}`] = true;
  updates[`players/${nextSlot}/name`] = playerName;
  updates[`players/${nextSlot}/avatar`] = avatar;
  updates[`players/${nextSlot}/lives`] = 3;
  updates[`players/${nextSlot}/online`] = true;
  updates[`players/${nextSlot}/rematch`] = false;

  const newCount = taken.length + 1;
  if (newCount >= 2) updates["status"] = "ready";

  await update(ref(db, `rooms/${roomId}`), updates);

  // Chỉ đánh dấu offline khi mất kết nối, KHÔNG dissolved
  onDisconnect(ref(db, `rooms/${roomId}/players/${nextSlot}/online`)).set(false);

  return nextSlot;
}

export function listenRoom(roomId, callback) {
  const r = ref(db, `rooms/${roomId}`);
  const unsub = onValue(r, snap => {
    callback(snap.exists() ? snap.val() : null);
  });
  return unsub;
}

// ── Reconnect sau F5: nối lại đúng vị trí cũ (TẠM CHO GAME ĐANG "playing"),
//    không lấy lượt mới, không dissolve phòng. Chỉ hợp lệ khi seat còn tồn tại.
export async function rejoinRoom(roomId, playerRole) {
  const snap = await get(ref(db, `rooms/${roomId}`));
  if (!snap.exists()) throw new Error("Room no longer exists!");
  const room = snap.val();
  if (room.status === "dissolved") throw new Error("Room has been closed!");
  if (!room.players?.[playerRole]) throw new Error("Your seat is no longer in this room!");
  await update(ref(db, `rooms/${roomId}/players/${playerRole}`), { online: true });
  onDisconnect(ref(db, `rooms/${roomId}/players/${playerRole}/online`)).set(false);
  return { role: playerRole, status: room.status };
}

export async function setPlayerOnline(roomId, playerRole, online) {
  if (!roomId || !playerRole) return;
  try {
    await update(ref(db, `rooms/${roomId}/players/${playerRole}`), { online });

    // Chỉ dissolved khi player CHỦ ĐỘNG thoát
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

export async function deleteRoom(roomId) {
  await remove(ref(db, `rooms/${roomId}`));
}
/* ─────────────────────────────────────────────
   roomTx — chạy một thao tác game trong MỘT transaction trên cả phòng.
   fn(room, commit): đọc `room` (trạng thái mới nhất), kiểm tra hợp lệ rồi gọi
   commit({ "game/turn": ..., "players/p1/lives": ... }) với đường dẫn kiểu
   update(). Không gọi commit → huỷ, không ghi gì. Trả về true nếu đã ghi.
   Thay cho kiểu get() rồi update(): bấm 2 lần / 2 client cùng xử lý hết giờ
   sẽ không còn ghi đè lên nhau.
───────────────────────────────────────────── */
function setPath(obj, path, value) {
  const keys = path.split("/");
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (cur[keys[i]] == null || typeof cur[keys[i]] !== "object") cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (value === null || value === undefined) delete cur[last];
  else cur[last] = value;
}

export async function roomTx(roomId, fn) {
  let committed = false;
  try {
    const res = await runTransaction(ref(db, `rooms/${roomId}`), (room) => {
      committed = false;
      if (room === null) return null; // chưa có cache → SDK lấy bản server rồi gọi lại
      let updates = null;
      fn(room, (u) => { updates = u; });
      if (!updates) return; // huỷ
      for (const [path, value] of Object.entries(updates)) setPath(room, path, value);
      committed = true;
      return room;
    });
    return res.committed && committed;
  } catch (e) {
    console.warn("[room] action failed:", e);
    return false;
  }
}

/** Các slot còn online (online !== false), đã sắp xếp */
export function onlineSlots(players) {
  return Object.keys(players || {}).filter(r => players[r]?.online !== false).sort();
}

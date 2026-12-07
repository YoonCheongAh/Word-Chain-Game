import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { ref, set, update, get, remove, runTransaction } from "firebase/database";
import { readFileSync } from "fs";

const env = await initializeTestEnvironment({
  projectId: "demo-wordchain",
  database: { rules: readFileSync(new URL("../database.rules.json", import.meta.url), "utf8"), host: "127.0.0.1", port: 9000 },
});
const A = env.authenticatedContext("uidA").database();
const B = env.authenticatedContext("uidB").database();
const C = env.authenticatedContext("uidC").database();
const anon = env.unauthenticatedContext().database();
let pass = 0, fail = 0;
async function t(name, p, expectOk) {
  try { await (expectOk ? assertSucceeds(p) : assertFails(p)); pass++; console.log("  ok  ", name); }
  catch (e) { fail++; console.log("  FAIL", name, e.message); }
}
const R = "ABC234";
// Tạo phòng (roomService.createRoom)
await t("A tạo phòng", set(ref(A, `rooms/${R}`), { status: "waiting", members: { uidA: true }, players: { player1: { name: "A", lives: 3, online: true } }, game: null, createdAt: 1 }), true);
await t("Chưa đăng nhập không đọc được", get(ref(anon, `rooms/${R}`)), false);
await t("Người lạ đọc được phòng (để join)", get(ref(C, `rooms/${R}`)), true);
await t("Người lạ ghi đè cả phòng", set(ref(C, `rooms/${R}`), { status: "waiting", members: { uidC: true } }), false);
await t("Tạo phòng thiếu members", set(ref(C, `rooms/XYZ234`), { status: "waiting" }), false);
await t("Mã phòng sai định dạng", set(ref(C, `rooms/hack`), { members: { uidC: true } }), false);
// B join (roomService.joinRoom)
await t("B vào phòng", update(ref(B, `rooms/${R}`), { "members/uidB": true, "players/player2/name": "B", "players/player2/lives": 3, "players/player2/online": true, status: "ready" }), true);
await t("B ghi game state", update(ref(B, `rooms/${R}`), { status: "playing", "game/turn": "player1", "players/player1/lives": 2 }), true);
await t("B transaction cả phòng", runTransaction(ref(B, `rooms/${R}`), r => { if (r) r.game.turn = "player2"; return r; }), true);
await t("Members còn nguyên sau transaction", get(ref(A, `rooms/${R}/members`)).then(s => { if (!s.val()?.uidA || !s.val()?.uidB) throw new Error("mất members"); }), true);
// C tấn công
await t("Người lạ sửa máu", set(ref(C, `rooms/${R}/players/player1/lives`), 99), false);
await t("Người lạ sửa game", set(ref(C, `rooms/${R}/game/turn`), "x"), false);
await t("Người lạ chiếm slot có sẵn", update(ref(C, `rooms/${R}`), { "members/uidC": true, "players/player1/name": "C" }), false);
await t("Người lạ thêm member hộ người khác", set(ref(C, `rooms/${R}/members/uidX`), true), false);
await t("Người lạ join kèm sửa game", update(ref(C, `rooms/${R}`), { "members/uidC": true, "players/player3/name": "C", "game/turn": "x" }), false);
await t("Người lạ đổi status sang playing", update(ref(C, `rooms/${R}`), { "members/uidC": true, "players/player3/name": "C", status: "playing" }), false);
await t("Người lạ xoá phòng", remove(ref(C, `rooms/${R}`)), false);
await t("Người lạ ghi vào gốc rooms", set(ref(C, `rooms`), null), false);
// Caro join kiểu object
await set(ref(A, `rooms/CAR234`), { status: "waiting", gameType: "caro", members: { uidA: true }, players: { player1: { name: "A" } } });
await t("Caro: B vào phòng", update(ref(B, `rooms/CAR234`), { "members/uidB": true, "players/player2": { name: "B", score: 0, online: true }, status: "ready" }), true);
// Phòng đã giải tán
await set(ref(A, `rooms/DIS234`), { status: "dissolved", members: { uidA: true }, players: { player1: { name: "A" } } });
await t("Không vào được phòng đã giải tán", update(ref(C, `rooms/DIS234`), { "members/uidC": true, "players/player2/name": "C" }), false);
await t("Member xoá phòng", remove(ref(A, `rooms/DIS234`)), true);
// users
await t("Ghi hồ sơ của mình", set(ref(A, `users/uidA`), { name: "Tâm", avatar: "" }), true);
await t("Ghi hồ sơ người khác", set(ref(C, `users/uidA`), { name: "hacked" }), false);
await t("Tên quá dài", set(ref(A, `users/uidA/name`), "x".repeat(41)), false);
await t("Ghi path lạ ở gốc", set(ref(A, `admin`), true), false);
console.log(`\n${pass} pass, ${fail} fail`);
await env.cleanup();
process.exit(fail ? 1 : 0);

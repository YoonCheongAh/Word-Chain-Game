/* ─────────────────────────────────────────────
   Router tối giản trên History API (không cần thư viện)
   - /<game>            → mở game
   - /<game>?room=ABC123 → link mời: điền sẵn mã phòng
───────────────────────────────────────────── */
import { useEffect, useRef, useSyncExternalStore } from "react";

export const GAME_SLUGS = {
  wordchain: "word-chain",
  wordle: "wordle",
  ludo: "ludo",
  caro: "caro",
  explodingkitten: "exploding-kitten",
  scribble: "scribble",
};

const SLUG_TO_GAME = Object.fromEntries(
  Object.entries(GAME_SLUGS).map(([id, slug]) => [slug, id])
);

const ROUTE_EVENT = "routechange";
const ROOM_CODE_RE = /^[A-Z0-9]{6}$/;

function emit() {
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

function subscribe(cb) {
  window.addEventListener("popstate", cb);
  window.addEventListener(ROUTE_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(ROUTE_EVENT, cb);
  };
}

const getPathname = () => window.location.pathname;

/** Pathname hiện tại, tự render lại khi URL đổi (pushState / Back / Forward). */
export function usePathname() {
  return useSyncExternalStore(subscribe, getPathname, () => "/");
}

/** "/caro" → "caro"; "/" hoặc path lạ → null */
export function gameFromPath(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
  return SLUG_TO_GAME[slug] ?? null;
}

export function gamePath(gameId) {
  return gameId && GAME_SLUGS[gameId] ? `/${GAME_SLUGS[gameId]}` : "/";
}

export function navigate(path, { replace = false } = {}) {
  if (path === window.location.pathname + window.location.search) return;
  window.history[replace ? "replaceState" : "pushState"](null, "", path);
  emit();
}

/** Mã phòng trong link mời (?room=XXXXXX), đã chuẩn hoá; không hợp lệ → "" */
export function readInviteRoom() {
  if (typeof window === "undefined") return "";
  const code = (new URLSearchParams(window.location.search).get("room") || "").trim().toUpperCase();
  return ROOM_CODE_RE.test(code) ? code : "";
}

/** Link mời đầy đủ cho phòng hiện tại của game đang mở */
export function inviteLink(roomId) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("room", roomId);
  return url.toString();
}

function setRoomParam(roomId) {
  const url = new URL(window.location.href);
  if (roomId) url.searchParams.set("room", roomId);
  else url.searchParams.delete("room");
  const next = url.pathname + url.search + url.hash;
  if (next !== window.location.pathname + window.location.search + window.location.hash) {
    window.history.replaceState(null, "", next);
  }
}

/**
 * Giữ ?room= trên URL khớp với phòng đang ở, để thanh địa chỉ luôn là link mời.
 * Chỉ xoá param khi người chơi RỜI phòng (roomId: có → rỗng), không xoá lúc mới
 * mount — để link mời vẫn còn cho tới khi người được mời bấm vào phòng.
 */
export function useRoomUrlSync(roomId) {
  const prev = useRef(roomId);
  useEffect(() => {
    if (roomId) setRoomParam(roomId);
    else if (prev.current) setRoomParam(null);
    prev.current = roomId;
  }, [roomId]);
}

/** Copy link mời; trả về Promise để caller có thể hiện toast */
export function copyInviteLink(roomId) {
  return navigator.clipboard?.writeText(inviteLink(roomId)).catch(() => {});
}

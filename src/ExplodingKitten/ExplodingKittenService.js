import { db } from "../firebase";
import { ref, runTransaction } from "firebase/database";

// ─── Card definitions ───────────────────────────────────────────────────────

export const CARD_TYPES = {
  EXPLODING_KITTEN: "exploding_kitten",
  DEFUSE: "defuse",
  ATTACK: "attack",
  SKIP: "skip",
  FAVOR: "favor",
  SHUFFLE: "shuffle",
  SEE_THE_FUTURE: "see_the_future",
  ALTER_THE_FUTURE: "alter_the_future",
  NOPE: "nope",
  TACOCAT: "tacocat",
  CATTERMELON: "cattermelon",
  HAIRY_POTATO_CAT: "hairy_potato_cat",
  BEARD_CAT: "beard_cat",
  RAINBOW_CAT: "rainbow_cat",
  DRAW_FROM_BOTTOM: "draw_from_bottom",
  IMPLODING_KITTEN: "imploding_kitten",
  SWAP_TOP_BOTTOM: "swap_top_bottom",
  CATOMIC_BOMB: "catomic_bomb",
  STREAKING_KITTEN: "streaking_kitten",
  MARK: "mark",
};
export const INCLUDE_STREAKING_KITTEN = true;
export const CAT_CARD_TYPES = new Set([
  CARD_TYPES.TACOCAT,
  CARD_TYPES.CATTERMELON,
  CARD_TYPES.HAIRY_POTATO_CAT,
  CARD_TYPES.BEARD_CAT,
  CARD_TYPES.RAINBOW_CAT,
]);

// Cards that can be Noped (cat pairs also can be noped)
export const NOPEABLE_TYPES = new Set([
  CARD_TYPES.ATTACK,
  CARD_TYPES.SKIP,
  CARD_TYPES.FAVOR,
  CARD_TYPES.SHUFFLE,
  CARD_TYPES.SEE_THE_FUTURE,
  CARD_TYPES.ALTER_THE_FUTURE,
  CARD_TYPES.TACOCAT,
  CARD_TYPES.CATTERMELON,
  CARD_TYPES.HAIRY_POTATO_CAT,
  CARD_TYPES.BEARD_CAT,
  CARD_TYPES.RAINBOW_CAT,
  CARD_TYPES.DRAW_FROM_BOTTOM,
  CARD_TYPES.SWAP_TOP_BOTTOM,
  CARD_TYPES.MARK,
]);

export const CARD_META = {
  [CARD_TYPES.EXPLODING_KITTEN]: {
    label: "Exploding Kitten",
    desc: "Nổ tung! Dùng Defuse để thoát.",
    images: [
      "/Resources/exploding kitten/bomb_1.webp",
      "/Resources/exploding kitten/bomb_2.webp",
      "/Resources/exploding kitten/bomb_3.webp",
    ],
    color: "#ff4444",
    bg: "#3d0a0a",
  },
  [CARD_TYPES.DEFUSE]: {
    label: "Defuse",
    desc: "Ngăn Exploding Kitten. Cắm lại bom vào bài.",
    images: [
      "/Resources/exploding kitten/defuse_1.webp",
      "/Resources/exploding kitten/defuse_2.webp",
    ],
    color: "#00e5a0",
    bg: "#0c2c20",
  },
  [CARD_TYPES.ATTACK]: {
    label: "Attack",
    desc: "Kết thúc lượt. Người tiếp theo chơi 2 lượt.",
    images: [
      "/Resources/exploding kitten/attack_1.webp",
      "/Resources/exploding kitten/attack_2.webp",
    ],
    color: "#ff8844",
    bg: "#3d1a00",
  },
  [CARD_TYPES.SKIP]: {
    label: "Skip",
    desc: "Kết thúc lượt mà không cần rút bài.",
    images: ["/Resources/exploding kitten/skip_1.webp"],
    color: "#64d96a",
    bg: "#0c2c14",
  },
  [CARD_TYPES.FAVOR]: {
    label: "Favor",
    desc: "Ép người khác cho bạn 1 lá bài.",
    images: [
      "/Resources/exploding kitten/favor_1.webp",
      "/Resources/exploding kitten/favor_2.webp",
    ],
    color: "#f0c040",
    bg: "#2c2000",
  },
  [CARD_TYPES.SHUFFLE]: {
    label: "Shuffle",
    desc: "Xáo trộn toàn bộ bài rút.",
    images: ["/Resources/exploding kitten/shuffle_1.webp"],
    color: "#aa88ff",
    bg: "#1a0c3d",
  },
  [CARD_TYPES.SEE_THE_FUTURE]: {
    label: "See The Future",
    desc: "Nhìn trộm 3 lá bài trên đỉnh.",
    images: [
      "/Resources/exploding kitten/see-the-future_1.webp",
      "/Resources/exploding kitten/see-the-future-2.webp",
    ],
    color: "#5ab4ff",
    bg: "#0c1e38",
  },
  [CARD_TYPES.ALTER_THE_FUTURE]: {
    label: "Alter The Future",
    desc: "Nhìn 3 lá bài rồi sắp xếp lại thứ tự.",
    images: ["/Resources/exploding kitten/alter_the_future_1.webp"],
    color: "#b87fff",
    bg: "#2c0c38",
  },
  [CARD_TYPES.NOPE]: {
    label: "Nope",
    desc: "Hủy bất kỳ thẻ nào (trừ Bomb/Defuse).",
    images: [
      "/Resources/exploding kitten/nope_1.webp",
      "/Resources/exploding kitten/nope_2.webp",
    ],
    color: "#ff5a5a",
    bg: "#3d0c0c",
  },
  [CARD_TYPES.TACOCAT]: {
    label: "Tacocat",
    desc: "Mèo taco. Ghép đôi để ăn cắp bài.",
    images: ["/Resources/exploding kitten/taco_cat.webp"],
    color: "#ffaa44",
    bg: "#3d1e00",
  },
  [CARD_TYPES.CATTERMELON]: {
    label: "Cattermelon",
    desc: "Mèo dưa hấu. Ghép đôi để ăn cắp bài.",
    images: ["/Resources/exploding kitten/melon_cat.webp"],
    color: "#64d96a",
    bg: "#0c2c14",
  },
  [CARD_TYPES.HAIRY_POTATO_CAT]: {
    label: "Hairy Potato Cat",
    desc: "Mèo khoai tây. Ghép đôi để ăn cắp bài.",
    images: ["/Resources/exploding kitten/shit_cat.webp"],
    color: "#c8a060",
    bg: "#2c1e08",
  },
  [CARD_TYPES.BEARD_CAT]: {
    label: "Beard Cat",
    desc: "Mèo râu. Ghép đôi để ăn cắp bài.",
    images: ["/Resources/exploding kitten/beard_cat.webp"],
    color: "#88aaff",
    bg: "#0c1838",
  },
  [CARD_TYPES.RAINBOW_CAT]: {
    label: "Rainbow Cat",
    desc: "Mèo cầu vồng. Ghép đôi để ăn cắp bài.",
    images: ["/Resources/exploding kitten/rainbowcat.webp"],
    color: "#ff88dd",
    bg: "#3d0c2c",
  },
  [CARD_TYPES.DRAW_FROM_BOTTOM]: {
    label: "Draw From Bottom",
    desc: "Draw from the bottom of the deck. Counters 1 Attack turn.",
    images: ["/Resources/exploding kitten/Draw-from-the-Bottom.webp"],
    color: "#4fc3f7",
    bg: "#0a1e2c",
  },
  [CARD_TYPES.IMPLODING_KITTEN]: {
    label: "Imploding Kitten",
    desc: "When drawn face-up, you implode. Cannot be defused or noped.",
    images: ["/Resources/exploding kitten/Imploding-Kitten.webp"],
    color: "#b0bec5",
    bg: "#1a1a1a",
  },
  [CARD_TYPES.SWAP_TOP_BOTTOM]: {
    label: "Swap Top & Bottom",
    desc: "Swap the top and bottom cards of the draw pile without looking.",
    images: ["/Resources/exploding kitten/Swap-Top-and-Bottom.webp"],
    color: "#ffb74d",
    bg: "#2c1a00",
  },
  [CARD_TYPES.CATOMIC_BOMB]: {
    label: "Catomic Bomb",
    desc: "Remove all Exploding Kittens, shuffle deck, return bombs on top. End turn.",
    images: ["/Resources/exploding kitten/Catomic-Bomb.webp"],
    color: "#ef5350",
    bg: "#2c0a0a",
  },
  [CARD_TYPES.STREAKING_KITTEN]: {
    label: "Streaking Kitten",
    desc: "Giữ bí mật. Khi còn trong tay, bạn có thể rút và giấu 1 Exploding Kitten mà không bị nổ.",
    images: ["/Resources/exploding kitten/Streaking-Kitten.webp"],
    color: "#ff69b4",
    bg: "#3d0c26",
  },
  [CARD_TYPES.MARK]: {
    label: "Mark",
    desc: "Chọn 1 người chơi và lật ngửa 1 lá bài ngẫu nhiên của họ. Lá đó phải giữ ngửa cho đến khi được chơi hoặc bị đánh cắp.",
    images: ["/Resources/exploding kitten/mark.webp"],
    color: "#7ffff0",
    bg: "#063a34",
  },
};

export function getCardImage(type) {
  const meta = CARD_META[type];
  if (!meta) return "/Resources/exploding kitten/backcard.webp";
  const imgs = meta.images;
  return imgs[Math.floor(Math.random() * imgs.length)];
}

export function getCardImageStable(type, seed = 0) {
  const meta = CARD_META[type];
  if (!meta) return "/Resources/exploding kitten/backcard.webp";
  const imgs = meta.images;
  return imgs[seed % imgs.length];
}

function createCard(type, index = 0) {
  const images = CARD_META[type]?.images || [];
  const image =
    images.length > 0
      ? images[Math.floor(Math.random() * images.length)]
      : "/Resources/exploding kitten/backcard.webp";

  return {
    type,
    image,
    id: `${type}_${index}_${Math.random().toString(36).slice(2)}`,
  };
}

// ─── Deck builder ────────────────────────────────────────────────────────────

function buildBaseDeck(playerCount) {
  const deck = [];
  const add = (type, count) => {
    for (let i = 0; i < count; i++) {
      deck.push(createCard(type, i));
    }
  };

  // Action cards — balanced scaling per player count
  add(CARD_TYPES.ATTACK, playerCount);
  add(CARD_TYPES.SKIP, Math.min(playerCount, Math.ceil(playerCount * 0.8) + 1));
  add(CARD_TYPES.FAVOR, playerCount);
  add(CARD_TYPES.SHUFFLE, Math.max(4, Math.ceil(playerCount * 0.8)));
  add(CARD_TYPES.SEE_THE_FUTURE, Math.max(3, Math.ceil(playerCount * 1.0)));
  add(CARD_TYPES.ALTER_THE_FUTURE, Math.max(2, Math.ceil(playerCount / 2)));
  add(CARD_TYPES.NOPE, Math.max(4, Math.ceil(playerCount * 1.0) + 2));
  add(CARD_TYPES.DRAW_FROM_BOTTOM, Math.max(1, Math.floor(playerCount / 2)));
  add(CARD_TYPES.SWAP_TOP_BOTTOM, Math.max(1, Math.floor(playerCount / 2)));
  add(CARD_TYPES.CATOMIC_BOMB, 1);
  add(CARD_TYPES.MARK, Math.max(2, Math.ceil(playerCount / 2) + 1));

  // Cat cards — equal distribution, minimum 3 per type so pairs/triples are viable
  const catsPerType = Math.max(3, Math.round(playerCount * 0.8));
  const catTypes = [
    CARD_TYPES.TACOCAT,
    CARD_TYPES.CATTERMELON,
    CARD_TYPES.HAIRY_POTATO_CAT,
    CARD_TYPES.RAINBOW_CAT,
    CARD_TYPES.BEARD_CAT,
  ];
  catTypes.forEach(type => add(type, catsPerType));

  return deck;
}

export function logDeckComposition(playerCount) {
  const deck = buildBaseDeck(playerCount);
  const counts = {};
  deck.forEach(c => { counts[c.type] = (counts[c.type] || 0) + 1; });

  console.log(`\n=== Deck composition for ${playerCount} players ===`);
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  sorted.forEach(([type, count]) => {
    console.log(`  ${type.padEnd(25)} ${count}`);
  });
  console.log(`  ${"─".repeat(35)}`);
  console.log(`  TOTAL (base deck)        ${deck.length}`);
  console.log(`  + Defuse (p+3)           ${playerCount + 3}`);
  console.log(`  + Exploding Kitten       ${playerCount}`);
  console.log(`  + Imploding Kitten       1`);
  console.log(`  + Streaking Kitten       1`);
  console.log(`  GRAND TOTAL              ${deck.length + playerCount + 3 + playerCount + 2}`);
  console.log(`================================================\n`);
}

function swapTopBottom(pile) {
  const a = [...pile];
  if (a.length >= 2) [a[0], a[a.length - 1]] = [a[a.length - 1], a[0]];
  return a;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Transaction helper ──────────────────────────────────────────────────────
// Mọi thao tác chạy trong MỘT transaction trên cả phòng: đọc trạng thái mới
// nhất, kiểm tra hợp lệ, rồi ghi. Trước đây là get() rồi update() → bấm 2 lần,
// 2 client cùng resolve, hay thao tác đến trễ đều ghi đè lên trạng thái mới.
//
// fn(room, commit): gọi commit(updates) với object kiểu update() đa đường dẫn
// ("game/phase": ...). Không gọi commit → huỷ, không ghi gì.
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

async function roomTx(roomId, fn) {
  let committed = false;
  try {
    const res = await runTransaction(ref(db, `rooms/${roomId}`), (room) => {
      committed = false;
      if (room === null) return null; // chưa có cache → để SDK lấy bản server rồi gọi lại
      let updates = null;
      fn(room, (u) => { updates = u; });
      if (!updates) return; // huỷ
      for (const [path, value] of Object.entries(updates)) setPath(room, path, value);
      committed = true;
      return room;
    });
    return res.committed && committed;
  } catch (e) {
    console.warn("[EK] action failed:", e);
    return false;
  }
}

/** Cửa sổ Nope đang mở (chưa resolve) */
function nopeOpen(game) {
  return !!game?.nopeWindow?.open;
}

/** Lượt của playerRole, đang ở phase "play" và không có cửa sổ Nope */
function canActNow(game, players, playerRole) {
  return !!game && game.turn === playerRole && game.phase === "play" && !nopeOpen(game)
    && players?.[playerRole]?.alive !== false;
}

// ─── Turn helpers ────────────────────────────────────────────────────────────

function getNextLivingPlayer(players, currentRole) {
  const order = Object.keys(players).sort();

  let idx = order.indexOf(currentRole);
  if (idx === -1) return order[0];

  const n = order.length;

  for (let i = 1; i <= n; i++) {
    const role = order[(idx + i) % n];
    if (players[role] && players[role].alive !== false) {
      return role;
    }
  }

  return currentRole;
}

function anyPlayerHasNope(players, excludeRole = null) {
  return Object.entries(players || {}).some(([role, p]) => {
    if (role === excludeRole) return false;
    if (p?.alive === false) return false;
    return (p?.hand || []).some(c => c.type === CARD_TYPES.NOPE);
  });
}

function hasStreakingKitten(hand) {
  return (hand || []).some(c => c.type === CARD_TYPES.STREAKING_KITTEN);
}
function hasHiddenExplodingKitten(hand) {
  return (hand || []).some(c => c.type === CARD_TYPES.EXPLODING_KITTEN);
}

function buildResolutionUpdates(pending, game, players) {
  switch (pending.type) {
    case "skip":
    case "attack":
      return {
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
        "game/turn": pending.resolvedTurn,
        "game/attackStack": pending.resolvedAttackStack,
      };
    case "shuffle":
      return {
        "game/drawPile": shuffle(game.drawPile || []),
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "see_the_future":
      return {
        "game/seeTheFuture": { cards: pending.top3, forPlayer: pending.by },
        "game/phase": "see_future",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "alter_the_future":
      return {
        "game/alterTheFuture": { cards: pending.top3, forPlayer: pending.by },
        "game/phase": "alter_future",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "favor":
      return {
        "game/phase": "favor_give",
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "pair":
      return {
        "game/phase": "pair_target",
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "triple":
      return {
        "game/phase": "triple_target",
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "trade_cats": {
      const updates = {
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };

      if (pending.defuseCard) {
        updates[`players/${pending.by}/hand`] = [
          ...pending.handAfterDiscard,
          pending.defuseCard,
        ];
        updates["game/drawPile"] = pending.drawPileAfterRemoval;
        return updates;
      }
      return updates;
    }
    case "draw_from_bottom":
      return { ...pending.resolutionUpdates };
    case "swap_top_bottom":
      return {
        "game/drawPile": swapTopBottom(game.drawPile || []),
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
    case "mark": {
      // Mark KHÔNG kết thúc lượt đi: giữ nguyên lượt & attack stack.
      // Lá bài đối thủ chỉ được lật (marked: true) SAU khi nope window hết hạn.
      const updates = {
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
      if (players && pending.target != null && Number.isInteger(pending.markedIdx)) {
        const targetHand = [...(players[pending.target]?.hand || [])];
        if (targetHand[pending.markedIdx]) {
          updates[`players/${pending.target}/hand`] = targetHand.map((c, i) =>
            i === pending.markedIdx ? { ...c, marked: true } : c
          );
        }
      }
      return updates;
    }
    default:
      return {
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/nopeChain": [],
      };
  }
}

// Updates để khôi phục trạng thái trước đó khi 1 pending action bị Nope.
function buildNopedRestoreUpdates(pending, game, players) {
  const updates = {
    "game/phase": "play",
    "game/pendingAction": null,
    "game/nopeWindow": null,
    "game/nopeChain": [],
    "game/turn": pending.savedTurn || game.turn,
    "game/attackStack": pending.savedAttackStack ?? game.attackStack,
  };
  // Mark action bị Nope → bỏ dấu "marked" trên lá bài đã được đánh dấu.
  if (pending.type === "mark" && pending.target) {
    const targetHand = [...(players?.[pending.target]?.hand || [])];
    updates[`players/${pending.target}/hand`] = targetHand.map(c =>
      c.id === pending.markedCardId && c.marked ? { ...c, marked: false } : c
    );
  }
  return updates;
}

// ─── Game actions ────────────────────────────────────────────────────────────

function buildNewGameUpdates(players) {
  // Chỉ chia bài cho người còn online; người offline ngồi ngoài ván này
  const roles = Object.keys(players).filter(r => players[r]?.online !== false).sort();
  const playerCount = roles.length;

  let deck = shuffle(buildBaseDeck(playerCount));

  // Total defuses = playerCount + 2; each player gets 1, rest go into the draw pile
  const totalDefuses = playerCount + 3;
  const extraDefuses = totalDefuses - playerCount; // always 2

  const hands = {};
  for (const role of roles) {
    hands[role] = [];
    for (let i = 0; i < 6; i++) {
      hands[role].push(deck.shift());
    }
    hands[role].push({
      ...createCard(CARD_TYPES.DEFUSE),
      id: `defuse_deal_${role}`
    });
  }

  const bombCount = INCLUDE_STREAKING_KITTEN ? playerCount : playerCount - 1;
  const bombs = [];
  for (let i = 0; i < bombCount; i++) {
    bombs.push({
      ...createCard(CARD_TYPES.EXPLODING_KITTEN),
      id: `bomb_${i}`
    });
  }

  const implodingKitten = {
    ...createCard(CARD_TYPES.IMPLODING_KITTEN),
    id: 'imploding_kitten_0',
    faceUp: false,
  };

  const streakingKitten = INCLUDE_STREAKING_KITTEN ? { ...createCard(CARD_TYPES.STREAKING_KITTEN), id: 'streaking_kitten_0' }: null;

  for (let i = 0; i < extraDefuses; i++) {
    deck.push({ ...createCard(CARD_TYPES.DEFUSE), id: `defuse_extra_${i}` });
  }

  deck = shuffle([...deck, ...bombs, implodingKitten, ...(streakingKitten ? [streakingKitten] : []),]);
  const startRole = roles[Math.floor(Math.random() * roles.length)];

  const playerUpdates = {};
  for (const role of Object.keys(players)) {
    const inGame = roles.includes(role);
    playerUpdates[`players/${role}/hand`] = inGame ? hands[role] : [];
    playerUpdates[`players/${role}/alive`] = inGame;
    playerUpdates[`players/${role}/rematch`] = false;
  }

  return {
    ...playerUpdates,
    status: "playing",
    // ghi đè CẢ node game → không sót seeTheFuture / alterTheFuture / winner của ván trước
    game: {
      drawPile: deck,
      discardPile: [],
      turn: startRole,
      attackStack: 0,
      nopeChain: [],
      log: [`Game started! ${players[startRole].name} goes first.`],
      phase: "play",
    },
  };
}

export async function startGame(roomId) {
  return roomTx(roomId, (room, commit) => {
    if (room.status === "playing") return; // chủ phòng bấm 2 lần → không chia bài lại
    const online = Object.values(room.players || {}).filter(p => p?.online !== false);
    if (online.length < 2) return;
    commit(buildNewGameUpdates(room.players));
  });
}

export async function playCard(roomId, playerRole, cardId, extraData = {}) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    if (!game || !players?.[playerRole] || players[playerRole].alive === false) return;
    const hand = players[playerRole].hand || [];
    const cardIdx = hand.findIndex(c => c.id === cardId);
    if (cardIdx === -1) return;
    const card = hand[cardIdx];
    const newHand = hand.filter((_, i) => i !== cardIdx);
    const discard = [...(game.discardPile || []), { ...card, marked: false }];
    const logBase = `${players[playerRole].name} played ${CARD_META[card.type]?.label ?? card.type}.`;

    // ── NOPE: can be played by ANYONE during a nope window ──
    if (card.type === CARD_TYPES.NOPE) {
      const prev = game.pendingAction;
      // Chỉ Nope được khi cửa sổ Nope ĐANG MỞ. Trước đây chỉ cần có pendingAction
      // → Nope được cả lúc đang gỡ bom (phase "defuse") và làm quả bom biến mất.
      if (!prev || !nopeOpen(game)) return;

      const nopeChain = [...(game.nopeChain || []), { by: playerRole, cardId: card.id }];
      const nopeCount = nopeChain.length;
      const isEffective = nopeCount % 2 === 1; // odd = action canceled

      const logMsg = isEffective
        ? `🚫 ${players[playerRole].name} Noped! Action canceled.`
        : `↩️ ${players[playerRole].name} Noped the Nope! Action restored.`;

      const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
      const canCounterNope = anyPlayerHasNope(updatedPlayers, playerRole);

      if (canCounterNope) {
        // Còn người có thể counter-nope → mở/giữ nope window như cũ
        commit({
          [`players/${playerRole}/hand`]: newHand,
          "game/discardPile": discard,
          "game/nopeChain": nopeChain,
          "game/nopeWindow": {
            open: true,
            expiresAt: Date.now() + 5000,
            pendingType: prev.type,
            isCurrentlyNoped: isEffective,
          },
          "game/phase": isEffective
            ? "nope_window"
            : (prev?.nopeWindowPhase || "play"),
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
      } else {
        // Không ai còn Nope → resolve ngay, khỏi chờ
        const resolutionUpdates = isEffective
          ? buildNopedRestoreUpdates(prev, game, updatedPlayers)
          : buildResolutionUpdates(prev, game, updatedPlayers);

        const logEntries = isEffective
          ? ["🚫 Action was Noped!", logMsg, ...(game.log || [])]
          : [logMsg, ...(game.log || [])];

        commit({
          [`players/${playerRole}/hand`]: newHand,
          "game/discardPile": discard,
          ...resolutionUpdates,
          "game/log": logEntries.slice(0, 20),
        });
      }
      return;
    }

    // Mọi lá khác: phải đúng lượt, phase "play", không có cửa sổ Nope đang mở
    if (!canActNow(game, players, playerRole)) return;

    // ── PAIR CAT CARDS ──
    if (CAT_CARD_TYPES.has(card.type) && extraData.isPair) {
      const partnerIdx = hand.findIndex(c => c.type === card.type && c.id !== cardId);
      if (partnerIdx === -1) return; // no pair
      const partnerCard = hand[partnerIdx];
      const finalHand = newHand.filter(c => c.id !== partnerCard.id);
      const pairDiscard = [...(game.discardPile || []), card, partnerCard];
      const logMsg = `${players[playerRole].name} played a pair of ${CARD_META[card.type]?.label ?? card.type}!`;

      const pendingObj = {
        type: "pair",
        by: playerRole,
        cardType: card.type,
        savedAttackStack: game.attackStack || 0,
        savedTurn: game.turn,
        nopeWindowPhase: "pair_target",
      };

      const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: finalHand } };
      const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

      if (canNope) {
        commit({
          [`players/${playerRole}/hand`]: finalHand,
          "game/discardPile": pairDiscard,
          "game/phase": "pair_target",
          "game/nopeChain": [],
          "game/nopeWindow": {
            open: true,
            expiresAt: Date.now() + 5000,
            pendingType: "pair",
            isCurrentlyNoped: false,
          },
          "game/pendingAction": pendingObj,
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
      } else {
        commit({
          [`players/${playerRole}/hand`]: finalHand,
          "game/discardPile": pairDiscard,
          "game/pendingAction": pendingObj,
          ...buildResolutionUpdates(pendingObj, game),
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
      }
      return;
    }

    // ── TRIPLE CAT CARDS ──
    if (CAT_CARD_TYPES.has(card.type) && extraData.isTriple) {
      const tripleSiblings = hand.filter(c => c.type === card.type && c.id !== cardId);
      if (tripleSiblings.length < 2) return;
      const siblingA = tripleSiblings[0];
      const siblingB = tripleSiblings[1];
      const finalHand = newHand.filter(c => c.id !== siblingA.id && c.id !== siblingB.id);
      const tripleDiscard = [...(game.discardPile || []), card, siblingA, siblingB];
      const logMsg = `${players[playerRole].name} played 3x ${CARD_META[card.type]?.label ?? card.type} — steal any card!`;

      const pendingObj = {
        type: "triple",
        by: playerRole,
        cardType: card.type,
        savedAttackStack: game.attackStack || 0,
        savedTurn: game.turn,
        nopeWindowPhase: "triple_target",
      };

      const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: finalHand } };
      const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

      if (canNope) {
        commit({
          [`players/${playerRole}/hand`]: finalHand,
          "game/discardPile": tripleDiscard,
          "game/phase": "triple_target",
          "game/nopeChain": [],
          "game/nopeWindow": {
            open: true,
            expiresAt: Date.now() + 5000,
            pendingType: "triple",
            isCurrentlyNoped: false,
          },
          "game/pendingAction": pendingObj,
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
      } else {
        commit({
          [`players/${playerRole}/hand`]: finalHand,
          "game/discardPile": tripleDiscard,
          "game/pendingAction": pendingObj,
          ...buildResolutionUpdates(pendingObj, game),
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
      }
      return;
    }

    // ── SINGLE CAT CARD: do nothing, show hint ──
    if (CAT_CARD_TYPES.has(card.type)) {
      // Restore card to hand — don't consume it
      return;
    }

    switch (card.type) {
      case CARD_TYPES.SKIP: {
        const turnsOwed = Math.max(0, (game.attackStack || 0) - 1);
        const nextPlayer = turnsOwed > 0 ? playerRole : getNextLivingPlayer(players, playerRole);
        const pendingObj = {
          type: "skip",
          by: playerRole,
          resolvedTurn: nextPlayer,
          resolvedAttackStack: turnsOwed,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/turn": nextPlayer,
            "game/attackStack": turnsOwed,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": {
              open: true,
              expiresAt: Date.now() + 5000,
              pendingType: "skip",
              isCurrentlyNoped: false,
            },
            "game/pendingAction": pendingObj,
            "game/log": [logBase + " Turn skipped.", ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logBase + " Turn skipped.", ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.ATTACK: {
        const nextPlayer = getNextLivingPlayer(players, playerRole);
        const newStack = (game.attackStack || 0) + 2;
        const pendingObj = {
          type: "attack",
          by: playerRole,
          resolvedTurn: nextPlayer,
          resolvedAttackStack: newStack,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);
        const logMsg = logBase + ` ${players[nextPlayer].name} must take ${newStack} turns!`;

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": {
              open: true,
              expiresAt: Date.now() + 5000,
              pendingType: "attack",
              isCurrentlyNoped: false,
            },
            "game/pendingAction": pendingObj,
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.FAVOR: {
        const { targetRole } = extraData;
        if (!targetRole) {
          // Phase: active player chooses who to favor (giữ nguyên, không có nope window)
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "favor_choose_target",
            "game/nopeChain": [],
            "game/nopeWindow": null,
            "game/pendingAction": {
              type: "favor",
              by: playerRole,
              savedAttackStack: game.attackStack || 0,
              savedTurn: game.turn,
              nopeWindowPhase: "play",
            },
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        } else {
          const pendingObj = {
            type: "favor",
            by: playerRole,
            target: targetRole,
            savedAttackStack: game.attackStack || 0,
            savedTurn: game.turn,
            nopeWindowPhase: "favor_give",
          };
          const canNope = anyPlayerHasNope(players, playerRole); // hand đã được trừ ở step 1
          const logMsg = logBase + ` ${players[targetRole].name} must give a card.`;

          if (canNope) {
            commit({
              "game/phase": "nope_window",
              "game/nopeChain": [],
              "game/nopeWindow": {
                open: true,
                expiresAt: Date.now() + 5000,
                pendingType: "favor",
                isCurrentlyNoped: false,
              },
              "game/pendingAction": pendingObj,
              "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
            });
          } else {
            commit({
              "game/pendingAction": pendingObj,
              ...buildResolutionUpdates(pendingObj, game),
              "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
            });
          }
        }
        break;
      }

      case CARD_TYPES.SHUFFLE: {
        const shuffled = shuffle(game.drawPile || []);
        const pendingObj = {
          type: "shuffle",
          by: playerRole,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": {
              open: true,
              expiresAt: Date.now() + 5000,
              pendingType: "shuffle",
              isCurrentlyNoped: false,
            },
            "game/pendingAction": pendingObj,
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/drawPile": shuffled,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.SEE_THE_FUTURE: {
        const top3 = (game.drawPile || []).slice(-3).reverse();
        const pendingObj = {
          type: "see_the_future",
          by: playerRole,
          top3,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": {
              open: true,
              expiresAt: Date.now() + 5000,
              pendingType: "see_the_future",
              isCurrentlyNoped: false,
            },
            "game/pendingAction": pendingObj,
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.ALTER_THE_FUTURE: {
        const top3 = (game.drawPile || []).slice(-3).reverse();
        const pendingObj = {
          type: "alter_the_future",
          by: playerRole,
          top3,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);
        const logMsg = logBase + " Peek at 3 cards and rearrange!";

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": {
              open: true,
              expiresAt: Date.now() + 5000,
              pendingType: "alter_the_future",
              isCurrentlyNoped: false,
            },
            "game/pendingAction": pendingObj,
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.DRAW_FROM_BOTTOM: {
        const drawPile = [...(game.drawPile || [])];
        if (drawPile.length === 0) break;

        // Draw from bottom = index 0
        const drawnCard = drawPile.shift();
        const handAfterPlay = newHand; // hand sau khi đã bỏ lá Draw From Bottom

        let resolutionUpdates;
        let logMsg;

        if (drawnCard.type === CARD_TYPES.EXPLODING_KITTEN) {
          if (hasStreakingKitten(handAfterPlay) && !hasHiddenExplodingKitten(handAfterPlay)) {
            const turnsOwed = Math.max(0, (game.attackStack || 0) - 1);
            const nextPlayer = turnsOwed > 0 ? playerRole : getNextLivingPlayer(players, playerRole);
            resolutionUpdates = {
              [`players/${playerRole}/hand`]: [...handAfterPlay, drawnCard],
              "game/drawPile": drawPile,
              "game/discardPile": discard,
              "game/turn": nextPlayer,
              "game/attackStack": turnsOwed,
              "game/phase": "play",
              "game/nopeWindow": null,
              "game/nopeChain": [],
              "game/pendingAction": null,
           };
           logMsg = logBase + " Drew from the bottom.";
          } 
          else {
            const defuseIdx = handAfterPlay.findIndex(c => c.type === CARD_TYPES.DEFUSE);
            if (defuseIdx !== -1) {
              // Có Defuse → gỡ bom, chờ đặt lại vào bộ bài
              const handAfterDefuse = handAfterPlay.filter((_, i) => i !== defuseIdx);
              resolutionUpdates = {
                [`players/${playerRole}/hand`]: handAfterDefuse,
                "game/drawPile": drawPile,
                "game/discardPile": [...discard, handAfterPlay[defuseIdx]],
                "game/phase": "defuse",
                "game/nopeWindow": null,
                "game/nopeChain": [],
                "game/pendingAction": { type: "defuse", by: playerRole, bomb: drawnCard },
              };
              logMsg = logBase + " Drew the Exploding Kitten from the bottom! Used Defuse 💣";
            } else {
              // Không có Defuse → nổ
              const newPlayers = { ...players, [playerRole]: { ...players[playerRole], alive: false } };
              const nextPlayer = getNextLivingPlayer(newPlayers, playerRole);
              const aliveRoles = Object.keys(players).filter(r => r !== playerRole && players[r].alive !== false);
              resolutionUpdates = {
                [`players/${playerRole}/hand`]: [],
                [`players/${playerRole}/alive`]: false,
                "game/drawPile": drawPile,
                "game/discardPile": [...discard, drawnCard],
                "game/turn": nextPlayer,
                "game/attackStack": 0,
                "game/phase": "play",
                "game/nopeWindow": null,
                "game/nopeChain": [],
                "game/pendingAction": null,
              };
              if (aliveRoles.length <= 1) {
                resolutionUpdates["game/winner"] = aliveRoles[0] || null;
                resolutionUpdates["status"] = "finished";
              }
              logMsg = `💥 ${players[playerRole].name} drew the Exploding Kitten from the bottom and exploded!`;
            }
          }
        } else if (drawnCard.type === CARD_TYPES.IMPLODING_KITTEN && drawnCard.faceUp) {
          // Imploding Kitten đã lật mặt ở đáy → nổ ngay, không thể Defuse
          const newPlayers = { ...players, [playerRole]: { ...players[playerRole], alive: false } };
          const nextPlayer = getNextLivingPlayer(newPlayers, playerRole);
          const aliveRoles = Object.keys(players).filter(r => r !== playerRole && players[r].alive !== false);
          resolutionUpdates = {
            [`players/${playerRole}/hand`]: [],
            [`players/${playerRole}/alive`]: false,
            "game/drawPile": drawPile,
            "game/discardPile": [...discard, drawnCard],
            "game/turn": nextPlayer,
            "game/attackStack": 0,
            "game/phase": "play",
            "game/nopeWindow": null,
            "game/nopeChain": [],
            "game/pendingAction": null,
          };
          if (aliveRoles.length <= 1) {
            resolutionUpdates["game/winner"] = aliveRoles[0] || null;
            resolutionUpdates["status"] = "finished";
          }
          logMsg = `💀 ${players[playerRole].name} drew the face-up Imploding Kitten from the bottom and imploded!`;
        } else if (drawnCard.type === CARD_TYPES.IMPLODING_KITTEN) {
          // Imploding Kitten còn úp mặt → phải đặt lại lên bộ bài, mặt up
          resolutionUpdates = {
            [`players/${playerRole}/hand`]: handAfterPlay,
            "game/drawPile": drawPile,
            "game/discardPile": discard,
            "game/phase": "place_imploding",
            "game/nopeWindow": null,
            "game/nopeChain": [],
            "game/pendingAction": { type: "place_imploding", by: playerRole, bomb: { ...drawnCard, faceUp: true } },
          };
          logMsg = logBase + " Drew the Imploding Kitten from the bottom. Place it back face-up!";
        } else {
          // Bài thường
          const turnsOwed = Math.max(0, (game.attackStack || 0) - 1);
          const nextPlayer = turnsOwed > 0 ? playerRole : getNextLivingPlayer(players, playerRole);
          resolutionUpdates = {
            [`players/${playerRole}/hand`]: [...handAfterPlay, drawnCard],
            "game/drawPile": drawPile,
            "game/discardPile": discard,
            "game/turn": nextPlayer,
            "game/attackStack": turnsOwed,
            "game/phase": "play",
            "game/nopeWindow": null,
            "game/nopeChain": [],
            "game/pendingAction": null,
          };
          logMsg = logBase + " Drew from the bottom!";
        }

        const pendingObj = {
          type: "draw_from_bottom",
          by: playerRole,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
          resolutionUpdates,
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: handAfterPlay } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: handAfterPlay,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": { open: true, expiresAt: Date.now() + 5000, pendingType: "draw_from_bottom", isCurrentlyNoped: false },
            "game/pendingAction": pendingObj,
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            ...resolutionUpdates,
            "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.SWAP_TOP_BOTTOM: {
        const drawPile = [...(game.drawPile || [])];
        if (drawPile.length >= 2) {
          // top = last element, bottom = index 0
          const top = drawPile[drawPile.length - 1];
          const bottom = drawPile[0];
          drawPile[drawPile.length - 1] = bottom;
          drawPile[0] = top;
        }

        const pendingObj = {
          type: "swap_top_bottom",
          by: playerRole,
          savedAttackStack: game.attackStack || 0,
          savedTurn: game.turn,
          nopeWindowPhase: "play",
        };

        const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
        const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

        if (canNope) {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/phase": "nope_window",
            "game/nopeChain": [],
            "game/nopeWindow": { open: true, expiresAt: Date.now() + 5000, pendingType: "swap_top_bottom", isCurrentlyNoped: false },
            "game/pendingAction": pendingObj,
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        } else {
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/discardPile": discard,
            "game/drawPile": drawPile,
            ...buildResolutionUpdates(pendingObj, game),
            "game/log": [logBase, ...(game.log || [])].slice(0, 20),
          });
        }
        break;
      }

      case CARD_TYPES.CATOMIC_BOMB: {
        // Remove all Exploding Kittens (not Imploding), shuffle, put bombs on top, end turn
        const drawPile = [...(game.drawPile || [])];
        const bombs = drawPile.filter(
          c =>
            c.type === CARD_TYPES.EXPLODING_KITTEN ||
            c.type === CARD_TYPES.IMPLODING_KITTEN
        );

        const withoutBombs = shuffle(
          drawPile.filter(
            c =>
              c.type !== CARD_TYPES.EXPLODING_KITTEN &&
              c.type !== CARD_TYPES.IMPLODING_KITTEN
          )
        );

        // Put all bomb cards back on top
        const newDrawPile = [...withoutBombs, ...bombs];

        const nextPlayer = getNextLivingPlayer(players, playerRole);
        const logMsg = logBase + ` Removed ${bombs.length} bomb(s), shuffled, returned on top. Turn ends.`;

        commit({
          [`players/${playerRole}/hand`]: newHand,
          "game/discardPile": discard,
          "game/drawPile": newDrawPile,
          "game/turn": nextPlayer,
          "game/attackStack": 0,
          "game/phase": "play",
          "game/nopeWindow": null,
          "game/pendingAction": null,
          "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
        });
        break;
      }

      case CARD_TYPES.MARK: {
        // Step 1: tiêu thụ lá Mark, mở màn hình chọn mục tiêu.
        commit({
          [`players/${playerRole}/hand`]: newHand,
          "game/discardPile": discard,
          "game/phase": "mark_choose_target",
          "game/nopeChain": [],
          "game/nopeWindow": null,
          "game/pendingAction": {
            type: "mark",
            by: playerRole,
            savedAttackStack: game.attackStack || 0,
            savedTurn: game.turn,
            nopeWindowPhase: "play",
          },
          "game/log": [logBase, ...(game.log || [])].slice(0, 20),
        });
        break;
      }

      default:
        return;
    }
  });
}

// Step 2 of Mark: mục tiêu chọn xong → lưu thông tin lá sẽ đánh dấu và mở nope window.
// Lá bài của đối thủ CHỈ được lật ngửa khi action resolve (hết nope window), không lật trước.
export async function performMark(roomId, byRole, targetRole) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    const pending = game.pendingAction;

    if (!pending || pending.type !== "mark" || pending.by !== byRole) return;
    if (game.phase !== "mark_choose_target") return;
    if (targetRole === byRole || !players[targetRole] || players[targetRole].alive === false) return;

    const targetHand = [...(players[targetRole].hand || [])];
    if (targetHand.length === 0) {
      // Mục tiêu hết bài → Mark không có tác dụng, quay lại lượt (trước đây kẹt game)
      commit({
        ...buildResolutionUpdates({ type: "mark" }, game, players),
        "game/log": [`${players[byRole].name} tried to Mark ${players[targetRole].name}, but they have no cards.`, ...(game.log || [])].slice(0, 20),
      });
      return;
    }

    const markedIdx = Math.floor(Math.random() * targetHand.length);
    const markedCardId = targetHand[markedIdx].id;

    const pendingObj = {
      type: "mark",
      by: byRole,
      target: targetRole,
      markedIdx,
      markedCardId,
      markedCardType: targetHand[markedIdx].type,
      savedAttackStack: game.attackStack || 0,
      savedTurn: game.turn,
      nopeWindowPhase: "play",
    };

    const logMsg = `${players[byRole].name} Marked a card from ${players[targetRole].name}! 🔖`;
    const canNope = anyPlayerHasNope(players, byRole);

    const updates = {
      "game/pendingAction": pendingObj,
      "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
    };

    if (canNope) {
      updates["game/phase"] = "nope_window";
      updates["game/nopeChain"] = [];
      updates["game/nopeWindow"] = {
        open: true,
        expiresAt: Date.now() + 5000,
        pendingType: "mark",
        isCurrentlyNoped: false,
      };
    } else {
      Object.assign(updates, buildResolutionUpdates(pendingObj, game, players));
    }

    commit(updates);
  });
}

// Called when nope window expires (client-side timer calls this)
export async function resolveNopeWindow(roomId) {
  return roomTx(roomId, (room, commit) => {
    const { game } = room;
    const pending = game?.pendingAction;
    const nopeWindow = game?.nopeWindow;

    if (!nopeWindow?.open || !pending) return;

    const nopeCount = (game.nopeChain || []).length;
    const isNoped = nopeCount % 2 === 1;

    if (isNoped) {
      // Action was noped — restore state before the card was played
      commit({
        ...buildNopedRestoreUpdates(pending, game, room.players),
        "game/log": ["🚫 Action was Noped!", ...(game.log || [])].slice(0, 20),
      });
      return;
    }

    // Not noped — resolve the action
    commit(buildResolutionUpdates(pending, game, room.players));
  });
}

export async function drawCard(roomId, playerRole) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    // Trước đây chỉ kiểm tra lượt → rút được cả lúc đang Nope / gỡ bom / chờ Favor
    if (!canActNow(game, players, playerRole)) return;

    const drawPile = [...(game.drawPile || [])];
    if (drawPile.length === 0) return;

    const drawnCard = drawPile.pop();
    const hand = [...(players[playerRole].hand || [])];
    const attackStack = game.attackStack || 0;

    // ── Exploding Kitten ──
    if (drawnCard.type === CARD_TYPES.EXPLODING_KITTEN) {
      if (hasStreakingKitten(hand) && !hasHiddenExplodingKitten(hand)) {
          const newHand = [...hand, drawnCard];
          const newAttackStack = Math.max(0, attackStack - 1);
          const nextPlayer = newAttackStack > 0 ? playerRole : getNextLivingPlayer(players, playerRole);
          commit({
            [`players/${playerRole}/hand`]: newHand,
            "game/drawPile": drawPile,
          "game/turn": nextPlayer,
          "game/attackStack": newAttackStack,
          "game/phase": "play",
          "game/nopeWindow": null,
            "game/log": [`${players[playerRole].name} drew a card.`, ...(game.log || [])].slice(0, 20),
          });
          return;
        }

      const defuseIdx = hand.findIndex(c => c.type === CARD_TYPES.DEFUSE);
      if (defuseIdx !== -1) {
        const newHand = hand.filter((_, i) => i !== defuseIdx);
        const discard = [...(game.discardPile || []), hand[defuseIdx]];
        commit({
          [`players/${playerRole}/hand`]: newHand,
          "game/drawPile": drawPile,
          "game/discardPile": discard,
          "game/phase": "defuse",
          "game/nopeWindow": null,
          "game/pendingAction": { type: "defuse", by: playerRole, bomb: drawnCard },
          "game/log": [`${players[playerRole].name} drew the Exploding Kitten! Used Defuse 💣`, ...(game.log || [])].slice(0, 20),
        });
      } else {
        const newPlayers = { ...players, [playerRole]: { ...players[playerRole], alive: false } };
        const nextPlayer = getNextLivingPlayer(newPlayers, playerRole);
        const aliveRoles = Object.keys(players).filter(r => r !== playerRole && players[r].alive !== false);
        const updates = {
          [`players/${playerRole}/alive`]: false,
          [`players/${playerRole}/hand`]: [],
          "game/drawPile": drawPile,
          "game/discardPile": [...(game.discardPile || []), drawnCard],
          "game/turn": nextPlayer,
          "game/attackStack": 0,
          "game/phase": "play",
          "game/nopeWindow": null,
          "game/log": [`💥 ${players[playerRole].name} exploded! No defuse!`, ...(game.log || [])].slice(0, 20),
        };
        if (aliveRoles.length <= 1) {
          updates["game/winner"] = aliveRoles[0] || null;
          updates["status"] = "finished";
        }
        commit(updates);
      }
      return;
    }

    // ── Imploding Kitten ──
    if (drawnCard.type === CARD_TYPES.IMPLODING_KITTEN) {
      if (drawnCard.faceUp) {
        const newPlayers = { ...players, [playerRole]: { ...players[playerRole], alive: false } };
        const nextPlayer = getNextLivingPlayer(newPlayers, playerRole);
        const aliveRoles = Object.keys(players).filter(r => r !== playerRole && players[r].alive !== false);
        const updates = {
          [`players/${playerRole}/alive`]: false,
          [`players/${playerRole}/hand`]: [],
          "game/drawPile": drawPile,
          "game/discardPile": [...(game.discardPile || []), drawnCard],
          "game/turn": nextPlayer,
          "game/attackStack": 0,
          "game/phase": "play",
          "game/nopeWindow": null,
          "game/log": [`💀 ${players[playerRole].name} drew the face-up Imploding Kitten and imploded!`, ...(game.log || [])].slice(0, 20),
        };
        if (aliveRoles.length <= 1) {
          updates["game/winner"] = aliveRoles[0] || null;
          updates["status"] = "finished";
        }
        commit(updates);
      } else {
        commit({
          "game/drawPile": drawPile,
          "game/phase": "place_imploding",
          "game/pendingAction": { type: "place_imploding", by: playerRole, bomb: { ...drawnCard, faceUp: true } },
          "game/log": [`${players[playerRole].name} drew the Imploding Kitten. Place it back face-up!`, ...(game.log || [])].slice(0, 20),
        });
      }
      return;
    }

    // ── Normal card ──
    const newHand = [...hand, drawnCard];
    const newAttackStack = Math.max(0, attackStack - 1);
    const nextPlayer = newAttackStack > 0 ? playerRole : getNextLivingPlayer(players, playerRole);
    commit({
      [`players/${playerRole}/hand`]: newHand,
      "game/drawPile": drawPile,
      "game/turn": nextPlayer,
      "game/attackStack": newAttackStack,
      "game/phase": "play",
      "game/nopeWindow": null,
      "game/log": [`${players[playerRole].name} drew a card.`, ...(game.log || [])].slice(0, 20),
    });
  });
}

export async function placeBombAfterDefuse(roomId, playerRole, position) {
  return roomTx(roomId, (room, commit) => placeBombAfterDefuseTx(room, commit, playerRole, position));
}

function placeBombAfterDefuseTx(room, commit, playerRole, position) {
  const { game, players } = room;
  const pending = game?.pendingAction;
  // Chỉ người đang gỡ bom, đúng phase. (Bấm 2 lần trước đây có thể nhân đôi quả bom.)
  if (game?.phase !== "defuse" || pending?.type !== "defuse" || pending.by !== playerRole) return;
  const drawPile = [...(game.drawPile || [])];
  const bomb = pending.bomb;
  if (!bomb) return;

  // The deck is drawn from the END of the array (drawPile.pop()), so the
  // visual "top" of the deck is the last element. `position` comes from the UI
  // where 0 = top of the deck. Convert it to the correct array index so that
  // position 0 places the bomb on top (drawn next).
  const fromTop = Math.max(0, Math.min(position, drawPile.length));
  const insertIdx = drawPile.length - fromTop;
  drawPile.splice(insertIdx, 0, bomb);

  const attackStack = game.attackStack || 0;
  // Bom nhận qua Favor / trộm bài → KHÔNG phải do rút bài, nên không kết thúc
  // lượt: trả lượt lại cho người đang đi (trước đây họ bị mất lượt oan).
  const newAttackStack = pending.keepTurn ? attackStack : Math.max(0, attackStack - 1);
  const nextPlayer = pending.keepTurn
    ? (pending.returnTurn || game.turn)
    : (newAttackStack > 0 ? playerRole : getNextLivingPlayer(players, playerRole));
  const logMsg = `${players[playerRole].name} placed the bomb back. 😅`;

  commit({
    "game/drawPile": drawPile,
    "game/turn": nextPlayer,
    "game/attackStack": newAttackStack,
    "game/phase": "play",
    "game/pendingAction": null,
    "game/nopeWindow": null,
    "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
  });
}

export async function placeImplodingKitten(roomId, playerRole, position) {
  return roomTx(roomId, (room, commit) => placeImplodingKittenTx(room, commit, playerRole, position));
}

function placeImplodingKittenTx(room, commit, playerRole, position) {
  const { game, players } = room;
  const pending = game?.pendingAction;
  if (game?.phase !== "place_imploding" || pending?.type !== "place_imploding" || pending.by !== playerRole) return;
  if (!pending.bomb) return;
  const drawPile = [...(game.drawPile || [])];
  const card = { ...pending.bomb, faceUp: true };

  const fromTop = Math.max(0, Math.min(position, drawPile.length));
  const insertIdx = drawPile.length - fromTop;
  drawPile.splice(insertIdx, 0, card);

  const attackStack = game.attackStack || 0;
  const newAttackStack = Math.max(0, attackStack - 1);
  const nextPlayer = newAttackStack > 0 ? playerRole : getNextLivingPlayer(players, playerRole);

  commit({
    "game/drawPile": drawPile,
    "game/turn": nextPlayer,
    "game/attackStack": newAttackStack,
    "game/phase": "play",
    "game/pendingAction": null,
    "game/log": [`Imploding Kitten placed back face-up! 👀`, ...(game.log || [])].slice(0, 20),
  });
}

// Target gives a specific card they choose to the favor requester
export async function giveFavorCard(roomId, giverRole, cardId) {
  return roomTx(roomId, (room, commit) => giveFavorCardTx(room, commit, giverRole, cardId));
}

function giveFavorCardTx(room, commit, giverRole, cardId) {
  const { game, players } = room;
  const pending = game?.pendingAction;
  if (!pending || pending.type !== "favor") return;
  // Chỉ người bị Favor, đúng phase, sau khi cửa sổ Nope đã đóng
  if (game.phase !== "favor_give" || pending.target !== giverRole || nopeOpen(game)) return;

  const giverHand = [...(players[giverRole].hand || [])];
  const cardIdx = giverHand.findIndex(c => c.id === cardId);
  if (cardIdx === -1) return;
  const card = giverHand[cardIdx];
  const newGiverHand = giverHand.filter((_, i) => i !== cardIdx);
  const receiverRole = pending.by;

  // ── Case A: lá cho đi CHÍNH LÀ Exploding Kitten đang giấu → người NHẬN lãnh bom ──
  if (card.type === CARD_TYPES.EXPLODING_KITTEN) {
    const receiverHand = [...(players[receiverRole].hand || [])];
    const receiverDefuseIdx = receiverHand.findIndex(c => c.type === CARD_TYPES.DEFUSE);
    const logBase2 = `${players[giverRole].name} gave a card to ${players[receiverRole].name}`;

    if (receiverDefuseIdx !== -1) {
      const receiverHandAfterDefuse = receiverHand.filter((_, i) => i !== receiverDefuseIdx);
      commit({
        [`players/${giverRole}/hand`]: newGiverHand,
        [`players/${receiverRole}/hand`]: receiverHandAfterDefuse,
        "game/discardPile": [...(game.discardPile || []), receiverHand[receiverDefuseIdx]],
        "game/phase": "defuse",
        "game/pendingAction": { type: "defuse", by: receiverRole, bomb: card, keepTurn: true, returnTurn: receiverRole },
        "game/nopeWindow": null,
        "game/turn": receiverRole,
        "game/attackStack": game.attackStack || 0,
        "game/log": [`💣 ${logBase2} — it was an Exploding Kitten! Used Defuse.`, ...(game.log || [])].slice(0, 20),
      });
    } else {
      const newPlayers = { ...players, [receiverRole]: { ...players[receiverRole], alive: false } };
      const nextPlayer = getNextLivingPlayer(newPlayers, receiverRole);
      const aliveRoles = Object.keys(players).filter(r => r !== receiverRole && players[r].alive !== false);
      const updates = {
        [`players/${giverRole}/hand`]: newGiverHand,
        [`players/${receiverRole}/hand`]: [],
        [`players/${receiverRole}/alive`]: false,
        "game/discardPile": [...(game.discardPile || []), card],
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/turn": nextPlayer,
        "game/attackStack": 0,
        "game/log": [`💥 ${logBase2} — it was an Exploding Kitten! ${players[receiverRole].name} exploded!`, ...(game.log || [])].slice(0, 20),
      };
      if (aliveRoles.length <= 1) {
        updates["game/winner"] = aliveRoles[0] || null;
        updates["status"] = "finished";
      }
      commit(updates);
    }
    return;
  }

  // ── Case B: lá cho đi là Streaking Kitten, người CHO vẫn đang giấu bom → người CHO lãnh bom ──
  if (card.type === CARD_TYPES.STREAKING_KITTEN && hasHiddenExplodingKitten(newGiverHand)) {
    const bombIdx = newGiverHand.findIndex(c => c.type === CARD_TYPES.EXPLODING_KITTEN);
    const hiddenBomb = newGiverHand[bombIdx];
    const handWithoutBomb = newGiverHand.filter((_, i) => i !== bombIdx);
    const giverDefuseIdx = handWithoutBomb.findIndex(c => c.type === CARD_TYPES.DEFUSE);
    const receiverHand = [...(players[receiverRole].hand || []), card];
    const logBase2 = `${players[giverRole].name} gave away the Streaking Kitten — the hidden bomb goes off!`;

    if (giverDefuseIdx !== -1) {
      const finalGiverHand = handWithoutBomb.filter((_, i) => i !== giverDefuseIdx);
      commit({
        [`players/${giverRole}/hand`]: finalGiverHand,
        [`players/${receiverRole}/hand`]: receiverHand,
        "game/discardPile": [...(game.discardPile || []), handWithoutBomb[giverDefuseIdx]],
        "game/phase": "defuse",
        "game/pendingAction": { type: "defuse", by: giverRole, bomb: hiddenBomb, keepTurn: true, returnTurn: receiverRole },
        "game/nopeWindow": null,
        "game/turn": receiverRole,
        "game/attackStack": game.attackStack || 0,
        "game/log": [`💣 ${logBase2} Used Defuse.`, ...(game.log || [])].slice(0, 20),
      });
    } else {
      // Người CHO nổ — nhưng đang là lượt của người NHẬN, nên lượt giữ nguyên
      // (trước đây lượt bị nhảy sang người sau người cho, attack stack bị xoá).
      const aliveRoles = Object.keys(players).filter(r => r !== giverRole && players[r].alive !== false);
      const updates = {
        [`players/${giverRole}/hand`]: [],
        [`players/${giverRole}/alive`]: false,
        [`players/${receiverRole}/hand`]: receiverHand,
        "game/discardPile": [...(game.discardPile || []), hiddenBomb],
        "game/phase": "play",
        "game/pendingAction": null,
        "game/nopeWindow": null,
        "game/turn": receiverRole,
        "game/attackStack": game.attackStack || 0,
        "game/log": [`💥 ${logBase2} ${players[giverRole].name} exploded!`, ...(game.log || [])].slice(0, 20),
      };
      if (aliveRoles.length <= 1) {
        updates["game/winner"] = aliveRoles[0] || null;
        updates["status"] = "finished";
      }
      commit(updates);
    }
    return;
  }

  // ── Trường hợp bình thường (giữ nguyên logic gốc) ──
  const receiverHand = [...(players[receiverRole].hand || []), { ...card, marked: false }];
  const logMsg = `${players[giverRole].name} gave ${CARD_META[card.type]?.label ?? card.type} to ${players[receiverRole].name}.`;

  commit({
    [`players/${giverRole}/hand`]: newGiverHand,
    [`players/${receiverRole}/hand`]: receiverHand,
    "game/phase": "play",
    "game/pendingAction": null,
    "game/nopeWindow": null,
    "game/turn": receiverRole,
    "game/attackStack": game.attackStack || 0,
    "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
  });
}

export async function tradeFiveCatsForDefuse(roomId, playerRole, cardIds) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    if (!canActNow(game, players, playerRole)) return;

    const hand = [...(players[playerRole].hand || [])];
    if (!Array.isArray(cardIds) || cardIds.length !== 5) return;

    const cardsToDiscard = [];
    const seenTypes = new Set();
    for (const id of cardIds) {
      const c = hand.find(h => h.id === id);
      if (!c || !CAT_CARD_TYPES.has(c.type)) return;
      if (seenTypes.has(c.type)) return; // 5 lá mèo phải khác loại nhau
      seenTypes.add(c.type);
      cardsToDiscard.push(c);
    }

    const newHand = hand.filter(c => !cardIds.includes(c.id));
    const discard = [...(game.discardPile || []), ...cardsToDiscard.map(c => ({ ...c, marked: false }))];
    const drawPile = [...(game.drawPile || [])];
    const defuseIdx = drawPile.findIndex(c => c.type === CARD_TYPES.DEFUSE);

    let defuseCard = null;
    let drawPileAfterRemoval = drawPile;
    let logMsg;
    if (defuseIdx !== -1) {
      drawPileAfterRemoval = [...drawPile];
      [defuseCard] = drawPileAfterRemoval.splice(defuseIdx, 1);
      logMsg = `${players[playerRole].name} Trade 5 cats different for defuse`;
    } else {
      logMsg = `${players[playerRole].name} No defuse in the deck`;
    }

    const pendingObj = {
      type: "trade_cats",
      by: playerRole,
      handAfterDiscard: newHand,
      defuseCard,
      drawPileAfterRemoval,
      savedAttackStack: game.attackStack || 0,
      savedTurn: game.turn,
      nopeWindowPhase: "play",
    };

    const updatedPlayers = { ...players, [playerRole]: { ...players[playerRole], hand: newHand } };
    const canNope = anyPlayerHasNope(updatedPlayers, playerRole);

    if (canNope) {
      commit({
        [`players/${playerRole}/hand`]: newHand,
        "game/discardPile": discard,
        "game/phase": "nope_window",
        "game/nopeChain": [],
        "game/nopeWindow": {
          open: true,
          expiresAt: Date.now() + 5000,
          pendingType: "trade_cats",
          isCurrentlyNoped: false,
        },
        "game/pendingAction": pendingObj,
        "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
      });
    } else {
      commit({
        [`players/${playerRole}/hand`]: newHand,
        "game/discardPile": discard,
        ...buildResolutionUpdates(pendingObj, game),
        "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
      });
    }
  });
}

// ─── Trộm bài (Pair / Triple) ────────────────────────────────────────────────
function explodeUpdates(players, role) {
  const aliveRoles = Object.keys(players).filter(r => r !== role && players[r].alive !== false);
  const u = {
    [`players/${role}/hand`]: [],
    [`players/${role}/alive`]: false,
  };
  if (aliveRoles.length <= 1) {
    u["game/winner"] = aliveRoles[0] || null;
    u["status"] = "finished";
  }
  return u;
}

/**
 * Kết quả khi thiefRole lấy lá ở vị trí stolenIdx trong tay targetRole.
 * Dùng chung cho Pair và Triple (trước đây Triple thiếu các ca bom / Streaking).
 */
function stealResultUpdates(game, players, thiefRole, targetRole, stolenIdx, logNormal) {
  const targetHand = [...(players[targetRole].hand || [])];
  const stolen = targetHand[stolenIdx];
  const newTargetHand = targetHand.filter((_, i) => i !== stolenIdx);
  const base = {
    "game/phase": "play",
    "game/pendingAction": null,
    "game/nopeWindow": null,
    "game/nopeChain": [],
    "game/turn": thiefRole,
    "game/attackStack": game.attackStack || 0,
  };
  const log = (msg) => ({ "game/log": [msg, ...(game.log || [])].slice(0, 20) });

  // ── Case A: trộm trúng Exploding Kitten đang giấu → THỦ PHẠM lãnh bom ──
  if (stolen.type === CARD_TYPES.EXPLODING_KITTEN) {
    const thiefHand = [...(players[thiefRole].hand || [])];
    const defIdx = thiefHand.findIndex(c => c.type === CARD_TYPES.DEFUSE);
    const msg = `${players[thiefRole].name} stole a card from ${players[targetRole].name}`;
    if (defIdx !== -1) {
      return {
        ...base,
        [`players/${targetRole}/hand`]: newTargetHand,
        [`players/${thiefRole}/hand`]: thiefHand.filter((_, i) => i !== defIdx),
        "game/discardPile": [...(game.discardPile || []), thiefHand[defIdx]],
        "game/phase": "defuse",
        "game/pendingAction": { type: "defuse", by: thiefRole, bomb: stolen, keepTurn: true, returnTurn: thiefRole },
        ...log(`💣 ${msg} — it was an Exploding Kitten! Used Defuse.`),
      };
    }
    const newPlayers = { ...players, [thiefRole]: { ...players[thiefRole], alive: false } };
    return {
      ...base,
      [`players/${targetRole}/hand`]: newTargetHand,
      ...explodeUpdates(players, thiefRole),
      "game/discardPile": [...(game.discardPile || []), stolen],
      "game/turn": getNextLivingPlayer(newPlayers, thiefRole),
      "game/attackStack": 0,
      ...log(`💥 ${msg} — it was an Exploding Kitten! ${players[thiefRole].name} exploded!`),
    };
  }

  // ── Case B: trộm trúng Streaking Kitten, MỤC TIÊU vẫn đang giấu bom → MỤC TIÊU lãnh bom ──
  if (stolen.type === CARD_TYPES.STREAKING_KITTEN && hasHiddenExplodingKitten(newTargetHand)) {
    const bombIdx = newTargetHand.findIndex(c => c.type === CARD_TYPES.EXPLODING_KITTEN);
    const hiddenBomb = newTargetHand[bombIdx];
    const handWithoutBomb = newTargetHand.filter((_, i) => i !== bombIdx);
    const defIdx = handWithoutBomb.findIndex(c => c.type === CARD_TYPES.DEFUSE);
    const thiefHand = [...(players[thiefRole].hand || []), { ...stolen, marked: false }];
    const msg = `${players[targetRole].name}'s Streaking Kitten was stolen — the hidden bomb goes off!`;
    if (defIdx !== -1) {
      return {
        ...base,
        [`players/${targetRole}/hand`]: handWithoutBomb.filter((_, i) => i !== defIdx),
        [`players/${thiefRole}/hand`]: thiefHand,
        "game/discardPile": [...(game.discardPile || []), handWithoutBomb[defIdx]],
        "game/phase": "defuse",
        "game/pendingAction": { type: "defuse", by: targetRole, bomb: hiddenBomb, keepTurn: true, returnTurn: thiefRole },
        ...log(`💣 ${msg} Used Defuse.`),
      };
    }
    return {
      ...base,
      ...explodeUpdates(players, targetRole),
      [`players/${thiefRole}/hand`]: thiefHand,
      "game/discardPile": [...(game.discardPile || []), hiddenBomb],
      ...log(`💥 ${msg} ${players[targetRole].name} exploded!`),
    };
  }

  // ── Bình thường ──
  return {
    ...base,
    [`players/${thiefRole}/hand`]: [...(players[thiefRole].hand || []), { ...stolen, marked: false }],
    [`players/${targetRole}/hand`]: newTargetHand,
    ...log(logNormal(stolen)),
  };
}

/** Kiểm tra chung cho bước chọn mục tiêu trộm bài */
function stealAllowed(game, players, thiefRole, targetRole, phase, type) {
  const pending = game?.pendingAction;
  return game?.phase === phase && pending?.type === type && pending.by === thiefRole
    && !nopeOpen(game) // phải chờ hết cửa sổ Nope — trước đây trộm xong trước khi ai kịp Nope
    && targetRole !== thiefRole && players?.[targetRole] && players[targetRole].alive !== false;
}

// Pair steal: thief chose a target AND a specific (face-down) card position to steal.
// cardIndex is the position the thief picked while the card was still face-down.
// Falls back to random only if no valid index is provided (backwards compatible).
export async function stealPairCard(roomId, thiefRole, targetRole, cardIndex = null) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    if (!stealAllowed(game, players, thiefRole, targetRole, "pair_target", "pair")) return;

    const targetHand = players[targetRole].hand || [];
    if (targetHand.length === 0) {
      commit({
        ...buildResolutionUpdates({ type: "default" }, game, players),
        "game/log": [`${players[targetRole].name} has no cards — nothing to steal.`, ...(game.log || [])].slice(0, 20),
      });
      return;
    }
    const validIndex = Number.isInteger(cardIndex) && cardIndex >= 0 && cardIndex < targetHand.length;
    const stolenIdx = validIndex ? cardIndex : Math.floor(Math.random() * targetHand.length);
    commit(stealResultUpdates(game, players, thiefRole, targetRole, stolenIdx,
      () => `${players[thiefRole].name} stole a card from ${players[targetRole].name}! Still must draw.`));
  });
}

const UNNAMEABLE_TYPES = new Set([CARD_TYPES.EXPLODING_KITTEN, CARD_TYPES.IMPLODING_KITTEN]);

export async function stealTripleCard(roomId, thiefRole, targetRole, cardType) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    if (!stealAllowed(game, players, thiefRole, targetRole, "triple_target", "triple")) return;
    if (!cardType || UNNAMEABLE_TYPES.has(cardType)) return;

    const targetHand = players[targetRole].hand || [];
    const matchIdx = targetHand.findIndex(c => c.type === cardType);
    const label = CARD_META[cardType]?.label ?? cardType;
    if (matchIdx === -1) {
      commit({
        ...buildResolutionUpdates({ type: "default" }, game, players),
        "game/turn": thiefRole,
        "game/attackStack": game.attackStack || 0,
        "game/log": [`${players[thiefRole].name} tried to steal ${label} from ${players[targetRole].name}, but they didn't have one! 3 cats wasted.`, ...(game.log || [])].slice(0, 20),
      });
      return;
    }
    commit(stealResultUpdates(game, players, thiefRole, targetRole, matchIdx,
      () => `${players[thiefRole].name} stole ${label} from ${players[targetRole].name}!`));
  });
}

export async function closeSeeTheFuture(roomId) {
  return roomTx(roomId, (room, commit) => {
    if (room.game?.phase !== "see_future") return; // đóng muộn không được ghi đè phase mới
    commit({ "game/seeTheFuture": null, "game/phase": "play", "game/nopeWindow": null });
  });
}

/**
 * Sắp xếp lại 3 lá trên cùng. Chỉ nhận THỨ TỰ (theo id) của đúng các lá đã
 * được xem — trước đây ghi thẳng lá bài do client gửi lên (có thể chèn lá bất
 * kỳ) và luôn bỏ 3 lá dù bộ bài còn ít hơn 3.
 */
export async function reorderAlterTheFuture(roomId, playerRole, reorderedCards) {
  return roomTx(roomId, (room, commit) => {
    const { game } = room;
    const alter = game?.alterTheFuture;
    if (!game || game.phase !== "alter_future" || alter?.forPlayer !== playerRole) return;

    const shown = alter.cards || [];
    const ids = (reorderedCards || []).map(c => c?.id);
    if (ids.length !== shown.length || new Set(ids).size !== ids.length) return;
    const byId = Object.fromEntries(shown.map(c => [c.id, c]));
    if (!ids.every(id => byId[id])) return;

    const drawPile = [...(game.drawPile || [])];
    const topIds = drawPile.slice(-shown.length).map(c => c.id);
    if (!topIds.every(id => byId[id])) return; // bộ bài đã đổi từ lúc xem

    drawPile.splice(drawPile.length - shown.length, shown.length);
    // UI gửi theo thứ tự trên → dưới; đỉnh bộ bài là cuối mảng
    for (let i = ids.length - 1; i >= 0; i--) drawPile.push(byId[ids[i]]);

    commit({
      "game/drawPile": drawPile,
      "game/alterTheFuture": null,
      "game/phase": "play",
      "game/pendingAction": null,
      "game/nopeWindow": null,
    });
  });
}

/**
 * Chơi lại: ghi cờ rematch và — nếu mọi người còn online đã sẵn sàng — chia ván
 * mới, tất cả trong MỘT transaction. Bản cũ: cờ của người offline chặn mãi, và
 * 2 client có thể cùng gọi startGame (chia bài 2 lần).
 */
export async function requestRematch(roomId, playerRole) {
  return roomTx(roomId, (room, commit) => {
    const players = room.players || {};
    if (!players[playerRole] || room.status !== "finished") return;
    const want = { ...players, [playerRole]: { ...players[playerRole], rematch: true } };
    const online = Object.keys(want).filter(r => want[r]?.online !== false);
    if (online.length >= 2 && online.every(r => want[r].rematch === true)) {
      commit(buildNewGameUpdates(want));
    } else {
      commit({ [`players/${playerRole}/rematch`]: true });
    }
  });
}

// ─── Favor: chọn mục tiêu ────────────────────────────────────────────────────
// Thay cho việc UI tự ghi thẳng pendingAction/nopeWindow (không kiểm tra gì).
export async function chooseFavorTarget(roomId, byRole, targetRole) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    const pending = game?.pendingAction;
    if (game?.phase !== "favor_choose_target" || pending?.type !== "favor" || pending.by !== byRole) return;
    if (targetRole === byRole || !players?.[targetRole] || players[targetRole].alive === false) return;

    if ((players[targetRole].hand || []).length === 0) {
      commit({
        ...buildResolutionUpdates({ type: "default" }, game, players),
        "game/log": [`${players[targetRole].name} has no cards to give.`, ...(game.log || [])].slice(0, 20),
      });
      return;
    }
    const pendingObj = { ...pending, target: targetRole, nopeWindowPhase: "favor_give" };
    const logMsg = `${players[byRole].name} asked ${players[targetRole].name} for a Favor.`;
    if (anyPlayerHasNope(players, byRole)) {
      commit({
        "game/phase": "nope_window",
        "game/nopeChain": [],
        "game/nopeWindow": { open: true, expiresAt: Date.now() + 5000, pendingType: "favor", isCurrentlyNoped: false },
        "game/pendingAction": pendingObj,
        "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
      });
    } else {
      commit({
        "game/pendingAction": pendingObj,
        ...buildResolutionUpdates(pendingObj, game, players),
        "game/log": [logMsg, ...(game.log || [])].slice(0, 20),
      });
    }
  });
}

// ─── Người chơi bị treo (mất kết nối) ────────────────────────────────────────
/** Ai đang phải thao tác ở trạng thái hiện tại (null = không ai / đang chờ Nope) */
export function stalledRole(game) {
  if (!game || game.nopeWindow?.open) return null;
  const p = game.pendingAction;
  switch (game.phase) {
    case "play": return game.turn;
    case "favor_give": return p?.target ?? null;
    case "defuse":
    case "place_imploding":
    case "favor_choose_target":
    case "mark_choose_target":
    case "pair_target":
    case "triple_target": return p?.by ?? null;
    case "see_future": return game.seeTheFuture?.forPlayer ?? null;
    case "alter_future": return game.alterTheFuture?.forPlayer ?? null;
    default: return null;
  }
}

/**
 * Bất kỳ client nào cũng gọi được khi người đang phải thao tác đã offline đủ
 * lâu. Chỉ có hiệu lực nếu LÚC GHI người đó vẫn offline và trạng thái vẫn đúng
 * như client đã thấy (expectedPhase/expectedRole) → gọi trùng cũng không sao.
 */
export async function resolveOfflineStall(roomId, expectedRole, expectedPhase) {
  return roomTx(roomId, (room, commit) => {
    const { game, players } = room;
    if (!game || room.status !== "playing" || game.phase !== expectedPhase) return;
    const role = stalledRole(game);
    if (!role || role !== expectedRole || players?.[role]?.online !== false) return;
    const name = players[role].name;
    const note = (msg) => [`⏱ ${name} is offline — ${msg}`, ...(game.log || [])].slice(0, 20);
    const pending = game.pendingAction;

    switch (game.phase) {
      case "play": {
        // bỏ lượt (như Skip, không rút bài)
        const stack = Math.max(0, (game.attackStack || 0) - 1);
        commit({
          "game/turn": stack > 0 ? role : getNextLivingPlayer(players, role),
          "game/attackStack": stack,
          "game/log": note("turn skipped."),
        });
        return;
      }
      case "favor_give": {
        const hand = players[role].hand || [];
        if (hand.length === 0) return;
        const pick = hand[Math.floor(Math.random() * hand.length)];
        let u = null;
        giveFavorCardTx(room, (x) => { u = x; }, role, pick.id);
        if (u) commit({ ...u, "game/log": [...note("gave a random card."), ...(u["game/log"] || []).slice(0, 1)].slice(0, 20) });
        return;
      }
      case "defuse": {
        const pos = Math.floor(Math.random() * ((game.drawPile || []).length + 1));
        let u = null;
        placeBombAfterDefuseTx(room, (x) => { u = x; }, role, pos);
        if (u) commit({ ...u, "game/log": note("bomb placed at a random spot.") });
        return;
      }
      case "place_imploding": {
        const pos = Math.floor(Math.random() * ((game.drawPile || []).length + 1));
        let u = null;
        placeImplodingKittenTx(room, (x) => { u = x; }, role, pos);
        if (u) commit({ ...u, "game/log": note("Imploding Kitten placed at a random spot.") });
        return;
      }
      default:
        // đang chọn mục tiêu / xem bài → huỷ hành động, quay về lượt
        commit({
          "game/phase": "play",
          "game/pendingAction": null,
          "game/nopeWindow": null,
          "game/nopeChain": [],
          "game/seeTheFuture": null,
          "game/alterTheFuture": null,
          "game/turn": pending?.savedTurn || game.turn,
          "game/attackStack": pending?.savedAttackStack ?? game.attackStack ?? 0,
          "game/log": note("action cancelled."),
        });
    }
  });
}

import { db, serverNow } from "../firebase";
import { ref, runTransaction } from "firebase/database";
import { roomTx, onlineSlots } from "../roomService";

export const WORD_LIST = [
  "about","above","abuse","actor","acute","admit","adopt","adult","after","again",
  "agent","agree","ahead","alarm","album","alert","alike","align","alive","alley",
  "allow","alone","along","alter","angel","anger","angle","angry","anime","ankle",
  "annex","antic","anvil","aorta","apple","apply","arena","argue","arise","armor",
  "aroma","arose","array","arrow","aside","attic","audio","audit","avoid","awake",
  "award","aware","awful","badly","baker","basic","basis","batch","beach","began",
  "begin","being","below","bench","bible","birth","black","blade","blame","bland",
  "blank","blast","blaze","bleed","blend","bless","blind","block","blood","bloom",
  "blown","blues","blunt","board","boost","booth","bound","boxer","brace","brain",
  "brand","brave","bread","break","breed","brick","bride","brief","bring","broad",
  "broke","brook","brown","brush","buddy","build","built","bulge","bunch","burst",
  "buyer","cabin","camel","candy","cargo","carry","catch","cause","chain","chair",
  "chaos","charm","chart","chase","cheap","check","cheek","chess","chest","chief",
  "child","china","choir","chunk","civic","civil","claim","class","clean","clear",
  "clerk","click","cliff","climb","cling","clock","clone","close","cloud","coach",
  "coast","color","comes","comic","comma","coral","count","court","cover","crack",
  "craft","crash","crazy","cream","crime","crisp","cross","crowd","crown","cruel",
  "crush","curve","cyber","daily","dance","dated","debut","decay","decor","decoy",
  "delay","delta","dense","depth","derby","devil","disco","dodge","doing","doubt",
  "dough","draft","drain","drama","drank","drawl","drawn","dream","dress","drift",
  "drill","drink","drive","drops","drove","drunk","dryer","dummy","dusty","dying",
  "eager","eagle","early","earth","eight","elite","email","empty","enemy","enjoy",
  "enter","entry","equal","error","essay","ethos","event","every","exact","exist",
  "extra","fable","faint","faith","false","fancy","fatal","fault","feast","fence",
  "fever","field","fiery","fifth","fifty","fight","final","first","fixed","flame",
  "flash","flask","fleet","flesh","float","floor","focus","force","forge","forth",
  "forum","found","frail","frame","frank","fraud","fresh","front","froze","fruit",
  "funny","fuzzy","ghost","giant","given","gland","glare","glass","gloom","gloss",
  "glove","going","grace","grade","grain","grand","grant","grasp","grass","graze",
  "great","green","greet","grief","grill","grind","groan","groin","groom","group",
  "grove","grown","gruff","guard","guess","guide","guilt","guise","gusto","haiku",
  "handy","harsh","haven","heart","heavy","hence","herbs","hinge","hippo","hoard",
  "honor","horse","hotel","house","human","humor","hurry","hyper","ideal","image",
  "inbox","index","indie","inner","input","issue","ivory","joker","joint","joust",
  "judge","juice","jumbo","karma","kayak","knife","knock","known","label","lance",
  "laser","later","laugh","layer","learn","lease","legal","lemon","level","light",
  "limit","lingo","liver","local","lodge","logic","loopy","lower","loyal","lucky",
  "lunar","lying","magic","major","maker","manor","maple","match","maxim","mayor",
  "media","merit","micro","might","mimic","minor","minus","model","money","month",
  "moral","motor","motto","mount","mouse","mouth","moved","movie","music","naive",
  "naked","nasty","naval","nerve","never","night","ninja","noble","noise","north",
  "noted","novel","nurse","nymph","occur","ocean","offer","often","olive","omega",
  "onset","order","other","outer","oxide","ozone","paint","panic","paper","party",
  "pasta","patch","pause","peace","peach","pearl","pedal","penny","phase","phone",
  "photo","piano","pilot","pinch","pitch","pixel","pizza","place","plain","plane",
  "plant","plate","plaza","plead","pluck","plumb","plume","plump","point","polar",
  "polka","poppy","power","press","price","pride","prime","print","prior","prize",
  "probe","proof","prose","proud","prove","psalm","pulse","punch","pupil","queen",
  "query","queue","quick","quiet","quota","quote","rabbi","radio","rainy","rally",
  "ranch","range","rapid","ratio","reach","react","realm","rebel","recap","refer",
  "reign","relax","remix","repay","reply","rerun","reset","resin","retro","rider",
  "ridge","right","risky","rival","river","rivet","robot","rocky","rouge","rough",
  "round","route","royal","rugby","ruler","rumor","rural","rusty","sadly","saint",
  "salon","sauce","scale","scary","scene","scout","scrap","screw","sedan","seize",
  "sense","serve","seven","shade","shall","shame","shape","share","shark","sharp",
  "shelf","shell","shift","shine","shirt","shock","shoot","shore","short","shout",
  "shown","shrug","sight","sigma","silly","since","sixth","sixty","sized","skill",
  "skull","slate","sleep","slick","slide","slope","smart","smash","smell","smile",
  "smoke","snake","solar","solid","solve","sorry","south","space","spark","speak",
  "speed","spend","spill","spine","spite","split","spoon","sport","spray","squad",
  "stack","staff","stage","stain","stair","stake","stale","stand","stark","start",
  "state","stays","steam","steel","steep","stern","stick","still","stock","stone",
  "stood","store","storm","story","stout","straw","strip","study","stuff","style",
  "sugar","suite","sunny","super","surge","swamp","swear","sweet","swept","swift",
  "sword","sworn","synth","table","taken","taste","teach","tears","teeth","theme",
  "thick","thing","think","third","those","three","threw","throw","tiger","tight",
  "timer","tired","title","today","token","total","touch","tough","toxic","trace",
  "track","trade","trail","train","trait","trash","treat","trend","trial","tribe",
  "trick","tried","troop","trove","truce","truly","trump","trunk","trust","truth",
  "tumor","twice","twist","ultra","uncle","under","unify","union","unity","until",
  "upper","upset","urban","usage","usual","utter","valid","value","valve","vapor",
  "vault","veins","verse","viral","virus","visit","visor","vista","vital","vivid",
  "vocal","voice","voter","wagon","waste","watch","water","weary","weave","weird",
  "whale","wheat","wheel","where","which","while","white","whole","whose","wield",
  "witty","woman","women","world","worry","worse","worst","worth","would","wound",
  "wrath","wrist","wrong","yacht","yearn","yield","young","yours","youth","zebra",
  "zesty","zonal"
];

export const WORD_REVEAL_DELAY_MS = 4000;

// 500ms quá ngắn: mạng hơi chậm là mọi chữ (kể cả "qxzrt") đều được coi là hợp lệ
const DICTIONARY_TIMEOUT_MS = 3000;
const answerWords = new Set(WORD_LIST);
const validGuessCache = new Set();
const invalidGuessCache = new Set();
const guessValidationPromises = new Map();

export function isGuessValid(guess) {
  const word = guess.trim().toLowerCase();
  if (!/^[a-z]{5}$/.test(word)) return Promise.resolve(false);
  if (answerWords.has(word) || validGuessCache.has(word)) return Promise.resolve(true);
  if (invalidGuessCache.has(word)) return Promise.resolve(false);

  const pending = guessValidationPromises.get(word);
  if (pending) return pending;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DICTIONARY_TIMEOUT_MS);
  const request = fetch(`/api/dictionary/${encodeURIComponent(word)}`, {
    signal: controller.signal,
  })
    .then(res => {
      if (res.status === 404) {
        invalidGuessCache.add(word);
        return false;
      }
      if (res.ok) validGuessCache.add(word);
      // 429 / 5xx: cho qua lần này để không chặn người chơi, nhưng KHÔNG lưu cache
      return true;
    })
    .catch(() => {
      // mất mạng / quá thời gian: cho qua (không chặn ván đang chạy), không lưu cache
      return true;
    })
    .finally(() => {
      clearTimeout(timeout);
      if (guessValidationPromises.get(word) === request) {
        guessValidationPromises.delete(word);
      }
    });

  guessValidationPromises.set(word, request);
  return request;
}

function pickWords(count = 5) {
  const shuffled = [...WORD_LIST].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function checkGuess(guess, answer) {
  const result   = Array(5).fill("absent");
  const answerArr = answer.split("");
  const guessArr  = guess.split("");
  const used      = Array(5).fill(false);
  for (let i = 0; i < 5; i++) {
    if (guessArr[i] === answerArr[i]) { result[i] = "correct"; used[i] = true; }
  }
  for (let i = 0; i < 5; i++) {
    if (result[i] === "correct") continue;
    for (let j = 0; j < 5; j++) {
      if (!used[j] && guessArr[i] === answerArr[j]) { result[i] = "present"; used[j] = true; break; }
    }
  }
  return result;
}

export const WORD_TIME_MS       = 180000;
export const MAX_SCORE_PER_WORD = 1000;
export const MAX_GUESSES        = 5;

// ── CHANGED: supports up to 6 players ─────────────────────

function newGameUpdates(players) {
  const playerData = {};
  for (const role of onlineSlots(players)) {
    playerData[role] = { guesses: [], score: 0, wordDone: false, done: false, wordsCompleted: 0 };
  }
  return {
    status: "playing",
    "wordle/words": pickWords(5),
    "wordle/currentWordIdx": 0,
    "wordle/wordStartedAt": serverNow(),
    "wordle/timedOutAt": null,
    "wordle/playerData": playerData,
    "wordle/roundOver": false,
    "wordle/rematch": null,
  };
}

export async function startWordleGame(roomId) {
  return roomTx(roomId, (room, commit) => {
    if (room.status === "playing") return; // bấm 2 lần không đổi bộ từ giữa chừng
    if (onlineSlots(room.players).length < 1) return;
    commit(newGameUpdates(room.players));
  });
}

/** Người còn trong ván: có playerData và đang online (offline không được chặn ván) */
function activeRoles(room) {
  const pdata = room.wordle?.playerData || {};
  return Object.keys(pdata).filter(r => room.players?.[r]?.online !== false);
}

function allActiveDone(room) {
  const pdata = room.wordle?.playerData || {};
  const act = activeRoles(room);
  return act.length > 0 && act.every(r => pdata[r]?.wordDone);
}

/** Sang từ tiếp theo (hoặc kết thúc ván) — sửa trực tiếp trên room trong transaction */
function goNextWord(room) {
  const wordle = room.wordle;
  const playerData = wordle.playerData || {};
  const nextIdx = (wordle.currentWordIdx ?? 0) + 1;
  wordle.timedOutAt = null;
  if (nextIdx < (wordle.words || []).length) {
    wordle.currentWordIdx = nextIdx;
    wordle.wordStartedAt = serverNow();
    Object.values(playerData).forEach(p => { if (p) { p.guesses = []; p.wordDone = false; } });
  } else {
    wordle.roundOver = true;
    room.status = "finished";
    Object.values(playerData).forEach(p => { if (p) p.done = true; });
  }
}

export async function submitGuess(roomId, playerRole, guess, expectedWordStartedAt = null) {
  const roomRef = ref(db, `rooms/${roomId}`);
  const normalizedGuess = guess.toLowerCase();
  let accepted = false;
  const result = await runTransaction(roomRef, room => {
    accepted = false;
    // chưa có cache → trả null để SDK lấy bản server rồi gọi lại (undefined = huỷ luôn)
    if (room === null) return null;
    const wordle = room?.wordle;
    const playerData = wordle?.playerData;
    const pd = playerData?.[playerRole];
    if (!wordle || !playerData || !pd || pd.wordDone || pd.done || wordle.roundOver) return;
    if (expectedWordStartedAt !== null && wordle.wordStartedAt !== expectedWordStartedAt) return;
    // hết giờ rồi thì không nhận đoán nữa (trước đây vẫn nhận tới khi host xử lý hết giờ)
    if (wordle.timedOutAt || serverNow() - wordle.wordStartedAt > WORD_TIME_MS + 1000) return;

    const wordIdx = wordle.currentWordIdx ?? 0;
    const answer = wordle.words?.[wordIdx];
    if (!answer) return;
    const guessResult = checkGuess(normalizedGuess, answer);
    const isSolved = guessResult.every(r => r === "correct");
    const newGuesses = [...(pd.guesses || []), { word: normalizedGuess, result: guessResult }];
    const exhausted = newGuesses.length >= MAX_GUESSES;
    const wordDone = isSolved || exhausted;

    let wordScore = 0;
    if (isSolved) {
      const elapsed = Math.min(WORD_TIME_MS, Math.max(0, serverNow() - wordle.wordStartedAt));
      wordScore = Math.round(MAX_SCORE_PER_WORD * (1 - elapsed / WORD_TIME_MS));
    }

    playerData[playerRole] = {
      ...pd,
      guesses: newGuesses,
      wordDone,
      score: wordDone ? (pd.score || 0) + wordScore : (pd.score || 0),
      wordsCompleted: wordDone ? (pd.wordsCompleted || 0) + 1 : (pd.wordsCompleted || 0),
    };

    if (allActiveDone(room)) goNextWord(room);

    accepted = true;
    return room;
  });

  return result.committed && accepted;
}

/**
 * Hết giờ của từ hiện tại: đánh dấu mọi người xong + ghi timedOutAt. MỌI client
 * đều có thể gọi (trước đây chỉ player1 → host thoát là game đứng mãi);
 * expectedWordStartedAt + transaction đảm bảo chỉ xử lý một lần.
 * Việc sang từ mới (sau WORD_REVEAL_DELAY_MS để mọi người xem đáp án) do
 * advanceAfterReveal() đảm nhận — cũng gọi được từ bất kỳ client nào.
 */
export async function handleWordTimeout(roomId, expectedWordStartedAt) {
  return roomTx(roomId, (room, commit) => {
    const wordle = room.wordle;
    if (!wordle || wordle.roundOver || wordle.timedOutAt) return;
    if (wordle.wordStartedAt !== expectedWordStartedAt) return;
    if (serverNow() - wordle.wordStartedAt < WORD_TIME_MS - 2000) return; // chưa hết giờ thật
    const u = { "wordle/timedOutAt": serverNow() };
    for (const [role, pd] of Object.entries(wordle.playerData || {})) {
      if (pd && !pd.wordDone) {
        u[`wordle/playerData/${role}/wordDone`] = true;
        u[`wordle/playerData/${role}/wordsCompleted`] = (pd.wordsCompleted || 0) + 1;
      }
    }
    commit(u);
  });
}

/** Sang từ mới sau khi đã cho xem đáp án đủ lâu (hoặc khi mọi người online đã xong) */
export async function advanceAfterReveal(roomId, expectedWordStartedAt) {
  return runTransaction(ref(db, `rooms/${roomId}`), room => {
    if (room === null) return null;
    const wordle = room.wordle;
    if (!wordle || wordle.roundOver || wordle.wordStartedAt !== expectedWordStartedAt) return;
    if (wordle.timedOutAt) {
      // hết giờ → luôn chờ đủ thời gian cho mọi người xem đáp án
      if (serverNow() - wordle.timedOutAt < WORD_REVEAL_DELAY_MS) return;
    } else if (!allActiveDone(room)) {
      // không hết giờ: chỉ sang từ khi mọi người còn online đã xong (vd. người chưa xong vừa thoát)
      return;
    }
    goNextWord(room);
    return room;
  }).catch(() => null);
}

/** Chơi lại: một transaction; chỉ cần những người còn online đồng ý */
export async function requestWordleRematch(roomId, playerRole) {
  return roomTx(roomId, (room, commit) => {
    if (!room.wordle?.roundOver || !room.players?.[playerRole]) return;
    const rematch = { ...(room.wordle.rematch || {}), [playerRole]: true };
    const online = onlineSlots(room.players);
    if (online.length >= 1 && online.every(r => rematch[r] === true)) {
      commit(newGameUpdates(room.players));
    } else {
      commit({ [`wordle/rematch/${playerRole}`]: true });
    }
  });
}

export { pickWords };

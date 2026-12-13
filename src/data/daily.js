// 오늘의 운세 · 띠 궁합 · 손 없는 날 달력 데이터
// 음력·일진 변환: korean-lunar-calendar (한국천문연구원 자료 기반)
import KoreanLunarCalendar from "korean-lunar-calendar";
import { zodiacAnimals } from "./fortune.js";

const cal = new KoreanLunarCalendar();
const BRANCH = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

/* ---------------- 날짜 ---------------- */
export function kstDate(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number);
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + offsetDays));
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() };
}
export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function dayInfo(y, m, d) {
  cal.setSolarDate(y, m, d);
  const lunar = cal.getLunarCalendar();
  const g = cal.getKoreanGapja();
  const dayGapja = g.day; // 예: "신유일"
  return { lunar, dayGapja, dayBranch: BRANCH.indexOf(dayGapja.charAt(1)) };
}

/* ---------------- 지지 관계 ---------------- */
const pairKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const set = (pairs) => new Set(pairs.map(([a, b]) => pairKey(a, b)));
const YUKHAP = set([[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]);
const SANHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
const WONJIN = set([[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]);
const HYUNG = set([[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]]);
const HAE = set([[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]);
const PA = set([[0, 9], [1, 4], [3, 6], [7, 10]]);
const SELF_HYUNG = new Set([4, 6, 9, 11]); // 진·오·유·해 자형

export function branchRelation(a, b) {
  const k = pairKey(a, b);
  if (a === b) return SELF_HYUNG.has(a) ? { type: "same-hyung", label: "같은 띠 (자형)" } : { type: "same", label: "같은 띠" };
  if (YUKHAP.has(k)) return { type: "yukhap", label: "육합(六合)" };
  if (SANHAP.some(g => g.includes(a) && g.includes(b))) return { type: "samhap", label: "삼합(三合)" };
  if ((a + 6) % 12 === b) return { type: "chung", label: "충(沖)" };
  if (WONJIN.has(k)) return { type: "wonjin", label: "원진(怨嗔)" };
  if (HYUNG.has(k)) return { type: "hyung", label: "형(刑)" };
  if (HAE.has(k) || PA.has(k)) return { type: "haepa", label: HAE.has(k) ? "해(害)" : "파(破)" };
  return { type: "neutral", label: "평(平)" };
}

/* ---------------- 결정적 난수 ---------------- */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pickFrom = (r, arr) => arr[Math.floor(r() * arr.length)];

/* ---------------- 오늘의 운세 ---------------- */
const DAILY = {
  overall: {
    high: [
      "막혀 있던 일이 술술 풀리는 날입니다. 미뤄 둔 연락이나 부탁을 오늘 꺼내 보세요.",
      "기분 좋은 소식이 들어오기 쉬운 날입니다. 먼저 웃으며 인사하면 복이 따라옵니다.",
      "하는 일마다 손발이 잘 맞는 날입니다. 오전에 중요한 일을 처리하면 더 좋습니다.",
      "주변의 도움으로 일이 쉽게 풀립니다. 고마운 마음을 꼭 표현하세요.",
      "자신감이 붙는 하루입니다. 생각만 하던 일을 작게라도 시작해 보세요."
    ],
    mid: [
      "평범하지만 마음이 편안한 하루입니다. 무리하지 말고 하던 일을 차분히 이어가세요.",
      "작은 일에 정성을 들이면 뜻밖의 칭찬을 듣는 날입니다.",
      "큰 변화는 없지만 꾸준함이 빛나는 날입니다. 일정을 미리 정리해 두세요.",
      "사람을 만나면 생각이 정리되는 날입니다. 가벼운 산책이나 차 한잔을 권합니다.",
      "서두르지 않으면 실수 없이 지나가는 날입니다. 확인을 한 번 더 하세요."
    ],
    low: [
      "기운이 조금 가라앉는 날입니다. 중요한 결정은 하루 미루고 충분히 쉬세요.",
      "말 한마디가 오해를 부르기 쉬운 날입니다. 서운한 일은 내일 이야기하세요.",
      "몸이 먼저 신호를 보내는 날입니다. 일찍 잠자리에 들면 내일이 가벼워집니다.",
      "계획대로 되지 않아도 조급해하지 마세요. 오늘은 지키는 것이 이기는 날입니다.",
      "작은 지출이 쌓이기 쉬운 날입니다. 충동구매만 조심하면 무난히 지나갑니다."
    ]
  },
  money: {
    high: ["뜻밖의 수입이나 할인 소식이 있습니다.", "미뤄 둔 돈 문제를 정리하기 좋은 날입니다.", "작은 투자보다 저축이 기쁨을 주는 날입니다."],
    mid: ["들어오고 나가는 돈이 비슷한 날입니다.", "장보기는 목록을 적어 가면 알뜰해집니다.", "큰 지출은 내일 다시 생각해 보세요."],
    low: ["충동구매를 조심하세요.", "돈을 빌려주거나 보증 서는 일은 피하세요.", "카드보다 현금으로 쓰면 지출이 줄어듭니다."]
  },
  health: {
    high: ["몸이 가벼워 산책하기 좋은 날입니다.", "입맛이 돌아오는 날, 제철 음식을 챙기세요.", "가벼운 운동이 활력을 더해 줍니다."],
    mid: ["물을 자주 마시고 목을 따뜻하게 하세요.", "오래 앉아 있었다면 자주 일어나 몸을 풀어 주세요.", "점심 후 짧은 휴식이 컨디션을 지켜 줍니다."],
    low: ["무릎·허리에 무리가 가지 않게 조심하세요.", "과식과 늦은 야식은 피하는 것이 좋습니다.", "피로가 쌓였으니 오늘은 일찍 쉬세요."]
  },
  people: {
    high: ["반가운 사람에게서 연락이 옵니다.", "가족과 웃을 일이 생기는 날입니다.", "모임에서 좋은 인연을 만날 수 있습니다."],
    mid: ["안부 전화 한 통이 관계를 따뜻하게 합니다.", "상대의 이야기를 끝까지 들어 주세요.", "가까운 사람과 차 한잔 나누기 좋은 날입니다."],
    low: ["남의 일에 끼어들지 않는 것이 좋습니다.", "농담이 오해를 살 수 있으니 말을 아끼세요.", "서운한 마음은 하루 묵혀 두세요."]
  },
  caution: ["계단과 빙판길", "급한 약속", "전화 금융사기·낯선 문자", "감정 섞인 말다툼", "과음", "물건 분실", "운전 중 서두름", "무리한 집안일"],
  color: ["붉은색", "노란색", "초록색", "흰색", "남색", "보라색", "주황색", "분홍색", "하늘색", "베이지색"],
  direction: ["동쪽", "서쪽", "남쪽", "북쪽", "동남쪽", "서남쪽", "동북쪽", "서북쪽"],
  hours: ["자시(밤 11시~1시)", "축시(새벽 1~3시)", "인시(새벽 3~5시)", "묘시(아침 5~7시)", "진시(아침 7~9시)", "사시(오전 9~11시)", "오시(낮 11시~1시)", "미시(오후 1~3시)", "신시(오후 3~5시)", "유시(저녁 5~7시)", "술시(저녁 7~9시)", "해시(밤 9~11시)"],
  advice: ["감사 인사를 먼저 건네세요.", "메모하는 습관이 실수를 막아 줍니다.", "오늘 할 일 세 가지만 정해 보세요.", "가족에게 안부 문자를 보내 보세요.", "따뜻한 차 한잔으로 마음을 쉬게 하세요.", "미뤄 둔 정리를 10분만 해 보세요."]
};

const DAY_REL_TEXT = {
  yukhap: (a, g) => `오늘 ${g}은 ${a}와 육합이 드는 날이라 귀인의 도움이 들어옵니다.`,
  samhap: (a, g) => `오늘 ${g}은 ${a}와 삼합이 드는 날이라 사람과 일이 잘 어울립니다.`,
  same: (a, g) => `오늘 ${g}은 ${a}의 기운이 강해지는 날입니다. 자신감을 갖되 고집은 내려놓으세요.`,
  "same-hyung": (a, g) => `오늘 ${g}은 ${a}의 기운이 겹치는 날이라 스스로를 너무 몰아세우지 마세요.`,
  chung: (a, g) => `오늘 ${g}은 ${a}와 충이 드는 날이라 이동과 결정에 신중해야 합니다.`,
  wonjin: (a, g) => `오늘 ${g}은 ${a}와 원진이 드는 날이라 감정 다툼을 피하는 것이 좋습니다.`,
  hyung: (a, g) => `오늘 ${g}은 ${a}와 형이 드는 날이라 서류와 약속을 꼼꼼히 확인하세요.`,
  haepa: (a, g) => `오늘 ${g}은 ${a}에게 작은 어긋남이 생기기 쉬우니 한 번 더 확인하세요.`,
  neutral: (a, g) => `오늘 ${g}은 ${a}에게 무난한 날입니다. 평소 리듬을 지키면 충분합니다.`
};
const DAY_DELTA = { yukhap: 8, samhap: 6, same: 3, "same-hyung": -2, chung: -10, wonjin: -6, hyung: -4, haepa: -3, neutral: 0 };

export function dailyFortune(animalIndex, y, m, d) {
  const info = dayInfo(y, m, d);
  const rel = branchRelation(animalIndex, info.dayBranch);
  const r = rng(y * 372 + m * 31 + d + animalIndex * 7919);
  const score = Math.max(55, Math.min(98, 62 + Math.floor(r() * 28) + DAY_DELTA[rel.type]));
  const band = score >= 82 ? "high" : score >= 70 ? "mid" : "low";
  const a = zodiacAnimals[animalIndex];
  const n1 = 1 + Math.floor(r() * 9); let n2 = 1 + Math.floor(r() * 9); if (n2 === n1) n2 = (n1 % 9) + 1;
  return {
    animal: a, info, rel, score, band,
    relText: DAY_REL_TEXT[rel.type](a.name, info.dayGapja),
    overall: pickFrom(r, DAILY.overall[band]),
    money: pickFrom(r, DAILY.money[band]),
    health: pickFrom(r, DAILY.health[band]),
    people: pickFrom(r, DAILY.people[band]),
    advice: pickFrom(r, DAILY.advice),
    caution: pickFrom(r, DAILY.caution),
    lucky: { time: pickFrom(r, DAILY.hours), color: pickFrom(r, DAILY.color), number: `${Math.min(n1, n2)}, ${Math.max(n1, n2)}`, direction: pickFrom(r, DAILY.direction) }
  };
}

/* ---------------- 띠 궁합 ---------------- */
export const TRAITS = ["재치 있고 부지런한", "묵묵하고 믿음직한", "용감하고 추진력 있는", "부드럽고 배려 깊은", "포부가 크고 당당한", "지혜롭고 신중한", "밝고 열정적인", "온화하고 정 많은", "영리하고 유쾌한", "꼼꼼하고 성실한", "의리 있고 정직한", "너그럽고 복스러운"];

const MATCH = {
  yukhap: { base: 92, title: "천생연분, 서로 끌어 주는 짝", summary: "육합은 열두 띠 궁합 가운데 가장 좋은 짝으로 꼽힙니다. 서로 부족한 점을 자연스럽게 채워 주고, 함께 있을 때 일이 잘 풀립니다.",
    couple: "말하지 않아도 마음이 통하는 편입니다. 다만 너무 편해져 고마움 표현을 잊지 않도록 하세요.",
    family: "부모와 자녀라면 대화가 잘 통하고 서로 든든한 버팀목이 됩니다.",
    work: "역할을 나누면 시너지가 큰 동업·동료 궁합입니다. 이익 배분만 미리 정해 두세요.",
    tip: "작은 기념일을 챙기면 좋은 궁합이 오래갑니다." },
  samhap: { base: 88, title: "뜻이 맞는 동반자", summary: "삼합은 같은 방향을 바라보며 힘을 모으는 관계입니다. 목표가 같을 때 가장 빛나는 궁합입니다.",
    couple: "함께 계획을 세우고 이뤄 가는 재미가 있는 부부·연인입니다.",
    family: "가족 행사나 여행을 함께 준비하면 정이 더욱 깊어집니다.",
    work: "팀으로 일할 때 성과가 좋은 궁합입니다. 서로의 장점을 칭찬해 주세요.",
    tip: "공동의 목표를 하나 정해 두면 관계가 더 단단해집니다." },
  same: { base: 80, title: "거울 같은 사이", summary: "같은 띠는 성향이 비슷해 서로를 잘 이해합니다. 다만 단점도 닮아 부딪칠 때가 있습니다.",
    couple: "취향이 비슷해 편안하지만, 둘 다 고집을 부리면 길어집니다. 한 사람이 먼저 양보하세요.",
    family: "닮은 점이 많아 공감대가 큽니다. 서로의 다른 점을 인정해 주세요.",
    work: "손발은 잘 맞지만 같은 실수를 반복할 수 있으니 점검 역할을 나누세요.",
    tip: "서로 다른 취미 하나씩을 존중해 주면 균형이 잡힙니다." },
  "same-hyung": { base: 74, title: "닮아서 더 조심스러운 사이", summary: "같은 띠 가운데 자형(自刑)에 해당해 서로 너무 닮은 점이 부딪칠 수 있습니다. 거리를 조금 두면 오히려 편안합니다.",
    couple: "각자의 시간을 존중할 때 관계가 편안해집니다.",
    family: "잔소리보다 응원의 말이 효과적인 관계입니다.",
    work: "업무 영역을 분명히 나누면 충돌이 줄어듭니다.",
    tip: "‘내가 맞다’보다 ‘그럴 수도 있지’를 먼저 말해 보세요." },
  neutral: { base: 78, title: "무난하고 편안한 사이", summary: "특별히 끌어당기지도 부딪치지도 않는 평(平)의 관계입니다. 노력한 만큼 좋아지는 궁합입니다.",
    couple: "꾸준한 관심과 대화가 관계를 깊게 만듭니다.",
    family: "함께하는 시간을 늘릴수록 정이 쌓입니다.",
    work: "약속과 기준을 분명히 하면 오래 함께할 수 있는 관계입니다.",
    tip: "정기적인 식사나 산책 같은 ‘함께하는 습관’을 만들어 보세요." },
  haepa: { base: 72, title: "작은 어긋남을 다독이는 사이", summary: "해(害)·파(破)는 큰 다툼보다 작은 오해가 쌓이기 쉬운 관계입니다. 대화로 바로 푸는 습관이 중요합니다.",
    couple: "서운한 일을 쌓아 두지 말고 그날 바로 이야기하세요.",
    family: "말투 하나에 마음이 상하기 쉬우니 부드럽게 말하세요.",
    work: "업무 지시와 약속은 문자로 남겨 두면 오해가 줄어듭니다.",
    tip: "‘고마워’, ‘미안해’를 아끼지 마세요." },
  hyung: { base: 68, title: "서로를 단련시키는 사이", summary: "형(刑)은 서로에게 자극이 되는 관계입니다. 부딪치면서도 함께 성장할 수 있지만 배려가 꼭 필요합니다.",
    couple: "주도권 다툼을 피하고 역할을 나누면 안정됩니다.",
    family: "가르치려 하기보다 들어 주는 쪽이 관계를 살립니다.",
    work: "규칙과 절차를 분명히 하면 서로의 장점이 살아납니다.",
    tip: "감정이 올라오면 잠시 자리를 피했다가 다시 이야기하세요." },
  wonjin: { base: 64, title: "미워도 다시 보는 사이", summary: "원진(怨嗔)은 이유 없이 서운함이 생기기 쉬운 관계로 전해집니다. 하지만 서로를 이해하려는 노력만 있다면 충분히 좋은 인연이 됩니다.",
    couple: "작은 서운함을 그때그때 풀어야 쌓이지 않습니다. 칭찬을 자주 하세요.",
    family: "기대치를 낮추고 있는 그대로 인정하면 편안해집니다.",
    work: "감정보다 숫자와 기록으로 소통하면 충돌이 줄어듭니다.",
    tip: "하루 한 번 상대의 좋은 점을 말로 표현해 보세요." },
  chung: { base: 62, title: "정반대라 끌리는 사이", summary: "충(沖)은 정면으로 마주 보는 관계라 성향이 정반대인 경우가 많습니다. 부딪치기도 하지만 서로에게 없는 것을 채워 줄 수도 있습니다.",
    couple: "다름을 인정하면 오히려 서로에게 큰 자극이 되는 짝입니다. 결정은 함께 상의하세요.",
    family: "생각 차이를 인정하고 한 발씩 물러서면 갈등이 줄어듭니다.",
    work: "역할을 완전히 나누면 서로의 약점을 보완하는 좋은 팀이 됩니다.",
    tip: "중요한 결정 전에는 하루 시간을 두고 다시 이야기하세요." }
};

export function matchFortune(a, b) {
  const rel = branchRelation(a, b);
  const m = MATCH[rel.type];
  const r = rng(Math.min(a, b) * 131 + Math.max(a, b) * 17 + 2027);
  const score = Math.max(55, Math.min(98, m.base + Math.floor(r() * 9) - 4));
  const A = zodiacAnimals[a], B = zodiacAnimals[b];
  return { rel, score, ...m, intro: `${TRAITS[a]} ${A.name}와 ${TRAITS[b]} ${B.name}의 만남입니다.` };
}

/* ---------------- 손 없는 날 달력 ---------------- */
// 2027년 관공서 공휴일 (우주항공청 2027년 월력요항 기준)
const HOLIDAYS_2027 = {
  "1-1": "신정", "2-6": "설날 연휴", "2-7": "설날", "2-8": "설날 연휴", "2-9": "대체공휴일(설날)",
  "3-1": "삼일절", "5-1": "노동절", "5-3": "대체공휴일(노동절)", "5-5": "어린이날", "5-13": "부처님오신날",
  "6-6": "현충일", "7-17": "제헌절", "7-19": "대체공휴일(제헌절)", "8-15": "광복절", "8-16": "대체공휴일(광복절)",
  "9-14": "추석 연휴", "9-15": "추석", "9-16": "추석 연휴", "10-3": "개천절", "10-4": "대체공휴일(개천절)",
  "10-9": "한글날", "10-11": "대체공휴일(한글날)", "12-25": "성탄절", "12-27": "대체공휴일(성탄절)"
};
const LUNAR_DAYS = { "1-15": "정월대보름", "5-5": "단오", "7-7": "칠석", "1-1": "설날", "8-15": "추석" };
const SON_DIR = ["", "동쪽", "동쪽", "남쪽", "남쪽", "서쪽", "서쪽", "북쪽", "북쪽"];

export function sonDirection(lunarDay) {
  const k = lunarDay % 10;
  if (k === 9 || k === 0) return null;
  return SON_DIR[k];
}

export function monthCalendar(year, month) {
  const days = [];
  const total = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let d = 1; d <= total; d++) {
    const w = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
    const { lunar, dayGapja } = dayInfo(year, month, d);
    const dir = sonDirection(lunar.day);
    days.push({
      d, w, lunar, dayGapja,
      sonEmpty: dir === null,
      sonDir: dir,
      holiday: year === 2027 ? HOLIDAYS_2027[`${month}-${d}`] || null : null,
      folk: lunar.intercalation ? null : LUNAR_DAYS[`${lunar.month}-${lunar.day}`] || null
    });
  }
  return { firstWeekday: days[0].w, days };
}

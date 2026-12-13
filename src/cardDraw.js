// 신년 인사 카드 — 캔버스로 직접 그리는 오리지널 디자인 (외부 이미지 없음)
import { zodiacAnimals, shareInfo } from "./data/fortune.js";

export const CARD_W = 1080;
export const CARD_H = 1350;

export const TEMPLATES = [
  { id: "rose", name: "장미 꽃다발", desc: "분홍 장미와 반짝이", hot: true },
  { id: "gold", name: "황금 복", desc: "금빛 福과 엽전", hot: true },
  { id: "crane", name: "소나무와 학", desc: "장수를 비는 십장생", hot: true },
  { id: "field", name: "꽃밭 아침", desc: "파란 하늘 튤립 꽃밭" },
  { id: "lotus", name: "연꽃", desc: "맑은 연못의 연꽃" },
  { id: "glitter", name: "보라 반짝이", desc: "보석처럼 빛나는 인사" },
  { id: "red", name: "붉은 양의 해", desc: "금빛 테두리와 해·산" },
  { id: "sunrise", name: "새해 일출", desc: "바다 위로 떠오르는 해" },
  { id: "bok", name: "복주머니", desc: "복(福)을 담은 주머니" },
  { id: "plum", name: "매화", desc: "먹으로 그린 매화 가지" },
  { id: "animal", name: "띠 동물", desc: "받는 분의 띠 그림" }
];

export const MESSAGE_GROUPS = [
  { id: "elder", name: "부모님·어르신", items: [
    "새해에도 늘 건강하시고 웃음 가득한 날들 되시길 바랍니다. 올 한 해도 곁에서 든든히 함께하겠습니다.",
    "지난 한 해 베풀어 주신 사랑에 감사드립니다. 정미년 새해에도 건강하시고 행복만 가득하세요.",
    "새해 복 많이 받으세요. 언제나 건강이 제일입니다. 따뜻한 겨울 보내시고 봄에 더 환하게 웃으세요."
  ] },
  { id: "family", name: "가족·친구", items: [
    "올해도 우리 가족 모두 건강하고, 웃을 일만 가득하길! 새해 복 많이 받아.",
    "늘 고마운 친구야, 2027년에는 바라는 일 모두 이루고 행복하자. 새해 복 많이 받아!",
    "붉은 양의 해, 따뜻하고 순한 기운이 너에게 가득하길 바랄게. 새해 복 많이 받아."
  ] },
  { id: "work", name: "직장·거래처", items: [
    "지난 한 해 보내 주신 성원에 깊이 감사드립니다. 2027년 새해에도 건강과 번영이 함께하시길 기원합니다.",
    "새해 복 많이 받으십시오. 올해도 좋은 인연 이어 가며 함께 성장하는 한 해 되기를 바랍니다.",
    "정미년 새해, 하시는 모든 일에 행운과 성공이 가득하시길 진심으로 기원합니다."
  ] },
  { id: "short", name: "짧은 인사", items: [
    "새해 복 많이 받으세요! 건강하고 행복한 2027년 되세요.",
    "2027년, 웃음과 행운이 가득하길 바랍니다.",
    "올해는 꽃길만 걸으세요. 새해 복 많이 받으세요!"
  ] }
];

export function presetText(code) {
  const [g, i] = String(code || "").split("-");
  const group = MESSAGE_GROUPS.find(x => x.id === g);
  return group?.items[Number(i)] ?? null;
}

const SERIF = '"Noto Serif KR", "Nanum Myeongjo", "Apple SD Gothic Neo", serif';
const SANS = '"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export async function ensureFonts() {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([
      document.fonts.load(`700 80px "Noto Serif KR"`, "새해복"),
      document.fonts.load(`600 40px "Noto Serif KR"`, "새해복"),
      document.fonts.load(`500 40px "Pretendard"`, "새해복"),
      document.fonts.load(`700 40px "Pretendard"`, "새해복")
    ]);
  } catch { /* 기본 글꼴로 그림 */ }
}

/* ---------------- 보조 그리기 ---------------- */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const para of String(text).split("\n")) {
    const words = para.split(" ");
    let line = "";
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width <= maxWidth) { line = test; continue; }
      if (line) lines.push(line);
      // 한 단어가 너무 길면 글자 단위로 자름
      if (ctx.measureText(w).width > maxWidth) {
        let chunk = "";
        for (const ch of w) { if (ctx.measureText(chunk + ch).width > maxWidth) { lines.push(chunk); chunk = ch; } else chunk += ch; }
        line = chunk;
      } else line = w;
    }
    lines.push(line);
  }
  return lines;
}

function mountains(ctx, baseY, color, peaks) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, CARD_H);
  ctx.lineTo(0, baseY);
  peaks.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(CARD_W, baseY); ctx.lineTo(CARD_W, CARD_H); ctx.closePath(); ctx.fill();
}

function flower(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let k = 0; k < 5; k++) {
    const a = (Math.PI * 2 * k) / 5 - Math.PI / 2;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#f6d36b"; ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
}

function seal(ctx, x, y, size, text, color = "#b3261e") {
  ctx.fillStyle = color; ctx.fillRect(x, y, size, size);
  ctx.fillStyle = "#fff8ef"; ctx.font = `700 ${size * 0.36}px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const [a, b] = [text.slice(0, 2), text.slice(2, 4)];
  ctx.fillText(a, x + size / 2, y + size * 0.3); ctx.fillText(b, x + size / 2, y + size * 0.7);
}


/* ---------------- 5060 취향 디자인용 보조 그리기 ---------------- */
function seeded(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
}
function sparkles(ctx, n, seed, colors, area = [0, 0, CARD_W, CARD_H], rmin = 6, rmax = 18) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) sparkle(ctx, area[0] + r() * area[2], area[1] + r() * area[3], rmin + r() * (rmax - rmin), colors[i % colors.length]);
}
function bokeh(ctx, n, seed, color) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) { ctx.fillStyle = color.replace("A", String(0.08 + r() * 0.18)); ctx.beginPath(); ctx.arc(r() * CARD_W, r() * CARD_H, 20 + r() * 70, 0, Math.PI * 2); ctx.fill(); }
}
function leaf(ctx, x, y, len, ang, color = "#3f8a4a") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0); ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke(); ctx.restore();
}
function rose(ctx, x, y, R, base, dark, light) {
  [[-2.4, 1], [-0.6, 1], [1.2, 1]].forEach(([a]) => leaf(ctx, x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7 + R * 0.4, R * 1.1, a + Math.PI / 2 - 0.2));
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + 0.3;
    const g = ctx.createRadialGradient(x, y, R * 0.1, x, y, R * 1.05); g.addColorStop(0, light); g.addColorStop(1, base);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * 0.36, y + Math.sin(a) * R * 0.36, R * 0.66, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = dark; ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    ctx.lineWidth = R * (0.09 - k * 0.012);
    const rr = R * (0.66 - k * 0.15);
    ctx.beginPath(); ctx.arc(x + k * R * 0.03, y - k * R * 0.03, rr, Math.PI * (0.1 + k * 0.45), Math.PI * (1.25 + k * 0.45)); ctx.stroke();
  }
}
function coin(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, "#fff3b0"); g.addColorStop(0.5, "#f2c14e"); g.addColorStop(1, "#b07d18");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a5d0c"; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#7a1a14"; ctx.fillRect(x - r * 0.24, y - r * 0.24, r * 0.48, r * 0.48);
}
function cloud(ctx, x, y, s, color = "rgba(255,255,255,.95)") {
  ctx.fillStyle = color;
  [[0, 0, 1], [-0.9, 0.2, 0.7], [0.9, 0.2, 0.75], [-0.4, -0.45, 0.65], [0.45, -0.4, 0.6]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill(); });
}
function crane(ctx, x, y, s, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ctx.lineJoin = "round"; ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#4a4a4a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-60, -80, -140, -70); ctx.quadraticCurveTo(-75, -20, -20, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#222"; ctx.beginPath(); ctx.moveTo(-140, -70); ctx.quadraticCurveTo(-118, -58, -100, -48); ctx.lineTo(-112, -72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(45, -95, 125, -95); ctx.quadraticCurveTo(70, -25, 22, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#222"; ctx.beginPath(); ctx.moveTo(125, -95); ctx.quadraticCurveTo(108, -82, 95, -72); ctx.lineTo(104, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(0, 8, 46, 17, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#222"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(40, 2); ctx.quadraticCurveTo(70, -6, 96, -12); ctx.stroke();
  ctx.fillStyle = "#e02020"; ctx.beginPath(); ctx.arc(98, -15, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(103, -12); ctx.lineTo(128, -5); ctx.stroke();
  ctx.strokeStyle = "#555"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 14); ctx.lineTo(-98, 34); ctx.moveTo(-40, 18); ctx.lineTo(-98, 40); ctx.stroke();
  ctx.restore();
}
function pine(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = "#6b4226"; ctx.lineCap = "round";
  ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(30, -160, -40, -300, 40, -460); ctx.stroke();
  ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(10, -230); ctx.quadraticCurveTo(120, -280, 230, -270); ctx.moveTo(25, -380); ctx.quadraticCurveTo(140, -430, 250, -420); ctx.moveTo(30, -300); ctx.quadraticCurveTo(-60, -330, -120, -320); ctx.stroke();
  const pad = (px, py, w) => { ctx.fillStyle = "#1f5a3a"; ctx.beginPath(); ctx.ellipse(px, py, w, w * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#2f7a4c"; ctx.beginPath(); ctx.ellipse(px, py - w * 0.12, w * 0.85, w * 0.22, 0, 0, Math.PI * 2); ctx.fill(); };
  [[230, -280, 110], [250, -430, 100], [-120, -330, 90], [50, -480, 120], [130, -350, 80]].forEach(([a, b, c]) => pad(a, b, c));
  ctx.restore();
}
function tulip(ctx, x, y, h, color) {
  ctx.strokeStyle = "#3d8b3d"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
  leaf(ctx, x, y - h * 0.25, h * 0.45, -Math.PI / 2 - 0.5, "#4f9e46");
  ctx.fillStyle = color; ctx.beginPath(); const w = h * 0.22, t = y - h;
  ctx.moveTo(x - w, t); ctx.quadraticCurveTo(x - w, t - w * 1.6, x - w * 0.3, t - w * 1.5); ctx.lineTo(x, t - w * 0.9); ctx.lineTo(x + w * 0.3, t - w * 1.5); ctx.quadraticCurveTo(x + w, t - w * 1.6, x + w, t); ctx.quadraticCurveTo(x, t + w * 0.6, x - w, t); ctx.fill();
}
function lotusFlower(ctx, x, y, s) {
  const petal = (ang, len, wid, c1, c2) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const g = ctx.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len); ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0); ctx.fill(); ctx.restore(); };
  [-1.2, 1.2, -0.75, 0.75].forEach(a => petal(a, 120 * s, 45 * s, "#f7c6d9", "#e8679a"));
  [-0.35, 0.35, 0].forEach(a => petal(a, 150 * s, 50 * s, "#fde3ec", "#ef7fa9"));
  ctx.fillStyle = "#f6d36b"; ctx.beginPath(); ctx.ellipse(x, y - 20 * s, 22 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
}
function lilyPad(ctx, x, y, r) {
  ctx.fillStyle = "#3f8a4a"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.38, 0, 0.25, Math.PI * 2 - 0.05); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r * 0.7, r * 0.26, 0, 0.3, Math.PI * 2 - 0.1); ctx.stroke();
}
function ornateFrame(ctx, color, inset = 34) {
  const W = CARD_W, H = CARD_H;
  ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  ctx.lineWidth = 2.5; ctx.strokeRect(inset + 16, inset + 16, W - inset * 2 - 32, H - inset * 2 - 32);
  [[inset, inset], [W - inset, inset], [inset, H - inset], [W - inset, H - inset]].forEach(([x, y]) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); sparkle(ctx, x, y, 30, color); });
}

const NEW_BG = {
  rose(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H * 0.45, H * 0.8); g.addColorStop(0, "#fff7f9"); g.addColorStop(1, "#ffc2d1");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bokeh(ctx, 18, 11, "rgba(255,255,255,A)");
    [[70, 60, 70], [190, 30, 52], [20, 190, 55]].forEach(([x, y, r]) => rose(ctx, x, y, r, "#e0315f", "#9e1440", "#ff8fb0"));
    [[W - 60, 70, 60], [W - 170, 30, 44]].forEach(([x, y, r]) => rose(ctx, x, y, r, "#ff6f91", "#c2335a", "#ffc0d0"));
    [[130, H - 330, 95], [300, H - 260, 80], [-10, H - 250, 85], [W - 120, H - 340, 100], [W - 290, H - 255, 82], [W + 10, H - 220, 80], [W / 2, H - 230, 70]].forEach(([x, y, r], i) => rose(ctx, x, y, r, i % 2 ? "#ff6f91" : "#d81b4f", i % 2 ? "#c2335a" : "#8e0f36", i % 2 ? "#ffc0d0" : "#ff7da1"));
    sparkles(ctx, 40, 5, ["#ffffff", "#ffd86b", "#ffffff"], [0, 0, W, H - 140], 5, 16);
    ornateFrame(ctx, "rgba(214,150,60,.9)", 26);
  },
  gold(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createRadialGradient(W / 2, H * 0.4, 100, W / 2, H * 0.5, H * 0.85); g.addColorStop(0, "#d1342f"); g.addColorStop(1, "#6a0d12");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,210,120,.12)"; ctx.lineWidth = 3;
    for (let y = 60; y < H; y += 120) for (let x = 60; x < W; x += 120) { ctx.beginPath(); ctx.arc(x, y, 40, 0, Math.PI * 2); ctx.stroke(); }
    const r = seeded(3);
    const spots = [[85, 140], [130, 300], [75, 420], [W - 85, 140], [W - 130, 300], [W - 75, 420], [150, 960], [95, 1110], [260, 1080], [W - 150, 960], [W - 95, 1110], [W - 260, 1080]];
    spots.forEach(([x, y]) => coin(ctx, x + (r() - 0.5) * 20, y + (r() - 0.5) * 20, 30 + r() * 16));
    const cy = H - 380, cx = W / 2;
    const gl = ctx.createRadialGradient(cx, cy, 40, cx, cy, 260); gl.addColorStop(0, "rgba(255,230,140,.7)"); gl.addColorStop(1, "rgba(255,230,140,0)");
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.fill();
    const cg = ctx.createLinearGradient(cx, cy - 170, cx, cy + 170); cg.addColorStop(0, "#fff1a8"); cg.addColorStop(0.5, "#f2c14e"); cg.addColorStop(1, "#b07d18");
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, 170, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a5d0c"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#b3141c"; ctx.font = `900 210px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("福", cx, cy + 10);
    sparkles(ctx, 45, 9, ["#fff3b0", "#ffd86b", "#ffffff"], [0, 0, W, H - 140], 6, 20);
    ornateFrame(ctx, "#f2c14e", 28);
  },
  crane(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#bfe3ff"); g.addColorStop(0.55, "#fff4dc"); g.addColorStop(1, "#ffe0b8");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#e5392f"; ctx.beginPath(); ctx.arc(W - 210, H - 400, 85, 0, Math.PI * 2); ctx.fill();
    mountains(ctx, H - 300, "#7fb3a6", [[120, H - 420], [330, H - 340], [520, H - 470], [760, H - 360], [960, H - 450]]);
    mountains(ctx, H - 200, "#4f8f7f", [[200, H - 300], [460, H - 240], [700, H - 330], [940, H - 260]]);
    cloud(ctx, W / 2 - 40, H - 420, 40); cloud(ctx, W - 110, H - 330, 38); cloud(ctx, W / 2 + 120, H - 260, 32);
    pine(ctx, 130, H - 130, 0.8);
    crane(ctx, W - 360, H - 470, 0.85, -1); crane(ctx, W - 160, H - 420, 0.6, -1);
    ctx.fillStyle = "#3f7f6c"; ctx.fillRect(0, H - 150, W, 30);
    ornateFrame(ctx, "rgba(170,120,40,.85)", 26);
  },
  field(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#4fb3f6"); g.addColorStop(0.6, "#c9ecff"); g.addColorStop(1, "#fff6d8");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const sg = ctx.createRadialGradient(140, 140, 10, 140, 140, 220); sg.addColorStop(0, "rgba(255,255,220,1)"); sg.addColorStop(1, "rgba(255,255,220,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, 400, 400);
    cloud(ctx, 860, 150, 55); cloud(ctx, 250, 520, 40, "rgba(255,255,255,.85)"); cloud(ctx, 900, 560, 45, "rgba(255,255,255,.85)");
    ctx.fillStyle = "#7cc56a"; ctx.beginPath(); ctx.moveTo(0, H - 420); ctx.quadraticCurveTo(W * 0.3, H - 500, W * 0.6, H - 430); ctx.quadraticCurveTo(W * 0.85, H - 380, W, H - 450); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = "#5daf4f"; ctx.fillRect(0, H - 300, W, 300);
    const colors = ["#ff3b5c", "#ffcc00", "#ff7a00", "#ff5fa2", "#9b5de5", "#ffffff"];
    const r = seeded(21);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) { const x = (i + (row % 2) * 0.5) * (W / 13) + (r() - 0.5) * 20; const y = H - 360 + row * 62; tulip(ctx, x, y, 70 + row * 18, colors[(i + row) % colors.length]); }
    sparkles(ctx, 20, 4, ["#ffffff"], [0, 0, W, H - 500], 6, 14);
    ornateFrame(ctx, "rgba(255,255,255,.9)", 26);
  },
  lotus(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#f3e9ff"); g.addColorStop(0.5, "#fdf0f6"); g.addColorStop(0.62, "#d7f0ea"); g.addColorStop(1, "#7fc3b4");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bokeh(ctx, 16, 31, "rgba(255,200,230,A)");
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(W / 2, H - 300 + i * 30, 380 - i * 30, 22, 0, 0, Math.PI * 2); ctx.stroke(); }
    [[180, H - 230, 120], [W - 170, H - 260, 110], [W / 2 + 40, H - 170, 90], [70, H - 360, 80], [W - 60, H - 400, 70]].forEach(([x, y, rr]) => lilyPad(ctx, x, y, rr));
    lotusFlower(ctx, 240, H - 270, 1.15); lotusFlower(ctx, W - 230, H - 300, 1.3); lotusFlower(ctx, W / 2, H - 210, 0.85);
    sparkles(ctx, 26, 8, ["#ffffff", "#ffd6e7"], [0, 0, W, H - 200], 5, 14);
    ornateFrame(ctx, "rgba(190,120,170,.85)", 26);
  },
  glitter(ctx) {
    const W = CARD_W, H = CARD_H;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#3a0f6b"); g.addColorStop(0.5, "#7b1fa2"); g.addColorStop(1, "#c2185b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bokeh(ctx, 30, 13, "rgba(255,180,255,A)");
    const r = seeded(17);
    for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,${200 + Math.floor(r() * 55)},${120 + Math.floor(r() * 100)},${0.4 + r() * 0.6})`; ctx.beginPath(); ctx.arc(r() * W, r() * H, 1 + r() * 2.5, 0, Math.PI * 2); ctx.fill(); }
    sparkles(ctx, 34, 2, ["#fff3b0", "#ffffff", "#ffd86b"], [0, 0, W, H - 140], 8, 26);
    // 리본
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(W / 2, H - 330); ctx.lineTo(W / 2 - 150, H - 420); ctx.lineTo(W / 2 - 150, H - 240); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W / 2, H - 330); ctx.lineTo(W / 2 + 150, H - 420); ctx.lineTo(W / 2 + 150, H - 240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe28a"; ctx.beginPath(); ctx.arc(W / 2, H - 330, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3b0"; ctx.font = `700 46px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("謹賀新年", W / 2, H - 200);
    ornateFrame(ctx, "#f2c14e", 28);
  }
};

/* ---------------- 배경 ---------------- */
const THEMES = {
  rose: { ink: "#a3123f", accent: "#c4471f", sub: "#4a2030", footerBg: "#c2185b", footerInk: "#ffffff", grad: ["#ff4f81", "#b0123e"], stroke: "#ffffff", panel: "rgba(255,255,255,.78)", labelBg: "rgba(255,255,255,.75)" },
  gold: { ink: "#fff1a8", accent: "#ffe28a", sub: "#fff8e8", footerBg: "#4a070b", footerInk: "#ffe28a", grad: ["#fff6c4", "#f2c14e", "#c48a1c"], stroke: "#5a0a0f", panel: "rgba(70,5,10,.55)" },
  crane: { ink: "#173b6b", accent: "#b3261e", sub: "#2a2a2a", footerBg: "#2f6e5e", footerInk: "#ffffff", grad: ["#244f8f", "#0f2e5a"], stroke: "#ffffff", panel: "rgba(255,255,255,.72)", labelBg: "rgba(255,255,255,.7)" },
  field: { ink: "#c2185b", accent: "#1d5fa8", sub: "#2a2a2a", footerBg: "#2e7d32", footerInk: "#ffffff", grad: ["#ff4f81", "#d81b60"], stroke: "#ffffff", panel: "rgba(255,255,255,.8)", labelBg: "rgba(255,255,255,.8)" },
  lotus: { ink: "#8e2a6b", accent: "#7b3fa0", sub: "#3a2a40", footerBg: "#6a3d8f", footerInk: "#ffffff", grad: ["#c2185b", "#7b1fa2"], stroke: "#ffffff", panel: "rgba(255,255,255,.72)", labelBg: "rgba(255,255,255,.75)" },
  glitter: { ink: "#fff1a8", accent: "#ffe28a", sub: "#ffffff", footerBg: "#2a0a4a", footerInk: "#ffe28a", grad: ["#fff6c4", "#f2c14e", "#c48a1c"], stroke: "#3a0f6b", panel: "rgba(30,0,60,.45)" },
  red: { ink: "#fbf1dc", accent: "#f0cf8a", sub: "#f3dcc0", footerBg: "rgba(0,0,0,.28)", footerInk: "#fbf1dc" },
  sunrise: { ink: "#ffffff", accent: "#ffd48a", sub: "#fff0de", footerBg: "rgba(10,20,50,.45)", footerInk: "#ffffff" },
  bok: { ink: "#6d1f18", accent: "#b3261e", sub: "#7a4a3a", footerBg: "#b3261e", footerInk: "#fff8ef" },
  plum: { ink: "#2b2622", accent: "#b3261e", sub: "#5a514a", footerBg: "#2b2622", footerInk: "#f7f1e6" },
  animal: { ink: "#4a2a1c", accent: "#b3261e", sub: "#6a5244", footerBg: "#843f35", footerInk: "#fff8ef" }
};

function drawBackground(ctx, tpl, animal) {
  if (NEW_BG[tpl]) { NEW_BG[tpl](ctx); return; }
  const W = CARD_W, H = CARD_H;
  if (tpl === "red") {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9e3b30"); g.addColorStop(1, "#5c1d17");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(232,176,74,.85)"; ctx.beginPath(); ctx.arc(W - 220, H - 470, 95, 0, Math.PI * 2); ctx.fill();
    mountains(ctx, H - 330, "rgba(240,207,138,.22)", [[150, H - 470], [330, H - 380], [560, H - 560], [760, H - 400], [960, H - 500]]);
    mountains(ctx, H - 250, "rgba(40,10,8,.45)", [[200, H - 360], [420, H - 290], [640, H - 420], [880, H - 300]]);
    ctx.strokeStyle = "#e2c07c"; ctx.lineWidth = 6; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.lineWidth = 2; ctx.strokeRect(54, 54, W - 108, H - 108);
  } else if (tpl === "sunrise") {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14244d"); g.addColorStop(0.42, "#5b3d78"); g.addColorStop(0.62, "#f08a5d"); g.addColorStop(0.72, "#ffd08a"); g.addColorStop(1, "#1d3a66");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let sd = 7; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let i = 0; i < 45; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.5})`; ctx.beginPath(); ctx.arc(rnd() * W, 30 + rnd() * 470, 1.5 + rnd() * 2.5, 0, Math.PI * 2); ctx.fill(); }
    const hy = H * 0.72;
    const sg = ctx.createRadialGradient(W / 2, hy, 20, W / 2, hy, 260); sg.addColorStop(0, "rgba(255,236,170,1)"); sg.addColorStop(1, "rgba(255,180,90,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, hy - 300, W, 400);
    ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(W / 2, hy, 130, Math.PI, 0); ctx.fill();
    mountains(ctx, hy, "#2a2350", [[120, hy - 70], [260, hy - 20], [380, hy - 110], [520, hy - 10], [700, hy - 30], [860, hy - 120], [1000, hy - 40]]);
    ctx.fillStyle = "#1d3a66"; ctx.fillRect(0, hy, W, H - hy);
    ctx.strokeStyle = "rgba(255,214,140,.7)"; ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) { const y = hy + 30 + i * 26; const w = 260 - i * 20; ctx.beginPath(); ctx.moveTo(W / 2 - w, y); ctx.lineTo(W / 2 + w, y); ctx.stroke(); }
  } else if (tpl === "bok") {
    ctx.fillStyle = "#fbefe4"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(179,38,30,.07)";
    for (let y = 30; y < H; y += 90) for (let x = (y / 90) % 2 ? 45 : 0; x < W; x += 90) { ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); }
    // 복주머니
    const cx = W / 2, top = H - 560;
    ctx.fillStyle = "#c62f24"; ctx.beginPath();
    ctx.moveTo(cx - 120, top + 60); ctx.bezierCurveTo(cx - 330, top + 160, cx - 300, top + 420, cx, top + 420);
    ctx.bezierCurveTo(cx + 300, top + 420, cx + 330, top + 160, cx + 120, top + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e0463a"; ctx.beginPath(); ctx.ellipse(cx, top + 50, 150, 46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 130, top + 78); ctx.quadraticCurveTo(cx, top + 120, cx + 130, top + 78); ctx.stroke();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.arc(cx, top + 240, 92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b3261e"; ctx.font = `700 120px ${SERIF}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("福", cx, top + 246);
    ctx.strokeStyle = "#b3261e"; ctx.lineWidth = 6; ctx.strokeRect(30, 30, W - 60, H - 60);
  } else if (tpl === "plum") {
    ctx.fillStyle = "#f8f3ea"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#3a302a"; ctx.lineCap = "round";
    const branch = (pts, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]); ctx.stroke(); };
    branch([[W + 20, H - 120], [820, H - 260], [700, H - 300], [560, H - 420], [430, H - 470]], 22);
    branch([[700, H - 300], [660, H - 470], [600, H - 560]], 12);
    branch([[820, H - 260], [900, H - 430], [880, H - 540]], 10);
    branch([[560, H - 420], [470, H - 380], [380, H - 400]], 8);
    [[430, H - 470, 34], [600, H - 560, 30], [880, H - 540, 28], [380, H - 400, 26], [660, H - 470, 24], [760, H - 300, 30], [520, H - 440, 22], [900, H - 430, 26], [960, H - 220, 30]].forEach(([x, y, r], i) => flower(ctx, x, y, r, i % 3 ? "#e9849a" : "#d9536f"));
    seal(ctx, 90, H - 290, 120, "謹賀新年");
    ctx.strokeStyle = "rgba(58,48,42,.35)"; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80);
  } else {
    ctx.fillStyle = "#fdf3e3"; ctx.fillRect(0, 0, W, H);
    const colors = ["#e9849a", "#f2c14e", "#7fb48a", "#86a8d8", "#e0463a"];
    for (let i = 0; i < 70; i++) { ctx.fillStyle = colors[i % 5]; ctx.globalAlpha = 0.55; ctx.save(); ctx.translate((i * 151) % W, (i * 89) % H); ctx.rotate(i); ctx.fillRect(-8, -4, 16, 8); ctx.restore(); }
    ctx.globalAlpha = 1;
    const cy = H - 400;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(W / 2, cy, 185, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e2b45c"; ctx.lineWidth = 14; ctx.stroke();
    ctx.font = `200px ${EMOJI}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(shareInfo[animal ?? 7].emoji, W / 2, cy + 14);
    ctx.fillStyle = "#843f35"; ctx.font = `700 44px ${SANS}`;
    ctx.fillText(`${zodiacAnimals[animal ?? 7].name}에게 행운을!`, W / 2, cy + 236);
    ctx.strokeStyle = "#843f35"; ctx.lineWidth = 6; ctx.strokeRect(30, 30, W - 60, H - 60);
  }
}

/* ---------------- 카드 전체 ---------------- */
export async function drawCard(canvas, { tpl = "red", to = "", from = "", message = "", animal = 7, siteHost = "" }) {
  await ensureFonts();
  canvas.width = CARD_W; canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  const th = THEMES[tpl] || THEMES.red;
  drawBackground(ctx, tpl, animal);

  const cx = CARD_W / 2;
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  const limitY = { red: 760, sunrise: 860, bok: 740, plum: 700, animal: 680, rose: 800, gold: 740, crane: 730, field: 760, lotus: 790, glitter: 780 }[tpl] || 760;
  // 상단 라벨
  ctx.font = `700 34px ${SANS}`;
  if (th.labelBg) { const lw = ctx.measureText("2027 丁未年 · 붉은 양의 해").width + 48; ctx.fillStyle = th.labelBg; roundRect(ctx, cx - lw / 2, 108, lw, 58, 29); ctx.fill(); }
  ctx.fillStyle = th.accent; ctx.fillText("2027 丁未年 · 붉은 양의 해", cx, 150);
  // 제목
  if (th.grad) {
    ctx.font = `900 112px ${SERIF}`; ctx.lineJoin = "round";
    const tg = ctx.createLinearGradient(0, 200, 0, 420); th.grad.forEach((c, i) => tg.addColorStop(i / (th.grad.length - 1), c));
    [["새해 복", 292], ["많이 받으세요", 418]].forEach(([t, ty]) => {
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
      ctx.strokeStyle = th.stroke; ctx.lineWidth = 16; ctx.strokeText(t, cx, ty); ctx.restore();
      ctx.fillStyle = tg; ctx.fillText(t, cx, ty);
    });
  } else {
    ctx.fillStyle = th.ink; ctx.font = `700 96px ${SERIF}`;
    ctx.fillText("새해 복", cx, 280); ctx.fillText("많이 받으세요", cx, 395);
  }
  if (th.panel) { ctx.fillStyle = th.panel; roundRect(ctx, 90, 455, CARD_W - 180, limitY - 455 + 90, 28); ctx.fill(); }

  // 받는 분
  let y = th.panel ? 525 : 490;
  if (to.trim()) { ctx.fillStyle = th.accent; ctx.font = `700 ${th.panel ? 50 : 46}px ${SERIF}`; ctx.fillText(`${to.trim()}께`, cx, y); y += 70; }

  // 본문 (이미지 영역과 겹치지 않도록 템플릿별 높이 제한)
  const wt = th.panel ? 600 : 500; const maxW = th.panel ? 820 : 860;
  ctx.fillStyle = th.sub; let size = th.panel ? 46 : 44; ctx.font = `${wt} ${size}px ${SANS}`;
  let lines = wrapLines(ctx, message, maxW);
  while (lines.length * size * 1.55 > limitY - y && size > 30) { size -= 2; ctx.font = `${wt} ${size}px ${SANS}`; lines = wrapLines(ctx, message, maxW); }
  lines.forEach((l, i) => ctx.fillText(l, cx, y + size + i * size * 1.55));
  y += size + lines.length * size * 1.55;

  // 보내는 분
  const sender = from.trim().replace(/\s*(드림|올림|씀)$/, "");
  if (sender) { ctx.fillStyle = th.ink; ctx.font = `700 42px ${SERIF}`; ctx.fillText(`- ${sender} 드림 -`, cx, Math.min(y + 40, limitY + 50)); }

  // 하단 사이트 표시 (공유될 때 '이런 곳이 있네' 효과)
  const fh = 128;
  ctx.fillStyle = th.footerBg; ctx.fillRect(0, CARD_H - fh, CARD_W, fh);
  ctx.fillStyle = th.footerInk; ctx.textBaseline = "middle";
  ctx.font = `800 38px ${SANS}`; ctx.fillText(`운세마당 · ${siteHost || "unse.onnuriinfo.com"}`, cx, CARD_H - fh + 44);
  ctx.font = `500 28px ${SANS}`; ctx.fillText("나도 새해 카드 만들기  ·  2027 무료 신년운세", cx, CARD_H - fh + 92);
  ctx.textBaseline = "alphabetic";
  return canvas;
}

export function canvasToBlob(canvas, type = "image/jpeg", q = 0.9) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, q));
}

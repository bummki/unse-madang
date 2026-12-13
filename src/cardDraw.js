// 신년 인사 카드 — 캔버스로 직접 그리는 오리지널 디자인 (외부 이미지 없음)
import { zodiacAnimals, shareInfo } from "./data/fortune.js";

export const CARD_W = 1080;
export const CARD_H = 1350;

export const TEMPLATES = [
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

/* ---------------- 배경 ---------------- */
const THEMES = {
  red: { ink: "#fbf1dc", accent: "#f0cf8a", sub: "#f3dcc0", footerBg: "rgba(0,0,0,.28)", footerInk: "#fbf1dc" },
  sunrise: { ink: "#ffffff", accent: "#ffd48a", sub: "#fff0de", footerBg: "rgba(10,20,50,.45)", footerInk: "#ffffff" },
  bok: { ink: "#6d1f18", accent: "#b3261e", sub: "#7a4a3a", footerBg: "#b3261e", footerInk: "#fff8ef" },
  plum: { ink: "#2b2622", accent: "#b3261e", sub: "#5a514a", footerBg: "#2b2622", footerInk: "#f7f1e6" },
  animal: { ink: "#4a2a1c", accent: "#b3261e", sub: "#6a5244", footerBg: "#843f35", footerInk: "#fff8ef" }
};

function drawBackground(ctx, tpl, animal) {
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
  // 상단 라벨
  ctx.fillStyle = th.accent; ctx.font = `700 34px ${SANS}`;
  ctx.fillText("2027 丁未年 · 붉은 양의 해", cx, 150);
  // 제목
  ctx.fillStyle = th.ink; ctx.font = `700 96px ${SERIF}`;
  ctx.fillText("새해 복", cx, 280); ctx.fillText("많이 받으세요", cx, 395);

  // 받는 분
  let y = 490;
  if (to.trim()) { ctx.fillStyle = th.accent; ctx.font = `700 46px ${SERIF}`; ctx.fillText(`${to.trim()}께`, cx, y); y += 70; }

  // 본문 (이미지 영역과 겹치지 않도록 템플릿별 높이 제한)
  const limitY = { red: 760, sunrise: 860, bok: 740, plum: 700, animal: 680 }[tpl] || 760;
  ctx.fillStyle = th.sub; let size = 44; ctx.font = `500 ${size}px ${SANS}`;
  let lines = wrapLines(ctx, message, 860);
  while (lines.length * size * 1.55 > limitY - y && size > 30) { size -= 2; ctx.font = `500 ${size}px ${SANS}`; lines = wrapLines(ctx, message, 860); }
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

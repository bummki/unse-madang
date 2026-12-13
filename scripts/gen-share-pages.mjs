// 띠별 공유 링크(/z/<띠>)용 정적 페이지 생성 — 카카오톡·문자에 링크를 붙여넣어도 띠 이미지가 보이도록 OG 태그를 넣습니다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { zodiacAnimals, shareInfo } from "../src/data/fortune.js";
import { siteUrl } from "./site-url.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public", "z");
const SITE = siteUrl();
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

fs.mkdirSync(outDir, { recursive: true });
shareInfo.forEach((s, i) => {
  const a = zodiacAnimals[i];
  const title = `2027년 ${a.name} 운세 · ${s.hook} | 운세마당`;
  const desc = `${s.badge} · ${a.keyword}. 재물·건강·애정·월별 운세와 출생연도별 운세를 무료로 확인하세요.`;
  const target = `/zodiac#${s.slug}`;
  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="운세마당">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/share/og/${s.slug}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE}/z/${s.slug}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(target)});</script>
</head><body style="font-family:sans-serif;text-align:center;padding:40px">
<p><a href="${target}">${esc(a.name)} 운세 보러 가기 →</a></p>
</body></html>`;
  fs.writeFileSync(path.join(outDir, `${s.slug}.html`), html);
});
// 새해 카드 공유 링크 (/c/<디자인>?…) — 받는 사람이 열면 카드 보기 화면으로 이동
const cardTpls = ["rose", "gold", "crane", "field", "lotus", "glitter", "navy", "ivory", "emerald", "wine", "marble", "hanji", "red", "sunrise", "bok", "plum", "animal"];
const cOut = path.join(root, "public", "c");
fs.mkdirSync(cOut, { recursive: true });
cardTpls.forEach((t) => {
  const title = "💌 새해 인사 카드가 도착했어요";
  const desc = "2027 정미년, 새해 복 많이 받으세요! 눌러서 카드를 열어 보세요. 운세마당에서 나도 무료로 카드를 만들 수 있어요.";
  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | 운세마당</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="운세마당">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/share/card/${t}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${SITE}/c/${t}">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="noindex">
<script>var q=location.search?location.search.slice(1)+"&":"";location.replace("/card?"+q+"t=${t}&v=1");</script>
<meta http-equiv="refresh" content="1; url=/card?t=${t}&v=1">
</head><body style="font-family:sans-serif;text-align:center;padding:40px">
<p><a href="/card?t=${t}&v=1">새해 인사 카드 열어 보기 →</a></p>
</body></html>`;
  fs.writeFileSync(path.join(cOut, `${t}.html`), html);
});
console.log(`share pages: ${shareInfo.length} → ${SITE}/z/*`);

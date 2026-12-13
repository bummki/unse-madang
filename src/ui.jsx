import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { zodiacAnimals, shareInfo } from "./data/fortune.js";
import { buildShare, shareKakao, shareNative, copyLink, canNativeShare, loadKakao } from "./share.js";

export function SectionHeading({ eyebrow, title, description }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>;
}

/* ---- Google AdSense 광고 칸 ---- */
export const AD_CLIENT = "ca-pub-2695727848475573";
export const AD_SLOTS = { display: "3016307779", inarticle: "8053012033" };

export function AdSlot({ type = "display", className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.adPushed) return;
    el.dataset.adPushed = "1";
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* 광고 차단 등 */ }
  }, []);
  const attrs = type === "inarticle"
    ? { "data-ad-layout": "in-article", "data-ad-format": "fluid" }
    : { "data-ad-format": "auto", "data-full-width-responsive": "true" };
  return <aside className={`ad-wrap ${className}`} aria-label="광고">
    <span className="ad-label">광고</span>
    <ins ref={ref} className="adsbygoogle" style={{ display: "block", textAlign: type === "inarticle" ? "center" : undefined }}
      data-ad-client={AD_CLIENT} data-ad-slot={AD_SLOTS[type]} {...attrs}/>
  </aside>;
}

export function ScoreBar({ label, score }) {
  return <div className="score-row"><div className="score-label"><span>{label}</span><strong>{score}<small>점</small></strong></div><div className="score-track"><span style={{width:`${score}%`}}/></div></div>;
}


export function useShareActions() {
  const [msg, setMsg] = useState("");
  useEffect(() => { loadKakao(); }, []);
  const flash = (t) => { setMsg(t); window.clearTimeout(flash.t); flash.t = window.setTimeout(() => setMsg(""), 4500); };
  const report = (r) => {
    if (r === "copied") flash("링크를 복사했어요. 카카오톡 대화창에 길게 눌러 '붙여넣기' 하세요.");
    else if (r === "failed") flash("복사가 되지 않았어요. 화면 위 주소창의 주소를 직접 복사해 주세요.");
  };
  return {
    msg,
    kakao: async (d) => report(await shareKakao(d)),
    native: async (d) => report(await shareNative(d)),
    copy: async (d) => report((await copyLink(d)) ? "copied" : "failed")
  };
}

export function ShareButtons({ data, compact }) {
  const act = useShareActions();
  return <div className={compact ? "share-buttons compact" : "share-buttons"}>
    <button type="button" className="kakao-button" onClick={() => act.kakao(data)}><span className="kakao-icon" aria-hidden="true">💬</span>카카오톡으로 보내기</button>
    {!compact && canNativeShare() && <button type="button" className="share-sub" onClick={() => act.native(data)}>📱 다른 앱으로 보내기</button>}
    {!compact && <button type="button" className="share-sub" onClick={() => act.copy(data)}>🔗 링크 복사하기</button>}
    {act.msg && <p className="share-msg" role="status">{act.msg}</p>}
  </div>;
}

export function ShareSection({ initialIndex = null, personal = null, title = "가족·친구에게 운세 선물하기", lead }) {
  const [sel, setSel] = useState(initialIndex);
  const isPersonal = personal && sel === initialIndex;
  const data = buildShare(sel, isPersonal ? personal : null);
  const preview = sel === null ? "/share/og/main.jpg" : `/share/kakao/${shareInfo[sel].slug}.jpg`;
  return <section className="share-section" aria-label="운세 공유하기">
    <div className="share-head">
      <span className="eyebrow">SHARE · 카카오톡 공유</span>
      <h2>{title}</h2>
      <p>{lead || "보내고 싶은 분의 띠를 누르면, 그 띠의 운세 카드가 카카오톡으로 전송됩니다."}</p>
    </div>
    <div className="share-chips" role="group" aria-label="공유할 띠 선택">
      {shareInfo.map((s, i) => <button type="button" key={s.slug} className={sel === i ? "share-chip active" : "share-chip"} onClick={() => setSel(i)} aria-pressed={sel === i}><span>{s.emoji}</span>{zodiacAnimals[i].name}</button>)}
    </div>
    <div className="share-body">
      <figure className={sel === null ? "share-preview wide" : "share-preview"}>
        <img src={preview} alt={sel === null ? "운세마당 공유 이미지" : `${zodiacAnimals[sel].name} 운세 공유 이미지`} loading="lazy"/>
        <figcaption>이렇게 보내져요</figcaption>
      </figure>
      <div className="share-side">
        <p className="share-title">{data.title}</p>
        <p className="share-text">{data.text}</p>
        <ShareButtons data={data}/>
      </div>
    </div>
  </section>;
}

export const relationClass = (type) => type === "good" ? "rel-badge good" : type === "caution" ? "rel-badge caution" : type === "self" ? "rel-badge self" : "rel-badge";

/* ---- 페이지 제목 ---- */
export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | 운세마당` : "운세마당 | 2027년 무료 신년운세"; }, [title]);
}

/* ---- 글씨 크기 (기기에 기억) ---- */
const FONT_LEVELS = [{ label: "보통", zoom: 1 }, { label: "크게", zoom: 1.15 }, { label: "아주 크게", zoom: 1.3 }];
function readFontLevel() { try { return Number(localStorage.getItem("unse-font") || 0) % FONT_LEVELS.length; } catch { return 0; } }
export function applyFontLevel(level) { document.documentElement.style.setProperty("--ui-zoom", String(FONT_LEVELS[level].zoom)); }
export function FontSizeButton() {
  const [level, setLevel] = useState(readFontLevel);
  useEffect(() => { applyFontLevel(level); try { localStorage.setItem("unse-font", String(level)); } catch { /* 저장 불가 */ } }, [level]);
  const next = (level + 1) % FONT_LEVELS.length;
  return <button type="button" className="font-size-button" onClick={() => setLevel(next)} aria-label={`글씨 크기 ${FONT_LEVELS[next].label}로 바꾸기`}>
    <span className="font-size-icon" aria-hidden="true">가<b>+</b></span>
    <span className="font-size-text">글씨 {FONT_LEVELS[level].label}</span>
  </button>;
}

/* ---- 소리로 듣기 (브라우저 내장 음성) ---- */
export function ReadAloud({ text, label = "소리로 듣기" }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported]);
  if (!supported) return null;
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false); };
  const start = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const raw = typeof text === "function" ? text() : text;
    const parts = String(raw).replace(/\s+/g, " ").split(/(?<=[.!?。])\s+/).filter(Boolean);
    const voice = synth.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith("ko"));
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = "ko-KR"; u.rate = 0.92; u.pitch = 1;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) { u.onend = () => setSpeaking(false); u.onerror = () => setSpeaking(false); }
      synth.speak(u);
    });
    setSpeaking(true);
  };
  return <button type="button" className={speaking ? "read-aloud speaking" : "read-aloud"} onClick={speaking ? stop : start} aria-pressed={speaking}>
    <span aria-hidden="true">{speaking ? "⏹" : "🔊"}</span>{speaking ? "멈추기" : label}
  </button>;
}

/* ---- 띠 고르기 버튼 ---- */
export function AnimalPicker({ value, onChange, label }) {
  return <div className="share-chips animal-picker" role="group" aria-label={label || "띠 선택"}>
    {shareInfo.map((s, i) => <button type="button" key={s.slug} className={value === i ? "share-chip active" : "share-chip"} onClick={() => onChange(i)} aria-pressed={value === i}><span>{s.emoji}</span>{zodiacAnimals[i].name}</button>)}
  </div>;
}

/* ---- 다른 운세 바로가기 ---- */
const MORE = [
  { to: "/card", emoji: "💌", title: "새해 인사 카드", text: "이름만 넣으면 카톡으로 바로 전송" },
  { to: "/today", emoji: "☀️", title: "오늘의 운세", text: "매일 바뀌는 띠별 운세와 행운의 시간" },
  { to: "/match", emoji: "💞", title: "띠 궁합", text: "부부·자녀·사업 궁합을 점수로" },
  { to: "/family", emoji: "👨‍👩‍👧", title: "가족 운세", text: "온 가족 2027년 운세를 한 번에" },
  { to: "/calendar", emoji: "📅", title: "손 없는 날 달력", text: "이사·개업 좋은 날과 음력 날짜" },
  { to: "/", emoji: "🧧", title: "나의 신년운세", text: "생년월일로 보는 2027년 종합운세" },
  { to: "/zodiac", emoji: "🐑", title: "띠별 운세", text: "열두 띠의 2027년 흐름" }
];
export function MoreLinks({ exclude = [], title = "이어서 보면 좋은 운세" }) {
  const items = MORE.filter(m => !exclude.includes(m.to)).slice(0, 4);
  return <section className="more-links">
    <h2>{title}</h2>
    <div className="more-grid">{items.map(m => <Link key={m.to} to={m.to} className="more-card">
      <span className="more-emoji" aria-hidden="true">{m.emoji}</span><strong>{m.title}</strong><small>{m.text}</small><span className="more-go">보러 가기 →</span>
    </Link>)}</div>
  </section>;
}

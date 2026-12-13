import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TEMPLATES, MESSAGE_GROUPS, presetText, drawCard, canvasToBlob } from "./cardDraw.js";
import { shareKakao, copyLink, canNativeShare } from "./share.js";
import { SectionHeading, AdSlot, AnimalPicker, MoreLinks, useTitle } from "./ui.jsx";

const MAX_LEN = 120;

function cardParams(state) {
  const p = new URLSearchParams();
  p.set("t", state.tpl);
  if (state.preset) p.set("m", state.preset); else if (state.custom.trim()) p.set("c", state.custom.trim().slice(0, MAX_LEN));
  if (state.to.trim()) p.set("to", state.to.trim().slice(0, 20));
  if (state.from.trim()) p.set("from", state.from.trim().slice(0, 20));
  if (state.tpl === "animal") p.set("a", String(state.animal));
  return p;
}

function CardCanvas({ state, message, onReady }) {
  const ref = useRef(null);
  useEffect(() => {
    let alive = true;
    const c = ref.current;
    drawCard(c, { tpl: state.tpl, to: state.to, from: state.from, message, animal: state.animal, siteHost: window.location.host }).then(() => { if (alive && onReady) onReady(c); });
    return () => { alive = false; };
  }, [state.tpl, state.to, state.from, message, state.animal]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="card-canvas" role="img" aria-label={`새해 인사 카드: ${message}`}/>;
}

/* ---------------- 받은 카드 보기 ---------------- */
function CardView({ state, message }) {
  return <main className="wrap subpage card-view">
    <div className="card-arrived">
      <span className="eyebrow">💌 NEW YEAR CARD</span>
      <h1>{state.from.trim() ? `${state.from.trim().replace(/\s*(드림|올림|씀)$/, "")}님이 보낸` : "새해"} 인사 카드가 도착했어요</h1>
    </div>
    <div className="card-view-frame"><CardCanvas state={state} message={message}/></div>
    <div className="card-view-cta">
      <Link to="/card" className="kakao-button as-link">💌 나도 새해 카드 만들어 보내기</Link>
      <Link to="/" className="share-sub as-link">🧧 내 2027년 신년운세 무료로 보기</Link>
      <Link to="/today" className="share-sub as-link">☀️ 오늘의 운세 보기</Link>
    </div>
    <AdSlot type="inarticle"/>
    <MoreLinks exclude={[]}/>
  </main>;
}

/* ---------------- 카드 만들기 ---------------- */
export function CardPage() {
  const [params] = useSearchParams();
  const initial = useMemo(() => {
    const tpl = TEMPLATES.some(t => t.id === params.get("t")) ? params.get("t") : "rose";
    const preset = params.get("m") && presetText(params.get("m")) ? params.get("m") : (params.get("c") ? "" : "elder-0");
    const a = Number(params.get("a"));
    return { tpl, preset, custom: (params.get("c") || "").slice(0, MAX_LEN), to: (params.get("to") || "").slice(0, 20), from: (params.get("from") || "").slice(0, 20), animal: Number.isInteger(a) && a >= 0 && a < 12 ? a : 7 };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const isView = params.get("v") === "1";
  const [state, setState] = useState(initial);
  const [group, setGroup] = useState((initial.preset || "elder-0").split("-")[0]);
  const [msg, setMsg] = useState("");
  const [mini, setMini] = useState(false);
  const [zoom, setZoom] = useState(null);
  const canvasRef = useRef(null);
  useTitle(isView ? "새해 인사 카드가 도착했어요" : "2027 새해 인사 카드 만들기");

  const message = state.preset ? presetText(state.preset) : (state.custom.trim() || "새해 복 많이 받으세요!");
  if (isView) return <CardView state={state} message={message}/>;

  const set = (k, v) => setState(s => ({ ...s, [k]: v }));
  const flash = (t) => { setMsg(t); window.clearTimeout(flash.t); flash.t = window.setTimeout(() => setMsg(""), 5000); };
  const link = () => `${window.location.origin}/c/${state.tpl}?${cardParams(state).toString()}`;
  const shareData = () => ({
    title: state.from.trim() ? `💌 ${state.from.trim().replace(/\s*(드림|올림|씀)$/, "")}님이 새해 인사 카드를 보냈어요` : "💌 새해 인사 카드가 도착했어요",
    text: message,
    url: link(),
    image: `${window.location.origin}/share/card/${state.tpl}.jpg`, imageWidth: 1200, imageHeight: 630,
    button: "카드 열어 보기"
  });

  async function sendKakao() {
    const r = await shareKakao(shareData());
    if (r === "copied") flash("링크를 복사했어요. 카카오톡 대화창에 길게 눌러 '붙여넣기' 하세요.");
  }
  async function sendImage() {
    const c = canvasRef.current; if (!c) return;
    const blob = await canvasToBlob(c);
    const file = new File([blob], "2027-새해카드.jpg", { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "새해 인사 카드", text: `새해 복 많이 받으세요! 나도 카드 만들기 ${window.location.origin}/card` }); return; }
      catch (e) { if (e?.name === "AbortError") return; }
    }
    download(blob); flash("사진을 저장했어요. 카카오톡에서 사진 보내기로 전송하세요.");
  }
  function download(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "2027-새해카드.jpg"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  async function saveImage() { const c = canvasRef.current; if (!c) return; download(await canvasToBlob(c)); flash("사진을 저장했어요. 휴대폰 사진첩(갤러리)에서 확인하세요."); }
  async function copy() { flash((await copyLink(shareData())) ? "링크를 복사했어요. 카카오톡·문자에 붙여넣기 하세요." : "복사가 되지 않았어요."); }

  const currentGroup = MESSAGE_GROUPS.find(g => g.id === group) || MESSAGE_GROUPS[0];

  return <main className="wrap subpage card-page">
    <SectionHeading eyebrow="NEW YEAR GREETING CARD" title="2027 새해 인사 카드 만들기" description="디자인 17종과 인사말을 고르고 이름만 넣으면 끝! 카카오톡으로 바로 보내거나 사진으로 저장할 수 있어요."/>
    <div className="card-layout">
      <div className={mini ? "card-preview mini" : "card-preview"}>
        <button type="button" className="card-canvas-btn" onClick={() => canvasRef.current && setZoom(canvasRef.current.toDataURL("image/jpeg", 0.9))} aria-label="카드 크게 보기">
          <CardCanvas state={state} message={message} onReady={(c) => { canvasRef.current = c; }}/>
        </button>
        <div className="card-preview-side">
          <p className="card-preview-note">미리보기 · 실제로 보내질 카드입니다</p>
          <p className="card-preview-tip">아래에서 고르면 바로 바뀌어요</p>
          <button type="button" className="mini-btn" onClick={() => canvasRef.current && setZoom(canvasRef.current.toDataURL("image/jpeg", 0.9))}>🔍 크게 보기</button>
          <button type="button" className="mini-btn ghost" onClick={() => setMini(m => !m)}>{mini ? "⬇ 미리보기 펼치기" : "⬆ 미리보기 접기"}</button>
        </div>
      </div>

      <div className="card-controls">
        <section className="card-step">
          <h3><span>1</span>디자인 고르기</h3>
          {[["화사한 디자인", TEMPLATES.slice(0, 6)], ["고급스러운 디자인 · 백화점 카드 스타일", TEMPLATES.slice(6, 12)], ["단아한 디자인", TEMPLATES.slice(12)]].map(([label, list]) => <div key={label} className="tpl-group">
            <p className="tpl-group-label">{label}</p>
            <div className="tpl-grid">{list.map(t => <button type="button" key={t.id} className={state.tpl === t.id ? "tpl-chip active" : "tpl-chip"} onClick={() => set("tpl", t.id)} aria-pressed={state.tpl === t.id}>
              {t.hot && <span className="tpl-hot">인기</span>}
              <img className="tpl-thumb" src={`/share/card/thumb-${t.id}.jpg`} alt="" loading="lazy"/><b>{t.name}</b><small>{t.desc}</small>
            </button>)}</div>
          </div>)}
          {state.tpl === "animal" && <div className="card-animal"><p>받는 분의 띠를 골라 주세요</p><AnimalPicker value={state.animal} onChange={(i) => set("animal", i)} label="받는 분 띠"/></div>}
        </section>

        <section className="card-step">
          <h3><span>2</span>인사말 고르기</h3>
          <div className="msg-tabs" role="tablist">{MESSAGE_GROUPS.map(g => <button type="button" role="tab" key={g.id} aria-selected={group === g.id} className={group === g.id ? "msg-tab active" : "msg-tab"} onClick={() => setGroup(g.id)}>{g.name}</button>)}
            <button type="button" role="tab" aria-selected={group === "custom"} className={group === "custom" ? "msg-tab active" : "msg-tab"} onClick={() => { setGroup("custom"); set("preset", ""); }}>✏️ 직접 쓰기</button>
          </div>
          {group !== "custom" ? <div className="msg-list">{currentGroup.items.map((m, i) => { const code = `${currentGroup.id}-${i}`; return <button type="button" key={code} className={state.preset === code ? "msg-item active" : "msg-item"} onClick={() => set("preset", code)} aria-pressed={state.preset === code}>{m}</button>; })}</div>
            : <label className="msg-custom"><textarea value={state.custom} maxLength={MAX_LEN} rows={4} placeholder="하고 싶은 말을 적어 주세요. (최대 120자)" onChange={e => setState(s => ({ ...s, custom: e.target.value, preset: "" }))}/><small>{state.custom.length}/{MAX_LEN}</small></label>}
        </section>

        <section className="card-step">
          <h3><span>3</span>이름 넣기 <em>(선택)</em></h3>
          <div className="name-grid">
            <label><span>받는 분</span><input value={state.to} maxLength={20} placeholder="예: 사랑하는 어머니" onChange={e => set("to", e.target.value)}/></label>
            <label><span>보내는 분</span><input value={state.from} maxLength={20} placeholder="예: 큰아들 철수" onChange={e => set("from", e.target.value)}/></label>
          </div>
        </section>

        <section className="card-step send-step">
          <h3><span>4</span>보내기</h3>
          <div className="share-buttons">
            <button type="button" className="kakao-button" onClick={sendKakao}><span className="kakao-icon" aria-hidden="true">💬</span>카카오톡으로 카드 보내기</button>
            <button type="button" className="share-sub" onClick={sendImage}>🖼️ {canNativeShare() ? "사진으로 보내기" : "사진 파일로 받기"}</button>
            <button type="button" className="share-sub" onClick={saveImage}>💾 사진 저장하기</button>
            <button type="button" className="share-sub" onClick={copy}>🔗 링크 복사하기</button>
          </div>
        </section>
      </div>
    </div>

    <AdSlot type="display"/>
    <MoreLinks exclude={["/card"]}/>

    <div className="card-sendbar" role="region" aria-label="카드 보내기">
      <button type="button" className="kakao-button" onClick={sendKakao}>💬 카톡으로 보내기</button>
      <button type="button" className="share-sub" onClick={sendImage}>🖼️ 사진으로</button>
    </div>
    {msg && <p className="share-msg floating" role="status">{msg}</p>}

    {zoom && <div className="card-zoom" role="dialog" aria-modal="true" aria-label="카드 크게 보기" onClick={() => setZoom(null)}>
      <img src={zoom} alt="새해 인사 카드 크게 보기"/>
      <button type="button" className="share-sub" onClick={() => setZoom(null)}>✕ 닫기</button>
    </div>}
  </main>;
}

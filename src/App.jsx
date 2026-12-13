import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useLocation as useLocationHook } from "react-router-dom";
import { ArrowRight, ChevronDown, Menu, X, CalendarDays, BookOpen, ScrollText } from "lucide-react";
import { createFortune, zodiacAnimals, monthNames, monthlyFortunes, monthRelation, getAnimalMonths, getAgeText, categoryLabels, shareInfo } from "./data/fortune.js";
import { buildShare } from "./share.js";
import { SectionHeading, AdSlot, ScoreBar, ShareButtons, ShareSection, relationClass, FontSizeButton, ReadAloud, MoreLinks, useTitle } from "./ui.jsx";
import { TodayPage, MatchPage, FamilyPage, CalendarPage } from "./pages.jsx";
import { CardPage } from "./cardPage.jsx";

const year = 2027;

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        <span className="brand-mark">運</span>
        <span><strong>운세마당</strong><small>UNSE MADANG</small></span>
      </Link>
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="메뉴 열기">{open ? <X/> : <Menu/>}</button>
      <nav className={open ? "main-nav is-open" : "main-nav"}>
        <NavLink to="/" end onClick={() => setOpen(false)}>신년운세</NavLink>
        <NavLink to="/today" onClick={() => setOpen(false)}>오늘의 운세</NavLink>
        <NavLink to="/zodiac" onClick={() => setOpen(false)}>띠별운세</NavLink>
        <NavLink to="/monthly" onClick={() => setOpen(false)}>월별운세</NavLink>
        <NavLink to="/match" onClick={() => setOpen(false)}>띠 궁합</NavLink>
        <NavLink to="/family" onClick={() => setOpen(false)}>가족 운세</NavLink>
        <NavLink to="/calendar" onClick={() => setOpen(false)}>손 없는 날</NavLink>
        <NavLink to="/card" className="nav-card" onClick={() => setOpen(false)}>💌 새해 카드</NavLink>
      </nav>
      <FontSizeButton/>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer" id="about">
    <div className="footer-inner">
      <div className="footer-brand"><span className="brand-mark">運</span><div><strong>운세마당</strong><small>UNSE MADANG</small></div></div>
      <p>전통 운세 문화를 오늘의 언어로 살펴보는 운세 콘텐츠 서비스입니다.</p>
      <div className="footer-links"><Link to="/">신년운세</Link><Link to="/today">오늘의 운세</Link><Link to="/zodiac">띠별운세</Link><Link to="/monthly">월별운세</Link><Link to="/match">띠 궁합</Link><Link to="/family">가족 운세</Link><Link to="/calendar">손 없는 날</Link><Link to="/card">새해 카드</Link><a href="mailto:hello@example.com">문의하기</a></div>
      <small className="copyright">© 2027 운세마당. All rights reserved.</small>
      <small className="disclaimer">운세 콘텐츠는 전통 문화와 오락·참고 목적으로 제공됩니다. 중요한 의료·법률·금융 결정의 근거로 사용하지 마세요.</small>
    </div>
  </footer>;
}


function FortuneForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ year: "1990", month: "6", day: "15", hour: "unknown", calendar: "solar", gender: "none" });
  const [error, setError] = useState("");
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  function submit(e) {
    e.preventDefault();
    const y = Number(form.year), m = Number(form.month), d = Number(form.day);
    const date = new Date(y, m - 1, d);
    if (!y || y < 1900 || y > 2027 || date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
      setError("올바른 생년월일을 입력해 주세요. 출생연도는 1900년부터 2027년까지 입력할 수 있습니다.");
      return;
    }
    setError("");
    navigate("/result", { state: { ...form, year: y, month: m, day: d } });
  }
  return <form className="fortune-form" onSubmit={submit}>
    <div className="form-topline"><span>PERSONAL FORTUNE</span><span>2027 · 정미년</span></div>
    <h2>나의 신년운세</h2>
    <p className="form-intro">태어난 정보를 입력하면 2027년의 운세 흐름을 확인할 수 있습니다.</p>
    <div className="field-label">생년월일</div>
    <div className="date-fields">
      <label><span>년</span><input type="number" min="1900" max="2027" value={form.year} onChange={e => update("year", e.target.value)} required aria-label="태어난 연도"/></label>
      <label><span>월</span><select value={form.month} onChange={e => update("month", e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}월</option>)}</select></label>
      <label><span>일</span><select value={form.day} onChange={e => update("day", e.target.value)}>{Array.from({length:31},(_,i)=><option key={i+1} value={i+1}>{i+1}일</option>)}</select></label>
    </div>
    <div className="form-grid">
      <label className="select-field"><span className="field-label">양력 / 음력</span><select value={form.calendar} onChange={e => update("calendar", e.target.value)}><option value="solar">양력</option><option value="lunar">음력</option></select></label>
      <label className="select-field"><span className="field-label">태어난 시간</span><select value={form.hour} onChange={e => update("hour", e.target.value)}><option value="unknown">모름</option>{["자시 (23~01시)","축시 (01~03시)","인시 (03~05시)","묘시 (05~07시)","진시 (07~09시)","사시 (09~11시)","오시 (11~13시)","미시 (13~15시)","신시 (15~17시)","유시 (17~19시)","술시 (19~21시)","해시 (21~23시)"].map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
    </div>
    <div className="field-label">성별 <span className="optional">선택 사항</span></div>
    <div className="gender-options">
      {[["none","선택 안 함"],["female","여성"],["male","남성"]].map(([v,l])=><button type="button" key={v} className={form.gender===v?"choice active":"choice"} onClick={()=>update("gender",v)}>{l}</button>)}
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="primary-button form-submit" type="submit">2027년 운세 확인하기 <ArrowRight size={17}/></button>
    <p className="privacy-note">입력한 정보는 별도 서버로 전송하거나 저장하지 않습니다.</p>
  </form>;
}

function Home() {
  useTitle(null);
  return <main>
    <section className="hero wrap">
      <div className="hero-copy">
        <span className="eyebrow">NEW YEAR FORTUNE · 2027</span>
        <h1>새로운 한 해,<br/><em>나의 운은</em> 어떨까요?</h1>
        <p>한 해의 흐름을 천천히 살펴보는 시간.<br/>운세마당에서 2027년의 이야기를 시작해 보세요.</p>
        <div className="hero-links"><a href="#fortune-form" className="text-link">나의 운세 알아보기 <ArrowRight size={16}/></a><Link to="/today" className="today-pill">☀️ 오늘의 운세 바로 보기</Link><Link to="/card" className="today-pill card-pill">💌 새해 인사 카드 만들기</Link></div>
        <div className="hero-caption"><span className="caption-line"></span>丁未年 · 정미년 · 붉은 양의 해</div>
      </div>
      <div className="hero-art" aria-label="한국 전통 산수화 분위기의 산과 달 장식">
        <div className="art-stamp">運<br/>勢</div><div className="art-sun"></div><div className="mountain mountain-back"></div><div className="mountain mountain-front"></div><div className="art-cloud cloud-one"></div><div className="art-cloud cloud-two"></div>
        <span className="art-vertical">歲月有情 · 日新又日新</span>
        <span className="art-year">2027</span>
      </div>
    </section>
    <section className="wrap card-banner-wrap"><Link to="/card" className="card-banner">
      <span className="card-banner-emoji" aria-hidden="true">💌</span>
      <span><strong>새해 인사, 카드 한 장으로 보내세요</strong><small>장미·황금 복·소나무와 학 등 디자인 11종 · 이름만 넣으면 카톡으로 바로 전송</small></span>
      <span className="card-banner-go">카드 만들기 <ArrowRight size={18}/></span>
    </Link></section>
    <section className="form-section" id="fortune-form"><div className="wrap form-layout">
      <div className="form-aside"><span className="eyebrow">YOUR YEAR, YOUR STORY</span><h2>나를 알아가는<br/>작은 시작</h2><p>생년월일을 바탕으로 올해의 주요 흐름과 분야별 운세를 정리해 드립니다.</p><div className="aside-note"><span>一</span><p>좋은 흐름은 살피고<br/>조심할 부분은 미리 돌아보세요.</p></div></div>
      <FortuneForm/>
    </div></section>
    <section className="wrap content-section">
      <SectionHeading eyebrow="2027 FORTUNE GUIDE" title="궁금한 운세를 골라 보세요" description="매일 보는 오늘의 운세부터 궁합, 가족 운세, 이사 좋은 날까지 한곳에서 확인하세요."/>
      <div className="guide-grid six">
        <Link to="/today" className="guide-card"><span className="guide-number">01 · 매일 새로</span><span className="guide-emoji">☀️</span><h3>오늘의 운세</h3><p>일진으로 보는 띠별 하루 운세와 행운의 시간</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/match" className="guide-card"><span className="guide-number">02</span><span className="guide-emoji">💞</span><h3>띠 궁합</h3><p>부부·자녀·사업 궁합을 점수로 확인</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/family" className="guide-card"><span className="guide-number">03</span><span className="guide-emoji">👨‍👩‍👧</span><h3>가족 운세</h3><p>온 가족 2027년 운세와 함께 좋은 달</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/calendar" className="guide-card"><span className="guide-number">04</span><span className="guide-emoji">📅</span><h3>손 없는 날 달력</h3><p>2027년 이사·개업 좋은 날과 음력 날짜</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/monthly" className="guide-card"><span className="guide-number">05</span><CalendarDays/><h3>월별 운세</h3><p>1월부터 12월까지, 달마다 살펴보는 한 해의 흐름</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/zodiac" className="guide-card"><span className="guide-number">06</span><ScrollText/><h3>띠별 운세</h3><p>열두 띠가 전하는 2027년의 주요 키워드</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
      </div>
    </section>
    <div className="wrap"><AdSlot type="display"/></div>
    <section className="wrap home-share"><ShareSection title="새해 인사 대신 운세 한 장 보내기" lead="가족·친구의 띠를 눌러 2027년 운세 카드를 카카오톡으로 보내 보세요. 받는 분도 무료로 자기 운세를 볼 수 있습니다."/></section>
    <section className="quote-band"><div className="wrap quote-inner"><span className="quote-mark">“</span><p>운은 정해진 답이라기보다<br/><strong>오늘을 돌아보고 내일을 준비하는 하나의 관점</strong>입니다.</p><span className="quote-source">運勢馬堂 · 2027</span></div></section>
  </main>;
}


function ResultPage() {
  useTitle("나의 2027년 신년운세 결과");
  const location = useLocationHook();
  const navigate = useNavigate();
  const input = location.state;
  const fortune = useMemo(() => input ? createFortune(input) : null, [input]);

  if (!fortune) {
    return <main className="wrap empty-state"><h1>입력된 정보가 없습니다.</h1><p className="result-lead">생년월일을 입력하면 2027년 운세를 확인할 수 있습니다.</p><Link to="/#fortune-form" className="text-link">운세 입력하러 가기 <ArrowRight size={16}/></Link></main>;
  }
  const f = fortune;
  const calLabel = input.calendar === "lunar" ? "음력" : "양력";

  return <main className="wrap result-page">
    <section className="result-top">
      <span className="eyebrow">2027 · 丁未年 PERSONAL FORTUNE</span>
      <p>{calLabel} {input.year}년 {input.month}월 {input.day}일생 · {f.ganji.name}년 {f.animal.name}{f.hourInfo ? ` · ${f.hourInfo.name}` : ""}</p>
      <h1>{f.headline}</h1>
      <p className="result-lead">{f.summaryParts[0]}</p>
      <div className="result-listen"><ReadAloud label="내 운세 소리로 듣기" text={() => [f.headline, f.summaryParts[0], f.summaryParts[1], "상반기. " + f.firstHalf, "하반기. " + f.secondHalf, ...Object.entries(categoryLabels).map(([k, l]) => `${l} ${f.scores[k]}점. ${f.details[k].join(" ")}`)].join(" ")}/></div>
      {f.zodiacShifted && <p className="result-note">※ 양력 입춘(2월 4일 무렵) 이전 출생으로 {f.zodiacYear}년 {f.animal.name} 기준으로 풀이했습니다.</p>}
    </section>

    <div className="result-main-grid">
      <aside className="result-score-card">
        <span className="eyebrow">TOTAL SCORE</span>
        <div className="total-score">{f.total}<small>/100</small></div>
        <p>2027년 종합 운세 지수</p>
        <div className="score-list">
          {Object.entries(categoryLabels).map(([k, label]) => <ScoreBar key={k} label={label} score={f.scores[k]}/>)}
        </div>
        <div className="lucky-box">
          <h3>올해의 행운 요소</h3>
          <dl>
            <dt>행운의 색</dt><dd>{f.lucky.color}</dd>
            <dt>행운의 숫자</dt><dd>{f.lucky.number}</dd>
            <dt>행운의 방향</dt><dd>{f.lucky.direction}</dd>
            <dt>행운의 물건</dt><dd>{f.lucky.item}</dd>
          </dl>
          <small>{f.element.name} 기운의 해에 태어나, {f.lucky.reason}의 기운이 균형을 잡아 줍니다.</small>
        </div>
      </aside>

      <article className="result-reading">
        <span className="eyebrow">YEARLY OVERVIEW</span>
        <h2>2027년 총운</h2>
        <p>{f.summaryParts[1]}</p>
        <div className={relationClass(f.animal.relation.type)}>
          <strong>{f.animal.name} × 정미년 · {f.animal.relation.label}</strong>
          <p>{f.animal.relation.text}</p>
        </div>
        <div className="half-grid">
          <div><h3>상반기 (1~6월)</h3><p>{f.firstHalf}</p></div>
          <div><h3>하반기 (7~12월)</h3><p>{f.secondHalf}</p></div>
        </div>
        <div className="reading-rule"/>
        <h3>타고난 기운으로 보는 올해</h3>
        <div className="reading-item"><strong>태어난 해</strong><p>{f.ganji.name}년 · {f.element.name} — {f.element.relation}</p></div>
        <div className="reading-item"><strong>태어난 계절</strong><p>{f.season.text}</p></div>
        <div className="reading-item"><strong>태어난 시</strong><p>{f.hourInfo ? `${f.hourInfo.name} — ${f.hourInfo.text}` : "태어난 시간을 입력하면 시(時)에 따른 풀이가 추가됩니다."}</p></div>
      </article>
    </div>

    <AdSlot type="inarticle"/>

    <section className="category-section">
      <SectionHeading eyebrow="FORTUNE BY CATEGORY" title="분야별 상세 운세" description="여섯 가지 분야로 나누어 올해의 흐름을 자세히 살펴봅니다."/>
      <div className="category-grid">
        {Object.entries(categoryLabels).map(([k, label]) => <article className="category-card" key={k}>
          <div className="category-head"><h3>{label}</h3><span>{f.scores[k]}점</span></div>
          {f.details[k].map((t, i) => <p key={i}>{t}</p>)}
        </article>)}
      </div>
    </section>

    <AdSlot type="display"/>

    <section className="monthly-result">
      <SectionHeading eyebrow="MONTHLY FLOW" title="나의 월별 운세 흐름"/>
      <div className="month-highlight">
        <div><span>기회의 달</span><strong>{f.bestMonths.map(m => `${m}월`).join(" · ")}</strong></div>
        <div><span>조심할 달</span><strong>{f.carefulMonths.map(m => `${m}월`).join(" · ")}</strong></div>
      </div>
      <div className="month-result-grid">
        {f.months.map(m => <div className="month-result" key={m.month}>
          <span>{m.month}월 · {m.ganji.split("(")[0]}</span>
          <strong>{m.score}점</strong>
          <em>{m.theme}</em>
          {m.relation && <b className={m.relation.type === "caution" ? "month-tag caution" : "month-tag"}>{m.relation.label}</b>}
          <p>{m.note}</p>
        </div>)}
      </div>
    </section>

    <AdSlot type="inarticle"/>

    <ShareSection initialIndex={f.animalIndex} personal={{ total: f.total }} title="내 운세 결과, 가족에게도 보내 보세요" lead="내 결과는 점수와 함께, 다른 띠를 누르면 가족·친구의 띠 운세 카드가 카카오톡으로 전송됩니다."/>

    <section className="advice-section">
      <h2>올해를 위한 조언</h2>
      <ol>
        {f.advice.map((a, i) => <li key={i}>{a}</li>)}
        <li>올해 특히 조심할 것: {f.caution}.</li>
      </ol>
    </section>

    <MoreLinks exclude={["/"]}/>

    <div className="result-actions">
      <button className="primary-button" onClick={() => navigate("/zodiac")}>띠별 운세 더 보기 <ArrowRight size={16}/></button>
      <button className="secondary-button" onClick={() => navigate("/monthly")}>월별 운세 보기</button>
      <button className="secondary-button" onClick={() => window.print()}>결과 인쇄하기</button>
      <button className="secondary-button" onClick={() => navigate("/#fortune-form")}>다시 입력하기</button>
    </div>
    <p className="result-disclaimer">운세는 전통 문화와 오락·참고 목적의 콘텐츠이며, 정밀 만세력에 따른 사주 풀이가 아닙니다.</p>
  </main>;
}

function ZodiacCard({ a, i, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { if (defaultOpen) setOpen(true); }, [defaultOpen]);
  const months = getAnimalMonths(i);
  return <article id={shareInfo[i].slug} className={open ? "zodiac-card is-open" : "zodiac-card"}>
    <span className="zodiac-index">{String(i+1).padStart(2,"0")} · {a.branch}</span>
    <span className="zodiac-seal">{shareInfo[i].emoji}</span>
    <h2>{a.name}</h2>
    <strong>{a.keyword}</strong>
    <span className={relationClass(a.relation.type) + " mini"}>{a.relation.label}</span>
    <p>{a.summary}</p>
    <button className="zodiac-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "접기" : "자세히 보기"} <ChevronDown size={14}/></button>
    {open && <div className="zodiac-detail">
      <ReadAloud text={`${a.name} 2027년 운세. ${a.summary} ${a.relation.text} 상반기. ${a.firstHalf} 하반기. ${a.secondHalf} 재물운. ${a.money} 직장운. ${a.work} 애정운. ${a.love} 건강운. ${a.health}`}/>
      <span>정미년과의 관계</span><p>{a.relation.text}</p>
      <span>상반기</span><p>{a.firstHalf}</p>
      <span>하반기</span><p>{a.secondHalf}</p>
      <span>재물</span><p>{a.money}</p>
      <span>일과 직장</span><p>{a.work}</p>
      <span>애정</span><p>{a.love}</p>
      <span>건강</span><p>{a.health}</p>
      <span>조심할 것</span><p>{a.caution}</p>
      <span>좋은 달 / 조심할 달</span><p>{months.good.length ? months.good.map(m=>`${m}월`).join(", ") : "-"} / {months.caution.length ? months.caution.map(m=>`${m}월`).join(", ") : "-"}</p>
      <span>행운 요소</span><p>색 {a.lucky.color} · 숫자 {a.lucky.number} · 방향 {a.lucky.direction} · {a.lucky.item}</p>
      <span>출생연도별 운세</span>
      <ul className="age-list">{a.yearsList.filter(y => y <= 2027).map(y => { const { age, text } = getAgeText(y); return <li key={y}><b>{y}년생 <small>(만 {age}세)</small></b>{text}</li>; })}</ul>
      <Link to="/#fortune-form" className="zodiac-cta">내 생년월일로 자세한 운세 보기 <ArrowRight size={15}/></Link>
    </div>}
    <ShareButtons data={buildShare(i)} compact/>
  </article>;
}

function Zodiac() {
  useTitle("2027년 띠별 운세");
  const { hash } = useLocationHook();
  const target = hash ? shareInfo.findIndex(s => `#${s.slug}` === hash) : -1;
  return <main className="wrap subpage"><SectionHeading eyebrow="TWELVE ZODIAC SIGNS" title="2027년 띠별 운세" description="정미년(丁未年)과 열두 띠의 합·충 관계를 바탕으로 한 해의 흐름을 살펴보세요. 카드를 눌러 분야별·출생연도별 운세를 확인할 수 있습니다."/><div className="zodiac-grid">{zodiacAnimals.map((a,i)=>[<ZodiacCard key={a.name} a={a} i={i} defaultOpen={i===target}/>, i===5 && <AdSlot key="ad-mid" type="display" className="ad-in-grid"/>])}</div><AdSlot type="inarticle"/><ShareSection initialIndex={target >= 0 ? target : null}/><p className="zodiac-footnote">띠는 전통적으로 입춘(양력 2월 4일 무렵)을 기준으로 바뀝니다. 1월~2월 초 출생이라면 전년도 띠를 함께 확인해 보세요.</p></main>;
}

function Monthly() {
  useTitle("2027년 월별 운세");
  const [selected, setSelected] = useState(0);
  const m = monthlyFortunes[selected];
  const goodAnimals = zodiacAnimals.filter((_, i) => monthRelation(i, m.month)?.type === "good").map(a => a.name);
  const cautionAnimals = zodiacAnimals.filter((_, i) => monthRelation(i, m.month)?.type === "caution").map(a => a.name);
  return <main className="wrap subpage monthly-page"><SectionHeading eyebrow="MONTHLY FORTUNE" title="2027년 월별 운세" description="절기와 월의 간지를 따라 달마다 달라지는 생활의 리듬을 살펴보세요."/>
    <div className="month-tabs">{monthNames.map((n,i)=><button key={n} className={selected===i?"month-tab active":"month-tab"} onClick={()=>setSelected(i)}>{n}</button>)}</div>
    <section className="month-feature">
      <div className="month-number">{String(m.month).padStart(2,"0")}<small>MONTH</small><span className="month-ganji">{m.ganji}</span><span className="month-term">절기 · {m.term}</span></div>
      <div>
        <span className="eyebrow">2027 · {m.month}월 · {m.theme}</span>
        <h2>{m.month}월의 흐름</h2>
        <p>{m.overview}</p>
        <ReadAloud text={`2027년 ${m.month}월 운세. ${m.overview} 일과 직장. ${m.work} 재물. ${m.money} 애정과 관계. ${m.love} 건강. ${m.health} 이달의 실천. ${m.tip}`}/>
        <div className="month-cats">
          <div><strong>일·직장</strong><p>{m.work}</p></div>
          <div><strong>재물</strong><p>{m.money}</p></div>
          <div><strong>애정·관계</strong><p>{m.love}</p></div>
          <div><strong>건강</strong><p>{m.health}</p></div>
        </div>
        <div className="month-animals">
          <p><b>기운이 맞는 띠</b> {goodAnimals.join(", ") || "-"}</p>
          <p><b>조심할 띠</b> {cautionAnimals.join(", ") || "-"}</p>
        </div>
        <p className="month-tip"><strong>이달의 실천</strong><br/>{m.tip}</p>
      </div>
    </section>
    <AdSlot type="inarticle"/>
    <div className="month-list">{monthlyFortunes.map((x,i)=><button key={x.month} onClick={()=>{setSelected(i); window.scrollTo({top:0,behavior:"smooth"});}} className={selected===i?"month-list-item active":"month-list-item"}><span>{x.month}월</span><span><b>{x.theme}</b> · {x.overview.split(". ")[0]}.</span><ArrowRight size={16}/></button>)}</div>
    <AdSlot type="display"/>
  </main>;
}

function ScrollTop() {
  const { pathname, hash } = useLocationHook();
  useEffect(() => {
    if (hash) { const el = document.getElementById(hash.slice(1)); if (el) { el.scrollIntoView({ behavior: "smooth" }); return; } }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return <><ScrollTop/><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/result" element={<ResultPage/>}/><Route path="/zodiac" element={<Zodiac/>}/><Route path="/monthly" element={<Monthly/>}/><Route path="/today" element={<TodayPage/>}/><Route path="/match" element={<MatchPage/>}/><Route path="/family" element={<FamilyPage/>}/><Route path="/calendar" element={<CalendarPage/>}/><Route path="/card" element={<CardPage/>}/><Route path="*" element={<main className="wrap empty-state"><h1>페이지를 찾을 수 없습니다.</h1><Link to="/" className="text-link">첫 화면으로 돌아가기 <ArrowRight size={16}/></Link></main>}/></Routes><Footer/></>;
}
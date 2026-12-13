import { useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useLocation as useLocationHook } from "react-router-dom";
import { ArrowRight, ChevronDown, Menu, X, CalendarDays, BookOpen, Sparkles, ScrollText } from "lucide-react";
import { createFortune, zodiacAnimals, monthNames } from "./data/fortune.js";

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
        <NavLink to="/zodiac" onClick={() => setOpen(false)}>띠별운세</NavLink>
        <NavLink to="/monthly" onClick={() => setOpen(false)}>월별운세</NavLink>
        <a href="#about" onClick={() => setOpen(false)}>운세마당 소개</a>
      </nav>
      <Link className="header-cta" to="/#fortune-form">무료 운세 보기 <ArrowRight size={15}/></Link>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer" id="about">
    <div className="footer-inner">
      <div className="footer-brand"><span className="brand-mark">運</span><div><strong>운세마당</strong><small>UNSE MADANG</small></div></div>
      <p>전통 운세 문화를 오늘의 언어로 살펴보는 운세 콘텐츠 서비스입니다.</p>
      <div className="footer-links"><Link to="/">신년운세</Link><Link to="/zodiac">띠별운세</Link><Link to="/monthly">월별운세</Link><a href="mailto:hello@example.com">문의하기</a></div>
      <small className="copyright">© 2027 운세마당. All rights reserved.</small>
      <small className="disclaimer">운세 콘텐츠는 전통 문화와 오락·참고 목적으로 제공됩니다. 중요한 의료·법률·금융 결정의 근거로 사용하지 마세요.</small>
    </div>
  </footer>;
}

function SectionHeading({ eyebrow, title, description }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>;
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
  return <main>
    <section className="hero wrap">
      <div className="hero-copy">
        <span className="eyebrow">NEW YEAR FORTUNE · 2027</span>
        <h1>새로운 한 해,<br/><em>나의 운은</em> 어떨까요?</h1>
        <p>한 해의 흐름을 천천히 살펴보는 시간.<br/>운세마당에서 2027년의 이야기를 시작해 보세요.</p>
        <a href="#fortune-form" className="text-link">나의 운세 알아보기 <ArrowRight size={16}/></a>
        <div className="hero-caption"><span className="caption-line"></span>丁未年 · 정미년 · 붉은 양의 해</div>
      </div>
      <div className="hero-art" aria-label="한국 전통 산수화 분위기의 산과 달 장식">
        <div className="art-stamp">運<br/>勢</div><div className="art-sun"></div><div className="mountain mountain-back"></div><div className="mountain mountain-front"></div><div className="art-cloud cloud-one"></div><div className="art-cloud cloud-two"></div>
        <span className="art-vertical">歲月有情 · 日新又日新</span>
        <span className="art-year">2027</span>
      </div>
    </section>
    <section className="form-section" id="fortune-form"><div className="wrap form-layout">
      <div className="form-aside"><span className="eyebrow">YOUR YEAR, YOUR STORY</span><h2>나를 알아가는<br/>작은 시작</h2><p>생년월일을 바탕으로 올해의 주요 흐름과 분야별 운세를 정리해 드립니다.</p><div className="aside-note"><span>一</span><p>좋은 흐름은 살피고<br/>조심할 부분은 미리 돌아보세요.</p></div></div>
      <FortuneForm/>
    </div></section>
    <section className="wrap content-section">
      <SectionHeading eyebrow="2027 FORTUNE GUIDE" title="한 해의 흐름을 분야별로" description="궁금한 주제를 골라 2027년 운세 콘텐츠를 살펴보세요."/>
      <div className="guide-grid">
        <Link to="/monthly" className="guide-card"><span className="guide-number">01</span><CalendarDays/><h3>월별 운세</h3><p>1월부터 12월까지, 달마다 살펴보는 한 해의 흐름</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <Link to="/zodiac" className="guide-card"><span className="guide-number">02</span><ScrollText/><h3>띠별 운세</h3><p>열두 띠가 전하는 2027년의 주요 키워드</p><span className="guide-arrow"><ArrowRight size={17}/></span></Link>
        <a href="#fortune-form" className="guide-card"><span className="guide-number">03</span><BookOpen/><h3>나의 종합운세</h3><p>재물운, 직장운, 애정운, 건강운을 한 번에</p><span className="guide-arrow"><ArrowRight size={17}/></span></a>
      </div>
    </section>
    <section className="quote-band"><div className="wrap quote-inner"><span className="quote-mark">“</span><p>운은 정해진 답이라기보다<br/><strong>오늘을 돌아보고 내일을 준비하는 하나의 관점</strong>입니다.</p><span className="quote-source">運勢馬堂 · 2027</span></div></section>
  </main>;
}

function ScoreBar({ label, score }) {
  return <div className="score-row"><div className="score-label"><span>{label}</span><strong>{score}<small>점</small></strong></div><div className="score-track"><span style={{width:`${score}%`}}/></div></div>;
}

function useActualLocation() {
  // React Router hook imported through the module-level helper.
  return useLocationHook();
}

function Zodiac() {
  return <main className="wrap subpage"><SectionHeading eyebrow="TWELVE ZODIAC SIGNS" title="2027년 띠별 운세" description="열두 띠의 상징과 함께 새해의 주요 흐름을 살펴보세요."/><div className="zodiac-grid">{zodiacAnimals.map((a,i)=><article className="zodiac-card" key={a.name}><span className="zodiac-index">{String(i+1).padStart(2,"0")}</span><span className="zodiac-seal">{a.name.slice(0,1)}</span><h2>{a.name}</h2><strong>{a.keyword}</strong><p>{a.summary}</p><div className="zodiac-detail"><span>재물</span><p>{a.money}</p><span>일과 직장</span><p>{a.work}</p><span>애정</span><p>{a.love}</p></div></article>)}</div></main>;
}

function Monthly() {
  const [selected, setSelected] = useState(0);
  const notes = ["새해 계획을 구체적으로 정리하고 생활의 우선순위를 세워보세요.","주변과의 소통이 중요한 달입니다. 작은 약속을 소홀히 하지 마세요.","새로운 시도를 하기에 앞서 필요한 준비와 조건을 점검하세요.","일의 속도를 조절하고 기본기를 다지는 데 집중해 보세요.","사람들과 경험을 나누며 새로운 관점을 얻을 수 있습니다.","상반기를 돌아보고 남은 기간의 목표를 조정하기 좋습니다.","휴식과 재충전의 시간을 확보하고 무리한 일정을 줄여보세요.","미뤄둔 일을 정리하고 실질적인 결과를 만드는 데 힘써보세요.","배움과 자기계발에 관심을 기울이면 도움이 됩니다.","주변의 변화를 살피고 계획을 유연하게 조정해 보세요.","올해 쌓아온 경험을 정리하고 부족한 부분을 보완하세요.","한 해의 성과를 돌아보고 다음 해를 위한 기반을 마련하세요."];
  return <main className="wrap subpage monthly-page"><SectionHeading eyebrow="MONTHLY FORTUNE" title="2027년 월별 운세" description="달마다 달라지는 생활의 리듬을 살펴보고 계획에 참고해 보세요."/><div className="month-tabs">{monthNames.map((m,i)=><button key={m} className={selected===i?"month-tab active":"month-tab"} onClick={()=>setSelected(i)}>{m}</button>)}</div><section className="month-feature"><div className="month-number">{String(selected+1).padStart(2,"0")}<small>MONTH</small></div><div><span className="eyebrow">2027 · {monthNames[selected]}</span><h2>{monthNames[selected]}의 흐름</h2><p>{notes[selected]}</p><p className="month-tip"><strong>이달의 살펴볼 점</strong><br/>일정과 지출을 미리 점검하고, 중요한 선택은 충분히 비교한 뒤 결정하세요.</p></div></section><div className="month-list">{monthNames.map((m,i)=><button key={m} onClick={()=>setSelected(i)} className={selected===i?"month-list-item active":"month-list-item"}><span>{m}</span><span>{notes[i]}</span><ArrowRight size={16}/></button>)}</div></main>;
}


function ResultPage() {
  const location = useActualLocation();
  const navigate = useNavigate();
  const birth = location.state;

  const fortune = useMemo(() => {
    if (!birth) return null;
    return createFortune(birth);
  }, [birth]);

  if (!fortune) {
    return <main className="wrap empty-state">
      <h1>운세 정보가 없습니다.</h1>
      <p>먼저 생년월일을 입력해 주세요.</p>
      <button className="primary-button" onClick={() => navigate("/#fortune-form")}>신년운세 입력하기 <ArrowRight size={16}/></button>
    </main>;
  }

  const birthText = `${birth.year}년 ${birth.month}월 ${birth.day}일`;
  const calendarText = birth.calendar === "lunar" ? "음력" : "양력";
  const hourText = birth.hour === "unknown" ? "태어난 시간 미입력" : "태어난 시간 입력";

  return <main className="wrap subpage result-page">
    <SectionHeading eyebrow="YOUR 2027 FORTUNE" title="2027년 나의 운세" description="입력한 생년월일을 바탕으로 정리한 한 해의 참고 운세입니다."/>
    <section className="month-feature result-summary">
      <div className="month-number">{fortune.total}<small>총운 점수</small></div>
      <div>
        <span className="eyebrow">丁未年 · 정미년 · {fortune.animal.name}</span>
        <h2>{fortune.headline}</h2>
        <p>{fortune.summary}</p>
        <p className="month-tip"><strong>입력 정보</strong><br/>{birthText} · {calendarText} · {hourText}</p>
      </div>
    </section>
    <section className="content-section">
      <SectionHeading eyebrow="FOUR FORTUNE CATEGORIES" title="분야별 운세" description="각 점수는 참고용 콘텐츠이며 실제 미래를 예측하거나 보장하지 않습니다."/>
      <div className="fortune-scores">
        <ScoreBar label="재물운" score={fortune.scores.money}/>
        <ScoreBar label="직장·사업운" score={fortune.scores.work}/>
        <ScoreBar label="애정운" score={fortune.scores.love}/>
        <ScoreBar label="건강운" score={fortune.scores.health}/>
      </div>
    </section>
    <section className="month-feature">
      <div><span className="eyebrow">2027 ADVICE</span><h2>올해의 조언</h2><p>{fortune.advice}</p></div>
    </section>
    <section className="content-section">
      <SectionHeading eyebrow="MONTH BY MONTH" title="월별 흐름"/>
      <div className="month-list">
        {fortune.months.map(item => <div className="month-list-item" key={item.month}>
          <strong>{item.month}월</strong><span>{item.note}</span><b>{item.score}점</b>
        </div>)}
      </div>
    </section>
    <div className="result-actions">
      <button className="primary-button" onClick={() => navigate("/#fortune-form")}>다시 운세 보기 <ArrowRight size={16}/></button>
      <Link to="/zodiac" className="text-link">띠별 운세도 살펴보기 <ArrowRight size={16}/></Link>
    </div>
  </main>;
}

export default function App() {
  return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/result" element={<ResultPage/>}/><Route path="/zodiac" element={<Zodiac/>}/><Route path="/monthly" element={<Monthly/>}/><Route path="*" element={<main className="wrap empty-state"><h1>페이지를 찾을 수 없습니다.</h1><Link to="/" className="text-link">첫 화면으로 돌아가기 <ArrowRight size={16}/></Link></main>}/></Routes><Footer/></>;
}
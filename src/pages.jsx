import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { zodiacAnimals, shareInfo, slugToIndex, createFortune } from "./data/fortune.js";
import { kstDate, WEEKDAYS, dailyFortune, matchFortune, monthCalendar } from "./data/daily.js";
import { buildCustomShare } from "./share.js";
import { SectionHeading, AdSlot, ShareButtons, ReadAloud, AnimalPicker, MoreLinks, useTitle } from "./ui.jsx";

const fromSlug = (v, fallback = null) => (v && v in slugToIndex ? slugToIndex[v] : fallback);
function rememberAnimal(i) { try { localStorage.setItem("unse-animal", String(i)); } catch { /* 저장 불가 */ } }
function recallAnimal() { try { const v = localStorage.getItem("unse-animal"); return v === null ? null : Number(v); } catch { return null; } }
const scoreClass = (s) => (s >= 82 ? "score-chip high" : s >= 70 ? "score-chip mid" : "score-chip low");

/* ================================================================== */
/* 오늘의 운세                                                          */
/* ================================================================== */
const DAY_TABS = [{ off: -1, label: "어제" }, { off: 0, label: "오늘" }, { off: 1, label: "내일" }];

export function TodayPage() {
  useTitle("오늘의 운세 · 띠별 일진");
  const [params, setParams] = useSearchParams();
  const [animal, setAnimal] = useState(() => fromSlug(params.get("z"), recallAnimal()));
  const [off, setOff] = useState(0);
  const date = kstDate(off);
  const f = animal === null ? null : dailyFortune(animal, date.y, date.m, date.d);
  const choose = (i) => { setAnimal(i); rememberAnimal(i); setParams({ z: shareInfo[i].slug }, { replace: true }); };
  const dateLabel = `${date.m}월 ${date.d}일 (${WEEKDAYS[date.w]})`;

  return <main className="wrap subpage today-page">
    <SectionHeading eyebrow="TODAY'S FORTUNE" title="오늘의 띠별 운세" description="매일 바뀌는 일진(日辰)과 내 띠의 관계로 하루의 흐름을 살펴봅니다. 띠를 한 번 고르면 다음에도 기억해 둡니다."/>
    <AnimalPicker value={animal} onChange={choose} label="내 띠 고르기"/>

    {!f && <p className="pick-hint">👆 위에서 내 띠를 눌러 주세요.</p>}

    {f && <>
      <div className="day-tabs" role="tablist">{DAY_TABS.map(t => <button key={t.off} role="tab" aria-selected={off === t.off} className={off === t.off ? "day-tab active" : "day-tab"} onClick={() => setOff(t.off)}>{t.label}</button>)}</div>
      <article className="today-card">
        <header className="today-head">
          <span className="today-emoji" aria-hidden="true">{shareInfo[animal].emoji}</span>
          <div>
            <p className="today-date">{dateLabel} · 음력 {f.info.lunar.month}월 {f.info.lunar.day}일 · {f.info.dayGapja}</p>
            <h2>{f.animal.name} {DAY_TABS.find(t => t.off === off).label}의 운세</h2>
          </div>
          <div className={scoreClass(f.score)}><strong>{f.score}</strong><small>점</small></div>
        </header>
        <p className="today-overall">{f.overall}</p>
        <p className="today-rel"><b>{f.rel.label}</b> {f.relText}</p>
        <div className="today-grid">
          <div><span>💰 재물</span><p>{f.money}</p></div>
          <div><span>🩺 건강</span><p>{f.health}</p></div>
          <div><span>🤝 관계</span><p>{f.people}</p></div>
          <div><span>⚠️ 조심</span><p>{f.caution}</p></div>
        </div>
        <dl className="today-lucky">
          <div><dt>행운의 시간</dt><dd>{f.lucky.time}</dd></div>
          <div><dt>행운의 색</dt><dd>{f.lucky.color}</dd></div>
          <div><dt>행운의 숫자</dt><dd>{f.lucky.number}</dd></div>
          <div><dt>좋은 방향</dt><dd>{f.lucky.direction}</dd></div>
        </dl>
        <p className="today-advice">✍️ 오늘의 한마디 — {f.advice}</p>
        <div className="card-actions">
          <ReadAloud text={`${f.animal.name} ${dateLabel} 운세. ${f.score}점. ${f.overall} ${f.relText} 재물운. ${f.money} 건강운. ${f.health} 관계운. ${f.people} 조심할 것은 ${f.caution}. 행운의 시간은 ${f.lucky.time}, 행운의 색은 ${f.lucky.color}입니다. ${f.advice}`}/>
        </div>
      </article>

      <AdSlot type="inarticle"/>

      <section className="inline-share">
        <h3>오늘 운세, 가족 단톡방에 보내 보세요</h3>
        <ShareButtons data={buildCustomShare({ index: animal, title: `${shareInfo[animal].emoji} ${f.animal.name} ${dateLabel} 운세 ${f.score}점`, text: `${f.overall} 행운의 시간: ${f.lucky.time}`, path: `/today?z=${shareInfo[animal].slug}`, button: "오늘의 운세 보기" })}/>
      </section>

      <section className="all-today">
        <h3>{DAY_TABS.find(t => t.off === off).label} 열두 띠 운세 한눈에</h3>
        <div className="all-today-grid">{zodiacAnimals.map((a, i) => { const x = dailyFortune(i, date.y, date.m, date.d); return <button type="button" key={a.name} className={i === animal ? "mini-today active" : "mini-today"} onClick={() => { choose(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <span className="mini-emoji">{shareInfo[i].emoji}</span><b>{a.name}</b><span className={scoreClass(x.score)}>{x.score}</span><small>{x.overall.split(".")[0]}.</small>
        </button>; })}</div>
      </section>
    </>}

    <MoreLinks exclude={["/today"]}/>
  </main>;
}

/* ================================================================== */
/* 띠 궁합                                                              */
/* ================================================================== */
export function MatchPage() {
  useTitle("띠 궁합 · 부부·가족·사업 궁합");
  const [params, setParams] = useSearchParams();
  const [a, setA] = useState(() => fromSlug(params.get("a"), recallAnimal()));
  const [b, setB] = useState(() => fromSlug(params.get("b")));
  const sync = (na, nb) => { const p = {}; if (na !== null) p.a = shareInfo[na].slug; if (nb !== null) p.b = shareInfo[nb].slug; setParams(p, { replace: true }); };
  const pickA = (i) => { setA(i); sync(i, b); };
  const pickB = (i) => { setB(i); sync(a, i); };
  const m = a !== null && b !== null ? matchFortune(a, b) : null;
  const best = a === null ? [] : zodiacAnimals.map((_, i) => ({ i, s: matchFortune(a, i).score })).filter(x => x.i !== a).sort((x, y) => y.s - x.s).slice(0, 3);

  return <main className="wrap subpage match-page">
    <SectionHeading eyebrow="ZODIAC MATCH" title="띠 궁합 보기" description="두 사람의 띠를 고르면 전통 띠 궁합(육합·삼합·충·원진)으로 부부·가족·사업 궁합을 풀어 드립니다."/>
    <div className="match-pickers">
      <div><h3>첫 번째 사람 {a !== null && <em>{shareInfo[a].emoji} {zodiacAnimals[a].name}</em>}</h3><AnimalPicker value={a} onChange={pickA} label="첫 번째 사람 띠"/></div>
      <div><h3>두 번째 사람 {b !== null && <em>{shareInfo[b].emoji} {zodiacAnimals[b].name}</em>}</h3><AnimalPicker value={b} onChange={pickB} label="두 번째 사람 띠"/></div>
    </div>

    {!m && <p className="pick-hint">👆 두 사람의 띠를 모두 눌러 주세요.</p>}

    {m && <>
      <article className="match-card">
        <div className="match-pair"><span>{shareInfo[a].emoji}</span><b>♥</b><span>{shareInfo[b].emoji}</span></div>
        <p className="match-names">{zodiacAnimals[a].name} × {zodiacAnimals[b].name} · {m.rel.label}</p>
        <div className={scoreClass(m.score) + " big"}><strong>{m.score}</strong><small>점</small></div>
        <h2>{m.title}</h2>
        <p>{m.intro} {m.summary}</p>
        <div className="match-grid">
          <div><span>💑 부부·연인</span><p>{m.couple}</p></div>
          <div><span>👪 부모·자녀</span><p>{m.family}</p></div>
          <div><span>🤝 사업·동료</span><p>{m.work}</p></div>
        </div>
        <p className="today-advice">💡 잘 지내는 비결 — {m.tip}</p>
        <div className="card-actions"><ReadAloud text={`${zodiacAnimals[a].name}와 ${zodiacAnimals[b].name}의 궁합은 ${m.score}점, ${m.title}. ${m.summary} 부부와 연인은 ${m.couple} 부모와 자녀는 ${m.family} 사업과 동료는 ${m.work} ${m.tip}`}/></div>
      </article>

      <AdSlot type="inarticle"/>

      <section className="inline-share">
        <h3>이 궁합, 상대에게도 보내 보세요</h3>
        <ShareButtons data={buildCustomShare({ index: b, title: `${shareInfo[a].emoji}${zodiacAnimals[a].name} ♥ ${shareInfo[b].emoji}${zodiacAnimals[b].name} 궁합 ${m.score}점!`, text: `${m.title} — 우리 궁합도 확인해 보세요.`, path: `/match?a=${shareInfo[a].slug}&b=${shareInfo[b].slug}`, button: "궁합 보러 가기" })}/>
      </section>
    </>}

    {a !== null && <section className="all-today">
      <h3>{zodiacAnimals[a].name}와 궁합이 좋은 띠</h3>
      <div className="best-match">{best.map(x => <button type="button" key={x.i} className="mini-today" onClick={() => { pickB(x.i); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
        <span className="mini-emoji">{shareInfo[x.i].emoji}</span><b>{zodiacAnimals[x.i].name}</b><span className={scoreClass(x.s)}>{x.s}</span><small>{matchFortune(a, x.i).title}</small>
      </button>)}</div>
    </section>}

    <MoreLinks exclude={["/match"]}/>
  </main>;
}

/* ================================================================== */
/* 가족 운세                                                            */
/* ================================================================== */
const ROLES = ["본인", "배우자", "아버지", "어머니", "아들", "딸", "며느리", "사위", "손주", "형제자매", "기타"];
const newMember = (role = "본인", year = "") => ({ id: Math.random().toString(36).slice(2), role, year, month: "1", day: "1", calendar: "solar" });

export function FamilyPage() {
  useTitle("가족 운세 · 온 가족 2027년 운세");
  const navigate = useNavigate();
  const [members, setMembers] = useState([newMember("본인", "1965"), newMember("배우자", "1967")]);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const update = (id, k, v) => setMembers(ms => ms.map(m => (m.id === id ? { ...m, [k]: v } : m)));
  const add = () => setMembers(ms => (ms.length >= 8 ? ms : [...ms, newMember(ROLES[Math.min(ms.length, ROLES.length - 1)])]));
  const remove = (id) => setMembers(ms => (ms.length <= 1 ? ms : ms.filter(m => m.id !== id)));

  const results = useMemo(() => {
    if (!shown) return null;
    return members.map(m => {
      const input = { year: Number(m.year), month: Number(m.month), day: Number(m.day), hour: "unknown", calendar: m.calendar, gender: "none" };
      return { m, input, f: createFortune(input) };
    });
  }, [shown, members]);

  function submit(e) {
    e.preventDefault();
    const bad = members.find(m => { const y = Number(m.year), mo = Number(m.month), d = Number(m.day); const dt = new Date(y, mo - 1, d); return !y || y < 1900 || y > 2027 || dt.getMonth() !== mo - 1 || dt.getDate() !== d; });
    if (bad) { setError(`${bad.role}의 생년월일을 다시 확인해 주세요. (출생연도 1900~2027)`); setShown(false); return; }
    setError(""); setShown(true);
    setTimeout(() => document.getElementById("family-result")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  let summary = null;
  if (results) {
    const avg = Math.round(results.reduce((s, r) => s + r.f.total, 0) / results.length);
    const monthSum = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, sum: results.reduce((s, r) => s + r.f.months[i].score, 0) }));
    const sorted = [...monthSum].sort((x, y) => y.sum - x.sum);
    const pairs = [];
    for (let i = 0; i < results.length; i++) for (let j = i + 1; j < results.length; j++) {
      const ai = results[i].f.animalIndex, bi = results[j].f.animalIndex;
      pairs.push({ a: results[i], b: results[j], ai, bi, mf: matchFortune(ai, bi) });
    }
    summary = { avg, good: sorted.slice(0, 2).map(x => x.month).sort((x, y) => x - y), bad: sorted.slice(-2).map(x => x.month).sort((x, y) => x - y), pairs };
  }

  return <main className="wrap subpage family-page">
    <SectionHeading eyebrow="FAMILY FORTUNE" title="우리 가족 2027년 운세" description="가족의 생년월일을 넣으면 한 사람씩 운세와 함께, 온 가족이 함께 좋은 달·조심할 달과 가족 간 띠 궁합을 정리해 드립니다."/>
    <form className="family-form" onSubmit={submit}>
      {members.map((m, idx) => <div className="family-row" key={m.id}>
        <span className="family-no">{idx + 1}</span>
        <label><span>관계</span><select value={m.role} onChange={e => update(m.id, "role", e.target.value)}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></label>
        <label><span>태어난 해</span><input type="number" inputMode="numeric" min="1900" max="2027" placeholder="예: 1965" value={m.year} onChange={e => update(m.id, "year", e.target.value)} required/></label>
        <label><span>월</span><select value={m.month} onChange={e => update(m.id, "month", e.target.value)}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}월</option>)}</select></label>
        <label><span>일</span><select value={m.day} onChange={e => update(m.id, "day", e.target.value)}>{Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}일</option>)}</select></label>
        <label><span>양/음력</span><select value={m.calendar} onChange={e => update(m.id, "calendar", e.target.value)}><option value="solar">양력</option><option value="lunar">음력</option></select></label>
        <button type="button" className="family-remove" onClick={() => remove(m.id)} aria-label={`${m.role} 삭제`} disabled={members.length <= 1}>✕</button>
      </div>)}
      <div className="family-actions">
        <button type="button" className="share-sub" onClick={add} disabled={members.length >= 8}>➕ 가족 추가하기</button>
        <button type="submit" className="primary-button big-button">가족 운세 보기 <ArrowRight size={18}/></button>
      </div>
      {error && <p className="form-error big" role="alert">{error}</p>}
      <p className="privacy-note">입력한 정보는 이 화면에서만 계산되며 서버로 전송하거나 저장하지 않습니다.</p>
    </form>

    {results && summary && <section id="family-result" className="family-result">
      <div className="family-summary">
        <div><span>가족 평균 운세</span><strong>{summary.avg}점</strong></div>
        <div><span>함께 힘이 나는 달</span><strong>{summary.good.map(x => `${x}월`).join(" · ")}</strong></div>
        <div><span>함께 조심할 달</span><strong>{summary.bad.map(x => `${x}월`).join(" · ")}</strong></div>
      </div>

      <div className="family-cards">{results.map(({ m, input, f }) => <article className="family-card" key={m.id}>
        <div className="family-card-head"><span className="mini-emoji">{shareInfo[f.animalIndex].emoji}</span><div><b>{m.role}</b><small>{m.year}년생 {f.animal.name}</small></div><span className={scoreClass(f.total)}>{f.total}</span></div>
        <h3>{f.headline}</h3>
        <p>{f.animal.firstHalf}</p>
        <p className="family-months">👍 {f.bestMonths.map(x => `${x}월`).join(", ")} &nbsp; ⚠️ {f.carefulMonths.map(x => `${x}월`).join(", ")}</p>
        <button type="button" className="text-button" onClick={() => navigate("/result", { state: input })}>{m.role} 자세한 운세 보기 →</button>
      </article>)}</div>

      <AdSlot type="inarticle"/>

      {summary.pairs.length > 0 && <div className="family-pairs">
        <h3>가족 간 띠 궁합</h3>
        <ul>{summary.pairs.map((p, i) => <li key={i}>
          <span>{shareInfo[p.ai].emoji} {p.a.m.role} × {shareInfo[p.bi].emoji} {p.b.m.role}</span>
          <span className={scoreClass(p.mf.score)}>{p.mf.score}</span>
          <small>{p.mf.title}</small>
          <Link to={`/match?a=${shareInfo[p.ai].slug}&b=${shareInfo[p.bi].slug}`}>풀이 보기 →</Link>
        </li>)}</ul>
      </div>}

      <section className="inline-share">
        <h3>가족 단톡방에 우리 가족 운세 알리기</h3>
        <ShareButtons data={buildCustomShare({ title: `우리 가족 2027년 운세 평균 ${summary.avg}점 👨‍👩‍👧`, text: `함께 힘이 나는 달은 ${summary.good.map(x => `${x}월`).join("·")}! 생년월일만 넣으면 우리 가족 운세도 볼 수 있어요.`, path: "/family", button: "가족 운세 보기" })}/>
      </section>
    </section>}

    <MoreLinks exclude={["/family"]}/>
  </main>;
}

/* ================================================================== */
/* 손 없는 날 달력                                                       */
/* ================================================================== */
export function CalendarPage() {
  useTitle("2027 손 없는 날 달력 · 이사 좋은 날");
  const today = kstDate(0);
  const [month, setMonth] = useState(today.y === 2027 ? today.m : 1);
  const [sel, setSel] = useState(null);
  const cal = useMemo(() => monthCalendar(2027, month), [month]);
  const sonDays = cal.days.filter(x => x.sonEmpty);
  const selDay = sel ? cal.days.find(x => x.d === sel) : null;
  const changeMonth = (m) => { setMonth(m); setSel(null); };

  return <main className="wrap subpage calendar-page">
    <SectionHeading eyebrow="2027 GOOD DAYS" title="2027년 손 없는 날 달력" description="손 없는 날은 음력 날짜 끝자리가 9·0인 날(9·10·19·20·29·30일)로, 예로부터 이사·개업·혼례 날로 많이 골라 왔습니다. 날짜를 누르면 음력과 일진을 볼 수 있어요."/>
    <div className="month-tabs cal-tabs">{Array.from({ length: 12 }, (_, i) => <button key={i} className={month === i + 1 ? "month-tab active" : "month-tab"} onClick={() => changeMonth(i + 1)}>{i + 1}월</button>)}</div>

    <div className="cal-head"><button type="button" onClick={() => changeMonth(Math.max(1, month - 1))} disabled={month === 1} aria-label="이전 달">◀</button><h2>2027년 {month}월</h2><button type="button" onClick={() => changeMonth(Math.min(12, month + 1))} disabled={month === 12} aria-label="다음 달">▶</button></div>
    <div className="cal-legend"><span><i className="lg-son"/>손 없는 날</span><span><i className="lg-hol"/>공휴일</span><span><i className="lg-today"/>오늘</span></div>

    <div className="cal-grid" role="grid">
      {WEEKDAYS.map((w, i) => <div key={w} className={`cal-wd ${i === 0 ? "sun" : i === 6 ? "sat" : ""}`}>{w}</div>)}
      {Array.from({ length: cal.firstWeekday }, (_, i) => <div key={`e${i}`} className="cal-cell empty"/>)}
      {cal.days.map(x => {
        const isToday = today.y === 2027 && today.m === month && today.d === x.d;
        const cls = ["cal-cell", x.sonEmpty && "son", x.holiday && "hol", (x.w === 0 || x.holiday) && "sun", x.w === 6 && "sat", isToday && "today", sel === x.d && "selected"].filter(Boolean).join(" ");
        return <button type="button" key={x.d} className={cls} onClick={() => setSel(x.d)} aria-label={`${month}월 ${x.d}일${x.sonEmpty ? " 손 없는 날" : ""}${x.holiday ? " " + x.holiday : ""}`}>
          <b>{x.d}</b>
          <small>{x.lunar.month}.{x.lunar.day}</small>
          {x.sonEmpty && <em>손없음</em>}
          {(x.holiday || (x.folk && x.folk !== "설날" && x.folk !== "추석")) && <span className="cal-note">{x.holiday || x.folk}</span>}
        </button>;
      })}
    </div>

    {selDay && <div className="cal-detail">
      <h3>2027년 {month}월 {selDay.d}일 ({WEEKDAYS[selDay.w]})</h3>
      <p>음력 {selDay.lunar.intercalation ? "윤" : ""}{selDay.lunar.month}월 {selDay.lunar.day}일 · 일진 {selDay.dayGapja}</p>
      <p className={selDay.sonEmpty ? "son-yes" : "son-no"}>{selDay.sonEmpty ? "✅ 손 없는 날입니다. 이사·개업 날로 많이 고르는 날이에요." : `손이 ${selDay.sonDir}에 있는 날로 전해집니다. 이 방향으로의 이사는 피하는 풍습이 있어요.`}</p>
      {(selDay.holiday || selDay.folk) && <p>📌 {[selDay.holiday, selDay.folk].filter((v, i, a) => v && a.indexOf(v) === i).join(" · ")}</p>}
    </div>}

    <section className="son-list">
      <h3>{month}월 손 없는 날 {sonDays.length}일</h3>
      <ul>{sonDays.map(x => <li key={x.d} className={x.w === 0 || x.w === 6 || x.holiday ? "weekend" : ""}><b>{month}월 {x.d}일 ({WEEKDAYS[x.w]})</b><span>음력 {x.lunar.month}월 {x.lunar.day}일</span>{(x.w === 0 || x.w === 6 || x.holiday) && <em>주말·휴일</em>}</li>)}</ul>
      <p className="cal-tip">💡 주말·휴일과 겹치는 손 없는 날은 이사 예약이 빨리 마감되고 비용이 오르기 쉬우니 미리 견적을 받아 두세요.</p>
    </section>

    <AdSlot type="display"/>

    <section className="inline-share">
      <h3>이사·개업 준비하는 분께 보내 주세요</h3>
      <ShareButtons data={buildCustomShare({ title: `📅 2027년 ${month}월 손 없는 날: ${sonDays.map(x => x.d + "일").join(", ")}`, text: "2027년 1~12월 손 없는 날과 음력·일진을 달력으로 한눈에 확인하세요.", path: "/calendar", button: "손 없는 날 달력 보기" })}/>
    </section>

    <p className="cal-source">음력·일진은 한국천문연구원 자료 기반 변환값이며, 공휴일은 우주항공청 「2027년 월력요항」 기준입니다. 손 없는 날은 민간 풍습에 따른 참고 정보입니다.</p>
    <MoreLinks exclude={["/calendar"]}/>
  </main>;
}

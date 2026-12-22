import { useEffect, useRef, useState } from 'react'

export function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.rv,.calendar,.globe')
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.18 })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}
export const Flare = () => <div className="flare" data-flare aria-hidden="true" />

const STATES = [
  { t: 'On a call', s: 'Certified rep · live now', timer: true },
  { t: 'Meeting booked', s: 'Qualified against your criteria' },
  { t: 'Confirmed', s: 'Checked by an 8x operator' },
  { t: 'On your calendar', s: 'Showed up and qualified' },
]
function StatusCard() {
  const [i, setI] = useState(0); const [sec, setSec] = useState(0)
  useEffect(() => { const id = setInterval(() => { setI(v => (v + 1) % 4); setSec(0) }, 3200); return () => clearInterval(id) }, [])
  useEffect(() => { const id = setInterval(() => setSec(v => v + 1), 1000); return () => clearInterval(id) }, [])
  const st = STATES[i]
  return <div className="statuscard"><div className="st" key={i}>
    <div className="row"><span className="avatar">8x</span>{st.t}{st.timer && <span className="timer">0:{String(sec).padStart(2, '0')}</span>}</div>
    <div className="sub">{st.s}</div>
    {st.timer && <div className="wave">{[14, 22, 10, 26, 16, 24, 12, 20, 15, 23, 11, 18].map((h, k) => <i key={k} style={{ height: h, animationDelay: k * 0.08 + 's' }} />)}</div>}
    <a href="#how-it-works">See how it works ↓</a>
  </div></div>
}
const Walker = () => (
  <div className="walker" aria-hidden="true"><div className="walkcrop">
    <img src="/generated/walker.webp" alt="" />
  </div></div>
)

const GATES = [
  ['Leads', "Your list or ours. Send emails and we find each lead's verified phone number. Your uploads go straight to your reps, with duplicates and do-not-contact numbers removed."],
  ['Dials', "Certified reps dial from the browser, Mon to Fri, 9 to 6, in the prospect's time zone."],
  ['Connects', 'Every real conversation is scored on seven skills and claim-checked against your fact base.'],
  ['Booked', 'Only when the meeting meets the criteria from your ideal-customer profile.'],
  ['Your calendar', 'What clears the first four gates lands on your calendar as a meeting booked by 8x.'],
  ['Showed up and qualified', 'An 8x operator confirms the meeting happened and qualified, and it lands on your dashboard.'],
]
function Factory() {
  const ref = useRef(null)
  useEffect(() => {
    const on = () => {
      const tip = scrollY + innerHeight * 0.55
      ref.current?.querySelectorAll('.gate').forEach(g => {
        const y = g.getBoundingClientRect().top + scrollY + 40
        g.classList.toggle('lit', tip >= y)
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  const meets = { 1: ['10:30', 'Intro call'], 2: ['14:00', 'Qualified'], 4: ['09:15', 'Discovery'], 5: ['16:45', 'Booked by 8x'] }
  return <section className="factory" id="how-it-works" ref={ref}><div className="wrap">
    <div className="grid">
      <div className="lead rv"><div className="kicker">How it works</div>
        <h2 style={{ marginTop: 16 }}>The meeting factory. <span className="cy">Five gates, a check or a person behind each one.</span></h2>
        <p>What comes out is a meeting that showed up and qualified.</p></div>
      <div className="gates">{GATES.map(([t, p], i) => (
        <div className="gate glass rv" key={t}><span className="node" /><span className="num">0{i + 1}</span>
          <div><h3>{t}</h3><p>{p}</p></div></div>))}
      </div>
    </div>
    <div style={{ position: 'relative' }}><Flare />
      <div className="calendar glass">
        <div className="chead"><b>Your calendar</b><span className="chip ok">Meetings booked by 8x</span></div>
        <div className="calgrid">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
          <div className="calday" key={d}>{d}{meets[i] && <div className="meet" style={{ transitionDelay: (i * 0.12) + 's' }}>{meets[i][0]}<small>{meets[i][1]}</small></div>}</div>))}
        </div>
      </div>
    </div>
  </div></section>
}

const CAMP = [
  { tab: 'Your script, live in the call', k: 'Your script scrolls with the call', h: <>Opener, discovery, your pitch and your <span className="cy">objection handling</span>, on screen while the rep talks.</>, rows: [['Opener', 'On screen'], ['Discovery', 'On screen'], ['Objection handling', 'Guide']] },
  { tab: 'Emails in the prospect’s language', k: 'Localised follow-up', h: <>Follow-up emails in the <span className="cy">prospect’s language</span>, after the call.</>, rows: [['English', 'Sent'], ['Português', 'Sent'], ['Español', 'Sent']] },
  { tab: 'One source of truth', k: 'Your fact base', h: <>One <span className="cy">source of truth</span> for what reps may and may not claim about you.</>, rows: [['What reps may claim', 'Approved'], ['What reps may not claim', 'Blocked'], ['Claim checks', 'Every call']] },
  { tab: 'Your list, or ours', k: 'Managed lead pool', h: <>Your list or ours, <span className="cy">one managed pool</span>, duplicates removed.</>, rows: [['Your uploads', 'Straight to reps'], ['Verified phone numbers', 'Found for you'], ['Do-not-contact', 'Removed']] },
  { tab: 'Every rep watched by a person', k: 'The floor', h: <>Every rep <span className="cy">watched by a person</span>, every real conversation checked.</>, rows: [['Seven skills scored', 'Every call'], ['Conduct flags', 'Human queue'], ['Operator confirms', 'Each meeting']] },
]
function Campaign() {
  const [i, setI] = useState(0); const [cycle, setCycle] = useState(0)
  useEffect(() => { const id = setInterval(() => setI(v => (v + 1) % 5), 5500); return () => clearInterval(id) }, [cycle])
  const pick = k => { setI(k); setCycle(c => c + 1) }
  const c = CAMP[i]
  return <section className="campaign"><div className="wrap">
    <div className="rv"><h2>What runs under <span className="cy">your campaign.</span></h2>
      <p className="sub">The script, the leads, the checks and the floor, run for you.</p></div>
    <div className="campgrid">
      <div className="tabs" role="tablist">{CAMP.map((t, k) => (
        <button key={t.tab} role="tab" aria-selected={i === k} className={'tab' + (i === k ? ' on' : '')} onClick={() => pick(k)}>
          <span className="n">0{k + 1}</span>{t.tab}{i === k && <span className="prog" key={cycle} />}</button>))}
      </div>
      <div className="panel glass"><Flare />
        <div className="swap" key={i}><div className="kicker">{c.k}</div><h3>{c.h}</h3>
          <div className="uirows">{c.rows.map(([a, b]) => <div className="uirow" key={a}><span className="dot" />{a}<span className="tag">{b}</span></div>)}</div>
        </div>
      </div>
    </div>
  </div></section>
}

const CHECKS = [
  { pill: 'Seven skills, one score', h: 'Seven skills, one score.', p: 'An AI evaluator scores every real conversation.' },
  { pill: 'What they said, checked', h: 'What they said about you, checked.', p: 'Every claim is compared with your truth base. Mismatches go to a person.' },
  { pill: 'Showed up, qualified, confirmed', h: 'Showed up. Qualified. Confirmed.', p: 'An 8x operator confirms each meeting. Recordings and scores stay internal; the meeting reaches you.' },
]
const SKILLS = [['Opening', 4], ['Questions', 4], ['Objections', 3], ['Price', 4], ['Proof', 2], ['Booking', 5], ['Listening', 4]]
function Checked() {
  const [i, setI] = useState(0)
  return <section className="checked"><div className="wrap">
    <h2 className="rv">Every real conversation <span className="cy">is checked.</span></h2>
    <div className="portraitwrap"><Flare />
      <img src="/generated/portrait.webp" alt="A rep in a headset, in the middle of a call, lit by one shaft of light in the dark" loading="lazy" />
      <div className="checkcard glass" key={i}><h3>{CHECKS[i].h}</h3><p>{CHECKS[i].p}</p>
        {i === 0 && <><div className="score" style={{ marginTop: 16 }}>76<small> / 100</small></div>
          <div className="bars">{SKILLS.map(([s, v]) => <div className="bar" key={s}><span>{s}</span><span className="track"><span className="fill" style={{ display: 'block', width: v * 20 + '%' }} /></span><span>{v}/5</span></div>)}</div></>}
        {i === 1 && <div style={{ marginTop: 12 }}>
          <div className="tickrow"><span className="tk">✓</span>Claim matches your truth base</div>
          <div className="tickrow"><span className="tk">✓</span>Pricing claim checked</div>
          <div className="tickrow flag"><span className="tk">⚑</span>Mismatch flagged to a person</div></div>}
        {i === 2 && <div style={{ marginTop: 12 }}>
          <div className="tickrow"><span className="tk">✓</span>Meeting happened</div>
          <div className="tickrow"><span className="tk">✓</span>Prospect qualified</div>
          <div className="tickrow"><span className="tk">✓</span>Confirmed by an 8x operator</div></div>}
      </div>
    </div>
    <div className="pills3">{CHECKS.map((c, k) => <button key={c.pill} className={i === k ? 'on' : ''} onClick={() => setI(k)}>{c.pill}</button>)}</div>
  </div></section>
}

const FUNNEL = [['Leads', 240], ['Dials', 1180], ['Connects', 210], ['Booked', 14], ['Showed up', 12], ['Qualified', 8]]
function Dashboard() {
  const [page, setPage] = useState(0); const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return
        const r = el.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.95)))
        const e = 1 - Math.pow(1 - p, 3)
        el.querySelectorAll('[data-count]').forEach(n => { n.textContent = Math.round(+n.dataset.count * e).toLocaleString('en-US') })
        el.querySelectorAll('[data-fill]').forEach(n => { n.style.width = (+n.dataset.fill * e) + '%' })
        const pan = el.querySelector('.dashpan'); if (pan) pan.style.transform = `translateX(${(0.5 - p) * 36}px)`
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  const nav = <div className="dashnav"><b>8x <i>SALES</i></b>{['Overview', 'Campaigns', 'Meetings', 'Leads', 'Reports'].map((n, k) => <span key={n} className={k === page ? 'on' : ''}>{n}</span>)}</div>
  return <section className="dashboard" ref={ref}><div className="wrap">
    <div className="rv"><h2>Your dashboard.</h2><p className="sub">Leads to qualified, and each meeting’s status.</p></div>
    <div className="dashbtns">{['Overview', 'Qualification', 'Meetings'].map((b, k) => <button key={b} className={page === k ? 'on' : ''} onClick={() => setPage(k)}>{b}</button>)}</div>
  </div>
    <div className="dashshell glass"><Flare /><div className="topglow" />
      <div className="dashpan" style={{ willChange: 'transform' }}>
        <div className="dashtrack" style={{ transform: `translateX(-${page * 100}%)` }}>
          <div className="dashpage">{nav}<div className="dashmain">
            <div className="counters">{FUNNEL.map(([l, v], k) => <div className={'counter' + (k >= 4 ? ' hot' : '')} key={l}><div className="v" data-count={v}>0</div><div className="l">{l}</div></div>)}</div>
            <div className="funnel">{FUNNEL.map(([l, v]) => <div className="frow" key={l}><span>{l}</span><span className="track"><span className="fill" data-fill={Math.max(4, Math.min(100, v / 11.8))} style={{ display: 'block', width: 0 }} /></span><span className="n" data-count={v}>0</span></div>)}</div>
          </div></div>
          <div className="dashpage">{nav}<div className="dashmain">
            <h3 style={{ color: '#fff', fontSize: 24, marginBottom: 8 }}>Leads to qualified.</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 30 }}>240 leads, 1,180 dials, 210 connects, 14 booked, 12 showed up and 8 qualified.</p>
            <div className="funnel">{[['Booked', 14, 100], ['Showed up', 12, 86], ['Qualified', 8, 57]].map(([l, v, w]) => <div className="frow" key={l}><span>{l}</span><span className="track"><span className="fill" data-fill={w} style={{ display: 'block', width: 0 }} /></span><span className="n" data-count={v}>0</span></div>)}</div>
            <p style={{ color: 'var(--muted)', marginTop: 34, fontSize: 15 }}>Every meeting confirmed by an 8x operator before it counts as qualified.</p>
          </div></div>
          <div className="dashpage">{nav}<div className="dashmain">
            <table className="meets"><thead><tr><th>Meeting</th><th>Status</th><th>Confirmed</th></tr></thead>
              <tbody>{[['Intro call', 'Booked', 'Operator'], ['Discovery', 'Showed up', 'Operator'], ['Qualified meeting', 'Qualified', 'Operator'], ['Follow-up', 'Booked', 'Operator']].map(([a, b, c]) => (
                <tr key={a}><td>{a}</td><td><span className={'chip' + (b === 'Qualified' ? ' ok' : '')}>{b}</span></td><td>{c}</td></tr>))}</tbody></table>
          </div></div>
        </div>
      </div>
    </div>
  </section>
}

const ORBIT = [
  ['Your brief', '▤', 'Yours', <>Your brief becomes <span className="cy">the playbook.</span></>],
  ['Playbook', '▦', 'Built for you', <>Script, criteria and fact base, <span className="cy">ready to approve.</span></>],
  ['Certified reps', '☎', 'Assigned', <>Certified reps dial <span className="cy">your campaign.</span></>],
  ['Leads', '◎', 'One pool', <>Your list or ours, <span className="cy">verified numbers.</span></>],
  ['The floor', '◉', 'Watched', <>Every rep watched <span className="cy">by a person.</span></>],
  ['QA every call', '◐', 'Checked', <>Seven skills scored, <span className="cy">claims checked.</span></>],
  ['8x operators', '⬢', 'Confirm', <>Operators confirm <span className="cy">each meeting.</span></>],
  ['Meetings', '▣', 'Booked', <>Qualified meetings on <span className="cy">your calendar.</span></>],
  ['Your dashboard', '▥', 'Outcomes', <>Leads to qualified, <span className="cy">in one place.</span></>],
]
function Orbit() {
  const [i, setI] = useState(4); const [live, setLive] = useState(false); const [cycle, setCycle] = useState(0); const ref = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(es => setLive(es[0].isIntersecting), { threshold: 0.25 })
    if (ref.current) io.observe(ref.current); return () => io.disconnect()
  }, [])
  useEffect(() => { if (!live) return; const id = setInterval(() => setI(v => (v + 1) % 9), 5000); return () => clearInterval(id) }, [live, cycle])
  const pick = k => { setI(k); setCycle(c => c + 1) }
  const step = 16, R = 560
  return <section className="orbit" ref={ref}>
    <div className="wrap"><h2 className="rv">How it all <span className="cy">connects.</span></h2>
      <div className="stmt"><div className="lab">{ORBIT[i][0]} · {ORBIT[i][2]}</div><h3 key={i}>{ORBIT[i][3]}</h3></div>
    </div>
    <div className="orbitstage"><div className="stars" /><Flare />
      <img className="earth" src="/generated/earth.webp" alt="" loading="lazy" />
      <div className="petal glass l"><b>Discovery call</b><p>We walk your offer, your ideal customer and your rules.</p></div>
      <div className="petal glass r"><b>Campaign rules</b><p>Nothing goes live until you submit it and 8x approves it.</p></div>
      <span className="floatlab" style={{ left: '16%', top: 150, transform: 'rotate(-5deg)' }}>Seven skills scored</span>
      <span className="floatlab" style={{ right: '15%', top: 190, transform: 'rotate(4deg)', animationDelay: '.7s' }}>Claims vs truth base</span>
      <span className="floatlab flag" style={{ right: '22%', top: 330, transform: 'rotate(-3deg)', animationDelay: '1.3s' }}>⚑ Flagged to a person</span>
      <div className="arcwrap" style={{ transform: `rotate(${(4 - i) * step}deg)` }}>
        {ORBIT.map(([lab, icon], k) => {
          const a = (-90 + (k - 4) * step) * Math.PI / 180
          return <button key={lab} aria-label={lab} className={'nodebtn' + (i === k ? ' on' : '')}
            style={{ left: Math.cos(a) * R, top: Math.sin(a) * R + R, transform: `rotate(${(i - 4) * step}deg)` }}
            onClick={() => pick(k)}>{icon}<span className="nl">{lab}</span></button>
        })}
      </div>
      <div className="orbitman"><img src="/generated/portrait.webp" alt="A certified rep in a headset" loading="lazy" /></div>
    </div>
    <div className="orbittabs">{ORBIT.map(([lab], k) => <button key={lab} className={i === k ? 'on' : ''} onClick={() => pick(k)}>{lab}</button>)}</div>
  </section>
}

const TIERS = [
  ['Pilot', 'One campaign, one market', ['One campaign built from your brief', 'Certified reps assigned', 'Every conversation checked', 'Dashboard outcomes'], ['US', 'UK'], true],
  ['Team', 'One campaign, several markets', ['One campaign, several markets', 'Localised follow-up emails', 'Every conversation checked', 'Dashboard outcomes'], ['US', 'UK', 'BR', 'MX'], false],
  ['Scale', 'Several campaigns, sustained volume', ['Several campaigns at once', 'Sustained dialing volume', 'Every conversation checked', 'Dashboard outcomes'], ['US', 'UK', 'BR', 'MX', 'IN'], false],
]
function Pricing() {
  return <section className="pricing" id="pricing"><div className="wrap">
    <div className="globe"><Flare /><img src="/generated/earth.webp" alt="" loading="lazy" />
      <svg viewBox="0 0 760 760"><path d="M120 520 Q 380 180 640 470" /><path d="M200 600 Q 420 300 600 560" /><path d="M90 420 Q 360 90 660 380" /></svg>
      <span className="flagchip" style={{ left: '16%', top: '30%' }}>US</span>
      <span className="flagchip" style={{ right: '14%', top: '24%', animationDelay: '.6s' }}>UK</span>
      <span className="flagchip" style={{ left: '26%', bottom: '22%', animationDelay: '1.1s' }}>BR</span>
      <span className="flagchip" style={{ right: '24%', bottom: '30%', animationDelay: '1.6s' }}>IN</span>
    </div>
    <h2 className="rv">Start with <span className="cy">one campaign.</span></h2>
    <p className="sub rv">Custom pricing, quoted on the call.</p>
    <div className="tiers">{TIERS.map(([t, w, feats, flags, hot], k) => (
      <div className={'tier glass rv d' + k + (hot ? ' hot' : '')} key={t}><h3>{t}</h3><div className="what">{w}</div>
        <ul>{feats.map(f => <li key={f}>{f}</li>)}</ul>
        <div className="flags">{flags.map(f => <span key={f}>{f}</span>)}</div></div>))}
    </div>
    <div className="cta"><a className="pill" href="#brief">Book a call</a></div>
  </div></section>
}

export const FAQ = [
  ['How does a campaign get built?', "A discovery call comes first. We build your campaign from that recording and your website. The campaign includes the cold-call script and objection handling, your ideal-customer profile, the criteria a meeting has to meet, and a fact base of what reps may and may not claim about you. There's no form to fill in. When it's ready you get a login, you read and edit it, and nothing goes live until you submit it and 8x approves it. We don't quote a turnaround, because nothing in the product measures one.", ['Discovery call first', 'Script and objection handling', 'Nothing live until you submit it']],
  ['Do I choose or manage the reps?', "No. You don't staff, schedule or interview anyone. 8x assigns certified reps to your campaign, and a rep is on one campaign at a time, so nobody is splitting your pitch with another brand's. Reps set their own dialing hours and are paid by 8x for live dialing time plus outcome bonuses; none of that is yours to manage.", ['No staffing or scheduling', 'One campaign per rep', 'Paid by 8x']],
  ['What does 8x actually run for me?', "The outbound itself: dialing your campaign, qualifying prospects and booking meetings against criteria generated from your own ideal-customer profile. You're not filling a headcount. 8x doesn't place anyone inside your company and doesn't recruit for your roles. What you get is meetings.", ['Dialing run for you', 'Qualifying against your criteria', 'What you get is meetings']],
  ["What if a rep isn't working out?", "Every real conversation is scored 1–5 on seven skills and conduct flags land in a human queue, so a rep who isn't working out shows up early. When that happens 8x pulls them off your campaign. We don't put a number of days on a replacement, and we don't describe billing here. Pricing is agreed per campaign on the call.", ['Scored on seven skills', 'Flags land in a human queue', 'Pulled off your campaign']],
  ['Where do the leads come from?', "Your list or ours. Upload your own from the portal and they go straight into your campaign's lead pool, or work from researched prospects matched to your ideal-customer profile. When you upload, you see how many rows landed, and you can undo an upload until its leads are called. Either way reps dial from one managed pool, so there's no scraping or list-building on your side. Prospects are only called Monday to Friday, 9 to 6, in their own local time; that's enforced in the dialer.", ['Your list or ours', 'One managed pool', 'Mon to Fri, 9 to 6, their time']],
  ['Who runs the floor, and what gets checked?', "The 8x operations team: they interview and certify reps, sign off their training, clear flagged calls, and confirm whether a booked meeting showed up and qualified. Every call that becomes a real conversation is scored by an AI evaluator on seven skills, and a second pass fact-checks what the rep claimed about you against your own fact base. Call recordings and call scores stay internal. Your dashboard reports outcomes: leads, dials, connects, meetings booked, showed up, qualified, and your lead-quality spread.", ['Operations team runs the floor', 'Scored and fact-checked', 'Dashboard reports outcomes']],
  ['How does pricing work?', "Pricing is quoted per campaign on the call. Pilot, Team and Scale are engagement sizes, not a rate card. What a campaign costs depends on the market, the motion and the volume, so we price it after the discovery call rather than publishing a number we'd have to caveat.", ['Quoted per campaign', 'No rate card', 'Priced after the discovery call']],
]
function Faq() {
  const [i, setI] = useState(0); const [q, setQ] = useState('')
  return <section className="faqsec"><div className="faqpanel"><Flare />
    <h2>Questions, <span className="cy">answered.</span></h2>
    <div className="faqgrid">
      <div>{FAQ.map(([t], k) => <button key={t} className={'faqtab' + (i === k ? ' on' : '')} onClick={() => setI(k)}>{t}</button>)}
        <form className="askbox" onSubmit={e => e.preventDefault()}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Type your question" aria-label="Type your question" />
          <button type="submit">Ask</button></form>
      </div>
      <div className="faqans" key={i}><p>{FAQ[i][1]}</p>
        <div className="faqcard"><b>{FAQ[i][0]}</b><ul>{FAQ[i][2].map(x => <li key={x}>{x}</li>)}</ul></div>
      </div>
    </div>
  </div></section>
}

export default function Home({ go }) {
  useReveal('home')
  const fillRef = useRef(null); const tipRef = useRef(null); const wrapRef = useRef(null)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
        const page = wrapRef.current; if (!page) return
        const H = page.offsetHeight, raw = Math.min(H, scrollY + innerHeight * 0.55)
        // Beam dwell: the tip strikes the orbit apex node and holds there while
        // the orbit is on screen, then catches up smoothly. Monotonic, so it
        // reverses cleanly on scroll up.
        let tip = raw
        const arc = page.querySelector('.orbit .arcwrap')
        if (arc) {
          const apex = arc.getBoundingClientRect().top + scrollY, dwell = 430, catchup = 760
          if (raw > apex && raw < apex + dwell) tip = apex
          else if (raw >= apex + dwell && raw < apex + dwell + catchup)
            tip = apex + (raw - apex - dwell) * (1 + dwell / catchup)
        }
        if (fillRef.current) fillRef.current.style.transform = `scaleY(${tip / H})`
        if (tipRef.current) tipRef.current.style.transform = `translateY(${tip}px)`
        page.querySelectorAll('[data-flare]').forEach(f => {
          const y = f.parentElement.getBoundingClientRect().top + scrollY
          f.classList.toggle('lit', Math.abs(tip - y) < 260)
        })
      })
    }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={wrapRef} style={{ position: 'relative' }}>
    <div className="beamwrap" aria-hidden="true"><div className="beamtrack" /><div className="beamfill" ref={fillRef} /><div className="beamtip" ref={tipRef} /></div>
    <section className="hero">
      <img className="bg" src="/generated/hero-room.webp" alt="" />
      <div className="shade" /><Walker />
      <div className="inner">
        <p className="lines">Certified reps who book qualified meetings.<br />Every meeting is confirmed by a person.</p>
        <h1>Qualified meetings<br /><span className="cy">on your calendar</span></h1>
        <a className="pill" href="#brief">Book a call</a>
      </div>
      <StatusCard />
    </section>
    <Factory /><Campaign /><Checked /><Dashboard /><Orbit /><Pricing /><Faq />
    <section className="cta-sec" id="brief">
      <img className="bg" src="/generated/hall.webp" alt="A dark hall: people standing in silhouette before a giant wall of light, the floor mirroring them" loading="lazy" />
      <div className="shade" /><Flare />
      <div className="inner rv"><h2>Brief us on <span className="cy">what you sell.</span></h2>
        <p>We walk your offer, your ideal customer and your rules, and show you what the campaign would look like.</p>
        <a className="pill dark" href="#brief">Book a call</a>
        <div className="micro">Discovery call · no commitment</div>
      </div>
    </section>
    <footer className="site"><div className="wrap">
      <div className="cols">
        <div><div className="logo"><b>8x</b> SALES<small>Remote sales team</small></div>
          <p className="tag">Certified reps who book qualified meetings. Every meeting is confirmed by a person.</p>
          <p style={{ marginTop: 18 }}><a className="pill dark" href="#brief">Book a call</a></p></div>
        <div className="col"><h4>For companies</h4>
          <a href="#how-it-works">See how it works</a><a href="/pricing" onClick={go}>Pricing</a>
          <a href="#brief">Book a call</a><a href="#brief">Log in</a><a href="/dialer" onClick={go}>Dialer</a></div>
        <div className="col"><h4>8x</h4>
          <a href="/reps" onClick={go}>For sales reps</a><a href="/reps" onClick={go}>About</a><a href="/reps" onClick={go}>Developers</a></div>
        <div className="col"><h4>Connect</h4>
          <a href="#brief">LinkedIn</a><a href="#brief">Email us</a></div>
      </div>
      <div className="legal"><span>© 8x Sales. Replica built for study.</span><span>Privacy · Terms</span></div>
    </div><div className="halftone" aria-hidden="true">8x SALES</div></footer>
  </div>
}

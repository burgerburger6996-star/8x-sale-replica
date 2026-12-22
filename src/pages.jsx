import { useEffect, useState } from 'react'
import { useReveal } from './home.jsx'
import { GlobeCanvas } from './gl.jsx'

const COUNTRIES = ['United States', 'Brazil', 'Mexico', 'India', 'Türkiye', 'Portugal', 'Spain', 'Philippines', 'United Kingdom', 'South Africa', 'Pakistan', 'Croatia', 'Greece', 'Bulgaria', 'Romania', 'Serbia', 'Italy', 'Netherlands']
const STEPS = [
  ['Apply', 'Create an account and add your CV, a personal mobile number from a country we work in, and a short voice recording about yourself.', 'Your voice, on tape.'],
  ['Review', 'A person on our team reviews your application.', 'A person reads it closely.'],
  ['Live interview', "If you're approved, you book a live interview with our team.", 'You pick the day.'],
  ['Train', 'Pass the interview, then train with lessons, AI practice calls, and our team.', 'Pushed back, you stay upright.'],
  ['Start calling', "We assign you to a campaign, and you call from your browser during your prospects' business hours.", 'Calls from your browser.'],
  ['Get paid', 'Hourly base pay for your live dialing time, added to your balance after each dialing session.', 'Sessions, bookings, qualified meetings.'],
]
const REPS_FAQ = [
  ['What will I do, and who am I selling for?', 'You phone people at businesses and try to book a meeting between them and a company that works with 8x. The people you call are known as prospects or leads, and a call to someone who does not know you yet is a cold call. We give you each lead with a short brief about their business. Top reps can be promoted to Closer, and then they run the meetings they helped book.'],
  ['Do I need sales experience?', "No sales experience is required. You do need to send a CV with your application, and a person on our team reviews every application. If you're approved, the live interview is where you show you're ready, and after you pass, we train you with lessons and AI practice calls."],
  ['Is there an application or interview?', 'Yes, both. Signing up starts your application, where you add your CV, a personal mobile number from a country we work in, and a short voice recording about yourself. If our team approves it, you book a live interview with us. If you pass, you train with our team and are assigned to a campaign (the company you will call for) before you start calling.'],
  ['Where do the leads come from?', '8x provides them. We find and research real companies for each campaign and give them to you ready to call, so you never have to build your own lists. You call them from the dialer in your browser.'],
  ['What does the AI do on my calls?', 'It scores your calls after they end. Calls with a real conversation get a transcript and a score on 7 skills, with written feedback and the one sentence to say differently next time. During a call, you see a live transcript next to your script and a guide to common objections.'],
  ['What do I need to start, and where can I work from?', "You need a computer with a modern browser, a working microphone, a stable internet connection, and a quiet place to take calls. You also need a personal mobile number from a country we work in, and you must be 18 or over. You work remotely and choose when to dial, within your prospects' business hours: Monday to Friday, 9:00 AM to 5:59 PM in their time zone. If you call another country, that can mean evenings or nights where you live."],
]
const REPS_BUBBLES = [
  ['them', 'Prospect', 'We already have someone for this.'],
  ['you', 'You · objection guide', 'That makes sense. What does it do for you today?'],
  ['them', 'Prospect', 'It books meetings. But it costs a lot for what we get.'],
  ['you', 'You', 'Agree it is a fair point, then walk them through the numbers. Shall we book a short meeting?'],
]
export function Reps({ go }) {
  useReveal('reps')
  const [demoPaused, setDemoPaused] = useState(false)
  const [activeBubble, setActiveBubble] = useState(0)
  const [globePaused, setGlobePaused] = useState(false)
  useEffect(() => {
    if (demoPaused) return undefined
    const id = setInterval(() => setActiveBubble(v => (v + 1) % REPS_BUBBLES.length), 2400)
    return () => clearInterval(id)
  }, [demoPaused])
  return <div className="lightpage">
    <section className="repshero skyhero"><div className="wrap x312">
      <div className="kicker" style={{ color: '#0e9dc4' }}>For sales reps</div>
      <h1 style={{ marginTop: 18 }}>Learn to sell.<br /><span>Get paid to do it.</span></h1>
      <p className="sub">No experience needed. Pass a live interview, train with our team, then get paid to call real leads.</p>
      <div className="btnrow"><a className="pill dark" href="#apply">Apply now</a><a className="ghostbtn" href="#started">See how it works</a></div>
      <p className="micro">Free to apply · 100% remote · Cash out at US$50 or more</p>
      <div className="democard democard755 rv">
        <div className="floatcard fc1"><span className="fcicon green" aria-hidden="true">✓</span><span className="fctext"><b>Meeting booked</b><span className="fcsub">Pending confirmation</span></span></div>
        <div className="floatcard fc2"><span className="fcicon amber" aria-hidden="true">★</span><span className="fctext"><b>Score 3.6 / 5</b><span className="fcsub">Feedback after the call</span></span></div>
        <div className="floatcard fc3"><span className="fcicon blue" aria-hidden="true">☰</span><span className="fctext"><b>Queue +4</b><span className="fcsub">Real leads, ready to call</span></span></div>
        <div className="floatcard fc4"><span className="fcicon teal" aria-hidden="true">$</span><span className="fctext"><b>Cash out US$50</b><span className="fcsub">100% remote</span></span></div>
        <div className="live"><span className="livedot" />Live call · Jordan Saito, Online skincare brand <span style={{ marginLeft: 'auto', fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace', color: '#7a969f' }}>02:45</span>
          <button type="button" className="pausebtn" aria-pressed={demoPaused} aria-label={demoPaused ? 'Play call demo' : 'Pause call demo'} onClick={() => setDemoPaused(v => !v)}>{demoPaused ? 'Play demo' : 'Pause demo'}</button></div>
        <div className={'waveform' + (demoPaused ? ' paused' : '')} aria-hidden="true">
          {[10, 18, 26, 14, 30, 20, 34, 16, 24, 32, 12, 22, 28, 15, 31, 19, 25, 13, 29, 21, 17, 27, 11, 23].map((h, i) => <span key={i} style={{ height: h }} />)}
        </div>
        {REPS_BUBBLES.map(([side, who, text], i) => (
          <div className={'bubble ' + side + (i === activeBubble ? ' active on' : '')} key={who + text}><small>{who}</small>{text}</div>))}
        <p style={{ marginTop: 20, fontSize: 13.5, color: '#7a969f' }}>Queue: D. Chen, A. Okafor, J. Park +4 · The booking bonus shows as pending until we confirm the booking is genuine.</p>
      </div>
      <div className="langrow">{['English', 'Português', 'Español', 'हिन्दी', 'Türkçe'].map(l => <span key={l}>{l}</span>)}</div>
    </div></section>
    <section className="lightsec globesec" style={{ paddingTop: 40 }}><div className="wrap x312">
      <h2 className="rv">Work from <span className="cy">anywhere.</span></h2>
      <p className="sub rv">Reps in 18 countries call from a browser, during their prospects' business hours. No office, no phone bill.</p>
      <div className="globewrap">
        <GlobeCanvas size={640} light paused={globePaused} zoom={1} />
        <span className="karachi">Karachi, Pakistan</span>
        <button type="button" className="pausebtn" aria-pressed={globePaused} aria-label={globePaused ? 'Play globe' : 'Pause globe'} onClick={() => setGlobePaused(v => !v)}>{globePaused ? 'Play globe' : 'Pause globe'}</button>
      </div>
      <div className="kicker" style={{ color: '#0e9dc4', marginTop: 44 }}>Countries we work in</div>
      <div className="countrychips">{COUNTRIES.map(c => <span key={c}>{c}</span>)}</div>
    </div></section>
    <section className="lightsec" id="started" style={{ background: '#e9f2ef' }}><div className="wrap">
      <h2 className="rv">How you <span className="cy">get started.</span></h2>
      <div className="steps6">{STEPS.map(([t, p, cap], i) => (
        <div className="stepcard rv" key={t}><div className="n">0{i + 1}</div><h3>{t}</h3><p>{p}</p><div className="cap">{cap}</div></div>))}
      </div>
    </div></section>
    <section className="lightsec"><div className="wrap">
      <h2 className="rv" style={{ maxWidth: 900 }}>8x supports you before, during, and <span className="cy">after every call.</span></h2>
      <div className="cards3">
        <div className="supportcard rv"><h3>Practice with AI prospects who raise objections.</h3>
          <p>Practice mode, Step 3 / 5. Prospect: We already have someone for this. Open with a clear first line, acknowledge the objection, ask a question to keep talking.</p></div>
        <div className="supportcard rv d1"><h3>Real leads. Real calls. Your script on screen.</h3>
          <p>Live transcript next to your script, with a guide to common objections. Too expensive: agree it is a fair point, then walk them through the numbers.</p></div>
        <div className="supportcard rv d2"><h3>Get a score and feedback on your calls.</h3>
          <p>AI practice call. Overall: 3.6 out of 5, scored on the whole call, not an average of the skills. You said: most brands see results in the first week. Say instead: I can't promise results by a date. Let's book a short meeting, and we'll show you what has worked for brands like yours.</p></div>
      </div>
    </div></section>
    <section className="lightsec" style={{ background: '#e9f2ef' }}><div className="wrap">
      <h2 className="rv">How a call turns <span className="cy">into money.</span></h2>
      <p className="sub rv">A meeting lands on the calendar and its booking bonus shows as pending. It is added to the balance once the booking is confirmed genuine, and the qualified meeting line is added once the meeting is held and qualified.</p>
      <div className="cards3">
        <div className="moneycard rv"><div className="k">Base · per hour</div><h3>Hourly base</h3><p>Your country's hourly rate, paid for live dialing time and added to your balance after every dialing session.</p></div>
        <div className="moneycard rv d1"><div className="k">Then, per meeting · Step 01</div><h3>Meeting booked</h3><p>For a lead we give you. Paid once we confirm the booking is genuine, and you keep it even if the prospect doesn't show up.</p></div>
        <div className="moneycard rv d2"><div className="k">Then, if it's a good fit · Step 02</div><h3>Qualified meeting</h3><p>Paid on top of the booking bonus when the meeting is held and our team confirms the prospect is a good fit.</p></div>
      </div>
      <p className="sub" style={{ marginTop: 36 }}><b style={{ color: 'var(--ink)' }}>Get paid.</b> Cash out through our payout partner once your balance reaches US$50.</p>
    </div></section>
    <section className="lightsec"><div className="wrap">
      <h2 className="rv">Questions, <span className="cy">answered.</span></h2>
      <div className="faqplain">{REPS_FAQ.map(([q, a], i) => (
        <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>))}
      </div>
    </div></section>
    <section className="bigcta" id="apply"><h2>Applications <span style={{ color: '#0e9dc4' }}>are open.</span></h2>
      <p style={{ margin: '24px auto 34px', color: '#4a6a74', fontSize: 18 }}>Free to apply · 100% remote · Cash out at US$50 or more</p>
      <a className="pill dark" href="#apply">Apply now</a></section>
    <div className="wrap"><div className="lightfooter">
      <span><b style={{ color: 'var(--ink)' }}>8x SALES</b> · For sales reps</span>
      <span><a href="/" onClick={go}>For companies</a> · <a href="/dialer" onClick={go}>Dialer</a> · <a href="/pricing" onClick={go}>Pricing</a></span>
      <span>© 8x Sales. Replica built for study.</span>
    </div></div>
  </div>
}

export function PricingDoc({ go }) {
  return <div className="docpage">
    <div className="docbar"><a className="logo" href="/" onClick={go}><b style={{ color: '#0e9dc4' }}>8x</b> SALES</a>
      <nav><a href="/reps" onClick={go}>For sales reps</a><a href="/" onClick={go}>For companies</a><a href="/dialer" onClick={go}>Dialer</a><a href="#login">Log in</a><a className="docsignup" href="#signup">Sign up</a></nav></div>
    <main className="doc">
      <h1 style={{ fontSize: 36, whiteSpace: 'nowrap' }}>8x pricing</h1>
      <blockquote className="docgreybar" style={{ background: '#eeeeee', color: '#555555', fontStyle: 'italic', borderLeft: '3px solid #bbbbbb', padding: '14px 18px' }}>Custom pricing, quoted on the call. 8x publishes no rate card.</blockquote>
      <p>Pricing: Pilot, Team and Scale, quoted per campaign</p>
      <h2>Engagement sizes</h2>
      <ul>
        <li><b>Pilot</b>: One campaign, one market.</li>
        <li><b>Team</b>: One campaign, several markets.</li>
        <li><b>Scale</b>: Several campaigns, sustained volume.</li>
      </ul>
      <p>Custom pricing, quoted on the call.</p>
      <h2>How pricing works</h2>
      <p>Pricing is quoted per campaign on the call. Pilot, Team and Scale are engagement sizes, not a rate card. What a campaign costs depends on the market, the motion and the volume, so we price it after the discovery call rather than publishing a number we'd have to caveat.</p>
      <p>Every campaign runs the same way at every size: 8x builds it from your brief, certified reps dial it, every real conversation is scored and claim-checked, and an 8x operator confirms each meeting. <a href="/" onClick={go}>See how a campaign works</a>.</p>
      <h2>Get a quote</h2>
      <p><a href="/" onClick={go}>Book a discovery call</a>. The quote follows the call.</p>
      <h2>8x Dialer</h2>
      <p>The 8x Dialer, the power dialer for a company's own reps, has its waitlist open; its pricing comes at launch. <a href="/dialer" onClick={go}>Join the waitlist</a>.</p>
      <h2>For sales reps</h2>
      <p>8x pays its reps, and applying is free. What a rep earns in each market is shown at sign-up.</p>
    </main>
  </div>
}

const FEATS = [
  ['Voicemail screened out.', 'Each rep dials up to five numbers together. Voicemail is screened out, so your reps only talk to people.', 'See Parallel dialer', 'Sam dials five lines at once, with a dial cap of 20 per phone. Elena Ruiz at Acme reaches voicemail and is screened out, Marcus Webb at Initech and Tom Becker at Tallgrass don’t answer, Rachel Shah at Northbeam is busy, and Jordan Lee at Globex picks up, so only Jordan reaches Sam.'],
  ['Lead lists from a Slack message.', 'Ask Apex for a lead list, a brief or your numbers. It asks before it spends a credit.', 'See 8x Apex', 'Alex asks Apex for 200 VPs of Sales at US fintechs with 20 to 200 staff that are hiring SDRs. Apex asks before it spends credits, with Approve, Reject and Open in 8x. Alex approves, and 188 leads were added to Q4 fintech.'],
  ['Leads ranked by pickup chance.', 'Companies, people, phones and work emails built to your profile and screened against the do-not-call registry. Rank the list, and the likeliest numbers are tried first.', 'See Lead sourcing', 'Nina Patel’s direct line 88 and mobile 42, Jordan Lee’s direct line 81 and mobile 58, Ana Costa’s mobile 74, Tom Becker’s direct line 63 and Elena Ruiz’s direct line 34. Each lead’s likeliest number moves to the front.'],
  ['Every conversation scored.', 'The AI coach, in beta, suggests the next line live, and every real conversation is scored on seven sections.', 'See AI coaching', 'Jordan Lee asks how fast they could see it, and the coach writes the rep’s next line with two of the host’s open times in Jordan’s time. Nothing is booked until the rep clicks.'],
  ['Run the floor from anywhere.', 'Listen in, whisper to a rep, dial together in a team room and read every number defined.', 'See Floor and reports', 'Sam is on a call with Jordan Lee at Globex, Priya is dialing five lines, Dev is logging the outcome of a call and Mei is paused. Alex listens to Sam’s call, muted, then switches to Whisper.'],
  ['Lands where your team works.', 'Calls and meetings go to HubSpot, bookings to Google Calendar with Meet, and notices to Slack.', 'See Integrations', 'Sam confirms Meeting booked as the call’s outcome, and the call is logged to Jordan’s activity in HubSpot. Then the meeting lands above it, on Google Meet.'],
]
const FEAT_ROWS = [
  ['Elena Ruiz, Acme · Voicemail, screened out', 'Marcus Webb, Initech · No answer', 'Rachel Shah, Northbeam · Busy', 'Jordan Lee, Globex · Answered'],
  ['200 VPs of Sales at US fintechs', 'Apex asks before it spends credits', 'Approve · Reject · Open in 8x', '188 leads added to Q4 fintech'],
  ['Nina Patel · direct line 88, mobile 42', 'Jordan Lee · direct line 81, mobile 58', 'Ana Costa · mobile 74', 'Tom Becker · direct line 63', 'Elena Ruiz · direct line 34'],
  ['Jordan Lee asks how fast they could see it', 'Coach writes the rep’s next line', 'Two open times in Jordan’s time', 'Nothing booked until the rep clicks'],
  ['Sam · on a call with Jordan Lee at Globex', 'Priya · dialing five lines', 'Dev · logging the outcome of a call', 'Mei · paused', 'Alex · Listen, then Whisper'],
  ['Sam confirms Meeting booked', 'Call logged to Jordan’s activity in HubSpot', 'Meeting lands on Google Calendar', 'Google Meet link attached'],
]
const COMPLIANCE = [
  'Every US number checked against the national do-not-call registry, at import and before each dial',
  'One do-not-contact list across your campaigns, written as prospects ask',
  'Calls only Monday to Friday, 9 to 6 in the prospect’s time zone',
  'Abandoned calls counted, dropping to one line near the 3% cap',
  'The recording notice in every script, and a reminder on every call',
  'Press 9 to opt out on every message a prospect hears',
  'Caller IDs registered before their first dial',
]
const DIALER_FAQ = [
  ['When can we start calling?', 'We invite teams from the waitlist in small groups, US calling first. Before your first call, 8x reviews your business: that you sell to businesses, call for yourself, have a real website and a script with the recording notice.'],
  ['How much does it cost?', 'Pricing comes at launch. It’s one plan with every feature in every seat, billed monthly, with no annual contract.'],
  ['Is there a free trial?', 'No free calling. Before you pay, you can build your playbook, import leads, invite your team and make 3 practice calls, shared by everyone at your company.'],
  ['Does AI talk to our prospects?', 'No. Your reps make every call. The AI suggests what to say, writes summaries and scores conversations; your reps confirm what’s logged, and Apex asks before it spends a credit or touches anything a prospect sees.'],
  ['Which countries can we call?', 'US numbers at launch. Your reps can be based anywhere.'],
  ['Who is it for?', 'Businesses calling other businesses, for themselves. It isn’t for calling consumers, and not for agencies calling on behalf of clients.'],
  ['Do reps need phones or software?', 'No. Reps dial from the browser with a headset, and 8x buys and registers the numbers.'],
  ['What happens to our call data?', 'Calls are recorded and kept for 90 days, and transcripts for 12 months. Each client’s data is kept apart and never feeds another client’s.'],
]
export function Dialer({ go }) {
  useReveal('dialer')
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)
  const [featIdx, setFeatIdx] = useState(() => FEATS.map(() => 0))
  const [featPaused, setFeatPaused] = useState(() => FEATS.map(() => false))
  useEffect(() => {
    const id = setInterval(() => {
      setFeatIdx(prev => prev.map((v, i) => featPaused[i] ? v : (v + 1) % FEAT_ROWS[i].length))
    }, 1800)
    return () => clearInterval(id)
  }, [featPaused])
  const joinWaitlist = e => { e.preventDefault(); setJoined(true) }
  const lines = [['Acme', 'Elena Ruiz', 'Voicemail · screened out'], ['Initech', 'Marcus Webb', 'No answer'], ['Tallgrass', 'Tom Becker', 'No answer'], ['Northbeam', 'Rachel Shah', 'Busy'], ['Globex', 'Jordan Lee, VP of Sales', 'Answered']]
  return <div className="dialersky">
    <section className="dialerhero skyhero"><div className="wrap x312">
      <div className="kicker">8x Dialer · Waitlist open · US calling first</div>
      <h1>Power dialer: five lines at once, <span className="cy">AI on every call</span></h1>
      <p className="sub">The power dialer that logs, books and syncs for you.</p>
      <form className="emailform waitbox" onSubmit={joinWaitlist}>
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Work email" aria-label="Work email" />
        <button className="pill" type="submit">Join the waitlist</button>
      </form>
      {joined && <p className="joinedmsg" role="status">You’re on the waitlist. We invite teams in small groups, US calling first.</p>}
      <a className="pill" href="#features">See the features</a>
      <div className="session glass rv">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <b>Power session · five lines</b><span className="chip">Sam is dialing</span></div>
        <div className="linegrid">{lines.map(([co, who, st], i) => (
          <div className={'linecard' + (i === 4 ? ' answered' : '')} key={co}><b>{co}</b>{who}
            <div className="stt" style={{ color: i === 4 ? '#0e9dc4' : '#7a969f' }}>{st}</div></div>))}
        </div>
        <p style={{ marginTop: 22, fontSize: 15, lineHeight: 1.65 }}>
          Jordan says they already use a dialer; the AI coach suggests acknowledging it and asking what slows their reps down; Sam asks.
          The AI picks Meeting booked as the outcome and Sam confirms: the call is logged to HubSpot and the meeting is in Google Calendar
          for Thursday at 2:00 PM with a Meet link.</p>
      </div>
      <div className="statrow">
        {[['5', 'lines a rep can dial at once'], ['3', 'phones a lead can carry, tried in order'], ['7', 'sections on every conversation’s scorecard'], ['0', 'annual contracts']].map(([v, l]) => (
          <div key={l}><div className="v">{v}</div><div className="l">{l}</div></div>))}
      </div>
      <p style={{ marginTop: 44, color: '#4a6a74' }}>Built on 8x’s own sales floor: 100,000+ dials placed on this dialer since June 2026.</p>
    </div></section>
    <div className="wrap x312" id="features">
      {FEATS.map(([t, p, see, mock], i) => (
        <section className="feat" key={t} style={i % 2 ? { direction: 'rtl' } : undefined}>
          <div style={{ direction: 'ltr' }} className="rv"><h2>{t}</h2><p>{p}</p><a className="see" href="#features">{see} →</a></div>
          <div className={'mock glass rv d1' + (featPaused[i] ? ' paused' : '')} style={{ direction: 'ltr' }}>
            <div className="mockhead"><div className="kicker">Example</div>
              <button type="button" className="demopause pausebtn" aria-pressed={featPaused[i]}
                aria-label={(featPaused[i] ? 'Play ' : 'Pause ') + t + ' demo'}
                onClick={() => setFeatPaused(prev => prev.map((v, j) => j === i ? !v : v))}>{featPaused[i] ? 'Play demo' : 'Pause demo'}</button></div>
            <div className="mockrows">{FEAT_ROWS[i].map((row, j) => (
              <div className={'mockrow' + (j === featIdx[i] ? ' on' : '')} key={row}>{row}</div>))}
            </div>
            <p>{mock}</p>
          </div>
        </section>))}
      <section style={{ padding: '90px 0' }}>
        <h2 className="rv">Compliance <span className="cy">built in.</span></h2>
        <p className="rv" style={{ marginTop: 18, fontSize: 17.5 }}>8x reviews every business before its first call, and the dialer runs these checks on every dial.</p>
        <ul className="complist">{COMPLIANCE.map(c => <li key={c}>{c}</li>)}</ul>
        <p style={{ marginTop: 22, fontSize: 14 }}>These are checks the product runs, not legal advice.</p>
        <p style={{ marginTop: 14, fontSize: 13.5 }}>HubSpot is the CRM at launch. Anything else connects through signed webhooks. HubSpot, Gmail, Google Calendar, Google Meet and Slack are trademarks of their owners; shown to name the tools 8x connects to.</p>
      </section>
      <section style={{ padding: '70px 0', textAlign: 'center' }}>
        <h2 className="rv">Need more reps? <span className="cy">8x can run the calling for you.</span></h2>
        <p className="rv" style={{ margin: '20px auto 32px', fontSize: 18, maxWidth: 640 }}>Our certified reps work your campaign and book qualified meetings on your calendar.</p>
        <a className="pill" href="/" onClick={go}>Managed sales force</a>
      </section>
      <section style={{ padding: '70px 0' }}>
        <h2 className="rv">Straight <span className="cy">answers.</span></h2>
        <div className="faqplain">{DIALER_FAQ.map(([q, a], i) => (
          <details key={q} open={i === 0}>
            <summary>{q}</summary><p>{a}</p></details>))}
        </div>
      </section>
      <section style={{ padding: '100px 0 130px', textAlign: 'center' }} id="waitlist">
        <h2 className="rv">Get your invite to <span className="cy">8x Dialer.</span></h2>
        <p className="rv" style={{ marginTop: 20, fontSize: 18 }}>Join the waitlist with your work email. We invite teams in small groups, US calling first.</p>
        <form className="emailform waitbox" onSubmit={joinWaitlist}>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Work email" aria-label="Work email" />
          <button className="pill" type="submit">Join the waitlist</button>
        </form>
        {joined && <p className="joinedmsg" role="status">You’re on the waitlist. We invite teams in small groups, US calling first.</p>}
      </section>
      <div className="lightfooter">
        <span><b>8x SALES</b> · Dialer</span>
        <span><a href="/" onClick={go}>Managed sales force</a> · <a href="/reps" onClick={go}>For sales reps</a> · <a href="/pricing" onClick={go}>Pricing</a></span>
        <span>© 8x Sales. Replica built for study.</span>
      </div>
    </div>
  </div>
}

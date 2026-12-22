import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './home.jsx'
import { Reps, PricingDoc, Dialer } from './pages.jsx'
import './style.css'

function Header({ route, go }) {
  const [mega, setMega] = useState(false)
  if (route === '/pricing') return null
  const light = route === '/reps'
  return (
    <header className="site" style={light ? { position: 'relative', background: '#f2f7f5' } : route === '/dialer' ? { position: 'absolute' } : undefined}>
      <a className="logo" href="/" onClick={go}><b>8x</b> SALES<small>Remote sales team</small></a>
      <nav className="main" aria-label="Main">
        <a href="/reps" onClick={go} className={route === '/reps' ? 'on' : ''}>For sales reps</a>
        {light ? (
          <span className={'mega' + (mega ? ' open' : '')} onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
            <a href="/" onClick={e => { e.preventDefault(); setMega(m => !m) }} aria-haspopup="true" aria-expanded={mega}>For companies ▾</a>
            <span className="megamenu">
              <a href="/" onClick={go}><b>Managed sales force</b><span>Qualified meetings on your calendar</span></a>
              <a href="/dialer" onClick={go}><b>8x Dialer</b><span>Five lines at once, AI on every call</span></a>
              <a href="/pricing" onClick={go}><b>Pricing</b><span>Pilot, Team and Scale, quoted per campaign</span></a>
            </span>
          </span>
        ) : (
          <a href="/" onClick={go} className={route === '/' ? 'on' : ''}>For companies</a>
        )}
      </nav>
      <div className="hright">
        <a href={route === '/reps' ? '#apply' : '#brief'}>{route === '/reps' ? 'Log in' : 'Log in'}</a>
        <a className="pill" href={route === '/dialer' ? '#waitlist' : route === '/reps' ? '#apply' : '#brief'}>
          {route === '/dialer' ? 'Join the waitlist' : route === '/reps' ? 'Apply now' : 'Book a call'}</a>
      </div>
    </header>
  )
}

function App() {
  const [route, setRoute] = useState(location.pathname)
  useEffect(() => {
    const on = () => { setRoute(location.pathname); scrollTo(0, 0) }
    addEventListener('popstate', on); return () => removeEventListener('popstate', on)
  }, [])
  const go = e => {
    const href = e.currentTarget.getAttribute('href')
    if (!href || !href.startsWith('/')) return
    e.preventDefault(); history.pushState({}, '', href); setRoute(href); scrollTo(0, 0)
  }
  const titles = {
    '/': 'Managed sales force: qualified meetings on your calendar',
    '/reps': 'Learn to sell. Get paid to do it.',
    '/pricing': 'Pricing: Pilot, Team and Scale, quoted per campaign',
    '/dialer': 'Power dialer: five lines at once, AI on every call',
  }
  useEffect(() => { document.title = titles[route] || titles['/'] }, [route])
  return <>
    <Header route={route} go={go} />
    {route === '/reps' ? <Reps go={go} /> : route === '/pricing' ? <PricingDoc go={go} /> : route === '/dialer' ? <Dialer go={go} /> : <Home go={go} />}
  </>
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)

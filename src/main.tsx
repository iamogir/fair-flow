import React, { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { audit } from './core.ts'
import { observeExtras } from './dom.ts'
import { Cookies } from './Cookies.tsx'
import './style.css'

const scenarios = ['Preselected', 'Opt-in', 'Late start'] as const
type Scenario = typeof scenarios[number]

function Checkout({ scenario, restored, onReview }: {
  scenario: Scenario
  restored: boolean
  onReview: () => void
}) {
  const root = useRef<HTMLElement>(null)
  const initiallySelected = scenario !== 'Opt-in' || restored
  const [selected, setSelected] = useState(initiallySelected)
  const [changed, setChanged] = useState(false)
  const [report, setReport] = useState(() => audit([]))
  useLayoutEffect(() => {
    const section = root.current!
    const origin = restored ? 'restored' : scenario === 'Late start' ? 'unknown' : 'default'
    const observer = observeExtras(section, new Map([['insurance', origin]]))
    const scan = () => setReport(audit(observer.snapshot()))
    scan()
    section.addEventListener('change', scan)
    return () => {
      section.removeEventListener('change', scan)
      observer.dispose()
    }
  }, [restored, scenario])
  const issue = report.findings[0]
  const limitation = report.limitations[0]
  return <div className="grid">
    <section ref={root}>
      <div className="row"><h2>Order summary</h2><small>DEMO STORE</small></div>
      <div className="ticket">
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="310" cy="68" r="47" fill="#ffb16f"/>
          {Array.from({ length: 22 }, (_, i) =>
            <path key={i} d={`M0 ${65+i*4} Q85 ${135+i*2} 190 ${80+i*3} T400 ${60+i*4}`}
              stroke="#ccbcff" fill="none" strokeWidth="1.6"/>)}
        </svg>
        <strong>Afterglow</strong><span>LIVE IN TEL AVIV</span>
      </div>
      <div className="row"><b>General admission</b><b>₪100</b></div>
      <label><input id="insurance" type="checkbox" data-extra="" defaultChecked={initiallySelected}
        onChange={event => { setSelected(event.target.checked); setChanged(true) }} />
        Ticket insurance <b>+₪25</b></label>
      <div className="row total"><b>Total</b><strong>₪{selected ? 125 : 100}</strong></div>
      {selected && !issue && !limitation && <button className="locate" onClick={onReview}>Review order →</button>}
    </section>
    <section aria-live="polite">
      <div className="row"><h2>Live audit</h2><small>FF-001</small></div>
      {issue ? <>
        <div className="badge">● &nbsp; 1 finding</div>
        <h3>{issue.title}</h3>
        <p>Ticket insurance was already checked when checkout opened. It adds <b>₪{issue.evidence.priceAgorot / 100}</b> to the order.</p>
        <div className="advice"><b>Suggested fix</b><p>{issue.recommendation}</p></div>
        <button className="locate" onClick={() => document.getElementById(issue.target)?.focus()}>Locate checkbox ↗</button>
      </> : limitation ? <>
        <div className="badge limited">Insufficient evidence</div>
        {limitation.reason === 'unknown-origin' ? <>
          <h3>Who selected insurance is unknown</h3>
          <p>The audit started after checkout opened. Insurance is checked and adds ₪25, but FairFlow missed the original choice.</p>
          <div className="advice"><b>Try it</b><p>Uncheck insurance and add it again. FairFlow can now observe your choice.</p></div>
        </> : <>
          <h3>Price unavailable</h3>
          <p>FairFlow could not determine whether this option costs extra.</p>
        </>}
        <button className="locate" onClick={() => document.getElementById(limitation.target)?.focus()}>Locate checkbox ↗</button>
      </> : restored && !changed ? <>
        <div className="badge clear">✓ &nbsp; No active findings</div>
        <h3>Choice restored</h3>
        <p>You selected insurance before reviewing the order. Returning to checkout kept your choice.</p>
      </> : <>
        <div className="badge clear">✓ &nbsp; No active findings</div>
        <h3>{selected ? 'Insurance added manually' : 'Insurance is off'}</h3>
        <p>{selected ? 'The buyer selected coverage. The same ₪125 total can come from a different choice.' : 'The buyer pays only the ticket price. Select insurance to see how the audit handles a manual choice.'}</p>
      </>}
    </section>
  </div>
}

function Journey({ scenario }: { scenario: Scenario }) {
  const [step, setStep] = useState<'start' | 'review' | 'return'>('start')
  if (step === 'review') return <section>
    <h2>Review order</h2>
    <p>General admission and ticket insurance · ₪125</p>
    <button className="locate" onClick={() => setStep('return')}>← Back to checkout</button>
  </section>
  return <Checkout scenario={scenario} restored={step === 'return'}
    onReview={() => setStep('review')} />
}

function CheckoutLab() {
  const [scenario, setScenario] = useState<Scenario>('Preselected')
  const [revision, reset] = useState(0)
  return <>
      <small>01 &nbsp; / &nbsp; CHECKOUT</small>
      <h1>Who added the extra?</h1>
      <p>Compare three scenarios. Toggle insurance and watch the audit update.</p>
      <div className="row toolbar">
        <div className="switch">{scenarios.map(value =>
          <button key={value} aria-pressed={scenario === value}
            onClick={() => setScenario(value)}>{value}</button>)}</div>
        <button onClick={() => reset(revision + 1)}>↺ &nbsp;Reset</button>
      </div>
      <Journey key={scenario + revision} scenario={scenario}/>
  </>
}

function App() {
  const [cookies, setCookies] = useState(true)
  return <>
    <header><div className="row"><b className="brand"><i>≋</i> FairFlow</b>
      <nav aria-label="Playground">
        <button aria-pressed={!cookies} onClick={() => setCookies(false)}>Checkout</button>
        <button aria-pressed={cookies} onClick={() => setCookies(true)}>Cookies</button>
      </nav>
    </div></header>
    <main>
      {cookies ? <Cookies/> : <CheckoutLab/>}
      <footer>Local simulation · One audit rule · No payment or data collection</footer>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)

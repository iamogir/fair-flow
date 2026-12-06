import React, { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { audit } from './core.ts'
import { observeExtras } from './dom.ts'
import './style.css'

function Checkout({ preselected, restored, onReview }: {
  preselected: boolean
  restored: boolean
  onReview: () => void
}) {
  const root = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(preselected || restored)
  const [changed, setChanged] = useState(false)
  const [findings, setFindings] = useState<ReturnType<typeof audit>>([])
  useLayoutEffect(() => {
    const section = root.current!
    const observer = observeExtras(section, new Map([['insurance', restored ? 'restored' : 'default']]))
    const scan = () => setFindings(audit(observer.snapshot()))
    scan()
    section.addEventListener('change', scan)
    return () => {
      section.removeEventListener('change', scan)
      observer.dispose()
    }
  }, [restored])
  const issue = findings[0]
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
      <label><input id="insurance" type="checkbox" data-extra="" defaultChecked={preselected || restored}
        onChange={event => { setSelected(event.target.checked); setChanged(true) }} />
        Ticket insurance <b>+₪25</b></label>
      <div className="row total"><b>Total</b><strong>₪{selected ? 125 : 100}</strong></div>
      {selected && !issue && <button className="locate" onClick={onReview}>Review order →</button>}
    </section>
    <section aria-live="polite">
      <div className="row"><h2>Live audit</h2><small>FF-001</small></div>
      {issue ? <>
        <div className="badge">● &nbsp; 1 finding</div>
        <h3>{issue.title}</h3>
        <p>Ticket insurance was already checked when checkout opened. It adds <b>₪{issue.evidence.priceAgorot / 100}</b> to the order.</p>
        <div className="advice"><b>Suggested fix</b><p>{issue.recommendation}</p></div>
        <button className="locate" onClick={() => document.getElementById(issue.target)?.focus()}>Locate checkbox ↗</button>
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

function Journey({ preselected }: { preselected: boolean }) {
  const [step, setStep] = useState<'start' | 'review' | 'return'>('start')
  if (step === 'review') return <section>
    <h2>Review order</h2>
    <p>General admission and ticket insurance · ₪125</p>
    <button className="locate" onClick={() => setStep('return')}>← Back to checkout</button>
  </section>
  return <Checkout preselected={preselected} restored={step === 'return'}
    onReview={() => setStep('review')} />
}

function App() {
  const [preselected, setPreselected] = useState(true)
  const [revision, reset] = useState(0)
  return <>
    <header><div className="row"><b className="brand"><i>≋</i> FairFlow</b><span>Playground</span></div></header>
    <main>
      <small>01 &nbsp; / &nbsp; CHECKOUT</small>
      <h1>Who added the extra?</h1>
      <p>Compare two checkouts. Toggle insurance and watch the audit update.</p>
      <div className="row toolbar">
        <div className="switch">{[true, false].map(value =>
          <button key={String(value)} aria-pressed={preselected === value}
            onClick={() => setPreselected(value)}>{value ? 'Preselected' : 'Opt-in'}</button>)}</div>
        <button onClick={() => reset(revision + 1)}>↺ &nbsp;Reset</button>
      </div>
      <Journey key={String(preselected) + revision} preselected={preselected}/>
      <footer>Local simulation · One rule checked · No payment or data collection</footer>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)

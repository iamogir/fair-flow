import React, { useLayoutEffect, useRef, useState } from 'react'
import { auditConsent } from './consent.ts'
import { readConsent } from './dom.ts'
import { highlight } from './overlay.ts'
import { createScanScheduler } from './scheduler.ts'

const variants = ['A · Equal', 'B · Subtle', 'C · Extra step'] as const
type Variant = typeof variants[number]

function ConsentDemo({ variant }: { variant: Variant }) {
  const dialog = useRef<HTMLElement>(null)
  const reject = useRef<HTMLButtonElement>(null)
  const removeHighlight = useRef<(() => void) | undefined>(undefined)
  const rescan = useRef<(() => void) | undefined>(undefined)
  const [screen, setScreen] = useState<'banner' | 'preferences' | 'accepted' | 'rejected'>('banner')
  const [result, setResult] = useState<ReturnType<typeof auditConsent>>({ kind: 'unknown' })
  useLayoutEffect(() => {
    // Retain the first-screen audit while the visitor explores the next step.
    if (screen !== 'banner') return
    const root = dialog.current!
    const scheduler = createScanScheduler(() => {
      const next = auditConsent(readConsent(root))
      if (next.kind !== 'locate') removeHighlight.current?.()
      setResult(next)
    })
    // Observe only the demo banner. The report and overlay are outside it.
    const sizes = new ResizeObserver(scheduler.schedule)
    function observeButtons() {
      sizes.disconnect()
      root.querySelectorAll('button').forEach(button => sizes.observe(button))
    }
    const mutations = new MutationObserver(records => {
      if (records.some(record => record.type === 'childList')) observeButtons()
      scheduler.schedule()
    })
    mutations.observe(root, { subtree: true, childList: true, attributes: true, characterData: true })
    observeButtons()
    rescan.current = scheduler.flush
    scheduler.flush()
    return () => {
      mutations.disconnect()
      sizes.disconnect()
      scheduler.cancel()
      rescan.current = undefined
      removeHighlight.current?.()
      removeHighlight.current = undefined
    }
  }, [screen])

  return <div className="grid">
    <section className="consent" ref={dialog} aria-label="Cookie banner">
      <small>DEMO SITE</small>
      {screen === 'banner' ? <>
        <h2>We use cookies</h2>
        <p>Essential cookies keep this site running. Optional cookies help us measure visits and tailor ads.</p>
        <div className="actions">
          <button data-action="accept" onClick={() => setScreen('accepted')}>Accept all</button>
          {variant === variants[2]
            ? <button data-action="manage" onClick={() => setScreen('preferences')}>Manage preferences</button>
            : <button ref={reject} data-action="reject" className={variant === variants[1] ? 'subtle' : ''}
                onClick={() => setScreen('rejected')}>Reject all</button>}
        </div>
      </> : screen === 'preferences' ? <>
        <h2>Cookie preferences</h2>
        <p>Reject optional cookies to keep only essential ones.</p>
        <div className="actions">
          <button onClick={() => setScreen('rejected')}>Reject all</button>
          <button onClick={() => setScreen('banner')}>Back</button>
        </div>
      </> : <div role="status">
        <h2>{screen === 'accepted' ? 'All cookies accepted' : 'Optional cookies rejected'}</h2>
        <p>This demo saved no cookies.</p>
        <button className="locate" onClick={() => setScreen('banner')}>Show banner again</button>
      </div>}
    </section>
    <section aria-live="polite">
      <div className="row"><h2>First-screen audit</h2><small>FF-002</small></div>
      {result.kind === 'clear' && <>
        <div className="badge clear">✓ No findings</div>
        <h3>Both choices are visible</h3>
        <p>Accepting and rejecting take one click each. Both buttons have comparable visual weight.</p>
      </>}
      {result.kind === 'locate' && <>
        <div className="badge limited">Visual hint</div>
        <h3>Looking for Reject all?</h3>
        <p>The accept button has {result.ratio.toFixed(1)} times the area of the refusal control. The refusal text is {result.fontSize}px.</p>
        {screen === 'banner' && <button className="locate" onClick={() => {
          removeHighlight.current?.()
          if (reject.current) removeHighlight.current = highlight(reject.current)
        }}>Highlight Reject all ↗</button>}
      </>}
      {result.kind === 'extra-step' && <>
        <div className="badge">● 1 finding</div>
        <h3>Rejecting takes an extra step</h3>
        <p>Accept all is on the first screen. To reject optional cookies, open Manage preferences and choose Reject all.</p>
        <div className="advice"><b>Suggested fix</b><p>Place Reject all beside Accept all on the first screen.</p></div>
      </>}
      {result.kind === 'unknown' && <p>Insufficient evidence to compare the choices.</p>}
      {screen === 'banner' && <button className="locate" onClick={() => rescan.current?.()}>Scan again</button>}
    </section>
  </div>
}

export function Cookies() {
  const [variant, setVariant] = useState<Variant>(variants[0])
  const [revision, reset] = useState(0)
  return <>
    <small>02 &nbsp; / &nbsp; COOKIE CONSENT</small>
    <h1>How easy is it to say no?</h1>
    <p>Compare three cookie banners. Try accepting or rejecting optional cookies.</p>
    <div className="row toolbar">
      <div className="switch">{variants.map(value =>
        <button key={value} aria-pressed={variant === value} onClick={() => setVariant(value)}>{value}</button>)}</div>
      <button onClick={() => reset(revision + 1)}>↺ &nbsp;Reset</button>
    </div>
    <ConsentDemo key={variant + revision} variant={variant}/>
  </>
}

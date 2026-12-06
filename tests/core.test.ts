import { test } from 'node:test'
import assert from 'node:assert/strict'
import { audit, type OptionSnapshot } from '../src/core.ts'

const extra: OptionSnapshot = {
  id: 'insurance', label: 'Insurance +₪25', priceAgorot: 2500,
  optional: true, initialChecked: true, checked: true, origin: 'default',
}

test('identifies only the preselected extra and preserves the evidence', () => {
  const { findings: results, limitations } = audit([{ ...extra, id: 'free', priceAgorot: 0 }, extra])
  assert.deepEqual(limitations, [])
  assert.equal(results.length, 1)
  assert.equal(results[0].rule, 'FF-001')
  assert.equal(results[0].target, 'insurance')
  assert.equal(results[0].evidence.priceAgorot, 2500)
})

const controls: Record<string, Partial<OptionSnapshot>> = {
  'manual opt-in': { initialChecked: false, origin: 'user' },
  'restored buyer choice on return': { origin: 'restored' },
  'manual choice after late start': { initialChecked: null, origin: 'user' },
  'unchecked after late start': { initialChecked: null, origin: 'unknown', checked: false },
  'free extra of unknown origin': { origin: 'unknown', priceAgorot: 0 },
  'initially unchecked': { initialChecked: false },
  'removed': { checked: false },
  'removed then reselected': { origin: 'user' },
  'required': { optional: false },
  'discount': { priceAgorot: -100 },
}
for (const [name, change] of Object.entries(controls)) {
  test('ignores ' + name, () => assert.deepEqual(audit([{ ...extra, ...change }]), {
    findings: [], limitations: [],
  }))
}

test('keeps missing evidence separate from findings in a mixed checkout', () => {
  const report = audit([
    extra,
    { ...extra, id: 'late', origin: 'unknown', initialChecked: null },
    { ...extra, id: 'unverified', origin: 'unknown' },
    { ...extra, id: 'missing', initialChecked: null },
    { ...extra, id: 'unpriced', priceAgorot: null },
    { ...extra, id: 'invalid', priceAgorot: NaN },
  ])
  assert.deepEqual(report.findings.map(item => item.target), ['insurance'])
  assert.deepEqual(report.limitations, [
    { target: 'late', reason: 'unknown-origin' },
    { target: 'unverified', reason: 'unknown-origin' },
    { target: 'missing', reason: 'unknown-origin' },
    { target: 'unpriced', reason: 'unknown-price' },
    { target: 'invalid', reason: 'unknown-price' },
  ])
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { audit, type OptionSnapshot } from '../src/core.ts'

const extra: OptionSnapshot = {
  id: 'insurance', label: 'Insurance +₪25', priceAgorot: 2500,
  optional: true, initialChecked: true, checked: true, origin: 'default',
}

test('identifies only the preselected extra and preserves the evidence', () => {
  const results = audit([{ ...extra, id: 'free', priceAgorot: 0 }, extra])
  assert.equal(results.length, 1)
  assert.equal(results[0].rule, 'FF-001')
  assert.equal(results[0].target, 'insurance')
  assert.equal(results[0].evidence.priceAgorot, 2500)
})

const controls: Record<string, Partial<OptionSnapshot>> = {
  'manual opt-in': { initialChecked: false, origin: 'user' },
  'restored buyer choice on return': { origin: 'restored' },
  'unknown origin': { origin: 'unknown' },
  'no baseline': { initialChecked: null },
  'initially unchecked': { initialChecked: false },
  'removed': { checked: false },
  'removed then reselected': { origin: 'user' },
  'required': { optional: false },
  'unknown amount': { priceAgorot: null },
  'discount': { priceAgorot: -100 },
  'invalid amount': { priceAgorot: NaN },
}
for (const [name, change] of Object.entries(controls)) {
  test('ignores ' + name, () => assert.deepEqual(audit([{ ...extra, ...change }]), []))
}

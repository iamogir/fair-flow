export type OptionSnapshot = {
  id: string
  label: string
  priceAgorot: number | null
  optional: boolean
  initialChecked: boolean | null
  checked: boolean
  origin: 'default' | 'user' | 'restored' | 'unknown'
}

type Limitation = {
  target: string
  reason: 'unknown-origin' | 'unknown-price'
}

export function audit(options: readonly OptionSnapshot[]) {
  const limitations: Limitation[] = []
  const findings = options.flatMap(option => {
    const amount = option.priceAgorot
    if (!option.optional || !option.checked || option.origin === 'user' ||
        option.origin === 'restored' || option.initialChecked === false) return []
    if (amount === null || !Number.isSafeInteger(amount)) {
      limitations.push({ target: option.id, reason: 'unknown-price' })
      return []
    }
    if (amount <= 0) return []
    if (option.origin === 'unknown' || option.initialChecked === null) {
      limitations.push({ target: option.id, reason: 'unknown-origin' })
      return []
    }
    return [{
      rule: 'FF-001',
      target: option.id,
      title: 'Preselected paid extra',
      evidence: { label: option.label, priceAgorot: amount, initialChecked: true },
      recommendation: 'Leave the box unchecked and let the buyer add coverage.',
    }]
  })
  return { findings, limitations }
}

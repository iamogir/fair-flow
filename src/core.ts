export type OptionSnapshot = {
  id: string
  label: string
  priceAgorot: number | null
  optional: boolean
  initialChecked: boolean | null
  checked: boolean
  origin: 'default' | 'user' | 'restored' | 'unknown'
}

export function audit(options: readonly OptionSnapshot[]) {
  return options.flatMap(option => {
    const amount = option.priceAgorot
    if (!option.optional || !option.initialChecked || !option.checked ||
        option.origin !== 'default' || amount === null || !Number.isSafeInteger(amount) || amount <= 0) {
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
}

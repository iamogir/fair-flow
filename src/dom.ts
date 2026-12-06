import type { OptionSnapshot } from './core.ts'

// Controlled fixture format: an optional extra with an explicit ILS surcharge.
// Capture the first render once. A later checked state cannot establish the default.
export function observeExtras(root: HTMLElement, origins: ReadonlyMap<string, OptionSnapshot['origin']>) {
  const controls = Array.from(root.querySelectorAll<HTMLInputElement>(
    'input[type="checkbox"][data-extra]'
  )).map(input => {
    const initialChecked = input.checked
    let origin = origins.get(input.id) ?? 'unknown'
    const onChange = () => { origin = 'user' }
    input.addEventListener('change', onChange)
    return {
      read(): OptionSnapshot {
        const label = input.labels?.[0]?.innerText.trim() ?? ''
        const price = label.match(/\+₪(\d+)$/)
        return {
          id: input.id, label, initialChecked, origin,
          checked: input.checked,
          optional: !input.required && !input.disabled,
          priceAgorot: price ? Number(price[1]) * 100 : null,
        }
      },
      dispose: () => input.removeEventListener('change', onChange),
    }
  })
  return {
    snapshot: () => controls.map(control => control.read()),
    dispose: () => controls.forEach(control => control.dispose()),
  }
}

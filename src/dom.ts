import type { OptionSnapshot } from './core.ts'
import type { ConsentSnapshot } from './consent.ts'

export function readConsent(dialog: HTMLElement): ConsentSnapshot {
  function measure(action: string) {
    const element = dialog.querySelector<HTMLElement>(`[data-action="${action}"]`)
    if (!element || element.matches(':disabled')) return
    const style = getComputedStyle(element)
    const { width, height } = element.getBoundingClientRect()
    if (!width || !height || style.visibility !== 'visible' || style.opacity === '0') return
    return { area: width * height, fontSize: parseFloat(style.fontSize) }
  }
  return { accept: measure('accept'), reject: measure('reject'), manage: measure('manage') }
}

// Controlled fixture format: an optional extra with an explicit ILS surcharge.
// Capture the first render once. A later checked state cannot establish the default.
export function observeExtras(root: HTMLElement, origins: ReadonlyMap<string, OptionSnapshot['origin']>) {
  const controls = Array.from(root.querySelectorAll<HTMLInputElement>(
    'input[type="checkbox"][data-extra]'
  )).map(input => {
    let origin = origins.get(input.id) ?? 'unknown'
    const initialChecked = origin === 'unknown' ? null : input.checked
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

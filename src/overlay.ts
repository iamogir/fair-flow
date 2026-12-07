// Only the active highlight needs geometry updates. A layout shift can move
// the target without resizing it or firing a scroll event.
export function highlight(target: HTMLElement) {
  const host = document.createElement('fairflow-overlay')
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText = 'all: initial; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647'
  const frame = document.createElement('div')
  frame.style.cssText = `
    position: absolute; pointer-events: none; border-radius: 9px;
    outline: 3px solid #6045ce; outline-offset: 4px;
    box-shadow: 0 0 0 4px #ffdf70;
  `
  host.attachShadow({ mode: 'open' }).append(frame)
  document.body.append(host)

  let previous = ''
  let tick = 0
  function dispose() {
    cancelAnimationFrame(tick)
    target.removeEventListener('blur', dispose)
    target.removeEventListener('keydown', onKey)
    host.remove()
  }
  function onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') dispose()
  }
  function align() {
    if (!target.isConnected || document.activeElement !== target) return dispose()
    const { left, top, width, height } = target.getBoundingClientRect()
    const geometry = [left, top, width, height].join(',')
    if (geometry !== previous) {
      previous = geometry
      frame.hidden = !width || !height
      frame.style.transform = `translate(${left}px, ${top}px)`
      frame.style.width = width + 'px'
      frame.style.height = height + 'px'
    }
    tick = requestAnimationFrame(align)
  }
  target.focus()
  target.addEventListener('blur', dispose)
  target.addEventListener('keydown', onKey)
  align()
  return dispose
}

export function createScanScheduler(scan: () => void) {
  let idle: ReturnType<typeof setTimeout> | undefined
  let deadline: ReturnType<typeof setTimeout> | undefined

  function cancel() {
    clearTimeout(idle)
    clearTimeout(deadline)
    idle = deadline = undefined
  }

  function flush() {
    cancel()
    scan()
  }

  function schedule() {
    clearTimeout(idle)
    idle = setTimeout(flush, 300)
    deadline ??= setTimeout(flush, 2000)
  }

  return { schedule, flush, cancel }
}

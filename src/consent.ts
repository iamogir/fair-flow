type Control = { area: number; fontSize: number }

export type ConsentSnapshot = {
  accept?: Control
  reject?: Control
  manage?: Control
}

// Demo thresholds, not a compliance standard. Require two visual signals.
export function auditConsent({ accept, reject, manage }: ConsentSnapshot) {
  if (!accept?.area) return { kind: 'unknown' } as const
  if (!reject?.area) {
    return manage?.area ? { kind: 'extra-step' } as const : { kind: 'unknown' } as const
  }
  const ratio = accept.area / reject.area
  if (ratio >= 2 && reject.fontSize <= accept.fontSize * 0.85) {
    return { kind: 'locate', ratio, fontSize: reject.fontSize } as const
  }
  return { kind: 'clear' } as const
}

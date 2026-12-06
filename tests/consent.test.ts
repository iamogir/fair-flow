import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auditConsent } from '../src/consent.ts'

const accept = { area: 6000, fontSize: 16 }
const small = { area: 1500, fontSize: 12 }

test('A: equally prominent choices need no intervention', () => {
  assert.equal(auditConsent({ accept, reject: accept }).kind, 'clear')
})

test('B: offer help locating the smaller refusal control', () => {
  assert.deepEqual(auditConsent({ accept, reject: small }), {
    kind: 'locate', ratio: 4, fontSize: 12,
  })
})

test('a size difference alone is insufficient', () => {
  assert.equal(auditConsent({ accept, reject: { ...small, fontSize: 16 } }).kind, 'clear')
  assert.equal(auditConsent({ accept, reject: { ...accept, fontSize: 12 } }).kind, 'clear')
})

test('C: preferences replace a direct refusal on the first screen', () => {
  assert.equal(auditConsent({ accept, manage: accept }).kind, 'extra-step')
  assert.equal(auditConsent({ accept, manage: accept, reject: accept }).kind, 'clear')
})

test('missing context does not imply obstruction', () => {
  assert.equal(auditConsent({ accept }).kind, 'unknown')
  assert.equal(auditConsent({ manage: accept, reject: small }).kind, 'unknown')
})

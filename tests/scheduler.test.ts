import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createScanScheduler } from '../src/scheduler.ts'

test('a quiet period triggers one scan and cancels the deadline', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scan = t.mock.fn()
  const queue = createScanScheduler(scan)
  queue.schedule()
  t.mock.timers.tick(200)
  queue.schedule()
  t.mock.timers.tick(299)
  assert.equal(scan.mock.callCount(), 0)
  t.mock.timers.tick(1)
  assert.equal(scan.mock.callCount(), 1)
  t.mock.timers.tick(2000)
  assert.equal(scan.mock.callCount(), 1)
})

test('continuous changes hit the original deadline, then a fresh cycle starts', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scan = t.mock.fn()
  const queue = createScanScheduler(scan)
  for (let i = 0; i < 10; i++) {
    queue.schedule()
    assert.equal(scan.mock.callCount(), 0)
    t.mock.timers.tick(200)
  }
  assert.equal(scan.mock.callCount(), 1)
  queue.schedule()
  t.mock.timers.tick(300)
  assert.equal(scan.mock.callCount(), 2)
})

test('manual scan and cleanup leave no callbacks behind', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scan = t.mock.fn()
  const queue = createScanScheduler(scan)
  queue.schedule()
  queue.flush()
  assert.equal(scan.mock.callCount(), 1)
  queue.schedule()
  queue.cancel()
  t.mock.timers.tick(3000)
  assert.equal(scan.mock.callCount(), 1)
})

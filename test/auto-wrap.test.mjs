/**
 * DOC-29 global auto wrap: the plugin switch must press the host's own
 * per-tab wrap button in both directions, apply the choice to previews opened
 * later, and leave an individual tab's later toolbar choice alone.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '74-auto-wrap.js'), 'utf8')
const SELECTOR = '[data-textpreview-tool="wrap"]'

class FakeElement {
  constructor(pressed) {
    this.wrap = pressed !== undefined
    this.pressed = pressed === true
    this.clicks = 0
  }
  getAttribute(name) {
    return name === 'aria-pressed' && this.wrap === true ? String(this.pressed) : null
  }
  click() { this.clicks += 1; this.pressed = !this.pressed }
  matches(selector) { return this.wrap === true && selector === SELECTOR }
  querySelector() { return null }
}

function makeHarness(initial = []) {
  const controls = [...initial]
  const timers = new Map()
  let sequence = 0
  let want = true
  const storeListeners = new Set()
  const tabListeners = new Set()
  let observer

  class FakeMutationObserver {
    constructor(callback) { this.callback = callback; observer = this }
    observe(target, options) { this.target = target; this.options = options }
    disconnect() { this.disconnected = true }
  }

  const document = { body: new FakeElement(), querySelectorAll: () => controls }
  const ctx = { sidebarRight: { openTabs: { subscribe: fn => { tabListeners.add(fn); return () => tabListeners.delete(fn) } } } }
  const getSnapshot = () => ({ features: { autoWrap: want } })
  const subscribe = fn => { storeListeners.add(fn); return () => storeListeners.delete(fn) }
  const setTimeoutStub = (fn, ms) => { sequence += 1; timers.set(sequence, { fn, ms }); return sequence }
  const clearTimeoutStub = id => { timers.delete(id) }
  const api = new Function(
    'getSnapshot', 'subscribe', 'ctx', 'document', 'MutationObserver', 'setTimeout', 'clearTimeout', 'Element',
    `${source}\nreturn { autoWrapAlign, autoWrapSync, autoWrapSchedule, installAutoWrapFeature }`,
  )(getSnapshot, subscribe, ctx, document, FakeMutationObserver, setTimeoutStub, clearTimeoutStub, FakeElement)

  return {
    api, controls, document, storeListeners, tabListeners, timers,
    observer: () => observer,
    runTimers() { const pending = [...timers.values()]; timers.clear(); for (const item of pending) item.fn() },
    setAutoWrap(value) { want = value; for (const fn of [...storeListeners]) fn() },
  }
}

test('autoWrapAlign only presses a host wrap button whose aria-pressed disagrees', () => {
  const h = makeHarness()
  const on = new FakeElement(true)
  assert.equal(h.api.autoWrapAlign(on, true), false)
  assert.equal(on.clicks, 0)

  assert.equal(h.api.autoWrapAlign(on, false), true)
  assert.equal(on.clicks, 1)
  assert.equal(on.pressed, false)
  assert.equal(h.api.autoWrapAlign(on, false), false)

  const unknown = new FakeElement()
  assert.equal(h.api.autoWrapAlign(unknown, true), false, 'a control without a readable state must not be pressed')
})

test('the global switch applies to current previews, later previews and both directions', () => {
  const first = new FakeElement(true)
  const second = new FakeElement(false)
  const h = makeHarness([first, second])
  h.api.installAutoWrapFeature()
  h.runTimers()
  assert.equal(first.clicks, 0, 'already wrapped control stays untouched')
  assert.equal(second.clicks, 1, 'host default-on wrap is turned on for a mismatched control')
  assert.equal(second.pressed, true)

  // A preview opened while the switch is on follows it too.
  const later = new FakeElement(false)
  h.controls.push(later)
  h.api.autoWrapSchedule()
  h.runTimers()
  assert.equal(later.pressed, true)

  // Turning the global switch off must actually press every host button off.
  h.setAutoWrap(false)
  h.runTimers()
  assert.deepEqual(h.controls.map(control => control.pressed), [false, false, false])

  // A new preview defaults to host wrap-on; the off switch aligns it to off.
  const newest = new FakeElement(true)
  h.controls.push(newest)
  h.api.autoWrapSchedule()
  h.runTimers()
  assert.equal(newest.pressed, false)

  // Turning the switch back on presses every seen control on again.
  h.setAutoWrap(true)
  h.runTimers()
  assert.deepEqual(h.controls.map(control => control.pressed), [true, true, true, true])
})

test('a per-tab wrap choice stays when another preview opens; the observer catches new controls', () => {
  const one = new FakeElement(true)
  const h = makeHarness([one])
  h.api.installAutoWrapFeature()
  h.runTimers()
  // The reader presses the host toolbar button on this single tab (host state flips).
  one.pressed = false
  h.api.autoWrapSchedule()
  h.runTimers()
  assert.equal(one.pressed, false, 'a seen control is not re-pressed on later preview additions')

  assert.equal(h.observer().options.subtree, true)
  assert.equal(h.observer().options.childList, true)
  assert.equal(h.observer().target, h.document.body)
  assert.equal(h.storeListeners.size, 1)
  assert.equal(h.tabListeners.size, 1)

  const added = new FakeElement(true)
  h.controls.push(added)
  h.observer().callback([{ addedNodes: [added] }])
  assert.equal(h.timers.size, 1, 'added host wrap controls schedule one pass')
  h.runTimers()
  assert.equal(added.pressed, true, 'the new control already matches the on switch')
})

test('the auto-wrap installer disposes its observer and subscriptions', () => {
  const h = makeHarness()
  const dispose = h.api.installAutoWrapFeature()
  h.runTimers()
  dispose()
  assert.equal(h.observer().disconnected, true)
  assert.equal(h.storeListeners.size, 0)
  assert.equal(h.tabListeners.size, 0)
  assert.equal(h.timers.size, 0)
})

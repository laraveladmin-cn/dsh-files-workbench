/**
 * Fold-gutter arrow state. CodeMirror replaces the marker node on a state
 * change, so a persistent-node transition cannot animate the toggle; the
 * replacement node carries an explicit open/closed direction and a one-shot
 * keyframe when it was created by a fold/unfold transaction.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  FOLD_ARROW_ANIMATION_MS, FOLD_ARROW_STYLE, foldArrowMarkerState,
} from '../src/fold/core.js'

test('fold arrows distinguish expanded/down and collapsed/right states', () => {
  assert.equal(foldArrowMarkerState(true, false).open, 'true')
  assert.equal(foldArrowMarkerState(false, false).open, 'false')
  assert.equal('animation' in foldArrowMarkerState(true, false), false)
  assert.equal('animation' in foldArrowMarkerState(false, false), false)
})

test('fold arrows animate from the previous direction in both toggle directions', () => {
  assert.equal(foldArrowMarkerState(false, true).animation, 'collapse')
  assert.equal(foldArrowMarkerState(true, true).animation, 'expand')
})

test('fold arrow motion is a short 90-degree rotation and honors reduced motion', () => {
  assert.equal(FOLD_ARROW_ANIMATION_MS, 150)
  assert.ok(FOLD_ARROW_ANIMATION_MS >= 120 && FOLD_ARROW_ANIMATION_MS <= 180)
  assert.match(FOLD_ARROW_STYLE, /to\{transform:rotate\(-90deg\)\}/, 'CSS positive rotation would point down-left; use -90deg for right')
  assert.match(FOLD_ARROW_STYLE, /\[data-open="false"\]\{transform:rotate\(-90deg\)\}/)
  assert.match(FOLD_ARROW_STYLE, /animation:dsh-fw-fold-arrow-collapse 150ms/)
  assert.match(FOLD_ARROW_STYLE, /animation:dsh-fw-fold-arrow-expand 150ms/)
  assert.match(FOLD_ARROW_STYLE, /cubic-bezier\(\.4,0,\.2,1\)/)
  assert.match(FOLD_ARROW_STYLE, /@media \(prefers-reduced-motion:reduce\)/)
  assert.match(FOLD_ARROW_STYLE, /animation:none!important/)
})

test('the shared editor routes fold toggles through the animated marker DOM', () => {
  const core = readFileSync(new URL('../src/fold/core.js', import.meta.url), 'utf8')
  assert.match(core, /foldGutter\(\{ markerDOM: foldGutterMarker \}\)/)
  assert.match(core, /effect\.is\(foldEffect\) \|\| effect\.is\(unfoldEffect\)/)
  assert.match(core, /pendingFoldArrowAnimation = true/)
  assert.ok(!core.includes("openText: '⌄', closedText: '⌄'"), 'both states must no longer share an identical static glyph')
})

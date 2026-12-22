/**
 * All-fold button state for the shared CodeMirror core. The helper mirrors
 * CodeMirror's foldAll scan over the outermost foldable ranges, so it must
 * report "nothing left to collapse" after folding every top-level range and
 * "nothing left to expand" when no fold remains.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EditorState } from '@codemirror/state'
import { codeFolding, foldEffect, foldService, unfoldEffect } from '@codemirror/language'
import { foldStateSummary } from '../src/fold/core.js'

const DOC = ['{', '  "a": {', '    "b": 1', '  },', '  "c": [', '    1', '  ]', '}'].join('\n')

function fixture() {
  const lines = DOC.split('\n')
  const startOf = line => lines.slice(0, line - 1).reduce((total, text) => total + text.length + 1, 0)
  const byLine = new Map()
  const add = (startLine, endLine) => {
    byLine.set(startLine, { from: startOf(startLine) + 1, to: startOf(endLine) + lines[endLine - 1].length - 1 })
  }
  add(1, 8)
  add(2, 4)
  add(5, 7)
  const service = foldService.of((state, lineStart) => byLine.get(state.doc.lineAt(lineStart).number) ?? null)
  let state = EditorState.create({ doc: DOC, extensions: [codeFolding(), service] })
  const apply = effect => { state = state.update({ effects: effect }).state }
  return { byLine, get state() { return state }, fold: line => apply(foldEffect.of(byLine.get(line))), unfold: line => apply(unfoldEffect.of(byLine.get(line))) }
}

test('fold state summary tracks the all-fold buttons through folds and unfolds', () => {
  const editor = fixture()
  assert.deepEqual(foldStateSummary(editor.state), { canExpandAll: false, canCollapseAll: true, foldedCount: 0 })

  editor.fold(2)
  assert.deepEqual(foldStateSummary(editor.state), { canExpandAll: true, canCollapseAll: true, foldedCount: 1 })

  editor.fold(5)
  assert.equal(foldStateSummary(editor.state).canCollapseAll, true, 'the root is still foldable')

  editor.fold(1)
  assert.deepEqual(foldStateSummary(editor.state), { canExpandAll: true, canCollapseAll: false, foldedCount: 3 })

  editor.unfold(1)
  assert.equal(foldStateSummary(editor.state).canCollapseAll, true, 'unfolding the root exposes the inner folds again')

  editor.unfold(2)
  editor.unfold(5)
  assert.deepEqual(foldStateSummary(editor.state), { canExpandAll: false, canCollapseAll: true, foldedCount: 0 })
})

test('fold state summary reports nothing to fold for a document without foldable ranges', () => {
  const state = EditorState.create({
    doc: 'plain text\nwithout folds\n',
    extensions: [codeFolding(), foldService.of(() => null)],
  })
  assert.deepEqual(foldStateSummary(state), { canExpandAll: false, canCollapseAll: false, foldedCount: 0 })
  assert.deepEqual(foldStateSummary(EditorState.create({ doc: '{}' })), { canExpandAll: false, canCollapseAll: false, foldedCount: 0 })
})

test('a single-line fold is counted once and makes collapse-all unavailable', () => {
  const text = '{"a":{"b":1}}'
  const range = { from: 1, to: text.length - 1 }
  let state = EditorState.create({
    doc: text,
    extensions: [codeFolding(), foldService.of(() => range)],
  })
  assert.equal(foldStateSummary(state).canCollapseAll, true)
  state = state.update({ effects: foldEffect.of(range) }).state
  assert.deepEqual(foldStateSummary(state), { canExpandAll: true, canCollapseAll: false, foldedCount: 1 })
  state = state.update({ effects: unfoldEffect.of(range) }).state
  assert.equal(foldStateSummary(state).canCollapseAll, true)
})

/**
 * Vue template fallback helpers: tag → identifier and offset math.
 *
 * The end-to-end tag resolver lives in `host/vue-sfc.js` and borrows the
 * project's own `@vue/compiler-sfc`; these tests pin the pure parts so a
 * malformed tag or an off-by-one line offset cannot regress silently.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { componentIdentifier, isVueFile, offsetAt, positionAt } from '../host/vue-sfc.js'

test('component tags become the identifier the script imports', () => {
  assert.equal(componentIdentifier('AdminDetail'), 'AdminDetail')
  assert.equal(componentIdentifier('admin-detail'), 'AdminDetail')
  assert.equal(componentIdentifier('crud_form-groupCard'), 'CrudFormGroupCard')
  assert.equal(componentIdentifier(''), '')
})

test('UTF-16 offsets round-trip through line/character positions', () => {
  const source = '<template>\n  <Hello />\n</template>\n'
  const offset = offsetAt(source, 1, 4)
  assert.equal(offset, '<template>\n'.length + 4)
  assert.deepEqual(positionAt(source, offset), { line: 1, character: 4 })
  assert.equal(offsetAt(source, 99, 0), -1)
})

test('only .vue paths take the template fallback', () => {
  assert.equal(isVueFile('/tmp/App.vue'), true)
  assert.equal(isVueFile('/tmp/App.VUE'), true)
  assert.equal(isVueFile('/tmp/App.ts'), false)
  assert.equal(isVueFile(undefined), false)
})

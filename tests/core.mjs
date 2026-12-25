import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { turn } = core
test('IsoSprout · turn', () => {
  const a = [0, 1, 2, 3]
  assert.deepEqual(turn(a, 2), [2, 0, 3, 1])
  assert.deepEqual(turn(turn(turn(turn(a, 2), 2), 2), 2), a)
})

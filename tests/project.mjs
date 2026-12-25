import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'

const { parseProject, serializeProject, readProject, flatSea, maxBytes } = core
const cells = Array.from({ length: 81 }, (_, i) => [i % 8, i % 6])
const project = { format: 'IsoSprout', version: 1, size: 9, cells }
const json = JSON.stringify(project)

test('v1 round-trips all heights and materials, including painted water', async () => {
  assert.deepEqual(JSON.parse(serializeProject(cells)), project)
  assert.deepEqual(parseProject(json), cells)
  assert.deepEqual(await readProject(new Blob([json])), cells)
  assert.deepEqual(await readProject(new Blob(['\ufeff', json])), cells)
})

test('rejects unrelated data, unsupported versions and wrong grid sizes', () => {
  for (const input of [undefined, '', '[', 'null', '{}', '[]', '<svg/>', 2, project])
    assert.throws(() => parseProject(input), /badFile/)
  for (const patch of [{ format: 'other' }, { format: undefined }, { html: '<svg/>' }])
    assert.throws(() => parseProject(JSON.stringify({ ...project, ...patch })), /badFile/)
  for (const version of [0, 2, 1.2, '1', null, undefined])
    assert.throws(() => parseProject(JSON.stringify({ ...project, version })), /badVersion/)
  for (const size of [8, 10, '9', [9, 9], undefined])
    assert.throws(() => parseProject(JSON.stringify({ ...project, size })), /badGrid/)
  for (const grid of [cells.slice(1), [...cells, [0, 3]], {}, 'grid', undefined]) {
    assert.throws(() => parseProject(JSON.stringify({ ...project, cells: grid })), /badGrid/)
    assert.throws(() => serializeProject(grid), /badGrid/)
  }
})

test('each pair must contain exactly two in-range integers, without coercion', () => {
  for (const cell of [
    null, {}, [], [0], [1, 2, 3], '0,1', [0, false], [null, 0], ['1', 0],
    [1, '1'], [1, 1.5], [1.5, 1], [-1, 0], [8, 0], [7, 6], [7, -1],
    [0, {}], [0, []], [0, NaN], [Infinity, 2], [0, '<script>'],
  ]) {
    const grid = flatSea()
    grid[80] = cell
    assert.throws(() => parseProject(JSON.stringify({ ...project, cells: grid })), /badCell/)
    assert.throws(() => serializeProject(grid), /badCell/)
  }
})

test('checks byte length before reading and enforces an inclusive 64 KiB limit', async () => {
  assert.equal(maxBytes, 65536)
  const atLimit = json.padEnd(maxBytes)
  assert.deepEqual(await readProject(new Blob([atLimit])), cells)
  assert.throws(() => parseProject(atLimit + ' '), /tooLarge/)
  assert.throws(() => parseProject('海'.repeat(22000)), /tooLarge/)
  let called = false
  await assert.rejects(readProject({
    size: maxBytes + 1,
    arrayBuffer() { called = true },
  }), /tooLarge/)
  assert.equal(called, false)
})

test('malformed UTF-8, missing data and a read error are recoverable', async () => {
  const model = core.createHistory()
  model.replace(flatSea())
  model.replace(cells)
  model.undo()
  const before = model.cells
  for (const file of [
    new Blob([new Uint8Array([0xff]), json]),
    new Blob([]),
    new Blob([json.slice(0, -1)]),
    { size: 50, arrayBuffer() { throw new Error('unavailable') } },
  ]) {
    await assert.rejects(async () => model.replace(await readProject(file)), /readFailed|badFile/)
    assert.equal(model.cells, before)
    assert.ok(model.canUndo && model.canRedo)
  }
  assert.ok(model.replace(await readProject(new Blob([json]))))
  assert.deepEqual(model.cells, cells)
  assert.ok(model.undo())
  assert.deepEqual(model.cells, before)
})

import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'

const {
  island, flatSea, moveCell, pickCorner, rectangle, previewBatch, editCell,
  turn, turnIndex, createHistory, serializeProject, parseProject,
} = core

const coral = { action: 'level', height: 2, material: 4 }
const blocks = grid => grid.reduce((total, [h]) => total + h, 0)

test('two keyboard picks include both corners and the third starts over', () => {
  const start = moveCell(0, 'ArrowRight')
  const pending = pickCorner([], start)
  assert.equal(previewBatch(island(), pending, coral), null)
  const corners = pickCorner(pending, moveCell(start, 'ArrowDown'))
  assert.deepEqual(corners, [1, 10])
  assert.deepEqual(rectangle(...corners), { width: 1, height: 2, indices: [1, 10] })
  assert.deepEqual(pickCorner(corners, 80), [80])
  assert.deepEqual(rectangle(80, 80).indices, [80])
  assert.deepEqual(rectangle(18, 2).indices, [0, 1, 2, 9, 10, 11, 18, 19, 20])
  assert.equal(rectangle(72, 8).indices.length, 81)
})

test('every pair of corners gives the same tiles in either order and after rotation', () => {
  for (let a = 0; a < 81; a++) {
    for (let b = 0; b < 81; b++) {
      const area = rectangle(a, b)
      assert.deepEqual(area, rectangle(b, a))
      const turned = rectangle(turnIndex(a), turnIndex(b))
      assert.equal(turned.width, area.height)
      assert.equal(turned.height, area.width)
      assert.deepEqual(turned.indices, area.indices.map(turnIndex).sort((x, y) => x - y))
    }
  }
})

test('rotation keeps a pending corner or a whole selection on the same terrain', () => {
  const grid = island()
  const corners = [0, 11]
  const rotated = corners.map(turnIndex)
  assert.deepEqual(rotated, [8, 25])
  assert.deepEqual(rectangle(...rotated).indices, [7, 8, 16, 17, 25, 26])
  assert.deepEqual(previewBatch(turn(grid), rotated, coral).cells,
    turn(previewBatch(grid, corners, coral).cells))
  const symmetric = flatSea()
  assert.deepEqual(previewBatch(turn(symmetric), rotated, coral).cells,
    turn(previewBatch(symmetric, corners, coral).cells))
  assert.deepEqual(rotated.map(turnIndex).map(turnIndex).map(turnIndex), corners)
})

test('build, lower and paint match individual edits including caps and painted water', () => {
  const grid = Array.from({ length: 81 }, (_, i) => [i % 8, i % 6])
  for (const action of ['raise', 'lower', 'paint']) {
    const plan = previewBatch(grid, [0, 80], { action, material: 4 })
    let changed = 0
    grid.forEach((tile, i) => {
      const expected = editCell(grid, i, action, 4)[i]
      assert.deepEqual(plan.cells[i], expected)
      if (tile !== expected) changed++
    })
    assert.equal(plan.changed, changed)
  }
  const first = previewBatch(grid, [0, 7], { action: 'lower', material: 1 })
  assert.deepEqual(first.cells.slice(0, 3), [[0, 0], [0, 3], [1, 2]])
  assert.equal(first.changed, 7)
  const second = previewBatch(grid, [7, 0], { action: 'raise', material: 2 })
  assert.deepEqual(second.cells[7], [7, 1])
  assert.equal(second.changed, 7)
})

test('level replaces even equal-height materials, 0 floods and 7 is allowed', () => {
  const grid = flatSea()
  grid[0] = [2, 2]
  grid[1] = [2, 4]
  grid[2] = [0, 0]
  const plan = previewBatch(grid, [0, 2], coral)
  assert.deepEqual(plan.cells.slice(0, 3), [[2, 4], [2, 4], [2, 4]])
  assert.equal(plan.changed, 2)
  const flooded = previewBatch(grid, [0, 80], { ...coral, height: 0 })
  assert.deepEqual(flooded.cells, flatSea())
  assert.equal(flooded.changed, 3)
  const max = previewBatch(grid, [0, 80], { ...coral, height: 7 })
  assert.equal(blocks(max.cells), 567)
  assert.equal(max.changed, 81)
  assert.deepEqual(grid.slice(0, 3), [[2, 2], [2, 4], [0, 0]])
})

test('preview is disposable, applying the sample rectangle is one history step and v1 data only', () => {
  const editor = createHistory()
  const before = serializeProject(editor.cells)
  assert.equal(blocks(editor.cells), 103)
  const plan = previewBatch(editor.cells, [0, 20], coral)
  assert.equal(serializeProject(editor.cells), before)
  assert.equal(editor.canUndo, false)
  assert.equal(editor.revision, 0)
  assert.equal(plan.changed, 9)
  assert.ok(editor.replace(plan.cells))
  assert.equal(editor.revision, 1)
  assert.equal(blocks(editor.cells), 117)
  const after = serializeProject(editor.cells)
  const expected = island()
  for (const i of [0, 1, 2, 9, 10, 11, 18, 19, 20]) expected[i] = [2, 4]
  assert.deepEqual(JSON.parse(after), { format: 'IsoSprout', version: 1, size: 9, cells: expected })
  assert.deepEqual(parseProject(after), expected)
  assert.ok(editor.undo())
  assert.equal(serializeProject(editor.cells), before)
  assert.equal(editor.canUndo, false)
  assert.ok(editor.redo())
  assert.equal(serializeProject(editor.cells), after)
  assert.equal(editor.canRedo, false)
})

test('discarded, invalid and unchanged plans do not consume history or erase redo', () => {
  const editor = createHistory(flatSea())
  editor.replace(island())
  editor.undo()
  const before = editor.cells
  const revision = editor.revision
  previewBatch(before, [0, 80], coral)
  for (const i of [-1, 81, null, 1.5, '2', undefined, NaN]) {
    assert.deepEqual(pickCorner([5], i), [5])
    assert.equal(rectangle(i, 0), null)
    assert.equal(previewBatch(before, [0, i], coral), null)
  }
  for (const corners of [null, [], [1], [0, 1, 2], '12'])
    assert.equal(previewBatch(before, corners, coral), null)
  for (const patch of [
    { height: 8 }, { height: -1 }, { height: 3.5 }, { height: '2' },
    { height: NaN }, { material: 6 }, { material: -1 }, { action: 'invalid' },
  ]) assert.equal(previewBatch(before, [0, 80], { ...coral, ...patch }), null)
  for (const options of [
    { ...coral, height: 0 }, { action: 'lower', material: 4 }, { action: 'paint', material: 3 },
  ]) {
    const plan = previewBatch(before, [0, 80], options)
    assert.equal(plan.changed, 0)
    assert.equal(editor.replace(plan.cells), false)
  }
  assert.equal(editor.cells, before)
  assert.equal(editor.revision, revision)
  assert.equal(editor.canUndo, false)
  assert.ok(editor.canRedo)
  editor.replace(previewBatch(before, [1, 2], coral).cells)
  assert.equal(editor.canRedo, false)
})

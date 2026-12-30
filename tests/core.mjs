import assert from 'node:assert/strict'
import test from 'node:test'
import core from '../core.js'
const { turn } = core
test('IsoSprout · turn', () => {
  const a = [0, 1, 2, 3]
  assert.deepEqual(turn(a, 2), [2, 0, 3, 1])
  assert.deepEqual(turn(turn(turn(turn(a, 2), 2), 2), 2), a)
})

const { island, flatSea, editCell, moveCell, createHistory } = core

test('the original island has 103 blocks and four turns restore the full grid', () => {
  const cells = island()
  assert.equal(cells.length, 81)
  assert.equal(cells.reduce((sum, [h]) => sum + h, 0), 103)
  assert.deepEqual(turn(turn(turn(turn(cells)))), cells)
  const reef = flatSea()
  reef[0] = [7, 4]
  assert.deepEqual(turn(reef)[8], [7, 4])
  assert.deepEqual(reef[1], [0, 3])
})

test('build, paint and lower respect the height limits and sea level', () => {
  const start = flatSea()
  let grid = editCell(start, 0, 'paint', 1)
  assert.deepEqual(grid[0], [0, 1])
  assert.deepEqual(start[0], [0, 3])
  assert.equal(editCell(grid, 0, 'lower', 0), grid)
  for (let h = 1; h <= 7; h++) {
    grid = editCell(grid, 0, 'raise', 4)
    assert.deepEqual(grid[0], [h, 4])
  }
  assert.equal(editCell(grid, 0, 'raise', 0), grid)
  assert.equal(editCell(grid, 0, 'paint', 4), grid)
  grid = editCell(grid, 0, 'paint', 5)
  assert.deepEqual(grid[0], [7, 5])
  for (let h = 6; h >= 0; h--) {
    grid = editCell(grid, 0, 'lower', 4)
    assert.deepEqual(grid[0], [h, h ? 5 : 3])
  }
  assert.deepEqual(grid, start)
})

test('sampling reuses the committed tile in an area preview without touching redo', () => {
  const editor = createHistory()
  editor.replace(flatSea())
  editor.undo()
  const before = core.serializeProject(editor.cells)
  const revision = editor.revision
  const sample = core.sampleTile(editor.cells, 40)
  assert.deepEqual(sample, { height: 5, material: 5 })
  const preview = core.previewBatch(editor.cells, [0, 10], { action: 'level', ...sample })
  assert.equal(preview.changed, 4)
  assert.equal(preview.cells.reduce((sum, [h]) => sum + h, 0), 123)
  assert.deepEqual(core.sampleTile(editor.cells, 0), { height: 0, material: 3 })
  assert.equal(core.serializeProject(editor.cells), before)
  assert.equal(editor.revision, revision)
  assert.equal(editor.canUndo, false)
  assert.ok(editor.redo())
  assert.deepEqual(editor.cells, flatSea())
})

test('sampling retains painted water and maximum height, and rejects invalid indices', () => {
  const grid = flatSea()
  grid[0] = [0, 4]
  grid[80] = [7, 0]
  const water = core.sampleTile(grid, 0)
  assert.deepEqual(water, { height: 0, material: 4 })
  assert.deepEqual(core.sampleTile(grid, 80), { height: 7, material: 0 })
  assert.deepEqual(editCell(grid, 80, 'paint', water.material)[80], [7, 4])
  const plan = core.previewBatch(grid, [0, 80], { action: 'level', ...water })
  assert.deepEqual(plan.cells, flatSea())
  for (const i of [-1, 81, '0', 0.1, NaN]) assert.equal(core.sampleTile(grid, i), null)
})

test('invalid edit requests have no effect', () => {
  const grid = island()
  for (const index of [NaN, -1, 81, 0.2, '1']) {
    assert.equal(editCell(grid, index, 'raise', 1), grid)
  }
  for (const material of [undefined, NaN, -1, 6, 0.2, '1']) {
    assert.equal(editCell(grid, 0, 'paint', material), grid)
  }
  assert.equal(editCell(grid, 0, 'unknown', 0), grid)
})

test('keyboard navigation stays on the board and does not wrap rows', () => {
  for (let i = 0; i < 81; i++) {
    const x = i % 9
    assert.equal(moveCell(i, 'ArrowLeft'), x ? i - 1 : i)
    assert.equal(moveCell(i, 'ArrowRight'), x === 8 ? i : i + 1)
    assert.equal(moveCell(i, 'ArrowUp'), i < 9 ? i : i - 9)
    assert.equal(moveCell(i, 'ArrowDown'), i > 71 ? i : i + 9)
    assert.equal(moveCell(i, 'Home'), i - x)
    assert.equal(moveCell(i, 'End'), i - x + 8)
    assert.equal(moveCell(i, 'Tab'), i)
  }
})

test('edits, rotation, clear, import and reset each undo and redo in one step', () => {
  const model = createHistory()
  const built = editCell(island(), 0, 'raise', 1)
  const other = editCell(flatSea(), 80, 'raise', 4)
  const imported = core.parseProject(core.serializeProject(other))
  const states = [island(), built, turn(built), flatSea(), imported, island()]
  assert.equal(model.undo(), false)
  assert.equal(model.redo(), false)
  for (const frame of states.slice(1)) assert.equal(model.replace(frame), true)
  imported[80][1] = 5
  states[4] = other
  for (const frame of states.slice(0, -1).reverse()) {
    assert.equal(model.undo(), true)
    assert.deepEqual(model.cells, frame)
  }
  assert.equal(model.canUndo, false)
  for (const frame of states.slice(1)) {
    assert.equal(model.redo(), true)
    assert.deepEqual(model.cells, frame)
  }
  assert.equal(model.canRedo, false)
  assert.equal(model.revision, 15)
})

test('no-ops and invalid grids preserve redo, a new edit branches', () => {
  const model = createHistory(flatSea())
  model.replace(island())
  model.undo()
  const revision = model.revision
  assert.equal(model.replace(turn(model.cells)), false)
  assert.equal(model.replace(flatSea()), false)
  assert.equal(model.replace(editCell(model.cells, 1, 'lower', 3)), false)
  const invalid = island()
  invalid[80][0] = Infinity
  assert.throws(() => model.replace(invalid), /badCell/)
  assert.throws(() => model.replace(new Array(81)), /badCell/)
  assert.throws(() => { model.cells[0][0] = 5 }, TypeError)
  assert.deepEqual(model.cells, flatSea())
  assert.equal(model.revision, revision)
  assert.equal(model.canUndo, false)
  assert.equal(model.canRedo, true)
  model.replace(editCell(model.cells, 80, 'raise', 5))
  assert.equal(model.redo(), false)
  assert.equal(model.canUndo, true)
})

test('only the last 150 changes can be undone or replayed', () => {
  const model = createHistory(flatSea())
  for (let i = 0; i < 151; i++) model.replace(editCell(model.cells, 4, 'paint', i % 2))
  for (let i = 0; i < 150; i++) assert.ok(model.undo())
  assert.equal(model.undo(), false)
  assert.deepEqual(model.cells[4], [0, 0])
  for (let i = 0; i < 150; i++) assert.ok(model.redo())
  assert.equal(model.redo(), false)
})

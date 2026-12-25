'use strict'

const IsoSprout = (() => {
  const size = 9
  const heightLimit = 7
  const materials = ['grass', 'sand', 'rock', 'sea', 'coral', 'snow']
  const sea = materials.indexOf('sea')
  const version = 1
  const maxBytes = 64 * 1024
  const historyLimit = 150

  function island() {
    return Array.from({ length: size * size }, (_, i) => {
      const x = (i % size) - 4
      const y = Math.floor(i / size) - 4
      const h = Math.max(
        0,
        Math.round(4.5 - Math.hypot(x, y) + Math.sin(3 * x + 2 * y) * 0.6),
      )
      return [
        h,
        h === 0 ? sea : h === 1 ? 1 : h >= 4 ? 5 : h === 3 && y < 2 ? 2 : 0,
      ]
    })
  }

  function flatSea() {
    return Array.from({ length: size * size }, () => [0, sea])
  }

  function turn(grid, width = size) {
    return grid.map(
      (_, i) => grid[(width - (i % width) - 1) * width + Math.floor(i / width)],
    )
  }

  const inRange = (n, max) => Number.isInteger(n) && n >= 0 && n <= max

  function editCell(grid, index, mode, material) {
    if (!inRange(index, grid.length - 1) || !inRange(material, materials.length - 1))
      return grid
    const [h, m] = grid[index]
    let next
    if (mode === 'lower' && h > 0) next = [h - 1, h === 1 ? sea : m]
    if (mode === 'raise' && h < heightLimit) next = [h + 1, material]
    if (mode === 'paint' && m !== material) next = [h, material]
    if (!next) return grid
    const result = grid.slice()
    result[index] = next
    return result
  }

  function moveCell(index, key) {
    const x = index % size
    const start = index - x
    switch (key) {
      case 'ArrowLeft': return x > 0 ? index - 1 : index
      case 'ArrowRight': return x < size - 1 ? index + 1 : index
      case 'ArrowUp': return index >= size ? index - size : index
      case 'ArrowDown': return index < size * (size - 1) ? index + size : index
      case 'Home': return start
      case 'End': return start + size - 1
      default: return index
    }
  }

  function checkCells(cells) {
    if (!Array.isArray(cells) || cells.length !== size * size)
      throw new Error('badGrid')
    for (const cell of cells) {
      if (
        !Array.isArray(cell) || cell.length !== 2 ||
        !inRange(cell[0], heightLimit) || !inRange(cell[1], materials.length - 1)
      ) throw new Error('badCell')
    }
  }

  function serializeProject(cells) {
    checkCells(cells)
    return JSON.stringify({ format: 'IsoSprout', version, size, cells })
  }

  function parseProject(text) {
    if (typeof text !== 'string') throw new Error('badFile')
    if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes)
      throw new Error('tooLarge')
    let project
    try {
      project = JSON.parse(text)
    } catch {
      throw new Error('badFile')
    }
    if (project?.format !== 'IsoSprout') throw new Error('badFile')
    if (project.version !== version) throw new Error('badVersion')
    if (project.size !== size) throw new Error('badGrid')
    checkCells(project.cells)
    if (Object.keys(project).length !== 4) throw new Error('badFile')
    return project.cells
  }

  async function readProject(file) {
    if (file.size > maxBytes) throw new Error('tooLarge')
    let text
    try {
      const bytes = await file.arrayBuffer()
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      throw new Error('readFailed')
    }
    return parseProject(text)
  }

  // A snapshot owns all its pairs. Neither the caller nor a later edit can
  // change a past frame, and only a real change discards the redo branch.
  function snapshot(grid) {
    checkCells(grid)
    return Object.freeze(grid.map(([h, m]) => Object.freeze([h, m])))
  }

  function createHistory(initial = island()) {
    let cells = snapshot(initial)
    const past = []
    const future = []
    let revision = 0

    function replace(grid) {
      if (grid === cells) return false
      const next = snapshot(grid)
      if (next.every(([h, m], i) => h === cells[i][0] && m === cells[i][1]))
        return false
      past.push(cells)
      if (past.length > historyLimit) past.shift()
      cells = next
      future.length = 0
      revision++
      return true
    }

    function restore(from, to) {
      if (!from.length) return false
      to.push(cells)
      cells = from.pop()
      revision++
      return true
    }

    return {
      get cells() { return cells },
      get revision() { return revision },
      get canUndo() { return past.length > 0 },
      get canRedo() { return future.length > 0 },
      replace,
      undo: () => restore(past, future),
      redo: () => restore(future, past),
    }
  }

  return {
    size, heightLimit, materials, maxBytes, version, island, flatSea,
    turn, editCell, moveCell, serializeProject, parseProject, readProject, createHistory,
  }
})()

if (typeof module !== 'undefined') module.exports = IsoSprout

'use strict'
function turn(grid, size) {
  return grid.map(
    (_, i) => grid[(size - (i % size) - 1) * size + Math.floor(i / size)],
  )
}
if (typeof module !== 'undefined') module.exports = { turn }

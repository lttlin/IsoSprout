'use strict'
const $ = (id) => document.getElementById(id)
const val = (id) => Number($(id).value)
let cn = navigator.language.toLowerCase().startsWith('zh')
const tr = (en, zh) => (cn ? zh : en)
function update() {
  document.documentElement.lang = tr('en', 'zh')
  $('lang').textContent = tr('中文', 'EN')
  document
    .querySelectorAll('input[type=range]')
    .forEach((el) => ($(el.id + 'Value').textContent = el.value))
  render()
}
function init() {
  $('lang').onclick = () => {
    cn = !cn
    update()
  }
  document.querySelector('main').addEventListener('input', (event) => {
    if (event.target.type !== 'file') update()
  })
  update()
}
function download(name, data, type) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

const mats = [
  ['Grass', '草地', '#92d579', '#609951', '#457553'],
  ['Sand', '沙地', '#ffdf94', '#e5a160', '#b97a56'],
  ['Rock', '岩石', '#b5c0c4', '#8596a4', '#59677d'],
  ['Sea', '浅海', '#77d6ec', '#49b0d0', '#3784a2'],
  ['Coral', '珊瑚', '#ff9474', '#dc674e', '#963a49'],
  ['Snow', '积雪', '#fffef0', '#c5dce8', '#9abccb'],
]
const N = 9,
  undo = []
let mode = 'raise',
  material = 0
function island() {
  return Array.from({ length: N * N }, (_, i) => {
    const x = (i % N) - 4,
      y = Math.floor(i / N) - 4
    const h = Math.max(
      0,
      Math.round(4.5 - Math.hypot(x, y) + Math.sin(3 * x + 2 * y) * 0.6),
    )
    return [
      h,
      h === 0 ? 3 : h === 1 ? 1 : h >= 4 ? 5 : h === 3 && y < 2 ? 2 : 0,
    ]
  })
}
let cells = island()

function change(next) {
  undo.push(cells)
  if (undo.length > 150) undo.shift()
  cells = next
  render()
}
function draw(edit = true) {
  let parts = []
  for (let i = 0; i < N * N; i++) {
    const x = i % N,
      y = Math.floor(i / N),
      [h, k] = cells[i],
      d = 16 + 24 * h,
      m = mats[k]
    const a = 384 + (x - y) * 40,
      b = 204 + (x + y) * 19 - d
    const label =
      tr('Column ', '格子 ') +
      (x + 1) +
      ',' +
      (y + 1) +
      ' · ' +
      m[+cn] +
      ' ' +
      h
    parts.push(
      '<g transform="translate(' +
        a +
        ' ' +
        b +
        ')" ' +
        (edit
          ? 'tabindex="0" class="cell" role="button" aria-label="' +
            label +
            '" data-cell="' +
            i +
            '"'
          : '') +
        '><path fill="' +
        m[2] +
        '" d="M-40 0 0 -19 40 0 0 19Z"/><path fill="' +
        m[3] +
        '" d="M-40 0 0 19v' +
        d +
        'l-40 -19Z"/><path fill="' +
        m[4] +
        '" d="M40 0 0 19v' +
        d +
        'l40 -19Z"/><path fill="none" stroke="#fff" stroke-opacity=".35" d="M-40 0 0 19 40 0"/></g>',
    )
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 562" stroke-linejoin="round">' +
    parts.join('') +
    '</svg>'
  )
}
function render() {
  $('art').innerHTML = draw()
  $('colors').innerHTML = mats
    .map(
      (m, i) =>
        '<button style="background:' +
        m[2] +
        '" data-mat="' +
        i +
        '" aria-pressed="' +
        (material === i) +
        '">' +
        m[+cn] +
        '</button>',
    )
    .join('')
  for (const b of $('modes').children)
    b.setAttribute('aria-pressed', b.id === mode)
  $('undo').disabled = !undo.length
  $('status').textContent =
    '9 × 9   /   ' +
    cells.reduce((n, [h]) => n + h, 0) +
    tr(' blocks · height limit 7', ' 方块 · 上限 7 层')
}
function edit(e) {
  const cell = e.target.closest('[data-cell]')
  if (!cell) return
  const i = Number(cell.dataset.cell)
  change(
    cells.map(([h, m], j) =>
      i !== j
        ? [h, m]
        : e.shiftKey || mode === 'lower'
          ? [Math.max(0, h - 1), h <= 1 ? 3 : m]
          : [Math.min(7, h + (mode === 'raise')), material],
    ),
  )
  if (e.type === 'keydown') $('art').querySelectorAll('.cell')[i].focus()
}
$('art').onclick = edit
$('art').onkeydown = (e) => {
  if (['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    edit(e)
  }
}
$('colors').onclick = (e) => {
  if (e.target.dataset.mat) {
    material = Number(e.target.dataset.mat)
    render()
  }
}
$('modes').onclick = (e) => {
  if (e.target.closest('button')) {
    mode = e.target.closest('button').id
    render()
  }
}
$('demo').onclick = () => change(island())
$('empty').onclick = () => change(cells.map(() => [0, 3]))
$('undo').onclick = () => {
  if (undo.length) {
    cells = undo.pop()
    render()
  }
}
$('rotate').onclick = () => change(turn(cells, N))
$('save').onclick = () =>
  download('iso-sprout.svg', draw(false), 'image/svg+xml')

init()

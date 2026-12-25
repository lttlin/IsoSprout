'use strict'

const $ = (id) => document.getElementById(id)
const { size, materials, heightLimit, maxBytes, version } = IsoSprout
const editor = IsoSprout.createHistory()
const colors = [
  ['#92d579', '#609951', '#457553'],
  ['#ffdf94', '#e5a160', '#b97a56'],
  ['#b5c0c4', '#8596a4', '#59677d'],
  ['#77d6ec', '#49b0d0', '#3784a2'],
  ['#ff9474', '#dc674e', '#963a49'],
  ['#fffef0', '#c5dce8', '#9abccb'],
]
let mode = 'raise'
let material = 0
let current = 0
let language
let notice = 'files'
let noticeError = false
let reading = false

function t(key, values) {
  return IsoLanguages.translate(language, key, values)
}

function showNotice(key, error = false) {
  notice = key
  noticeError = error
  $('notice').classList.toggle('error', error)
  const text = t(key, {
    kb: maxBytes / 1024,
    version,
    n: size,
    limit: heightLimit,
    last: materials.length - 1,
  })
  if ($('notice').textContent !== text) $('notice').textContent = text
}

function updateLanguage() {
  const choice = $('lang').value
  language = choice === 'auto'
    ? IsoLanguages.detect(navigator.languages, navigator.language)
    : choice
  document.documentElement.lang = language
  for (const el of document.querySelectorAll('[data-text]'))
    el.textContent = t(el.dataset.text)
  for (const el of document.querySelectorAll('[data-label]'))
    el.setAttribute('aria-label', t(el.dataset.label))
  showNotice(notice, noticeError)
  render(true)
}

function svgElement(tag, attributes = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value)
  return el
}

const topFace = 'M-40 0 0 -19 40 0 0 19Z'

function drawColumn(group, i) {
  const [h, k] = editor.cells[i]
  const [top, left, right] = colors[k]
  const depth = 16 + 24 * h
  const x = i % size
  const y = Math.floor(i / size)
  const a = 384 + (x - y) * 40
  const b = 204 + (x + y) * 19 - depth
  group.setAttribute('transform', `translate(${a} ${b})`)
  group.replaceChildren(
    svgElement('path', { fill: top, d: topFace }),
    svgElement('path', { fill: left, d: `M-40 0 0 19v${depth}l-40 -19Z` }),
    svgElement('path', { fill: right, d: `M40 0 0 19v${depth}l40 -19Z` }),
    svgElement('path', {
      fill: 'none', stroke: '#fff', 'stroke-opacity': '.35', d: 'M-40 0 0 19 40 0',
    }),
  )
}

// The export uses the same geometry without the editor's controls or cursor.
function artwork() {
  const svg = svgElement('svg', {
    viewBox: '0 0 768 562', 'stroke-linejoin': 'round',
  })
  editor.cells.forEach((_, i) => {
    const group = svgElement('g')
    drawColumn(group, i)
    svg.append(group)
  })
  return svg
}

const svg = artwork()
const tiles = Array.from(svg.children)
tiles.forEach((group, i) => {
  group.setAttribute('class', 'cell')
  group.setAttribute('role', 'button')
  group.setAttribute('data-cell', i)
  group.setAttribute('tabindex', i === current ? 0 : -1)
})
svg.setAttribute('role', 'group')
svg.setAttribute('data-label', 'grid')
svg.setAttribute('aria-describedby', 'keys')
// Draw above all columns so the keyboard cursor is visible even behind a cliff.
const cursor = svgElement('g', { class: 'cursor', 'aria-hidden': 'true' })
cursor.append(
  svgElement('path', { d: topFace, stroke: '#fff', 'stroke-width': 9 }),
  svgElement('path', { d: topFace, stroke: '#182d42', 'stroke-width': 5 }),
)
svg.append(cursor)
$('art').append(svg)

function pointTo(i) {
  if (i !== current) {
    tiles[current].setAttribute('tabindex', -1)
    current = i
    tiles[current].setAttribute('tabindex', 0)
  }
  cursor.setAttribute('transform', tiles[current].getAttribute('transform'))
}

let previous = editor.cells
function render(relabel = false) {
  const focused = document.activeElement
  let count = 0
  editor.cells.forEach(([h, k], i) => {
    count += h
    if (h !== previous[i][0] || k !== previous[i][1]) drawColumn(tiles[i], i)
    else if (!relabel) return
    tiles[i].setAttribute('aria-label', t('cell', {
      x: i % size + 1, y: Math.floor(i / size) + 1, h, material: t(materials[k]),
    }))
  })
  previous = editor.cells
  pointTo(current)
  $('undo').disabled = !editor.canUndo
  $('redo').disabled = !editor.canRedo
  if (focused === $('undo') && focused.disabled) $('redo').focus()
  if (focused === $('redo') && focused.disabled) $('undo').focus()
  const status = t('status', {
    n: size, count, unit: t(count === 1 ? 'block' : 'blocks'), limit: heightLimit,
  })
  if ($('status').textContent !== status) $('status').textContent = status
}

function apply(grid) {
  if (editor.replace(grid)) refresh()
}

function historyStep(redo) {
  if (redo ? editor.redo() : editor.undo()) refresh()
}

function refresh() {
  if (!reading && notice !== 'files') showNotice('files')
  render()
}

function edit(i, shift) {
  apply(IsoSprout.editCell(editor.cells, i, shift ? 'lower' : mode, material))
}

$('art').addEventListener('focusin', (event) => {
  const tile = event.target.closest('[data-cell]')
  if (tile) pointTo(Number(tile.dataset.cell))
})
$('art').addEventListener('click', (event) => {
  const tile = event.target.closest('[data-cell]')
  if (!tile) return
  tile.focus({ preventScroll: true })
  edit(Number(tile.dataset.cell), event.shiftKey)
})
$('art').addEventListener('keydown', (event) => {
  if (event.altKey || event.metaKey || event.ctrlKey) return
  const key = event.key
  if (key === 'Enter' || key === ' ') {
    event.preventDefault()
    edit(current, event.shiftKey)
  } else if (key.startsWith('Arrow') || key === 'Home' || key === 'End') {
    event.preventDefault()
    tiles[IsoSprout.moveCell(current, key)].focus()
  }
})

function selectTools() {
  for (const button of $('colors').children)
    button.setAttribute('aria-pressed', Number(button.dataset.mat) === material)
  for (const button of $('modes').children)
    button.setAttribute('aria-pressed', button.id === mode)
}

materials.forEach((name, i) => {
  const button = document.createElement('button')
  button.style.backgroundColor = colors[i][0]
  button.dataset.mat = i
  button.dataset.text = name
  button.onclick = () => {
    material = i
    selectTools()
  }
  $('colors').append(button)
})
for (const button of $('modes').children) {
  button.onclick = () => {
    mode = button.id
    selectTools()
  }
}
$('demo').onclick = () => apply(IsoSprout.island())
$('empty').onclick = () => apply(IsoSprout.flatSea())
$('rotate').onclick = () => apply(IsoSprout.turn(editor.cells))
$('undo').onclick = () => historyStep(false)
$('redo').onclick = () => historyStep(true)

document.addEventListener('keydown', (event) => {
  if (event.altKey || !(event.metaKey || event.ctrlKey)) return
  if (event.target.closest?.('input, select, textarea, [contenteditable]')) return
  const key = event.key.toLowerCase()
  if (key !== 'z' && key !== 'y') return
  event.preventDefault()
  historyStep(key === 'y' || event.shiftKey)
})

function download(name, data, type, message) {
  try {
    const url = URL.createObjectURL(new Blob([data], { type }))
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    showNotice(message)
  } catch {
    showNotice('saveFailed', true)
  }
}
$('save-project').onclick = () => download(
  'iso-sprout.json', IsoSprout.serializeProject(editor.cells), 'application/json', 'saved',
)
$('save').onclick = () => download(
  'iso-sprout.svg', new XMLSerializer().serializeToString(artwork()), 'image/svg+xml', 'exported',
)

$('open-project').onclick = () => {
  if (!reading) $('project-file').click()
}
$('project-file').onchange = async (event) => {
  const [file] = event.target.files
  event.target.value = ''
  if (!file || reading) return
  const revision = editor.revision
  reading = true
  $('open-project').setAttribute('aria-disabled', 'true')
  showNotice('reading')
  try {
    const grid = await IsoSprout.readProject(file)
    if (revision !== editor.revision) {
      showNotice('changed', true)
    } else if (editor.replace(grid)) {
      render()
      showNotice('opened')
    } else {
      showNotice('unchanged')
    }
  } catch (error) {
    const errors = ['readFailed', 'tooLarge', 'badFile', 'badVersion', 'badGrid', 'badCell']
    showNotice(errors.includes(error.message) ? error.message : 'readFailed', true)
  } finally {
    reading = false
    $('open-project').removeAttribute('aria-disabled')
  }
}

$('lang').value = IsoLanguages.preference()
$('lang').onchange = () => {
  IsoLanguages.remember($('lang').value)
  updateLanguage()
}
window.addEventListener('languagechange', () => {
  if ($('lang').value === 'auto') updateLanguage()
})
selectTools()
updateLanguage()

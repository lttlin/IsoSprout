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
let brush = { material: 0, height: 2 }
let sampler = 'idle'
let batch = null
let batchResult = null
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
const mapFace = 'M-29 -29H29V29H-29Z'

function drawMapTile(group, i) {
  const [h, k] = editor.cells[i]
  const x = 30 + 60 * (i % size)
  const y = 30 + 60 * Math.floor(i / size)
  group.setAttribute('transform', `translate(${x} ${y})`)
  const label = svgElement('text', { 'text-anchor': 'middle', y: 8 })
  label.textContent = h
  group.replaceChildren(svgElement('path', { fill: colors[k][0], d: mapFace }), label)
}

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
const highlight = svgElement('g', { class: 'selection', 'aria-hidden': 'true' })
svg.append(highlight)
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
let mapView = false
function render(relabel = false) {
  const focused = document.activeElement
  const switchView = mapView !== Boolean(batch?.top)
  if (switchView) {
    mapView = !mapView
    svg.classList.toggle('top-view', mapView)
    svg.setAttribute('viewBox', mapView ? '0 0 540 540' : '0 0 768 562')
    for (const path of cursor.children) path.setAttribute('d', mapView ? mapFace : topFace)
  }
  let count = 0
  editor.cells.forEach(([h, k], i) => {
    count += h
    if (switchView || h !== previous[i][0] || k !== previous[i][1]) {
      if (mapView) drawMapTile(tiles[i], i)
      else drawColumn(tiles[i], i)
    } else if (!relabel) return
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
  renderBatch()
}

function replaceIsland(grid) {
  const changed = editor.replace(grid)
  batch = null
  batchResult = null
  refresh()
  return changed
}

function historyStep(redo) {
  if (redo ? editor.redo() : editor.undo()) {
    batch = null
    batchResult = null
    refresh()
  }
}

function refresh() {
  sampler = 'idle'
  if (!reading && notice !== 'files') showNotice('files')
  render()
}

function edit(i, shift) {
  if (sampler === 'active') {
    // Read committed terrain, even when the tile is inside a pending edit.
    const sample = IsoSprout.sampleTile(editor.cells, i)
    if (!sample) return
    brush = sample
    if (batch) Object.assign(batch, brush)
    sampler = 'picked'
    renderBatch()
  } else if (batch) {
    batch.corners = IsoSprout.pickCorner(batch.corners, i)
    batch.hover = null
    renderBatch()
  } else if (editor.replace(IsoSprout.editCell(editor.cells, i, shift ? 'lower' : mode, brush.material))) {
    batchResult = null
    refresh()
  }
}

$('art').addEventListener('focusin', (event) => {
  const tile = event.target.closest('[data-cell]')
  if (tile) {
    pointTo(Number(tile.dataset.cell))
    previewCorner(current)
  }
})
$('art').addEventListener('pointerover', (event) => {
  const tile = event.target.closest('[data-cell]')
  if (tile && event.pointerType !== 'touch') previewCorner(Number(tile.dataset.cell))
})
$('art').addEventListener('pointerleave', () => previewCorner(null))
$('art').addEventListener('focusout', (event) => {
  if (!$('art').contains(event.relatedTarget)) previewCorner(null)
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
    // Holding the sampling key must not start drawing after the first pick.
    if (!event.repeat || (!batch && sampler === 'idle')) edit(current, event.shiftKey)
  } else if (key.startsWith('Arrow') || key === 'Home' || key === 'End') {
    event.preventDefault()
    tiles[IsoSprout.moveCell(current, key)].focus()
  }
})

function selectTools() {
  for (const button of $('colors').children)
    button.setAttribute('aria-pressed', Number(button.dataset.mat) === (batch?.material ?? brush.material))
  for (const button of $('modes').children)
    button.setAttribute('aria-pressed', button.id === (batch?.action ?? mode))
}

function previewCorner(i) {
  if (sampler === 'active' || batch?.corners.length !== 1 || batch.hover === i) return
  batch.hover = i
  renderBatch()
}

function markArea(area) {
  // This layer stays above occluding columns and never intercepts a tap.
  const selected = new Set(area?.indices)
  tiles.forEach((tile, i) => {
    if (batch) tile.setAttribute('aria-pressed', selected.has(i))
    else tile.removeAttribute('aria-pressed')
  })
  highlight.replaceChildren()
  highlight.classList.toggle('tentative', batch?.corners.length === 1)
  if (!area) return
  for (const i of selected) {
    const mark = svgElement('g', {
      'data-mark': i, transform: tiles[i].getAttribute('transform'),
    })
    const d = mapView ? mapFace : topFace
    mark.append(svgElement('path', { d }), svgElement('path', { d }))
    if (batch.corners.includes(i)) {
      const dot = mapView ? { cx: -18, cy: -18 } : { cx: 0, cy: 0 }
      mark.append(svgElement('circle', { ...dot, r: 6 }))
    }
    highlight.append(mark)
  }
}

function setText(id, text) {
  if ($(id).textContent !== text) $(id).textContent = text
}

function toggleSampler() {
  const active = sampler !== 'active'
  sampler = active ? 'active' : 'idle'
  if (batch) batch.hover = null
  renderBatch()
  if (active) tiles[current].focus()
  else $('sample').focus()
}
$('sample').onclick = toggleSampler

function sampleStatus() {
  if (sampler === 'active') return t('samplePrompt')
  if (sampler !== 'picked') return ''
  const { height, material } = brush
  const key = height === 0 ? 'sampleSea' : height === heightLimit ? 'sampleMax' : 'sampled'
  return t(key, { height, material: t(materials[material]) })
}

function renderBatch() {
  selectTools()
  const sampling = sampler === 'active'
  $('sample').setAttribute('aria-pressed', sampling)
  $('art').classList.toggle('sampling', sampling)
  setText('sample-status', sampleStatus())
  $('batch-status').hidden = !batch && sampler !== 'idle'
  const focused = document.activeElement
  if (!batch && (focused === $('level') || focused === $('top-view') || $('batch-tools').contains(focused)))
    $('batch').focus()
  $('batch').setAttribute('aria-pressed', Boolean(batch))
  $('top-view').hidden = !batch
  $('top-view').setAttribute('aria-pressed', mapView)
  $('level').hidden = !batch
  $('batch-tools').hidden = !batch
  $('height-row').hidden = batch?.action !== 'level'
  setText('intro-text', t(sampling ? 'sampleIntro' : batch ? 'batchIntro' : 'intro'))
  setText('keys', t(sampling ? 'sampleKeys' : batch ? 'batchKeys' : 'keys'))

  if (!batch) {
    markArea(null)
    $('batch-apply').disabled = true
    $('level-height').value = brush.height
    setText('batch-rule', '')
    setText('batch-apply', t('apply'))
    setText('batch-status', batchResult ? t(batchResult.key, batchResult.values) : t('batchIdle'))
    return
  }

  const { corners, action, material, height } = batch
  const plan = IsoSprout.previewBatch(editor.cells, corners, batch)
  const area = plan ?? IsoSprout.rectangle(corners[0], batch.hover ?? corners[0])
  markArea(area)
  let status = t('batchFirst')
  if (area) {
    const count = area.indices.length
    status = t(plan ? 'batchReady' : 'batchNext', {
      w: area.width, h: area.height, count, changed: plan?.changed,
      unit: t(count === 1 ? 'tile' : 'tiles'),
    })
  }
  setText('batch-status', status)
  $('level-height').value = height
  const rule = action === 'level' && height === 0 ? 'seaRule' : action + 'Rule'
  setText('batch-rule', t(rule, { material: t(materials[material]), limit: heightLimit, height }))
  setText('batch-apply', t(plan?.changed === 0 ? 'noChange' : 'apply'))
  $('batch-apply').disabled = sampling || !plan?.changed
}

function finishBatch(key, values) {
  batch = null
  batchResult = { key, values }
  refresh()
  $('batch').focus()
}

function cancelBatch() {
  finishBatch('cancelled')
}

$('batch').onclick = () => {
  if (batch) return cancelBatch()
  if (sampler === 'active') sampler = 'idle'
  batch = { corners: [], hover: null, action: mode, ...brush, top: false }
  batchResult = null
  renderBatch()
  tiles[current].focus()
}
$('top-view').onclick = () => {
  if (!batch) return
  batch.top = !batch.top
  batch.hover = null
  render()
  tiles[current].focus()
}
for (let h = 0; h <= heightLimit; h++) $('level-height').add(new Option(h, h))
$('level-height').onchange = (event) => {
  const value = event.target.selectedIndex
  if (!batch || value < 0 || value > heightLimit) return
  sampler = 'idle'
  batch.height = value
  renderBatch()
}
$('batch-cancel').onclick = cancelBatch
$('batch-apply').onclick = () => {
  if (!batch) return
  const plan = IsoSprout.previewBatch(editor.cells, batch.corners, batch)
  if (!plan?.changed || !editor.replace(plan.cells)) return
  const count = plan.indices.length
  finishBatch('batchDone', { changed: plan.changed, count })
}

materials.forEach((name, i) => {
  const button = document.createElement('button')
  button.style.backgroundColor = colors[i][0]
  button.dataset.mat = i
  button.dataset.text = name
  button.onclick = () => {
    sampler = 'idle'
    if (batch) batch.material = i
    else brush.material = i
    renderBatch()
  }
  $('colors').append(button)
})
for (const button of $('modes').children) {
  button.onclick = () => {
    if (sampler === 'active') sampler = 'idle'
    if (batch) batch.action = button.id
    else if (button.id !== 'level') mode = button.id
    renderBatch()
  }
}
$('demo').onclick = () => replaceIsland(IsoSprout.island())
$('empty').onclick = () => replaceIsland(IsoSprout.flatSea())
$('rotate').onclick = () => {
  // Even on a rotationally symmetric island the corners have moved.
  if (batch) {
    batch.corners = batch.corners.map(IsoSprout.turnIndex)
    batch.hover = null
    pointTo(IsoSprout.turnIndex(current))
  }
  batchResult = null
  editor.replace(IsoSprout.turn(editor.cells))
  refresh()
}
$('undo').onclick = () => historyStep(false)
$('redo').onclick = () => historyStep(true)

document.addEventListener('keydown', (event) => {
  if (sampler === 'active' && event.key === 'Escape') {
    event.preventDefault()
    toggleSampler()
    return
  }
  if (batch && event.key === 'Escape') {
    event.preventDefault()
    cancelBatch()
    return
  }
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
    } else {
      const changed = replaceIsland(grid)
      showNotice(changed ? 'opened' : 'unchanged')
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
updateLanguage()

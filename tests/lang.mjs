import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import languages from '../lang.js'
import core from '../core.js'

const { detect, messages, translate } = languages
const locales = ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es']
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

test('auto uses browser order, then language, then English', () => {
  assert.equal(detect(['fr', 'ja-JP', 'en'], 'ko'), 'ja')
  assert.equal(detect(['es-419', 'ko-KR']), 'es')
  assert.equal(detect(['en-GB', 'es-MX']), 'en')
  assert.equal(detect(['de-DE'], 'KO-kr'), 'ko')
  assert.equal(detect(undefined, 'es-MX'), 'es')
  assert.equal(detect([null, 'constructor', 'fr-FR'], 'it-IT'), 'en')
  assert.equal(detect([]), 'en')
})

test('explicit Chinese scripts override regions', () => {
  for (const tag of ['zh', 'ZH-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-TW', 'zh_hans_HK'])
    assert.equal(detect([tag]), 'zh-Hans')
  for (const tag of ['zh-TW', 'ZH-hk', 'zh-MO', 'zh_Hant', 'zh-Hant-CN', 'zh-Hant-SG'])
    assert.equal(detect(['nl-NL', tag]), 'zh-Hant')
})

test('select, templates, material names and UI labels cover all six languages', () => {
  assert.match(html, /<select id="lang"/)
  const values = [...html.matchAll(/<option value="([^"]+)"/g)].map(match => match[1])
  assert.deepEqual(values, ['auto', ...locales])
  assert.deepEqual(Object.keys(messages), locales)
  const labels = [...html.matchAll(/data-(?:text|label)="([^"]+)"/g)].map(match => match[1])
  const keys = Object.keys(messages.en).sort()
  const slots = text => (text.match(/\{\w+\}/g) ?? []).sort()
  for (const lang of locales) {
    assert.deepEqual(Object.keys(messages[lang]).sort(), keys)
    for (const key of [...keys, ...labels, ...core.materials]) {
      const text = messages[lang][key]
      assert.ok(text?.trim(), lang + ' ' + key)
      assert.deepEqual(slots(text), slots(messages.en[key]), lang + ' ' + key)
    }
    const cell = translate(lang, 'cell', { x: 1, y: 8, h: 5, material: messages[lang].rock })
    assert.ok(cell.includes(messages[lang].rock))
    assert.doesNotMatch(cell, /undefined|\{/)
  }
})

test('only a valid explicit choice is saved, auto removes it, blocked storage is safe', () => {
  const source = readFileSync(new URL('../lang.js', import.meta.url), 'utf8')
  const prefs = new Map([['another.language', 'en']])
  const storage = {
    getItem: key => prefs.get(key),
    setItem: (key, value) => prefs.set(key, value),
    removeItem: key => prefs.delete(key),
  }
  const create = localStorage => runInNewContext(source + '\nIsoLanguages', { localStorage })
  const first = create(storage)
  assert.equal(first.preference(), 'auto')
  first.remember('zh-Hant')
  assert.equal(create(storage).preference(), 'zh-Hant')
  assert.equal(prefs.get('IsoSprout.language'), 'zh-Hant')
  first.remember('auto')
  assert.deepEqual([...prefs], [['another.language', 'en']])
  prefs.set('IsoSprout.language', 'constructor')
  assert.equal(first.preference(), 'auto')
  const blocked = create(new Proxy({}, { get() { throw new Error('blocked') } }))
  assert.equal(blocked.preference(), 'auto')
  blocked.remember('es')
  blocked.remember('auto')
})

test('each language describes the active action, selection size, actual changes and exit state', () => {
  for (const lang of locales) {
    const tr = key => translate(lang, key, {
      w: 2, h: 3, count: 6, changed: 4, unit: messages[lang].tiles,
      limit: 7, height: 5, material: messages[lang].coral,
    })
    for (const key of [
      'batchIntro', 'batchKeys', 'batchIdle', 'batchFirst', 'batchNext', 'batchReady',
      'raiseRule', 'lowerRule', 'paintRule', 'levelRule', 'seaRule',
      'apply', 'noChange', 'batchDone', 'cancelled', 'tile', 'tiles',
    ]) {
      assert.ok(tr(key).trim())
      assert.doesNotMatch(tr(key), /undefined|\{/)
    }
    assert.match(tr('batchReady'), /2 × 3.*6.*4/)
    assert.match(tr('raiseRule'), /7/)
    assert.match(tr('levelRule'), /5/)
    assert.match(tr('seaRule'), /0/)
    for (const key of ['paintRule', 'levelRule', 'raiseRule'])
      assert.ok(tr(key).includes(messages[lang].coral))
  }
})

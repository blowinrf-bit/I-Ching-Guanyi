'use strict'

// Load only the edition's data tables. No application, DOM, network, or npm packages.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')

function tables() {
  const data = vm.createContext({ GYOrigin: {}, GYTrace: {} })
  data.window = data
  const files = ['book64', 'lens', 'shape-text', 'collation']
  for (const prefix of ['gloss', 'wings', 'origin', 'trace']) {
    for (let i = 1; i <= 4; i++) files.push(prefix + i)
  }
  for (const file of files) {
    const filename = path.join(root, 'dist', file + '.js')
    vm.runInContext(fs.readFileSync(filename, 'utf8'), data, { filename })
  }
  return data
}

const { BOOK, GYGloss, GYWings, GYOrigin, GYTrace, GYLens, GYShape, GYProof } = tables()

function assertAnchor(text, anchor, where) {
  assert.ok(text && anchor && text.split(anchor).length === 2, where + ' / ' + anchor)
}

function hexagram(h, index) {
  const n = h.num
  assert.equal(n, index + 1)
  assert.match(h.bits, /^[01]{6}$/)
  assert.equal(h.yao.length, 6)
  assert.match(h.url, /^https:\/\/zh\.wikisource\.org\//)
  const gloss = GYGloss[n], wings = GYWings[n], trace = GYTrace[n], origin = GYOrigin[n]
  const passages = []

  function add(field, kind, label, text, translation, anchor, key = field) {
    const id = n + '.' + key
    const [phrase, original, category, explanation] = anchor
    assertAnchor(text, original, id)
    assertAnchor(translation, phrase, id)
    assert.ok(['字义', '取象', '句法', '补意'].includes(category) && explanation, id)
    const layer = ['卦辞', '爻辞', '用九', '用六'].includes(kind) ? '经' : '传'
    const passage = {
      id, layer, kind, label, text, sourceUrl: h.url,
      modern: { translation, note: { phrase, original, category, explanation } }
    }
    const note = GYProof.notes.find(item => item.n === n && item.field === field)
    if (note) {
      passage.collation = {
        base: note.from, comparison: note.to, adopted: note.chosen,
        suggested: note.suggestion, explanation: note.note, punctuationOnly: !!note.punc,
        comparisonUrl: GYProof.urls[index], ruanVolume: note.ruan, benyiVolume: note.benyi
      }
    }
    passages.push(passage)
    return id
  }

  // Numeric slots are internal to the reader. Expose stable text IDs to consumers.
  const slots = []
  slots[0] = add('gua', '卦辞', '卦辞', h.gua, gloss.t[0], origin[0])
  slots[8] = add('tuan', '彖传', '彖传', h.tuan, wings[0], trace[0])
  slots[7] = add('xiang', '大象', '大象', h.xiang, GYLens[n][1], trace[7])
  const lines = h.extra ? [...h.yao, h.extra] : h.yao
  lines.forEach(({ label, text, xiang }, i) => {
    const special = i === 6
    const j = i + 1
    const key = special ? 'extra' : 'yao.' + j
    slots[special ? 9 : j] = add(label + 'text', special ? label : '爻辞', label, text,
      gloss.t[j], origin[j], key)
    add(label + 'xiang', '小象', label, xiang, wings[j], trace[special ? 8 : j],
      key + '.xiang')
  })

  const [slot, quote, words] = GYShape[n]
  const passageId = slots[slot]
  assertAnchor(passages.find(p => p.id === passageId).text, quote, passageId)
  const terms = words.map(([word, positions, explanation]) => {
    assertAnchor(quote, word, passageId)
    assert.match(positions, /^[1-6]+$/)
    const lines = Array.from(positions, Number)
    assert.equal(new Set(lines).size, lines.length)
    return { word, lines, explanation }
  })
  return {
    num: n, name: h.name, bits: h.bits, passages,
    modern: { glossary: gloss.d, question: gloss.q, introduction: GYLens[n][0] },
    shape: { passageId, quote, terms }
  }
}

const hexagrams = BOOK.map(hexagram)
const passages = hexagrams.flatMap(h => h.passages)
assert.equal(hexagrams.length, 64)
assert.equal(new Set(hexagrams.map(h => h.bits)).size, 64)
assert.equal(passages.length, 964)
assert.equal(new Set(passages.map(p => p.id)).size, 964)
assert.equal(passages.filter(p => p.layer === '经').length, 450)
assert.equal(passages.filter(p => p.collation).length, GYProof.notes.length)
assert.equal(hexagrams.flatMap(h => h.shape.terms).length, 197)

const json = JSON.stringify({ schemaVersion: 1, hexagrams }, null, 2) + '\n'
const args = process.argv.slice(2)
if (args.length === 1 && args[0] === '--stdout') {
  process.stdout.write(json)
} else if (args.length === 0) {
  const dir = path.join(root, 'exports')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'guanyi.json'), json)
  console.log('exports/guanyi.json  ·  64 卦，964 段经传，197 个卦画词')
} else {
  console.error('Usage: node scripts/export-corpus.cjs [--stdout]')
  process.exitCode = 1
}

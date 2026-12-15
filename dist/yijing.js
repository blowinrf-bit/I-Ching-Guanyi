// 观易 · 六爻运算。每串从初爻写到上爻，1 为阳，0 为阴。
// 输入用通行本卦序 1–64，爻位 1–6。浏览器和 Node 共用同一份表。
(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  else root.Yijing = api
})(globalThis, function () {
  'use strict'

  const trigrams = Object.freeze([
    '111乾天', '110兑泽', '101离火', '100震雷', '011巽风', '010坎水', '001艮山', '000坤地'
  ])
  const tri = new Map(trigrams.map(t => [t.slice(0, 3),
    Object.freeze({ bits: t.slice(0, 3), name: t[3], image: t[4] })]))

  // The lower trigram occupies the first three positions.
  const rows = [
    '111111乾 000000坤 100010屯 010001蒙 111010需 010111讼 010000师 000010比',
    '111011小畜 110111履 111000泰 000111否 101111同人 111101大有 001000谦 000100豫',
    '100110随 011001蛊 110000临 000011观 100101噬嗑 101001贲 000001剥 100000复',
    '100111无妄 111001大畜 100001颐 011110大过 010010坎 101101离 001110咸 011100恒',
    '001111遁 111100大壮 000101晋 101000明夷 101011家人 110101睽 001010蹇 010100解',
    '110001损 100011益 111110夬 011111姤 000110萃 011000升 010110困 011010井',
    '101110革 011101鼎 100100震 001001艮 001011渐 110100归妹 101100丰 001101旅',
    '011011巽 110110兑 010011涣 110010节 110011中孚 001100小过 101010既济 010101未济'
  ]
  const all = Object.freeze(rows.join(' ').split(' ').map((word, index) => {
    const bits = word.slice(0, 6)
    const name = word.slice(6)
    const lower = tri.get(bits.slice(0, 3))
    const upper = tri.get(bits.slice(3))
    const fullName = upper === lower ? name + '为' + upper.image : upper.image + lower.image + name
    return Object.freeze({ num: index + 1, name, fullName, bits, lower, upper })
  }))
  const byBits = new Map(all.map(h => [h.bits, h]))
  const positions = Object.freeze([1, 2, 3, 4, 5, 6])

  function get(num) {
    if (!Number.isInteger(num) || num < 1 || num > 64) throw new RangeError('Expected an integer from 1 to 64')
    return all[num - 1]
  }
  function fromBits(bits) {
    if (!byBits.has(bits)) throw new TypeError('Expected six binary digits, bottom first')
    return byBits.get(bits)
  }
  function combine(upper, lower) {
    if (!tri.has(upper) || !tri.has(lower)) throw new TypeError('Each trigram needs three binary digits')
    return fromBits(lower + upper)
  }
  function change(num, line) {
    if (!positions.includes(line)) throw new RangeError('Expected a line from 1 to 6')
    const { bits } = get(num)
    const flipped = bits[line - 1] === '1' ? '0' : '1'
    return fromBits(bits.slice(0, line - 1) + flipped + bits.slice(line))
  }
  function path(start, lines) {
    const result = [get(start)]
    for (const line of lines) result.push(change(result[result.length - 1].num, line))
    return result
  }
  function differences(a, b) {
    const left = get(a).bits, right = get(b).bits
    return positions.filter(i => left[i - 1] !== right[i - 1])
  }
  function select(mask) {
    if (typeof mask !== 'string' || !/^[01x]{6}$/.test(mask)) throw new TypeError('Use six characters from 0, 1 and x')
    return all.filter(h => positions.every(p => mask[p - 1] === 'x' || mask[p - 1] === h.bits[p - 1]))
  }

  // sources[k][i] names the original line used at position i+1 in the result.
  // The opposite preserves position but inverts polarity.
  const sources = Object.freeze({
    opposite: positions,
    reverse: Object.freeze([6, 5, 4, 3, 2, 1]),
    swap: Object.freeze([4, 5, 6, 1, 2, 3]),
    nuclear: Object.freeze([2, 3, 4, 3, 4, 5])
  })
  function transform(num, kind) {
    if (!Object.hasOwn(sources, kind)) throw new TypeError('Unknown hexagram transformation')
    const { bits } = get(num)
    return fromBits(sources[kind].map(i => kind === 'opposite' ? 1 - Number(bits[i - 1]) : bits[i - 1]).join(''))
  }
  return Object.freeze({
    get, fromBits, combine, all, trigrams, change, path, differences, select, sources, transform,
    opposite: n => transform(n, 'opposite'),
    reverse: n => transform(n, 'reverse'),
    swap: n => transform(n, 'swap'),
    nuclear: n => transform(n, 'nuclear')
  })
})

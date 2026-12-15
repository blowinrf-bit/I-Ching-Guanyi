const assert = require('node:assert/strict')
const Y = require('../dist/yijing.js')
const rows = Y.all
assert.equal(rows.length, 64)
assert.equal(new Set(rows.map(h => h.bits)).size, 64)
for (const {num, bits, upper, lower} of rows) {
  assert.equal(Y.fromBits(bits).num, num)
  assert.equal(Y.combine(upper.bits, lower.bits).num, num)
  for (let pos = 1; pos <= 6; pos++) {
    const changed = Y.change(num, pos)
    assert.deepEqual(Y.differences(num, changed.num), [pos])
    assert.equal(Y.change(changed.num, pos).num, num)
  }
  for (const op of [Y.reverse, Y.opposite, Y.swap]) assert.equal(op(op(num).num).num, num)
  assert.equal(Y.reverse(num).bits, [...bits].reverse().join(''))
  assert.equal(Y.opposite(num).bits, bits.replace(/[01]/g, d => d === '1' ? '0' : '1'))
  assert.equal(Y.swap(num).bits, bits.slice(3) + bits.slice(0, 3))
  assert.equal(Y.nuclear(num).bits, bits.slice(1, 4) + bits.slice(2, 5))
  const center = bits.slice(2, 4)
  assert.equal(Y.nuclear(Y.nuclear(num).num).bits, center.repeat(3))
  for (const end of rows) {
    const steps = Y.differences(num, end.num)
    assert.equal(Y.path(num, steps).at(-1), end)
  }
}
assert.equal(Y.select('1xxxx0').length, 16)
assert.equal(Y.combine('000','111').fullName, '地天泰')
assert.equal(Y.change(61, 2).name, '益')
assert.deepEqual(Y.path(24, [2,3]).map(h => h.name), ['复','临','泰'])
assert.deepEqual(Y.path(24, [3,2]).map(h => h.name), ['复','明夷','泰'])
const together = rows.filter(h => new Set(Object.keys(Y.sources).map(k => Y.transform(h.num, k).num)).size === 1)
assert.deepEqual(together.map(h => h.num), [63, 64])
for (const v of [0,65,1.5,'2',NaN]) assert.throws(() => Y.get(v))
for (const v of [0,7,2.5,undefined]) assert.throws(() => Y.change(1,v))
for (const bad of ['101','101x01',101010]) assert.throws(() => Y.fromBits(bad))
assert.throws(() => Y.select('10x2xx'))
assert.throws(() => Y.combine('00','1101'))
assert.throws(() => Y.transform(1,'constructor'))
console.log('OK: 64 hexagrams, 384 line changes and 4096 ordered pairs.')

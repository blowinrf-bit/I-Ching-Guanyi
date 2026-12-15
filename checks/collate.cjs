// 在项目根目录运行 node checks/collate.cjs。只读核验，离线可用。
// received-text.json 为维基文库简体显示《周易正义》六十四篇的经传摘录，
// 去疏文及王注，摘句处整理了引号与标点，卦名“乾”恢复本字。
// 文库原页电子录文也可能有误，本表只作参校，不能代替书影。
// revisions.json 中的 t、r、z 分别记录正义、阮刻注疏、本义各卷的版本。
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const witness = require('./received-text.json')
const versions = require('./revisions.json')
global.window = global
require('../dist/book64.js')
require('../dist/collation.js')
const {notes, urls} = GYProof
const clean = x => x.replace(/[^\p{L}]/gu, '')
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex')
const unique = vs => new Set(vs).size
const keyed = (n, field) => n + '/' + field
assert.equal(BOOK.length, 64)
assert.equal(unique(BOOK.map(h => h.bits)), 64)
assert.equal(witness.length, 64)
assert.equal(urls.length, 64)
assert.equal(unique(urls), 64)
assert.equal(versions.t.length, 64)
assert.equal(versions.r.length, 6)
assert.equal(versions.z.length, 2)
assert.equal(notes.length, 52)
assert.equal(unique(notes.map(x=>keyed(x.n,x.field))), notes.length)
const byKey = new Map(notes.map(x=>[keyed(x.n,x.field),x]))
const previous = JSON.parse(JSON.stringify(BOOK))
let checked = 0, changes = 0, punctuation = 0, variants = 0, reconciled = 0
const matched = new Set(), classes = {}
const verify = (n, id, type, node, ref, before, attr, field=attr) => {
  const key = keyed(n,field)
  const current = node[attr], second = ref[attr]
  assert.equal(typeof current, 'string', key)
  assert.equal(typeof second, 'string', key)
  assert.ok(clean(current).length && clean(second).length, key)
  const entry = byKey.get(key)
  if(entry) {
    matched.add(key)
    assert.ok(entry.note && entry.suggestion, key)
    assert.equal(entry.s, id, key)
    assert.equal(entry.chosen, n===50 ? entry.from : entry.suggestion, key)
    const c = entry.chosen.split('…'), orig = entry.from.split('…'), alt = entry.to.split('…')
    assert.equal(c.length, orig.length, key)
    assert.equal(c.length, alt.length, key)
    // “…” 表示同一段落中有两处异文。每个摘字都应能单独定位。
    for(let i=0; i<c.length; i++) {
      assert.equal(current.split(c[i]).length,2,key+' 选字不唯一')
      assert.equal(second.split(alt[i]).length,2,key+' 参校摘字不唯一')
      before[attr] = before[attr].replace(c[i],orig[i])
    }
    if(entry.punc) {
      assert.notEqual(current,before[attr])
      assert.equal(clean(current),clean(before[attr]),key)
      punctuation++
    } else {
      assert.notEqual(clean(before[attr]),clean(second),key)
      // 换回参校摘字后，每一处文字差异都得到解释。
      const aligned = c.reduce((v,u,i)=>v.replace(u,alt[i]),current)
      assert.equal(clean(aligned),clean(second),key+' 段内尚有未注异文')
      variants++
      if(clean(current)!==clean(before[attr])) changes++
    }
  } else {
    assert.equal(clean(current),clean(second),key+' 尚无校记')
  }
  if(clean(current)===clean(second)) reconciled++
  assert.ok(entry || clean(before[attr])===clean(second),key)
  classes[type] = (classes[type]||0)+1
  checked++
}
for(let i=0; i<64; i++) {
  const n=i+1, h=BOOK[i], a=witness[i], b=previous[i]
  assert.equal(n,h.num)
  assert.equal(n,a.num)
  assert.equal(h.name,a.name)
  assert.equal(h.yao.length,6)
  assert.equal(a.yao.length,6)
  assert.equal(!!h.extra,n<=2)
  assert.equal(!!a.extra,n<=2)
  assert.equal(a.url,urls[i])
  assert.ok(urls[i].endsWith(versions.t[i].name))
  verify(n,0,'卦辞',h,a,b,'gua')
  verify(n,8,'彖',h,a,b,'tuan')
  verify(n,7,'大象',h,a,b,'xiang')
  for(let p=0; p<6+(n<=2); p++) {
    const get = z => p===6 ? z.extra : z.yao[p]
    const line=get(h), other=get(a), before=get(b)
    assert.equal(line.label,other.label)
    const polarity = h.bits[p]==='1'?'九':'六'
    const expected = p===6 ? (n===1?'用九':'用六') : p===5 ? '上'+polarity :
      p===0 ? '初'+polarity : polarity+'一二三四五'[p]
    assert.equal(line.label,expected)
    for(const f of ['text','xiang']) {
      verify(n,p===6?9:p+1,f==='text'?'爻辞含用九用六':'小象',line,other,before,f,line.label+f)
    }
  }
}
assert.equal(matched.size,notes.length)
assert.equal(variants,50)
assert.equal(checked,964)
assert.equal(changes,22)
assert.equal(punctuation,2)
// 回退校记中的选字与句读，应逐字还原第六版数据（包括标点）。
assert.equal(digest(previous),'07715997418ec79b058e7d63237ab12fb2153f9296e6236e943f98b013e7157d')
console.log(JSON.stringify({checked,classes,variants,changes,punctuation,notes:matched.size,reconciled},null,2))

/* 逐段核对经传、译文、回指文字及每个卦画的落点。 */
const assert = require('node:assert/strict'), fs=require('fs')
global.Yijing=require('../dist/yijing.js')
global.window=global;global.GYOrigin={};global.GYTrace={};global.Volume={prefix:'check-'}
global.document={addEventListener(){}}
global.addEventListener=()=>{}
const modules=['book64','folio','wan','image-reading','shape-text','lens','after-text','reading']
for (let i=1;i<=4;i++) for(const k of ['origin','gloss','trace','wings'])modules.push(k+i)
const html=fs.readFileSync(__dirname+'/../dist/guanyi.html','utf8')
for (const file of modules)require('../dist/'+file+'.js')
// Check the two data sources really agree on names, order and orientation.
const Y = require('../dist/yijing.js')
for (const h of BOOK) {
  assert.equal(Y.get(h.num).bits, h.bits)
  assert.equal(Y.fromBits(h.bits).name, h.name)
}

for (const file of [...modules.map(k=>k+'.js'),'after.css','after.js','reading.css'])assert.ok(html.includes(fs.readFileSync(__dirname+'/../dist/'+file,'utf8').replace(/\r\n/g,'\n')),file+' offline')
const stats={count:0,notes:0,art:0,words:0,shapes:0,lines:0,story:0}
const tags=new Set(['字义','句法','补意','取象'])
const unique=(sentence,part,where)=>{assert.ok(part&&sentence.indexOf(part)>=0&&sentence.indexOf(part)===sentence.lastIndexOf(part),where+'('+part+') '+sentence)}
for(const h of BOOK){
 const n=h.num,g=GYGloss[n],t=GYTrace[n],w=GYWings[n]
 const raw=[h.gua,...h.yao.map(y=>y.text),h.xiang,h.tuan,h.extra?.text]
 for(let s=0;s<=(h.extra?9:8);s++){
   const src=raw[s]
   const check=(old,translation,x)=>{
    const [word,ink,kind,why]=Reading.section(n,s,x),where=n+'.'+s+'-'+x
    unique(old,ink,where);unique(translation,word,where)
    assert.ok(tags.has(kind)&&why.length>=15&&why.length<95,where+' '+kind+why)
    stats.notes++
   }
   check(src,s===8?w[0]:s===7?GYLens[n][1]:g.t[s===9?7:s],false)
   if(s===9||s>0&&s<7)check(s===9?h.extra.xiang:h.yao[s-1].xiang,w[s===9?7:s],true)
   stats.count++
 }
 const [slot,q,words]=GYShape[n]
 unique(raw[slot],q,'shape '+n)
 assert.equal(Reading.segment(n).replace(/<[^>]*>/g,''),q)
 assert.ok(words.length>=2)
 for(const [key,pos,label] of words){unique(q,key,'term '+n);assert.match(pos,/^[1-6]+$/);assert.equal(pos.length,new Set(pos).size);assert.ok(label.length>10); stats.words++;stats.lines+=pos.length}
 stats.shapes++
 const [text,scene,question,reading]=GYAfter[n]
 assert.ok(text.length>3&&scene.length>=35&&question.endsWith('？')&&reading.length>=24,n+' '+question);stats.story++
 assert.ok(GYImages[n].length>12&&raw[+Wan.motifs[n][0]].includes(Wan.motifs[n].slice(1)),n+' '+Wan.motifs[n]);stats.art++
}
assert.equal(stats.notes,964);assert.equal(stats.words,197);assert.equal(stats.story,64)
console.log(stats)


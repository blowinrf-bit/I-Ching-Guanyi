// 用实际经传逐条检查笺注、白话和校读摘句，浏览器另检版面与交互。
const assert=require('node:assert/strict')
const fs=require('node:fs')
global.Yijing=require('../dist/yijing.js')
global.window=global
global.SEQUENCE={};global.Volume={prefix:'test-'}
let sheet
global.addEventListener=()=>{}
global.document={
 addEventListener(){},dispatchEvent(){},body:{appendChild(el){sheet=el}},
 createElement(){return {setAttribute(){},addEventListener(){},showModal(){this.open=true},querySelector(){return {focus(){}}}}}
}
for(const file of ['book64','folio','sequence1','sequence2','gloss1','gloss2','gloss3','gloss4','wings1','wings2','wings3','wings4','lens','margin','inquiry','jian']){
 require('../dist/'+file+'.js')
}
const normalize=t=>t.replace(/[《》「」。，、；：！？“”\s]/g,'')
let seen=0,quotes=0,wing=0
for(const h of BOOK){
 let n=h.num,[pos,quote]=GYInquiry.lines[n-1]
 assert.equal(GYInquiry.qs[n].length,2)
 assert.ok(GYInquiry.names[n-1].includes(h.name))
 for(let s=0;s<=(n<=2?9:8);s++){
   const l=Folio.label(n,s),y=s===9?h.extra:h.yao[s-1]
   const raw=s===0?h.gua:s===7?h.xiang:s===8?h.tuan:y.text
   if(l===pos){assert.ok(normalize(raw).includes(normalize(quote)),n+' '+pos+' '+quote);quotes++}
   let val=Jian.translation(n,s)
   assert.ok(typeof val==='string'&&val.length>0)
   assert.ok(Jian.inline(n,s).replace(/<[^>]+>/g,"").includes(val))
   Jian.open(n,s)
   const html=sheet.innerHTML
   assert.ok(!/undefined|\[object Object\]|null/.test(html),n+'.'+s+' note')
   assert.ok(html.includes(raw)&&html.includes(val),n+'.'+s)
   if(s===0)assert.ok(html.includes(GYInquiry.qs[n][0])&&html.includes(GYInquiry.qs[n][1]))
   seen++
   if(y){
    const trans=GYWings[n][s===9?7:s]
    assert.ok(html.replace(/<\/?mark>/g,"").includes(y.xiang)&&html.includes(trans)&&Jian.small(n,s).includes(trans))
    Jian.open(n,s,{hasAttribute(){return true}})
    assert.ok(sheet.innerHTML.includes(y.xiang)&&sheet.innerHTML.includes(trans))
    wing++
   }
 }
}
assert.equal(quotes,64);assert.equal(seen,578);assert.equal(wing,386)
assert.equal(GYInquiry.comparisons.length,32)
assert.equal(Jian.enabled(),true);Jian.toggle();assert.equal(Jian.enabled(),false)
for(const name of ['inquiry.js','jian.js','pairs-reading.js','season.js','margin.js','theatre.js','thread.js','fold.js','main.js','jian.css','pairs-reading.css']){
 let text=fs.readFileSync(__dirname+'/../dist/'+name,'utf8').replace(/\r\n/g,'\n')
 assert.ok(fs.readFileSync(__dirname+'/../dist/guanyi.html','utf8').includes(text),'offline: '+name)
}
console.log({seen,wing,quotes,translated:seen+wing,offline:'ok'})


(function(){
'use strict'
const F=Folio
const section=(n,s,x)=>x?GYTrace[n][s===9?8:s]:s===7?GYTrace[n][7]:s===8?GYTrace[n][0]:GYOrigin[n][s===9?7:s]
function spanIn(el,needle,start=0){
 const i=el.textContent.indexOf(needle,start)
 if(i<0)return []
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),matches=[]
 let pos=0
 for(let a=walker.nextNode();a;a=walker.nextNode()){
   const lo=Math.max(0,i-pos),hi=Math.min(a.length,i+needle.length-pos)
   if(hi>lo)matches.push([a,lo,hi])
   pos+=a.length
 }
 return matches
}
function enclose([a,lo,hi],tag,cls){
 const piece=a.splitText(lo)
 piece.splitText(hi-lo)
 const el=document.createElement(tag)
 el.className=cls;piece.replaceWith(el);el.append(piece)
 if(tag==='button')el.type='button'
 return el
}
function reset(area){
 area.querySelectorAll('.yx-key[aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'))
 area.querySelectorAll('.yx-glow').forEach(em=>em.classList.remove('yx-glow'))
 area.querySelectorAll('.yx-note').forEach(node=>node.remove())
}
function pair(old,now,n,s,small=false){
 if(!old||!now||now.querySelector('.yx-key'))return
 const [word,ink,kind,why]=section(n,s,small)
 const needle=spanIn(now,word,now.querySelector(':scope>small:first-child,:scope>span:first-child')?.textContent.length||0)
 if(needle.length!==1||needle[0][0].parentElement.closest('button'))return
 const source=spanIn(old,ink,old.querySelector(':scope > span:first-child')?.textContent.trim()==='传 · 小象'?'传 · 小象'.length:0)
 if(!source.length)return
 const marks=source.map(range=>enclose(range,'span','yx-ink'))
 const button=enclose(needle[0],'button','yx-key')
 button.title='这几个字是怎么译出来的？'
 button.setAttribute('aria-expanded','false')
 button.onclick=()=>{
   const active=button.getAttribute('aria-expanded')==='true'
   const context=button.closest('.lv-copy,.jn-sheet,.s-note,.lv-sides article,.t-peek')||now
   reset(context)
   if(active)return
   const tip=document.createElement('div')
   tip.className='yx-note';tip.setAttribute('role','status')
   tip.innerHTML=`<div><b>${kind}</b><span>${word}　←　${ink}</span><button type="button" aria-label="收起译注">×</button></div>${why}`
   const inP=now.tagName==='P'
   if(inP||now.classList.contains('pr-translation'))now.after(tip)
   else now.insertBefore(tip,now.querySelector('.jn-prompt'))
   tip.querySelector('button').onclick=()=>{reset(context);button.focus({preventScroll:true})}
   marks.forEach(a=>a.classList.add('yx-glow'))
   button.setAttribute('aria-expanded','true')
   if(tip.getBoundingClientRect().bottom>innerHeight-8)tip.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 return button
}
// 原文仍是那一段，切深浅、开笺注和看别卦，都不改动原来的字与索引。
function words(n) {
 const [,quote,items]=GYShape[n]
 return items.map(([word,lines,why,which=1],index)=>{
    let i=-1
    for(let k=0;k<which;k++)i=quote.indexOf(word,i+1)
    return {word,lines,why,index,i}
 })
}
function segment(n){
 let out='',offset=0
 const raw=GYShape[n][1]
 for(const t of words(n).sort((a,b)=>a.i-b.i)){
   out+=raw.slice(offset,t.i)+`<button type="button" data-piece="${t.index}" aria-pressed="false">${t.word}</button>`
   offset=t.i+t.word.length
 }
 return out+raw.slice(offset)
}
function touch(old,n){
 const start=old.textContent.indexOf(GYShape[n][1])
 if(start<0)return
 for(const t of words(n)){
    const [pos]=spanIn(old,t.word,start+t.i)
    if(!pos||pos[0].parentElement.closest('button')||pos[2]-pos[1]!==t.word.length)continue
    const key=enclose(pos,'button','gx-ink')
    key.dataset.shape=n;key.dataset.piece=t.index
    key.setAttribute('aria-haspopup','dialog');key.title='看「'+t.word+'」在卦画中的位置'
 }
}
const tri={'111':'天乾','000':'地坤','100':'雷震','010':'水坎','001':'山艮','011':'风巽','101':'火离','110':'泽兑'}
function figure(n){
 const h=BOOK[n-1]
 return [3,0].map(offset=>{
   const t=tri[h.bits.slice(offset,offset+3)]
   return `<div class="gx-halves"><div class="gx-label">${t[0]}<sub>${t[1]}</sub><small>${offset?'上卦 · 外':'下卦 · 内'}</small></div><div>${[2,1,0].map(j=>{
      const k=j+offset
      return `<div class="gx-bar" data-pos="${k+1}"><i class="${h.bits[k]==='0'?'gx-open':''}"></i><span>${h.yao[k].label}</span></div>`
   }).join('')}</div></div>`
 }).join('')
}
let panel
function openShape(n,initial=0){
 if(!GYShape[n])return
 if(!panel){
   panel=document.createElement('dialog')
   panel.className='gx-sheet'
   panel.setAttribute('aria-labelledby','gx-title')
   document.body.append(panel)

 }
 function paint(num,index){
   const [s]=GYShape[num],bits=words(num)
   const tai=num===11||num===12
   panel.innerHTML=`<div class="gx-wrap">
   <header><h2 id="gx-title">${F.name(num)}　<span>${F.label(num,s)}${num===11||num===12?' · 摘句':''}</span></h2><button type="button" autofocus data-gx-close>合上　×</button></header>
   <div class="gx-pair"><div class="gx-diagram" role="img">${figure(num)}</div>
   <div class="gx-words"><small>${tai?'点四个字里的任一个，看它落在哪三画。':'点句中有线的字，看它落在哪几画。'}</small>
   <div class="gx-phrase${tai?' gx-four':''}">${segment(num)}</div>
   <div class="gx-answer" aria-live="polite"></div></div></div>
   <footer><a href="#read/${num}/${s}">读${BOOK[num-1].name}卦原文</a>${tai?`<button type="button" data-reverse>上下互换，读${num===11?'否':'泰'}　⇅</button>`:`<a href="#change/${num}">试一爻之变　›</a>`}</footer></div>`
   let picked=0
   const keys=[...panel.querySelectorAll('button[data-piece]')]
   function light(k){
      const r=bits[k]||bits[0];picked=r.index
      const bars=[...panel.querySelectorAll('[data-pos]')]
      bars.forEach(b=>b.classList.toggle('gx-picked',r.lines.includes(b.dataset.pos)))
      keys.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.piece)===picked))
      const positions=[...r.lines].map(j=>F.label(num,Number(j))).join('、')
      const chart=panel.querySelector('.gx-diagram')
      chart.setAttribute('aria-label',F.name(num)+'，点亮'+positions)
      chart.dataset.direction=tai?(r.word==='往'?'up':r.word==='来'?'down':''):''
      panel.querySelector('.gx-answer').innerHTML=`<p><span>图解</span>${r.why}</p><small>${positions}</small>`
   }
   light(index)
   panel.onclick=e=>{
     const sel=e.target.closest('button[data-piece]')
     if(sel){light(+sel.dataset.piece);return}
     if(e.target.closest('[data-reverse]')){
       const other=23-num
       const chosen=words(other).find(t=>t.word===bits[picked].word)
       paint(other,chosen?.index||0)
       panel.querySelector('[data-reverse]').focus({preventScroll:true})
       return
     }
     if(e.target===panel||e.target.closest('[data-gx-close],a'))panel.close()
   }
   panel.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       e.preventDefault()
       light((picked+(e.key==='ArrowRight'?1:-1)+bits.length)%bits.length)
       panel.querySelector('[aria-pressed=true]').focus()
     }
   }
 }
 paint(n,initial)
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-shape]')
 if(b)openShape(+b.dataset.shape,Number(b.dataset.piece)||0)
})
window.addEventListener('hashchange',()=>{if(panel?.open)panel.close()})
function paper(container,n,s,xi,trigger){
 container.toggleAttribute('data-primer',n===1&&(s===1||s===2)&&!xi)
 const target=pair(container.querySelector('.jn-original'),container.querySelector('.jn-translation'),n,s,xi)
 const cross=[...container.querySelectorAll('.jn-echo')].find(el=>el.firstElementChild?.tagName==='SMALL')
 if(cross&&(s>0&&s<7||s===9))pair(cross,cross.querySelector('p'),n,s,!xi)
 if(trigger?.hasAttribute('data-trace'))target?.click()
}
function book(area,n){
 area.classList.add('yx-book')
 const copy=area.querySelector('.lv-copy'),aside=area.querySelector('.lv-spread aside')
 const show=document.createElement('button')
 show.className='gx-peek';show.type='button';show.dataset.shape=n;show.setAttribute('aria-haspopup','dialog')
 show.innerHTML=`<span>点字看卦画</span><i>›</i>`
 aside.querySelector('.lv-parts').after(show)
 const where=area.querySelector('.lv-choice'),tabs=area.querySelector('.mg-tabs')
 const rail=document.createElement('div')
 rail.className='yx-rail';where.before(rail);rail.append(where,tabs)
 const more=document.createElement('details')
 more.className='yx-deeper'
 more.innerHTML='<summary>细读</summary><div></div>'
 const holder=more.querySelector('div')
 for(const b of tabs.querySelectorAll('button[data-depth=word],button[data-depth=sense]'))holder.append(b)
 holder.append(where.querySelector('.lv-toggle'),tabs.querySelector('a'))
 tabs.append(more)
 const advice=document.createElement('div')
 advice.className='yx-help';advice.innerHTML='<span>译文</span>寻原字　'+(area.querySelector('.same')?'<span class="yx-dotted">点线</span>读别处　':'')+'<span class="yx-line">原文</span>看卦画'
 const old=area.querySelector('.echo-tip')
 if(old)old.remove()
 area.querySelector('.mg-hint').after(advice)

 const sync=()=>{
   const d=area.dataset.depth
   holder.querySelector('.lv-toggle').setAttribute('aria-pressed',String(area.classList.contains('lv-only')))
   more.querySelector('summary').textContent=d==='word'?'解字':d==='sense'?'会意':'细读'
   more.classList.toggle('yx-open',d==='word'||d==='sense')
   reset(copy)
 }
 sync()
 tabs.addEventListener('click',e=>{
   if(e.target.closest('button,a')){sync();more.open=false}
 })
 area.addEventListener('click',e=>{if(!more.contains(e.target))more.open=false})
 area.addEventListener('keydown',e=>{if(more.open&&e.key==='Escape'){more.open=false;more.querySelector('summary').focus()}})
 for(const section of copy.querySelectorAll('.lv-block')){
   const s=Number(section.dataset.part),old=section.querySelector('.mg-original'),now=section.querySelector('.jn-lite')
   if(s===GYShape[n][0])touch(old,n)
   pair(old,now,n,s)
   const note=section.querySelector('.lv-note.mg-original')
   if(note){
     const small=section.querySelector('.jn-small')
     pair(note,small,n,s,true)
     const unfold=document.createElement('button');unfold.type='button'
     unfold.className='yx-mini';unfold.textContent='小象'
     unfold.setAttribute('aria-expanded','false')
     unfold.onclick=()=>{
       const v=unfold.getAttribute('aria-expanded')!=='true'
       unfold.setAttribute('aria-expanded',v);section.classList.toggle('yx-both',v)
     }
     now.append(unfold)
   }
 }
 const path=document.createElement('a');path.href='#after/'+n;path.className='yx-story'
 path.innerHTML=`<small>后来呢？　·　${F.name(n)}</small><span>${GYAfter[n][2]}　›</span>`
 copy.querySelector('.lv-foot').before(path)
}
window.Reading={book,section,pair,paper,openShape,words,segment}
})()


(function(){
'use strict'
const F=Folio,pad=F.pad
const fromStore=()=>{const v=F.get('after',1);return Number.isInteger(v)&&v>=1&&v<=64?v:1}
const art=n=>{const cap=Wan.motifs[n],s=Number(cap[0])
 return `<figure class="ax-print">
 <button type="button" aria-expanded="false" class="ax-oil" aria-controls="ax-lens" aria-label="读图 · ${cap.slice(1)}">${gyPlate(n)}</button>
 <figcaption><button type="button" aria-expanded="false" class="ax-caption" aria-controls="ax-lens"><small>画中</small>${cap.slice(1)}<i aria-hidden="true"></i></button>
 <div id="ax-lens" hidden><p><small>画意</small>${GYImages[n]}</p><button type="button" data-jian="${n}.${s}" aria-haspopup="dialog">读${BOOK[n-1].name} · ${F.label(n,s)}　›</button></div></figcaption></figure>`
}
function menu(current){
 const family=(begin,end)=>BOOK.slice(begin-1,end).map(h=>`<a href="#after/${h.num}"${h.num===current?' aria-current="page"':''}><span>${pad(h.num)}</span>${h.name}</a>`).join('')
 return `<dialog class="ax-menu" aria-label="后来呢 · 卦序目次"><div><header>后来呢？<button type="button" autofocus data-close>合上　×</button></header>
 <div class="ax-map"><h2>上篇</h2>${family(1,30)}<h2>下篇</h2>${family(31,64)}</div>
 <p>依通行本《序卦传》串读六十四卦。古文用简体，标点略作整理。故事从一粒谷写起，人物和情节为今人创作。上篇止于离，下篇另起。末页回乾是本书安排。</p><a href="${GYAfterSource}" target="_blank" rel="noreferrer noopener">核对《序卦传》 ↗</a>　<a href="#book">去卦书</a></div></dialog>`
}
function after(root,a){
 const n=/^(?:[1-9]|[1-5]\d|6[0-4])$/.test(a)?Number(a):fromStore()
 if(!a||String(n)!==a)history.replaceState(null,'','#after/'+n)
 F.save('after',n)
 const [quotation,scene,question]=GYAfter[n],h=BOOK[n-1]
 const previous=n>1?`#after/${n-1}`:'#after/64',next='#after/'+(n===64?1:n+1)
 root.className='ax-page'
 const full=F.name(n)
 document.title=full+' · 后来呢？｜观易'
 const parts=[[1,30],[31,64]].map(([i,j])=>`<div>${BOOK.slice(i-1,j).map(k=>`<span class="${k.num<n?'ax-past':k.num===n?'ax-now':''}">${F.icon(k.bits)}</span>`).join('')}</div>`).join('')
 root.innerHTML=`<div class="ax-bar"><a href="${previous}" class="ax-prev" rel="prev">‹　${n===1?'末页':'前一卦'}</a>
 <button class="ax-contents" type="button" aria-haspopup="dialog">后来呢？　<span>${pad(n)} / 64</span><i aria-hidden="true"></i></button>
 <a class="ax-read" href="#read/${n}/0">读${h.name}卦　›</a></div>
 <article>
 ${art(n)}
 <div class="ax-text">
 <header><h1>${h.name}</h1><button type="button" data-shape="${n}" aria-haspopup="dialog" title="点字看卦画">${F.icon(h.bits)}<span><span>${full}</span><small>点字看卦画　›</small></span></button></header>
 <div class="ax-quote"><small>序卦传摘句 · ${n<=30?'上':'下'}篇</small><blockquote>${quotation}</blockquote><button type="button" class="ax-plain" aria-expanded="${Jian.enabled()}">${Jian.enabled()?'收起白话':'读白话'}</button><p${Jian.enabled()?'':' hidden'}>${GYAfter[n][3]}</p></div>
 <p class="ax-scene"><small>今人故事</small>${scene}</p>
 <a href="${next}" rel="next" class="ax-next"><span>${question}</span><b>${n===64?'回到开头':n===30?'翻到下篇':'后来呢'} <svg width="36" height="16" viewBox="0 0 36 16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="M1 9H33L25 3"/></svg></b></a>
 </div>
 </article>
 <button type="button" class="ax-trail" aria-haspopup="dialog" aria-label="从六十四卦中选一页"><span>上</span>${parts}<span>下</span></button>
 ${menu(n)}`
 const toggle=root.querySelector('.ax-plain')
 toggle.onclick=()=>{
   Jian.toggle()
   toggle.setAttribute('aria-expanded',String(Jian.enabled()))
   toggle.textContent=Jian.enabled()?'收起白话':'读白话'
   toggle.nextElementSibling.hidden=!Jian.enabled()
 }
 const dialog=root.querySelector('.ax-menu'),box=root.querySelector('#ax-lens')
 root.querySelectorAll('.ax-oil,.ax-caption').forEach(b=>b.onclick=()=>{
   box.hidden=!box.hidden
   root.querySelectorAll('[aria-controls="ax-lens"]').forEach(r=>r.setAttribute('aria-expanded',String(!box.hidden)))
 })
 root.querySelectorAll('.ax-contents,.ax-trail').forEach(b=>b.onclick=()=>{
    dialog.showModal()
    dialog.querySelector('[aria-current]').scrollIntoView({block:'nearest'})
 })
 dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a, [data-close]'))dialog.close()}
 const arrows=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest('summary, select, input, textarea, [contenteditable]'))return
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();location.hash=e.key==='ArrowRight'?next:previous}
 }
 window.addEventListener('keydown',arrows)
 return ()=>{window.removeEventListener('keydown',arrows);if(dialog.open)dialog.close()}
}
window.Later={after,fromStore}
})()


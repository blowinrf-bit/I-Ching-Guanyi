(()=>{
const colors=['#236f59','#415c86','#9d4b35']
const labels=['拔茅','候舟','一爻']
const tags=['位','时','变'],links=['grass','gate','walk']
window.chapterRail=(root,r)=>{
 const nav=document.createElement('nav')
 nav.className='field-nav';nav.setAttribute('aria-label','位、时、变')
 nav.innerHTML=links.map((x,i)=>`<a href="#${x}" style="--t:${colors[i]}" ${x===r?'aria-current="page"':''}><span>${tags[i]}</span>${labels[i]}</a>`).join('')+'<a class="field-save" href="#download">存离线版</a>'
 root.after(nav)
}
const renderLines=(mode)=>{
 const tips=mode===3?5:0, dest=mode===4?46:mode===1?11:12
 const xx=BOOK[10],yy=BOOK[dest-1],y=i=>164-i*23
 let strands='',a='',b=''
 function stroke(x,z,bit,flag){
   return `<path d="M${x} ${z} ${bit==='1'?'h94':'h39m16 0h39'}" stroke="${flag?'#ac4727':'#286353'}" stroke-width="9" />`
 }
 for(let i=5;i>=0;i--){
    let j=mode===3?5-i:i
    let path=`M154 ${y(i)} C253 ${y(i)} 282 ${y(j)} 378 ${y(j)}`
    strands+=`<path d="${path}" class="gr-string${!i?' gr-chosen':''}" pathLength="1" style="--d:${i*36}ms"/>`
    if(!i)strands+=`<circle r="5" fill="#ad3b22" cx="378" cy="${y(j)}" class="gr-stop"/>`
    a+=stroke(45,y(i),xx.bits[i],!i)
    b+=stroke(393,y(j),yy.bits[j],!i)
 }
 const final=mode===1?'原位':yy.name+' · '+yy.yao[tips].label
 return `<svg viewBox="0 0 532 195" aria-label="泰初九，${final}" role="img">
  <path class="gr-rootline" d="M114 -55 Q12 -36 17 54 T15 149 Q14 165 46 164" fill="none" stroke="#b26337" stroke-width="2.3" stroke-linecap="round" pathLength="1"/><g fill="none">${strands}${a}<g class="gr-target">${b}</g></g>
  <g text-anchor="middle" fill="currentColor" font-size="21"><text x="93" y="25">泰 · 初九</text><text x="441" y="25">${final}</text></g>
  </svg>`
}
window.freshGrass=(root,s)=>{
 let chosen=false,mode=Number.isInteger(+s)&&+s>=1&&+s<=4?+s:0
 root.className='gr-room'
 root.innerHTML=`<section class="gr-sheet">
   <div class="gr-write">
    <div class="gr-start">
     <div class="gr-book"><i></i>地天泰　·　初九</div>
     <h1><span>拔</span><span>茅</span></h1>
     <p>选一株，慢慢向上提。</p>
     <button class="gr-pick"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M22 36C22 24 21 13 31 6Q36 20 22 24M22 31Q21 16 7 15Q8 28 22 31" fill="currentColor"/><path d="M22 36v-8" stroke="currentColor" stroke-width="2"/></svg>轻点拔起</button>
    </div>
    <div class="gr-after">
      <div class="gr-copy" aria-live="polite"></div>
      <div class="gr-tests" role="group" aria-label="用三种方式改变《泰》">
        <button data-gr="2">换阴阳<small>错卦</small></button>
        <button data-gr="3">倒过来<small>综卦</small></button>
        <button data-gr="4">变初爻<small>一爻变</small></button>
      </div>
      <div class="gr-more"></div>
    </div>
   </div>
   <div class="gr-desk"><button class="gr-meadow" aria-label="向上拔起一株茅草"><canvas width="1050" height="790"></canvas></button>
    <div class="gr-track"></div>
   </div>
  </section>`
 const $=q=>root.querySelector(q)
 const art=$('.gr-meadow'),track=$('.gr-track'),red=matchMedia('(prefers-reduced-motion:reduce)').matches
 let p=mode?1:0,active=1,frame=0,gesture=null,anim=null,last=0,painted=false
 const ink=drawRhizome($('canvas'))
 function plant(now){
   if(anim){
     let f=Math.min(1,(now-anim.at)/anim.ms)
     p=anim.p+(anim.dest-anim.p)*(1-(1-f)**3)
     if(f===1){let fn=anim.done;anim=null;fn?.()}
   }
   if(!painted||anim||gesture||now-last>52){
     ink(p,red?0:now*.001,active)
     last=now;painted=true
   }
   frame=(!red||anim||gesture)?requestAnimationFrame(plant):0
 }
 function wake(){painted=false;if(!frame)frame=requestAnimationFrame(plant)}
 function ease(dest,done){
   if(red){p=dest;anim=null;done?.();wake();return}
   anim={p,dest,at:performance.now(),ms:Math.abs(dest-p)*775+120,done};wake()
 }
 function display(i,initial=false){
   const prior=!initial&&mode===0&&i===1&&!red&&root.animate?$('.gr-start span+span').getBoundingClientRect():null
   mode=i
   root.dataset.gr=i
   root.classList.toggle('lifted',!!i)
   art.ariaLabel=i?'重新种下茅草':'向上拔起一株茅草'
   if(!initial){
     history.replaceState(null,'','#grass'+(i?'/'+i:''))
     springs.motif([2,5,4,7,8][i])
   }
   const n=[11,11,12,12,46][i],line=i===3?6:1
   const verse=BOOK[n-1].yao[line-1],mark=['','征','贞','倾','升'][i]
   document.title=(i?BOOK[n-1].name+' · '+verse.label+'｜':'')+'拔茅 · 观易'
   if(!i){track.innerHTML='';return}
   if(!initial&&i===1&&document.activeElement===$('.gr-pick'))$('[data-gr]').focus({preventScroll:true})
   let note=['','只拔一株，几株跟着出来。「茹」说的是牵连的根。读到「征吉」，好像一群人相约出门。','把六笔的阴阳都换过来。根还相连，「征」却换成了「贞」。同行的人，也可以相守。','倒过来和换阴阳，都得到《否》。顺着朱线走，这次初九到了上九。茅草留在初爻，眼前是一个「倾」字。','只把最下面一笔断开，其余五笔原封不动。地仍在上，天成了木。先前拔出的草，这回像是要往上长。'][i]
   let title=verse.text.replace(mark,`<em>${mark}</em>`)
   if(i===1||i===2)title=title.replace('，','，<wbr>')
   $('.gr-copy').innerHTML=`<a class="gr-source" href="#read/${n}/${line}">经　·　${Folio.name(n)}　${verse.label}</a>
     <h2 class="gr-phrase">${title.replace("茅","<b>茅</b>")}</h2>
     <p><small>今读</small>${note}</p>`
   if(prior){
     const m=$('.gr-phrase b'),to=m.getBoundingClientRect()
     m.style.display='inline-block'
     m.animate([{translate:(prior.left-to.left)+'px '+(prior.top-to.top)+'px',scale:Math.min(2,prior.width/to.width),color:'#246644',opacity:.72},{translate:'0 0',scale:1,opacity:1}],{duration:660,easing:'cubic-bezier(.22,.75,.18,1)'})
   }
   track.innerHTML=renderLines(i)+`<p>${['','看朱色这一爻。试着改变《泰》。','六个位置不动，阴阳全部互换。','整幅卦画倒转，底下这一笔到了最上。','一爻动，地天泰成了地风升。'][i]}</p>`
   root.querySelectorAll('[data-gr]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gr===i))
   $('.gr-more').innerHTML=`<button data-again>重来</button><a href="#twin/1/3">两处茅根</a><a href="#${i===4?'walk/11/46':'change/11/'+(i===3?2:i===2?1:4)+'/1'}">${i===4?'沿一爻走':'看卦变'}</a><a href="#gate">去候舟</a>`
 }
 function pull(){
    if(mode||anim?.dest===1)return
    springs.drop(.35)
    ease(1,()=>display(1))
 }
 function reset(){display(0);ease(0);$('.gr-pick').focus({preventScroll:true})}
 function take(e){
    if(e.button!==0||anim?.dest===1)return
    chosen=!!mode;if(mode)return
    const box=art.getBoundingClientRect(),x=(e.clientX-box.left)/box.width
    active=x<.378?0:x>.63?2:1
    anim=null;gesture={x:e.clientX,y:e.clientY,basis:p,height:Math.max(65,box.height*.25)}
    art.setPointerCapture(e.pointerId);wake()
 }
 art.onpointerdown=take
 art.onpointermove=e=>{
   if(!gesture)return
   p=Math.max(0,Math.min(1,gesture.basis+(gesture.y-e.clientY)/gesture.height))
 }
 art.onpointerup=e=>{
    if(!gesture)return
    let touch=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<11
    gesture=null
    if(p>.27||touch)pull()
    else ease(0)
 }
 art.onpointercancel=()=>{gesture=null;ease(mode?1:0)}
 art.onclick=e=>{if(mode){if(!gesture&&p===1&&(chosen||e.detail===0))reset()}else if(e.detail===0)pull()}
 $('.gr-pick').onclick=pull
 $('.gr-after').onclick=e=>{
   let btn=e.target.closest('button')
   if(!btn)return
   if(btn.hasAttribute('data-again'))reset()
   else if(btn.hasAttribute('data-gr'))display(+btn.dataset.gr===mode?1:+btn.dataset.gr)
 }
 display(mode,true);plant(performance.now())
 return ()=>{cancelAnimationFrame(frame);gesture=null}
}
})()

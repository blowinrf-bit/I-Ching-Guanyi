/* 时乘六龙。手在画面上的距离，和六个爻位一一相接。 */
window.Shi=function(root,pos){
 const h=BOOK[0],labels=['潜','见','惕','跃','飞','亢'],short=['潜龙勿用。','见龙在田，','终日乾乾，','或跃在渊，','飞龙在天，','亢龙，有悔。']
 const explain=['龙还在水下。','田野中，龙现身了。','日色将尽，仍不敢懈怠。','跃起，或留在深渊。','天地开阔，龙已在天。','飞得太高，龙回头向下望。']
 let spot=Math.max(0,Math.min(5,(Number(pos)||1)-1))|0, y=spot,raf=0,drag,prior=-1
 const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
 root.className='season'
 root.innerHTML=`<section class="ss-wrap">
 <div class="ss-art"><canvas width="720" height="620" role="img" aria-label="乾卦的龙在水下"></canvas></div>
 <div class="ss-copy">
 <div class="ss-inscription"><span>时</span><a href="#read/1">乾为天</a><i></i><b></b><button type="button" class="ss-bai"></button></div>
 <div class="ss-poem" aria-live="polite"><h1></h1><div class="ss-second"></div></div>
 <div class="ss-footnote"><span>小象</span><q></q></div>
 <button type="button" class="ss-why" aria-haspopup="dialog"></button>
 <div class="ss-turn"><button data-back>退一爻</button><button data-ahead>再上一爻</button></div>
 </div>
 <div class="ss-score" role="group" aria-label="乾卦，自下而上选一爻">${[5,4,3,2,1,0].map(i=>`<button type="button" data-at="${i}" aria-label="${h.yao[i].label} · ${labels[i]}"><span>${h.yao[i].label}</span><i></i><b>${labels[i]}</b></button>`).join('')}</div>
 </section>
 <div class="ss-bottom"><span><svg width="18" height="26" viewBox="0 0 18 26" fill="none" stroke="currentColor" aria-hidden="true"><rect x="4" y="1" width="10" height="24" rx="5"/><circle cx="9" cy="8" r="2.4" fill="currentColor"/></svg>向下拉，展开九二。也可以点选一爻。</span><a class="ss-link" href="#read/1/1">读这一爻</a><a href="#after" class="ss-after">后来呢？</a><a href="#wan">去万象选卦</a><a class="ss-save" href="#download">存离线版</a></div>`
 const $=s=>root.querySelector(s), cs=$('canvas'),draw=DragonSheet(cs)
 const btns=Array.from(root.querySelectorAll('[data-at]'))
 function read(){
   const item=Jian.data.dragons[spot+1],on=Jian.enabled()
   $('.ss-bai').textContent=on?'收起白话':'显示白话'
   $('.ss-footnote span').textContent=on?'今译':'小象'
   const short=['暂且','现身','虽险','或许','大人','过高'][spot]
   const target=$('.ss-footnote q')
   target.textContent=on?item[0]:h.yao[spot].xiang
   if(on&&short&&item[0].includes(short)){
     target.innerHTML=item[0].replace(short,'<button type="button" aria-haspopup="dialog" data-jian="1.'+(spot+1)+'" data-trace class="yx-key">'+short+'</button>')
   }
   $('.ss-why').dataset.jian='1.'+(spot+1)
   $('.ss-why').textContent=!on&&spot===0?'「勿用」要等到什么时候？':item[1]
 }
 $('.ss-bai').onclick=()=>{Jian.toggle();read()}
 function write(){
   let i=spot, a=h.yao[i]
   let txt=a.text
   const first=i===2?'君子终日乾乾，':short[i]
   $('.ss-inscription b').textContent=a.label
   $('.ss-poem h1').textContent=first
   $('.ss-second').textContent=txt.startsWith(first)?txt.slice(first.length):txt.replace(/^[^，。]+[，。]/,'')
   $('.ss-bottom span').lastChild.nodeValue=i===0?'向下拉，展开九二。也可以点选一爻。':i===5?'向上推，回到九五。':'向下拉看'+h.yao[i+1].label+'，向上推看'+h.yao[i-1].label+'。'
   $('.ss-bottom circle').setAttribute('cy',i===5?'18':'8')
   read()
   $('.ss-link').href='#read/1/'+(i+1)
   cs.setAttribute('aria-label','乾 · '+a.label+'。'+explain[i])
   root.dataset.spot=i
   $('[data-back]').disabled=i===0
   $('[data-ahead]').textContent=i===5?'回到初九':'再上一爻'
   btns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.at===i))
   if(prior!==-1)springs.motif(2*i+1)
   document.title='时 · '+a.label+' '+labels[i]+'｜观易'
   prior=i
 }
 function paint(){
   draw(y,quiet?0:performance.now()/1000)
   if(!raf&&!quiet&&!document.hidden&&!drag&&(y===0||y===4))raf=requestAnimationFrame(idle)
 }
 function idle(){
   raf=0
   if(!root.isConnected||document.hidden||drag)return
   if(y===0||y===4)paint()
 }
 function pick(i,save=true){
   if(save&&drag){drag=null;cs.classList.remove('ss-moving')}
   const value=Math.max(0,Math.min(i,5))
   spot=Math.round(value)
   y=save||quiet?spot:value
   if(spot!==prior)write()
   paint()
   if(save)history.replaceState(null,'','#time/'+(spot+1))
 }
 root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.hasAttribute('data-at'))pick(+b.dataset.at)
   if(b.hasAttribute('data-back'))pick(spot-1)
   if(b.hasAttribute('data-ahead'))pick(spot===5?0:spot+1)
 }
 cs.onpointerdown=e=>{
   if(e.button||drag)return
   cs.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,base:spot,step:cs.clientHeight*.77/5,moved:false}
   cs.classList.add('ss-moving')
 }
 function follow(e){
   if(!drag||drag.id!==e.pointerId)return
   const dy=e.clientY-drag.y
   if(Math.hypot(e.clientX-drag.x,dy)>=5)drag.moved=true
   if(drag.moved)pick(drag.base+dy/drag.step,false)
 }
 cs.onpointermove=follow
 cs.onpointerup=cs.onpointercancel=cs.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(e.type==='pointerup')follow(e)
   const tap=e.type==='pointerup'&&!drag.moved
   pick(tap?(spot+1)%6:spot)
 }
 const key=e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('summary,select,input,textarea'))return
 if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();pick(e.key==='Home'?0:e.key==='End'?5:spot+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1))}}
 window.addEventListener('keydown',key)
 document.addEventListener('visibilitychange',paint)
 const obs=new ResizeObserver(paint);obs.observe(cs)
 write();paint()
 return ()=>{cancelAnimationFrame(raf);obs.disconnect();document.removeEventListener('visibilitychange',paint);window.removeEventListener('keydown',key)}
}

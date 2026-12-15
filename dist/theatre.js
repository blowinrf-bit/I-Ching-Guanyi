// The paper edge is drawn at the same physical size across the little stage.
// Keep this off the action buttons and the ice mask. Text stays typeset and sharp.
function impression(svg) {
 const def='<defs><filter id="press-edge" x="-9%" y="-12%" width="118%" height="124%" color-interpolation-filters="sRGB">'+
   '<feTurbulence type="fractalNoise" baseFrequency=".21 .18" numOctaves="2" seed="16" result="fibre"/>'+
   '<feDisplacementMap in="SourceGraphic" in2="fibre" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="shape"/>'+
   '<feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="2" seed="8" result="tooth"/>'+
   '<feColorMatrix in="tooth" type="matrix" values="0 0 0 0 1 0 0 0 0 .96 0 0 0 0 .8 1 0 0 0 -.49" result="dry"/>'+
   '<feComposite in="dry" in2="shape" operator="atop"/></filter></defs>'
 return def+'<g class="t-print" filter="url(#press-edge)">'+svg+'</g>'
}
(()=>{
const F=Folio,{tile,icon,zh,pad,name,label,tone}=F
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const clues={tap:'轻点画中物',still:'停一停，等墨迹晕开',hold:'按住画面一会儿',ring:'轻叩画面',rub:'来回擦一擦',up:'向上提起',down:'向下拖动',left:'往左牵',right:'往右牵',open:'往上揭开',pour:'向右下倾倒',turn:'向左翻过',join:'从两侧向里拢',split:'从中间向外分'}
const marks={tap:'M23 17a5 5 0 1 0 .01 0M23 9a13 13 0 0 1 13 13M23 35a13 13 0 0 1-13-13',still:'M8 23h30M13 19Q20 5 31 19M14 29h18M18 34h10',hold:'M15 13Q6 22 14 33M32 13Q41 23 32 33M23 11Q15 14 18 24T20 35M23 17Q28 17 25 35M24 11Q33 13 30 27',ring:'M8 25Q7 20 15 18M30 18Q40 21 37 26M14 28Q21 31 31 28M22 8v15M11 34Q20 37 34 34',rub:'M9 27L25 10L37 20L22 34H17ZM17 19L30 27M26 34h12',up:'M12 34Q3 14 30 10Q28 30 12 34M12 34L24 17M22 33L32 24M29 35L36 29',down:'M23 9C18 18 12 22 14 29A10 10 0 0 0 33 29Q33 23 23 9ZM18 27Q19 32 22 32',open:'M9 31L13 12L34 9L30 28Z M11 35L32 32L36 13M17 23L25 22',pour:'M9 15L22 7L32 23L18 30ZM13 21L25 14M30 23Q38 25 34 31M34 35V36',turn:'M9 13Q17 9 22 14Q29 9 36 11L35 32Q29 30 22 35Q17 30 10 33ZM22 14V35',join:'M23 10Q10 9 10 22T23 35Q36 36 36 23T23 10M23 10C11 25 34 23 23 35',split:'M21 9C4 11 4 33 21 36ZM27 9C42 13 41 34 27 36Z',left:'M9 14L30 10L35 31L14 35ZM17 18L29 16M19 25L27 23',right:'M37 14L16 10L11 31L32 35ZM28 18L18 16M27 25L19 23'}
const sig=g=>`<svg viewBox="0 0 46 46" aria-hidden="true"><path d="M3 16Q7 5 18 2Q32 0 41 12Q48 25 39 36Q29 48 16 43Q-3 36 3 16" fill="currentColor"/><path d="${marks[g]||marks.tap}" fill="none" stroke="var(--paper)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const source=(h,s)=>s===0?h.gua:s===7?h.xiang:s===8?h.tuan:s===9?h.extra.text:h.yao[s-1].text
const frostRoute=[[115,185],[146,162],[186,141],[221,132],[250,138],[265,153],[246,172],[197,188],[152,192]]
function rubLeaf(hand,word,trail){
 const svg=hand.querySelector('.t-sketch'),ink=svg.querySelector('.t-scuff')
 let textRect
 function point(x,y){
   const pt=textRect?{
     x:Math.max(78,Math.min(318,102+196*(x-textRect.x)/textRect.width)),
     y:Math.max(89,Math.min(218,112+84*(y-textRect.y)/textRect.height))
   }:new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse())
   const pair=[Math.round(pt.x),Math.round(pt.y)],last=trail.at(-1)
   if(!last||Math.hypot(last[0]-pt.x,last[1]-pt.y)>2){
     trail.push(pair)
     if(trail.length>128)trail.shift()
   }
 }
 const paint=(stage,e,p,kind)=>{
   if(stage==='begin'){
      trail.length=0
      paint.onWord=word.parentElement.contains(e.target)
      textRect=paint.onWord?word.getBoundingClientRect():null
   }
   if(e)point(e.clientX,e.clientY)
   const erasing=kind==='rub'
   if(erasing&&trail.length>1)ink.setAttribute('d','M'+trail.join('L'))
   else ink.removeAttribute('d')
   word.style.opacity=erasing?1-p:''
 }
 paint.text=word.parentElement
 return paint
}
function refreeze(hand,word,trail,final,advance){
 const svg=hand.querySelector('.t-sketch')
 const original=trail.filter(([x,y])=>x>59&&x<331&&y>79&&y<232)
 const route=original.length>1?original:frostRoute
 const path='M'+route.join('L')
 const ns='http://www.w3.org/2000/svg'
 const layer=document.createElementNS(ns,'g')
 layer.setAttribute('class','t-freeze')
 svg.append(layer)
 const distance=document.createElementNS(ns,'path')
 distance.setAttribute('d',path)
 const total=distance.getTotalLength()
 const at=f=>distance.getPointAtLength(total*f)
 const mid=at(.58),side=at(.66)
 const angle=Math.atan2(side.y-mid.y,side.x-mid.x)*180/Math.PI
 // Ridges at the contact point, then sixfold crystals along the wiped edge.
 let ribs=''
 for(let i=0;i<8;i++){
   const x=7+i*3.2,y=5+i*2.6
   ribs+='<path class="t-ridge" pathLength="1" stroke-width="1.6" d="M'+(-x)+' 0 C'+[-x,-y*1.62,x,-y*1.4,x,0].join(' ')+' S'+[x/3,y*1.55,-x*.85,y*.46].join(' ')+'"/>'
 }
 let twigs=''
 const count=Math.max(6,Math.min(18,Math.round(total/22)))
 for(let j=0;j<count;j++){
   const spot=at(j/(count-1))
   let flake=''
   for(let i=0;i<6;i++)flake+='<path transform="rotate('+60*i+')" pathLength="1" d="M0 0V-15 M-4-12L0-8L4-12 M-3-7L0-4L3-7"/>'
   twigs+='<g class="t-crystal" style="--order:'+(j/count)+'" transform="translate('+spot.x+' '+spot.y+') rotate('+(j*37)+') scale('+(j%3===0?.97:.6)+')">'+flake+'</g>'
 }
 layer.innerHTML='<g fill="none" stroke="#fffefa" stroke-linecap="round" stroke-width="1.8"><path stroke="#d4eee8" opacity=".45" stroke-width="32" class="t-rime" pathLength="1" d="'+path+'"/><g transform="translate('+mid.x+' '+mid.y+') rotate('+angle+')">'+ribs+'</g>'+twigs+'</g>'
 const handoff=hand.closest('.theatre'),ice=svg.querySelector('.t-scuff')
 if(final)return ()=>{}
 ice.setAttribute('d',path)
 const clamp=x=>Math.max(0,Math.min(1,x))
 let id,elapsed=0,prev=performance.now()
 const marks=[...word.children],crystals=[...layer.querySelectorAll('.t-crystal')]
 const base=layer.querySelector('.t-rime')
 const ridges=[...layer.querySelectorAll('.t-ridge')]
 function draw(p){
   ice.style.opacity=1-clamp((p-.35)*1.68)
   base.style.strokeDasharray=clamp((p-.06)*1.9)+' 1'
   ridges.forEach((el,i)=>el.style.strokeDasharray=clamp((p-.04-i*.026)*4)+' 1')
   crystals.forEach((el,i)=>el.style.strokeDasharray=clamp((p-.19-i*.35/count)*3.5)+' 1')
   marks.forEach((el,i)=>{
     const flow=clamp((p-.48-i*.115)*5.6)
     el.style.clipPath='inset('+((1-flow)*100)+'% 0 0)'
     el.style.opacity=flow
   })
 }
 draw(0)
 function tick(now){
   if(!document.hidden&&!handoff.querySelector('dialog[open]'))elapsed+=Math.min(80,now-prev)
   prev=now
   const p=clamp(elapsed/(reduced.matches?550:3800))
   draw(p)
   if(p>=1)advance()
   else id=requestAnimationFrame(tick)
 }
 id=requestAnimationFrame(tick)
 return ()=>cancelAnimationFrame(id)
}
function gesture(paper,frame,act,stroke){
 if(!frame.actions.length)return ()=>{}
 let raf,id,start,last,total=0,time,percent=0,tip=paper.querySelector('.t-prompt')
 const actions=frame.actions
 const gs=actions.map(x=>x[2])
 const hold=gs.indexOf('hold'),rest=gs.indexOf('still')
 const set=(p,dx,dy,j)=>{
    paper.style.setProperty('--g',Math.min(1,p))
    paper.style.setProperty('--pull',dx)
    paper.style.setProperty('--dx',dx+'px')
    paper.style.setProperty('--dy',dy+'px')
    if(j>=0)paper.dataset.drag=gs[j];else delete paper.dataset.drag
 }
 const clear=()=>{cancelAnimationFrame(raf);stroke?.('end',null,0,'');set(0,0,0,-1);start=null;percent=0;total=0}
 const trigger=j=>{clear();act(j)}
 function ticking(j,d){
   cancelAnimationFrame(raf)
   const init=performance.now()
   let prev=init,elapsed=0
   function step(t){
     if(!document.hidden&&!paper.closest('.theatre')?.querySelector('dialog[open]'))elapsed+=Math.min(80,t-prev)
     prev=t;percent=Math.min(1,elapsed/d)
     set(percent,0,0,j)
     if(percent===1)trigger(j)
     else raf=requestAnimationFrame(step)
   }
   raf=requestAnimationFrame(step)
 }
 function down(e){
   if(start||e.button!==0)return
   e.preventDefault()
   clear()
   start=last={x:e.clientX,y:e.clientY}
   stroke?.('begin',e,0,'')
   time=performance.now();id=e.pointerId
   paper.setPointerCapture(id)
   if(hold!==-1)ticking(hold,920)
   else if(rest!==-1)ticking(rest,1600)
 }
 function move(e){
   if(!start||e.pointerId!==id)return
   const x=e.clientX,y=e.clientY,dx=x-start.x,dy=y-start.y,dist=Math.hypot(dx,dy)
   total+=Math.hypot(x-last.x,y-last.y)
   last={x,y}
   if(dist<6&&total<12)return
   cancelAnimationFrame(raf)
   const dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
   let j=gs.indexOf(dir)
   if(j===-1&&gs.includes('join')&&gs.includes('split')){
      const r=paper.getBoundingClientRect(),cx=r.x+r.width/2
      j=gs.indexOf(Math.abs(x-cx)<Math.abs(start.x-cx)?'join':'split')
   }
   if(j===-1&&gs.includes('up')&&gs.includes('open')&&dir==='down')j=gs.indexOf('open')
   if(j===-1)j=gs.findIndex(k=>['rub','turn','join','split','open','pour'].includes(k))
   if(j===-1){set(0,0,0,-1);return}
   let threshold=Math.min(85,paper.clientWidth*.2)
   let p=gs[j]==='rub'?total/(threshold*2):dist/threshold
   stroke?.('draw',e,Math.min(p,1),gs[j])
   set(p,Math.sign(dx)*Math.min(58,Math.abs(dx)*.48),Math.sign(dy)*Math.min(58,Math.abs(dy)*.48),j)
   if(p>=1)trigger(j)
 }
 function up(e){
   if(!start||id!==e.pointerId)return
   const g=paper.dataset.drag
   let tap=total<13
   if(g&&g!=='hold'&&g!=='still'&&!tap&&parseFloat(paper.style.getPropertyValue('--g'))>.45){trigger(gs.indexOf(g));return}
   if(tap){
     if(stroke?.onWord){trigger(0);return}
     let j=gs.findIndex(a=>a==='tap'||a==='ring')
     if(j===-1&&gs[0]!=='hold'&&gs[0]!=='still'&&gs[0]!=='rub')j=0
     if(j!==-1){trigger(j);return}
   }
   clear()
   const h=gs.indexOf(g||gs[0])
   tip?.animate?.([{opacity:.25},{opacity:1}],{duration:300})
   if(rest===0&&gs.length===1)ticking(rest,4800)
 }
 paper.onpointerdown=down;paper.onpointermove=move;paper.onpointerup=up
 if(stroke)stroke.text.onpointerdown=down
 paper.onpointercancel=clear
 paper.oncontextmenu=e=>e.preventDefault()
 paper.onclick=e=>{if(e.detail===0)trigger(0)}
 if(rest===0&&frame.actions.length===1)ticking(0,4900)
 return ()=>{clear();if(stroke)stroke.text.onpointerdown=null;paper.onpointerdown=paper.onpointermove=paper.onpointerup=paper.onclick=paper.onpointercancel=paper.oncontextmenu=null}
}
function charMarkup(line){
 let temp=document.createElement('div');temp.innerHTML=line
 for(let u of temp.querySelectorAll('u'))u.setAttribute('aria-hidden','true')
 for(let b of temp.querySelectorAll('b[data-k]')){
     let button=document.createElement('button');button.type='button';button.dataset.k=b.dataset.k;button.innerHTML=b.innerHTML;b.replaceWith(button)
 }
 const walker=document.createTreeWalker(temp,NodeFilter.SHOW_TEXT), nodes=[]
 while(walker.nextNode())nodes.push(walker.currentNode)
 nodes.forEach(t=>t.replaceWith(...Array.from(t.textContent,v=>{const a=document.createElement('span');if(/[，、；。！？]/.test(v))a.className='t-mark';a.textContent=v;return a})))
 return temp.innerHTML
}
function animateLetters(root,before){
  if(reduced.matches)return
  let words=Array.from(root.querySelectorAll('h1 span'))
  words.forEach((a,i)=>{
    let k=before.findIndex(x=>x.c===a.textContent&&!x.used)
    if(k===-1||a.closest('u')){
      a.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:410,delay:32*i,fill:'backwards'})
    }else{
      let prev=before[k];prev.used=true
      let rect=a.getBoundingClientRect()
      const x=prev.x-rect.x,y=prev.y-rect.y
      if(Math.abs(x)+Math.abs(y)<2)return
      a.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:590,easing:'cubic-bezier(.2,.75,.21,1)'})
    }
  })
}
const times=[7,3,8,8,7,10,6,6,5,4,7,8,3,6,6,6,7,7,3,1,5,11,2,1,8,1,11,7,6,0,9,10,4,1,2,9,10,10,4,2,0,4,7,10,11,4,3,2,8,7,7,2,5,8,11,4,6,3,2,9,6,7,10,5]
window.theatre=(root,n,initial)=>{
 const book=BOOK[n-1],item=ACTS[n], frames=item.frames
 let frame=frames[initial]?initial:0
 let historyWalk=[],cancel=()=>{},disposed=false,trail=[],voice=F.get('showVoice',true)!==false
 const $=s=>root.querySelector(s)
 root.className='theatre scene-'+n
 root.style.setProperty('--tone',tone(n))
 let following=n===64?1:n+1,prev=n===1?64:n-1
 let lines=book.bits.split('').map((b,j)=>`<button type="button" data-level="${j+1}"><span>${label(n,j+1)}</span>${icon(b)}</button>`).reverse().join('')
 root.innerHTML=`<div class="t-pane"><div class="t-text"><div class="t-head">
   <a href="#read/${n}/0" title="读${book.name}卦全文">${icon(book.bits)}${book.name}</a><span></span>${item.title}<nav class="via"><a class="t-six" href="#six/${n}">六爻</a><a href="#change/${n}">卦变</a></nav></div>
   <div class="t-words"></div></div>
   <div class="t-art"></div><aside class="t-rail" aria-label="轻点爻位读原文">${lines}</aside>
   </div>
   <footer class="t-foot"><div>${F.tab}<span class="t-n">${pad(n)}<i>/</i>64</span></div>
   <div class="t-links"><a href="#play/${prev}" data-small="前场">前一场 · ${BOOK[prev-1].name}</a><i></i><a href="#play/${following}" data-small="后场">下一场 · ${BOOK[following-1].name}</a></div>
   <div class="t-bank"></div></footer>
   <dialog class="t-peek"></dialog>`
 function peek(s,small=false){
   const modal=$('.t-peek')
   let h=book
   let turned=s>0&&s<7?BOOK[Yijing.change(h.num,s).num-1]:null
   modal.innerHTML=`<button class="t-close" type="button">合上</button><h2>${icon(h.bits,s)}${h.name} · ${label(n,s)}</h2>
   <div class="t-legend">${s===7||s===8?'传':'经'} · ${label(n,s)}</div>
   <p>${source(h,s)}</p>${Jian.enabled()?'<p class="jn-peek"><small>今译</small>'+Jian.translation(n,s)+'</p>':''}${turned||s===9?'<p class="t-xiang"'+(small?' style="color:var(--tone)"':'')+'><span>传 · 小象</span>'+(s===9?h.extra.xiang:h.yao[s-1].xiang)+'</p>':''}
   ${turned?'<p class="t-xiang"><span>今读</span>'+SEQUENCE[n][s-1][1]+'</p>':''}
   ${turned?`<a href="#play/${turned.num}" class="t-borrow">${icon(turned.bits,s)}<span>只变这一爻，去看<strong>${name(turned.num)}</strong><small>${ACTS[turned.num].title}</small></span>${tile(turned.num)}</a>`:''}
   <a class="t-full" href="#six/${n}/${turned?s:1}">看六爻</a><a class="t-full" href="#read/${n}/${s}">读《${h.name}》全篇</a>`
   Reading.pair(modal.querySelector('p'),modal.querySelector('.jn-peek'),n,s)
   modal.showModal()
   modal.querySelector('.t-close').onclick=()=>modal.close()
   modal.onclick=e=>{let a=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<a.x||e.clientX>a.right||e.clientY<a.y||e.clientY>a.bottom))modal.close()}
 }
 function act(j){
   if(disposed)return
   let a=frames[frame].actions[j]
   if(!a)return
   historyWalk.push(frame);frame=a[1]
   if(n!==4||frame<2||frame===4){ // 蒙：再问无答
     if(a[2]==='pour')springs.pour()
     else if(a[2]==='ring')springs.drop()
     else springs.motif((times[n-1]+frame)%12)
   }
   show(a[2])
 }
 function show(motion){
   cancel()
   let k=frame,f=frames[k],s=f.s,done=!f.actions.length
   F.follow(n,k)
   const got=done&&motion&&motion!=='back'?F.acquire(n):0
   let before=Array.from(root.querySelectorAll('h1 span')).map(a=>({c:a.textContent,...a.getBoundingClientRect().toJSON()}))
   let widths=f.line.split(/<br\s*\/?>/).map(l=>Array.from(l.replace(/<[^>]*>/g,'')).reduce((sum,c)=>sum+(/[。！？；，、]/.test(c)?.55:1.014),0))
   let bigger=Math.max(...widths)
   root.classList.toggle('t-one-line',widths.reduce((a,b)=>a+b,0)<7.95)
   root.style.setProperty('--length',Math.max(5.5,bigger+.15))
   root.dataset.at=k;root.dataset.pos=s;root.dataset.ended=done?'yes':'no'
   if(motion)history.replaceState(null,'','#play/'+n+(k?'/'+k:''))
   root.querySelectorAll('[data-level]').forEach(b=>{b.classList.toggle('t-lit',s===+b.dataset.level);b.title='读'+label(n,+b.dataset.level)+'，看一爻之变'})
   const citation=f.xiang?'传 · '+label(n,s)+'小象':(s===7||s===8?'传':'经')+' · '+label(n,s)
   const aside=f.say?'<small>戏写</small>'+f.say:''
   const y=s>=1&&s<=6?s:1
   $('.t-six').href='#six/'+n+'/'+y
   let cta=done?`<div class="t-finish"><a class="t-timeline" href="#six/${n}/1">从初爻读到上爻</a>${got===6?`<a class="t-collect" href="#album">六爻已齐，展开这幅画</a>`:`<a class="t-other" href="#play/${item.related}">${tile(item.related)}<span><small>转入《${BOOK[item.related-1].name}》</small>${item.why}</span></a>`}</div>`:
     `<div class="t-actions">${f.actions.map(([t,v,g],i)=>`<button data-k="${i}" type="button">${!i?sig(g):''}<span>${t}</span></button>`).join('')}</div>`
   let words=$('.t-words')
   const moving=n===2&&k===2
   words.innerHTML=`<div class="t-type"><h1>${charMarkup(f.line)}</h1></div>
     <div class="t-sub"><button type="button" class="t-source">${citation}　看原文</button><button type="button" data-jian="${n}.${s}" ${f.xiang?'data-xiang':''} aria-haspopup="dialog">读白话</button>${k||historyWalk.length?'<button type="button" class="t-back">退一步</button>':''}<button class="t-voice" type="button" aria-controls="t-voice-text" aria-label="戏写旁白" aria-pressed="${voice}">旁白${voice?'开':'关'}</button></div>
     <div aria-live="polite" class="t-say" id="t-voice-text">${aside}</div>${cta}`
   const toggle=words.querySelector('.t-voice')
   function setVoice(){
     root.classList.toggle('t-silent',!voice||!aside)
     toggle.setAttribute('aria-pressed',voice)
     toggle.textContent='旁白'+(voice?'开':'关')
     toggle.title=voice?'收起戏写，只留原句与操作':'展开戏写旁白'
   }
   toggle.onclick=()=>{voice=!voice;setVoice();F.save('showVoice',voice)}
   setVoice()
   const art=$('.t-art')
   let g=f.actions[0]?.[2]
   const hint=done?got?(got===6?'行迹成卦 · 查看我的六爻':'行迹收下第'+zh(got)+'爻'):'重演这一场':f.hint||clues[g]
   let diagram=window.INK.map(fn=>fn(n,k,historyWalk)).find(Boolean)
   let drawing=diagram?'<svg aria-hidden="true" class="t-sketch" viewBox="0 0 400 320">'+impression(diagram)+'</svg>':tile(n,'t-piece')
   art.innerHTML=`<button type="button" class="t-hand" aria-label="${done?got?'打开行迹':'重演':f.actions[0][0]}" data-motion="${motion||'in'}">
     <span class="t-deck">${drawing}<svg class="t-clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="100"/></svg></span>
     <span class="t-prompt">${hint}</span></button>`
   $('.t-bank').innerHTML=F.charm()
   if(got)$('.t-bank a').classList.add('t-new')
   if(!moving)animateLetters(words,before)
   const hand=$('.t-hand')
   words.querySelectorAll('[data-k]').forEach(b=>{b.onclick=()=>act(+b.dataset.k);b.title=f.actions[+b.dataset.k]?.[0]||''})
   words.querySelector('.t-source').onclick=()=>peek(s,!!f.xiang)
   let back=words.querySelector('.t-back')
   if(back)back.onclick=()=>{frame=historyWalk.pop()??0;show('back')}
   if(done){
     hand.onclick=()=>{if(got)location.hash='album';else{historyWalk=[];frame=0;show('back')}}
     let redo=document.createElement('button');redo.className='t-redo';redo.textContent='重演'
     redo.onclick=()=>{historyWalk=[];frame=0;show('back')}
     words.querySelector('.t-sub').append(redo)
     cancel=()=>{}
   }else{
      const wipe=n===2&&k===1?rubLeaf(hand,$('.t-type i'),trail):null
      cancel=gesture(hand,f,act,wipe)
   }
   if(n===2&&(k===2||k===3)){
     const end=refreeze(hand,$('.t-type i'),trail,k===3,()=>act(0))
     const release=cancel
     cancel=()=>{release();end()}
   }
 }
 root.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>peek(+b.dataset.level))
 show('')
 return ()=>{disposed=true;cancel()}
}
})()

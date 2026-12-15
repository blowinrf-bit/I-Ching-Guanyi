(()=>{
const F=Folio,{icon,zh,name,tone,label,pad}=F
const h=n=>BOOK[n-1],steps=[0,1,2,3,4,5]
const short=n=>h(n).name
const mark=(s,key)=>s.replace(key,'<em>'+key+'</em>')
const dec=(n,a)=>`<span>${label(n,a)}</span>${icon(h(n).bits[a-1])}`
const lines=(n,a)=>h(n).yao[a-1]
const ref=(n,a)=>'#read/'+n+'/'+a
const read=(n,a=0)=>`<a href="${ref(n,a)}">原文</a>`
const swap=(n,act)=>`<label class="s-select" title="切换卦">${icon(h(n).bits)}<b>${name(n)}</b><select aria-label="切换要读的卦">${BOOK.map(q=>`<option value="${q.num}" ${q.num===n?'selected':''}>${pad(q.num)}　${name(q.num)}</option>`).join('')}</select></label>`
const across=(n,r,a=1)=>`<nav class="s-local" aria-label="读这一卦"><a href="#play/${n}">字戏</a>${r==='six'?'':`<a href="#six/${n}/${a}">六爻</a>`}${r==='change'?'':`<a href="#change/${n}">卦变</a>`}${read(n,a)}</nav>`
const follow=(n,act)=>`<nav class="s-turn"><a href="#${act}/${n===1?64:n-1}">前卦 · ${short(n===1?64:n-1)}</a><a href="#things">万物图</a><a href="#${act}/${n===64?1:n+1}">后卦 · ${short(n===64?1:n+1)}</a></nav>`
const go=(route,n)=>{location.hash=route+'/'+n}
const setRoute=fragment=>history.replaceState(null,'','#'+fragment)
const deck=(r,mode,n)=>{
  r.className='s-room '+mode
  r.style.setProperty('--tone',tone(n))
  r.querySelector('select').onchange=e=>go(mode,e.target.value)
}
function note(n,i,small=false){
 const item=lines(n,i),[word,gloss]=SEQUENCE[n][i-1]
 return `<section class="s-note${small?' s-pinned':''}">
   <a class="s-ref" href="${ref(n,i)}">经 · ${item.label}</a>
   <h2>${mark(item.text,word)}</h2>
   ${Jian.enabled()?Jian.inline(n,i,true):Jian.link(n,i,"读白话")}
   <p class="s-translation"><span>今读</span>${gloss}</p>
   <p class="s-xiang"><span>传 · 小象</span>${item.xiang}</p>
 </section>`
}
window.six=(root,n,k,lock)=>{
 let selected=k>=1&&k<=6?k:1,pin=lock>=1&&lock<=6&&lock!==selected?lock:0
 const $=s=>root.querySelector(s), item=h(n)
 let slots=steps.map(j=>{
  const [phrase]=SEQUENCE[n][j]
  return `<button type="button" data-slot="${j+1}" aria-label="${label(n,j+1)}，${phrase}">${dec(n,j+1)}<b>${phrase}</b></button>`
 }).reverse().join('')
 root.innerHTML=`<header class="s-start">${swap(n)}<span class="s-kicker">六爻</span><div id="line-links"></div></header>
   <div class="s-scene">
   <div class="s-tree">
     <div class="s-slots" aria-label="六爻自下而上">${slots}</div>
     <p class="s-hint">自下而上 · 点一爻，或沿卦画滑动</p>
   </div>
   <div class="s-reader">
    <div class="s-move"><button class="s-earlier">前一爻</button><button class="s-pin"></button><button class="s-later">后一爻</button></div>
    <div class="s-papers" aria-live="polite"></div>
    <div class="s-routes"></div>
   </div></div>
   <footer class="s-end">${follow(n,'six')}<span class="wn-far"><a class="wn-ask">问己</a><a class="wn-see">循辞</a><a class="s-out" href="#change/${n}">看卦变</a></span></footer>`
 deck(root,'six',n)
 const wheel=$('.s-slots')
 function draw(push=true){
   if(push)setRoute('six/'+n+'/'+selected+(pin?'/'+pin:''))
   if(push)springs.motif(selected-1)
   document.title=short(n)+' · '+label(n,selected)+'｜六爻 · 观易'
   root.classList.toggle('comparing',!!pin)
   for(const b of wheel.querySelectorAll('button')){
     b.setAttribute('aria-pressed',+b.dataset.slot===selected)
     b.classList.toggle('s-hold',+b.dataset.slot===pin)
   }
   $('#line-links').innerHTML=across(n,'six',selected)
   $('.wn-ask').href='#ask/'+n+'/'+selected;$('.wn-see').href='#words/'+encodeURIComponent(SEQUENCE[n][selected-1][0]);$('.s-earlier').disabled=selected===1
   $('.s-later').disabled=selected===6
   $('.s-pin').textContent=pin?'放开'+label(n,pin):'留住这一爻'
   $('.s-pin').setAttribute('aria-pressed',!!pin)
   $('.s-papers').innerHTML=(pin?note(n,pin,true):'')+note(n,selected)
   $('.s-papers').querySelectorAll('.s-note').forEach(block=>{
     Reading.pair(block.querySelector('h2'),block.querySelector('.jn-lite'),n,block.classList.contains('s-pinned')?pin:selected)
   })
   const link=window.twinFor(n,selected)
   $('.s-routes').innerHTML=`<a href="#change/${n}/4/${selected}">变${label(n,selected)}，见《${changed(n,4,selected).name}》</a>${link?`<a href="#twin/${link[0]}">同读「${link[1]}」</a>`:!pin?`<button class="s-duo">对照初爻与上爻</button>`:''}`
   if($('.s-duo'))$('.s-duo').onclick=()=>{pin=1;selected=6;draw()}
 }
 function take(a){
   if(selected===a||a<1||a>6)return
   if(pin===a)pin=selected
   selected=a;draw()
 }
 $('.s-earlier').onclick=()=>take(selected-1)
 $('.s-later').onclick=()=>take(selected+1)
 $('.s-pin').onclick=()=>{
   if(pin)pin=0
   else{pin=selected;selected=pin===6?5:pin+1}
   draw()
 }
 wheel.onclick=e=>{let t=e.target.closest('[data-slot]');if(t&&!dragged)take(+t.dataset.slot)}
 let moving=false,dragged=false,initY=0
 wheel.onpointerdown=e=>{if(e.button!==0)return;moving=true;dragged=false;initY=e.clientY}
 wheel.onpointermove=e=>{
   if(!moving||Math.abs(e.clientY-initY)<7&&!dragged)return
   if(!dragged)wheel.setPointerCapture(e.pointerId)
   dragged=true
   const b=wheel.getBoundingClientRect()
   take(Math.max(1,Math.min(6,6-Math.floor((e.clientY-b.top)*6/b.height))))
 }
 wheel.onpointerup=wheel.onpointercancel=()=>{moving=false;setTimeout(()=>dragged=false,0)}
 wheel.onkeydown=e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();take(selected+(e.key==='ArrowUp'?1:-1));wheel.querySelector('[aria-pressed=true]').focus()}
 draw(false)
}
const method = [null, 'opposite', 'reverse', 'nuclear']
const map = mode => mode === 4 ? steps : Yijing.sources[method[mode]].map(i => i - 1)
const changed = (n, mode, line) => {
 const target = mode === 4 ? Yijing.change(n,line) : Yijing.transform(n,method[mode])
 return BOOK[target.num-1]
}
window.transformGua=changed
const titles=['','错卦','综卦','互卦','动一爻']
const intro=['','六个位置都不挪。阳爻从中断开，阴爻从中合起。','把整幅卦画倒转过来，初爻到了最上，原来的上爻落到最下。','去掉首尾。取二、三、四爻作下卦，三、四、五爻作上卦。三、四爻各用两次。','只换一个位置的阴阳。试着点左边任意一爻。']
const posY=i=>242-i*42
const colors=['#337579','#92496c','#4273a3','#b05532','#877127','#6b5295']
function cord(a,b,stroke,j){
 const y=posY(a),z=posY(b)
 return `<g data-wire="${a}" data-tip="${b}" color="${stroke}"><path d="M22 ${y} C120 ${y} 132 ${z} 230 ${z}" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" pathLength="1" style="--order:${j}"/><circle cx="22" cy="${y}" r="3"/><circle cx="230" cy="${z}" r="3"/></g>`
}
window.change=(root,n,k,q)=>{
 const $=s=>root.querySelector(s)
 let mode=k>=1&&k<=4?k:1, focus=q>=1&&q<=6?q:(mode===3?3:1),target=0
 const base=h(n)
 root.innerHTML=`<header class="s-start">${swap(n)}<span class="s-kicker">卦变</span>${across(n,'change')}</header>
   <section class="c-spread">
     <div class="c-explain"><nav class="c-tabs">${titles.slice(1).map((word,i)=>`<button data-mode="${i+1}">${word}</button>`).join('')}</nav>
      <h1 class="c-title"></h1><p class="c-lede"></p>
      <div class="c-sources"></div>
     </div>
     <div class="c-figure">
       <div class="c-labels"></div>
       <div class="c-weave"></div>
       <p class="c-caption" aria-live="polite"></p>
     </div>
   </section>
   <div class="c-notes"></div>
   <footer class="s-end">${follow(n,'change')}<span class="wn-far"><a class="wn-pair">两卦并读</a><a href="#walk/${n}">走一爻</a><a href="#note">卦变读法</a></span></footer>`
 deck(root,'change',n)
 function setFocus(x,fromRight=false){
   if(mode===4){focus=x+1;draw();return}
   const seq=map(mode)
   focus=(fromRight?seq[x]:x)+1
   target=fromRight?x:seq.indexOf(focus-1)
   light(true)
 }
 function light(push){
   let seq=map(mode), dest=changed(n,mode,focus)
   if(push)setRoute('change/'+n+'/'+mode+'/'+focus)
   const indices=steps.filter(j=>seq[j]===focus-1)
   const cur=target>=0&&indices.includes(target)?target:indices[0]
   const rightLine=cur==null?1:cur+1;$('.wn-pair').href='#duo/'+n+'/'+dest.num+'/'+focus+(['','c','z','m',''][mode])
   $('.s-local a[href^="#six/"]').href='#six/'+n+'/'+focus
   $('.s-local a[href^="#read/"]').href=ref(n,focus)
   $('.c-title a:first-child').href='#six/'+n+'/'+focus
   $('.c-title a:last-child').href=$('.c-sources a:first-child').href='#six/'+dest.num+'/'+rightLine
   const onward=$('.c-sources a[href^="#change/"]')
   if(onward)onward.href='#change/'+dest.num+'/'+mode+'/'+focus
   root.querySelectorAll('[data-wire]').forEach(a=>a.classList.toggle('chosen',+a.dataset.wire===focus-1))
   root.querySelectorAll('[data-side]').forEach(a=>a.setAttribute('aria-pressed',a.dataset.side==='0'?+a.dataset.cell===focus-1:indices.includes(+a.dataset.cell)))
   $('.c-caption').textContent=short(n)+' · '+label(n,focus)+(indices.length?'　'+(mode===4?'变为':mode===1?'阴阳互换为':'落在')+'　'+dest.name+' · '+indices.map(j=>label(dest.num,j+1)).join('、'):'　取互时略去这一爻')
   const cite=(v,s)=>`<a href="${ref(v,s)}"><span>经 · ${short(v)} · ${label(v,s)}</span>${lines(v,s).text}</a>`
   $('.c-notes').innerHTML=cite(n,focus)+'<div>'+(indices.length?indices.map(j=>cite(dest.num,j+1)).join(''):`<p>初爻和上爻留在原卦。点中间四爻，看看哪两笔会出现两次。</p>`)+'</div>'
 }
 function draw(push=true){
   target=-1
   const dest=changed(n,mode,focus),m=dest.num,seq=map(mode)
   if(push)springs.paper()
   root.dataset.pattern=mode
   root.querySelectorAll('[data-mode]').forEach(a=>a.setAttribute('aria-pressed',+a.dataset.mode===mode))
   $('.c-title').innerHTML=`<a href="#six/${n}">${base.name}</a><i>${['','错','覆','取互','变'][mode]}</i><a href="#six/${m}">${dest.name}</a>`
   $('.c-lede').textContent=intro[mode]+(m===n?(mode===2?'倒过来仍是《'+base.name+'》。':'取出的仍是本卦。'):mode<3&&changed(n,1,1)===changed(n,2,1)?'这卦的错卦、综卦恰好相同，留意每一笔走过的路。':'')
   $('.c-sources').innerHTML=`<a href="#six/${m}">读《${dest.name}》六爻</a>${n===61&&mode===4&&focus===2?'<a class="mg-gift" href="#gift/2">自外来</a>':''}${n===m?'':`<a href="#change/${m}/${mode}/${focus}">从《${dest.name}》再变</a>`}`
   $('.c-labels').innerHTML=`<span>本卦 · ${name(n)}</span><span>${mode===4?'之卦':titles[mode]} · ${name(m)}</span>`
   const side=(no,side)=>`<div class="c-stack">${steps.slice().reverse().map(j=>`<button type="button" data-side="${side}" data-cell="${j}" aria-label="${short(no)}卦${label(no,j+1)}" style="--line:${colors[side?seq[j]:j]}">${dec(no,j+1)}</button>`).join('')}</div>`
   $('.c-weave').innerHTML=side(n,0)+`<svg viewBox="0 11 252 252" preserveAspectRatio="none" aria-hidden="true">${seq.map((x,j)=>cord(x,j,colors[x],j)).join('')}</svg>`+side(m,1)
   document.title=short(n)+' · '+titles[mode]+' · '+dest.name+'｜观易'
   light(push)
 }
 $('.c-tabs').onclick=e=>{
   const a=e.target.closest('[data-mode]');if(!a)return
   mode=+a.dataset.mode
   if(mode===3&&(focus===1||focus===6))focus=3
   draw()
 }
 $('.c-weave').onclick=e=>{const b=e.target.closest('button');if(!b)return;setFocus(+b.dataset.cell,!!+b.dataset.side);springs.motif(+b.dataset.cell)}
 draw(false)
}
})()

(() => {
const F=Folio, H=n=>BOOK[n-1], seq=[1,2,3,4,5,6]
const hex=(n,d)=>H(n)?+n:d
const pos=i=>({x:Math.cos((i+1.5)*Math.PI/3),y:Math.sin((i+1.5)*Math.PI/3)})
const differ=Yijing.differences
const ways=n=>[1,1,2,6,24,120,720][n]
const move=(n,i)=>Yijing.change(n,i).num
const count=n=>n>10?n:F.zh(n)
const ink=['#234467','#344f22','#1a436c','#3e5623','#214979','#355326']
// Three pairs of opposite leaves. Each silhouette is cut separately. The lettering sits on the unmarked middle.
const leaves=[
'M61 0L94 -17L113 -39Q151 -96 221 -92L261 -82L281 -84L314 -92L290 -43L288 -14L280 28Q256 78 207 83Q150 96 112 47L106 36Z',
'M63 0L102 -27L129 -61Q195 -123 266 -68L298 -51L299 -14L284 24L287 19Q274 73 219 84L168 84L139 70Q115 56 100 18Z',
'M56 3L97 -12L113 -53L144 -76L205 -90Q259 -86 275 -67L314 -77L284 -27L286 4Q271 99 168 85L132 67L102 29Z',
'M64 1Q88 -5 110 -36Q141 -92 211 -88L217 -87Q252 -73 288 -86L305 -92L284 -40Q306 28 241 75L202 85Q123 99 100 33Z',
'M67 -4L114 -58L142 -78L190 -88Q237 -92 267 -73L303 -69L291 -34Q278 4 287 13L276 42Q242 93 178 82Q135 78 116 50L98 16Z',
'M60 -3L95 -21Q129 -92 193 -85L219 -82L237 -83L288 -74L307 -79L292 -58L291 -22Q299 69 220 83L172 87Q104 68 97 25Z'
]
function leaf(i){
 const j=i-1,a=(i+1.5)*60
 const tint=['#b6cfe1','#d1dd9f','#b5cfe4','#c7dca1','#bacfe3','#cddfab'][j]
 const c=i%2?'#24467e':'#629042'
 const tip=[
 'M260 -38L312 -91L272 -84Z','M241 -72L298 -51L263 -20Z','M278 -67L314 -77L252 -25Z',
 'M244 -77L305 -92L268 -42Z','M269 -72L303 -69L277 -26Z','M260 -75L307 -79L279 -40Z'
 ][j]
 return `<g transform="rotate(${a})"><g class="wm-paint" data-ink="${i}">
 <path d="${leaves[j]}" fill="${tint}"/>
 <path d="${tip}" fill="${c}" opacity=".83"/>
 <path d="M67 1Q105 2 139 -9L103 7ZM110 -27L108 4L100 5ZM117 27L112 4L118 2Z" fill="${c}"/>
 <path d="M131 40Q186 86 258 26Q230 63 188 62L209 67Q160 72 131 40M123 -35L150 -59L172 -64L143 -53Z" fill="#fffdf3" opacity=".30"/>
 <path d="M267 -37l16 -14m-12 4l11 -10m-6 9l12 -10M143 -58L157 -66" stroke="#fffdf3" stroke-width="2.3" stroke-linecap="round" opacity=".82"/>
 </g></g>`
}
function painting(){
 return `<svg class="wm-wood" viewBox="0 0 620 594" aria-hidden="true" focusable="false">
 <g transform="translate(310 297) scale(.953)">
 ${seq.map(leaf).join('')}
 <path d="M-79 1Q-82 -61 -23 -75L1 -78Q62 -76 78 -23L80 -2Q82 59 23 78L-8 81Q-76 74 -79 1" fill="#fffdf3"/>
 <path d="M-75 9Q-65 69 -2 79Q41 81 64 42M-53 -53Q-24 -89 30 -70" stroke="#28503b" stroke-width="2" opacity=".65" fill="none"/>
 </g></svg>`
}
const options=BOOK.map(h=>`<option value="${h.num}">${F.pad(h.num)}　${F.name(h.num)}</option>`).join('')
const pick=(id,name)=>`<label class="wm-choice"><span></span><select aria-label="${name}" class="wm-${id}">${options}</select></label>`
const glyph=(n,k=0)=>F.icon(H(n).bits,k)
const short=n=>H(n).name
const head=(h,k)=>{
 const y=h.yao[k-1],key=SEQUENCE[h.num][k-1][0]
 return `<a class="wm-verse" href="#six/${h.num}/${k}"><span>经 · ${h.name} · ${y.label}</span><b>${y.text.replace(key,'<em>'+key+'</em>')}</b></a>`
}
window.lineWalk=(root,from,to,pathString)=>{
 let start=hex(from,1),end=hex(to,2),path=String(pathString||'').replace(/[^1-6]/g,'')
 if(!from&&!to&&!path&&window.Volume.walk){[start,end,path]=Volume.walk}
 let trail=[start],at=0,timer=0,hint=false,playing=false,hover=0,disposed=false
 const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s))
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 function rebuild(){
   trail=Yijing.path(start,Array.from(path,Number)).map(h=>h.num)
   at=path.length
 }
 rebuild()
 root.classList.add('wm-walk')
 root.innerHTML=`<div class="wm-spread">
  <header class="wm-pre">
   <div class="wm-top"><h1>只差一爻</h1><button class="wm-help" aria-expanded="false">走法从何而来</button></div>
   <div class="wm-plan">从${pick('from','选择起点')}到${pick('to','选择终点')}<button class="wm-hint" aria-pressed="false">指一条路</button></div>
   <p class="wm-count" aria-live="polite"></p>
   <div class="wm-how" hidden>
    <p>按阴阳排列看，六十四卦中，每卦变一爻，能走到六个邻卦。每条路可往可返，只数一回，共有 64 × 6 ÷ 2 = 192 条。</p>
    <p>从乾到坤，六个爻位各换一次就到了。第一步有六种选择，第二步还剩五种，依次算来，6 × 5 × 4 × 3 × 2 × 1 = 720。任意两卦之间，只需数一数有几爻不同。</p>
    <p>这是按卦画设计的数学游戏。并列的爻辞供对读，走法由你决定。</p>
   </div>
  </header>
  <figure class="wm-wheel"><div class="wm-garden">${painting()}
   ${seq.map(i=>{const p=pos(i);return `<button type="button" class="wm-petal" data-line="${i}" style="left:${50+p.x*32}%;top:${50+p.y*33.4}%;--leaf:${ink[i-1]}"></button>`}).join('')}
   <a class="wm-seed" aria-label="读当前卦"></a>
  </div><figcaption>${''}</figcaption></figure>
  <section class="wm-read" aria-label="沿途的爻辞"></section>
  <section class="wm-log">
   <div class="wm-actions"><span class="wm-steps"></span><button class="wm-undo">退一步</button><button class="wm-replay">重走</button><button class="wm-reset">回起点</button></div>
   <nav class="wm-trail" aria-label="已走的路，点卦名回到这一步"></nav><div class="wm-more"></div>
  </section>
 </div>`
 const petal=$$('.wm-petal'),petalInk=$$('.wm-paint'),seed=$('.wm-seed'),rail=$('.wm-trail')
 const setUrl=()=>{Volume.walk=path?[start,end,path]:null;const hash='#walk/'+start+'/'+end+(path?'/'+path:'');if(location.hash!==hash)history.replaceState(null,'',hash)}
 const clear=()=>{clearTimeout(timer);playing=false}
 const setPick=(key,n)=>{
   const select=$('.wm-'+key);select.value=n
   select.previousElementSibling.innerHTML=glyph(n)+short(n)
 }
 function guide(){
   const n=trail[at],diff=differ(n,end)
   $('.wm-hint').setAttribute('aria-pressed',hint)
   $('.wm-hint').textContent=hint?'收起提示':'指一条路'
   $('.wm-hint').disabled=!diff.length
   petal.forEach((el,j)=>{
     const near=diff.includes(j+1),dim=hint&&diff.length&&!near
     el.classList.toggle('wm-dim',!!dim)
     petalInk[j].classList.toggle('wm-dim',!!dim)
   })
   $('figcaption').textContent=!diff.length?'到了。也可以再走，换一条路回来。':hint?'试着变'+F.label(n,diff[0])+'，走到《'+short(move(n,diff[0]))+'》，少差一爻。':'点一片叶，只变这一个爻位'
 }
 function point(i){
   hover=i
   const n=trail[at]
   petalInk.forEach((g,j)=>g.classList.toggle('wm-brush',j+1===i))
   seed.style.color=i?ink[i-1]:''
   const icon=seed.querySelector('.f-icon')
   if(icon)icon.outerHTML=glyph(n,i||+path[at-1]||0)
 }
 function fly(node,x,y,delay=0){
   if(quiet.matches||!node.animate)return
   node.getAnimations().forEach(a=>a.cancel())
   node.animate([{translate:x+'px '+y+'px',opacity:.28,scale:'.85'},{translate:'0 0',opacity:1,scale:'1'}],{duration:490,easing:'cubic-bezier(.21,.74,.17,1)',delay,fill:'backwards'})
 }
 function redraw(last=0){
   const n=trail[at],k=+path[at-1]||0,d=differ(n,end).length,total=differ(start,end).length
   const previous=trail[at-1]
   root.dataset.current=n
   root.dataset.left=d
   root.dataset.steps=at
   root.dataset.ways=ways(d)
   document.title='从'+short(start)+'到'+short(end)+' · 只差一爻｜观易'
   setPick('from',start);setPick('to',end)
   $('.wm-count').innerHTML=d?`${short(n)}与${short(end)}还差 <strong>${count(d)}</strong> 爻，最短有 <strong>${ways(d)}</strong> 种走法。`:at===0?'起点与终点重合。走出去，再回来。':`走了 <strong>${count(at)}</strong> 步，${total===at?'恰好走了最短的路。':total?'最短只需'+count(total)+'步。':'又回到起点。'}`
   petal.forEach((el,j)=>{
     const i=j+1,t=move(n,i),label=F.label(n,i)
     el.dataset.next=t
     el.setAttribute('aria-label',`变${short(n)}卦${label}，到${F.name(t)}，此爻成为${F.label(t,i)}`)
     el.innerHTML=`${glyph(t,i)}<b>${short(t)}</b><span>变${label}</span>`
     if(last){const p=pos(i);fly(el,-p.x*36,-p.y*36,34*j)}
   })
   seed.href='#six/'+n+'/'+(k||1)
   seed.setAttribute('aria-label','读'+F.name(n)+'六爻')
   seed.innerHTML=glyph(n)+`<b>${short(n)}</b>`
   point(0)
   if(last){
     const p=pos(last),w=$('.wm-garden').clientWidth
     fly(seed,p.x*w*.32,p.y*w*.32)
     window.springs?.motif(last-1)
   }
   guide()
   const read=$('.wm-read')
   read.style.setProperty('--leaf',k?ink[k-1]:'#376b60')
   read.innerHTML=!at?`<a class="wm-verse" href="#read/${n}/0"><span>经 · ${short(n)} · 卦辞</span><b>${H(n).gua}</b></a><p class="wm-about">每片叶写着下一卦的名字。看一眼深色的那一笔，再看其余五笔。</p>`:
   `<div class="wm-pair">${head(H(previous),k)}${head(H(n),k)}</div>
   <div class="wm-gloss"><p><span>今读 · 依《${H(n).name}》爻序</span>${SEQUENCE[n][k-1][1]}</p><a href="#change/${previous}/4/${k}">看两卦</a></div>`
   $('.wm-undo').disabled=!at
   $('.wm-replay').disabled=!path.length
   $('.wm-replay').textContent=playing?'停在这里':'重走'
   $('.wm-reset').disabled=!path.length
   $('.wm-steps').textContent='已走 '+at+' 步'
   rail.innerHTML=trail.map((t,j)=>`<button data-step="${j}" ${j===at?'aria-current="step"':''} aria-label="${j?'第'+j+'步':'起点'}，${F.name(t)}">${glyph(t,j?+path[j-1]:0)}<span>${short(t)}</span></button>`).join('')
   const solution=$('.wm-more')
   solution.replaceChildren()
   if(!playing&&d===0&&at===total&&at>1){
      const order=path.split('').reverse().join('')
      const other=move(start,+order[0])
      const a=document.createElement('button')
      a.className='wm-alternate'
      a.innerHTML='<span>这次先到《'+short(trail[1])+'》。</span>换条路，先到《'+short(other)+'》'
      a.onclick=()=>{clear();path=order;rebuild();setUrl();replay()}
      solution.append(a);const twins=document.createElement('a');twins.href='#river/'+start+'/'+end+'/'+path+'-'+order+'-1';twins.textContent='并读这两条路';solution.append(twins)
      if(n===63&&start===60){
         const link=document.createElement('a');link.href='#play/63';link.textContent='读渡水之后的《既济》';solution.append(link)
      }
   }else if(start===60&&end===63&&!at&&!playing){
      $('.wm-about').textContent='只改两笔，便能渡到《既济》。从初爻往上数，找出泽与火不同的那两笔。'
   }
   const current=rail.querySelector('[aria-current]')
   rail.scrollLeft=current.offsetLeft+current.offsetWidth/2-rail.clientWidth/2
 }
 function cut(j){
   clear();at=j;path=path.slice(0,j);trail.length=j+1;setUrl();redraw()
 }
 function walk(i){
   clear();path=path.slice(0,at)+i;trail.length=at+1
   trail.push(move(trail[at],i));at++
   setUrl();redraw(i)
 }
 function replay(){
   if(playing){cut(at);return}
   playing=true;at=0;redraw()
   function step(){
     if(disposed||!playing)return
     at++
     if(at===path.length)clear()
     redraw(+path[at-1])
     if(playing)timer=setTimeout(step,1500)
   }
   timer=setTimeout(step,900)
 }
 petal.forEach((el,j)=>{
   el.onclick=()=>walk(j+1)
   el.onmouseenter=el.onfocus=()=>point(j+1)
   el.onmouseleave=el.onblur=()=>{if(hover===j+1)point(0)}
 })
 $('.wm-from').onchange=e=>{start=+e.target.value;trail=[start];cut(0)}
 $('.wm-to').onchange=e=>{end=+e.target.value;cut(at)}
 $('.wm-replay').onclick=replay
 $('.wm-reset').onclick=()=>cut(0)
 $('.wm-undo').onclick=()=>cut(Math.max(0,at-1))
 $('.wm-help').onclick=e=>{
   let how=$('.wm-how')
   how.hidden=!how.hidden
   e.currentTarget.setAttribute('aria-expanded',!how.hidden)
   e.currentTarget.textContent=how.hidden?'走法从何而来':'收起说明'
 }
 $('.wm-hint').onclick=()=>{hint=!hint;guide()}
 rail.onclick=e=>{
   const button=e.target.closest('[data-step]')
   if(button)cut(+button.dataset.step)
 }
 if(path)setUrl()
 else Volume.walk=null
 redraw()
 return ()=>{disposed=true;clear()}
}
})()

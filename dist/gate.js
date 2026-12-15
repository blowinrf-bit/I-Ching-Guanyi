(()=>{
const clamp=v=>Math.min(1,Math.max(0,v))
const soft=v=>(v=clamp(v),v*v*(3-2*v))
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const P=(d,c,a=1)=>`<path d="${d}" fill="${c}" opacity="${a}"/>`
const L=(d,c,w=2,a=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`
const E=(x,y,w,h,c,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${a}"/>`
const G=(s,attr='')=>`<g ${attr}>${s}</g>`
const part=(c,s)=>G(s,'class="tg-'+c+'"')
const at=(x,y,k,s,r=0)=>G(s,`transform="translate(${x} ${y}) rotate(${r}) scale(${k})"`)
const ink='#203554',blue='#315583',paper='#fffdf3',tide='#6b91b6',red='#ce573d',rust='#a84c37'
function shore(){
 // The door and sail are cut from a single red and two impressions of blue.
 let seed=37
 const R=()=>((seed=seed*16807%2147483647)/2147483647)
 const rag=(x,y,dx,dy,n)=>many(n,()=>{
   let a=R(),k=R()*.16+.035
   return L('M'+(x+dx*a+R()*7)+' '+(y+dy*a+R()*7)+' l'+(k*dx)+' '+(k*dy),paper,R()*1.7+.35,.18+.54*R())
 })
 const limit='<defs><clipPath id="tg-clip"><path d="M20 22L780 19L777 285L789 301L758 349L776 363L712 428L719 434L650 469L482 507L92 480Z"/></clipPath></defs>'
 const water=P('M45 278L262 282L322 279L446 276L451 279L601 275L636 277L796 270L800 407L723 420L746 426L591 439L586 437L406 445L401 450L178 460Z',tide,.49)
  +P('M84 317L439 321L470 316L606 326L776 311L791 417L655 423L659 428L339 467L138 476Z',blue,.83)
  +L('M338 281Q519 272 638 278M660 280l70 -3',ink,1.4)
  +rag(429,442,152,-12,18)+rag(555,326,147,-10,9)
 const ripples=L('M348 305l58 2m8 -2l17 -2M579 399l32 1m8 -3l63 -1M455 428l56 -3M664 350l107 -4',paper,3,.93)
  +P('M294 376L399 371L365 377ZM520 338L634 342L608 345Z',paper,.73)
 const stairs=P('M67 365L325 364L332 381L361 380L361 401L386 399L391 420L428 417L427 440L84 478Z',ink)
  +P('M83 361L321 358L332 366L96 379ZM111 393L334 375L361 381L133 401ZM99 420L362 396L389 401L168 427ZM145 441L390 415L429 419L237 443Z',paper)
  +L('M263 408l97 -9M326 430l71 -7',paper,1.7)
 const high=P('M37 3L119 -3L161 1L256 -3L319 0L384 -7L427 0L496 -4L515 17L388 50L370 65L114 89Z',blue)
  +P('M62 2Q165 -6 208 -2T329 -3L407 -4L321 4L310 1L226 6Z',paper)
  +L('M283 18l78 -6m6 1l17 -1M379 -6l34 1',paper,2)
 // The opening in the sail and the dip at the prow remain visible when the boat is a fingertip wide.
 const tender=P('M-121 -34Q-42 -9 37 -22L127 -41L105 -15L64 1L-70 0L-98 -12Z',ink)
  +P('M-110 -26Q12 -1 119 -36L107 -27Q4 5 -95 -20Z',red)
  +L('M-7 -28L-2 -199M-1 -169L80 -55',ink,3.5)
  +P('M-4 -196Q-39 -206 -72 -181L-52 -177L-53 -170L-4 -179Z',red)
  +P('M-9 -172Q-92 -117 -94 -39L-51 -44L-46 -42L-11 -44Z',paper)
  +P('M-1 -165L37 -113L34 -113L82 -47L-3 -43Z',paper)
  +P('M-17 -133Q-52 -101 -66 -70L-78 -51L-45 -54Q-33 -106 -17 -133',blue,.22)
  +L('M-7 -171Q-64 -146 -98 -48M-72 -42l49 -3M7 -49l38 -1M-4 -180l4 137',blue,1.85)
  +rag(-59,-106,-31,56,11)
  +P('M-93 -28Q-84 -66 -38 -55L-24 -25Z',ink)
  +P('M-89 -32Q-73 -64 -58 -33Q-67 -76 -89 -47Z',paper,.8)
  +P('M47 -25L51 -58L65 -60L71 -31Z',red)+E(57,-66,7,8,ink)
  +P('M35 -66L52 -81L76 -72Z',ink)
  +L('M56 -57L38 -43L25 -43M-24 -83L100 13',ink,3)
  +L('M-57 -19Q-30 -12 -10 -14',paper,1.8,.85)
 const boat=part('boat',P('M-134 4L-56 1L8 3L87 1L115 4L72 8L-76 7ZM-94 17L60 14L23 20Z',paper,.95)+part('hull',tender))
 // A red, unlatched door. Use punched openings, not a pattern printed over a solid panel.
 const door=`<path fill="${red}" fill-rule="evenodd" d="M-3 -5L130 -7L159 -4L222 -10L218 86L222 157L217 256L218 335L-5 347Z
  M33 35L67 31L64 127L29 129Z M89 29L131 28L125 124L85 127Z M151 27L189 26L187 120L146 124Z"/>`
  +P('M-3 156L70 150L84 153L17 158L20 332L41 341L-3 343Z M206 1L221 -5L216 334L205 334L211 219Z',rust,.9)
  +L('M18 144L197 130M88 186L83 318M35 247L32 323',rust,2.5)
  +rag(39,186,-4,114,11)+rag(116,222,-7,93,8)+rag(202,57,-2,130,9)
  +P('M14 6L41 10L13 170L31 137L25 176L15 194L6 283Z M122 155L145 142L129 293L119 327L127 196L120 218Z',paper,.13)
  +P('M65 150L80 149L74 229L61 294L69 201L49 325Z M99 300L97 327L89 329Z',paper,.19)
  +rag(45,239,41,-72,16)+rag(136,202,19,-49,8)
  +P('M0 28L46 29L12 39L0 39ZM-2 275L45 275L26 284L-2 285Z',ink)
  +P('M183 167L208 197L183 224L154 195Z',rust)
  +E(179,193,9,10,ink)
  +`<path class="tg-ring" d="M181 194C199 194 206 234 182 237C154 240 157 194 181 194Z" fill="none" stroke="${paper}" stroke-width="6"/>`
 const casing=P('M75 58L101 65L98 224L99 388L91 428L68 441ZM306 66L328 57L325 295L320 404L310 408Z',ink)
  +P('M64 69L93 63L86 432L57 435Z',rust)
  +P('M28 56L125 49L267 46L356 39L383 67L55 84Z',ink)
  +P('M27 54L199 44L358 37L371 45L281 54L245 52L49 68Z',red)
  +L('M65 74L256 58M74 415L76 241',paper,2,.57)
  +rag(124,49,132,-6,8)
  +P('M37 430L156 420L263 413L314 405L354 426L65 461Z',rust)
  +P('M44 436L312 411L337 421L67 451Z',red)
 const spray=P('M126 425Q159 377 199 415Q214 354 244 405Q283 369 320 413L282 412Q292 380 246 426Q221 403 198 431Z',tide)
   +L('M166 397l-15 -14M211 391l-5 -35M244 385l22 -28M288 400l18 -6',blue,5)
 return `<svg aria-hidden="true" viewBox="0 0 800 533" stroke-linecap="round" stroke-linejoin="round">${limit}
 <g clip-path="url(#tg-clip)">${water+stairs+part('high',high)+part('ripples',ripples)+boat}</g>
 ${at(94,76,1,part('door',door))+casing+part('spray',spray)}
 </svg>`
}

window.tideGate=(root,start)=>{
 const book=BOOK[59],cut=.42,last=.81,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const get=c=>root.querySelector('.tg-'+c)
 let t=+start===2?cut:0,running=!reduce,opening=null,key='',frame=0,previous=0,dead=false
 root.classList.add('tg-tide')
 document.title='候舟 · 水泽节｜观易'
 root.innerHTML=`<section class="tg-write">
  <div class="tg-over"><a href="#six/60/1">${Folio.icon(book.bits)}　水泽节</a><span>候舟</span></div>
  <div aria-live="polite" class="tg-copy"></div>
  <div class="tg-actions"><button class="tg-go"></button><button class="tg-wait"></button><a href="#six/60/2/1" class="tg-pair">两爻并读</a><a class="tg-cross" href="#walk/60/63">走到《既济》</a></div>
  <div class="tg-verses"></div>
  </section>
  <section class="tg-stage">
   <button class="tg-gate" aria-label="推门出去">${shore()}</button>
   <div class="tg-clock">
    <button class="tg-first">初九 · 户庭</button>
    <label class="tg-track"><input type="range" min="0" max="1000" step="1" aria-label="拖动时间，回到任一刻"></label>
    <button class="tg-second">九二 · 门庭</button>
   </div>
   <div class="tg-tools"><button class="tg-pause"></button><span>拖动可回到任一刻</span><button class="tg-replay">从头来过</button></div>
  </section>`
 const slide=root.querySelector('input'),stage=get('gate'),go=get('go'),wait=get('wait'),play=get('pause')
 const refs=book.yao.slice(0,2).map((y,j)=>`<a href="#read/60/${j+1}"><small>经 · ${y.label}</small>${y.text.slice(0,2)}<b>${y.text[2]}</b>${y.text.slice(3)}<span><small>传 · 小象</small>${y.xiang}</span></a>`)
 const signal=()=>`<svg aria-hidden="true" viewBox="0 0 30 37" stroke="currentColor" fill="none" stroke-width="1.9"><path d="M3 34V3H27V34M4 5L20 10V33L4 30Z"/><circle cx="15" cy="20" r="1.6"/></svg>`
 const boat=get('boat'),hull=get('hull'),river=get('high'),ripples=get('ripples'),door=get('door'),spray=get('spray')
 const tr=(el,d)=>el.setAttribute('transform',d)
 function paint(){
   const open=opening!==null,end=t>=1,early=t<cut,late=t>=last
   const progress=open?(reduce?1:soft((performance.now()-opening)/940)):0
   const leave=soft((t-last)/(1-last)),arrive=soft(t/cut)
   const water=388-52*Math.sin(Math.PI*soft(t/cut))+28*arrive
   const x=740-268*arrive+370*leave+(open&&!early&&!late?76*progress:0)
   const size=.46+.48*arrive-.57*leave
   tr(river,`translate(0 ${water})`)
   tr(ripples,`translate(${Math.sin(t*16)*21} ${4*Math.sin(t*48)})`)
   tr(door,`matrix(${1-.92*progress} ${-.15*progress} 0 1 0 0)`)
   tr(boat,`translate(${x} ${324+arrive*59-leave*68+(reduce?0:2*Math.sin(t*54))}) scale(${size})`)
   tr(hull,'rotate('+(reduce?0:1.6*Math.sin(55*t))+')')
   spray.setAttribute('opacity',open&&early?progress:0)
   tr(spray,'translate(0 '+(32-44*progress)+')')
   slide.value=Math.round(t*1000)
   slide.style.setProperty('--t',t*100+'%')
   slide.setAttribute('aria-valuetext',(early?'户庭，潮起':late?'门庭，船离岸':'门庭，舟在岸边')+'，'+Math.round(t*100)+'%')
   let k=open?(early?'wet':late?'gone':'aboard'):end?'miss':early?'first':late?'sail':'wait'
   if(k===key)return
   key=k
   const [h,s]={
    first:['潮生','水漫上门前的石阶。现在推门出去，还是留在屋里听一会儿水声？'],
    wet:['湿履','你推开了门，浪花打湿鞋尖。若留在门内，便能避过这阵急水。'],
    wait:['舟至','潮水退下，石阶又露出来了。船家把篙往岸边一撑，等你上船。'],
    sail:['舟远','篙离了岸。再等一会儿，最后一线白帆也看不见了。'],
    gone:['舟远','你推开门，只看见船尾荡开的涟漪。刚才的渡口还在，船却走了。'],
    miss:['舟过','门一直掩着。方才，你躲过了一阵潮水。此刻，你也错过了一班渡船。'],
    aboard:['渡江','你赶上了船。回望来处，方才拦住急流的门，已经留在身后。']
   }[k]
   get('copy').innerHTML=`<div data-fresh><h1 class="tg-title">${h[0]}<i>${h[1]}</i></h1><p class="tg-say"><span>戏写</span>${s}</p></div>`
   get('verses').innerHTML=early&&!open?'':early||(!open&&!end)?refs[0]:refs.join('')
   get('first').setAttribute('aria-pressed',early)
   get('second').setAttribute('aria-pressed',!early)
   get('pair').hidden=!(end||open)
   get('cross').hidden=!(end||open&&!early)
   stage.disabled=open||end
   go.innerHTML=signal()+(open||end?(early?'待潮退':'再来一次'):'推门出去')
   wait.hidden=open||end
   wait.textContent=early?'等到船来':'等船离开'
 }
 function sync(){
   play.textContent=opening!==null||t>=1?'重演':running?'暂停':'让时间走'
 }
 function tick(now){
   frame=0
   if(dead||document.hidden)return
   if(running&&previous){
     const before=t
     t=clamp(t+Math.max(0,Math.min(now-previous,100))/23500)
     if(before<cut&&t>=cut)window.springs?.motif(1)
     if(t>=1){running=false;sync()}
   }
   previous=now
   paint()
   if(running||opening!==null&&!reduce&&now-opening<1000)frame=requestAnimationFrame(tick)
 }
 function wake(){
   if(frame)cancelAnimationFrame(frame)
   previous=0;sync();paint()
   if(!dead&&!document.hidden&&(running||opening!==null&&!reduce))frame=requestAnimationFrame(tick)
 }
 function seek(at,run=!reduce){
   t=at;opening=null;running=run&&at<1;wake()
 }
 function act(){
   if(opening!==null||t>=1){seek(t<cut?cut:0);return}
   opening=performance.now();running=false
   window.springs?.drop(.65)
   wake()
 }
 stage.onclick=go.onclick=act
 wait.onclick=()=>seek(t<cut?cut:1)
 slide.oninput=()=>seek(Number(slide.value)/1000,false)
 get('first').onclick=()=>seek(0)
 get('second').onclick=()=>seek(cut)
 get('replay').onclick=()=>seek(0)
 play.onclick=()=>{
   if(opening!==null||t>=1){seek(0,true);return}
   running=!running;wake()
 }
 document.addEventListener('visibilitychange',wake)
 wake()
 return ()=>{dead=true;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',wake)}
}
})()

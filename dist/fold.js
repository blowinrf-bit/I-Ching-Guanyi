/* 两张书页从同一处穿过。锚字不参加翻页变换。 */
(()=>{
const pairs=[
 ['濡其尾',64,1,63,1,'隔页的水','水先沾到尾巴。《未济》初六的《小象》说「亦不知极也」；《既济》初九却先写了「曳其轮」。一开篇，谁已经肯放慢脚步？'],
 ['濡其首',64,6,63,6,'水到头顶','从两卦的初爻读到上爻，水都从尾漫到头。此处《未济》先许饮酒无咎，随后才说失了分寸。'],
 ['拔茅茹以其汇',11,1,12,1,'一把茅根','初爻一阳一阴，一样牵着同类。《泰》把人引到「征」，往外走；《否》落在「贞」，先问守得住什么。'],
 ['十朋之龟',41,5,42,2,'礼从哪里来','龟在《损》里来到六五，在《益》里来到六二。把两卦倒转，两位受礼的人恰好相对。再看两句《小象》，一说上，一说外。'],
 ['不出',60,1,60,2,'同一扇门','户与门相隔几步。初九知道此时闭塞，九二却在路已通时仍旧不出。《小象》把「知」和「失」分在两端。'],
 ['七日得',51,2,63,2,'七日以后','贝和车上的帷幔，失去的东西不同。两个人都在第二爻，两处都先给了同样两个字，「勿逐」。'],
 ['月几望',9,6,54,5,'还差一线','同样是月将满，《小畜》已经走到了最上面，仍要前行便有凶。《归妹》六五却把眼光从衣饰移回人本身。'],
 ['其行次且',43,4,44,3,'脚步迟迟','《夬》九四与《姤》九三，一倒转就交换了位置。两人都举步艰难，后面却只有一个人被写作听不进别人的话。'],
 ['孚乃利用禴',45,2,46,2,'薄祭','祭品可以很薄。先读《萃》，看前面是谁牵引；再读《升》，「无咎」移到了哪里？'],
 ['有喜',25,5,41,4,'一味药','一个说勿药，一个说及时除病。读《无妄》要先看它说的是什么病，读《损》也不妨想想自己有哪些积习。两处都是借辞谈处境。'],
 ['用拯马壮',36,2,59,1,'一匹壮马','《明夷》把伤处交代得很清楚，《涣》一开头就出动了马。一个已伤，一个才开始涣散。救援落在了不同的时刻。'],
 ['三年',63,3,64,4,'三年之间','两卦都写了伐鬼方。《既济》把目光落在多年才克，《未济》又把话说到了事后的赏赐。']
]
const F=Folio,info=(n,s)=>BOOK[n-1].yao[s-1],nm=(n,s)=>BOOK[n-1].name+' · '+info(n,s).label
function plate(n){
 const p=Math.ceil(n/8),[x,y,w,h,W,H]=SHEETS[p][(n-1)%8]
 return `<span class="wn-ink" aria-hidden="true" style="background-image:url('${Volume.asset('p'+p+'.webp')}');background-size:${100*W/w}% ${100*H/h}%;background-position:${100*x/(W-w)}% ${100*y/(H-h)}%"></span>`
}
window.gyPlate=plate
window.GYFolds=pairs
window.mountOverlap=(root,num,s,play=false)=>{
 let ix=Math.max(0,Math.min(pairs.length-1,(Number(num)||1)-1))|0
 if(play)ix=Math.abs(+s)===6?1:0
 const [word,a,i,b,j,title,why]=pairs[ix],sides=[[a,i],[b,j]]
 let side=s==='b'||s==='-6'?1:0,drag=null,earned=false
 root.className='fold-reader'
 if(play)F.follow(64,0)
 const addr=(n,l)=>'#read/'+n+'/'+l
 const plateSide=(n,l,k)=>{
   let [pre,post]=info(n,l).text.split(word);post=post.replace(/^[，。；、]/,'')
   return `<div class="fo-content fo-${k}" aria-hidden="true"><div class="fo-before">${pre}</div><div class="fo-after">${post}</div></div>`
 }
 // 叠读以这对句子的物象为准。与经文一起留下的东西，不跟着翻动。
 const single=(html)=>html.replace('class="wn-ink"','class="wn-ink wn-still"')
 function scene(k){
   const cut=j=>'<span aria-hidden="true" class="wn-ink" style="background-image:url(\''+Volume.asset('leaves.webp')+'\');background-size:300% 300%;background-position:'+(j%3*50)+'% '+(Math.floor(j/3)*50)+'%"></span>'
   if(k===0)return plate(64)+plate(63)
   if(k===1)return single(cut(0))
   if(k===2)return single(plate(11))
   if(k===3)return single(plate(42))
   if(k===4)return cut(1)+cut(2)
   if(k===5)return cut(3)+cut(4)
   if(k<10)return single(cut(k-1))
   if(k===10)return single(plate(22))
   return '<span aria-hidden="true" class="wn-ink wn-still"><svg viewBox="0 0 200 200"><g stroke-linecap="round" stroke-linejoin="round" transform="rotate(-14 100 100)"><path fill="#80573b" d="M32 74Q53 32 106 37T176 104Q165 159 115 169Q45 179 27 119Z"/><path fill="#e6bc77" d="M36 77Q59 36 110 42Q152 46 166 94Q170 149 111 161Q52 168 34 117Z"/><g fill="none" stroke="#a46237" stroke-width="2.7"><path d="M45 97C52 52 104 42 136 64S162 141 111 151S40 129 45 97Z"/><path d="M57 95Q65 62 98 66T141 106Q137 135 103 138Q55 139 57 95Z"/><path d="M73 95C80 74 122 79 124 105S70 134 73 95Z"/></g><path fill="#693e2c" d="M86 101Q94 94 101 101T94 109Z M125 36L107 75L129 41Z M25 118L59 111L31 124Z"/></g></svg></span>'
 }
 const mode=play?'#play/64':'#fold/'+(ix+1)
 const caption=([h,s])=>nm(h,s)
 root.innerHTML=`<div class="fo-top">
 ${play?'<a href="#things">字戏 · 未济</a>':'<details><summary>叠读目次　'+F.pad(ix+1)+' / '+pairs.length+'</summary><div>'+pairs.map(([w,n,k,m,l,t],x)=>`<a href="#fold/${x+1}" ${x===ix?'aria-current="page"':''}><span>${F.pad(x+1)}</span>${t}<small>${BOOK[n-1].name} · ${BOOK[m-1].name}</small></a>`).join('')+'</div></details>'}
 <h1>${title}</h1>${play?'<span class="fo-charm">'+F.charm()+'</span>':'<a href="#pairs/'+Math.ceil(a/2)+'">卦序对读</a>'}</div>
 <div class="fo-paper" style="--tint:${ix<2?'#367694':F.tone(a)};--other:${ix<2?'#bd6030':F.tone(b)}">
 <div class="fo-wash"></div>
 <div class="fo-plates">${scene(ix)}</div>
 <div class="fo-hex" aria-hidden="true">${[5,4,3,2,1,0].map(k=>`<span class="${i===k+1?'hotA ':''}${j===k+1?'hotB':''}" data-l="${k}"><i></i><i></i></span>`).join('')}</div>
 <div class="fo-head" aria-live="polite"></div>
 ${plateSide(a,i,0)}${plateSide(b,j,1)}
 <button type="button" class="fo-grip" style="--len:${[...word].length}" aria-label="按住${word}左右拖动，或轻点换页">${word}</button>
 <div class="fo-spine"></div></div>
 <div class="fo-guide"><button data-side="0">${caption(sides[0])}</button><span>按住「${word}」左右翻页，或轻点换页</span><button data-side="1">${caption(sides[1])}</button></div>
 <div class="fo-foot"><button class="fo-both" aria-expanded="false">并排细读</button><span class="jn-fold"><a href="#read/${a}/${i}" class="fo-source">原文</a><button class="fo-bai" type="button" aria-haspopup="dialog">白话</button></span>
 ${ix<2?`<a class="fo-friend" href="${play?ix?'#play/64':'#play/64/6':ix?'#fold/1':'#fold/2'}">再看「${ix?'濡其尾':'濡其首'}」</a>`:''}
 ${play?'<a href="#fold/3">叠读 · 拔茅</a>':`<a href="#fold/${(ix+1)%pairs.length+1}">下篇 · ${pairs[(ix+1)%pairs.length][5]}</a>`}</div>
 <div class="fo-results" hidden><div>${sides.map(([n,l])=>`<article><a href="${addr(n,l)}">${nm(n,l)}</a><p>${info(n,l).text.replace(word,'<mark>'+word+'</mark>')}</p><small>小象</small>${info(n,l).xiang}</article>`).join('')}</div><p><small>今读</small>${why}</p>
 <a href="${a===b?'#six/'+a+'/'+i+'/'+j:'#duo/'+a+'/'+b+'/'+i}">细看爻位</a>${ix===2?'<a href="#grass">亲手拔茅</a>':ix===4?'<a href="#gate">去候舟</a>':''}</div>
 ${play?'<div class="fo-playend" aria-live="polite"></div>':''}`
 document.title=title+' · 叠读｜观易'
 const $=s=>root.querySelector(s),paper=$('.fo-paper'),grip=$('.fo-grip')
 const bars=[...root.querySelectorAll('.fo-hex span')]
 function draw(v){
   const k=1-v
   paper.style.setProperty('--v',v)
   bars.forEach(el=>{
     const z=+el.dataset.l,h=Number(BOOK[a-1].bits[z])*k+Number(BOOK[b-1].bits[z])*v
     el.style.setProperty('--w',39+11*h+'%')
   })
 }
 function show(set=false){
   draw(side)
   const [n,l]=sides[side]
   paper.dataset.page=side
   $('.fo-head').innerHTML=`<span>${F.name(n)}　${info(n,l).label}</span><span class="fo-vo">${info(n,l).text}</span>`
   $('.fo-source').href=addr(n,l)
   $('.fo-bai').dataset.jian=n+'.'+l
   root.querySelectorAll('[data-side]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.side===side))
   if(set){
      const hash=play?'#play/64/'+(ix===1?(side?-6:6):(side?'b':0)):mode+(side?'/b':'')
      history.replaceState(null,'',hash)
      if(play&&!earned){
        earned=true;F.acquire(64)
        $('.fo-charm').innerHTML=F.charm()
        $('.fo-playend').innerHTML='<a href="#play/63">回既济</a><a href="#album">看行迹</a><a href="#time">再从乾开始</a>'
      }
   }
 }
 function turn(k){
    const change=k!==side;side=k
    if(change)springs.paper()
    show(change)
 }
 paper.onpointerdown=e=>{
    if(drag||e.button)return
    drag={id:e.pointerId,x:e.clientX,dx:0}
    paper.setPointerCapture(e.pointerId)
    paper.classList.add('fo-drag')
 }
 paper.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   drag.dx=Math.abs(e.clientX-drag.x)
   let v=Math.min(1,drag.dx/Math.min(305,paper.clientWidth*.46))
   draw(side?1-v:v)
 }
 paper.onpointerup=paper.onlostpointercapture=paper.onpointercancel=e=>{
   if(!drag||drag.id!==e.pointerId)return
   paper.classList.remove('fo-drag')
   const moved=drag.dx;drag=null
   turn(e.type==='pointerup'&&(moved<6||moved>Math.min(58,paper.clientWidth*.14))?1-side:side)
 }
 grip.onclick=e=>{if(e.detail===0)turn(1-side)}
 root.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>turn(+b.dataset.side))
 $('.fo-both').onclick=e=>{
   const panel=$('.fo-results')
   panel.hidden=!panel.hidden;e.currentTarget.setAttribute('aria-expanded',!panel.hidden)
   e.currentTarget.textContent=panel.hidden?'并排细读':'收起并读'
   if(!panel.hidden)panel.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 const key=e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('summary,select,textarea,input'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(1-side)}}
 window.addEventListener('keydown',key);show()
 return ()=>window.removeEventListener('keydown',key)
}
})()

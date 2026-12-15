(() => {
 // A cached older shell can request the new main.js before it knows the new chapters.
 // Try the current book once at the exact same passage. Never redirect a saved copy.
 if(/^https?:$/.test(location.protocol)&&!document.getElementById('gy-pictures')){
   const url=new URL(location.href),key='gy_refresh'
   if(!document.getElementById('yx-last')||!window.Yijing||!window.Reading||!window.Later||!window.GYAfter||!window.GYOrigin?.[64]||!window.GYTrace?.[64]){
     if(!url.searchParams.has(key)){
       url.pathname=new URL('./',url).pathname
       url.searchParams.set(key,document.documentElement.dataset.bookRev || 'latest')
       location.replace(url.href)
     }else{
       const link=document.createElement('a')
       link.href='guanyi.html'+location.hash
       link.textContent='有一卷未能载入，点这里用单文件版接着读。'
       document.getElementById('main').replaceChildren(link)
     }
     return
   }
   if(url.searchParams.has(key)){
     url.searchParams.delete(key)
     history.replaceState(history.state,'',url.href)
   }
 }
 Volume.start()
 window.printSurface()
 const el=document.querySelector('#main'),home=document.querySelector('#home'),sound=document.querySelector('#sound'), msg=document.querySelector('#message')
 let lastPicture='#story/1',lastAct='#things',pair=1, q='月几望',stop=()=>{},timer, on=false, first=true
 window.readGua=(n,s=0)=>{location.hash='read/'+n+'/'+s}
 springInit()
 function springInit(){
   sound.addEventListener('click',async ()=>{
     const want=!on
     on=await springs.enable(want)
     sound.setAttribute('aria-pressed',on)
     sound.title=on?'关闭声音':'开启声音'
     sound.setAttribute('aria-label',sound.title)
     if(on)springs.drop(.7)
     msg.textContent=on?'已开启 · 水声与弦音':want?'浏览器未能开启声音':'声音已关'
     msg.classList.add('say')
     clearTimeout(timer)
     timer=setTimeout(()=>msg.classList.remove('say'),1800)
   })
 }
 const limit=(n,top,base=1)=>Number.isInteger(+n)&&+n>=base&&+n<=top?+n:base
 const pos=new Map()
 let page='',prev=''
 const mini=document.querySelector('.wn-more');document.addEventListener('click',e=>{if(!mini.contains(e.target)||e.target.closest('a'))mini.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mini.open){mini.open=false;mini.querySelector('summary').focus()}})
 function route(){
   mini.open=false
   let [r,a,s,q2]=location.hash.slice(1).split('/')
   const newPages=['wan','grow','river','duo','words','ask']
   if(![...newPages,'after','book','read','pairs','find','story','note','things','play','album','download','six','change','twin','grass','gate','walk','time','fold','proof','gift'].includes(r))r=location.hash?'wan':'time'
   if(page)pos.set(page,scrollY)
   if(r==='read'&&el.querySelector('.theatre'))lastAct='#play/'+Folio.shelf.last+'/'+Folio.shelf.at
   page=location.hash||'#time'
   const oldChapter=prev, departure=chapterPoint(el,prev);prev=r
   let old=el.firstElementChild
   if(old?.dataset.term!==undefined)q=old.dataset.term
   stop();stop=()=>{}
   const art=r==='story',field=['grass','gate','walk'].includes(r)
   document.body.classList.toggle('field',field)
   if(art)lastPicture=page
   if(r==='pairs')pair=limit(a,32)
   home.href=art?'#story/1':lastPicture
   document.querySelector('#yx-last').href=home.href
   home.textContent='画卷'
   const performing=r==='play'||r==='things'||r==='album'
   if(performing)lastAct=page
   document.querySelector('#atlas').href=performing?'#things':lastAct
   document.querySelector('#top a:nth-child(4)').href='#pairs/'+pair
   Array.from(document.querySelectorAll('#top a')).forEach((link,i)=>{
     if([['play','things','album'],['story','note'],['book','read','six','change'],['pairs'],['find'],['twin'],newPages,['grass','gate','walk'],['time'],['fold'],['after']][i].includes(r))link.setAttribute('aria-current','page')
     else link.removeAttribute('aria-current')
   })
   let next=document.createElement('div')
   el.replaceChildren(next)
   document.body.classList.toggle('in-art',art)
   const n=limit(a,art?7:r==='pairs'?32:r==='twin'?8:64)
   const idx=limit(s,art?6:r==='play'?ACTS[n].frames.length-1:9,0)
   document.title=(art?['井','门','虎','茅','月','鸿','归来'][n-1]:{book:'六十四卦',read:BOOK[n-1].name+'卦',pairs:'对读',find:'寻字',note:'卷末小记'}[r])+' · 观易｜万物有辞'
   springs.roam(!art||n!==1)
   if(performing)document.title=(r==='play'?BOOK[n-1].name+' · '+ACTS[n].title:r==='things'?'万物图':'我的六爻')+'｜观易 · 万物有辞'
   if(!first&&(!art||n!==1||idx<2))springs.paper()
   first=false
   if(r==='time'){stop=Shi(next,a)||stop}
   else if(r==='after'){stop=Later.after(next,a)||stop}
   else if(r==='fold'||r==='play'&&n===64){stop=mountOverlap(next,r==='play'?0:a,s,r==='play')||stop}
   else if(r==='proof'){proofPage(next,a)}
   else if(r==='gift'){stop=giftPage(next,a)||stop}
   else if(newPages.includes(r)){
     stop=Wan.open(next,r,a,s,q2)||stop
   }else if(field){
     stop=(r==='grass'?freshGrass(next,a):r==='gate'?tideGate(next,a):lineWalk(next,a,s,q2))||stop
     chapterRail(next,r)
   }else if(r==='six'){
     six(next,n,idx,limit(q2,6,0))
   }else if(r==='change'){
     change(next,n,idx,limit(q2,6,0))
   }else if(r==='twin'){
     twins(next,n,idx)
   }else if(r==='play'){
     stop=theatre(next,n,idx)||stop
   }else if(r==='things'){
     catalogue(next,a)
   }else if(r==='album'){
     album(next,a,s)
   }else if(art){
     stop=picture(next,n,idx)||stop
   }else if(r==='find'){
     if(a)try{q=decodeURIComponent(a)}catch{}
     findThings(next,q)
   }else if(r==='download'){
     document.title='保存离线版 · 观易｜万物有辞'
     stop=Volume.downloadPage(next)
   }else if(r==='note'){
     next.innerHTML=`<article class="colophon"><a href="${lastPicture}">回画卷</a>
     <h1>万物有辞</h1>
     <p>我读《易》，总是先看见一些小东西。一匹走失的马，井绳上打湿的一截麻，一只鸟怎么也站不稳的脚。</p>
     <p>把别的字捂住，沿着它们走，走着走着，就读到了另一个地方。井淘清了，还没有人来喝水。月亮只差一点就圆了，这样的夜晚竟也有人动身。</p>
     <p>于是有了这本书。燕子驮走一座城，是我给「改邑」画的一幅画。你一路跟着的那个戴笠人，经里也没有。</p>
     <h2>怎样翻这本书</h2>
     <p><a href="#after/1">后来呢？</a>沿通行本《序卦传》读一粒谷的故事。古文摘句和白话单列，故事取材于卦爻意象，由今人创作。每页的问题都通到下一页。这里读的是《序卦传》为这一种卦序所讲的道理，其他卦序可以有别的读法。</p>
     <p>先在<a href="#time">时</a>里点选一爻，或向下拉开画卷。初九在最下方，上九在最上方。龙的姿态和日色都是戏写。乾卦九三说的是君子，九四也没有直说是龙。一条龙贯穿六爻，是为了让你在同一幅画里体会时与位。</p>
     <p><a href="#fold/1">叠读</a>把两处相同的字放在指尖下面。滑动纸面，旁边的字和爻位会换，指下的字留在原地。可点「并排细读」核对两句全文和《小象》。</p>
     <p>在<a href="#read/6/6">卦书</a>里，原典与白话可以随时切换，「细读」里有解字、会意和校记。点白话里着色的字，看译者从哪个字读出来，又补了什么。点「点字看卦画」，句中几个字就落到了六画上。白话随句读，点开问题或「笺注」再深读。今译与今读均出于今人，遇到歧义，译文先取一种读法。字戏可以关旁白，只留动作和经传。</p>
     <p>从<a href="#wan">万象</a>定下任意几爻，还可在<a href="#wan/xxxxxx/24/grid">卦图</a>重排六十四卦。点<a href="#grow">生易</a>看一画怎样长成八卦。试从<a href="#river/24/11">复走到泰</a>，交换先后，读每一步出发时的那句爻辞。推演是逐爻改画的阅读实验，不代表起卦所得的动爻有时间先后。</p>
     <p><a href="#duo/63/39/1">两卦</a>可随手换一画，连同错、综、互和上下交换一起看。<a href="#words">辞脉</a>按字面找同一句里出现的字。到<a href="#ask/31/2">问己</a>留两句自己的话，私笺只在本机，不随书下载。</p>
     <p>先在<a href="#grass">拔茅</a>提起一株草。原句分别出现在《泰》和《否》的初爻。试着把天地翻过来，看同样一把茅草，后面接的是哪个字。</p>
     <p>去<a href="#gate">候舟</a>，这一次你可以推门，也可以只是等着。门前的水和船是为《节》前两爻所作的戏写。潮水可以往回拨。</p><p>在<a href="#walk/1/2">一爻</a>，点一片叶子，换一爻，走到另一个卦。这是依照六画阴阳排列设计的数学游戏。每卦六条路，往返算同一条，共 64 × 6 ÷ 2 = 192 条。起点与终点有几爻不同，最少就要走几步。乾到坤，六个爻位各变一次，先后次序有 6 × 5 × 4 × 3 × 2 × 1 = 720 种。</p>
     <p><a href="#six/48/1">六爻</a>从下往上读。留住一爻，再点另一爻，两句就能放在一起看。「经」标出卦爻辞，「传」标出《彖》《象》。「今读」是今天的一种读法，「戏写」是借来讲解的情景和动作。六爻可读作一件事展开的六个时刻，也可以是不同的人与处境。</p>
     <h2>卦变读法</h2>
     <p><a href="#change/11">错卦</a>将每一爻的阴阳对换。<a href="#change/11/2">综卦</a>把整幅卦画倒过来。<a href="#change/11/3">互卦</a>取二三四爻为下卦，三四五爻为上卦。也可以单选一爻，让它阴阳互变。两边并列的爻辞，供你比较各自所在的语境。</p>
     <p>在<a href="#things">万物图</a>选一场字戏。行间有时藏了字，试着拖动画面，或按下纸上的动作。每走完一场，向它借一爻，六场合成一幅<a href="#album">行迹</a>。这是这本书独创的拼读游戏。换了读的次序，借到的爻也会变。</p>
     <p>画卷和字戏的对白、时辰与配色，是对经文所写景物的想象。可从爻位打开底本，沿着有点线的字去读别处的下文。卦画自下而上读，一次改动一爻，看看会遇见哪一卦。<a href="#pairs/1">对读</a>依通行卦序，两卦一组。<a href="#find/月几望">寻字</a>可以循着一个字，在经、传之间走动。</p>
     <p><a href="#download">保存为单文件 HTML</a>，断网也能阅读、听音和玩字戏。</p>
     <h2>底本与取舍</h2>
     <p><a href="https://zh.wikisource.org/zh-hans/周易" rel="noopener" target="_blank">维基文库《周易》</a>简体显示本，收六十四卦卦爻辞、用九用六、《彖传》《象传》，分行与标点略作整理。中孚六四「月几望」，另有作「月既望」的本子。渐上九从「陆」，另有读作「逵」的说法。各卦页可回查底本。<a href="#proof">校读记</a>列出与《周易正义》对读的文字差异和两处句读取舍。</p>
     <p>画中对白和对读小记是今人的想象与读法。卦画只演示爻的变化。声音在浏览器中合成，书签留在当前浏览器中。</p>
     <p class="fontnote">字用思源宋体的 Noto Serif SC 版及马善政毛笔楷体。<a href="${Volume.asset('song-OFL.txt')}" target="_blank" rel="noopener">宋体许可</a>　<a href="${Volume.asset('pen-OFL.txt')}" target="_blank" rel="noopener">楷体许可</a></p>
     <a href="#story/1">再从井边走一遍</a></article>`
   }else {
     leaves(next,r,n,idx)
     if(r==='pairs')stop=pairReading(next,n)||stop
     if(r==='read'){
       echoes(next,n);if(window.marginNotes)marginNotes(next,n,idx,q2)
       Reading.book(next.querySelector('.leaves'),n)
       if(q2==='shape')Reading.openShape(n,0)
       const anchor=next.querySelector('.lv-turn a[href="#book"]')
       if(anchor)anchor.outerHTML='<span class="r-center">'+anchor.outerHTML+'<a href="#play/'+n+'">演「'+BOOK[n-1].name+'」</a></span>'
     }
   }
   if(window.tiePages)tiePages(next,r,n,idx);const priorStop=stop, off=window.pressInk?.(next,r,n); if(off)stop=()=>{off();priorStop()}
   scrollTo(0,0)
   if(field)chapterTurn(next,r,oldChapter,departure)
   if(!field&&!art&&!['read','play','time','fold','six','change','twin','after'].includes(r)&&pos.has(page))scrollTo(0,pos.get(page))
 }
 if('scrollRestoration'in history)history.scrollRestoration='manual'
 window.addEventListener('hashchange',route)
 route()
})()

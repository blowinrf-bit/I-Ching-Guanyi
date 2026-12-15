window.Wan=(()=>{
const F=Folio,H=n=>BOOK[n-1],at=bits=>F.byBits(bits).num
const T=Yijing.trigrams
const pigment=['#377292','#328571','#ac4436','#7b5895','#597930','#395a96','#a26439','#976b31']
const O=['初','二','三','四','五','上'],numbers=['零','一','二','三','四','五','六','七','八']
const palaces=T.map(t=>{
 let b=t.slice(0,3).repeat(2),out=[at(b)]
 for(const i of [0,1,2,3,4,3]){b=flip(b,i);out.push(at(b))}
 out.push(at(t.slice(0,3)+b.slice(3)))
 return out
})
function flip(b,i){return Yijing.change(at(b), i+1).bits}
const opt=['本宫','一世','二世','三世','四世','五世','游魂','归魂']
const months=[24,19,11,34,43,1,44,33,12,20,23,2],time='子丑寅卯辰巳午未申酉戌亥'
const id=t=>T.findIndex(x=>x.startsWith(t)),top=b=>id(b.slice(3)),down=b=>id(b.slice(0,3))
const matches=(b,t)=>[...t].every((s,i)=>s==='x'||b[i]===s)
const count=(b,k)=>[...b].filter((s,i)=>k===0?s===String(1-i%2):i<3&&s!==b[i+3]).length
const split=(n,k)=>k==='nest'?[1,2,63,64].indexOf(Yijing.nuclear(Yijing.nuclear(n).num).num):count(H(n).bits,k==='seat'?0:1)
// 图下只摘画中这一句。首位索引对应卦书原段。
const motifs=[null,
'5飞龙在天','1履霜，坚冰至','3即鹿无虞，惟入于林','0初筮告','5需于酒食','6或锡之鞶带，终朝三褫之','1师出以律','5王用三驱，失前禽',
'0密云不雨','0履虎尾，不咥人，亨','1拔茅茹以其汇','5系于苞桑','4乘其墉，弗克攻','2大车以载','7地中有山，谦','2介于石，不终日',
'2系小子，失丈夫','0先甲三日，后甲三日','0至于八月有凶','2窥观','8颐中有物，曰噬嗑','4白马翰如','6硕果不食','0反复其道，七日来复',
'3或系之牛','2舆说輹','1舍尔灵龟，观我朵颐','2枯杨生稊','4用缶，纳约自牖','3日昃之离','1咸其拇','7君子以立不易方',
'2执之用黄牛之革','3羝羊触藩，羸其角','0康侯用锡马蕃庶','1明夷于飞，垂其翼','2在中馈','1丧马勿逐，自复','3往蹇来反','4解而拇',
'3三人行，则损一人','2十朋之龟弗克违','0扬于王庭','2包有鱼','1一握为笑','7地中生木，升','6困于葛藟','0改邑不改井',
'5大人虎变','5鼎黄耳金铉','0震惊百里，不丧匕鬯','0艮其背，不获其身','4鸿渐于木','6女承筐无实','2日中见斗','6鸟焚其巢',
'2巽在床下','7丽泽，兑','7风行水上，涣','4安节，亨','2鸣鹤在阴，其子和之','0飞鸟遗之音','1曳其轮，濡其尾','0小狐汔济，濡其尾']
const modes={grid:'上下卦',order:'卦序',pal:'八宫',year:'十二消息',mirror:'错综',nest:'互归',seat:'当位',link:'相应'}
const links=[['wan','未定'],['grow','生易'],['wan/xxxxxx/24/grid','卦图'],['river/24/11','两条路'],['duo/63/63/1','两卦'],['words','辞脉'],['ask/31/2','问己']]
const valid=n=>Number.isInteger(+n)&&+n>0&&+n<=64
const url=(s,n,m)=>'#wan/'+s+'/'+n+'/'+m
const idx=(n)=>F.pad(n)+'　'+F.name(n)
function open(root,r,a,s,q){
 const page=r==='wan'&&Object.hasOwn(modes,q)?2:links.findIndex(l=>l[0].split('/')[0]===r)
 const nav=document.createElement('nav')
 nav.className='wn-ch';nav.setAttribute('aria-label','万象各篇')
 nav.innerHTML=links.map(([l,t],i)=>`<a href="#${l}" ${i===page?'aria-current="page"':''}>${t}</a>`).join('')+'<a class="wn-keep" href="#download">存离线版</a>'
 root.before(nav)
 const tail=document.createElement('footer')
 tail.className='wn-tail';tail.innerHTML='<a href="#grass">拔茅</a><a href="#gate">候舟</a><a href="#walk/1/2">一爻</a><a href="#note">卷末记</a><a href="#download">保存 HTML</a>'
 root.after(tail)
 document.title=links[page][1]+' · 观易｜万物有辞'
 if(r==='grow')return Grow(root,a,s)
 if(r==='river')return River(root,a,s,q)
 if(r==='duo')return Duo(root,valid(a)?+a:63,valid(s)?+s:39,q)
 if(r==='words'){let term;try{term=decodeURIComponent(a||'')}catch{term=''}return Words(root,term,s,q)}
 if(r==='ask')return Ask(root,valid(a)?+a:31,/^[0-6]$/.test(s)?+s:0)
 return page===2?maps(root,a,s,q,nav):paper(root,a,s,nav)
}
// Paint the same small plates at different scales. The order in the files is the received hexagram order.
function plate(n){return window.gyPlate(n)}
const polar=(deg,d)=>[50+Math.sin(deg*Math.PI/180)*d,50-Math.cos(deg*Math.PI/180)*d]
const point=(deg,d)=>{let [x,y]=polar(deg,d);return 'left:'+x+'%;top:'+y+'%'}
function compass(){
 let h='<circle cx="50" cy="50" r="48.25"/><circle cx="50" cy="50" r="18.4"/>'
 for(let i=0;i<8;i++){
   const a=i*45-22.5
   h+='<path d="M'+polar(a,19)+' L'+polar(a,48.25)+'"/>'
 }
 return '<svg class="wn-disc" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#85745b" stroke-opacity=".47" stroke-width=".11">'+h+'</svg>'
}
function paper(root,a,s,nav){
 root.className='wn-page'
 let mask=/^[x01]{6}$/.test(a)?a:'xxxxxx',here=valid(s)?+s:24,list=[],undo=[],touched=false
 const rows=[5,4,3,2,1,0].map(i=>`<div class="wn-line" data-row="${i}">
  <b>${O[i]}</b>${['1','0'].map(y=>`<button type="button" aria-label="${O[i]}爻定为${+y?'阳':'阴'}，再点清除" data-pos="${i}" data-y="${y}"><svg viewBox="0 0 90 12" aria-hidden="true"><path fill="currentColor" d="${+y?'M1 2 Q42 1 88 2L89 10 Q55 9 2 10Z':'M1 2 L38 1.5 37 10 2 10Z M52 2.4 L88 2 89 10 52 9.5Z'}"/></svg></button>`).join('')}
  <span></span></div>`).join('')
 root.innerHTML=`<section class="wn-stage"><div class="wn-dial">
 <div class="wn-wheel">${compass()}<div class="wn-draw">${BOOK.map(({num:n})=>`<button class="wn-small" data-n="${n}" aria-label="看${F.name(n)}" title="${F.name(n)} · ${motifs[n].slice(1)}">${plate(n)}</button>`).join('')}</div>
 <div class="wn-hubs">${T.map((t,i)=>`<button data-tri="${i}" style="${point(i*45,21.9)};color:${pigment[i]}" aria-label="上卦选${t[3]}，再选撤销" title="上卦 · ${t[3]}">${F.icon(t.slice(0,3))}<span>${t[3]}</span></button>`).join('')}</div>
 <div class="wn-core"></div></div>
 <div class="wn-rim"><button class="wn-prev" aria-label="上一幅">前卦</button><a class="wn-to" href="#book"></a><button class="wn-next" aria-label="下一幅">后卦</button></div><details class="yx-caption"><summary>读画</summary><p></p></details>
 </div><aside class="wn-side">
 <div class="wn-hed"><h1>一画未定</h1><p>从初爻试一笔，六十四卦会隐去一半。</p></div>
 <div class="wn-pen"><div class="wn-over"><b></b><span>阳</span><span>阴</span><i></i></div>${rows}</div>
 <div class="wn-tools"><output aria-live="polite"></output><button class="wn-undo">退一笔</button><button class="wn-reset">重来</button></div>
 <div class="wn-note"></div>
 </aside></section>
 <section class="wn-story"><a class="wn-invite" href="#river/24/11"><span>试走两条路</span><h2>从复到泰，途经何处？</h2><p>只换二、三爻的先后，途中一卦就从临变成明夷。</p><em>把两段路并在一起读</em></a>
 <a class="wn-picture" href="#river/24/11" aria-label="复经临或明夷到泰"><svg viewBox="0 0 400 170" aria-hidden="true"><path fill="none" d="M48 87C145 86 121 31 200 31S267 85 352 87" stroke="#86ac8d"/><path fill="none" d="M48 87C145 86 121 139 200 139S267 85 352 87" stroke="#9e889c"/></svg>${[24,19,36,11].map(n=>`<span>${plate(n)}<b>${H(n).name}</b></span>`).join('')}</a></section>
 <div class="wn-further"><a href="#duo/63/63/1"><b>四条路，都去未济</b>拨一下初爻，哪一条路不会改道？</a><a href="#words"><b>同一爻，既吉又凶</b>翻到「咸其腓」，再读最后两个字。</a><a href="#ask/48"><b>井水清了，谁来喝？</b>从经文里带走一句问自己的话。</a></div>`
 const $=x=>root.querySelector(x),buttons=[...root.querySelectorAll('.wn-small')],dial=$('.wn-dial')
 let shown=0
 function show(n){
   if(n===shown)return
   shown=n
   const h=H(n),passage=motifs[n],part=+passage[0]
   $('.wn-core').innerHTML=`<a href="#six/${n}/1" aria-label="细读${F.name(n)}六爻">${plate(n)}<span>${F.icon(h.bits)}${F.name(n)}</span></a>`
   $('.wn-to').href='#read/'+n+'/'+part
   $('.wn-to').textContent=passage.slice(1)
   $('.wn-to').title=F.name(n)+' · '+F.label(n,part)
   $('.yx-caption p').textContent=GYImages[n]
   $('.yx-caption summary').textContent='读画 · '+F.name(n)
   buttons.forEach(b=>b.classList.toggle('wn-focused',+b.dataset.n===n))
 }
 // 走过盘面时，圆心暂借一幅图；点下才写进地址。
 function preview(b){
   if(!b||b.disabled||!b.dataset.n)return
   dial.classList.add('wn-looking')
   show(+b.dataset.n)
 }
 let lookTimer
 function restore(){clearTimeout(lookTimer);dial.classList.remove('wn-looking');show(here)}
 dial.querySelector('.wn-wheel').addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse')return
   const b=e.target.closest('.wn-small')
   clearTimeout(lookTimer)
   if(b)lookTimer=setTimeout(()=>{if(b.isConnected&&b.matches(':hover'))preview(b)},95)
   else if(!e.target.closest('.wn-core'))lookTimer=setTimeout(restore,145)
 })
 dial.addEventListener('pointerleave',restore)
 dial.querySelector('.wn-rim').addEventListener('pointerenter',restore)
 dial.querySelector('.wn-core').addEventListener('pointerenter',restore)
 dial.addEventListener('focusin',e=>{if(e.target.matches('.wn-small:focus-visible'))preview(e.target)})
 dial.addEventListener('focusout',e=>{if(!dial.contains(e.relatedTarget))restore()})
 function refresh(){
   clearTimeout(lookTimer)
   shown=0
   dial.classList.remove('wn-looking')
   let remain=[...mask].filter(x=>x==='x').length
   list=Yijing.select(mask).map(h=>h.num)
   if(!list.includes(here))here=list.reduce((k,n)=>diff(n,here)<diff(k,here)?n:k,list[0])
   let size=list.length
   root.dataset.size=size
   $('.wn-hed h1').textContent=remain===6?'一画未定':!remain?'六爻成卦':numbers[6-remain]+'画已定'
   $('.wn-hed p').textContent=remain===6?'从初爻试一笔，六十四卦会隐去一半。':remain?'还剩'+F.zh(size)+'卦。再点已选的一画，就能松开它。':'点圆心读六爻，或换一画再看。'
   for(let i=0;i<6;i++){
     let row=$('[data-row="'+i+'"]')
     row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',mask[i]===b.dataset.y))
     row.querySelector('span').textContent=mask[i]==='x'?'·':mask[i]==='0'?'阴':'阳'
     row.classList.toggle('wn-done',mask[i]!=='x')
   }
   root.querySelectorAll('[data-tri]').forEach((x,i)=>{x.setAttribute('aria-pressed',top(mask)===i);x.disabled=!matches(T[i],mask.slice(3))&&mask.slice(3).includes('x')})
   const arr=[...list].sort((x,y)=>H(y).bits.localeCompare(H(x).bits))
   buttons.forEach((b,i)=>{
     const n=i+1,z=H(n).bits,j=arr.indexOf(n),d=down(z),u=top(z)
     const original=[u*45+(d<3?(d-1)*14:(d-5)*8.65),d<3?30.65:42.1]
     let [angle,rad]=size===64||j<0?original:[j*360/size,size===2?37:34]
     const [l,t]=polar(angle,rad)
     b.style.left=l+'%';b.style.top=t+'%';b.style.width=(size===64||j<0?(d<3?7.8:7.1):size===32?6.95:size===16?12:size===8?17.7:size===4?22:23)+'%'
     b.disabled=j<0||size===1;b.setAttribute('aria-hidden',b.disabled)
   })
   $('.wn-tools output').innerHTML='余 <strong>'+size+'</strong> 卦'
   $('.wn-undo').disabled=!undo.length&&!mask.match(/[01]/)
   $('.wn-reset').disabled=size===64
   const t3=s=>T[id(s)]?.slice(3).split('').join(' · ')
   let both=[mask.slice(0,3),mask.slice(3)].map((q,i)=>q.includes('x')?'':('下上'[i]+'卦已成 '+t3(q))).filter(Boolean)
   const sample=mask==='xxxxxx'?'试一试　初阳，上阴':mask==='1xxxx0'?'再定二爻为阳':'按图选一卦，点圆心读六爻。'
   const address=url(mask,here,'grid')
   nav.children[2].href=address
   $('.wn-note').innerHTML=`<div>${size===1?`<a class="wn-example" href="#play/${here}">演一遍《${H(here).name}》</a>`:both.length?both[0]:['xxxxxx','1xxxx0'].includes(mask)?`<button class="wn-example" data-example>${sample}</button>`:sample}<a href="${address}">看方图</a></div>`
   for(let b of [$('.wn-prev'),$('.wn-next')])b.disabled=size===1
   show(here)
   if(touched)history.replaceState(null,'',url(mask,here,'ink'))
 }
 function diff(n,k){return [...H(n).bits].filter((x,i)=>H(k).bits[i]!==x).length}
 function set(q,n=here,save=true){
   touched=true
   if(save)undo.push([mask,here])
   if(undo.length>60)undo.shift()
   mask=q;here=n;refresh()
 }
 function choose(n){springs.motif(n%12);set(mask,n,false)}
 root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   const {n,tri,y,pos}=b.dataset
   if(n){if(+n===here){location.hash='six/'+n+'/1';return}choose(+n);return}
   if(tri){const k=T[+tri].slice(0,3);springs.motif(+tri);set(mask.slice(0,3)+(mask.slice(3)===k?'xxx':k));return}
   if(y){springs.motif(2*(+pos)+(+y));set([...mask].map((v,i)=>i===+pos?(v===y?'x':y):v).join(''));return}
   if(b.classList.contains('wn-next')||b.classList.contains('wn-prev')){choose(list[(list.indexOf(here)+(b.matches('.wn-next')?1:-1)+list.length)%list.length]);return}
   if(b.hasAttribute('data-example')){springs.drop(.5);set(mask==='xxxxxx'?'1xxxx0':'11xxx0',24);return}
   if(b.matches('.wn-undo')){let [q,k]=undo.pop()||[mask.replace(/[01](?=x*$)/,'x'),here];set(q,k,false);return}
   if(b.matches('.wn-reset'))set('xxxxxx')
 })
 refresh()
}
function maps(root,a,s,mode,nav){
 root.className='wa-room'
 let mask=/^[01x]{6}$/.test(a)?a:'xxxxxx',here=valid(s)?+s:24,link=null
 const $=x=>root.querySelector(x)
 root.innerHTML=`<div class="wa-tools">${Object.entries(modes).map(([k,v])=>`<button data-view="${k}">${v}</button>`).join('')}</div>
 <section class="wa-frame"><div class="wa-sheet"><div class="wa-graph"><div class="wa-edges"></div>
 ${BOOK.map(h=>`<button class="wa-cell" data-n="${h.num}" aria-label="${F.name(h.num)}">${F.icon(h.bits)}<span>${h.name}</span></button>`).join('')}</div><div class="wa-mask"></div></div>
 <div class="wa-reader" aria-live="polite"></div></section>`
 const cells=[...root.querySelectorAll('.wa-cell')]
 function choose(n){if(n!==here)springs.motif(n%12);here=n;render(true)}
 function render(update){
   let h=H(here),b=h.bits,u=top(b),d=down(b),p=palaces.findIndex(g=>g.includes(here)),r=palaces[p].indexOf(here)
   const isYear=mode==='year',group=['seat','link','nest'].includes(mode),sort=mode==='pal'?palaces.flat():BOOK.map(h=>h.num)
   if(group)sort.sort((x,y)=>split(x,mode)-split(y,mode))
   let edges='',memo='',sub='',after='',head='',foot=''
   const word=(n)=>`<button data-go="${n}">${H(n).name}</button>`
   const tr=(i)=>T[i].slice(3).split('').join(' · ')
   const paired=Yijing.reverse(here).num,opp=Yijing.opposite(here).num,pair=here%2?here+1:here-1
   function edge(x,y,label,on=false){edges+=`<span class="wa-edge ${on?'on':''}" style="left:${x}%;top:${y}%">${label}</span>`}
   if(mode==='grid'||mode==='pal'){
     for(let i=0;i<8;i++){
       edge(4.2,14.2+i*11.42,mode==='pal'?T[i][3]+'宫':T[i][4],i===(mode==='pal'?p:u))
       edge(14.2+i*11.42,4.2,mode==='pal'?opt[i]:T[i][4],i===(mode==='pal'?r:d))
     }
     edge(4.2,4.2,mode==='pal'?'宫':'上＼下')
   }
   if(mode==='grid'){
     head='上'+tr(u)+'　下'+tr(d);sub='左边取上卦，上边取下卦。第'+numbers[u+1]+'行、第'+numbers[d+1]+'列，相交处是'+F.name(here)+'。'
     let sw=Yijing.swap(here).num;after=sw===here?'上下相同，落在方图的对角线上。':'沿对角线把纸折起，正贴着它的是'+word(sw)+'。'
   }
   if(mode==='order'||mode==='mirror'){
     let also=paired===opp
     head='第'+F.zh(here)+'卦　·　'+(here<=30?'上经':'下经')
     if(mode==='order'){
       sub='从左往右，读完一行再读下一行。每两卦一对，和它相邻成对的是'+word(pair)+'。'
       after='这一对'+(also?'倒过来看、阴阳全换，结果相同。':paired===pair?'把卦画倒过来，就能彼此变换。':'各自倒过来仍是自己，两卦阴阳相反。')
     }else{
       head='综　'+word(paired)+'　错　'+word(opp)
       sub=also?'两种手法恰好去到同一卦。再按一次那一格，就回到原处。':paired===here?'把六画倒过来，读到的还是它自己。这样的卦一共有八个。':'顺序颠倒取综，阴阳全换取错。图上用两色标出它们。'
       after='<a href="#duo/'+here+'/'+paired+'/1z">看这两卦逐画变换</a>'
     }
   }
   if(mode==='pal'){
     head=T[p][3]+'宫　·　'+opt[r]
     sub='每行从上下相同的本宫卦起，由初到五依次变。再变回第四爻为游魂，最后还原下三爻为归魂。'
     after=r?'从'+word(palaces[p][r-1])+'到'+word(here)+'，'+(r===7?'初、二、三爻一同变。':r===6?'把第四爻变回。':'只变'+O[r-1]+'爻。'):'第一步变初爻，便是'+word(palaces[p][1])+'。'
   }
   if(isYear){
     const k=months.indexOf(here),to=months[(k+1)%12]
     head=time[k]+'月　·　'+(k<6?'阳长':'阴长')
     sub='自复至乾，阳一画画长满。自姤至坤，阴一画画长满。每过一格只换一爻。'
     after='顺时针，变'+O[(k+1)%6]+'爻到'+word(to)+'。<br>十二消息是卦与月序的一种配法。'
     edges=`<svg class="wa-year" viewBox="0 0 100 100" aria-hidden="true"><path fill="none" stroke-width=".3" stroke="#a3513b" d="M39 9A42.45 42.45 0 0 1 61 91"/><path fill="none" stroke-width=".3" stroke="#5485a2" d="M61 91 A42.45 42.45 0 0 1 39 9"/></svg><div class="wa-season">${plate(here)}<button data-go="${months[(k+11)%12]}">上月</button>${time[k]}月<button data-go="${to}">下月</button></div>`
     for(let j=0;j<12;j++){let [x,y]=polar(j*30,47.3);edge(x,y,time[j],k===j)}
   }
   if(group){
     let m=split(here,mode),num=sort.filter(n=>split(n,mode)===m).length
     if(mode==='nest'){
       let nxt=Yijing.nuclear(here).num,last=Yijing.nuclear(nxt).num
       head='一互 '+word(nxt)+'　再互 '+word(last)
       sub='取二三四作下卦，三四五作上卦。再取一次，只剩三四爻交织成的六画。'
       after='这里按第二次的结果分成四组，每组十六卦。'+(last<3?'此后留在'+H(last).name+'。':'此后既济、未济交替出现。')+'<br><a href="#duo/'+here+'/'+nxt+'/1m">看原来的爻去了哪里</a>'
     }else{
       const yes=mode==='seat'
       head=yes?numbers[m]+'爻当位':numbers[m]+'对相应'
       sub=(yes?'阳在初、三、五，阴在二、四、上，称为当位。':'初与四、二与五、三与上，两爻阴阳相异称为相应。')+'按数量从少到多排。'
       let found=O.map((v,i)=>yes?(+b[i]===1-i%2?v:''):(i<3&&b[i]!==b[i+3]?v+'与'+O[i+3]:'')).filter(Boolean)
       after=(m?'此卦有'+found.join('、')+'。':'此卦一处也没有。')+'图中同组共'+F.zh(num)+'卦。爻位关系不能单独用来判断吉凶。'
     }
   }
   root.dataset.mode=mode
   $('.wa-edges').innerHTML=edges
   root.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.view===mode))
   let on=0
   cells.forEach((c,i)=>{
     const n=i+1,v=H(n).bits,j=sort.indexOf(n),row=top(v),col=down(v)
     const k=mode==='grid'?row:mode==='pal'?j>>3:group?split(n,mode):mode==='order'?(n<=30?1:3):mode==='year'?(months.indexOf(n)<6?2:5):n===paired?2:n===opp?5:9
     let [x,y]=mode==='grid'?[14.2+col*11.42,14.2+row*11.42]:mode==='pal'?[14.2+(j%8)*11.42,14.2+(j>>3)*11.42]:isYear?polar(months.indexOf(n)*30,36.4):[6.25+j%8*12.5,6.25+(j>>3)*12.5]
     c.style.left=x+'%';c.style.top=y+'%';c.style.setProperty('--hue',pigment[k]||'#5c645f')
     c.disabled=isYear&&!months.includes(n)
     let faded=!matches(v,mask)
     c.classList.toggle('wa-dim',faded)
     c.classList.toggle('wa-cross',mode==='grid'?(row===u||col===d):mode==='pal'?(j>>3)===p:mode==='order'?n===pair:mode==='mirror'?n===opp||n===paired:group?k===split(here,mode):false)
     c.setAttribute('aria-pressed',here===n)
     if(!faded&&!c.disabled)on++
   })
   $('.wa-mask').innerHTML=`<a href="${url(mask,here,'ink')}">回去定爻</a>${mask==='xxxxxx'?'<span>点任意卦，换一个位置看。</span>':`<span>符合 ${on} 卦　<button data-clear>清除筛选</button></span>`}`
   $('.wa-reader').innerHTML=`<header><a href="#play/${here}" aria-label="演${h.name}">${plate(here)}</a><div><label>${F.icon(b)}${F.name(here)} ﹀<select aria-label="选卦">${(isYear?months.map(n=>H(n)):BOOK).map(v=>`<option value="${v.num}" ${here===v.num?'selected':''}>${idx(v.num)}</option>`).join('')}</select></label><a href="#read/${here}/7">${h.xiang.split(/[；。]/)[0]}</a></div></header>
   <h2>${head}</h2><p>${sub}</p><p>${after}</p>
   ${matches(b,mask)?'':'<small>此卦在筛选范围外，选回深色的卦可继续。</small>'}
   <div class="wa-exits"><a href="#six/${here}/1">六爻</a><a href="#ask/${here}">问己</a><a href="#river/${here}/${opp}">走向${H(opp).name}</a><button data-pin>${link?'取消留卦':'留作对照'}</button></div>${link?`<a class="wa-duo" href="#duo/${link}/${here}/1">${H(link).name} 与 ${h.name} 并读</a><small>可再选一卦放到右边</small>`:''}`
   $('.wa-reader select').onchange=e=>choose(+e.target.value)
   nav.firstElementChild.href=url(mask,here,'ink')
   if(update)history.replaceState(null,'',url(mask,here,mode))
 }
 root.addEventListener('click',e=>{
   const btn=e.target.closest('button')
   if(!btn||btn.disabled)return
   const {n,go,view}=btn.dataset
   if(n||go)return choose(+(n||go))
   if(btn.hasAttribute('data-clear'))mask='xxxxxx'
   if(btn.hasAttribute('data-pin'))link=link?null:here
   if(view){mode=view;if(mode==='year'&&!months.includes(here))here=months.find(n=>matches(H(n).bits,mask))||24;springs.paper()}
   render(true)
 })
 if(mode==='year'&&!months.includes(here))here=24
 render(false)
}
return {open,motifs}
})()

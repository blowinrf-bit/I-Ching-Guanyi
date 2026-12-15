(() => {
const F=Folio, H=n=>BOOK[n-1], name=n=>H(n).name, num=(n,d)=>Number.isInteger(+n)&&+n>0&&+n<=64?+n:d
const mark=i=>'初二三四五上'[i-1]+'爻', lines=[1,2,3,4,5,6]
const bit=(n,i)=>H(n).bits[i-1], flip=(n,i)=>Yijing.change(n,i).num
const diff=Yijing.differences
const options=BOOK.map(h=>`<option value="${h.num}">${F.pad(h.num)}　${F.name(h.num)}</option>`).join('')
const picker=(k,s)=>`<label class="rv-picker"><span></span><select data-end="${k}" aria-label="${s}">${options}</select></label>`
const icon=(n,i=0)=>F.icon(H(n).bits,i)
const nextOrder=(o)=>{
  let a=o.slice(),i=a.length-2,j=a.length-1
  while(i>=0&&a[i]>a[i+1])i--
  if(i<0)return a.reverse()
  while(a[j]<a[i])j--
  const t=a[i];a[i]=a[j];a[j]=t
  return a.slice(0,i+1).concat(a.slice(i+1).reverse())
}
// A shared node is the same hexagram at the same distance. A shared edge also has the same moving line.
function tracing(order,start){
 return Yijing.path(start, order).map(h=>h.num)
}
const focusText=(n,i)=>{
 const s=H(n).yao[i-1].text,k=SEQUENCE[n][i-1][0]
 return s.replace(k,`<em>${k}</em>`)
}
const structure=(n,i)=>{
 const j=i>3?i-3:i+3,t=bit(n,i)===(i%2?'1':'0'),y=bit(n,i)!==bit(n,j)
 return `${mark(i)}由${+bit(n,i)?'阳变阴':'阴变阳'}，由${t?'当位变为失位':'失位变为当位'}。与${mark(j)}${y?'原本一阴一阳，变后不再相应':'原本同为'+(+bit(n,i)?'阳':'阴')+'，变后相应'}。`
}
function remark(A,B){
 const [a,i,x]=A,[b,j,y]=B
 if(a===b&&i===j)return `这一步两路重合，读的都是《${name(a)}》${F.label(a,i)}。`
 const pair=(n,m,p,q)=>(a===n&&i===m&&b===p&&j===q)||(b===n&&j===m&&a===p&&i===q)
 if(pair(24,2,24,3))return '一个「休」，一个「频」。若总是走偏，又总肯回头，算不算晚？'
 if(pair(19,3,36,2))return '到《泰》前，一路听见甜言，须知忧。一路伤了腿，得有马来救。'
 if(pair(60,2,60,3))return '一处是不肯跨出门庭，一处是没能节制。什么时候该走，什么时候该收？'
 if(pair(3,3,5,2))return '林中的人逐鹿，沙上的人等待。一个要舍得停，一个要经得起闲言。'
 if(a===b)return `同在《${name(a)}》，${mark(i)}一变入《${name(x)}》，${mark(j)}一变入《${name(y)}》。`
 if(x===y)return `都到了《${name(x)}》。临行读的，一句在《${name(a)}》，另一句在《${name(b)}》。`
 const d=diff(x,y)
 if(i===j)return `两边都动${mark(i)}，落脚仍差${F.zh(d.length)}爻。上一步的区别还在。`
 return `动过这一爻，《${name(x)}》与《${name(y)}》还差${F.zh(d.length)}爻。${d.every(k=>k<4)?'上卦已相同。':d.every(k=>k>3)?'下卦已相同。':'上下卦都不同。'}`
}
const hue=['#22695e','#7a487e','#825c1d']
const washes=['#6dbda7','#c6a2cc','#ddba67']
const tag=['甲','乙','合']
const marker=(x,y)=>`left:${x/10}%;top:${y/3.2}%`
// The double ribbon follows the actual split and reunion of the two paths.
function ribbon(i,x,y,X,Y,active,reverse,animate){
 const c=hue[i],w=washes[i],u=(X-x)*.43
 const arch=(Y===y?(i===0?-12:i===1?12:0):0)
 const curve=(d=0)=>`M${x} ${y}C${x+u} ${y+arch+d} ${X-u} ${Y+arch+d} ${X} ${Y}`
 const motion=reverse?`M${X} ${Y}C${X-u} ${Y+arch} ${x+u} ${y+arch} ${x} ${y}`:curve()
 const stroke=(d,col,l,o)=>`<path d="${curve(d)}" stroke="${col}" stroke-width="${l}" opacity="${o}"/>`
 let out=`<g fill="none" stroke-linecap="round" opacity="${active?1:.55}">${stroke(0,w,23,.21)}${stroke(-4,w,16,.13)}${stroke(1,w,10,.25)}${stroke(0,c,active?2:1.5,.81)}${stroke(-7,c,.82,.45)}${stroke(8,w,1.15,.85)}${stroke(12,'#fff',1.8,.8)}`
 if(active&&animate)out+=`<circle r="5" fill="${c}" opacity="0"><animateMotion path="${motion}" dur=".87s" fill="freeze"/><animate attributeName="opacity" values="0;1;1;0" dur=".87s" fill="freeze"/></circle>`
 return out+'</g>'
}
window.River=(root,from,to,raw)=>{
 let start=num(from,24),end=num(to,11)
 const [alpha,beta,index,flag]=String(raw||'').slice(0,24).split('-')
 let reverse=flag==='r',level=0,ord=[],paths=[],steps=0
 const paper=document.createElement('article')
 paper.className='rv-work'
 root.append(paper)
 const $=s=>paper.querySelector(s)
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 function order(a,b,k){
   const d=diff(start,end)
   const valid=x=>typeof x==='string'&&x.length===d.length&&d.every(i=>x.includes(String(i)))
   ord=[valid(a)?[...a].map(Number):d.slice(),valid(b)?[...b].map(Number):d.slice().reverse()]
   steps=d.length
   level=Math.min(steps,num(k,reverse?steps:1))
 }
 order(alpha,beta,index)
 paper.innerHTML=`<header class="rv-cover"><h1>两条路</h1><div class="rv-plan">从${picker('from','选择起卦')}到${picker('to','选择终卦')}</div><button type="button" class="rv-back"></button></header>
 <div class="rv-intro"></div>
 <figure class="rv-chart" aria-label="两条逐爻变动的路径，点卦名或爻名看这一步"></figure>
 <div class="rv-body" aria-live="polite"></div>
 <footer class="rv-foot"><nav class="rv-examples" aria-label="另读一程"><span>另读一程</span><button data-pair="24,11">复与泰</button><button data-pair="60,63">节与既济</button><button data-pair="1,2">乾与坤</button></nav><details><summary>这两条路从何而来</summary><p>先把两卦上下对齐，找出阴阳不同的爻位。每个位置只变一次，就走完了最短的路。若差三爻，第一步有三种选法，第二步还剩两种，最后只剩一种。三乘二乘一，共六条路。</p><p>从终点往回找，先挑最后动的是哪一爻，将它翻回去，就知道上一步在哪一卦。经文始终取正向行进时，变前那一卦的爻辞。</p><p>这里约定阳居初、三、五，阴居二、四、上为当位。初与四、二与五、三与上，阴阳相异为相应。这些关系不能单独用来判吉凶。两条路是按卦画所作的对照实验。</p></details></footer>`
 function chart(){
   const scene=$('.rv-chart')
   const gap=steps?840/steps:0
   const left=t=>steps?80+t*gap:500
   const meet=t=>paths[0][t]===paths[1][t]
   const top=(j,t)=>meet(t)?160:(j?243:77)
   let ink='',buttons='',nodes=''
   const focus=level-(reverse?1:0)
   for(let t=0;t<=steps;t++){
     for(let j=0;j<(meet(t)?1:2);j++){
       const n=paths[j][t],x=left(t),y=top(j,t),c=meet(t)?2:j,on=t===focus
       const hint=!steps?'原地':!t?'起点':t===steps?'终点':(c===2?'合流':tag[j]+'路')+'第'+F.zh(t)+'步'
       const dest=reverse?Math.min(steps,t+1):Math.max(1,t)
       const label=`${hint}，${F.name(n)}`
       const paint=F.tile(n)+`<span>${icon(n)}${name(n)}</span>`
       const css=`class="rv-bend ${on?'rv-chosen':''}" style="${marker(x,y)};--branch:${hue[c]}"`
       nodes+=steps?`<button ${css} data-step="${dest}" aria-label="${label}，看第${F.zh(dest)}步" title="${label}">${paint}</button>`:`<a ${css} href="#read/${n}/0">${paint}</a>`
     }
     if(!t)continue
     const same=meet(t)&&meet(t-1)
     for(let j=0;j<(same?1:2);j++){
       const i=ord[j][t-1],a=paths[j][t-1],x=left(t-1),X=left(t),y=top(j,t-1),Y=top(j,t),c=same?2:j
       const on=t===level
       ink+=ribbon(c,x,y,X,Y,on,reverse,!quiet.matches)
       const arrow=reverse?'‹ ':'';const tip=reverse?'':' ›'
       const txt=F.label(a,i)
       buttons+=`<button class="rv-line" data-step="${t}" aria-label="第${F.zh(t)}步，${tag[c]}路，变${name(a)}${txt}" aria-pressed="${on}" style="${marker((x+X)/2,(y+Y)/2+(c===2?0:c===0?-11:11))};--branch:${hue[c]}">${arrow}${txt}${tip}</button>`
     }
   }
   scene.dataset.length=steps
   scene.innerHTML=`<svg class="rv-flow" viewBox="0 0 1000 320" aria-hidden="true" preserveAspectRatio="none">${ink}</svg>${nodes}${buttons}`
 }
 function panel(j){
   const p=paths[j],a=p[level-1],n=p[level],i=ord[j][level-1],txt=H(a).yao[i-1]
   const other=ord[1-j][level-1]
   const pin=paths[1-j][level-1]===a&&other!==i?'/'+other:''
   const bag=reverse?ord[j].slice(0,level):ord[j].slice(level-1)
   const choices=bag.slice().sort((a,b)=>a-b).map(k=>{
     const prior=reverse?flip(n,k):a,after=reverse?n:flip(a,k)
     const desc=reverse?`${name(prior)} · ${F.label(prior,k)}`:`${F.label(a,k)} · ${name(after)}`
     return `<button data-branch="${j}" data-yao="${k}" aria-pressed="${k===i}" aria-label="${tag[j]}路，从${name(prior)}变${mark(k)}到${name(after)}">${desc}</button>`
   }).join('')
   return `<section class="rv-bank" style="--branch:${hue[steps===1?2:j]}">
     <div class="rv-route"><span>${steps>1?tag[j]+'路':'此路'}</span><b>${icon(a,i)}${name(a)}</b><em>${mark(i)}变</em><b>${icon(n,i)}${name(n)}</b></div>
     <a class="rv-quote" href="#six/${a}/${i}${pin}"><span>经　${name(a)} · ${txt.label}　↗</span>${focusText(a,i)}</a>
     <div class="rv-choice">${bag.length>1?`<span>${reverse?'从何卦来':'变哪一爻'}</span>${choices}`:`<span>${reverse?'追到起点':'抵达终点'}</span>${reverse?'上一卦只能是《'+name(a)+'》。':'只剩'+mark(i)+'不同。'}`}</div>
     <details class="rv-detail"><summary>小象与爻位</summary><p><b>传　</b>${txt.xiang}</p><p><b>位　</b>${structure(a,i)}</p></details>
     <a class="rv-walk" href="#walk/${start}/${end}/${ord[j].join('')}">沿${steps>1?tag[j]:'此'}路逐爻重走</a>
   </section>`
 }
 function read(){
   if(!steps){$('.rv-body').innerHTML=`<p class="rv-thought">已经在《${name(start)}》。一爻未动，何妨先<a href="#read/${start}/0">读这一卦</a>？</p><p class="rv-hint">在上方换一个终点，或挑一程来试。</p>`;return}
   const c=paths.map((p,j)=>[p[level-1],ord[j][level-1],p[level]])
   const dir=reverse?-1:1,first=reverse?steps:1,last=reverse?1:steps
   const A=paths[0][level-(reverse?1:0)],B=paths[1][level-(reverse?1:0)]
   const duo= A!==B?[A,B]:paths[0][level-1]!==paths[1][level-1]?[paths[0][level-1],paths[1][level-1]]:paths[0][level]!==paths[1][level]?[paths[0][level],paths[1][level]]:[start,end]
   const tabs=ord[0].map((_,k)=>`<button data-step="${k+1}" aria-pressed="${k+1===level}" aria-label="第${F.zh(k+1)}步">${F.zh(k+1)}</button>`).join('')
   $('.rv-body').innerHTML=`${steps>1?`<div class="rv-steps" role="group" aria-label="选读一步"><button data-step="${level-dir}" ${level===first?'disabled':''}>${reverse?'向终点':'上一步'}</button>${tabs}<button data-step="${level+dir}" ${level===last?'disabled':''}>${reverse?'再往前查':'下一步'}</button></div>`:''}
   <p class="rv-thought">${steps===1?`只差${mark(ord[0][0])}，最短的路只有一条。`:remark(...c)}</p>
   <div class="rv-pages ${steps===1?'rv-single':''}">${panel(0)}${steps>1?panel(1):''}</div>
   <nav class="rv-side">${start===61&&end===42?`<a href="#gift/2">一茎蓍草</a>`:""}${steps>1?'<button data-next>换一条乙路</button>':''}<a href="#duo/${duo[0]}/${duo[1]}">并看《${name(duo[0])}》与《${name(duo[1])}》</a></nav>
   <p class="rv-hint">每步读变前那一卦的爻辞。先后由你安排，供对读，不作占断。</p>`
 }
 function draw(write=true){
   paths=ord.map(o=>tracing(o,start))
   for(const [n,k] of [[start,'from'],[end,'to']]){
     const q=$('[data-end="'+k+'"]')
     q.value=n
     q.previousElementSibling.innerHTML=icon(n)+name(n)
   }
   $('.rv-back').textContent=reverse?'回到顺推':'从终点倒推'
   $('.rv-back').disabled=!steps
   $('.rv-back').setAttribute('aria-pressed',String(reverse))
   $('.rv-intro').textContent=!steps?'起终同卦，最少零步。':reverse?`仍从《${name(start)}》到《${name(end)}》。倒着查第${F.zh(level)}步，哪一卦走到了这里？`:
   `相差${F.zh(steps)}爻，最短有${[1,1,2,6,24,120,720][steps]}条路。${steps>1?'点图看沿途，换一爻试试。':'换一个起点或终点，再看分岔。'}`
   chart();read()
   $('.rv-examples').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pair===start+','+end)))
   if(write){
     const url=`#river/${start}/${end}${steps?'/'+ord[0].join('')+'-'+ord[1].join('')+'-'+level+(reverse?'-r':''):''}`
     if(location.hash!==url)history.replaceState(null,'',url)
     if(steps)window.springs?.motif(ord[0][level-1]-1+(reverse?6:0))
   }
 }
 paper.addEventListener('change',e=>{
   const k=e.target.dataset.end
   if(!k)return
   if(k==='from')start=num(e.target.value,start)
   else end=num(e.target.value,end)
   if(start===end)reverse=false
   order();draw()
 })
 paper.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   const d=b.dataset
   let recovery=''
   const kbd=e.detail===0
   if(d.pair){
     [start,end]=d.pair.split(',').map(Number)
     reverse=false;order()
     if(!kbd)paper.scrollIntoView({block:'start',behavior:quiet.matches?'instant':'smooth'})
   }else if(b.classList.contains('rv-back')){
     reverse=!reverse
     level=reverse?steps:1
   }else if(d.step){
     level=Math.min(steps,Math.max(1,+d.step))
     recovery='.rv-steps [data-step="'+level+'"]'
   }else if(d.yao){
     const o=ord[+d.branch],i=o.indexOf(+d.yao)
     if(i===level-1)return
     o.splice(i,1);o.splice(level-1,0,+d.yao)
     recovery='[data-branch="'+d.branch+'"][data-yao="'+d.yao+'"]'
   }else if(d.next!==undefined){
     ord[1]=nextOrder(ord[1])
     level=reverse?steps:1
     recovery='[data-next]'
   }else return
   draw()
   if(kbd&&recovery)$(recovery)?.focus({preventScroll:true})
 })
 draw(false)
}
})()


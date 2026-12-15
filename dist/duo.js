// 一爻从何处来，到何处去。所有索引从下往上，先看源爻，再由对应表读出结果。
(() => {
 const F=Folio, H=n=>BOOK[n-1], places=[1,2,3,4,5,6], order=places.slice().reverse()
 const P=i=>'初二三四五上'[i-1], note=i=>P(i)+'爻', yes=(n,i)=>H(n).bits[i-1]==='1'
 const N=n=>H(n).name, change=(n,i)=>Yijing.change(n,i).num
 const safe=(n,d)=>Number.isInteger(+n)&&+n>=1&&+n<=64?+n:d
 const trans={
  c:['错',Yijing.sources.opposite,'阴阳逐爻互换，爻位留在原处。'],
  z:['综',Yijing.sources.reverse,'将六爻整幅倒转，初爻到上，上爻到初。'],
  h:['换',Yijing.sources.swap,'上下两卦对调。各自的三爻依旧按原序排列。'],
  m:['互',Yijing.sources.nuclear,'取二、三、四作下卦，三、四、五作上卦。']
 }
 const modes=Object.keys(trans)
 const transform = { c:Yijing.opposite, z:Yijing.reverse, h:Yijing.swap, m:Yijing.nuclear }
 const derive = (n,t) => transform[t](n).num
 function trace(t,i){
  const out=places.filter(k=>trans[t][1][k-1]===i)
  if(!out.length)return note(i)+'没有取用，拨它也改不了互卦。'
  if(t==='c')return note(i)+'连断互换，仍在'+note(i)+'。'
  return note(i)+(out.length>1?'分作':'落在')+out.map(note).join('、')+'。'
 }
 const tri=(n,k)=>Yijing.get(n)[k===3?'upper':'lower'].name
 const diff=Yijing.differences
 function skeleton(a,b){
  const top=tri(a,3)===tri(b,3), bot=tri(a,0)===tri(b,0)
  const rel=modes.filter(t=>derive(a,t)===b).map(t=>trans[t][0])
  const base=a===b?'上下卦全同':top?'同上卦'+tri(a,3):bot?'同下卦'+tri(a,0):'上下卦都不同'
  return base+(a!==b&&rel.length?'，左卦经'+rel.join('、')+'得右卦':'')
 }
 const labels=BOOK.map(h=>`<option value="${h.num}">${F.pad(h.num)}　${F.name(h.num)}</option>`).join('')
 const rows=(list,fn)=>list.map(fn).join('')
 const picture=n=>F.tile(n,'du-painted')
 const sideName=s=>s==='a'?'左':'右'
 function choice(n,s){
  return `<label class="du-choice du-${s}">
   ${picture(n)}
   <span><span class="du-name">${N(n)}<i aria-hidden="true"></i></span>
   <span class="du-tri">上${tri(n,3)}　下${tri(n,0)}</span></span>
   <select data-id="${s}" aria-label="选择${sideName(s)}卦">${labels}</select>
  </label>`
 }
 // 一组曲线由内向外读。三、四爻各出两条线；未取的初、上爻只到线头。
 function threads(t,i,ds){
  const y=j=>65-10*j
  const line=(j,k)=>{
   const d=`M0 ${y(j)} C40 ${y(j)} 60 ${y(k)} 100 ${y(k)}`
   return `<path d="${d}" fill="none" class="du-curve${j===i?' du-chosen':ds.includes(j)?' du-off':''}" vector-effect="non-scaling-stroke"/>`
  }
  const stops=t!=='m'?'':rows([1,6],j=>`<g class="du-stub${j===i?' du-chosen':ds.includes(j)?' du-off':''}"><path d="M0 ${y(j)} H10" vector-effect="non-scaling-stroke"/><path d="M10 ${y(j)-1}v2" vector-effect="non-scaling-stroke"/></g>`)
  const all=[...places].sort((a,b)=>Number(trans[t][1][a-1]===i)-Number(trans[t][1][b-1]===i))
  const ink=rows(all,k=>line(trans[t][1][k-1],k))+stops
  return `<svg class="du-lines" aria-hidden="true" viewBox="0 0 100 60" preserveAspectRatio="none">${ink}</svg>`
 }
 function column(n,s,t,i,ds){
  const target=derive(n,t)
  const bars=(m,src)=>rows(order,k=>{
   const j=src?k:trans[t][1][k-1],l=F.label(m,k),different=ds.includes(j)
   const lab=src?`拨动${sideName(s)}卦${N(m)}${l}，变为${N(change(m,k))}`:`${sideName(s)}边所得${N(m)}${l}，看来源${note(j)}`
   return `<button type="button" class="du-bar${different?' du-diff':''}${j===i?' du-lit':''}${yes(m,k)?'':' du-yin'}" aria-label="${lab}" title="${lab}" data-id="${s}${src?'s':'e'}${k}"><span></span></button>`
  })
  return `<div class="du-half du-${s}">
    <div class="du-cap"><b>${N(n)}</b><a href="#read/${target}/0" title="读${N(target)}卦">${N(target)}</a></div>
    <div class="du-strands"><div class="du-src">${bars(n,true)}</div>${threads(t,i,ds)}<div class="du-end">${bars(target,false)}</div></div>
   </div>`
 }
 function pairText(n,i){
  const h=H(n),y=h.yao[i-1],echo=i<=3?i+3:i-3,[key,gloss]=SEQUENCE[n][i-1]
  const fits=yes(n,i)===(i%2===1), opposite=yes(n,i)!==yes(n,echo)
  const relation=(i===2||i===5?'居中，':'')+(fits?'当位':'失位')+'，与'+F.label(n,echo)+(opposite?'相应':'不应')
  return `<article>
   <h3><a href="#six/${n}/${i}">${h.name} · ${y.label}</a></h3>
   <p class="du-score">${relation}</p>
   <p class="du-canon"><i>经</i>${y.text.replace(key,'<em>'+key+'</em>')}</p>
   <p><i>小象</i>${y.xiang}</p>
   <p class="du-gloss"><i>今读</i>${gloss}</p>
  </article>`
 }
 function explain(a,b,t){
  if(a===63&&b===63)return '从既济出发，四种变法竟都得到未济。'
  if(a===64&&b===64)return '从未济出发，四种变法也都得到既济。'
  if(a===b){
   const n=new Set(modes.map(k=>derive(a,k))).size
   return '同从'+N(a)+'出发，四种变法得到'+F.zh(n)+'种卦。'
  }
  const y=diff(derive(a,t),derive(b,t))
  if(!y.length)return '四条路中，只有取互同得'+N(derive(a,t))+'。'
  const mid=y.length===6?'六爻全异':y.map(P).join('、')+'爻有别'
  return '两边'+({c:'取错',z:'取综',h:'对换上下卦',m:'取互'})[t]+'后，'+mid+'。'
 }
 function resultPair(a,b,t){
  let l=derive(a,t),r=derive(b,t)
  return l===r?'同得'+N(l):N(l)+' · '+N(r)
 }
 function summary(a,b,f){
  if(a===b)return '两卦相同'
  return f.length===6?'六爻全异':f.length===1?'只差'+note(f[0]):'相差'+F.zh(f.length)+'爻'
 }
 function trial(a,b){
  if(a===63&&b===63)return '<button data-id="open">拨右边初爻，试试看</button>'
  if(a===63&&b===39)return '<button data-id="close">还原右卦，再看四路</button>'
  if(a===64&&b===64)return '<button data-id="other">拨右边上爻，试试看</button>'
  return '<button data-id="close">试一试 · 四路同归</button>'
 }
 window.Duo=(root,x,z,raw)=>{
  let a=safe(x,63),b=safe(z,39)
  const info=/^([1-6])([czhm]?)$/.exec(String(raw??''))
  let i=info?+info[1]:diff(a,b)[0]||1, t=info?.[2]||'m'
  let undo=null
  const $=s=>root.querySelector(s)
  const url=()=>`#duo/${a}/${b}/${i}${t==='m'?'':t}`
  root.classList.add('du-page')
  function paint(focus=''){
   const ds=diff(a,b)
   const same=derive(a,t)===derive(b,t)
   const chosen=trans[t][0]
   const focusExplain=(a===63&&b===39&&t==='m'&&i===1)?'初爻不曾入选。试点中间的「三」，看一爻怎样分作两笔。':trace(t,i)
   root.innerHTML=`<section class="du-shell">
    <header class="du-header">
     <h1>两卦之间</h1>
     <div class="du-tools">${trial(a,b)}<button data-id="undo" ${undo?'':'disabled'}>撤回</button></div>
    </header>
    <div class="du-openers">
     ${choice(a,'a')}<button data-id="swap" aria-label="交换左右两卦" title="交换左右两卦">⇄</button>${choice(b,'b')}
    </div>
    <p class="du-desc" aria-live="polite">${summary(a,b,ds)}　·　${skeleton(a,b)}</p>
    <div class="du-field">
     ${column(a,'a',t,i,ds)}
     <div class="du-axis"><span>${chosen}</span>${rows(order,k=>`<button type="button" class="${ds.includes(k)?'du-marked':''}" aria-label="读${note(k)}，两卦${ds.includes(k)?'不同':'相同'}" aria-pressed="${k===i}" data-id="p${k}">${P(k)}</button>`)}</div>
     ${column(b,'b',t,i,ds)}
    </div>
    <p class="du-key">${ds.length?'金点标异。':''}点内侧变爻，沿线向外看。<button data-id="read">读${note(i)}</button></p>
    <nav class="du-paths" aria-label="选一种变法">
    ${rows(modes,k=>`<button data-id="t${k}" aria-pressed="${k===t}"><b>${trans[k][0]}</b><span>${resultPair(a,b,k)}</span></button>`)}
    </nav>
    <div class="du-tell" aria-live="polite">
     <p>${explain(a,b,t)}</p>
     <p>${trans[t][2]}${focusExplain}</p>
     ${same?'':`<a href="#duo/${derive(a,t)}/${derive(b,t)}/${(trans[t][1].indexOf(i)+1)||1}${t}">接着比${N(derive(a,t))}与${N(derive(b,t))}</a>`}
    </div>
    <section class="du-reading">
     <div class="du-sub"><h2>同读${note(i)}</h2>${a===b?`<a href="#six/${a}/${i}">六爻连读</a>`:`<a href="#river/${a}/${b}">从${N(a)}走到${N(b)}</a>`}</div>
     <div class="du-pair${a===b?' du-single':''}">${pairText(a,i)}${a===b?'':pairText(b,i)}</div>
     <details><summary>怎样看中、位与应</summary>
     <p>初、二、三属下卦，在内。四、五、上属上卦，在外。二、五分居两卦之中。</p>
     <p>初、三、五为阳位，二、四、上为阴位，爻的阴阳与爻位相合称当位。初与四、二与五、三与上，一阴一阳便相应。吉凶仍须结合辞句与处境来读。</p>
     <p>今读沿各自本卦的爻序行文。<a href="#duo/31/32/2">读咸六二与恒九二</a></p>
     </details>
    </section>
   </section>`
   $('[data-id=a]').value=a
   $('[data-id=b]').value=b
   if(focus){
    if(location.hash!==url())history.replaceState(history.state,'',url())
    const active=$('[data-id="'+focus+'"]')
    if(active&&!active.disabled)active.focus({preventScroll:true})
   }
  }
  const remember=()=>{undo=[a,b,i,t]}
  function run(e){
   const k=e.target.closest('[data-id]')?.dataset.id
   if(!k||k==='a'||k==='b')return
   if(k==='read'){
    $('.du-reading').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    return
   }
   if(k==='undo'){
    if(!undo)return
    ;[a,b,i,t]=undo;undo=null
   }else if(k==='swap'){remember();[a,b]=[b,a]}
   else if(k==='close'){remember();a=b=63;i=1;t='m'}
   else if(k==='open'){remember();a=63;b=39;i=1;t='m'}
   else if(k==='other'){remember();b=change(b,6);i=6;t='m'}
   else if(k[0]==='t')t=k[1]
   else if(k[0]==='p')i=+k[1]
   else if(k[1]==='e')i=trans[t][1][+k[2]-1]
   else if(k[1]==='s'){
    remember();i=+k[2]
    if(k[0]==='a')a=change(a,i)
    else b=change(b,i)
   }else return
   springs.motif(i-1+(yes(b,i)?5:0))
   paint(k==='close'?'open':k==='open'?'close':k)
  }
  function choose(e){
   const side=e.target.dataset.id
   if(side!=='a'&&side!=='b')return
   remember()
   if(side==='a')a=safe(e.target.value,a)
   else b=safe(e.target.value,b)
   i=diff(a,b)[0]||1
   springs.paper()
   paint(side)
  }
  root.addEventListener('click',run)
  root.addEventListener('change',choose)
  paint()
  return ()=>{root.removeEventListener('click',run);root.removeEventListener('change',choose)}
 }
})()

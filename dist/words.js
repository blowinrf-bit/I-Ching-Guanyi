/* 辞脉。每条只算一次，按底本文本检索。经、传分开编址。 */
(()=>{
'use strict'
const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const read=s=>{try{return decodeURIComponent(s)}catch{return ''}}
const words=q=>[...new Set(String(q||'').normalize('NFC').replace(/[\ud800-\udfff]/gu,'').trim().split(/[\s|｜]+/u).map(v=>[...v].slice(0,20).join('')).filter(Boolean))].slice(0,2)
const pos=['','初','二','三','四','五','上']
const ranges={y:'六爻辞',g:'卦辞',e:'经文',x:'小象',t:'彖传',d:'大象',z:'传文',a:'经与传'}
const modes={both:'同一条',line:'同一句',any:'任一词'}
const examples=[
 ['吉 凶','31.2','both'],['凶 无咎','28.6','line'],['往 来','39.1','both'],['月几望','9.6','both'],['濡其尾','63.1','both']
]
const notes={
 '3.5':['小 大','同是「贞」，前面添的是哪个字？','32.5'],
 '31.2':['居','先读到「凶」为止。再把最后两个字还给它，哪一个字把脚步留住了？','49.6'],
 '32.5':['妇人 夫子','一句话说给了两种身份的人。读到这里，也给古人对男女的要求留一个问号。'],
 '44.1':['贞 有攸往','先是系住，后说有所往。脚步在哪一处动了？'],
 '49.6':['征 居','去与留，恰好各带了一句判断。回读咸六二，那里也有个「居」。','31.2'],
 '28.6':['灭顶','水已没顶。再读《小象》，它把遭遇和可否归咎分作了两问。','47.2'],
 '47.2':['征','把这句和大过上六并读。两处都写「凶，无咎」，所说的险境相同吗？','28.6'],
 '42.3':['凶事','把「凶」连着后一个字读。这一次，它可以是事的名字。'],
 '39.1':['誉','蹇有四爻同写「往」与「来」。试着连读四次，只听「来」后面的一个字。','39.3'],
 '39.3':['反','初爻来誉，三爻来反。再往上一爻，独自回来的人有了谁？','39.4'],
 '39.4':['连','来反、来连。读读这两个动词，回来时，人与人的距离变了吗？','39.6'],
 '39.6':['硕','初、三、四、上都说「往蹇」。留心每一次「来」后面换了哪个字。','39.1'],
 '9.6':['征','再读归妹六五。同一轮将圆的月亮，这回后面多了一个动作。','54.5'],
 '54.5':['吉','都是月将圆。先不看月亮，看看句子开头写的是谁的衣袖。','61.4'],
 '61.4':['亡','月近圆满，马却失了伴。另两处写到「月几望」时，接下去各说了什么？','9.6'],
 '63.1':['无咎','都湿了尾巴。两句的末尾，一句说「无咎」，另一句呢？','64.1'],
 '64.1':['吝','同样是湿了尾巴，既济比这里多写了一个动作。','63.1']
}
function rows(){
 const out=[]
 for(const h of BOOK){
  function add(type,i,t,trans=false){
   if(!t)return
   const label=Folio.label(h.num,i)+(type==='x'?' · 小象':'')
   const id=h.num+'.'+i+(trans&&type==='x'?'x':'')
   out.push({h,i,t,type,id,label,trans,at:i>0&&i<7?i:0})
  }
  add('g',0,h.gua)
  h.yao.forEach((y,j)=>add('y',j+1,y.text))
  if(h.extra)add('u',9,h.extra.text)
  add('t',8,h.tuan,true); add('d',7,h.xiang,true)
  h.yao.forEach((y,j)=>add('x',j+1,y.xiang,true))
  if(h.extra)add('x',9,h.extra.xiang,true)
 }
 return out
}
const index=rows()
function mark(t,terms,hinges=[]){
 const mask=Array(t.length).fill(0)
 function find(q,b){
  if(!q)return
  for(let i=t.indexOf(q);i>=0;i=t.indexOf(q,i+1))
   for(let j=i;j<i+q.length;j++)mask[j]|=b
 }
 terms.forEach((w,i)=>find(w,i+1))
 hinges.forEach(w=>find(w,4))
 let a=''
 for(let x=0;x<t.length;){
  const k=mask[x]
  let j=x+1;while(mask[j]===k)j++
  const raw=esc(t.slice(x,j))
  a+=k?`<mark class="ww-m${k&3}${k&4?' ww-hinge':''}">${raw}</mark>`:raw;x=j
 }
 return a
}
function bloom(k){
 return `<svg class="ww-petal" viewBox="-13 -13 26 26" aria-hidden="true">${k&1?'<path class="ww-a" d="M.2 1C-8.3 1-10-4-10-10Q1-10 .2 1ZM-1-.5-7-7-3-2Z" fill-rule="evenodd"/>':''}${k&2?'<path class="ww-b" d="M0 .2Q-2 11 10 11Q10-.8 0 .2ZM2 3 7 8 3 3Z" fill-rule="evenodd"/>':''}</svg>`
}
const opts=(options,active)=>Object.entries(options).map(([val,text])=>`<option value="${val}"${String(active)===val?' selected':''}>${text}</option>`).join('')
window.Words=(host,query='',param='',extra='')=>{
 const root=document.createElement('section')
 host.append(root);root.className='wordloom'
 let [scope,mode,ori]=String(param||'').split('-')
 let terms=words(query),active=extra,position=/^[1-6]$/.test(ori)?+ori:0
 if(!Object.hasOwn(ranges,scope)){
  if(param&&terms.length===1&&!param.includes('-'))terms=words(terms[0]+' '+read(param))
  scope='y'
 }
 if(!Object.hasOwn(modes,mode))mode='both'
 if(!terms.length)terms=['吉','凶']
 let list=[],pool=[],page=0
 const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s))
 root.innerHTML=`<div class="ww-head"><h1>辞脉</h1><form role="search" class="ww-form">
 <label>${bloom(1)}<input aria-label="第一个词" placeholder="第一个词" maxlength="40" autocomplete="off" enterkeyhint="search"></label>
 <label>${bloom(2)}<input aria-label="第二个词，可留空" placeholder="第二个词" maxlength="40" autocomplete="off" enterkeyhint="search"></label>
 <button class="ww-go" type="submit">寻辞</button></form>
 <div class="ww-presets">${examples.map(([p],i)=>`<button type="button" data-eg="${i}">${p.replace(' ',' · ')}</button>`).join('')}</div></div>
 <div class="ww-page" aria-live="polite"></div>
 <div class="ww-toolbar">
 <div class="ww-total" aria-live="polite"></div>
 <div class="ww-controls">
 <select aria-label="检索范围" class="ww-scope">${opts(ranges,scope)}</select>
 <select aria-label="爻位" class="ww-pos">${opts(['各位',...pos.slice(1).map(s=>s+'爻')],position)}</select>
 <select aria-label="两词关系" class="ww-mode">${opts(modes,mode)}</select>
 </div></div>
 <div class="ww-map"></div>
 <div class="ww-foot"></div>
 <details class="ww-catalog"><summary></summary><div class="ww-all"></div></details>
 <p class="ww-method"></p>`
 const inputs=$$('input')
 function save(){
  const hash='#words/'+encodeURIComponent(terms.join(' '))+'/'+scope+'-'+mode+'-'+position+(active?'/'+active:'')
  try{history.replaceState(history.state,'',hash)}catch{}
 }
 function sync(){
  inputs.forEach((el,i)=>{el.value=terms[i]||'';el.setCustomValidity('')})
  $('.ww-scope').value=scope;$('.ww-mode').value=mode
  $('.ww-mode').hidden=terms.length<2
  const fixed=['t','d','g'].includes(scope)
  if(fixed)position=0
  $('.ww-pos').hidden=fixed;$('.ww-pos').value=position
  $$('[data-eg]').forEach((x,i)=>x.setAttribute('aria-pressed',scope==='y'&&terms.join(' ')===examples[i][0]))
 }
 function noteFor(r){
  if(!r.at||r.trans)return null
  const n=notes[r.id],q=terms.join(' ')
  if(!n)return null
  if(['吉 凶','凶 吉','凶 无咎','无咎 凶','往 来','来 往','濡其尾','月几望'].includes(q)&&terms.every(t=>r.t.includes(t)))return n
  return null
 }
 const fmt=r=>r.h.name+' '+r.label
 function catalog(){
  const start=page*12
  $('.ww-all').innerHTML=list.slice(start,start+12).map(r=>`<button type="button" data-pick="${r.id}" aria-pressed="${active===r.id}"><span>${fmt(r)}</span><span>${mark(r.t,terms)}</span></button>`).join('')+(list.length>12?`<div class="ww-pager"><button data-turn="-1" ${page===0?'disabled':''}>前页</button><span>${page+1} / ${Math.ceil(list.length/12)}</span><button data-turn="1" ${start+12>=list.length?'disabled':''}>后页</button></div>`:'')
 }
 function picture(n,at){
  const k=at?window.ACTS?.[n]?.frames.findIndex(f=>f.s===at):-1
  if(k>=0){
   const content=window.INK.map(fn=>fn(n,k,[])).find(Boolean)
   if(content)return `<span class="f-ill ww-picture" aria-hidden="true"><svg class="minipic" viewBox="0 0 400 320">${content}</svg></span>`
  }
  return Folio.tile(n,'ww-picture')
 }
 function display(){
  const i=list.findIndex(r=>r.id===active),r=list[i]
  $$('[data-hit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hit===active)))
  if(!r){
   $('.ww-page').innerHTML=`<div class="ww-empty"><p>这次没有相合的辞。</p>${terms.length>1&&mode!=='any'?'<button data-loose>拆开两个词看</button>':''}${position?'<button data-reset>看全部爻位</button>':''}${scope!=='a'?'<button data-expand>在经传里找</button>':''}</div>`
   return
  }
  const {h,at,t,trans}=r, n=h.num
  const note=noteFor(r),suggest=list.find(x=>x.id===note?.[2])
  const other=at?h.yao[at-1]:r.i===9?h.extra:null
  const pair=other?(trans?other.text:other.xiang):r.type==='g'?h.xiang:h.gua
  const accompany=trans?(other?'经 · '+other.label:'经 · 卦辞'):(other?'传 · 小象':'传 · 大象')
  $('.ww-page').innerHTML=`<figure>${picture(n,at)}</figure>
   <div class="ww-quote">
   <div class="ww-marked"><a href="#read/${n}/${r.i}">${Folio.icon(h.bits,at)}${Folio.name(n)}<span>${trans?'传':'经'} · ${r.label}</span></a>
    <div class="ww-move"${list.length===1?' hidden':''}><button data-step="-1" aria-label="上一条">‹</button><span>${i+1} / ${list.length}</span><button data-step="1" aria-label="下一条">›</button></div></div>
   <p class="ww-main${t.length>48?' ww-length':''}">${mark(t,terms,note?note[0].split(' '):[])}</p>
   ${pair?`<p class="ww-sub"><span>${accompany}</span> ${esc(pair)}</p>`:''}
   ${note?`<p class="ww-note"><span>今问</span>${note[1]}${suggest?` <button data-pick="${suggest.id}">对看${fmt(suggest)}</button>`:''}</p>`:''}
   <div class="ww-links">${at?`<a href="#six/${n}/${at}">看这一爻</a><a href="#ask/${n}/${at}">问己</a>`:''}<a href="#read/${n}/${r.i}">读全卦</a></div>
   </div>`
  if($('.ww-catalog').open){page=Math.floor(i/12);catalog()}
 }
 function draw(){
  const cats={y:['y'],x:['x'],e:['y','u','g'],z:['x','d','t'],a:['y','u','g','x','d','t']}[scope]||[scope]
  pool=index.filter(r=>cats.includes(r.type)&&(!position||r.at===position))
  const match=t=>(t.includes(terms[0])?1:0)|(terms[1]&&t.includes(terms[1])?2:0)
  list=pool.map(r=>({...r,m:match(r.t)})).filter(r=>r.m&&(terms.length===1||mode==='any'||(r.m===3&&(mode==='both'||r.t.split(/[。！？]/u).some(p=>match(p)===3)))))
  if(!list.some(r=>r.id===active)){
   const target=examples.find(e=>e[0]===terms.join(' '))?.[1]
   active=(list.find(r=>r.id===target)||list[0])?.id||''
  }
  const total=list.length,dual=terms.length>1&&mode==='both'
  const desc=terms.length===1?'':mode==='line'?'同句':mode==='both'?(scope==='y'?'同爻':'同条'):'任一'
  $('.ww-total').innerHTML=terms.map((q,i)=>`<span>${bloom(i+1)}${esc(q)}${terms.length>1?`<i>${pool.filter(r=>r.t.includes(q)).length}</i>`:''}</span>`).join('')+`<small>${desc} <b>${total}</b> 条</small>`
  $('.ww-map').classList.toggle('ww-sparse',total<=12)
  const panel=(start,end,title)=>{
   const inScope=r=>r.h.num>=start&&r.h.num<=end
   const part=list.filter(inScope),width=end-start+1
   let slices=[]
   for(const type of cats){
    const cols=pool.filter(r=>r.type===type&&inScope(r))
    const ranks=[...new Set(cols.map(x=>x.i))].sort((a,b)=>b-a)
    for(const y of ranks){
     const hits=part.filter(r=>r.type===type&&r.i===y)
     const name=y===9?'用':type==='y'?pos[y]:type==='x'?'象'+pos[y]:{g:'卦',t:'彖',d:'大象'}[type]
     const shades=dual?cols.filter(r=>r.i===y).map(r=>({...r,m:match(r.t)})).filter(r=>r.m===1||r.m===2).map(r=>`<span class="ww-shade" aria-hidden="true" style="grid-column:${r.h.num-start+1}">${bloom(r.m)}</span>`).join(''):''
     const points=hits.map(r=>`<button class="${r.h.num>end-3?'ww-end':''}" type="button" data-hit="${r.id}" title="${esc(fmt(r)+'　'+r.t)}" aria-label="${esc(fmt(r)+'，'+r.t)}" style="grid-column:${r.h.num-start+1}">${bloom(r.m)}${total<=12&&!hits.some(h=>h!==r&&Math.abs(h.h.num-r.h.num)<4)?`<span>${r.h.name}</span>`:''}</button>`).join('')
     slices.push(`<div class="ww-row"><span>${name}</span><div${y===9?' class="ww-use"':''}>${shades}${points}</div></div>`)
    }
   }
   return `<div class="ww-panel" style="--ww-n:${width}"><div class="ww-range"><span>${title} · ${part.length} 条</span>${BOOK[start-1].name} — ${BOOK[end-1].name}</div>${slices.join('')}</div>`
  }
  $('.ww-map').innerHTML=panel(1,30,'上经')+panel(31,64,'下经')
  $('.ww-foot').innerHTML=`<span>从左至右，每列一卦。${dual?'浅叶仅见一词，点深色双叶读全文。':'点叶片读全文。'}</span><span>${pool.length} 条中有 ${total} 条，见于 ${new Set(list.map(r=>r.h.num)).size} 卦</span>`
  $('.ww-catalog').hidden=!total
  $('.ww-catalog summary').textContent='展开全部 '+total+' 条'
  $('.ww-method').innerHTML=`按本书原字连续匹配，每条至多计一次。${terms.length>1?'「同一句」以句号、问号和叹号为界。「同一条」允许跨句。':''}${scope==='y'?'六爻辞不含用九、用六。':''}字面相同，所指未必相同。 <a href="#find/${encodeURIComponent(terms[0])}">去寻字查索引</a>`
  page=0;sync();display()
 }
 function select(id,where){
  if(!list.some(r=>r.id===id))return
  active=id;display();save()
  const target=$('.ww-page')
  if(where==='catalog'||target.getBoundingClientRect().top<0)target.scrollIntoView({block:'start'})
  window.springs?.motif?.((list.find(r=>r.id===id).h.num-1)%12)
 }
 $('.ww-form').onsubmit=e=>{
  e.preventDefault()
  const next=words(inputs.map(i=>i.value).join(' '))
  if(!next.length){inputs[0].focus();inputs[0].setCustomValidity('请写下至少一个词');inputs[0].reportValidity();return}
  active='';terms=next;draw();save()
 }
 inputs.forEach(el=>el.oninput=()=>inputs[0].setCustomValidity(''))
 $('.ww-scope').onchange=e=>{scope=e.target.value;draw();save()}
 $('.ww-mode').onchange=e=>{mode=e.target.value;draw();save()}
 $('.ww-pos').onchange=e=>{position=+e.target.value;draw();save()}
 $('.ww-catalog').ontoggle=e=>{if(e.target.open)catalog()}
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return
  const d=b.dataset
  if(d.hit||d.pick)select(d.hit||d.pick,b.closest('.ww-all')?'catalog':'map')
  else if(d.step&&list.length){
   const i=list.findIndex(r=>r.id===active)
   select(list[(i+Number(d.step)+list.length)%list.length].id,'steps')
   $('[data-step="'+d.step+'"]')?.focus({preventScroll:true})
  }else if(d.eg!=null){
   const [q,id,m]=examples[+d.eg];terms=words(q);scope='y';mode=m;position=0;active=id
   inputs[0].setCustomValidity('');draw();save()
  }else if(d.turn){
   page+=+d.turn;catalog();$('.ww-catalog').scrollIntoView({block:'start'})
  }else if(d.loose!=null||d.reset!=null||d.expand!=null){
   if(d.loose!=null)mode='any';if(d.reset!=null||d.expand!=null)position=0;if(d.expand!=null)scope='a'
   draw();save()
  }
 }
 draw()
}
})()


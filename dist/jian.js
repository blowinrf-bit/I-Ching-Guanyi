/* 笺注。与原文共用卦号及爻位，合上后留在原句。 */
(function(){
'use strict'
const data=window.GYInquiry,F=Folio
let plain=F.get('baihua',true)!==false
function set(value){
 if(plain===value)return
 plain=value;F.save('baihua',plain)
 document.dispatchEvent(new Event('gy-reading'))
}
const translation=(n,s)=>s===7?GYLens[n][1]:s===8?GYWings[n][0]:GYGloss[n].t[s===9?7:s]
const line=(n,s)=>s===9?BOOK[n-1].extra:BOOK[n-1].yao[s-1]
const original=(n,s)=>s===0?BOOK[n-1].gua:s===7?BOOK[n-1].xiang:s===8?BOOK[n-1].tuan:line(n,s).text
const dragon=(n,s)=>n===1&&s>0&&s<7?data.dragons[s]:null
const addr=(n,s)=>`#read/${n}/${s}`
const home=n=>data.names[n-1]
const label=(n,s)=>F.label(n,s)
const isLine=s=>s>0&&s<7||s===9
const xlate=(n,s)=>GYWings[n][s===9?7:s]
const entry=n=>[0,1,2,3,4,5,6,7,8].find(s=>label(n,s)===data.lines[n-1][0])
const specific={
 '31.2':['读到「凶」，这句话说完了吗？','把手指压在「居吉」上读一遍，再把手移开。前半说小腿已经动了，后半却还允许人稳住。身体先有反应，要不要跟着走，原来还来得及想。'],
 '60.1':data.qs[60],
 '42.6':['来的是谁？','六二有人送来贵重的龟，到了上九却有人动手打他。两处《小象》却一字不差，都说「自外来也」。再看一遍爻辞，送礼的和出手的，原来都只写了一个「或」。在这里，「或」可以读作「有人」。'],
 '11.1':['泰和否，为什么拔起同一把茅草？','两卦开头都写根连着根。泰说「征吉」，否说「贞吉，亨」。一起走出去，和一同守住，借的竟是同一幅画。'],
 '12.1':['同是拔茅，怎么少了一个「征」？','泰初九说「征吉」，否初六写「贞吉，亨」。地下的根系还连在一起。到了闭塞的时候，能互相守住，也是一种相连。'],
 '2.1':['脚下只有一层霜，怎么写到了冰？','把「履」和「至」分开读。霜是脚下已经踩到的，冰还在后头。《小象》用「渐」把这两幅画连在了一起。'],
 '63.1':['明明渡过了，为什么尾巴还是湿的？','把这一爻的「濡其尾，无咎」与未济初六的「濡其尾，吝」并排读。同样湿了尾巴，前面多出来的「曳其轮」，让人看见了一个主动放慢的动作。']
}
function inquiry(n,s){
 const d=dragon(n,s)
 if(d)return d.slice(1,3)
 return specific[n+'.'+s]||(s===0||entry(n)===s?data.qs[n]:null)
}
function link(n,s,title='笺注'){
 return `<button type="button" class="jn-link" data-jian="${n}.${s}" aria-haspopup="dialog" aria-label="${home(n)}${label(n,s)} · ${title}">${title}</button>`
}
function brief(text,cut){
 const end=cut&&text.length>52?text.indexOf('。')+1:0
 if(!end||end>text.length-12)return text
 return text.slice(0,end)+'<span class="jn-rest" hidden>'+text.slice(end)+'</span><button class="jn-entire" type="button" aria-expanded="false">展开全译</button>'
}
function inline(n,s,compact=false){
 const ask=!compact&&(s===0||dragon(n,s)||specific[n+'.'+s]&&!(n===60&&s===1))&&inquiry(n,s)
 return `<div class="jn-lite"><span>今译</span>${brief(translation(n,s),s===8||s===7)}${ask?`<div class="jn-prompt">${link(n,s,ask[0])}</div>`:link(n,s)}</div>`
}
function small(n,s){
 return `<div class="jn-lite jn-small"><span>象译</span>${xlate(n,s)}</div>`
}
// The bars record the figure. The arrows describe just one reading of the qi.
function flow(n){
 const meet=n===11
 const arrows=(sky)=>{
   const above=sky?!meet:meet,y=above?38:112,start=y+(sky?21:-21),end=y+(sky?-21:21),dy=sky?6:-6
   return `<g stroke="${sky?'#426997':'#ab5c36'}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${[0,1,2].map(j=>`<path stroke-width="3" d="M28 ${y-12+j*12}h${sky?62:26}${sky?'':'m10 0h26'}"/>`).join('')}
    <path stroke-width="1.9" d="M110 ${start}V${end}m-5 ${dy}l5 ${-dy} 5 ${dy}"/>
    <text x="9" y="${y+5}" fill="currentColor" stroke="none" text-anchor="middle" font-size="15">${sky?'天':'地'}</text></g>`
 }
 return `<svg viewBox="0 0 123 150" aria-hidden="true">${arrows(true)}${arrows(false)}</svg>
 <span><strong>${home(n)}</strong><small>${meet?'小往大来':'大往小来'}</small><span>${meet?'地气下降，天气上升，在中间相遇。':'天气向上，地气向下，彼此越走越远。'}</span><em>互换天地，看${meet?'否':'泰'} ↕</em></span>`
}
function exchange(n){
 if(n!==11&&n!==12)return ''
 return `<div class="jn-ex"><button type="button" data-jian-sky="${n}">${flow(n)}</button><div aria-live="polite"><small>象意示意</small><a href="${addr(n,8)}">《彖传》${data.lines[n-1][1]}</a></div><details class="jn-scale"><summary>「小」「大」指什么？</summary><p>照《彖传》讲的内外阴阳来读，「小」指阴，画成断线，「大」指阳，画成整线。上卦在外，去到上面叫「往」。下卦在内，回到下面叫「来」。再换一次天地，看看哪三条线到了下面。</p></details></div>`
}
function terms(n,s,raw){
 const found=[],seen=new Set(),d=dragon(n,s),t=data.lines[n-1]
 const add=(word,gloss)=>{if(!seen.has(word)){found.push([word,gloss]);seen.add(word)}}
 if(d)add(...data.dh[s].slice(3))
 else if(s===entry(n))add(t[3],t[4])
 const dict={...GYCommonWords,...GYGloss[n].d}
 const keys=Object.keys(dict).filter(k=>k&&raw.includes(k)).sort((a,b)=>b.length-a.length)
 for(let i=0;i<raw.length;i++){
   const key=keys.find(k=>raw.startsWith(k,i))
   if(key){
     if(!found.some(([word])=>word.includes(key)||key.includes(word)))add(key,dict[key])
     i+=key.length-1
   }
 }
 if(!found.length)return ''
 return `<details class="jn-terms"><summary>解字　<span>${found.slice(0,3).map(t=>t[0]).join(' · ')}${found.length>3?' …':''}</span></summary>
   <dl>${found.map(([key,meaning])=>`<dt><a href="#find/${encodeURIComponent(key)}" title="寻字">${key}</a></dt><dd>${meaning}</dd>`).join('')}</dl></details>`
}
function echo(n,s){
 if(n===42&&(s===0||s===2||s===6)){
   return [2,6].map(i=>`<div class="jn-echo"><a href="${addr(42,i)}"><small>益 · ${label(42,i)}《小象》 ↗</small>${line(42,i).xiang.replace('自外来也','<mark>自外来也</mark>')}</a><p><small>今译</small>${xlate(42,i)}</p></div>`).join('')
 }
 const to={'1.1':[1,5],'1.2':[1,5],'1.5':[1,2],'1.6':[1,5],'60.1':[60,2],'60.2':[60,1],'11.1':[12,1],'12.1':[11,1],'63.1':[64,1],'64.1':[63,1]}[n+'.'+s]
 if(!to)return ''
 const [m,t]=to
 let phrase=original(m,t)
 if(n===1&&(s===2||s===5))phrase=phrase.replace('利见大人','<mark>利见大人</mark>')
 return `<div class="jn-echo"><a href="${addr(m,t)}"><small>对看　${home(m)} · ${label(m,t)} ↗</small>${phrase}</a></div>`
}
function witness(n,s){
 const notes=data.notes[`${n}.${s}`]
 if(!notes)return ''
 const head=n===64?'两家怎样读「汔」？':notes.map(a=>a[0].split(' · ')[0].split('·')[0]).join('、')+'怎么说？'
 return `<details class="jn-notes"${n===64?' open':''}><summary>${head}</summary>${notes.map(([name,quote,gloss,path])=>`<section><a href="https://zh.wikisource.org/zh-hant/${path}" target="_blank" rel="noopener noreferrer">${name} ↗</a><blockquote>${quote}</blockquote><p><small>今读</small>${gloss}</p></section>`).join('')}</details>`
}
function content(n,s,focusX=false){
 const d=dragon(n,s),a=inquiry(n,s),v=data.lines[n-1],ix=entry(n),orig=original(n,s)
 const xi=!!focusX&&isLine(s),face=xi?line(n,s).xiang:orig
 const read=s===0?GYLens[n][0]:s>0&&s<7?SEQUENCE[n][s-1][1]:''
 const hint=s===0&&ix!==0&&n!==11&&n!==12?`<div class="jn-echo"><a href="${addr(n,ix)}"><small>${v[0]} · 摘句 ↗</small>${v[1]}</a><p><small>今译</small>${v[2]}</p><p><small>${v[3]}</small>${v[4]}</p></div>`:''
 const cross=isLine(s)&&!(n===42&&(s===2||s===6)&&!xi)?`<div class="jn-echo"><small>${xi?'经 · '+label(n,s):'传 · 小象'}</small>${xi?orig:line(n,s).xiang}<p><small>今译</small>${xi?translation(n,s):xlate(n,s)}</p></div>`:''
 const head=face.length<=52
 const quoted=`<blockquote class="jn-original">${face}</blockquote>`
 const more=d?.[3]||(a&&read&&s!==0?read:'')
 const main=a?`<h3>${a[0]}</h3><p><small>今读</small>${a[1]}</p>`:read?`<p><small>今读</small>${read}</p>`:''
 const end=s===0?`<a href="#pairs/${Math.ceil(n/2)}">与${home(n%2?n+1:n-1)}对读</a>`:d?`<a href="#time/${s}">看乾龙</a>`:isLine(s)&&s<7?`<a href="#six/${n}/${s}">看六爻</a>`:''
 return `<header><div><h2 id="jn-title">${home(n)}　<span>${label(n,s)}${xi?' · 小象':''}</span></h2><button type="button" autofocus data-jian-close aria-label="合上笺注">合上 <span aria-hidden="true">×</span></button></div>${head?quoted:''}</header>
 <div class="jn-prose">${head?'':quoted}<p class="jn-translation"><small>今译</small>${xi?xlate(n,s):translation(n,s)}</p>
 ${main}${s===0||s===8?exchange(n):''}
 ${echo(n,s)}
 ${terms(n,s,orig+(isLine(s)?line(n,s).xiang:''))}
 ${witness(n,s)}
 ${more?`<details><summary>${d?'再想一步':'再读这一爻'}</summary><p><small>今读</small>${more}</p></details>`:''}
 ${hint}${cross}
 ${!a&&ix!==s?`<div class="jn-again"><small>一卦一问</small>${link(n,0,data.qs[n][0])}</div>`:''}
 <nav><a href="${addr(n,s)}">回卦书读原文</a>${end}</nav></div>`
}
let dialog
function close(){if(dialog?.open)dialog.close()}
function open(n,s,trigger){
 n=Number(n);s=Number(s)
 if(!BOOK[n-1]||!Number.isInteger(s)||s<0||s>9||!label(n,s))return
 if(!dialog){
   dialog=document.createElement('dialog')
   dialog.className='jn-sheet'
   dialog.setAttribute('aria-labelledby','jn-title')
   document.body.appendChild(dialog)
   dialog.addEventListener('click',ev=>{
     if(ev.target.closest('[data-jian-close],a[href^="#"]'))close()
     if(ev.target!==dialog)return
     const b=dialog.getBoundingClientRect()
     if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)close()
   })
 }
 dialog.innerHTML=content(n,s,trigger?.hasAttribute('data-xiang'))
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('button').focus({preventScroll:true})
 if(window.Reading)Reading.paper(dialog,n,s,!!trigger?.hasAttribute('data-xiang')&&isLine(s),trigger)
}
document.addEventListener('click',ev=>{
 const full=ev.target.closest('.jn-entire')
 if(full){
   const rest=full.previousElementSibling
   rest.hidden=!rest.hidden
   full.setAttribute('aria-expanded',String(!rest.hidden))
   full.textContent=rest.hidden?'展开全译':'收起全译'
   return
 }
 const b=ev.target.closest('[data-jian],[data-jian-sky]')
 if(!b)return
 if(b.hasAttribute('data-jian-sky')){
   const newN=23-Number(b.dataset.jianSky)
   b.dataset.jianSky=newN;b.innerHTML=flow(newN)
   const t=b.nextElementSibling.querySelector('a')
   t.href=addr(newN,8);t.textContent='《彖传》'+data.lines[newN-1][1]
   return
 }
 const [n,s]=b.dataset.jian.split('.')
 open(n,s,b)
})
window.addEventListener('hashchange',close)
window.addEventListener('keydown',e=>{if(dialog?.open)e.stopPropagation()},true)
window.Jian={enabled:()=>plain,set,toggle:()=>set(!plain),data,translation,link,inline,small,exchange,open}
})()


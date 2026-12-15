(() => {
const names=['井','门','虎','茅','月','鸿','归']
const plates=[['springtown',0,'燕子背着整座城，井边有人向它挥手。'],['tiger',0,'月洞门里，远处一叶白帆。'],['tiger',1,'旅人踮脚走在虎尾上。'],['roots',0,'一簇茅草，根里牵着村落。'],['wing',0,'小舟望月。一匹白马从月亮上跑了出去。'],['wing',1,'一根羽毛，几只渐飞渐远的鸿雁。'],['roots',1,'一碗水，托起开篇那座城。'],['springtown',1,'俯身向井，水里藏着一座倒过来的城。']]
const bits=(n,s)=>`<svg class="gua" viewBox="0 0 34 33" aria-hidden="true">${BOOK[n-1].bits.split('').map((b,i)=>`<path stroke-width="3.4" stroke="currentColor" opacity="${s&&s!==i+1?.48:1}" d="M1 ${30-i*5.45} ${b==='1'?'h32':'h13m6 0h13'}"/>`).join('')}</svg>`
const cite=(n,s)=>`<a class="cite" title="读${BOOK[n-1].name}卦原文" href="#read/${n}/${s}">${bits(n,s)}<span>${BOOK[n-1].name} <i>·</i> ${s?BOOK[n-1].yao[s-1].label:'卦辞'}</span></a>`
const heading=s=>s.replace(/([，。？])/g,'<b>$1</b>').replace('|','<br>')
const pages=[
 ['城搬走了，|井呢？','改邑不改井。','去井边',48,0],
 ['再等一等，|好吗？','不出户庭，无咎。','留在门内',60,1],
 ['虎尾，|踩了三次。','履虎尾，不咥人，亨。','踩第二次',10,0],
 ['你只拔了|一根草。','拔茅茹以其汇，征吉。','往上拔',11,1],
 ['月亮，|还差一点。','月几望。','看看谁在望月',9,6],
 ['一只雁，|飞过六爻。','鸿渐于干。','跟它飞',53,1],
 ['一碗水里，|一座城。','井收勿幕，有孚元吉。','把碗递出去',48,6]
]
const designs=[
'M16 16Q25 12 34 16L32 33Q25 37 18 33ZM16 16Q25 20 34 16M25 5V14M21 23L22 31M29 23L28 31',
'M9 36L10 11L34 8L33 36M13 35L25 31L25 10M20 23v2M5 37L41 36',
'M12 9Q6 13 10 21L12 26L19 24L18 17Q19 7 12 9ZM12 30L14 35L19 34L19 28ZM32 16Q39 16 37 25L35 32L28 30L28 24Q26 17 32 16ZM28 34L27 39L33 40L34 36',
'M23 35Q22 20 9 13Q12 25 23 31M23 35Q25 15 39 10Q33 24 24 27M23 29L19 6M23 34L17 41M23 34L31 40M23 34L25 41',
'M35 30A15 15 0 1 1 20 9A15 15 0 0 0 35 30ZM33 8V18M28 13H38',
'M9 39Q13 32 33 13M14 32Q8 18 38 7Q34 28 26 30L27 26Q23 32 14 32Z',
'M8 21Q21 16 38 21Q25 27 8 21ZM8 21Q13 40 31 34L38 21M14 14L27 9']
const ink=(i)=>`<svg class="ink" viewBox="0 0 46 46" aria-hidden="true"><path fill="currentColor" d="M3 17Q5 6 17 3Q28-1 37 7Q46 15 44 27Q43 39 29 44Q14 47 3 35Q-1 26 3 17Z"/><path stroke="#fffcf2" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" d="${designs[i]}"/></svg>`
window.picture=(el,n,p)=>{
 p=Math.min(p,[3,2,3,2,3,6,1][n-1])
 let [title,quote,t,k,s]=pages[n-1]
 let note='',next='#story/'+n+'/1',options=[],links=''
 if(p)({title,quote,t,k,s,note,next,options,links}=poem(n,p))
 const isHeadingQuote=!!p&&!(n===3&&p===3)
 const credit=quote.startsWith('《象》')?'传 · 小象':quote.startsWith('<a')||isHeadingQuote?'':'经'
 const muddy=n===1&&p===1, pull=n===4&&!p
 const art=n===1&&p||n===7&&p?7:n-1
 const [asset,right,alt]=plates[art]
 const tip=muddy?'用手指或鼠标抹去井泥':pull?'抓住草，往上拖':n===6&&p?'点一只雁，读它落脚的那一爻':n===3&&p?'沿虎尾，重走三步':n===5&&p?'点月亮，把三晚叠在一起':''
 let controls=options.length?`<div class="picks">${options.map((a,j)=>`<a href="#story/${n}/${j+1}" ${p===j+1?'aria-current="step"':''}>${a}</a>`).join('')}</div>`:links
 const artAction=n===7&&p?'#story/1':next
 const stamp=n===7&&p?'<a class="return" href="#story/1">从头再走</a>':p?`<a class="return" href="#story/${n}">回画首</a>`:''
 el.className='plate '+(p?'inside':'cover')+' item'+n+' f'+p
 el.innerHTML=`<article class="scene">
   <section class="lines" aria-live="polite">
   <div class="meta">${cite(k,s)}<small class="story-credit">${isHeadingQuote?'经':'题画'}</small>${stamp}</div>
   <h1>${heading(title)}</h1>
   ${quote?`<p class="saying">${credit?'<small class="story-credit">'+credit+'</small>':''}${quote}</p>`:''}
   ${note?`<p class="aside"><small class="story-credit">今读</small>${note}</p>`:''}
   ${controls}
   <a class="do" href="${next}">${ink(n-1)}<span>${t}</span></a>
   </section>
   <div class="print">
   <a class="plateArt ${pull?'pull':''}" href="${artAction}" aria-label="${alt} ${n===7&&p?'从头再走':t}" draggable="false">
    <img draggable="false" alt="${alt}" src="${Volume.asset(asset+'.webp')}" class="${right?'right':''}" fetchpriority="high">
    
    ${(n===1&&p>1||n===7&&p)?'<div class="rings"><i></i><i></i><i></i></div>':''}
    ${muddy?'<canvas aria-hidden="true"></canvas>':''}
   </a>
   ${tip?`<p class="tip">${tip}</p>`:''}
   </div>
 </article>
 <footer class="trail"><div class="mark"><i>0${n}</i><span></span>${n===7?'尾声':'六物'}</div>
 <nav aria-label="画卷目录">${names.map((a,j)=>`<a href="#story/${j+1}" title="${pages[j][0].replace('|','')}" ${n===j+1?'aria-current="page"':''}>${a}</a>`).join('')}</nav>
 <a href="#note">卷末小记</a></footer>`
 if(n===1){springs.step([0,1,2,4][p]);if(p===3)springs.pour();else if(p===2)springs.drop()}
 else if(p)springs.motif(n===6?p+5:n-2)
 const pic=el.querySelector('.plateArt')
 if(n===6&&p||n===3&&p){
   const coords=n===6?[[34,45.5],[51,36.7],[61.5,30],[70,23],[80.7,18.2],[89.3,10.5]]:[[85,84],[30,89],[49,63]]
   const print=el.querySelector('.print')
   coords.forEach(([x,y],j)=>{
     const a=document.createElement('a')
     a.className='pivot'
     a.href='#story/'+n+'/'+(n===6?j+1:j)
     const key=n===6?j+1:[0,3,4][j]
     a.title=(key?BOOK[k-1].yao[key-1].label:'卦辞')+(n===6?' · '+BOOK[k-1].yao[key-1].text.slice(0,4):'')
     a.setAttribute('aria-label',a.title)
     if((n===6?j+1:j)===p)a.setAttribute('aria-current','step')
     a.innerHTML='<span>'+('一二三四五六'[j])+'</span>'
     a.style.left=x+'%';a.style.top=y+'%'
     print.append(a)
   })
 }
 if(n===5&&p){
   const print=el.querySelector('.print')
   const moon=document.createElement('button')
   moon.setAttribute('aria-label','叠看三处月几望')
   moon.type='button';moon.className='moon'
   print.append(moon)
   moon.onclick=()=>{
     const d=document.createElement('dialog')
     d.className='moonday'
     d.innerHTML='<button type="button" class="close">合上</button><h2>同一轮月亮</h2><p>从上九、六五，读到六四。<br>每换一卦，「月几望」便往下走一爻。</p>'+[9,54,61].map((v,i)=>{
       let a=BOOK[v-1].yao[5-i]
       return '<a href="#read/'+v+'/'+(6-i)+'">'+bits(v,6-i)+'<small>'+BOOK[v-1].name+' · '+a.label+'</small><span><em>月几望</em>'+a.text.split('月几望')[1]+'</span></a>'
     }).join('')+'<a class="read-all" href="#find/月几望">读三处完整的爻辞</a>'
     el.append(d);d.showModal();d.querySelector('button').onclick=()=>d.close()
     d.onclose=()=>d.remove()
     d.onclick=e=>{const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}
   }
 }
 if(muddy&&window.silt){
   pic.addEventListener('click',e=>{if(e.detail!==0)e.preventDefault()})
   return silt(pic.querySelector('canvas'),()=>{location.hash=next})
 }
 if(pull){
   let y,progress
   pic.onpointerdown=e=>{y=e.clientY;progress=0;pic.setPointerCapture(e.pointerId)}
   pic.onpointermove=e=>{if(y!=null){
     progress=Math.min(1,Math.max(0,(y-e.clientY)/pic.clientHeight*3.8))
     pic.style.setProperty('--rise',progress)
   }}
   pic.onpointercancel=()=>{y=null;pic.style.removeProperty('--rise')}
   pic.onpointerup=()=>{if(y!=null&&progress>.14)location.hash=next;y=null}
 }
}
})()

/* 诸家校记、经传原文与今人所读，分开存放。 */
(()=>{
const src='https://zh.wikisource.org/zh-hans/', ext=(url,label)=>`<a rel="noreferrer noopener" target="_blank" href="${url}">${label}</a>`
const h=n=>BOOK[n-1],F=Folio
function cite(x){
 const {n,s,field,from,to,chosen,note,ruan,benyi}=x
 const extra=n===60&&s===2?ext(src+'周易集註_(四庫全書本)/卷12','集注')+ext(src+'周易象辭_(四庫全書本)/卷17','象辞'):''
 return `<div class="mg-witness"><div><span>原录</span>${from}</div><div><span>正义</span>${to}</div><div><span>观易</span>${chosen}</div>
 <div class="mg-why">${note}</div><nav>${ext(h(n).url,'《周易》')}${ext(GYProof.urls[n-1],'《正义》')}${ruan?ext(src+'周易注疏_(阮元校刻本)/卷'+ruan,'阮刻本'):''}${benyi?ext(src+'周易本義_(四庫全書本)/卷'+benyi,'本义'):''}${extra}</nav></div>`
}
const sx=x=>x.field.endsWith('xiang')&&x.s!==7?'小象':x.s===8?'彖传':x.s===7?'大象':x.s===0?'卦辞':'爻辞'
const which=x=>x.s>=1&&x.s<=6?F.label(x.n,x.s)+' · '+sx(x):sx(x)
const proofTitle=x=>'《'+h(x.n).name+'》'+which(x)
const short=t=>t.length>14?t.slice(0,12)+'…':t
window.proofPage=function(root,q){
 document.title='校读记 · 观易'
 root.className='proof-page'
 root.innerHTML=`<header><div><small>卷末　/　经传核读</small><h1>校读记</h1></div><a href="#book">回六十四卦</a></header>
 <p>《节》九二爻辞的「凶」，在《小象》里也该有吗？翻开第六十卦的校记，可以同时看见两种传本。</p>
 <details class="mg-method"><summary>核读范围与取舍</summary>
 <p>本书以维基文库《周易》各卦简体显示本为底，另与该站《周易正义》单篇电子录文逐段比对，参看阮元校刻《周易注疏》及朱熹《周易本义》等。未逐叶核验影印原书。电子录入、简繁转换、古今字和传本的差别，都可能造成异文。</p>
 <p>卦辞、彖传、大象各六十四段，加上三百八十六条爻辞及其小象，共九百六十四段。除标点、空格等差别，第六版与对照本有五十段文字不同。本次调整其中二十二段，另列两处断句。下列「原录」指本书校读前的字句，「正义」指对照录文，「观易」指本次选择。摘引中间以省略号略去的文字可在各卦核查。</p>
 <p>「解字」「今译」「今读」均是今人取一种读法写成。争议处可以对看不同注本。原文与校记已随书保存，跳转外部原典需联网。</p></details>
 <div class="mg-filters">${['全部','调整文字','保留原读','断句','小象'].map((s,i)=>`<button data-filter="${i}">${s}</button>`).join('')}<output></output></div><section class="mg-register"></section>`
 function choose(m){
   root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter===m))
   let rows=GYProof.notes.filter(t=>[true,!t.punc&&t.from!==t.chosen,!t.punc&&t.from===t.chosen,t.punc,sx(t)==='小象'][m])
   root.querySelector('output').textContent=rows.length+' 处'
   root.querySelector('.mg-register').innerHTML=rows.map(t=>`<details ${String(t.n)===q?'open':''} data-item="${t.n}"><summary><b>${proofTitle(t)}</b><span>${short(t.chosen)}</span><i>${t.punc?'句读':t.from===t.chosen?'保留':'校改'}</i></summary>${cite(t)}<a href="#read/${t.n}/${t.s}/proof">回到这句</a></details>`).join('')
 }
 root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>choose(+b.dataset.filter))
 choose(0);if(Number(q)>0)requestAnimationFrame(()=>root.querySelector('[open][data-item]')?.scrollIntoView({block:'start'}))
}
const common={'君子':'有德行、有修养的人','大人':'有德行、足以主事的人','无咎':'没有过失，或无可归咎','何咎':'有什么过失呢','无攸利':'没有什么适宜做的事','利有攸往':'往有所行，有所前往为宜','利涉大川':'宜渡大河，常比喻履险办大事','元吉':'大吉','吉':'吉祥，结果可取','凶':'不利，有祸患','吝':'有憾，处境窘迫','有悔':'有后悔的事','有孚':'有诚信，取信于人','悔亡':'悔恨消除','利贞':'宜守正','无不利':'没有什么不利','无尤':'没有可责怪之处','厉':'有危险','利见大人':'宜去见有德有位的人','贞吉':'守正则吉','亨':'通达','得中':'居二或五，处一卦的中位','中正':'居中而又得正','小人':'此处与君子相对，随文理解','得位':'阳在奇数位或阴在偶数位','位不当':'爻的阴阳与位置不合','象曰':'《象传》这样解释'}
window.GYCommonWords=common
const blockLink=(n,k)=>'#read/'+n+'/'+k
const head=(label,content,kind='')=>`<div class="mg-line ${kind}"><small>${label}</small>${content}</div>`
function layer(n,s){
 let k=s===9?7:s,l=GYLens[n],w=GYWings[n],g=GYGloss[n]
 let tr=s===7?l[1]:s===8?w[0]:g.t[k]
 let text=s===0?l[0]:s<7?SEQUENCE[n][s-1][1]:''
 return head(s===7||s===8?'传译':'今译',tr)+(k>0&&s!==7&&s!==8?head('象译',w[k],'mg-small'): '')+(text?head('今读',text,'mg-mind'):'')
}
window.marginNotes=function(root,n,idx,start){
 root=root.querySelector('.leaves');const gl=GYGloss[n],H=h(n),copy=root.querySelector('.lv-copy')
 const dict=Object.assign({},common,gl.d),keys=Object.keys(dict).sort((a,b)=>b.length-a.length)
 let mode=['source','word','sense','plain'].includes(start)?start:start==='proof'?'source':Jian.enabled()?'plain':'source'
 const controls=document.createElement('nav')
 controls.className='mg-tabs';controls.setAttribute('aria-label','阅读深度')
 controls.innerHTML=`<span>${H.name}</span><div>${['原典','白话','解字','会意'].map((l,i)=>`<button type="button" data-depth="${['source','plain','word','sense'][i]}">${l}</button>`).join('')}</div><a href="#proof/${n}">校读记</a>`
 root.querySelector('.lv-choice').after(controls)
 const hint=document.createElement('div');hint.className='mg-hint'
 controls.after(hint)
 // Retain the original node (and its echo handlers) when reading on a different layer.
 function clickable(p,part,small){
   const raw=p.textContent.replace(/^传 · 小象/,'')
   let r='',i=0,num=0
   while(i<raw.length){
      let key=keys.find(k=>k&&raw.startsWith(k,i))
      if(key){
        r+=`<button class="mg-key" type="button" aria-expanded="false">${key}</button>`;i+=key.length;num++
      }else{r+=raw[i];i++}
   }
   const extra=document.createElement('p')
   extra.className='mg-wording'+(small?' lv-note':'');p.classList.add('mg-original')
   extra.innerHTML=(small?'<span>传 · 小象</span>':'')+r
   p.after(extra)
   const out=document.createElement('div');out.className='mg-meaning';out.setAttribute('role','status');out.hidden=true
   extra.after(out)
   extra.onclick=e=>{
    const b=e.target.closest('.mg-key')
    if(!b)return
    const on=b.getAttribute('aria-expanded')!=='true'
    extra.querySelectorAll('button').forEach(x=>x.setAttribute('aria-expanded',x===b&&on))
    out.hidden=!on
    if(on){
      let term=b.textContent
      out.innerHTML=`<b>${term}</b>${dict[term]} <a href="#find/${encodeURIComponent(term)}">寻此字</a>`
      if(out.getBoundingClientRect().bottom>innerHeight-12)out.scrollIntoView({block:'nearest',behavior:'instant'})
    }
   }
   if(!num&&!small)extra.insertAdjacentHTML('afterend',`<div class="mg-plain">${layer(n,part)}</div>`)
 }
 const blocks=Array.from(copy.querySelectorAll('.lv-block'))
 for(let section of blocks){
   const s=+section.dataset.part,col=section.querySelector('div')
   const main=col.querySelector('p'),side=col.querySelector('p.lv-note')
   clickable(main,s,false);if(side)clickable(side,s,true)
   main.insertAdjacentHTML('afterend',Jian.inline(n,s))
   if(side)side.insertAdjacentHTML('afterend',Jian.small(n,s))
   let ms=GYProof.notes.filter(q=>q.n===n&&q.s===s)
   col.insertAdjacentHTML('beforeend',`<div class="mg-sense">${layer(n,s)}</div>`)
   for(const x of ms)col.insertAdjacentHTML('beforeend',`<details class="mg-note ${sx(x)==='小象'?'mg-small':''}" ${start==='proof'&&s===idx?'open':''}><summary>校记 · ${sx(x)}　${short(x.chosen)}</summary>${cite(x)}</details>`)
   if(s===0)col.insertAdjacentHTML('beforeend',`<div class="mg-sense mg-q">${gl.q}<a href="#ask/${n}/0">问己</a></div>`)
   const links=[]
   GYFolds.forEach(([w,a,i,b,j,title],p)=>{
     if(a===n&&i===s||b===n&&j===s)links.push(`<a href="#fold/${p+1}${b===n&&j===s?'/b':''}">叠读「${w}」</a>`)
   })
   if(n===1&&s>0&&s<=6)links.push(`<a href="#time/${s}">时 · ${H.yao[s-1].label}</a>`)
   if(links.length)col.insertAdjacentHTML('beforeend',`<div class="mg-links">${links.join('')}</div>`)
 }
 const foot=copy.querySelector('.lv-foot')
 foot.insertAdjacentHTML('beforeend',ext(GYProof.urls[n-1],'核对《周易正义》')+'<a href="#proof/'+n+'">校读记</a>')
 function paint(k,move){
   const visible=blocks.filter(v=>v.getBoundingClientRect().bottom>85&&v.getBoundingClientRect().top<innerHeight&&v.getBoundingClientRect().height>0)
   const current=visible.find(v=>v.classList.contains('lv-selected'))||visible[0]
   let offset=current?.getBoundingClientRect().top
   root.dataset.depth=k;mode=k
   controls.querySelectorAll('button[data-depth]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.depth===k))
   hint.textContent=k==='sense'?'今译、传译与今读均为今人所作，疑难处取一说。':k==='word'?'轻点下划线处，随句看字义。':''
   if(move){
      if(k==='source'||k==='plain')Jian.set(k==='plain')
      const part=current?.dataset.part||0
      history.replaceState(null,'',blockLink(n,part)+'/'+k)
      if(current&&(offset<100||current.classList.contains('lv-selected')))scrollBy(0,current.getBoundingClientRect().top-offset)
   }
 }
 controls.onclick=e=>{let k=e.target.closest('button')?.dataset.depth;if(k)paint(k,true)}
 paint(mode,false)
 root.addEventListener('click',e=>{
   const b=e.target.closest('button[data-locate]')
   if(b)history.replaceState(null,'',blockLink(n,b.dataset.locate)+'/'+mode)
 })
}
window.tiePages=(root,r,n,s)=>{
 if(r==='pairs'){
   const set=GYFolds.flatMap(([w,a,i,b,j,t],k)=>Math.ceil(a/2)===n||Math.ceil(b/2)===n?[`<a href="#fold/${k+1}">${w}</a>`]:[])
   root.querySelector('.lv-essay')?.insertAdjacentHTML('beforeend',`<nav class="mg-sisters"><a href="#fold/1">去叠读</a>${set.join('')}</nav>`)
 }
 if(r==='book')root.querySelector('.lv-look>div')?.insertAdjacentHTML('beforeend','<a href="#proof">校读记</a>')
}
})()

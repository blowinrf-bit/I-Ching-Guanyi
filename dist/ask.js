/* 个人手札仅在本人按下留存时写入浏览器，绝不写入链接或下载记录。 */
;(()=>{
/* 每卦一封信。列序为起读爻位、原辞关键词、两句今问。
   关键词必须能在本页所引的爻辞内找到。 */
const letters = [null,
[4,'或跃','如果只试着跃起一次，我还回得去那潭水吗？','我把哪件可以试一试的事，说成了非成不可？'],
[1,'履霜','脚下这层薄霜，我能指给别人看吗？','哪一件小事再发生一次，我就该换双鞋了？'],
[5,'屯其膏','手里明明还有余，哪一处却迟迟分不到？','只答应一个人时做得到的事，许给所有人还算数吗？'],
[1,'说桎梏','为了教会他，我暂时替他做了哪个决定？','到了哪一天，我会把这个决定交还给他？'],
[3,'需于泥','我在这里等了这么久，脚下的沙何时成了泥？','退到岸上等，会错过什么，又能保住什么？'],
[6,'三褫','如果今日赢来的名分，午前就被收回呢？','这场争执里，我真正要拿回的东西还能留下吗？'],
[4,'左次','队里最慢的那个人，离我有多远了？','若先停下整队，谁的处境会立刻不同？'],
[5,'失前禽','我有没有给同行的人，留一条不必解释的退路？','门开着时，谁还肯留下来？'],
[3,'舆说辐','车已经不走了，我们从哪句话开始互相埋怨？','一起下车看一眼，会发现哪件小东西先松了？'],
[4,'履虎尾','知道脚下是虎尾以后，我具体改了哪个动作？','如果一切照旧，我的谨慎体现在哪里？'],
[1,'拔茅','我一动身，会牵起哪些没出过声的人？','根连在一起，就表示他们也愿意一起走吗？'],
[5,'苞桑','我说事情稳下来了，绳子的另一头系在谁身上？','那个人今天不在，哪一处会先松开？'],
[2,'于宗','桌上坐的都是熟人，哪些话一下就说通了？','要是给门外的人添把椅子，哪一句得从头解释？'],
[2,'大车','车大，能装的就都值得带上吗？','剩下的这一点空处，我愿意替谁留着？'],
[3,'劳谦','我不说自己的辛苦，旁人会把哪一步想得太容易？','怎样把工夫说清，也把别人的那一份写进去？'],
[2,'不终日','哪一个细微的变化，已经足够让我起身了？','我还想等到天黑，是在等谁也看见它吗？'],
[2,'系小子','这一手紧紧牵住了谁，另一手就够不到谁了？','若把两只手对调，我最舍不得的是什么？'],
[4,'裕父之蛊','我替上一代遮过去的那件事，如今谁还在收拾？','如果不必追究谁的错，今天能先修哪一处？'],
[3,'甘临','我走近他时说的那句好听话，替我躲开了哪个难题？','他若当了真，我愿意兑现到哪一步？'],
[2,'窥观','把门缝里亲眼见到的事单独写下，还剩几句？','换到门的另一边，我最想核对哪一件？'],
[3,'遇毒','一口咬下去才尝到异味，先前哪一眼没看出来？','余下这一盘，我要怎样提醒还没动筷的人？'],
[6,'白贲','把这件礼物的包装一层层拆完，里面还剩什么？','哪怕只留一张白纸，我会在上面写哪一句？'],
[6,'硕果不食','树上最后一颗果子，今天吃掉能解谁的饿？','若留到来年当种子，这一季的代价又由谁付？'],
[3,'频复','我每次都肯回头，为什么总在同一个路口走错？','下次还没到那个路口，能先认出什么记号？'],
[3,'系之牛','牛走失时，谁恰好站得最近，谁真的牵走了它？','我用什么把这两个人认成了一个？'],
[4,'童牛','眼下还小得不碍事，将来长出角来的会是什么？','现在添一道怎样的约束，日后就不必时时看管？'],
[1,'朵颐','看见别人吃得香，我才觉得饿吗？','把目光收回到自己的碗里，少了哪一样？'],
[3,'栋桡','屋梁已经弯了，下面还有谁觉得一切照常？','要先卸下一件东西，我愿从自己放上去的哪一件开始？'],
[2,'求小得','还在坑里时，有哪一小块地方已经踩得实？','站上去以后，原本够不着的什么东西近了？'],
[3,'鼓缶而歌','斜阳下，我把多少光阴花在计算还剩多少光阴？','趁天还亮，想找谁一起敲着瓦盆唱完这一曲？'],
[2,'居吉','腿肚先动了一下，我急着跟上谁的脚步？','如果再坐一会儿，哪件事会看得更清楚？'],
[4,'田无禽','我在这里守了多久，上一次真见到猎物是什么时候？','换一片林子，还能守住最初的心意吗？'],
[3,'系遁','人已经走到门口，哪根线还系在屋里？','剪断、解开、托给别人，哪一种才算交代清楚？'],
[6,'羝羊触藩','角卡在篱笆上时，再用力，会把哪一处缠得更紧？','先退半寸，能不能腾出转头的地方？'],
[3,'众允','他们点头之前，听过什么，也有机会问过什么？','谁能替大家说出，究竟答应了哪一件事？'],
[2,'左股','伤在左腿，我还在等它自己走完哪一段路？','谁手里有马，而我一直没把要去的地方说清？'],
[3,'嗃嗃','家里安静下来的那一刻，谁把半句话咽了回去？','若还能把那句话说完，哪条规矩依然值得留着？'],
[6,'遇雨','我在哪一刻把远处的人认成了来犯的人？','哪一个亲眼可见的细节，足以让我收回先前的猜测？'],
[4,'来连','往前走不通，回头这一路，我会经过谁的门前？','要把两段路接起来，我们各缺对方手里的什么？'],
[3,'负且乘','我已经坐上车了，为什么肩上的包还没有放下？','谁知道这一车东西究竟该由谁照看？'],
[1,'酌损','我想马上赶去帮他，自己手上哪件事得先交代？','这一回我能让出多少，下回见面仍能坦然？'],
[5,'勿问','到今天我还记得帮了他几回，在等他怎么答我？','如果永远听不到一声谢，哪一次我依然愿意帮？'],
[2,'惕号','我反复提醒大家小心，谁知道具体要听哪一声？','什么信号一到，我们就可以安心睡了？'],
[2,'包有鱼','手边恰好有一条鱼，就足以请人赴宴吗？','我把哪一次偶遇，当成了往后每天都有的供应？'],
[5,'匪孚','我坐到这个位置以后，有哪种真话渐渐听不到了？','要是大家可以不来，下次还会为什么相聚？'],
[5,'升阶','回头看看，哪一级台阶是别人替我垫上的？','下一个人走到这里，还有地方落脚吗？'],
[4,'金车','困住我的这辆金车，曾经给过我怎样的方便？','下车走过去，我舍不得留下的究竟是什么？'],
[3,'井渫不食','井淘清了，还没人来汲水。谁知道它已经能喝了？','再淘一遍井、修一条路、递一只桶，哪件最有用？'],
[3,'革言三就','同一件改变说了三回，哪一句是听了异议才改的？','还有谁要亲自试过，才知道这话算不算数？'],
[3,'鼎耳革','鼎里有好菜，偏偏抬不出去。最先该动哪一处？','我忙着往里添料时，有没有人试过那两只鼎耳？'],
[2,'勿逐','一声惊雷之后，哪样东西一丢，我就想折回去追？','先走到高处再看，它还值得冒刚才的险吗？'],
[5,'言有序','我准备说的第一句，是不是已经把结论说完了？','把亲历的事放在猜测前面，对方会先听到什么？'],
[4,'或得其桷','树再高，哪里有一根让我这双脚站稳的平枝？','落脚以前，怎样试出它能承多重？'],
[4,'愆期','约好的日子过了，谁还在按原来的安排等我？','即使还定不了新日子，哪件事今天就能说明白？'],
[6,'窥其户','屋子越盖越大，谁最后一个来敲过门？','外面的人要走几道手续，才能见到我？'],
[4,'心不快','行装、盘缠一样不少，我怎么还不肯解下包袱？','在什么地方，我敢把明天要用的东西留到明天？'],
[5,'后庚三日','改动之前细细准备了三天，改过以后呢？','谁会在几天后回来，看一看最初没料到的麻烦？'],
[4,'未宁','席间每个人都笑了，我心里哪一句还没过去？','明天单独见面，我想把哪件事再谈一次？'],
[4,'涣其群','要是今天各自散去，哪两个人反而能坐下来谈谈？','原来这道小圈子，挡住了什么更大的相聚？'],
[2,'不出门庭','上一次留在门里，替我避开了什么？','今天还站在这里，门外有什么正在走远？'],
[2,'其子和之','我听到的那声回应里，有没有一句我没先说过的话？','让对方用自己的调子唱，我还听得出我们在应和吗？'],
[5,'密云不雨','我盯着天上的云，多久没看脚边的土了？','雨下来以前，哪一小片地已经有水可用？'],
[5,'西邻','我忙着备一份厚礼，收礼的人最需要它的是哪一天？','要是只能按时送到一点点，我会先送什么？'],
[3,'利涉大川','眼前这一步走不通，我就打算放弃整条河了吗？','若仍想去对岸，可换的是渡口、船，还是同行的人？']
]
const drafts=new Map()
const prompts=[
 [/无咎.*凶|凶.*无咎/,'事情的结果和谁该负责，分开来想，我会怎样写？'],
 [/凶.*吉|吉.*凶/,'一句里吉凶并见，换了哪个条件，判断就变了？'],
 [/勿|不可|不利/,'哪一件我原本要做的事，读到这里，值得先停一停？'],
 [/年|日|月|岁/,'这段等待落到我身上，谁替我付了时间的代价？'],
 [/食|酒/,'若在桌边多放一双筷子，我想等谁一起坐下？'],
 [/来.*往|往.*来/,'我站在谁的位置上，把这一步叫作「往」？'],
 [/往|行|征/,'今天若动身，哪一个人会最先察觉我走了？'],
 [/悔/,'回看这件事，哪一步我仍有机会重来？'],
 [/无咎/,'即便没有人怪我，还有哪处是我想亲手补上的？'],
 [/有孚/,'我曾答应的哪件小事，可以让人亲自来核对？'],
 [/厉|凶/,'我想到的最坏结果里，哪一步其实还没发生？'],
 [/吉/,'这件事怎样才算好，我和当事人说的是同一个意思吗？']
]
function other(h,i,j,w){
 const text=h.yao[i-1].text
 const near=SEQUENCE[h.num][i-1][0]
 const word=text.includes(near)?near:text.split(/[，。；、]/)[0]
 const q=prompts.find(([r])=>r.test(text))?.[1]||'「'+word+'」让我想起怎样的一幕？那时我站在哪里？'
 return [word,q,'再读'+h.yao[j-1].label+'的「'+w+'」，我现在更像在哪一句里？']
}
const safe=(n,max,def)=>Number.isInteger(+n)&&n>=1&&n<=max?+n:def
const k=(n,i)=>Volume.prefix+'wanwu.v2.ask.'+n+'.'+i
const saved=(n,i)=>{try{return localStorage.getItem(k(n,i))||''}catch{return ''}}
const marked=(n,i)=>drafts.has(k(n,i))||!!saved(n,i)
const markedGua=n=>[1,2,3,4,5,6].some(i=>marked(n,i))
const pen=`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 21c4-1 6-5 6-8l3-2 3 3-2 3q-3 0-10 4zM11 11l8-9 3 3-8 9M18 4l2 2"/></g></svg>`
window.Ask=(root,n,idx)=>{
 n=safe(n,64,31)
 const [j,keyword,first,second]=letters[n],i=safe(idx,6,j)
 const id=k(n,i), h=BOOK[n-1], row=h.yao[i-1], F=Folio
 const [word,a,b]=j===i?[keyword,first,second]:other(h,i,j,keyword)
 const changed=Yijing.change(n,i).num
 const sel=s=>root.querySelector(s)
 const jump=(v,x=letters[v][0])=>'#ask/'+v+'/'+x
 const prev=n===1?64:n-1,next=n===64?1:n+1
 const glyph=`<svg width="21" height="11" viewBox="0 0 21 11" aria-hidden="true"><path d="M1 5h19m-5-4 5 4-5 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`
 const quote=(text,word)=>text.replace(word,'<mark>'+word+'</mark>')
 const selectOptions=()=>BOOK.map(t=>`<option value="${t.num}" ${n===t.num?'selected':''}>${F.pad(t.num)}　${F.name(t.num)}${markedGua(t.num)?' · 有笺':''}</option>`).join('')
 document.title='问己 · '+h.name+' '+row.label+'｜观易'
 const frame=Math.max(0,ACTS[n].frames.findIndex(f=>f.s===i))
 const picture=frame?INK.map(f=>f(n,frame,[])).find(Boolean):null
 const scene=picture?`<span class="f-ill" aria-hidden="true"><svg viewBox="15 6 370 308" class="minipic">${picture}</svg></span>`:F.tile(n)
 const init=saved(n,i)
 let kept=init
 const rec=drafts.get(id)??init
 root.classList.add('agy')
 root.style.setProperty('--ask',F.tone(n))
 root.innerHTML=`<div class="agy-bar">
   <div class="agy-title"><h1>问己</h1><span>借一爻，写给自己</span></div>
   <div class="agy-pick"><a href="${jump(prev)}" aria-label="上一卦 ${BOOK[prev-1].name}">${glyph}</a>
      <label><span><i>${F.pad(n)}</i>${F.name(n)} ﹀</span><select aria-label="换一卦">${selectOptions()}</select></label>
      <a href="${jump(next)}" aria-label="下一卦 ${BOOK[next-1].name}">${glyph}</a></div>
  </div>
  <div class="agy-spread">
   <section class="agy-source">
    <div class="agy-scene">
      <a class="agy-ill" href="#play/${n}/${frame}" aria-label="看《${h.name}》字戏">${scene}</a>
      <nav aria-label="换一爻" class="agy-lines">${[6,5,4,3,2,1].map(p=>`<a href="${jump(n,p)}" data-mark="${marked(n,p)}" ${i===p?'aria-current="true"':''}><span>${F.label(n,p)}</span>${F.icon(h.bits[p-1])}</a>`).join('')}</nav>
    </div>
    <div class="agy-word">
     <p class="agy-meta"><span>经</span>${h.name} · ${row.label}<a href="#six/${n}/${i}">读六爻</a></p>
     <h2>${quote(row.text,word)}</h2>
     <details><summary>读小象与今解</summary>
       <p><b>小象</b>${row.xiang}</p><p><b>今读</b>${SEQUENCE[n][i-1][1]}</p>
     </details>
    </div>
   </section>
   <section class="agy-page">
    <div class="agy-over"><h2>今日试问</h2><span>据爻辞拟问</span></div>
    <ol><li>${a}</li><li>${b}</li></ol>
    ${i===j?'':`<a class="agy-match" href="${jump(n,j)}">参看${F.label(n,j)}　${quote(h.yao[j-1].text,keyword)}</a>`}
    <div class="agy-letter">
     <div class="agy-fold" ${rec?'':'hidden'}><button type="button" class="agy-open"><span>笺</span>展开这页私笺</button><small></small></div>
     <div class="agy-write" ${rec?'hidden':''}>
       <textarea aria-label="写给自己的话" autocomplete="off" spellcheck="false" placeholder="想起一件事，就从那件事写起……" rows="3" maxlength="2000"></textarea>
       <div class="agy-tools">
        <button class="agy-erase" type="button">清空</button>
        <button class="agy-hide" type="button">折起</button>
        <button class="agy-keep" type="button">${pen}留在本机</button>
       </div>
       <div class="agy-confirm" hidden><span>清除此爻的私笺？</span><button class="agy-no">取消</button><button class="agy-yes">确认清除</button></div>
     </div>
     <p class="agy-state" role="status"></p>
     <details class="agy-privacy"><summary>我的私笺存在哪里？</summary><p>草稿在这次打开的书里，刷新即失。点「留在本机」才写入当前浏览器。共用此浏览器的人也能读到。清理浏览数据后可能丢失。分享链接或下载本书均不附私笺。</p></details>
    </div>
   </section>
  </div>
  <footer class="agy-links"><a href="#words/${encodeURIComponent(word)}">循「${word}」寻辞</a><a href="#river/${n}/${changed}">动${row.label}，从${h.name}到${BOOK[changed-1].name}</a></footer>`
 const input=sel('textarea'),reset=sel('.agy-erase'),hide=sel('.agy-hide'),save=sel('.agy-keep'),open=sel('.agy-open')
 const info=msg=>{sel('.agy-state').textContent=msg}
 const update=()=>{
   const v=input.value
   hide.disabled=!v&&!kept
   reset.disabled=!v&&!kept
   save.disabled=!v.trim()||kept===v
   save.lastChild.textContent=kept&&kept!==v?'更新本机私笺':kept===v&&v?'已留存':'留在本机'
   info(kept===v&&v?'已写入本机，分享与下载不附私笺。':kept?'改动未存，刷新将还原本机旧笺。':v?'草稿仅本次打开可读，刷新即失。':'只在此页暂存，可自行选择留在本机。')
 }
 const badges=()=>{
   sel('.agy-lines [aria-current]').dataset.mark=marked(n,i)
   sel('select').innerHTML=selectOptions()
 }
 const fold=folded=>{
   sel('.agy-fold').hidden=!folded
   sel('.agy-write').hidden=folded
   if(folded)open.focus()
   else input.focus()
 }
 sel('select').onchange=e=>{const v=safe(e.target.value,64,n);location.hash=jump(v,[1,2,3,4,5,6].find(i=>marked(v,i)))}
 input.value=rec
 update()
 input.oninput=()=>{
   const had=marked(n,i)
   if(input.value||kept)drafts.set(id,input.value)
   else drafts.delete(id)
   update()
   if(had!==marked(n,i))badges()
 }
 hide.onclick=()=>fold(true)
 open.onclick=()=>fold(false)
 save.onclick=()=>{
   try{
     localStorage.setItem(id,input.value)
     kept=input.value
     drafts.delete(id)
     update();badges();fold(true)
   }catch{info('浏览器未能保存。请先复制文字，刷新后草稿会消失。')}
 }
 function confirm(on){
   sel('.agy-confirm').hidden=!on
   sel('.agy-tools').hidden=on
   input.readOnly=on
   if(on)sel('.agy-no').focus()
   else input.focus()
 }
 reset.onclick=()=>confirm(true)
 sel('.agy-no').onclick=()=>confirm(false)
 sel('.agy-yes').onclick=()=>{
   if(kept)try{localStorage.removeItem(id)}catch{info('浏览器未能清除本机记录。');confirm(false);return}
   drafts.delete(id);kept='';input.value=''
   confirm(false);update();badges();info('这页私笺已清空。')
 }
}
})()

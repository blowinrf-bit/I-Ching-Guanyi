(()=>{
 const {shelf,zh,name,tile,icon,rowBits,save,byBits,pad,suggest,tab,label}=Folio
 const copy=r=>r.slice()
 const loci='初二三四五上'
 window.album=(root,a)=>{
  let number=Number(a)>0&&shelf.pages[Number(a)-1]?Number(a)-1:shelf.pages.length-1
  let original=shelf.pages[number],route=copy(original),first=-1
  let address=()=>byBits(rowBits(route))
  root.className='way'
  const $=sel=>root.querySelector(sel)
  function compose(){
   const h=address(),complete=route.length===6,here=number===shelf.pages.length-1,changed=route.join()!=original.join()
   const lines=Array.from({length:6},(_,j)=>{
     let n=route[j],part=loci[j]+'爻'
     if(!n)return `<div class="w-row blank"><span>${part}</span><i></i><span>${route.length===j?'下一场借这一爻':'　'}</span></div>`
     const t=BOOK[n-1].yao[j]
     return `<div class="w-row ${first===j?'chosen':''}"><a href="#play/${n}" title="重演${BOOK[n-1].name}">${tile(n)}</a>
      <button type="button" data-place="${j}" title="交换第${j+1}爻的位置" aria-label="${BOOK[n-1].name}卦${t.label}，选择交换" ${route.length<2?'disabled':''}>${icon(BOOK[n-1].bits[j])}</button>
      <a href="#read/${n}/${j+1}"><small>${BOOK[n-1].name} · ${t.label}</small><span>${t.text.split(/[，。；]/)[0]}</span></a></div>`
   }).reverse().join('')
   root.innerHTML=`<div class="w-about">
    <div class="w-brow">${tab}<span>第 ${pad(number+1)} 幅 · 行迹</span></div>
    <h1>${complete?name(h.num):route.length?'已借'+zh(route.length)+'爻':'借六场戏，<br>拼成一卦。'}</h1>
    <p>${complete?'这六笔，分别来自你走过的六卦。<br>从下往上读，正好成了《'+h.name+'》。':'第一场借初爻，第二场借二爻。<br>每读完一场不同的戏，就添一笔。'}</p>
    <p class="w-light">这是拼读《周易》的游戏。行迹保存在当前浏览器中。</p>
    <div class="w-actions">${complete?`<button type="button" class="w-export">展开收藏笺</button><a href="#read/${h.num}/0">读《${h.name}》</a>`:`<a class="w-export" href="#play/${suggest()}">${route.length?'继续走':'从《乾》开始'}</a>`}</div>
    ${complete?`<div class="w-next"><a href="#play/${suggest()}">再走一幅</a>${!here?'<a href="#album">回到最新</a>':''}</div>`:''}
    ${shelf.pages.length>1?`<div class="w-list">${shelf.pages.map((v,i)=>`<a href="#album/${i+1}" class="${number===i?'sel':''}">${pad(i+1)}</a>`).join('')}</div>`:''}
   </div>
   <section class="w-folio">${lines}
   <div class="w-end">${first!==-1?'再点另一笔，交换这两场戏的次序。':route.length>1?'点两笔交换场次，看看借来的爻怎么变。':'由下往上，一场一爻。'}${changed?'<button class="w-revert">还原</button>':''}</div>
   </section>
   <dialog class="w-modal"><div><button type="button">合上</button><a>保存图片</a></div><p>正在铺纸……</p></dialog>`
   root.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
     let i=+b.dataset.place
     if(first<0)first=i
     else{let t=route[first];route[first]=route[i];route[i]=t;first=-1}
     springs.paper();compose()
   })
   if($('.w-revert'))$('.w-revert').onclick=()=>{route=copy(original);first=-1;compose()}
   if(complete)$('.w-export').onclick=async()=>{
     const d=$('dialog')
     d.querySelector('button').onclick=()=>d.close()
     d.showModal()
     d.querySelector('a').hidden=true
     try{
       await document.fonts.ready
       const drawn=await window.keepsake(route)
       if(!d.isConnected||!d.open)return
       const src=drawn.toDataURL('image/png')
       const img=new Image();img.alt='行迹 · '+name(h.num);img.src=src
       d.querySelector('p').replaceWith(img)
       let a=d.querySelector('a')
       a.href=src;a.download='观易-行迹-'+name(h.num)+'.png';a.hidden=false
     }catch(err){d.querySelector('p').textContent='未能绘制，请合上后重试。'}
     d.onclose=()=>compose()
   }
  }
  compose()
 }
})()

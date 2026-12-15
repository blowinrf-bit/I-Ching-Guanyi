(()=>{
const trigrams=Yijing.trigrams
const cuts=['霁蓝#285c86','松绿#387259','霞绯#a93c38','堇紫#684580','赭金#975412','石青#166378','梅红#a03659','黛紫#514a78']
const tints='0713562014632503037213712540066115473703261304156471365702030500'
const tone=n=>cuts[Number(tints[n-1])||0].slice(2)
const imgStore=new Map()
function tile(n,cls=''){
 return '<span class="f-ill f-paper '+cls+'" aria-hidden="true">'+window.gyPlate(n)+'</span>'
}
async function stamp(ctx,n,X,Y,S){
 const page=Math.ceil(n/8), [x,y,w,h]=SHEETS[page][(n-1)%8]
 if(!imgStore.has(page)){
   const img=new Image()
   img.src=Volume.asset('p'+page+'.webp')
   imgStore.set(page,img)
 }
 const img=imgStore.get(page)
 await img.decode()
 ctx.save()
 ctx.globalCompositeOperation='multiply'
 ctx.globalAlpha=.84
 ctx.filter='saturate(.84)'
 ctx.drawImage(img,x,y,w,h,X,Y,S,S)
 ctx.restore()
}
const icon=(bits,focus=0)=>`<svg class="f-icon" viewBox="0 0 40 ${bits.length*7}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.25">${[...bits].map((b,i)=>`<path opacity="${!focus||focus===i+1?1:.44}" d="M1 ${(bits.length-i)*7-3.5} ${b==='0'?'h16m6 0h16':'h38'}"/>`).join('')}</svg>`
function get(key,d){try{return JSON.parse(localStorage.getItem(Volume.prefix+'wanwu.v2.'+key))??d}catch{return d}}
function save(key,data){try{localStorage.setItem(Volume.prefix+'wanwu.v2.'+key,JSON.stringify(data))}catch{}}
const zh=(n)=>n>9?((n>=20?'一二三四五六'[Math.floor(n/10)-1]:'')+'十'+('一二三四五六七八九'[n%10-1]||'')):'一二三四五六七八九'[n-1]
// A page in the album may still have fewer than six lines.
const byBits = bits => /^[01]{6}$/.test(bits) ? BOOK[Yijing.fromBits(bits).num - 1] : undefined
const name = n => Yijing.get(Number(n)).fullName
const label=(n,s)=>(s===0?'卦辞':s===7?'大象':s===8?'彖传':s===9?BOOK[n-1].extra?.label:BOOK[n-1].yao[s-1]?.label)
const pad=n=>('0'+n).slice(-2)
const shelf=get('shelf',Volume.initial?.shelf??{pages:[[]],seen:[],last:1})
function suggest(){
 const trail=shelf.pages.flat()
 const latest=trail.at(-1)||0
 for(let i=0;i<64;i++){
   const k=(latest+i)%64+1
   if(!shelf.seen.includes(k))return k
 }
 return latest%64+1
}
function current(){return shelf.pages.at(-1)}
function follow(n,at){
 shelf.last=n;shelf.at=at
 save('shelf',shelf)
}
function acquire(n){
 if(!shelf.seen.includes(n))shelf.seen.push(n)
 let trail=current()
 let got=0
 if(trail.length===6){
   if(trail.at(-1)===n){save('shelf',shelf);return false}
   shelf.pages.push([]);trail=current()
 }
 if(!trail.includes(n)){trail.push(n);got=trail.length}
 save('shelf',shelf)
 return got
}
const rowBits=route=>route.map((n,j)=>BOOK[n-1].bits[j]).join('')
function charm(){
 let bits=rowBits(current()).padEnd(6,' ')
 return `<a href="#album" class="f-charm" aria-label="行迹，已收集${current().length}爻"><svg viewBox="0 0 34 36" class="f-charm-seal" stroke-width="3.6" stroke="currentColor">${[...bits].map((b,i)=>`<path opacity="${b===' '?.2:1}" d="M2 ${33-i*6} ${b==='0'?'h12 m6 0 h12':'h30'}"/>`).join('')}</svg><span>行迹<small>${current().length} / 6</small></span></a>`
}
const littleGrid=`<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">${Array.from({length:9},(_,k)=>`<rect x="${1+k%3*8}" y="${1+Math.floor(k/3)*8}" width="5" height="5" rx=".5"/>`).join('')}</svg>`
const tab=`<a href="#things" class="f-tab">${littleGrid}万物图</a>`
window.Folio={tile,stamp,icon,zh,pad,name,tone,get,save,shelf,suggest,current,acquire,follow,rowBits,charm,tab,label,byBits}
window.catalogue=(el)=>{
 let currentNum=shelf.last||1
 
 el.className='cabinet'
 el.innerHTML=`<aside class="f-cue">
   <div class="f-intro"><h1>万物图</h1><p>一卦一场字戏</p></div>
   <a class="f-live" href="#play/1"></a>
   <div class="f-jump"><button type="button" class="f-rand">随手翻一场</button>${charm()}</div>
 </aside>
 <section class="f-board">
   <div class="f-ribbon"><span>已读 <strong>${shelf.seen.length}</strong> / 64</span><div><button aria-pressed="true" data-mode="0">按上下卦</button><button aria-pressed="false" data-mode="1">按卦序</button></div></div>
   <div class="f-lattice" aria-label="六十四卦万物图"></div>
   <div class="f-ribbon f-low"><a href="#read/${currentNum}/0">读原文</a><span class="f-coord"></span><a href="#note">卷末小记</a><a href="#download" class="save-link">保存离线版</a></div>
 </section>`
 const $=s=>el.querySelector(s)
 const grid=$('.f-lattice'),live=$('.f-live')
 function light(num){
   if(!num||!BOOK[num-1])return
   currentNum=num
   let h=BOOK[num-1],obj=ACTS[num],t=tone(num)
   let c=grid.querySelector('[data-n="'+num+'"]')
   el.style.setProperty('--tone',t)
   let y=c.dataset.y,x=c.dataset.x
   grid.querySelectorAll('[data-on]').forEach(a=>a.removeAttribute('data-on'))
   c.setAttribute('data-on','')
   if(x!==undefined){
     grid.querySelectorAll('[data-axis="x'+x+'"],[data-axis="y'+y+'"]').forEach(a=>a.setAttribute('data-on',''))
   }
   live.href='#play/'+num+(num===shelf.last&&shelf.at?'/'+shelf.at:'')
   live.innerHTML=tile(num,'f-solo')+`<span class="f-chosen"><small>${icon(h.bits)}${h.name} · ${pad(num)}</small><b>${obj.title}</b><span class="f-enter">${shelf.last===num&&shelf.at?'接着演':'入戏'}</span></span>`
   $('.f-coord').textContent=x!==undefined?'上'+trigrams[y][3]+'下'+trigrams[x][3]+'　'+name(num):'第'+zh(num)+'卦　'+name(num)
   $('.f-low a').href='#read/'+num+'/0'
 }
 function build(ordered){
  grid.classList.toggle('sequential',ordered)
  const cell=(h,x,y)=>`<a class="f-spec" href="#play/${h.num}" data-n="${h.num}" ${ordered?'':'data-x="'+x+'" data-y="'+y+'"'} aria-label="${h.name}，${ACTS[h.num].title}" ${shelf.seen.includes(h.num)?'data-visited':''}>${tile(h.num)}<span>${ordered?'<i>'+pad(h.num)+'</i>':''}${h.name}</span></a>`
  const axis=(t,i,d)=>`<div class="f-axis" data-axis="${d}${i}" role="img" aria-label="${d==='y'?'上卦':'下卦'}，${t[4]}，${t[3]}卦">${icon(t.slice(0,3))}<span><b>${t[4]}</b><small>${t[3]}</small></span></div>`
  let html=ordered?'':`<div class="f-corner"><span>下卦</span><span>上卦</span></div>`+trigrams.map((t,i)=>axis(t,i,'x')).join('')
  trigrams.forEach((top,y)=>{
    if(!ordered)html+=axis(top,y,'y')
    trigrams.forEach((bot,x)=>{html+=cell(ordered?BOOK[y*8+x]:byBits(bot.slice(0,3)+top.slice(0,3)),x,y)})
  })
  grid.innerHTML=html
  light(currentNum)
 }
 build(false)
 el.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
   el.querySelectorAll('[data-mode]').forEach(k=>k.setAttribute('aria-pressed',k===b))
   build(b.dataset.mode==='1');springs.paper()
 })
 grid.addEventListener('pointerover',e=>{
   const a=e.target.closest('[data-n]')
   if(e.pointerType==='mouse'&&a&&+a.dataset.n!==currentNum)light(+a.dataset.n)
 })
 grid.addEventListener('focusin',e=>{if(e.target.dataset.n)light(+e.target.dataset.n)})
 $('.f-rand').onclick=()=>{
   let all=BOOK.filter(h=>!shelf.seen.includes(h.num)&&h.num!==currentNum)
   if(!all.length)all=BOOK
   const k=all[Math.floor(Math.random()*all.length)].num
   light(k);springs.motif(k%12)
   location.hash='play/'+k
 }
}
})()

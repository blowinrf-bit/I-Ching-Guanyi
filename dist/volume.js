/* 单文件版只携带当前读者主动选中的本书记录。 */
window.Volume=(()=>{
 const payload=document.getElementById('gy-pictures')
 const portable=!!payload
 const rev=document.documentElement.dataset.bookRev
 const downloadFile='guanyi.html'+(rev?'?v='+rev:'')
 const files=portable?JSON.parse(payload.textContent):null
 const initial=portable?JSON.parse(document.getElementById('gy-record').textContent):null
 const prefix=initial?'gy.copy.'+initial.id+'.':''
 const cache=new Map()
 const asset=name=>{
   if(!portable)return name
   if(!cache.has(name)){
     const bin=atob(files[name]), bytes=new Uint8Array(bin.length)
     for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j)
     const type=name.endsWith('.txt')?'text/plain;charset=utf-8':'image/webp'
     cache.set(name,URL.createObjectURL(new Blob([bytes],{type})))
   }
   return cache.get(name)
 }
 const loadedWalk=initial?.walk
 const walk=Array.isArray(loadedWalk)&&loadedWalk.length===3&&loadedWalk.slice(0,2).every(n=>Number.isInteger(n)&&n>=1&&n<=64)&&typeof loadedWalk[2]==='string'&&/^[1-6]+$/.test(loadedWalk[2])?loadedWalk:null
 let original
 function start(){
   if(!portable)return
   // 此时尚未生成任何阅读画面。只保留本书首次装载的标记，避免把动态界面写进下一份副本。
   const doc=document.documentElement.cloneNode(true)
   for(const el of doc.querySelectorAll('script:not([data-gy]):not(#gy-record):not(#gy-pictures),iframe,link[rel=stylesheet]')) el.remove()
   original='<!DOCTYPE html>\n'+doc.outerHTML
   document.documentElement.style.setProperty('--swallow','url("'+asset('springtown.webp')+'")')
   if(!location.hash&&initial){
     const h=Folio.shelf
     history.replaceState(null,'',walk?'#walk/'+walk.join('/'):'#play/'+h.last+(h.at?'/'+h.at:''))
   }
 }
 const name='观易·万物有辞.html'
 function snapshot(){
   const {pages,seen,last,at}=Folio.shelf
   const ids=arr=>arr.filter(n=>Number.isInteger(n)&&n>=1&&n<=64)
   return JSON.stringify({
     id:Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-'),
     marks:ids(Volume.marks()),
     walk:Volume.walk,
     shelf:{pages:pages.map(entry=>ids(entry).slice(0,6)),seen:ids(seen),last:+last||1,at:+at||0}
   })
 }
 function downloadPage(el){
   el.className='carry'
   const read=Folio.shelf.seen.length, marks=Volume.marks().length
   const h=Folio.shelf
   el.innerHTML=`<div class="carry-art" aria-hidden="true">${Folio.tile(53)}</div>
   <div class="carry-text"><a class="carry-back" href="#things">万物图</a>
   <h1>${portable?'另存一份':'把这卷书带走'}</h1>
   <p>六十四卦经传、译注、卦画点读、后来呢、字戏、画卷和声音，都在一个 HTML 文件里。下载后用浏览器打开，断网也能读。</p>
   <label><input type="checkbox" id="include-trail"><span>附上我的行迹与收藏<small>已读 ${read} 卦　收藏 ${marks} 卦${Volume.walk?'　一爻 '+Volume.walk[2].length+' 步':''}</small></span></label>
   <a class="carry-action" download="${name}" href="${downloadFile}">下载 HTML</a>
   <p role="status" class="carry-status">默认不含个人记录，适合分享。</p>
   <p class="carry-small">问己私笺不随书带走。收藏与行迹保存在当前浏览器中，换设备前可勾选上方选项重新保存。核对外部原典时需要联网。</p>
   ${Volume.walk?'<a class="carry-back" href="#walk/'+Volume.walk.join('/')+'">继续走一爻</a>':'<a class="carry-back" href="#play/'+h.last+(h.at?'/'+h.at:'')+'">回到《'+BOOK[h.last-1].name+'》</a>'}
   </div>`
   const include=el.querySelector('input'),link=el.querySelector('.carry-action'),msg=el.querySelector('.carry-status')
   let url,token=0,archive
   const revoke=()=>{if(url){const old=url;setTimeout(()=>URL.revokeObjectURL(old),60000);url=null}}
   async function refresh(){
     const n=++token, withRecord=include.checked
     revoke()
     link.download=withRecord?'观易·万物有辞-含行迹.html':name
     if(!portable&&!withRecord){
       link.href=downloadFile;link.textContent='下载 HTML'
       msg.textContent='默认不含个人记录，适合分享。'
       return
     }
     link.removeAttribute('href');link.textContent='正在装订…'
     msg.textContent=withRecord?'这份文件会包含你的阅读记录。':'默认不含个人记录，适合分享。'
     try{
       const src=original||await (archive??=fetch(downloadFile).then(r=>{if(!r.ok)throw Error();return r.text()}))
       if(n!==token)return
       const marker=/<script id="gy-record" type="application\/json">[^<]*<\/script>/
       if(!marker.test(src)||!src.includes('id="gy-pictures"'))throw Error()
       const result=src.replace(marker,()=>'<script id="gy-record" type="application/json">'+(withRecord?snapshot():'null')+'<\/script>')
       url=URL.createObjectURL(new Blob([result],{type:'text/html;charset=utf-8'}))
       link.href=url;link.textContent=withRecord?'下载含行迹的 HTML':'下载 HTML'
     }catch(e){
       if(n!==token)return
       archive=null
       link.href='#download';link.textContent='重新准备'
       msg.textContent='未能装订。请检查连接，或取消勾选后保存。'
     }
   }
   link.onclick=e=>{
     if(link.getAttribute('href')==='#download'){e.preventDefault();refresh();return}
     if(!link.hasAttribute('href')){e.preventDefault();return}
     msg.textContent='请在浏览器的下载列表中查看。打开文件时选择浏览器。'
   }
   include.onchange=refresh
   refresh()
   return ()=>{token++;revoke()}
 }
 return {start,asset,initial,prefix,downloadPage,walk}
})()

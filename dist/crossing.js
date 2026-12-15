// A single motif goes with the reader between the sheets.
const chapterPoint=(root,route)=>{
 const mark=root.querySelector(({gate:'.tg-gate svg',walk:'.wm-garden',grass:'.gr-meadow'})[route]||'.no-point')
 if(!mark)return null
 const b=mark.getBoundingClientRect(),p=route==='grass'?[.58,.11,.052]:route==='gate'?[.654,.274,.13]:[.5,.5,.28]
 return [b.left+b.width*p[0],b.top+b.height*p[1],b.width*p[2]]
}
function chapterTurn(el,r,before,start){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||!el.animate||!start||r===before)return
 const target=chapterPoint(el,r)
 if(!target||!el.isConnected)return
 let seed=before==='grass'||r==='grass'
 const frame=(x,y,k,rot=0)=>'translate('+x+'px,'+y+'px) rotate('+rot+'deg) scale('+k/100+')'
 let item=document.createElement('div')
 item.setAttribute('aria-hidden','true')
 item.style.cssText='pointer-events:none;position:fixed;left:-50px;top:-50px;width:100px;height:100px;z-index:5;'
 item.innerHTML=seed?`<svg viewBox="0 0 100 100" fill="none" stroke="#ac7133" stroke-linecap="round"><path d="M50 88Q48 73 50 54" stroke-width="7"/>${Array.from({length:19},(_,i)=>'<path d="M50 68Q'+(42+i*.9)+' 40 '+(6+i*4.77)+' '+(14+Math.cos(i*3)*11)+'" stroke-width="1.6"/>').join('')}</svg>`:''
 if(!seed)item.style.cssText+='border-radius:48% 51% 50% 46%;background:radial-gradient(#f2aa47cc,#e27436b0);'
 document.body.append(item)
 const x=(start[0]+target[0])*.5,y=(start[1]+target[1])*.5
 const anim=item.animate([{transform:frame(...start),opacity:0},{transform:frame(x-31,y-17,seed?41:(start[2]+target[2])*.54,seed?48:20),opacity:.83,offset:.42},{transform:frame(...target,seed?108:45),opacity:0}],{duration:seed?1210:840,easing:'cubic-bezier(.23,.5,.28,1)',fill:'forwards'})
 anim.onfinish=anim.oncancel=()=>item.remove()
 const image=el.querySelector('.wm-wood,.gr-meadow,.tg-gate')
 image?.animate([{opacity:.35,scale:r==='walk'?'.68':'.94'},{opacity:1,scale:'1'}],{duration:670,easing:'cubic-bezier(.32,.66,.21,1)'})
}

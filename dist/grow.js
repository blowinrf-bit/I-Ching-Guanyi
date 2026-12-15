(()=>{
const tri=Yijing.trigrams
const layers=[[],['阳','阴'],['太阳','少阴','少阳','太阴'],tri.map(t=>t[3])]
const title=['','两仪','四象','八卦','重卦']
const palette=['#b7552a','#bc7630','#a52f44','#934d73','#62408b','#32599d','#186d70','#377141']
const wash=['#f7bd68','#f4dd88','#fb9e8d','#efb3cc','#c4a7de','#88b9de','#7ecfbd','#bfda84']
const c=414,d=449
const tr=i=>tri[i].slice(0,3)
const ar=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const an=(i,count)=>(i/count-.5)*128
const pt=(theta,r)=>{const q=theta*Math.PI/180;return [+(c+r*Math.sin(q)).toFixed(2),+(d-r*Math.cos(q)).toFixed(2)]}
const arc=(r,x=-64,y=64)=>`M${pt(x,r)}A${r},${r} 0 0 1 ${pt(y,r)}`
const panel=(r,R,x,y)=>`${arc(R,x,y)}L${pt(y,r)}A${r},${r} 0 0 0 ${pt(x,r)}Z`
const transform=(x,r)=>`translate(${pt(x,r)}) rotate(${x})`
const pins=ar(17,i=>{
 const a=an(i,16),w=i===0||i===16?9:4.8
 return `<g transform="translate(414 449) rotate(${a})"><path d="M-5 2L${-w/2} -${w===9?431:146}h${w}L5 2Z" fill="url(#gy-stick)" stroke="#8e602b" stroke-width=".65"/></g>`
})
const gold='#b98942'
const fillArt=`<defs>
 <linearGradient id="gy-stick"><stop stop-color="#b88040"/><stop offset=".25" stop-color="#ead49e"/><stop offset="1" stop-color="#bb8843"/></linearGradient>
 <radialGradient id="gy-light" cx="50%" cy="100%" r="100%"><stop stop-color="#fffef8" stop-opacity=".85"/><stop offset=".62" stop-color="#fffdf2" stop-opacity=".64"/><stop offset=".95" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#eed3a8" stop-opacity=".3"/></radialGradient>
 <radialGradient id="gy-sun"><stop stop-color="#f7d87c"/><stop offset="1" stop-color="#da772e"/></radialGradient>
 <linearGradient id="gy-dusk"><stop stop-color="#9ebed9"/><stop offset="1" stop-color="#729885"/></linearGradient>
 </defs>
 <g>${pins}
 ${ar(8,i=>`<path d="${panel(130,430,an(i,8),an(i+1,8))}" fill="${wash[i]}" opacity=".76"/>`)}
 <path d="${panel(130,430,-64,64)}" fill="url(#gy-light)"/>
 ${ar(32,i=>`<path d="${panel(130,430,an(i,32),an(i+1,32))}" fill="${i%2?'#fff':'#6b5a33'}" opacity="${i%2?.22:.074}" stroke="#a88247" stroke-width=".5"/>`)}
 ${[130,139,420,425,430].map((r,i)=>`<path d="${arc(r)}" fill="none" stroke="#ab762f" stroke-width="${i===4||!i?2.3:.9}"/>`).join('')}
 ${ar(129,i=>`<path d="M${pt(an(i,128),i%8?421:417)}L${pt(an(i,128),425)}" stroke="#946631" opacity=".65"/>`)}
 <circle cx="414" cy="449" r="13" fill="url(#gy-stick)" stroke="#835420"/><circle cx="414" cy="449" r="7.5" fill="#32705b" stroke="#fffde8"/>
 <path d="M414 449q9 34 37 28t38-27q12-15 29-3" stroke="#b96335" fill="none" stroke-width="2.8"/>
 <g transform="translate(517 447) rotate(-82)"><path d="M0 8Q-7 38-12 92Q0 84 12 89Q6 44 0 8" fill="#a55a37" opacity=".8"/>${ar(12,i=>`<path d="M0 10 Q${i-6} 54 ${i*2-11} ${85+i%5*3}" fill="none" stroke="${i%2?'#e2a543':'#a45e36'}" stroke-width="1.6"/>`)}<circle r="8" fill="#35786c"/><ellipse cy="12" rx="6" ry="9" fill="url(#gy-stick)"/></g></g>`
const sky=`<g fill="#325455"><g transform="translate(229 157) rotate(-17)"><circle cy="-1" r="39" fill="url(#gy-sun)" opacity=".8"/>
 ${ar(24,i=>`<path transform="rotate(${15*i})" stroke="#bb7033" stroke-width="1.6" d="M0 -46v-${i%2?5:13}"/>`)}
 <path d="M-89 3q19-17 33 0q8-18 24-19q-19 8-24 29Q-69 0-89 3M-53 25q9-7 17 1q6-11 14-9q-10 6-13 15q-8-8-18-7"/></g>
 <g transform="translate(596 157)"><circle r="56" fill="url(#gy-dusk)" opacity=".51"/><path d="M19 -34A39 39 0 1 0 24 32Q-19 28-15-9Q-11-30 19-34" fill="#fffae1"/>
 ${[[12,-10],[31,9],[32,-24],[54,-41],[63,-17],[-62,11]].map(([x,y],i)=>`<path transform="translate(${x},${y}) scale(${i%2?.64:1})" d="M0 -9Q1 0 7 0Q0 1 0 9Q-1 0-7 0Q0-1 0-9" fill="${i>2?'#517975':'#fffce2'}"/>`).join('')}</g></g>`
function ink(bits,w,space,classic=false){
 const brush=(x,y,l)=>`<path d="M${x} ${y}l${l*.98} -.55 .6 ${space*.49} -${l*.99} .6Z"/>`
 return [...bits].map((b,i)=>{
   let y=(bits.length/2-i-.76)*space
   return `<g fill="${classic?'currentColor':i===bits.length-1?'currentColor':'#36433b'}" class="${!classic&&i===bits.length-1?'gy-new':''}">${b==='1'?brush(-w/2,y,w):brush(-w/2,y,w*.418)+brush(.082*w,y,w*.418)}</g>`
 }).join('')
}
const radii=[[],[251],[192,312],[166,245,334]]
const node=(s,j,depth)=>{
 const z=s===1?0:Math.floor(j/2),n=2**s,t=an(j+.5,n),a=an(z+.5,n/2),r=radii[depth][s-1]
 const txt=layers[s][j],bits=tr(j*8/n).slice(0,s),end=depth===s
 const col=palette[Math.floor((j+.5)*8/n)]
 let branch=''
 if(s>1){
   const R=radii[depth][s-2]
   branch=`<path class="gy-twig" pathLength="1" d="M${pt(a,R+17)}C${pt(a,R+43)} ${pt(t,r-54)} ${pt(t,r-33)}" fill="none" stroke="${col}" opacity=".61" stroke-width="2"/>`
 }
 const [x,y]=pt(t,r),[p,q]=pt(a,s===1?145:radii[depth][s-2])
 const size=end?[0,114,85,59][depth]:s===2?39:51
 return `${branch}<g transform="${transform(t,r)}" color="${end?col:'#6d6650'}"><g class="${end?'gy-split':''}" style="--dx:${Math.cos(t*Math.PI/180)*(p-x)+Math.sin(t*Math.PI/180)*(q-y)}px;--dy:${-Math.sin(t*Math.PI/180)*(p-x)+Math.cos(t*Math.PI/180)*(q-y)}px">${ink(bits,size,end?[0,32,22,15][depth]:10,!end)}</g></g>${end?`<text class="gy-letters" transform="${transform(t,depth===1?191:depth===2?372:395)}" y="11" text-anchor="middle" font-size="${depth===1?39:31}" fill="#2d4a3d">${txt}</text>`:''}`
}
function print(s,i,n,mode){
 const q=tri[i],num=s===4?8:2**s
 const t=an(i+.5,num),r=s===1?272:s===2?331:s===3?356:301
 const [x,y]=pt(t,r),label=s===4?q[3]+q[4]:layers[s][i]
 return `<button class="gy-touch" data-b="${i}" style="left:${x/8.28}%;top:${y/5}%;width:${s===1?31:s===2?19:s===3?11.5:10.6}%;height:${s===1?50:s===4?41:26}%;transform:translate(-50%,-50%) rotate(${t}deg)" aria-label="${s<3?'从'+label+'再添一画':s===3?'取'+label+'为上卦':(mode==='u'?'上':'下')+'卦选'+label}" ${s===4?'aria-pressed="'+(n===i)+'"':''}></button>`
}
window.Grow=(root,a,s)=>{
 let stage=/^[1-4]$/.test(a)?+a:1
 let h=Number.isInteger(+s)&&+s>=1&&+s<=64?BOOK[+s-1]:BOOK[10]
 let top=tri.findIndex(t=>t.startsWith(h.bits.slice(3))),bot=tri.findIndex(t=>t.startsWith(h.bits.slice(0,3)))
 let mode=location.hash.split('/')[3]==='u'?'u':'b'
 root.className='gy-fan'
 root.innerHTML=`<div class="gy-scene"><div class="gy-drawing"><div class="gy-paper"></div><div class="gy-cursor" role="group" aria-label="选一层"></div></div><article class="gy-word" aria-live="polite" aria-atomic="true"></article></div>`
 const paper=root.querySelector('.gy-paper'),path=root.querySelector('.gy-cursor'),word=root.querySelector('.gy-word')
 function paint(start=false,key=''){
   h=Folio.byBits(tr(bot)+tr(top))
   const editTop=mode==='u',sel=editTop?top:bot,nums=stage===4?8:2**stage
   const make=i=>Folio.byBits(editTop?tr(bot)+tr(i):tr(i)+tr(top))
   const side=editTop?'上':'下'
   let art=''
   if(stage<4){
     if(stage===1)art+=sky
     for(let k=1;k<=stage;k++)art+=ar(2**k,i=>node(k,i,stage))
   }else{
     art=ar(8,i=>{
       const angle=an(i+.5,8),x=make(i)
       return `<g color="${palette[i]}">
       ${sel===i?`<path d="${panel(142,418,angle-8,angle+8)}" fill="#fffef6" fill-opacity=".81" stroke="currentColor" stroke-width="1.8"/>`:''}
       <g transform="${transform(angle,382)}">${ink(tr(i),62,14,true)}</g>
       <g transform="${transform(angle,331)}" text-anchor="middle" fill="currentColor" font-size="30"><text y="10">${tri[i][3]}</text></g>
       <g transform="${transform(angle,264)}">
       <g color="${editTop?palette[i]:'#454836'}" transform="translate(0 -20)">${ink(x.bits.slice(3),42,10,true)}</g>
       <g color="${editTop?'#454836':palette[i]}" transform="translate(0 20)">${ink(x.bits.slice(0,3),42,10,true)}</g>
       <text font-size="27" fill="#2a433f" text-anchor="middle">${[...x.name].map((z,k)=>`<tspan x="0" y="${65+29*k}">${z}</tspan>`).join('')}</text></g>
       </g>`
     })
   }
   let focused=root.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')
   paper.innerHTML=`<svg viewBox="0 0 828 500" aria-hidden="true">${fillArt}${art}</svg>${ar(nums,i=>print(stage,i,sel,mode))}`
   path.innerHTML=title.slice(1).map((_,i)=>`<button data-go="${i+1}" ${stage===i+1?'aria-current="step"':''} aria-label="${title[i+1]}，${[2,4,8,64][i]}种">${[2,4,8,64][i]}</button>`).join('<i></i>')
   word.innerHTML=stage===4?`<div class="gy-label">八卦相重　·　八八六十四</div>
   <a class="gy-result" href="#six/${h.num}/1">${Folio.icon(h.bits)}<h1>${Folio.name(h.num)}</h1></a>
   <p>${h.xiang}</p>
   <div class="gy-pick"><button data-mode="u" aria-pressed="${editTop}">上卦　${tri[top].slice(3)}</button><button data-mode="b" aria-pressed="${!editTop}">下卦　${tri[bot].slice(3)}</button><button data-swap>互换 ⇅</button></div>
   <p class="gy-tip">按扇面换${side}卦。外圈是可选的八卦，内圈是叠出的八个结果。</p>
   <div class="gy-jump"><a href="#wan/xxxxxx/${h.num}/grid">在方图找「${h.name}」</a><a href="#six/${h.num}/1">读六爻</a></div>`:
   `<div class="gy-label">${['','一画　·　两种','二画　·　四种','三画　·　八种'][stage]}</div>
   <h1>${title[stage]}</h1><p>${['','一画有两种写法。连着的是阳，断开的是阴。各在上头添一画，会有几种？','看最底下一画。左边两份仍是阳，右边两份仍是阴。新添的一画，让每一份都多了个伴。','沿着细线往外读。每一对都留着相同的底下两画，只有第三画不同。'][stage]}</p>
   <button class="gy-lift" data-go="${stage+1}">${stage===3?'上下相叠':'再添一画'} <span>${stage===3?'↟':'↑'}</span></button>
   <p class="gy-tip">${stage===3?'也可直接点扇面，选一枚作上卦。':'点扇面，也能翻到下一层。'}</p>`
   if(!start){
     springs.motif(stage===4?sel:stage*2)
     history.replaceState(null,'','#grow/'+stage+(stage===4?'/'+h.num+(editTop?'/u':''):''))
     if(focused)(root.querySelector(key||'.gy-lift')||root.querySelector('.gy-pick button')||root.querySelector('[aria-current]'))?.focus({preventScroll:true})
   }
 }
 function change(e){
   const btn=e.target.closest('button')
   if(!btn)return
   const v=btn.dataset
   let key=''
   if('go'in v){
     stage=+v.go
     if(btn.closest('.gy-cursor'))key='[aria-current]'
   }else if('mode'in v){
     mode=v.mode;key='.gy-pick [aria-pressed=true]'
   }else if('swap'in v){
     [top,bot]=[bot,top];key='[data-swap]'
   }else if('b'in v){
     const i=+v.b
     if(stage===4){if(mode==='u')top=i;else bot=i;key='[data-b="'+i+'"]'}
     else{if(stage===3){top=i;mode='b'}stage++}
   }
   paint(false,key)
 }
 root.addEventListener('click',change)
 paint(true)
 return ()=>root.removeEventListener('click',change)
}
})()

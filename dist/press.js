/* 印痕只落在画和字上。纸纹在本地做一次，手势中无需重绘纹理。 */
(()=>{
let fibres
window.printSurface=()=>{try{document.documentElement.style.setProperty("--dry-paper",tooth())}catch{}}
function tooth(){
  if(fibres)return fibres
  const c=document.createElement('canvas'),size=288
  c.width=c.height=size
  const g=c.getContext('2d')
  if(!g)return 'none'
  let state=587
  const r=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  const wash=k=>{
    const a=Array.from({length:k*k},()=>r()-.5)
    const pick=(x,y)=>a[(y%k)*k+x%k]
    return (x,y)=>{
      let u=x*k/size,v=y*k/size,i=u|0,j=v|0
      u-=i;v-=j
      return (1-v)*((1-u)*pick(i,j)+u*pick(i+1,j))+v*((1-u)*pick(i,j+1)+u*pick(i+1,j+1))
    }
  }
  const broad=wash(7),fine=wash(53),image=g.createImageData(size,size)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let density=233+broad(x,y)*100+fine(x,y)*82+(r()-.5)*75
    image.data[(y*size+x)*4+3]=density*(r()<.064?.31:1)
  }
  g.putImageData(image,0,0)
  g.globalCompositeOperation='destination-out'
  for(let j=0;j<1480;j++){
    let x=r()*size,y=r()*size,d=2+r()*12
    g.lineWidth=.35+r()*.7;g.globalAlpha=.06+r()*.23
    g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y-d*(.46+r()*.25));g.stroke()
  }
  fibres='url("'+c.toDataURL()+'")'
  return fibres
}
const effects=[
  ['soak',/[濡泉冽汲渫坎水泽淖雨冰霜泥洗酒]/],
  ['sun',/[日明晦昃夜月昼星火光]/],
  ['rise',/[跃飞茅拔升长华稊翼出]/],
  ['sink',/[山陵地入垂下]/],
  ['wind',/[散风涣丧失遁逐]/],
  ['sound',/[鸣音歌笑号雷言语]/]
]
const twins=[null,'茅','云','月','龟','尾','七','马','庙']
function pigment(n,c,isTwin){
  if(isTwin)return ['','rise','wind','sun','sink','soak','sun','wind','sound'][n]
  if(n===63&&/[尾首]/.test(c))return 'soak'
  if(n===59&&c==='群')return 'wind'
  if(n===48&&/[井食瓮]/.test(c))return 'soak'
  if(n===52)return 'sink'
  return effects.find(p=>p[1].test(c))?.[0]||'print'
}
function accent(chars,n,isTwin){
  chars.forEach((node,i)=>{
    node.dataset.pigment=pigment(n,node.textContent,isTwin)
    node.style.setProperty('--press-seq',i)
    node.style.setProperty('--press-side',chars.length===1?1:(i/(chars.length-1)*2-1))
  })
}
window.pressInk=(root,route,n)=>{
  if(['grass','walk','gate'].includes(route)){try{root.style.setProperty('--press-grain',tooth())}catch{}return}
  if(route!=='play'&&route!=='twin')return
  const twin=route==='twin'
  let paper=root.querySelector(twin?'.x-paper':'.t-words')
  if(!paper)return
  root.classList.add('press-leaf')
  try{root.style.setProperty('--press-grain',tooth())}catch{}
  let stage
  const touch=new MutationObserver(()=>{
    const motion=stage?.dataset.drag||''
    const g=motion?stage.style.getPropertyValue('--g'):'0'
    if(paper.dataset.stir!==motion)paper.dataset.stir=motion
    paper.style.setProperty('--press-g',g||'0')
  })
  function refresh(){
    const head=paper.querySelector('h1')
    if(!head)return
    if(twin){
      const node=head.firstChild
      if(!node||node.nodeType!==3)return
      const char=twins[n],at=node.textContent.indexOf(char)
      if(at<0)return
      const rest=node.splitText(at)
      rest.splitText(1)
      const part=document.createElement('span')
      rest.replaceWith(part);part.append(rest)
      accent([part],n,true)
      return
    }
    let keys=[],others=[]
    for(const span of head.querySelectorAll('span:not(.t-mark)')){
      if(span.closest('u,del'))continue
      if(span.closest('i,button'))keys.push(span)
      else if(pigment(n,span.textContent,false)!=='print')others.push(span)
    }
    if(!keys.length)keys=others.splice(0,2)
    if(n===63||n===64||n===36||n===15)keys.push(...others)
    accent(keys,n,false)
    touch.disconnect()
    stage=root.querySelector('.t-hand')
    if(stage)touch.observe(stage,{attributes:true,attributeFilter:['style','data-drag']})
    paper.dataset.stir='';paper.style.setProperty('--press-g','0')
  }
  refresh()
  const frames=new MutationObserver(refresh)
  frames.observe(paper,{childList:true})
  return ()=>{touch.disconnect();frames.disconnect()}
}
})()

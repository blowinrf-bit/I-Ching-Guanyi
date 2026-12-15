/* 六幅独立的原画排在一卷纸上。只卷纸，不拉伸笔触。 */
window.DragonSheet=function(canvas){
 const g=canvas.getContext('2d'), art=new Image()
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
 let loaded=false,last=[0,0],prev=-10,oldTime=0
 const poses=[
   [24,83,465,369,488,320],
   [498,105,554,352,650,331],
   [1086,10,423,463,470,306],
   [54,475,391,546,389,309],
   [321,551,733,355,710,300],
   [1060,483,475,479,512,306]
 ]
 // The two neighbouring brush strokes on the fourth and fifth plates interlock.
 const path=(points)=>{
   g.beginPath()
   for(let j=0;j<points.length;j+=2)j?g.lineTo(points[j],points[j+1]):g.moveTo(points[j],points[j+1])
   g.closePath();g.clip()
 }
 function frame(i,t){
   const [left,top,w,h,size,base]=poses[i],k=size/w
   g.save()
   g.translate(360-size/2,base-h*k/2);g.scale(k,k);g.translate(-left,-top)
   if(i===3)path([52,474,446,474,446,686,337,797,331,1024,52,1024])
   if(i===4)path([317,795,459,674,465,551,1054,551,1054,923,317,923])
   const part=(x,y,a,b,u=0,v=0)=>g.drawImage(art,x,y,a,b,x+u,y+v,a,b)
   if(i===0){
     // Bubbles surface one breath at a time while the dragon sleeps.
     part(24,189,206,263)
     part(230,215,259,237)
     part(64,93,320,64,calm?0:6*Math.sin(t*.75))
     for(let j=0;j<2;j++){
        const f=calm?(j?.19:.68):((t*.22+.18+j/2)%1)
        g.globalAlpha=Math.min(1,f*5,(1-f)*4)
        const dx=calm?0:Math.sin(f*5.6)*5
        if(!j)part(248,158,32,30,dx,40-62*f)
        else part(238,190,24,24,dx,11-59*f)
     }
   }else if(i===4){
     part(321,551,733,352,calm?0:6*Math.sin(t*.52),calm?0:-7*Math.sin(t*.97))
   }else{
     part(left,top,w,h)
   }
   g.restore()
 }
 function draw(y,t){
   last=[y,t]
   if(!loaded)return
   let factor=Math.min(2,Math.max(1,(canvas.clientWidth||720)*Math.min(devicePixelRatio||1,3)/720))
   const W=Math.round(720*factor),H=Math.round(620*factor)
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;prev=-10}
   if(y===prev&&t!==0&&Number.isInteger(y)&&(calm||(y!==0&&y!==4)||t-oldTime<.05))return
   oldTime=t;prev=y
   g.setTransform(W/720,0,0,H/620,0,0);g.clearRect(0,0,720,620)
   g.imageSmoothingQuality='high'
   // 初九在卷底，上九在卷首。往下拉时，高一爻的画从上方进入。
   for(let i=Math.floor(y);i<=Math.ceil(y);i++){
     const gap=y-i
     g.save();g.translate(0,gap*620)
     frame(i,t)
     g.restore()
   }
 }
 art.onload=()=>{loaded=true;draw(...last)}
 art.onerror=()=>{if(canvas.isConnected)canvas.insertAdjacentHTML('afterend','<a href="#read/1">读乾卦六爻</a>')}
 art.fetchPriority='high'
 art.src=Volume.asset('dragon.webp')
 return draw
}

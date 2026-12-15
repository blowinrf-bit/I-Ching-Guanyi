// Three hand-cut clumps share one rhizome. The impressions are textured once and kept independent.
window.drawRhizome=function(canvas){
 const W=1050,H=790,T=Math.max(1,Math.min(2,(canvas.clientWidth||780)*devicePixelRatio/850))
 const clamp=x=>Math.max(0,Math.min(1,x))
 let seed=1789
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 function board(w,h,el=document.createElement('canvas')){
   el.width=Math.round(w*T);el.height=Math.round(h*T)
   const ctx=el.getContext('2d')
   ctx.scale(T,T);ctx.lineCap=ctx.lineJoin='round'
   return ctx
 }
 const main=board(W,H,canvas)
 let c
 function cut(d,color,alpha=1){
   c.globalAlpha=alpha;c.fillStyle=color;c.fill(new Path2D(d));c.globalAlpha=1
 }
 function trace(d,color,w=2,alpha=1){
   c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d));c.globalAlpha=1
 }
 function pip(x,y,w,h,col,alpha=1,tilt=0){
    c.fillStyle=col;c.globalAlpha=alpha;c.beginPath();c.ellipse(x,y,w,h,tilt,0,Math.PI*2);c.fill();c.globalAlpha=1
 }
 const leaf='#73994f',deep='#326546',bud='#9cb555',gold='#d19a3e',ochre='#ad672b',paper='#fffbe7'
 function print(){
   const {width:w,height:h}=c.canvas
   const im=c.getImageData(0,0,w,h),v=im.data
   for(let i=0;i<v.length;i+=4)if(v[i+3]){
     let x=i/4%w,y=(i/4/w)|0
     const tooth=(r()+r()-1)*65+10*Math.sin(x*.17+y*.08)+6*Math.cos(y*.027)
     v[i]+=tooth;v[i+1]+=tooth;v[i+2]+=tooth
     v[i+3]*=tooth>38?.73-(tooth-38)*.015:.91+.045*Math.cos(x*.25+y*.09)
   }
   c.putImageData(im,0,0)
   return c.canvas
 }
 function drag(x,y,w,h,col,n){
   for(let j=0;j<n;j++){
     const a=r(),k=.03+r()*.17
     trace('M'+(x+a*w+r()*11)+' '+(y+a*h+r()*7)+'l'+w*k+' '+h*k,col,.6+r()*2,.3+r()*.64)
   }
 }
 c=board(W,H)
 cut('M100 630L262 616L277 620L480 601L530 607L636 601L735 605L935 589L864 618L725 627L699 625L443 648L287 641L202 647Z',gold,.74)
 cut('M192 638L467 610L737 610L848 599L759 617L382 630Z',ochre,.76)
 drag(204,620,599,-16,paper,16)
 trace('M129 642l129 -9m495 -3l122 -12',ochre,2.1)
 const soil=print()
 function head(x,y,a,s){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   // A single serrated edge gives the plumes their direction.
   cut('M-1 9L-19 -15L-29 -55L-24 -52L-30 -84L-21 -117L-17 -116L-10 -147L-4 -136L13 -173L12 -162L34 -189L33 -127L40 -139L36 -95L44 -97L34 -58L35 -68L29 -33L14 -13L16 -22Z',gold)
   cut('M0 1L-19 -42L-13 -39L-18 -93L-12 -82L0 -123L-1 -93L19 -150L6 -84L23 -108L7 -51Z',paper,.85)
   trace('M-1 6Q6 -75 27 -167M2 -38L-22 -74M9 -71L33 -114M16 -112L11 -132',ochre,2.1)
   drag(18,-136,-18,95,paper,11)
   c.restore()
 }
 function sprig(id){
   c=board(724,642);c.save();c.translate(360,610)
   const sign=id===0?-1:1
   c.scale(sign,1)
   let [x,y,angle,s]=[[56,-302,.21,.94],[33,-367,.23,1.09],[19,-309,.52,1]][id]
   trace('M3 0Q-46 -174 '+x+' '+y,deep,7)
   trace('M4 0Q-39 -170 '+(x+1)+' '+y,gold,2)
   head(x,y,angle,s)
   // Vary the cuts instead of repeating a single shape or tracing leaf veins.
   if(id===1){
     cut('M-2 6L-27 -81L-36 -165L-53 -233L-83 -292L-122 -360L-138 -432L-94 -369L-74 -350L-81 -353L-48 -313L-18 -249L-9 -213L-10 -218L-2 -157L-4 -122L8 -64Z',leaf)
     cut('M-1 4Q-59 -219 -183 -201L-212 -187L-169 -196L-122 -168L-99 -143L-48 -55Z',deep)
     cut('M3 6C15 -208 85 -256 163 -315L213 -397L203 -347L173 -292L104 -215L63 -136L65 -143L17 -8Z',deep)
     cut('M-12 0L-35 -66L-104 -146L-147 -154L-104 -128L-57 -52L-28 -2Z',bud)
     cut('M3 0L23 -78L64 -140L105 -164L144 -169L211 -140L236 -103L182 -127L146 -139L99 -125L74 -108L22 4Z',leaf)
     trace('M-5 -31Q-15 -198 -42 -272M26 -43Q66 -139 135 -151',paper,2.3)
     drag(-113,-364,73,139,paper,10)
     drag(74,-211,105,-125,paper,12)
   }else{
     c.scale(id===2?1:.92,id===2?.94:1.04)
     cut('M4 3L-30 -109L-48 -149L-91 -205L-141 -253L-149 -285L-162 -240L-138 -192L-117 -161L-78 -109L-35 -27L-16 1Z',leaf)
     cut('M-5 3L-12 -147L-43 -233L-38 -278L-10 -373L20 -255L18 -192L9 -121L12 -33Z',deep)
     cut('M-1 5L43 -97L124 -220L152 -251L212 -300L230 -333L225 -275L204 -251L128 -171L90 -96L16 8Z',leaf)
     cut('M13 3L47 -67L119 -119L153 -130L192 -123L225 -90L173 -103L136 -91L63 -44Z',bud)
     cut('M-4 8Q-62 -78 -157 -62Q-108 -98 -54 -71Q-22 -54 8 -4Z',deep)
     trace('M-9 -46Q-1 -199 -17 -283M32 -28L92 -136L133 -195',paper,2.7,.81)
     drag(-14,-275,15,156,paper,8)
     drag(178,-265,-65,91,paper,9)
   }
   c.restore();return print()
 }
 const sprigs=[0,1,2].map(sprig),anchors=[[281,616],[516,611],[772,600]]
 c=board(W,H)
 for(let [x,y] of anchors){
   c.save();c.translate(x,y-104)
   cut('M-25 -7L4 -11L28 0L18 22L1 44L-14 27Z',ochre)
   trace('M-8 2Q-23 42 -53 48L-69 68M9 0Q25 36 64 57L76 64M1 5Q6 66 -16 94M-9 15L-22 70L-48 86M15 27L34 76L54 87',ochre,4)
   trace('M-24 29L-59 21M-14 59L-41 63L-67 88M14 18L59 35M-5 79L4 83L8 96M24 61L28 83',gold,2.4)
   c.restore()
 }
 // A bright continuous stroke is the part of the image that explains 以其汇.
 const root='M278 512C323 607 432 484 478 549Q501 576 516 507Q557 579 645 536Q675 524 702 538Q751 585 772 496'
 trace(root,ochre,19)
 trace(root,gold,12)
 trace('M305 539Q330 554 379 537M556 536Q608 555 665 528M690 537Q728 560 750 536',paper,2.7)
 trace('M409 520l3 15M451 526l-3 16M584 533l-3 20M624 528l6 20',ochre,4.8)
 trace('M411 536l-11 27 6 24M628 547l23 17 -7 23M576 552l-1 23',ochre,3.3)
 const rhiz=print()
 return function draw(p,t=0,held=1){
   c=main;c.clearRect(0,0,W,H)
   c.globalAlpha=1-.84*p;c.drawImage(soil,0,0,W,H);c.globalAlpha=1
   if(p>0){
     c.save()
     c.globalAlpha=clamp((p-.11)*1.27)
     c.beginPath();c.rect(0,0,W,633);c.clip()
     c.drawImage(rhiz,0,104*(1-p),W,H);c.restore()
     for(let j=0;j<7;j++){
       const a=j%3
       pip(anchors[a][0]+Math.cos(99*j)*110*p,anchors[a][1]-68*p+(j%8)*p*p*22,2+j%4,1+j%3,ochre,4*p*(1-p),j+t)
     }
   }
   for(let j of [0,2,1]){
     const [x,y]=anchors[j],delay=held===j?0:.1+Math.abs(j-held)*.055
     let rise=clamp((p-delay)/(1-delay))
     c.save();c.translate(x,y-104*rise)
     c.rotate([-.17,0,.14][j]+.014*Math.sin(t*1.14+j)+.006*Math.sin(2*t-j)+(held===j?0:Math.sin(18*p+j)*.039*Math.sin(Math.PI*p)))
     let k=[.72,1,.81][j]
     c.scale(k,k*(1-p*(j===1?.178:.035)));c.drawImage(sprigs[j],-360,-610,724,642);c.restore()
   }
 }
}

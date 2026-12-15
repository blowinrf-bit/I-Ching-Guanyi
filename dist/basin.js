/* A layer of silt on a transparent, square canvas. All coordinates below are
   relative to a 1000-unit square. The underlying illustration is never sampled. */
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const instances=new WeakMap();
  let cachedPatch,cachedTip;
  const cap = x => Math.max(0, Math.min(1, x));
  const smooth = x => x*x*(3-2*x);
  function sheet(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    return c;
  }
  function randomSeries(seed) {
    return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  }
  function edge(t) {
    return 333 + 5*Math.sin(t*3-.5) + 4*Math.cos(t*7) +
      3.7*Math.sin(t*12+1) + 2*Math.sin(23*t-.8) + Math.sin(41*t+1);
  }
  function pigment() {
    // A small periodic grid supplies the broad washes, dry edges and fibres.
    const random=randomSeries(86821);
    const cells=Float32Array.from({length:65536},()=>random()*2-1);
    function noise(x,y) {
      const i=Math.floor(x), j=Math.floor(y);
      const a=smooth(x-i), b=smooth(y-j);
      const k=(i+256*j)&65535;
      return (1-b)*((1-a)*cells[k]+a*cells[(k+1)&65535])+
        b*((1-a)*cells[(k+256)&65535]+a*cells[(k+257)&65535]);
    }
    const N=512, c=sheet(N), p=c.getContext('2d');
    const data=p.createImageData(N,N), pixels=data.data;
    for(let j=0;j<N;j++) {
      const y=(j-(N-1)/2)*700/N;
      for(let i=0;i<N;i++) {
        const x=(i-(N-1)/2)*700/N, r=Math.sqrt(x*x+y*y);
        if (r>349)continue;
        const h=noise(i*.065,j*.1), g=random()-.5;
        const rim=r<306 ? 33 : edge(Math.atan2(y,x))-r + h*4 + 3*g + noise(i*.37,j*.5)*2;
        if(rim<=-1)continue;
        const a=x+35*noise(x/120,y/95)+h*3;
        const b=y+15*noise(x/57,y/73)+29*noise(x/167,y/192);
        const wash=.58*noise(a/128,b/91)+.29*noise(a/68,b/39)+.13*noise(i/39,j/7);
        const olive=smooth(cap((noise(a/193+46,b/145)-.17)*1.45));
        const clay=smooth(cap((noise(a/86,b/91+17)-.39)*2));
        const fibre=noise(i*.19,j*.6);
        const tooth=13*g+4*fibre+4*h+(random()>.985?26:0);
        const v=27*wash+tooth+Math.min(11,Math.max(0,(r-260)*.13))-Math.max(0,6-rim)*2;
        const k=(i+j*N)*4;
        pixels[k]=195+v-33*olive+5*clay;
        pixels[k+1]=165+v-15*olive-17*clay;
        pixels[k+2]=121+v-22*olive-20*clay;
        pixels[k+3]=255*cap((rim+1)*.25)*cap(.966+h*.018+g*.056-.13*Math.exp(-Math.abs(rim)/17));
      }
    }
    p.putImageData(data,0,0);
    p.setTransform(N/700,0,0,N/700,N/2,N/2);
    p.globalCompositeOperation='source-atop';
    // Thin strands washed loose from the rag paper.
    for(let i=0;i<2850;i++) {
      const angle=tau*random(), r=345*Math.sqrt(random());
      const x=r*Math.cos(angle),y=r*Math.sin(angle);
      const a=angle+1.57+(random()-.5)*1.64, len=.6+random()**4*11;
      p.beginPath();p.moveTo(x,y);
      p.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);
      p.strokeStyle=random()<.6?'rgba(255,242,200,.35)':'rgba(100,64,36,.29)';
      p.lineWidth=.47+random()**3*1.57;p.stroke();
    }
    for(const [x,y,w,h] of [[-124,-155,73,10],[88,36,59,7],[34,209,80,12],[-242,75,35,6],[162,-142,31,4]]) {
      for(let k=0;k<3;k++){
        p.strokeStyle=k===1?'rgba(255,251,224,.80)':'rgba(255,246,214,.55)';
        p.lineWidth=k===1?2.3:1.55; p.lineCap='round';
        p.beginPath();
        const start=random()*1.1+k*2.5;
        for(let t=start;t<start+2.7;t+=.07){
          const u=x+(w+k*7)*Math.cos(t),v=y+(h+k*4)*Math.sin(t);
          p.lineTo(u, v+1.5*Math.sin(t*3.7)+random()*.9);
        }
        p.stroke();
      }
    }
    return c;
  }
  function brush() {
    const c=sheet(192), ctx=c.getContext('2d');
    const img=ctx.createImageData(192,192), random=randomSeries(541);
    for(let y=-96;y<96;y++)for(let x=-96;x<96;x++){
      const t=Math.atan2(y,x);
      const dist=Math.hypot(x,y)+1.7*Math.sin(5*t)+1.5*Math.sin(13*t)+random()*5;
      img.data[((y+96)*192+x+96)*4+3]=255*smooth(cap((95-dist)/24));
    }
    ctx.putImageData(img,0,0);return c;
  }
  window.silt=function silt(canvas,done) {
    instances.get(canvas)?.();
    const S=Math.min(1400,Math.max(640,Math.round((canvas.clientWidth||650)*(window.devicePixelRatio||1))));
    canvas.width=canvas.height=S;
    const ctx=canvas.getContext('2d'), clay=sheet(S), ink=clay.getContext('2d');
    const patch=cachedPatch||=pigment(), tip=cachedTip||=brush(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    ink.setTransform(S/1000,0,0,S/1000,0,0);
    ink.drawImage(patch,150,150,700,700);
    ink.globalCompositeOperation='destination-out';
    ctx.setTransform(S/1000,0,0,S/1000,0,0);
    const points=[];
    for(let y=168;y<=832;y+=7)for(let x=168;x<=832;x+=7){
      if(Math.hypot(x-500,y-500)<edge(Math.atan2(y-500,x-500)))points.push([x,y]);
    }
    const area=points.length, waves=[];
    let hand=null, ending=null, dead=false, frame=0;
    function coords(e){
      const b=canvas.getBoundingClientRect();
      return [(e.clientX-b.left)/b.width*1000,(e.clientY-b.top)/b.height*1000];
    }
    function clean(){
      if(dead)return;
      dead=true;cancelAnimationFrame(frame);
      instances.delete(canvas);
      for(const [type,fn] of bindings)canvas.removeEventListener(type,fn);
      release();ctx.clearRect(0,0,1000,1000);
    }
    function tick(now){
      frame=0;
      if(dead)return;
      const fade=ending===null?0:smooth(cap((now-ending)/(reduced?95:535)));
      if(fade===1){clean(); done?.();return;}
      ctx.clearRect(0,0,1000,1000);
      ctx.globalAlpha=1-fade;
      ctx.drawImage(clay,0,0,1000,1000);
      if(waves.length) {
        ctx.save();
        ctx.beginPath();ctx.arc(500,500,347,0,tau);ctx.clip();
        ctx.lineCap='round';
        for(let i=waves.length-1;i>=0;i--){
          const w=waves[i], t=cap((now-w.time)/490);
          if(t===1){waves.splice(i,1);continue;}
          const r=w.r*(.47+1.05*(1-(1-t)**2));
          ctx.globalAlpha=(1-fade)*(1-t)*.85;
          ctx.lineWidth=2.6-t;ctx.strokeStyle='#fff6d6';
          ctx.beginPath();ctx.ellipse(w.x,w.y,r,.71*r,0,.34,2.84);ctx.stroke();
          ctx.beginPath();ctx.ellipse(w.x,w.y,r*.75,.53*r,0,3.61,5.94);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.globalAlpha=1;
      if(ending!==null||waves.length)frame=requestAnimationFrame(tick);
    }
    function stamp(x,y,r) {
      // Estimate coverage in a sparse mask, without reading the display surface.
      const size=r*1.2;
      ink.drawImage(tip,x-size,y-size,2*size,2*size);
      const rr=r*r;
      for(let i=points.length-1;i>=0;i--){
        const p=points[i];
        if((p[0]-x)**2+(p[1]-y)**2<rr){
          points[i]=points[points.length-1];points.pop();
        }
      }
    }
    function update(x,y,r) {
      const now=performance.now();
      if(!reduced && (!waves.length||now-waves[waves.length-1].time>85))waves.push({x,y,r,time:now});
      if(points.length<=area*.80){
        ending=now;release();
      }
      if(!frame)frame=requestAnimationFrame(tick);
    }
    function release(){
      const h=hand;hand=null;
      if(h && canvas.hasPointerCapture(h.id))canvas.releasePointerCapture(h.id);
    }
    function down(e){
      if(ending!==null||hand||e.button!==0)return;
      const [x,y]=coords(e);
      if(Math.hypot(x-500,y-500)>350)return;
      hand={id:e.pointerId,x,y,path:0,start:points.length};
      canvas.setPointerCapture(e.pointerId);
      stamp(x,y,58);update(x,y,68);
    }
    function move(e){
      if(!hand||hand.id!==e.pointerId)return;
      const [x,y]=coords(e), dx=x-hand.x,dy=y-hand.y,d=Math.hypot(dx,dy);
      if(d<3)return;
      const n=Math.min(80,Math.ceil(d/21));
      for(let j=1;j<=n;j++)stamp(hand.x+dx*j/n,hand.y+dy*j/n,62);
      hand.x=x;hand.y=y;hand.path+=d;
      update(x,y,55);
    }
    function up(e){
      if(!hand||hand.id!==e.pointerId)return;
      const {x,y,path,start}=hand;
      release();
      // Each tap exposes another patch even when the same spot is tapped.
      if(path<38 && e.type==='pointerup') {
        const bins=new Uint16Array(130);
        for (const p of points) {
          const d=Math.sqrt((p[0]-x)**2+(p[1]-y)**2);
          if(d<258)bins[Math.floor(d/2)]++;
        }
        let r=0, total=start-points.length;
        while(total<area*.072 && r<258){total+=bins[r/2];r+=2;}
        if(r)stamp(x,y,r);
        update(x,y,r);
      }
    }
    const bindings=[['pointerdown',down],['pointermove',move],['pointerup',up],
      ['pointercancel',up],['lostpointercapture',up]];
    for(const [type,fn] of bindings)canvas.addEventListener(type,fn);
    instances.set(canvas,clean);
    tick(performance.now());
    return clean;
  };
})();

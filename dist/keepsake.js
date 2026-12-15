/* 观易 · 六爻行迹。沿中缝自下而上，各场只借同位的一爻。 */
(() => {
  'use strict';
  const W=1500, H=2100, mid=W/2;
  const ink='#293d38', vermilion='#a7442f', stone='#68695c', straw='#beaa87';
  const trigrams={'111':'天','110':'泽','101':'火','100':'雷','011':'风','010':'水','001':'山','000':'地'};
  const digit='〇一二三四五六七八九';
  const count=n=>n<10?digit[n]:(n>=20?digit[Math.floor(n/10)]:'')+'十'+(n%10?digit[n%10]:'');
  const family='"Song","Songti SC","STSong","SimSun",serif';
  function full(g) {
    const upper=trigrams[g.bits.slice(3)], lower=trigrams[g.bits.slice(0,3)];
    return upper===lower?g.name+'为'+upper:upper+lower+g.name;
  }
  function excerpt(text) {
    // Keep contiguous clauses. Do not invent an ending or cut a two-part image
    // midway through a phrase. Rare extension characters may not be in Song.
    const s=text.trim();
    const pair={'𦈡有衣袽，终日戒。':'终日戒。','系用徽𬙊，寘于丛棘，三岁不得，凶。':'寘于丛棘，三岁不得'};
    if(pair[s])return pair[s];
    const chunks=s.match(/[^，。；！？、]+[，。；！？、]?/gu)||[s];
    let result='';
    for(const phrase of chunks){
      const trial=result+phrase;
      if(result&&[...trial].length>12)break;
      result=trial;
      if(/[。！？]$/u.test(result)&&[...result].length>=5)break;
    }
    return result.replace(/[，、；]$/u,'');
  }
  function paper(ctx,seed) {
    const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    ctx.fillStyle='#fcfaf2';
    ctx.fillRect(0,0,W,H);
    const tile=document.createElement('canvas');tile.width=477;tile.height=511;
    const t=tile.getContext('2d'),data=t.createImageData(tile.width,tile.height);
    for(let i=0;i<data.data.length;i+=4){
      const light=rand()>.6;
      data.data[i]=light?255:103;data.data[i+1]=light?255:82;data.data[i+2]=light?241:58;
      data.data[i+3]=rand()*(light?38:10);
    }
    t.putImageData(data,0,0);
    ctx.fillStyle=ctx.createPattern(tile,'repeat');
    ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.lineWidth=1;
    for(let i=0;i<4400;i++){
      const x=W*rand(),y=H*rand(),d=3+rand()**3*20,dy=rand()*7-3.5;
      ctx.strokeStyle=rand()<.72?'rgba(136,109,70,.052)':'rgba(255,255,255,.45)';
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+d*.53,y+dy*.5+rand()*3-1.5,x+d,y+dy);ctx.stroke();
    }
    ctx.restore();
  }
  function seal(ctx,x,y) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.052);ctx.scale(1.43,1.43);
    ctx.fillStyle=vermilion;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.fill(new Path2D('M2 3Q3 1 12 2L38 1q5 0 4 8l1 29q-1 5-8 4L5 43Q1 43 2 36L1 10Z'));
    ctx.strokeStyle='#fcf9ee';ctx.lineWidth=2.05;
    ctx.stroke(new Path2D('M8 7l27-.4-.1 12-27 .5Z M8 13l26-.6 M14 19q-3 6-8 8M11 24l25-1-.5 13-5 1M18 24Q15 33 7 36M26 24q-2 9-10 13M33 24q-1 8-7 13'));
    ctx.restore();
  }
  function line(ctx,x,y,width,weight,bit,color) {
    const start=x-width/2, cut=width*.088;
    ctx.fillStyle=color;
    if(bit==='1')ctx.fillRect(start,y-weight/2,width,weight);
    else {
      ctx.fillRect(start,y-weight/2,width/2-cut,weight);
      ctx.fillRect(x+cut,y-weight/2,width/2-cut,weight);
    }
  }
  function text(ctx,s,x,y,size,color,align='left',spacing=0,face=family,max=Infinity) {
    ctx.save();
    ctx.font=size+'px '+face;
    ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=color;
    const letters=[...s], widths=letters.map(c=>ctx.measureText(c).width);
    const w=widths.reduce((a,b)=>a+b,0)+(letters.length-1)*spacing;
    const ratio=Math.min(1,max/w);
    ctx.translate(x,y);ctx.scale(ratio,ratio);
    let at=align==='center'?-w/2:align==='right'?-w:0;
    const metric=ctx.measureText('田');
    const shift=(metric.actualBoundingBoxAscent-metric.actualBoundingBoxDescent)*.5;
    letters.forEach((ch,k)=>{ctx.fillText(ch,at,shift);at+=widths[k]+spacing;});
    ctx.restore();
  }
  function dot(ctx,x,y,r,color) {
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=color;ctx.fill();
  }
  function rule(ctx,x1,y1,x2,y2,col=straw,weight=1.4) {
    ctx.strokeStyle=col;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  window.keepsake=async function keepsake(route) {
    if(!Array.isArray(route)||route.length!==6||route.some(n=>!Number.isInteger(n)||n<1||n>64))throw new RangeError('六爻行迹需要六个卦序。');
    const items=route.map((n,i)=>{
      const h=window.BOOK[n-1];
      return {h,verse:h.yao[i],bit:h.bits[i],y:1785-i*232};
    });
    const bits=items.map(o=>o.bit).join('');
    const result=window.BOOK.find(h=>h.bits===bits);
    const names=full(result);
    const seed=route.reduce((s,n)=>(Math.imul(s,67)+n)>>>0,876);
    const copies=items.map(({h,verse})=>h.name+verse.label+excerpt(verse.text)).join('');
    if(document.fonts)await Promise.allSettled([
      document.fonts.load('48px Song',names+copies+'六爻行迹自下而上各借一爻周易爻辞节录第卦'),
      document.fonts.load('58px pen','观易万物有辞')
    ]);
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    canvas.setAttribute('aria-label','观易 · 万物有辞，六爻行迹，'+names+'。'+items.map(({h,verse})=>h.name+verse.label+'，'+excerpt(verse.text)).join('；'));
    const ctx=canvas.getContext('2d');
    paper(ctx,seed);
    seal(ctx,102,89);
    text(ctx,'观易',185,119,61,ink,'left',4,'pen,'+family);
    dot(ctx,333,119,4.8,vermilion);
    text(ctx,'万物有辞',360,119,49,ink,'left',6,'pen,'+family);
    text(ctx,'六爻行迹',1396,119,38,stone,'right',15);
    rule(ctx,104,190,1396,190);
    // Conventional name, with the newly composed six lines beside it.
    const titleSize=128, titleWidth=names.length*titleSize+(names.length-1)*14;
    const left=(W-titleWidth-200)/2;
    for(let j=0;j<6;j++)line(ctx,left+65,340+(2.5-j)*21,130,12,bits[j],ink);
    text(ctx,names,left+200,340,titleSize,ink,'left',14);
    const ordinal='第'+count(result.num)+'卦';
    text(ctx,ordinal,mid,474,32,vermilion,'center',9);
    const half=ordinal.length*20+27;
    rule(ctx,mid-half-64,474,mid-half,474);
    rule(ctx,mid+half,474,mid+half+64,474);
    // Opposite pages across a single binding thread, first line at the foot.
    for(let j=0;j<5;j++)rule(ctx,mid,items[j].y-36,mid,items[j+1].y+36,'#d2c6ab',1.5);
    for(let j=0;j<6;j++){
      const {h,verse,bit,y}=items[j], side=j%2?1:-1;
      const align=side>0?'left':'right';
      const size=302, cx=mid-side*258;
      ctx.save();
      try {await window.Folio.stamp(ctx,h.num,cx-size/2,y-size/2,size);}
      finally {ctx.restore();}
      line(ctx,mid,y,76,10,bit,vermilion);
      const tx=mid+side*92;
      const label=h.name+' · '+verse.label;
      text(ctx,label,tx,y-44,36,vermilion,align,4);
      text(ctx,excerpt(verse.text),tx,y+34,49,ink,align,1.3,family,572);
    }
    rule(ctx,104,1950,1396,1950);
    text(ctx,'自下而上，各借一爻。',104,2010,32,stone,'left',4);
    text(ctx,'《周易》爻辞节录',1396,2010,32,stone,'right',4);
    return canvas;
  };
})();

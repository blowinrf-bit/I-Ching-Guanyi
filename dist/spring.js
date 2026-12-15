/* 观易 · 万物有辞 / 井上
   A miniature acoustic score. It samples no recordings and makes no network requests. */
(() => {
  'use strict';
  const R = 24000, tau = 2 * Math.PI, rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (v,a,b) => Math.max(a, Math.min(b, Number(v) || 0));
  const hz = n => 146.8324 * [1,9/8,5/4,3/2,5/3][(n%5+5)%5] * 2**Math.floor(n/5);
  let ac, master, hall, returns, wind, water, enabled=false, awake=false, book=false, stage=0;
  let hush, lastNote=-1, lastPour=-1, lastPage=-1, lastDrop=-1, passage=0;
  const samples = new Map(), voices = new Set(), cues = new Set(), notes = new Set(), room = new Set();

  function later(set, s, fn) {
    const id = setTimeout(() => {set.delete(id); if (awake) fn();}, s*1000);
    set.add(id);
  }
  function cancel(set) {for (const id of set) clearTimeout(id); set.clear();}
  function gain(dest, volume=1) {
    const g=ac.createGain(); g.gain.value=volume; g.connect(dest); return g;
  }
  function fade(g, volume, life=.54) {
    g.gain.cancelScheduledValues(ac.currentTime);
    g.gain.setTargetAtTime(volume,ac.currentTime,life);
  }
  function filter(dest,type,f,q=.65) {
    const g=ac.createBiquadFilter(); g.type=type; g.frequency.value=f; g.Q.value=q;
    g.connect(dest); return g;
  }
  function play(buffer, volume, send=.45, pan=0, rate=1, bend=0) {
    if (!awake || volume<=0 || voices.size>=32) return;
    const source=ac.createBufferSource(), dry=gain(master,volume), wet=gain(hall,volume*send);
    const pos=ac.createStereoPanner?.(), t=ac.currentTime+.003;
    if (pos) {source.connect(pos); pos.pan.value=pan;}
    (pos || source).connect(dry); (pos || source).connect(wet);
    source.buffer=buffer; source.playbackRate.value=rate;
    if (bend) {
      const d=source.detune;
      d.setValueAtTime(5,t); d.setTargetAtTime(0,t+.004,.045);
      d.setTargetAtTime(bend,t+.22,.137); d.setTargetAtTime(-4,t+.6,.16);
      d.setTargetAtTime(2,t+.97,.12); d.setTargetAtTime(0,t+1.26,.15);
    }
    voices.add(source);
    source.onended=()=>{voices.delete(source);source.disconnect();pos?.disconnect();dry.disconnect();wet.disconnect();};
    source.start(t);
  }
  function sound(key, seconds, write) {
    if (samples.has(key)) return samples.get(key);
    const buf=ac.createBuffer(1,Math.ceil(seconds*R),R), b=buf.getChannelData(0);
    write(b);
    let peak=.001;
    for (let i=0; i<b.length; i++) {
      b[i]*=Math.min(1,i/15,(b.length-1-i)/300);
      peak=Math.max(peak,Math.abs(b[i]));
    }
    for (let i=0; i<b.length; i++) b[i]/=peak;
    samples.set(key,buf);
    return buf;
  }
  // A damped resonator with optional rising pitch for bubbles leaving the surface.
  function mode(b,at,f,amp,life,lift=0,attack=.00065) {
    const start=Math.round(at*R), end=Math.min(b.length-start,Math.ceil(R*life*6.8));
    const decay=Math.exp(-1/(R*life)), drift=Math.exp(-1/(R*life*.89));
    let phase=0, delta=1;
    for(let i=0;i<end;i++) {
      phase+=tau*f/R*(1+lift*(1-delta));
      b[start+i]+=Math.sin(phase)*amp*Math.min(i/(attack*R),1);
      delta*=drift; amp*=decay;
    }
  }
  // Noise grains with independent bandwidth, attack and decay.
  function brush(b,at,life,amp,hi,lo,attack=.0016) {
    const k=Math.round(at*R), end=Math.min(b.length-k, Math.ceil(R*life*6.4));
    const decay=Math.exp(-1/(R*life));
    let a=0,d=0;
    for (let i=0;i<end;i++) {
      a+=hi*(rand(-1,1)-a); d+=lo*(a-d);
      b[k+i]+=(a-d)*amp*Math.min(1,i/(R*attack));
      amp*=decay;
    }
  }
  function spray(b,at,amp,speed=1) {
    const pitch=rand(575,910)*speed;
    brush(b,at,.009,amp*.54,.88,.28,.0004);
    mode(b,at+.002,178*speed,.4*amp,.024,-.13);
    mode(b,at+.004,386*speed,.18*amp,.013,.29);
    mode(b,at+.015,pitch,amp,.021,.57,.002);
    mode(b,at+.015,pitch*1.98,amp*.15,.012,.48);
    mode(b,at+.033,pitch*.61,amp*.37,.033,.16,.005);
    brush(b,at+.032,.043,amp*.29,.48,.13);
    for(let i=0;i<7;i++) {
      mode(b,at+rand(.045,.14),rand(1040,3540),amp*rand(.012,.082),rand(.004,.012),rand(.13,.5));
    }
  }
  function drop(strength=1) {
    if (!awake || ac.currentTime-lastDrop<.105) return;
    lastDrop=ac.currentTime;
    const v=clamp(strength,0,1.5), n=Math.floor(rand(0,5));
    const b=sound('d'+n,.66,out=>{
      spray(out,0,1,.85+n*.07);
      if (n%2===0) spray(out,rand(.12,.23),.18,1.43);
    });
    play(b,.315*v,1.1,rand(-.32,.32),rand(.91,1.02)*(1.09-.15*v+.04*stage));
  }
  function pot(v=.12,rate=1) {
    const b=sound('pot',1.83,out=>{
      brush(out,0,.008,.43,.94,.21,.00036);
      for(const [f,a,l] of [[247,.49,.063],[496,.92,.24],[512,.29,.124],[938,.46,.17],
        [1320,.21,.135],[1837,.26,.1],[2540,.17,.036],[3571,.098,.029]]) mode(out,0,f,a,l);
    });
    play(b,v,.57,-.14,rate*rand(.99,1.018));
  }
  function ripple(v=.15,rate=1) {
    const b=sound('swirl',1.46,out=>{
      for(let i=0;i<90;i++) {
        const t=rand(.001,.94), a=Math.sin(t*3.23)**2*.34 + .72*Math.exp(-3*t);
        mode(out,t,rand(205,1730),a*rand(.04,.42),rand(.008,.037),rand(.03,.43));
        brush(out,t,.045,.21*a,.63,.08,.006);
      }
      brush(out,.01,.28,.62,.15,.041,.069);
    });
    play(b,v,.65,rand(-.27,.28),rate*rand(.9,1.08));
  }
  function paper() {
    if(!awake || ac.currentTime-lastPage<.19)return;
    lastPage=ac.currentTime;
    const b=sound('p'+Math.floor(rand(0,3)),.76,out=>{
      // A sheet bends, releases at its edge, and settles flat.
      brush(out,0,.057,.34,.8,.31,.012);
      brush(out,.04,.15,.86,.32,.072,.109);
      for(let i=0;i<86;i++){
        const t=rand(.03,.325);
        brush(out,t,rand(.001,.007),rand(.06,.29),rand(.47,.99),.16,.0005);
      }
      brush(out,.27,.043,.72,.72,.13,.008);
      brush(out,.265,.063,1.12,.18,.034,.004);
      mode(out,.27,143,.16,.036,-.18,.003);
    });
    play(b,.142,.12,rand(-.25,.15),rand(.84,1.13));
  }
  function bird() {
    const which=Math.random()<.5;
    const b=sound(which?'warbler':'reply',1.63,out=>{
      const calls=which?[[0,.14,1680,690,-340],[.18,.081,2260,-320,440],[.392,.22,1900,310,-650],[.919,.215,1720,650,240]]
        :[[0,.25,1650,140,410],[.32,.123,2200,-400,-310],[.49,.181,1890,370,-590]];
      for(const [t,len,f,slope,curve] of calls) {
        let phase=0;
        for(let j=0;j<len*R;j++){
          const u=j/(len*R), a=Math.sin(Math.PI*u)**1.7;
          phase+=tau/R*(f+slope*u+curve*4*u*(1-u)+32*Math.sin(12*tau*j/R));
          out[Math.round(t*R)+j]+=a*(Math.sin(phase)+.114*Math.sin(phase*2)+rand(-.038,.038));
        }
      }
    });
    play(b,rand(.016,.034),.97,which? .61:-.59,rand(.85,1.05));
  }
  // An initial displacement at a plucking point, heard through a wooden body.
  // The two polarisations of a string decay and detune at different rates.
  function sample(n, harmonic) {
    const key = 2 * n + Number(harmonic);
    if (samples.has(key)) return samples.get(key);
    const sr = 24000, f = hz(n);
    const size = Math.round(sr * Math.min(6.6, 5.6 * (220 / f) ** .24));
    const buf = ac.createBuffer(1, size, sr), out = buf.getChannelData(0);
    function mode(freq, amp, life, phase) {
      const w = tau * freq / sr, decay = Math.exp(-1 / (life * sr));
      const a = 2 * decay * Math.cos(w), b = decay * decay;
      let m0 = amp * Math.sin(phase - w) / decay, m1 = amp * Math.sin(phase);
      const stop = Math.min(size, Math.ceil(7 * life * sr));
      for (let i = 0; i < stop; ++i) {
        out[i] += m1;
        const next = a * m1 - b * m0;
        m0 = m1; m1 = next;
      }
    }
    const p = harmonic ? .32 : .178 + .012 * Math.sin(n);
    const stiffness = harmonic ? .00002 : .000066;
    for (let k = 1; k <= 23; ++k) {
      const freq = f * k * Math.sqrt(1 + stiffness * (k * k - 1));
      if (freq > 6500) break;
      const bridge = 1 + .25 * Math.sin(freq * .011) + .13 * Math.cos(freq * .025);
      const brightness = harmonic ? 1.86 : 1.25;
      const amp = Math.sin(p * k * Math.PI) / (k ** brightness) * bridge;
      const life = (harmonic ? 1.5 : 1.1) * (210 / f) ** .2 / (1 + .088 * (k - 1) ** 1.54);
      mode(freq, amp, life, k * .05);
      if (k < 6) mode(freq * 1.00165, amp * .16, life * 1.25, 1.7 + k * .41);
    }
    // Brief body resonances and a brushed, band-limited contact at the bridge.
    for (const [freq, amp, life] of [[174,.13,.070],[307,.09,.045],[535,.055,.034],[922,.04,.014]]) {
      mode(freq, amp * (harmonic ? .24 : 1), life, freq * .003);
    }
    let peak = .001, air = 0, low = 0, gain = harmonic ? .036 : .095;
    const damp = Math.exp(-1 / (sr * .014));
    for (let i = 0; i < size; ++i) {
      if (i < 2800) {
        air += .42 * (rand(-1, 1) - air);
        low += .11 * (air - low);
        out[i] += (air - low) * gain;
        gain *= damp;
      }
      out[i] *= Math.min(1, i / (harmonic ? 165 : 96), (size - 1 - i) / 2400);
      peak = Math.max(peak, Math.abs(out[i]));
    }
    for (let i = 0; i < size; ++i) out[i] /= peak;
    samples.set(key, buf);
    return buf;
  }


  // Independent depth reflections. A returning ripple grows wider at each bounce.
  function well() {
    const sr=ac.sampleRate, ir=ac.createBuffer(2,Math.ceil(3.42*sr),sr);
    for(let ch=0;ch<2;ch++){
      const out=ir.getChannelData(ch);
      let a=0;
      for(let j=0;j<out.length;j++){
        const t=j/sr;
        a+=(1-Math.exp(-tau*3450/sr/(1+2*t)))*(rand(-1,1)-a);
        out[j]=a*.040*Math.sqrt(48000/sr)*Math.exp(-1.92*t)*clamp((t-.017)*22,0,1);
      }
      const taps=[[.013,.31],[.027,.16],[.051,-.2],[.096,.49],[.111,.19],[.188,.34],
        [.283,-.23],[.39,.16],[.49,.13],[.589,.085],[.705,.06],[.855,-.042],[1.028,.022]];
      for(const [t,v] of taps){
        const j=Math.round((t+ch*.0016+rand(-.002,.002))*sr);
        const s=1-Math.exp(-tau*5100/sr/(1+4*t));
        let amp=v*s;
        for(let k=0;k<80;k++){out[j+k]+=amp; amp*=1-s;}
        for(let k=0;k<130;k++)out[j+Math.floor(rand(.0004,.004+t*.064)*sr)]+=rand(-.044,.044)*v;
      }
    }
    returns=gain(master,.96);
    hall=ac.createConvolver();hall.normalize=false;hall.buffer=ir;
    hall.connect(filter(filter(returns,'highpass',140),'lowpass',5660));
  }
  function ambience() {
    // Two stereo loops with independent periods so the shore and wind drift apart.
    for(let stream=0;stream<2;stream++){
      const buf=ac.createBuffer(2,R*(stream?7:11),R), node=ac.createBufferSource();
      for(let ch=0;ch<2;ch++){
        const b=buf.getChannelData(ch);
        for(let i=0;i<b.length;i++){
          const t=i/b.length*tau;
          b[i]=rand(-1,1)*(.62+.18*Math.sin(2*t+ch)+.092*Math.cos(5*t-ch*.52));
        }
        if(stream) {
          for(let j=0;j<176;j++){
            mode(b,rand(.02,6.8),rand(380,2800),rand(.02,.09),rand(.005,.024),rand(.03,.27));
          }
        } else {
          for(let j=0;j<63;j++){
            const t=rand(.2,9.88);
            for(let k=0;k<14;k++)brush(b,t+rand(0,.34),rand(.004,.024),rand(.035,.135),.81,.32,.004);
          }
        }
      }
      node.loop=true;node.buffer=buf;
      if(stream){
        water=gain(master,0);
        node.connect(filter(filter(water,'lowpass',3290),'highpass',424));
      }else{
        wind=gain(master,0);
        node.connect(filter(filter(wind,'lowpass',920),'highpass',175));
        node.connect(filter(gain(wind,.235),'bandpass',3430,1.44));
      }
      node.start();
    }
  }
  function tune() {
    if(!awake) return;
    fade(returns,book? .31:1.04-stage*.108,.4);
    fade(wind,book? .041:.022+stage*.0036);
    fade(water,book? .0038:.0016+stage*stage*.00108);
  }
  function create(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    ac=new Audio();
    const limiter=ac.createWaveShaper();
    limiter.curve=Float32Array.from({length:2049},(_,i)=>.49*Math.tanh((i/1024-1)/.49));
    limiter.connect(ac.destination);master=gain(filter(limiter,'highpass',68),0);
    well();ambience();
    ac.addEventListener('statechange',()=>{
      if(ac.state==='running')start();
      else if(awake)stop();
    });
    return true;
  }
  function pluck(n,v,glide=0,pan=0) {
    play(sample(n,n>=5),v,.57,pan,rand(.9993,1.0007),glide);
  }
  // The opening figure D – A – E returns in altered registers through the book.
  const sayings=[
    [0,3,6],[5,7,8],[8,6,3],[-2,0,2],[2,3,5],[3,6,4],[1,5,3],
    [4,7,5],[7,5,2],[3,2,0],[0,5,4],[1,3,0]
  ];
  function say(i,volume) {
    const [n,m,l]=sayings[i], space=[.63,.32,.84,.51,.28,.66][i%6];
    pluck(n,volume,0,-.2);
    later(notes,space,()=>pluck(m,volume*.84,i%2?0:23,.17));
    later(notes,space+rand(.82,1.35),()=>pluck(l,volume*.74,0,.04));
  }
  function motif(i) {
    if(!awake)return;
    cancel(notes);
    const n=Math.trunc(clamp(i,0,11));
    const begin=()=>{lastNote=ac.currentTime;say(n,.179);};
    if(ac.currentTime-lastNote<.4)later(notes,.23,begin);
    else begin();
    score(8);
  }
  function score(hold){
    cancel(room);
    function space(){
      if(book) {
        if(Math.random()<.43)bird();
      } else if(stage>=4&&Math.random()<.57)bird();
      else if(stage<3||Math.random()<.55)drop(rand(.38,.65));
      else ripple(.066,.92);
      later(room,rand(8.7,17.4),space);
    }
    function phrase(){
      cancel(notes);
      const cycle=book?[6,2,3,10,8,1,9]:stage<3?[0,9,3,11]:[0,5,2,8,10,11];
      say(cycle[passage++%cycle.length],rand(.099,.147));
      later(room,rand(12,18.6),phrase);
    }
    later(room,hold*.54+rand(1.3,3.7),space);
    later(room,hold+rand(2.8,5.9),phrase);
  }
  function enter(){
    cancel(cues);cancel(notes);
    if(book){paper();score(3.7);return;}
    if(stage===0){
      later(cues,.08,()=>drop(.93));later(cues,1.83,()=>drop(.29));
    }else if(stage===1){
      ripple(.118,.86);later(cues,.65,()=>drop(.59));
    }else if(stage===2){
      pot(.127,.93);later(cues,.47,()=>drop(.72));
    }else if(stage===3){
      pot(.139,1.18);later(cues,.215,()=>pot(.075,.82));
      later(cues,.63,()=>ripple(.119));
    }else if(stage===4){
      ripple(.147,1.07);later(cues,.82,()=>bird());
    }else{
      ripple(.165);later(cues,1.59,()=>bird());
    }
    later(notes,stage===0?2.9:1.05,()=>say([0,3,9,6,4,1][stage],.154));
    score(9);
  }
  function step(i){
    const n=Math.trunc(clamp(i,0,5));
    if(n===stage)return;
    stage=n;
    if(awake&&!book){tune();enter();}
  }
  function roam(on){
    if(book===!!on)return;
    book=!!on;
    if(!awake)return;
    tune();enter();
  }
  function pour(){
    if(!awake||ac.currentTime-lastPour<1.45)return;
    lastPour=ac.currentTime;
    cancel(cues);cancel(notes);
    // Bucket clears the lip, liquid pours into a vessel, and the jet breaks up.
    const jet=sound('pour',2.82,b=>{
      brush(b,.02,.65,.66,.39,.085,.36);
      for(let i=0;i<435;i++){
        const t=rand(.09,2.03), p=Math.sin(Math.PI*(t-.09)/1.94);
        const f=rand(145,531)+t*174;
        mode(b,t,f,p*rand(.044,.218),rand(.006,.026),rand(.02,.32));
        brush(b,t,.029,p*rand(.1,.37),rand(.29,.76),.123,.003);
        if(i%7===0)mode(b,t,f*2.17,p*rand(.028,.149),.021,.37);
      }
      for(const [t,f] of [[.28,188],[.491,253],[.68,214],[1.044,264],[1.35,323],[1.7,352]]){
        mode(b,t,f,.56,.062,.24,.006);
      }
      spray(b,1.89,.46,1.22);spray(b,2.19,.28,1.31);
    });
    ripple(.174,.87);later(cues,.19,()=>pot(.141,.86));
    later(cues,.38,()=>play(jet,.33,.74,.12,rand(.93,1.045)));
    later(cues,2.35,()=>pot(.092,1.18));
    later(notes,1.17,()=>pluck(0,.142,0,-.27));
    later(notes,1.98,()=>pluck(3,.159,19,.21));
    later(notes,2.82,()=>pluck(6,.162,0,-.11));
    later(notes,4.25,()=>pluck(5,.127,0,.15));
    later(cues,5.1,bird);score(11);
  }

  function start(){
    if(!enabled||awake||document.hidden||ac.state!=='running')return;
    clearTimeout(hush);awake=true;
    tune();fade(master,.86,.064);
    enter();
  }
  function stop(){
    awake=false;
    cancel(cues);cancel(notes);cancel(room);
    clearTimeout(hush);
    if(!ac)return;
    fade(master,0,.036);
    for(const v of voices)v.stop(ac.currentTime+.25);
    voices.clear();
    hush=setTimeout(()=>{if(!awake&&ac.state==='running')ac.suspend().catch(()=>{});},310);
  }
  async function enable(on){
    enabled=!!on;
    if(!enabled){stop();return false;}
    try{
      if(!ac&&!create()){enabled=false;return false;}
      clearTimeout(hush);
      if(!document.hidden){
        if(ac.state!=='running')await ac.resume();
        start();
      }
      return enabled;
    }catch(_){enabled=false;stop();return false;}
  }
  document.addEventListener('visibilitychange',()=>{
    if(enabled){if(document.hidden)stop();else enable(true);}
  });
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',()=>{if(enabled)enable(true);});
  window.springs={enable,step,drop,pour,paper,roam,motif};
})();

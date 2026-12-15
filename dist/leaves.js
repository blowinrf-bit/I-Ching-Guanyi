/* 万物有辞 · 目次、单卦与对读。bits 从初爻起，显示从上爻起。 */
(() => {
  'use strict';
  const clean = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad = n=>String(n).padStart(2,'0');
  const count = n=>(n<10?'':(n===10||n<20?'':'一二三四五六'[Math.floor(n/10)-1])+'十')+('一二三四五六七八九'[n%10-1]||'');
  const parts=h=>[Yijing.get(h.num).upper,Yijing.get(h.num).lower].map(t=>t.name+t.image);
  const fullName=h=>Yijing.get(h.num).fullName;
  const read=(n,s=0)=>'#read/'+n+'/'+s;
  const seek=word=>'#find/'+encodeURIComponent(word);
  const lead=(n,s)=>s===0?'卦辞':s===7?'大象':s===8?'彖传':s===9?n.extra?.label:n.yao[s-1]?.label;
  const passage=(n,s)=>s===0?n.gua:s===7?n.xiang:s===8?n.tuan:s===9?n.extra?.text:n.yao[s-1]?.text;
  const note=(h,s)=>s===9?h.extra?.xiang:h.yao[s-1]?.xiang;
  const row=(bit,y)=>'<path d="M1 '+y+(bit==='1'?'h58v6H1z':'h24v6H1zm34 0h24v6H35z')+'"/>';
  const figure=(h,lit=0)=>'<svg class="lv-glyph" viewBox="0 0 60 56" aria-hidden="true" fill="currentColor">'+[...h.bits].map((b,i)=>'<g class="'+(i+1===lit?'lv-red':'')+'">'+row(b,(5-i)*10)+'</g>').join('')+'</svg>';
  const bookmark='<svg width="14" height="20" viewBox="0 0 14 20" aria-hidden="true"><path d="M1 1h12v17L7 14l-6 4z" stroke="currentColor" stroke-width="1.25"/></svg>';
  const storeName=Volume.prefix+'wuwu.leaves.saved.v1';
  let saved=new Set();
  try{
    const data=JSON.parse(localStorage.getItem(storeName)||'null')??Volume.initial?.marks??[];
    if(Array.isArray(data))saved=new Set(data.filter(x=>Number.isInteger(x)&&x>0&&x<=64));
  }catch{saved=new Set(Volume.initial?.marks||[])}
  Volume.marks=()=>[...saved]
  const words=[
    '龙','霜','婚媾','童蒙','酒食','涉大川','田','禽',
    '月几望','虎尾','城','大往小来','同人于野','车','鸣','鸣',
    '王','事','教','教','金','白马','硕果','七日',
    '牛','牛','龟','涉','酒','缶','感','久',
    '遁','羊','马','马','家人','婚媾','西南','西南',
    '龟','龟','牵羊','鱼','禴','禴','酒','井',
    '革','鼎','七日','辅','鸿','月几望','日中','鸟',
    '风','泽','王假有庙','苦节','月几望','飞鸟','濡其尾','濡其尾'
  ];
  const emph=[
    ['龙','龙'],['寇','寇'],['利涉大川','不利涉大川'],['有禽','失前禽'],
    ['不雨','不咥人'],['城复于隍','先否后喜'],['应乎乾','上下应之'],['鸣','鸣'],
    ['王','事'],['教','教'],['趾','趾'],['硕果','不远复'],
    ['牛','牛'],['利涉大川','凶，无咎'],['缶','缶'],['观其所感','观其所恒'],
    ['肥遁','不能退'],['马','马'],['父父，子子','同'],['利西南','利西南'],
    ['十朋之龟弗克违','十朋之龟弗克违'],['臀无肤，其行次且','臀无肤，其行次且'],['孚乃利用禴','孚乃利用禴'],['酒食','不食'],
    ['巩','颠趾'],['笑言哑哑','言有序'],['仪','无实'],['无人','焚其巢'],
    ['随风','丽泽'],['不穷','其道穷也'],['鸣鹤','飞鸟遗之音'],['三年','三年']
  ];
  const smallLink=(url,text,cl='')=>'<a href="'+url+'" class="'+cl+'">'+text+'</a>';
  const findLink=k=>smallLink(seek(k),'寻「'+clean(k)+'」','lv-seek');
  const duoName=(book,j)=>book[j*2].name+'、'+book[j*2+1].name;
  function contents(root,book){
    let scope=0;
    root.innerHTML=`
      <div class="lv-booktop">
        <div><p class="lv-over">周易　目次</p><h1>六十四卦</h1></div>
        <div class="lv-swallow" aria-hidden="true"></div>
        <div class="lv-look">
          <form role="search"><input type="search" maxlength="60" aria-label="查找卦名或卦序" placeholder="卦名或卦序" spellcheck="false" autocomplete="off"><button type="submit">查卦</button></form>
          <div><a href="#after">后来呢</a><a href="#pairs/1">对读</a><a href="#find">经传寻字</a></div>
        </div>
      </div>
      <nav class="lv-scopes" aria-label="目录范围">${['全卷','上经','下经','收藏 <small>'+saved.size+'</small>'].map((k,i)=>'<button data-scope="'+i+'" type="button">'+k+'</button>').join('')}<span aria-live="polite"></span></nav>
      <div class="lv-catalog"></div>`;
    const input=root.querySelector('input'), out=root.querySelector('.lv-catalog'),toggles=[...root.querySelectorAll('[data-scope]')];
    const item=h=>`<a class="lv-item" href="${read(h.num)}" title="${fullName(h)}" aria-label="第${h.num}卦，${fullName(h)}${saved.has(h.num)?'，已收藏':''}">
       <span>${pad(h.num)}</span>${figure(h)}<b>${clean(h.name)}</b>${saved.has(h.num)?'<i aria-hidden="true"></i>':''}</a>`;
    function paint(){
      const q=input.value.normalize('NFKC').replace(/\s/g,'');
      const matches=book.filter(h=>{
        if(scope===3&&!saved.has(h.num)||scope===1&&h.num>30||scope===2&&h.num<=30)return false;
        return !q||(/^\d+$/.test(q)?Number(q)===h.num:
          fullName(h).includes(q)||h.name+'卦'===q||fullName(h)+'卦'===q||['第'+count(h.num)+'卦','第'+h.num+'卦',count(h.num)].includes(q));
      });
      toggles.forEach((b,i)=>b.setAttribute('aria-pressed',i===scope));
      root.querySelector('.lv-scopes span').textContent=matches.length+' 卦';
      out.innerHTML=matches.length?[0,1].map(k=>{
        const sub=matches.filter(h=>k?h.num>30:h.num<=30);
        return sub.length?'<section><h2>'+(k?'下经':'上经')+'</h2><div>'+sub.map(item).join('')+'</div></section>':'';
      }).join(''):'<p class="lv-nothing">'+(q?'此处未见这个卦名。'+smallLink(seek(q),'去经传里寻「'+clean(q)+'」','lv-seek'):scope===3?'翻到喜欢的一卦，点卦名旁的书签，便能在这里重逢。':'暂无此卦。')+'</p>';
    }
    input.oninput=paint;
    root.querySelector('form').onsubmit=e=>{e.preventDefault();const anchors=out.querySelectorAll('a');if(anchors.length===1)anchors[0].click();else if(anchors.length)anchors[0].focus();};
    toggles.forEach((b,i)=>b.onclick=()=>{scope=i;input.value='';paint()});
    paint();
  }

  function reading(root,book,pairs,num,src){
    const h=book[num-1], pair=Math.ceil(num/2),[u,l]=parts(h);
    const s=(src>=0&&src<=8||src===9&&h.extra)?src:0;
    const keys=[0,8,7,1,2,3,4,5,6,...(h.extra?[9]:[])];
    const pageLink=(n,label)=>book[n-1]?smallLink(read(n),label+'　'+book[n-1].name):'<span></span>';
    const para=i=>`<section class="lv-block${i===8||i===7?' lv-trans':''}" data-part="${i}" tabindex="-1">
        <h2><small class="lv-pref">${i===8||i===7?"传":"经"}</small>${lead(h,i)}</h2>
        <div><p>${clean(passage(h,i))}</p>${note(h,i)?'<p class="lv-note"><span>传 · 小象</span>'+clean(note(h,i))+'</p>':''}</div>
      </section>`;
    const lines=[...h.bits].map((bit,i)=>`<button type="button" data-line="${i+1}" aria-pressed="false" aria-label="${h.yao[i].label}，${bit==='1'?'阳':'阴'}爻，查看此爻变化"><span>${h.yao[i].label}</span><i class="${bit==='1'?'':'lv-yin'}"></i></button>`).reverse().join('');
    root.innerHTML=`
      <nav class="lv-turn" aria-label="卦序">${pageLink(num-1,'前卦')}<a href="#book">六十四卦</a>${pageLink(num+1,'后卦')}</nav>
      <div class="lv-spread">
        <aside>
          <div class="lv-id">
            <p class="lv-over">${num<=30?'上经':'下经'}　第${count(num)}卦</p>
            <div class="lv-name"><h1>${clean(h.name)}</h1><button class="lv-save" type="button"></button></div>
            <p class="lv-parts">上${u[0]}为${u[1]}　下${l[0]}为${l[1]}</p>
          </div>
          <div class="lv-lines" role="group" aria-label="选一爻看变化">${lines}</div>
          <div class="lv-change" aria-live="polite"></div>
          <div class="lv-error" role="status"></div>
          <nav class="lv-threads"><a href="#six/${num}/${s>0&&s<=6?s:1}">读六爻</a><a href="#change/${num}">错 · 综 · 互</a></nav>
          <div class="lv-side"><a href="#pairs/${pair}"><span>${duoName(book,pair-1)}对读</span>${clean(pairs[pair-1].title)}</a>${findLink(words[num-1])}</div>
        </aside>
        <div class="lv-copy">
          <nav class="lv-choice" aria-label="定位原文">
            <div>${[0,8,7,1].map((i,j)=>'<button data-locate="'+i+'" type="button">'+['卦辞','彖传','大象','爻辞'][j]+'</button>').join('')}</div>
            <button class="lv-toggle" type="button" aria-pressed="false">只读经文</button>
          </nav>
          ${keys.map(para).join('')}
          <div class="lv-foot"><a href="${clean(h.url)}" target="_blank" rel="noopener noreferrer">核对《周易·${clean(h.name)}》原典</a>
          <a href="#pairs/${pair}">${duoName(book,pair-1)}对读</a>${findLink(words[num-1])}</div>
        </div>
      </div>
      <nav class="lv-turn lv-last" aria-label="接着读">${pageLink(num-1,'前卦')}<a href="#book">回目次</a>${pageLink(num+1,'后卦')}</nav>`;
    const one=sel=>root.querySelector(sel), group=sel=>[...root.querySelectorAll(sel)];
    const saver=one('.lv-save'), change=one('.lv-change'), toggle=one('.lv-toggle');
    function paintSaver(){
      const yes=saved.has(num);saver.setAttribute('aria-pressed',yes);
      saver.innerHTML=bookmark+'<span>'+(yes?'已收藏':'收藏')+'</span>';
      saver.title=yes?'取消收藏':'收藏此卦';
    }
    saver.onclick=()=>{
      if(saved.has(num))saved.delete(num);else saved.add(num);
      try{localStorage.setItem(storeName,JSON.stringify([...saved]))}catch{one('.lv-error').textContent='当前浏览器只能临时保存。'}
      paintSaver();
    };
    paintSaver();
    let preview=0;
    function showVariant(spot){
      preview=spot;
      group('[data-line]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.line===spot));
      if(!spot){change.innerHTML='<span>点一爻，看它变成哪一卦。</span>';return}
      const original=h.bits[spot-1];
      const next=book[Yijing.change(h.num,spot).num-1];
      change.innerHTML=`<div class="lv-variant">${figure(next,spot)}
        <div><span>${lead(h,spot)}${original==='1'?'由阳变阴':'由阴变阳'}</span><a href="${read(next.num,spot)}">变为${clean(fullName(next))}</a>${num===61&&spot===2?'<a class="mg-gift" href="#gift" aria-label="一茎蓍草，读自外来">一茎蓍草</a>':''}</div>
        <button type="button" data-locate="${spot}">读本爻</button>
        </div>`;
    }
    let current=s;
    function highlight(place,scroll){
      current=place;
      one('.lv-threads a').href='#six/'+num+'/'+(place>=1&&place<=6?place:1);
      const entry=one('[data-part="'+place+'"]');
      group('[data-part]').forEach(p=>p.classList.toggle('lv-selected',entry===p));
      group('[data-line]').forEach(b=>b.classList.toggle('lv-here',+b.dataset.line===place));
      group('.lv-choice [data-locate]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.locate===(place===9||place>=1&&place<=6?1:place)));
      if(scroll)entry.scrollIntoView({block:'start',behavior:'instant'});
    }
    function mode(only){
      root.classList.toggle('lv-only',only);toggle.textContent=only?'经传并读':'只读经文';
      toggle.setAttribute('aria-pressed',only);
      if(only&&(current===7||current===8))highlight(0,false);
    }
    toggle.onclick=()=>mode(!root.classList.contains('lv-only'));
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if('line' in b.dataset){const pos=+b.dataset.line;showVariant(preview===pos?0:pos)}
      if('locate' in b.dataset){
        const pos=+b.dataset.locate;
        if(pos===8||pos===7)mode(false);
        highlight(pos,true);
      }
    });
    showVariant(0);highlight(s,false);
    if(s!==0)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(root.isConnected)highlight(s,true)}));
  }

  function paired(root,book,pairs,n){
    const a=book[2*n-2],b=book[2*n-1],item=pairs[n-1];
    const rev=Yijing.reverse(a.num).num===b.num;
    const mapped=i=>rev?7-i:i;
    const addr=(h,j)=>h.name+' · '+lead(h,j);
    function cite(h,s,i){
      const text=passage(h,s), word=emph[n-1][i];
      const result=text.split(word).map(clean).join('<em>'+clean(word)+'</em>');
      return `<article>
          <a href="${read(h.num,s)}" class="lv-cite"><h2>${clean(addr(h,s))}</h2>
          <p class="${text.length>45?'lv-long':''}">${result}</p></a>
          <a class="lv-all" href="${read(h.num)}">读${clean(h.name)}卦全篇</a>
        </article>`;
    }
    function leftOrRight(h,side){
      return '<div class="lv-bitgroup" aria-label="'+h.name+'卦，点选爻位">'+[6,5,4,3,2,1].map(i=>
        '<button type="button" aria-label="'+h.name+lead(h,i)+'" data-wire="'+(side?mapped(i):i)+'"><i class="'+(h.bits[i-1]==='0'?'lv-yin':'')+'"></i></button>'
      ).join('')+'</div>';
    }
    function pageLink(j,txt){
      return j<1||j>pairs.length?'<span></span>':smallLink('#pairs/'+j,txt+'　'+duoName(book,j-1));
    }
    const toc=pairs.map((v,i)=>'<a href="#pairs/'+(i+1)+'" '+(i+1===n?'aria-current="page"':'')+'><span>'+pad(i+1)+'</span><b>'+duoName(book,i)+'</b><span>'+clean(v.title)+'</span></a>').join('');
    const links=[...new Set(emph[n-1])].map(findLink).join('');
    root.innerHTML=`
      <details class="lv-list">
        <summary>对读目次　<span>${pad(n)} / 32</span></summary>
        <div>${toc}</div>
      </details>
      <section class="lv-essay">
        <h1>${clean(item.title)}</h1>
        <div class="lv-weave">
          <a href="${read(a.num)}">${clean(a.name)}</a>
          ${leftOrRight(a,0)}
          <svg viewBox="0 0 200 72" preserveAspectRatio="none" aria-hidden="true">
            ${[1,2,3,4,5,6].map(i=>{const y=78-12*i,z=78-12*mapped(i);return '<path data-fiber="'+i+'" d="M0 '+y+' C90 '+y+' 110 '+z+' 200 '+z+'" vector-effect="non-scaling-stroke"/>'}).join('')}
          </svg>
          ${leftOrRight(b,1)}
          <a href="${read(b.num)}">${clean(b.name)}</a>
        </div>
        <p class="lv-thread" aria-live="polite"></p>
        <div class="lv-sides">${cite(a,item.a,0)+cite(b,item.b,1)}</div>
        <div class="lv-comment"><h2>今读</h2><p>${clean(item.note)}</p></div>
        <div class="lv-cross">${links}</div>
      </section>
      <nav class="lv-turn lv-last" aria-label="翻篇">${pageLink(n-1,'前篇')}<a href="#book">六十四卦</a>${pageLink(n+1,'后篇')}</nav>`;
    const list=root.querySelector('details');
    list.addEventListener('click',e=>{if(e.target.closest('[aria-current]'))list.open=false});
    list.addEventListener('keydown',e=>{if(e.key==='Escape'){list.open=false;list.querySelector('summary').focus()}});
    const buttons=[...root.querySelectorAll('[data-wire]')], paths=[...root.querySelectorAll('[data-fiber]')];
    let pick=0;
    function trace(x){
      pick=x;
      for(const bt of buttons)bt.setAttribute('aria-pressed',+bt.dataset.wire===x);
      for(const path of paths)path.classList.toggle('lv-pulled',+path.dataset.fiber===x);
      root.querySelector('.lv-thread').textContent=x?a.name+lead(a,x)+(rev?'，倒转后是':'，阴阳反转后是')+b.name+lead(b,mapped(x))+'。':
          (rev?'六爻倒序':'六爻阴阳全反')+'　·　点一爻，看它落在哪里';
    }
    buttons.forEach(bt=>bt.onclick=()=>{const x=+bt.dataset.wire;trace(pick===x?0:x)});
    trace(0);
  }
  window.leaves=(el,route,num,source)=>{
    const book=window.BOOK,pairs=window.PAIRS;
    const root=document.createElement('div');
    root.className='leaves lv-'+(route==='pairs'?'pairs':route==='read'?'read':'book');
    el.replaceChildren(root);
    if(route==='read')reading(root,book,pairs,book[+num-1]?+num:1,Number.isInteger(+source)?+source:0);
    else if(route==='pairs')paired(root,book,pairs,pairs[+num-1]?+num:1);
    else contents(root,book);
  };
})();

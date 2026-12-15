/* 寻字. Text and line positions are taken exclusively from the in-page BOOK. */
(() => {
  'use strict';
  const shelves = [
    ['天时', '月 雨 云 霜 冰'],
    ['禽兽', '鸿 虎 马 狐 龙'],
    ['器用', '井 车 矢 酒 鼎'],
    ['人事', '血 田 婚媾 丧贝'],
    ['复见', '月几望 濡其尾 密云不雨 乘马班如 勿逐 七日 三年 涉大川']
  ];
  const questions = new Map([
    ['月几望','同是月将圆，三处爻辞各怎样收笔？'],
    ['月','月将满和八月，两处的「月」说的是一回事吗？'],
    ['濡其尾','同样湿了尾巴，既济与未济的初爻各怎么说？'],
    ['鸿','从初爻读到上爻，鸿雁先后落在哪里？'],
    ['酒','「需于酒食」与「困于酒食」，只差一个字。'],
    ['井','从井底的泥读起，几时才有人喝上水？'],
    ['虎','同样踩到虎尾，哪一次被咬了？'],
    ['血','坤和屯都写到血。一个在野外，一个在眼中。'],
    ['勿逐','三次说「勿逐」，各自失去了什么？'],
    ['密云不雨','同是西郊的云，小过在后面又写了什么？'],
    ['三年','两卦都说到伐鬼方。三年后，各等来了什么？'],
    ['乘马班如','三次骑马徘徊，哪一次求婚，哪一次泣血？'],
    ['婚媾','在几处婚事里，为何先提到了「寇」？'],
    ['涉大川','把「利」与「不利」两处隔着看。'],
    ['霜','只见脚下的霜，何以知道坚冰将至？'],
    ['七日','七日之后，什么回来了？']
  ]);
  const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  const esc = v => String(v).replace(/[&<>"']/g, c=>escapes[c]);
  const fold = t => String(t).normalize('NFC').replace(/[\p{P}\p{Z}\s]/gu,'');
  const prettyNo = n => String(n).padStart(2,'0');
  const chinese = n => (n<10?'':(n<20?'':'一二三四五六'[Math.floor(n/10)-1])+'十')+('一二三四五六七八九'[n%10-1]||'');
  const rankName = n => ['','初爻','二爻','三爻','四爻','五爻','上爻'][n];
  const images={'111':'天','110':'泽','101':'火','100':'雷','011':'风','010':'水','001':'山','000':'地'};
  const title = h => {
    const a=images[h.bits.slice(3)],b=images[h.bits.slice(0,3)];
    return a===b?h.name+'为'+a:a+b+h.name;
  };

  function index(book){
    const rows=[];
    for(const h of book) {
      function add(s,trans,label,t) {
        if(!t)return;
        const kind=trans?(s===7?'大象':s===8?'彖传':'小象'):s===0?'卦辞':'爻辞';
        const addr=[label,kind];
        if(s>0 && s<=6) addr.push(rankName(s),chinese(s)+'爻','第'+chinese(s)+'爻','第'+s+'爻');
        if(kind==='彖传')addr.push('彖','彖曰');
        if(kind==='大象'||kind==='小象')addr.push('象','象传','象曰',kind+'传');
        if(kind==='小象')addr.push(label+'小象',label+'象',label+'小象传');
        if(kind==='爻辞')addr.push(label+'爻辞');
        rows.push({h,s,trans,label:kind==='小象'?label+' · 小象':label,t,body:fold(t),addr});
      }
      add(0,false,'卦辞',h.gua);
      h.yao.forEach((y,i)=>add(i+1,false,y.label,y.text));
      if(h.extra)add(9,false,h.extra.label,h.extra.text);
      add(8,true,'彖传',h.tuan);
      add(7,true,'大象',h.xiang);
      h.yao.forEach((y,i)=>add(i+1,true,y.label,y.xiang));
      if(h.extra)add(9,true,h.extra.label,h.extra.xiang);
    }
    return rows.sort((a,b)=>Number(a.trans)-Number(b.trans));
  }
  function search(book,rows,q) {
    const exact=book.find(h=>h.name===q);
    const numbered=book.find(h=>[String(h.num),prettyNo(h.num),'第'+h.num+'卦','第'+prettyNo(h.num)+'卦','第'+chinese(h.num)+'卦',h.name+'卦',title(h),title(h)+'卦'].includes(q));
    if(numbered)return rows.filter(r=>r.h===numbered);
    return rows.filter(r=>r.body.includes(q)||r.addr.some(a=>q===a||q===r.h.name+a||q===r.h.name+'卦'+a||q===a+r.h.name||q==='第'+r.h.num+'卦'+a||q===title(r.h)+a)
      ||(exact===r.h&&r.s===0&&!rows.some(x=>x.h===exact&&x.body.includes(q))));
  }

  // Keep punctuation and the original code points when highlighting across a comma.
  function mark(raw,q){
    if(!q||!fold(raw).includes(q))return esc(raw);
    const map=[];
    let plain='',offset=0,output='',end=0;
    for(const c of raw){
      const key=fold(c);
      for(let j=0;j<key.length;j++)map.push([offset,offset+c.length]);
      offset+=c.length;plain+=key;
    }
    for(let x=plain.indexOf(q);x!==-1;x=plain.indexOf(q,x+q.length)){
      const start=map[x][0],stop=map[x+q.length-1][1];
      output+=esc(raw.slice(end,start))+(q.length<=5?'<mark class="fn-short">':'<mark>')+esc(raw.slice(start,stop))+'</mark>';
      end=stop;
    }
    return output+esc(raw.slice(end));
  }
  function glyph(row) {
    return '<svg aria-hidden="true" viewBox="0 0 36 34">'+[...row.h.bits].map((b,i)=>
      '<path fill="'+(row.s===i+1?'#ab3c23':'currentColor')+'" d="M0 '+(30-6*i)+(b==='1'?'h36v4H0z':'h15v4H0zm21 0h15v4H21z')+'"/>').join('')+'</svg>';
  }
  window.findThings=(el,initialTerm)=>{
    const book=window.BOOK, rows=index(book);
    const root=document.createElement('section');
    root.className='finder';
    el.replaceChildren(root);
    const inner=sel=>root.querySelector(sel);
    const available=t=>rows.some(r=>r.body.includes(t));
    root.innerHTML=`
      <div class="fn-title"><h1>寻字</h1><span>六十四卦　经传索引</span></div>
      <div class="fn-search" role="search">
        <svg aria-hidden="true" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="10" cy="10" r="8.5"/><path d="M16 16L24 24"/></svg>
        <input type="text" autocomplete="off" inputmode="search" enterkeyhint="search" aria-label="查字句、卦名或爻位" placeholder="字句、卦名、爻位" maxlength="120">
        <button type="button" class="fn-clear" aria-label="清空搜索">清空</button>
      </div>
      <div class="fn-index">
        ${shelves.map(([k,terms])=>'<div class="fn-shelf"><span>'+k+'</span><div>'+terms.split(' ').filter(available).map(t=>'<button type="button" data-term="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div></div>').join('')}
      </div>
      <div class="fn-main">
        <div class="fn-summary"><span role="status"></span><div class="fn-filters" role="group" aria-label="结果范围">
          ${['全部','经','传'].map((t,i)=>'<button type="button" data-kind="'+i+'">'+t+'<span></span></button>').join('')}
        </div></div>
        <div class="fn-lead"></div>
        <div class="fn-results"></div>
        <button class="fn-more" type="button"></button>
      </div>`;
    const input=inner('input'),results=inner('.fn-results'),more=inner('.fn-more'),status=inner('[role="status"]');
    const filters=[...root.querySelectorAll('[data-kind]')];
    const terms=[...root.querySelectorAll('button[data-term]')];
    let kind=0, matches=[], shown=0, q='';
    function addResults(){
      const next=matches.slice(shown,shown+24);
      const focusAt=results.children.length;
      results.insertAdjacentHTML('beforeend',next.map(row=>`
        <button class="fn-row" type="button" data-number="${row.h.num}" data-source="${row.s}">
          <span class="fn-address">${glyph(row)}<span class="fn-n">${prettyNo(row.h.num)}</span><b>${mark(row.h.name,q)}</b><span class="fn-at">${mark(row.label,q)}</span></span>
          <span class="fn-passage">${mark(row.t,q)}</span>
          <span class="fn-arrow" aria-hidden="true"></span>
        </button>`).join(''));
      shown+=next.length;
      more.hidden=shown>=matches.length;
      more.textContent='再读 '+Math.min(24,matches.length-shown)+' 则　↓';
      if(focusAt && next.length)results.children[focusAt].focus({preventScroll:true});
    }
    function paint(){
      const raw=input.value.trim();
      q=fold(raw);
      el.dataset.term=raw;
      root.dataset.term=raw;
      inner('.fn-clear').hidden=!input.value;
      terms.forEach(b=>b.setAttribute('aria-pressed',b.dataset.term===q));
      const all=q?search(book,rows,q):[];
      const groups=[all,all.filter(r=>!r.trans),all.filter(r=>r.trans)];
      if(!groups[kind].length)kind=0;
      matches=groups[kind];
      shown=0;
      filters.forEach((b,i)=>{
        b.setAttribute('aria-pressed',i===kind);
        b.querySelector('span').textContent=groups[i].length;
        b.disabled=!groups[i].length;
      });
      const n=new Set(matches.map(x=>x.h.num)).size;
      status.textContent=matches.length?n+' 卦 · '+matches.length+' 则':q?'未找到':'查经文，也查传文';
      const lead=inner('.fn-lead');
      const exact=book.find(h=>h.name===q);
      const clue=matches.length?(kind===0?questions.get(q):''):q?'换个字试试，或只取原句中的两三个字。':'可试「潜龙勿用」「乾九五」或「上六」。';
      lead.textContent=clue||'';
      if(exact){
        const btn=document.createElement('button');
        btn.type='button';btn.dataset.number=exact.num;btn.dataset.source=0;
        btn.textContent='读'+exact.name+'卦全文';lead.append(btn);
      }
      lead.hidden=!lead.hasChildNodes();
      results.replaceChildren();
      addResults();
    }
    function lookup(value){
      input.value=String(value).slice(0,120);
      kind=0;paint();
    }
    input.addEventListener('input',e=>{if(!e.isComposing)lookup(input.value)});
    input.addEventListener('compositionend',()=>lookup(input.value));
    input.addEventListener('keydown',e=>{
      if(e.isComposing)return;
      if(e.key==='Escape'){e.preventDefault();lookup('')}
      if(e.key==='Enter'){
        e.preventDefault();input.blur();
        inner('.fn-main').scrollIntoView({block:'nearest'});
      }
    });
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.hasAttribute('data-number')){window.readGua(Number(b.dataset.number),Number(b.dataset.source));return}
      if(b===more){addResults();return}
      if(b.hasAttribute('data-kind')){kind=Number(b.dataset.kind);paint();return}
      if(b.hasAttribute('data-term')){lookup(b.dataset.term);return}
      if(b.classList.contains('fn-clear')){lookup('');input.focus()}
    });
    lookup(initialTerm||el.dataset.term||'月几望');
  };
})();

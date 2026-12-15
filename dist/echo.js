(() => {
 const cut='十朋之龟弗克违 拔茅茹以其汇 勿用有攸往 或从王事 无咎无誉 乘马班如 匪寇婚媾 童蒙 勿用取女 利御寇 涉大川 致寇至 于酒食 不克讼 邑人 舆尸 小人勿用 元永贞 密云不雨 自我西郊 有孚挛如 富以其邻 月几望 履虎尾 咥人 幽人 眇能视 跛能履 武人 中行 勿恤 帝乙归妹 同人于 鸣谦 用行师 小子 丈夫 干父之蛊 不可贞 咸临 观我生 噬肤 贲如 剥床以 不食 朋来 七日得 来复 无妄 颠颐 拂经 栋桡 枯杨生 习坎 入于坎窞 嗟若 其腓 往来 恒其德 无禽 用黄牛之革 莫之胜 有疾 羝羊触藩 其角 晋如 明夷 用拯马壮 出门庭 勿逐 无初有终 睽孤 遇雨 利西南 往蹇 田获三 弗损益之 或益之 告公 臀无肤 其行次且 王假有庙 孚乃利用禴 困于 三岁不觌 无丧 我心 受其福 震来虩虩 笑言哑哑 艮其 鸿渐于陆 鸿渐于 归妹以 丰其蔀 日中见斗 日中见 童仆 其资斧 巽在床下 涣其 苦节 不出 飞鸟 曳其轮 濡其尾 伐鬼方 濡其首 三年 十年 终日 三日 三人 七日 婚媾 于野 西南 东北 含章 利建侯 其血 利见大人 进退 王用 出门 丧其 君子 取女 归妹 其趾 入于 其人 小人 有攸往 不利 大人 有孚 勿用'.split(' ')
 cut.push('有喜','有厉')
 const index=new Map(cut.map(a=>[a,[]]))
 const words=new Map()
 BOOK.forEach(h=>{
   ;[{label:'卦辞',text:h.gua},...h.yao,...(h.extra?[h.extra]:[])].forEach((r,i)=>{
     let hits=[]
     for(const t of cut)if(r.text.includes(t)){
        index.get(t).push({k:h.num,i,txt:r.text,label:h.name+' · '+r.label})
        hits.push(t)
     }
     words.set(h.num+'-'+i,hits)
   })
 })
 function choose(n,i){
   if(n===48&&(i===1||i===3))return '不食'
   return words.get(n+'-'+i)?.filter(t=>index.get(t).length>=2).sort((a,b)=>{
     const score=t=>t.length*3-Math.log(index.get(t).length)*3
     return score(b)-score(a)
   })[0]
 }
 window.echoes=(el,num)=>{
   let amount=0
   el.querySelectorAll('.lv-block').forEach(block=>{
     const i=Number(block.dataset.part)
     if(i===7||i===8)return
     let t=choose(num,i)
     if(!t||index.get(t).length>17&&amount>0)return
     if(amount>=4&&t.length<3)return
     let line=block.querySelector('p')
     const raw=line.textContent, x=raw.indexOf(t)
     if(x===-1)return
     const btn=document.createElement('button')
     btn.className='same'
     btn.textContent=t
     btn.title='看其他写到「'+t+'」的经文'
     btn.setAttribute('aria-expanded','false')
     btn.setAttribute('aria-label',btn.title)
     line.replaceChildren(raw.slice(0,x),btn,raw.slice(x+t.length))
     amount++
     const others=index.get(t).filter(a=>a.k!==num||a.i!==i)
     const panel=document.createElement('div')
     panel.className='verses'
     const nearby=others.sort((a,b)=>Math.abs(num-a.k)-Math.abs(num-b.k))
     panel.innerHTML=`<div><span>「${t}」在经文中另见 ${others.length} 处</span><button type="button">收起</button></div>`+
       nearby.slice(0,3).map(r=>`<a href="#read/${r.k}/${r.i}"><small>${r.label}</small><span>${r.txt.replace(t,'<em>'+t+'</em>')}</span></a>`).join('')+
       `<a class="more-echo" href="#find/${t}">在经传中寻「${t}」</a>`
     const hide=()=>{panel.remove();btn.setAttribute('aria-expanded','false')}
     panel.querySelector('button').onclick=()=>{hide();btn.focus({preventScroll:true})}
     btn.onclick=()=>{
       if(panel.isConnected){hide();return}
       btn.setAttribute('aria-expanded','true')
       line.after(panel)
       if(panel.getBoundingClientRect().bottom>innerHeight-30)line.scrollIntoView({block:'start'})
     }
   })
   if(amount){
    let note=document.createElement('p')
    note.className='echo-tip'
    note.innerHTML='点有<span>点线</span>的字，读它在别处的下文。'
    el.querySelector('.lv-choice').after(note)
   }
 }
})()

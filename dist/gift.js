/* 中孚九二。题外的一页。 */
window.giftPage=function(root,k){
 let step=k==='2'?1:k==='3'?2:0
 const F=Folio
 root.className='gift-page'
 document.title='自外来｜观易'
 // 四十九茎在空中舒展开，横卧的一茎始终不动。
 const stem=i=>{
    const n=i-24, len=170+(i*41)%54, angle=n*2.72+.9
    return `<g class="gf-yarrow" style="--closed:${n*.54}deg;--opened:${angle}deg;--lag:${Math.abs(n)*9}ms">
      <path d="M0 32Q${n%6} -86 0 -${len}" stroke="${i%4===0?'#313b53':'#bc812b'}" stroke-width="${1.6+i%3*.22}" stroke-linecap="round" fill="none"/>
      <path d="M0 -${len-9}q-8 -6 -6 -16l4 6 4 -18 2 10 4 -3 -5 16Z" fill="${i%5?'#c68e3d':'#313b53'}"/></g>`
 }
 const cup=(x,y,s,i,dx,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"><g class="gf-cup" style="--dx:${dx}px">
   <path fill="#293f6d" d="M-22 16L19 15L25 33L-26 36Z"/>
   <path fill="${i===2?'#c4822f':'#304f81'}" d="M-63-25L60-29Q55 24 3 27L-2 24Q-50 26-63-25Z"/>
   <path fill="#faf8f0" d="M-63-26Q-48-39-17-35Q36-41 60-28Q46-15-21-18Q-56-18-63-26Z"/>
   <path fill="#d6a560" d="M-54-24Q-37-34-11-30L11-32Q41-30 53-26Q39-17-12-18L-7-20Q-45-17-54-24Z"/>
   <path d="M-41-25l33-3M-4-27l7-1" stroke="#faf8f0" stroke-width="2.2" stroke-linecap="round"/>
   <path d="${['M-47-6l19 12M-30-9l22 21M-7-8l20 22M15-7l17 14M34-9l9 8','M-44-1Q-15 22 44-3M-42-7Q-16 15 43-9','M-33-5L-31 3M-16-3L-18 10M4-5V9M21-3l-2 9M35-7l-2 6'][i]}" stroke="#faf8f0" fill="none" stroke-width="${i===2?5:3.1}" stroke-linecap="round"/>
 </g></g>`
 const crane=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})">
   <path stroke="#293043" stroke-width="4" d="M-2-15L-9 70L-30 89L14 87M9-21L25 29L61 27L62 38" fill="none"/>
   <path fill="#293043" d="M-92-56Q-39-46-22-53Q37-59 51-38Q82-43 73-89C64-143 77-167 108-173L150-206L120-161Q82-150 92-104Q113-40 66-12Q28 15-18-10L-65-28L-53-31Z"/>
   <path fill="#faf8f0" d="M28-35C111-40 33-155 102-163Q75-143 83-100Q106-34 56-17L37-17Z"/>
   <path fill="#2e4b7c" d="M31-5Q-52-7-100-128L-69-104L-75-134L-49-110L-46-145L-30-118L-18-128Q-10-62 18-43L38-19Z"/>
   <path fill="#f5f3e8" d="M-69-96L-4-25L-21-34Z M-44-97L-2-36L-12-43Z M-24-100L12-38L7-44Z"/>
   <path fill="#c88132" d="M101-168L149-206L116-166Z"/>
   <path fill="#c84d39" d="M74-150Q69-175 103-178L105-168Z"/>
   <circle cx="106" cy="-162" r="3.7" fill="#faf8f0"/>
 </g>`
 const still=`<g class="gf-still" transform="translate(70 345) rotate(2)">
   <path d="M13 0Q224-2 447 1" stroke="#a36e26" stroke-width="4.3" stroke-linecap="round" fill="none"/>
   <path d="M440 0L454-9L452-5L476-6L472-4L492-2L464 3L469 7L450 6L453 10Z" fill="#b98230"/>
   <path d="M159-1l193-1M430-1h45" stroke="#faf8f0" stroke-width="1.2"/>
 </g>`
 const picture=`<g class="gf-birds">${crane(161,229,1.02)}${crane(426,246,-.66)}</g>
 <g transform="translate(300 267)"><g class="gf-bundle">${Array.from({length:49},(_,j)=>stem(j)).join('')}</g></g>
 ${still}
 <g class="gf-cups">${cup(113,192,.95,0,65,-8)}${cup(481,185,1,1,-65,9)}${cup(300,270,1.02,2,0,-1)}</g>`
 root.innerHTML=`<div class="gf-art">
 <svg viewBox="0 0 600 395" aria-hidden="true">${window.GyPrint(picture,'gf',600,395)}
 </svg></div><div class="gf-page">
 <div class="gf-kicker">自外来</div><h1></h1><div class="gf-v" aria-live="polite"></div>
 <button class="gf-btn"></button>
 </div>
 <footer><a href="#read/61/2">中孚 · 九二</a><a href="#fold/4/b">十朋之龟</a><a href="#read/42/2">益 · 六二</a></footer>`
 const $=s=>root.querySelector(s)
 function paint(){
   root.dataset.step=step
   const a=BOOK[60],b=BOOK[41]
   $('h1').textContent=['一声鹤鸣','见善则迁','同饮。'][step]
   $('.gf-v').innerHTML=[`<small>经 · 中孚九二</small>${a.yao[1].text}`,`<small>传 · 益卦大象</small>${b.xiang}<small>传 · 益六二小象</small>${b.yao[1].xiang}`,'<small>题外记</small>两卷书，各有一位读者。<br>有一人传信，才有了这张桌。<br>四十九茎蓍草散开，留下一茎，始终未动。'][step]
   $('.gf-btn').innerHTML=[F.icon(a.bits,2)+'动九二',F.icon(b.bits,2)+'再斟一杯','重读'][step]
 }
 $('.gf-btn').onclick=()=>{step=(step+1)%3;paint();springs.motif(step*3+1);history.replaceState(null,'','#gift/'+(step+1))}
 paint()
}

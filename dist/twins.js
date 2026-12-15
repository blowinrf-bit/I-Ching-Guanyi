(()=>{
const F=Folio
// 两处原文共用同一段字，断句仍取各自的底本。
const plays=[
 ['拔茅茹以其汇',[11,1],[12,1],'拔起茅草','翻转天地','三株茅草。只拔一株，会怎样？','才拔一株，邻近几株也一道出来。读到「征吉」，手里这一把茅草，像一队相约出门的人。','茅根还连在一起。天地换了位置，刚才的「征」换成「贞」。这群人聚在一起，也可以先守住脚下。','《泰》初九说「征吉」，《否》初六说「贞吉」。一字之差，从同行读到同守。试把卦画倒过来，留心两处的初爻各在什么位置。','#337451','#875530'],
 ['密云不雨，自我西郊',[9,0],[62,5],'把云推来','移到六五','乌云从西边来了。等一等，云底会落下什么？','《小畜》卦辞到「郊」就停笔。看完西边的云，去上九找那个迟迟不来的「雨」字。','《小过》接着写到穴中。抬头等雨的人，忽然循着一个「取」字向下看。','一处是全卦的开场，另一处已到第五爻。同样的十足雨意，把目光引向了不同的地方。','#56669a','#366e7d'],
 ['月几望',[9,6],[54,5],'拂开浮云','换一个月夜','望，月圆。还差一线，月亮就圆了。','《小畜》已走到上九。月亮将满，接下去却读到「君子征凶」。','《归妹》六五先比了两件衣袖。穿得朴素的女子，也在这将圆的月亮下，得了一个「吉」字。','同样一弯将满的月，接得住两种不同的判断。回看各自身前的几句话，还有谁站在月下？','#545386','#a15a32'],
 ['十朋之龟弗克违',[41,5],[42,2],'把龟托起来','翻到六二','一件辞不掉的重礼，在《损》和《益》里都出现过。','卦名叫「损」，六五收到的却是一份「益」。把这六笔倒过来，带着龟走一趟。','现在是《益》六二。辞不掉的龟还在，「元吉」换成了「永贞吉」。','六五与六二在倒转的卦画里恰好相遇。一处说「自上祐也」，另一处说「自外来也」。礼物一样，来处的写法变了。','#387654','#875e31'],
 ['濡其尾',[63,1],[64,1],'放低尾尖','换到此岸','只让尾尖碰一下水。两次渡水，从同一句话开始看。','《既济》初九，前面还有个「曳其轮」。轮子被往回拖，尾尖湿了，末了是「无咎」。','《未济》初六，把车轮撤去。尾尖刚碰到水，一个「吝」字就跟来了。','相同的初爻位置，阴阳相反。把「濡其尾」遮住，前后还留下哪些不同的字？','#28678d','#9c5339'],
 ['勿逐，七日得',[51,2],[63,2],'等过七日','换一件失物','把追赶的脚步收回来。七天后，回来的是什么？','雷声惊起。丢失的是贝，避到高处的人没有回头追。','另一位失主丢的是车上的遮蔽物，爻辞说「妇丧其茀」。同一个「勿逐」，又等了七天。','两处都在六二，都是失而复得。把失物换过去，结尾的五个字竟一个也不用改。','#7b5491','#2c7475'],
 ['乘马班如',[3,2],[3,6],'收一收缰绳','从二爻走到上爻','「班如」，马儿盘桓。把同一匹犹豫的马，放到《屯》的两个时刻。','六二写到婚事。回旋了这么久，句尾还留着「十年乃字」的下文。','上六又见这几匹盘桓的马。这次只剩「泣血涟如」，后面已经没有下一爻了。','同一卦中还有一次「乘马班如」。去读六四，那一回，马终于有了一个「往」字。','#89542b','#645487'],
 ['王假有庙',[45,0],[59,0],'叩响庙门','把人群散开','「假」在这里是到达的意思。一个是聚，一个是散，怎么都到了庙门前？','《萃》写聚。向着同一处庙门，四方的人渐渐走到了一起。','《涣》写散。八方的脚步远了，庙门还在原处，后面又有了「利涉大川」。','一个字叫「萃」，一个字叫「涣」。两卦都写「王假有庙」。散开的时候，什么还能让人认出同一个地方？','#985031','#335e96']
]
window.TWINS=plays
window.twinFor=(n,i)=>{let j=plays.findIndex(p=>p.slice(1,3).some(([m,s])=>m===n&&s===i));return j<0?null:[j+1,plays[j][0]]}
const info=([n,i])=>{
 const h=BOOK[n-1],s=i?h.yao[i-1]:null
 return {n,i,name:h.name,bits:h.bits,word:s?s.text:h.gua,caption:s?s.label:'卦辞',xiang:s?s.xiang:h.xiang,link:'#read/'+n+'/'+i}
}
// 同象的剪纸用两层纸色。白笔露出纸面，细处不描边。
const ink='#2d3141',green='#698944',blue='#304e7d',gold='#d49b40',paper='#faf8f0',clay='#c95637',violet='#70537c'
const G=(body,attrs='')=>'<g '+attrs+'>'+body+'</g>'
const at=(x,y,s,body,angle=0)=>G(body,`transform="translate(${x} ${y}) rotate(${angle}) scale(${s})"`)
const cls=(a,body)=>G(body,'class="'+a+'"')
const P=(d,c=ink,w=2,o=1)=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="${w}" opacity="${o}"/>`
const B=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`
const E=(x,y,a,b,c,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" opacity="${o}"/>`
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
// 纸上印痕只作用在已经着色的区域，图形移动时纸纹保持不动。
window.GyPrint=(body,id,w,h)=>`<defs>
 <filter id="${id}-f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence seed="15" type="fractalNoise" baseFrequency=".26 .59" numOctaves="3" stitchTiles="stitch"/>
  <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1.78 0 .38 0 -.18"/>
 </filter>
 <mask id="${id}-print" maskUnits="userSpaceOnUse" x="-8" y="-8" width="${w+16}" height="${h+16}" style="mask-type:alpha">
  <rect x="-8" y="-8" width="${w+16}" height="${h+16}" filter="url(#${id}-f)" fill="#fff"/>
 </mask></defs><g mask="url(#${id}-print)">${body}</g>`
const water=B('M37 265Q90 258 159 261L151 264L326 256L306 259L417 256Q341 271 277 269L287 271L103 278L143 273Z M98 287L297 279L246 286L262 286L103 291Z M248 299Q278 291 347 290L335 293Z',blue)+P('M69 258l99-3M136 283l75-3M295 275l42-2',blue,1.5)
function grass(){
 const half=(sky)=>cls(sky?'x-sky':'x-earth',N(3,i=>P('M398 '+(i*8)+(sky?'h35':'h14m7 0h14'),sky?green:ink,4))+`<text x="416" y="48" font-size="22" fill="${sky?green:ink}" text-anchor="middle">${sky?"天":"地"}</text>`)
 const plume=B('M0 5Q-15-29-59-81Q-39-77-19-52L-25-62L-10-41Q-24-111-6-152Q-5-73 7-37Q28-100 72-110L48-84L55-87Q21-49 5 5Z',green)
  +B('M-4 4Q-24-67-79-62Q-55-45-47-43L-52-49L-6 5M-2-6Q14-46 56-47Q35-40 11 2Z',green,.71)
  +P('M-2 0Q-5-87 21-148',ink,2.4)+B('M18-118L11-128L16-129L11-145L17-142L17-157L22-155L27-176L32-168Q40-193 57-204L48-171L54-176L45-154L50-156L40-140L42-137L31-127Z',gold)
  +P('M17-122Q27-151 44-181M-9-31l-1-41M-9-79l1-21M12-30L37-77',paper,2.2,.88)
 const root=B('M-11-3L6-5L10 15L29 29L34 46L22 30L4 24L-3 44L-19 53L-27 66L-24 51L-8 39L-6 17L-19 32L-45 41L-26 28L-12 12Z',gold)
 +P('M-1 16L-11 42L-7 60M5 33L16 54L33 62M2 40L8 61L2 74',ink,1.9)
 const knot=B('M120 232C161 270 166 223 195 238L193 239Q211 249 231 224Q245 250 279 244L273 247Q307 255 333 229L341 236Q316 271 276 259L281 258Q248 261 229 243Q211 258 188 249C169 244 161 287 117 237Z',gold)
 const plants=[[123,233,.77,-31],[331,233,.74,18],[223,232,.91,-8]]
 return cls('x-horizon',B('M38 265Q97 249 205 255L201 254L325 254L309 251L424 256Q345 267 293 268L74 272Z',ink)+P('M102 276l145-3M300 249l48 1',ink,1.8))
 +cls('x-root',knot+plants.map(([x,y,s])=>at(x,y,s,root)).join('')+P('M122 235Q142 258 161 250M245 246Q293 268 326 243',paper,1.8))
 +cls('x-grass',plants.map(([x,y,s,a])=>at(x,y,s,plume,a)).join(''))
 +half(false)+half(true)
}
function rain(){
 const bank=B('M57 259Q127 248 174 255L165 256L305 251L275 255L406 254L361 261Z',ink)
 const vapor=B('M67 158L84 144Q59 111 127 105Q120 79 181 84Q213 33 257 71L260 65Q277 54 301 104Q364 93 366 135L397 147Q353 166 303 165Q232 187 192 166Q111 176 67 158Z',violet)
  +B('M54 153Q113 122 138 142Q182 104 229 123Q308 101 386 165L331 170L343 175L247 170L202 192L135 174L95 182Z',blue,.84)
  +P('M100 126l40-10M146 112l41-13M160 104l17-7M185 105l35-11M286 104l7 10M296 115l19 6',paper,2.3,.66)
  +B('M201 165L215 172Q224 209 242 209Q254 206 254 171L287 164',blue)
 return bank+cls('x-cloud',at(0,-19,1,vapor))+cls('x-from',P('M93 213Q138 203 192 207M133 218l35-2',violet,2.6))+cls('x-to',B('M194 260Q258 180 328 215Q350 226 380 257L296 260Z',violet)+B('M240 258Q269 209 306 258Z',ink))
}
function moon(){
 const nearly=B('M217 43C265 34 326 75 326 147L325 151L326 161C321 205 280 251 214 244C174 235 134 207 130 147Q131 66 217 43Z',gold)
  +B('M234 42Q322 77 311 164Q297 232 228 245Q304 238 328 174Q348 67 234 42',violet)
  +P('M156 166l8 15M152 151l4 16M156 128l3-11M166 103l11-16M189 78l6-4',paper,3.7,.7)
 const mist=B('M45 228Q54 217 118 213Q119 193 157 199C167 177 217 175 229 203Q261 191 273 216Q299 210 333 225L280 226L309 229L140 241L166 235L55 240Z',violet)
 +P('M81 246L189 242M208 237l60-4',violet,1.8)
 const sleeves=B('M66 261Q101 267 159 249L150 298Q126 318 98 321L66 309Z',violet)
 +B('M391 251Q352 265 300 250L310 312L344 318L385 297Z',violet,.72)
 +P('M140 258l-7 42M129 259l-7 47M322 256l6 46',paper,3.2)
 +B('M157 257Q180 257 191 273L156 267L187 286L153 278 M306 257Q280 257 267 272L297 267L276 282L305 276',ink)
 return nearly+cls('x-fog',mist)+cls('x-to',sleeves)
}
function turtle(){
 const shell=B('M61 200L76 177Q97 69 208 78Q271 84 304 164L318 197L260 212L269 209L118 214Z',green)
 +B('M89 172Q102 120 153 105L121 142L128 141L114 181M157 207L177 175L188 179L207 149L267 157L286 195L246 211Z',ink,.2)
 +P('M67 195Q215 204 312 181M141 197L154 159L196 147L228 173L224 191M154 159L128 132L109 130M127 132L154 93M196 146L201 113L162 93M201 113L237 93M229 172l41-34L254 98M270 137l20 2',paper,3.25)
 +P('M90 171l11-24M96 174l8-17M236 133l6 8M244 125l6 8M168 128l13-5',paper,1.7,.86)
 const animal=B('M110 194L92 262L123 258L149 203L211 199L244 254L274 253L264 200Z',ink)
 +B('M138 206L119 268L156 268L175 201L217 205L284 262L317 258L267 200Q304 210 333 169L357 154Q377 148 379 135Q363 99 327 111C299 121 327 158 265 153L104 169L31 215L100 207Z',gold)
 +P('M107 260L120 260M254 256L276 256M340 142Q353 151 377 135',ink,2.7)
 +E(347,125,7.7,8,paper)+E(350,125,4,5,ink)+shell
 const marks=(n)=>N(6,i=>P('M397 '+(255-27*i)+(BOOK[n-1].bits[i]==='1'?'h40':'h16m8 0h16'),i===(n===41?4:1)?gold:green,6,i===(n===41?4:1)?1:.37))
 return cls('x-from',marks(41))+cls('x-to',marks(42))+cls('x-turtle',at(10,6,.96,animal,-2))
}
function tail(){
 const spoke=N(8,i=>at(113,195,1,B('M-2 3L-4-66L1-63L3 3Z',ink),45*i))
 const wheel=P('M114 131Q157 133 173 174Q191 226 135 253Q69 272 50 203Q46 138 114 131',ink,12)+spoke+E(113,195,13,12,ink)+E(113,195,5,4,paper)
 const fox=B('M176 69L185 42L169 51L150 44L153 67L114 90L155 100Q157 119 194 120L134 151L137 157L216 133L244 114Q283 115 307 83L344 133L329 83L305 59Q265 45 226 69L212 71Z',clay)
 +B('M118 90L155 83L158 104L142 100Z',paper)
 +B('M119 86L127 90L115 93Z M171 60L181 48L178 65Z M183 120L198 123L143 134L133 130Z M258 105L279 104L293 131L280 137Z',ink)
 +E(161,75,5.2,5.5,paper)+E(160,75,2.9,3.2,ink)
 +P('M194 79l18 5M209 89l12 2M258 66l12-3',paper,2.1)
 const brush=B('M312 62Q290 65 305 80Q371 104 267 137L272 138Q213 156 213 213L216 206Q213 248 290 273Q267 234 327 210L319 209C430 169 390 79 312 62Z',clay)
 +B('M214 205L224 222L226 207L242 224L248 216L264 225L279 216L281 226L298 219Q274 242 291 273Q210 255 214 205Z',paper)
 +B('M247 224L252 239L252 233L264 247L274 239L281 248L285 236L290 273Q226 254 219 229Z',clay,.31)
 +P('M253 166Q292 148 316 128M228 184L240 171M269 208Q319 189 345 155M280 211l28-16',paper,2.1,.9)
 +P('M250 260l9 5M237 250l11 7M262 244l7 10',clay,2.8)
 return cls('x-from',at(0,54,.79,wheel))+cls('x-tail',brush)+fox+water+cls('x-to',P('M222 245l-22-13M311 247l18-22M322 252l14-6',blue,3.6))+cls('x-touch',B('M254 258Q280 251 291 267L297 270L267 270Z',blue,.65)+P('M245 270Q289 274 320 267',paper,2.4))
}
function days(){
 const sun=B('M-14 2Q-13-17 3-15Q17-13 15 5Q9 18-5 15Q-16 11-14 2',gold)
 const marks=N(7,i=>at(67+55*i,93-29*Math.sin(Math.PI*i/6),1,G(sun,'opacity=".22"')+cls('x-day day'+i,sun),i*31))
 const shell=B('M-56 8Q-59-53-16-70Q38-82 50-29L53-31C72 13 32 82-16 70Q-58 55-56 8Z',violet)
 +B('M-10-65Q13-36 5-7Q-6 31-2 64L-10 59L-13 15L-9-14L-16-57Z',paper)
 +N(8,i=>P('M-31 '+(-43+12*i)+'l20 -1M5 '+(-44+12*i)+'l19 1',paper,4))
 +P('M39-18Q45 7 32 28M36-25l1 3',paper,2.5)
 const cloth=B('M119 132Q216 151 349 118L340 235L351 247L291 243L270 252L203 249L141 260L116 245L129 222Z',violet)
 +P('M106 131Q213 151 362 116',ink,7)+P('M126 234Q218 256 338 228M142 144l11 51M148 146l12 44M317 130l-16 73M295 129l-7 38',paper,3)
 +N(14,i=>P('M'+(129+16*i)+' '+(246+4*Math.sin(i*.5))+'l'+(i%2?'-5 14':'-2 16'),violet,4))
 const shoe=B('M-15-23Q-9-51 10-38Q22-30 13 5L-15 5Z M-12 14L8 13L7 31L-8 32Z',violet)
 return marks+cls('x-gift',cls('x-from',at(228,199,1.04,shell,31))+cls('x-to',cloth))
 +cls('x-lost',N(3,i=>at(157+75*i,250-i*30-i%2*38,1-i*.15,shoe,56+i*3)))
}
function horse(){
 const legs=B('M107 175L103 212L85 244L116 291L134 291L105 243L141 210L158 166Z M233 188L246 229L304 246L309 267L325 269L312 228L275 214L266 177Z',ink)
 const body=B('M74 242L92 205L88 168C88 123 122 121 155 126Q237 150 259 103L281 63L331 78L311 104Q293 127 290 173Q282 202 252 210L283 249L255 288L232 292L260 251L218 211Q202 203 152 199L137 214L97 245L70 294L48 297Z',clay)
 const mane=B('M264 129L273 96Q264 122 234 131L239 125L211 135C242 104 215 102 249 77L227 88Q238 67 262 59L254 57Q283 42 315 66Z M112 136Q85 100 56 139Q44 166 13 151Q29 179 71 153L44 175Q85 180 112 136Z',ink)
 const head=B('M274 96Q295 76 278 31L302 57L326 34L325 69L357 104L377 109L370 131L351 137L302 114L287 124Z',clay)
 +B('M306 62L314 47L312 68L329 66L334 88L324 84L316 96Z M350 101L378 108L369 132L351 137L342 129Z',ink)
 +E(309,92,6,7,paper)+E(311,92,3.7,4,ink)+P('M294 92l9-9M359 119l4 2M263 88l18-14M248 101l11-9M259 102l9-7',paper,2.3)
 const bridle=P('M327 99L344 129Q285 225 183 162Q155 146 144 161',paper,3.6)+P('M328 101L343 131Q300 226 175 162L159 164',ink,1.9)+E(343,129,5,5,paper)+E(343,129,2.6,2.4,ink)
 const highlights=P('M104 154L111 143M102 161L109 153M111 153L123 139M172 147Q200 158 232 145M257 181Q263 168 267 144',paper,2.3,.86)
 const hooves=B('M48 297L54 285L74 284L70 295Z M232 292L243 282L258 279L256 289Z',ink)
 const tear=cls('x-to',B('M308 103Q302 134 315 141Q316 123 308 103M315 148Q303 163 318 166Q327 162 315 148Z',clay))
 return cls('x-horse',at(14,5,1,legs+mane+body+head+bridle+highlights+hooves+tear))
}
function temple(){
 const pilgrim=B('M-9-38Q-11-49-3-51Q8-52 8-41Q8-34 2-32Q13-26 15-11L21 0L-16 1L-11-22L-13-18L-8-31L-4-34Z',ink)
 +P('M-9-29L7-28M-3 0L-2 7M6-1L8 6',ink,3)
 const door=B('M147 125L312 120L304 230L153 235Z',clay)+B('M187 136L274 138L269 230L190 230Z',ink)+B('M196 146L268 143L267 235L192 227Z',clay)
 +P('M228 147L232 230',ink,3.1)+E(220,189,4,5,gold)+E(244,188,4,5,gold)
 const roof=B('M89 107Q132 118 188 58L181 61L201 45L197 40L254 38L251 45Q318 123 369 91L345 128L309 133L319 136L129 141Z',ink)
 +B('M110 107L179 86L145 112L157 110L124 119Z M188 64L237 79L263 63L249 50L200 49Z',clay)
 +P('M133 130L298 121M173 106L202 79M183 105L207 85M274 87l22 14M268 90l12 13',paper,2.5,.92)
 const step=B('M135 227L324 221L312 231L337 239L245 244L251 242L115 246Z',ink)
 return at(9,-7,.96,door+roof+step)+N(4,i=>at(63+i*109,293,[.93,1.05,.82,1.07][i],cls('x-people x-p'+i,pilgrim)))
 +cls('x-to',at(27,88,.87,water))
}
function draw(x){
 return window.GyPrint([grass,rain,moon,turtle,tail,days,horse,temple][x-1](),'x'+x,460,354)
}
const names=['茅根','密云','将圆的月','一只龟','湿尾','七日','盘桓的马','庙门']
window.twins=(root,no,start)=>{
 const id=no>=1&&no<=plays.length?no:1
 const [common,a,b,pull,flip,first,explainA,explainB,both,c1,c2]=plays[id-1]
 const pair=[info(a),info(b)]
 let stage=start>=1&&start<=3?start:0
 const $=s=>root.querySelector(s), key=pair.map(z=>z.name).join(' · ')
 root.className='twins twin'+id
 root.style.setProperty('--a',c1);root.style.setProperty('--b',c2)
 const choose=pair.map((v,j)=>`<button type="button" data-scene="${j+1}">${F.icon(v.bits,v.i)}<span>${v.name} · ${v.caption}</span></button>`).join('')
 const options=plays.map((v,j)=>`<option value="${j+1}" ${id===j+1?'selected':''}>${F.pad(j+1)}　${v[0]}　${info(v[1]).name}、${info(v[2]).name}</option>`).join('')
 root.innerHTML=`<header class="s-start"><label class="s-select"><b>同象异义</b><select aria-label="选一组意象">${options}</select></label><span class="s-kicker">${F.pad(id)} / 08</span><div class="x-choice">${choose}</div></header>
  <div class="x-stage"><div class="x-paper" aria-live="polite"></div>
    <button type="button" class="x-art" aria-label="${pull}"><svg viewBox="0 0 460 354" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${draw(id)}</svg><span></span></button>
  </div><div class="x-duet"></div>
  <footer class="s-end"><nav class="x-links"><a href="#twin/${id===1?8:id-1}">上一组</a><a href="#twin/${id===8?1:id+1}">下一组 · ${names[id%8]}</a></nav><nav class="x-links"><a href="#things">万物图</a><a href="#download">存离线版</a></nav></footer>`
 $('select').onchange=e=>location.hash='twin/'+e.target.value
 document.title=common+' · '+key+'｜同象异义 · 观易'
 const verse=v=>v.word.replace(common,'<em>'+common+'</em>')
 function pairNote(v,j){
    return `<article style="--tone:${j?c2:c1}"><a class="x-label" href="${v.link}">${F.icon(v.bits,v.i)}经 · ${v.name} · ${v.caption}</a><h2>${verse(v)}</h2><p><span>传 · ${v.i?'小象':'大象'}</span>${v.xiang}</p><nav class="x-links"><a href="#six/${v.n}/${v.i||1}">读六爻</a><a href="#change/${v.n}/2">翻卦画</a><a href="#play/${v.n}">演字戏</a></nav></article>`
 }
 const art=$('.x-art')
 const drawPage=(navigate=true)=>{
   if(navigate){history.replaceState(null,'','#twin/'+id+(stage?'/'+stage:''));springs.motif((id+stage)%12)}
   const v=pair[stage===2?1:0]
   root.dataset.x=stage
   root.style.setProperty('--tone',stage===2?c2:c1)
   root.querySelectorAll('[data-scene]').forEach(u=>u.setAttribute('aria-pressed',+u.dataset.scene===stage||stage===3))
   const prompt=stage===0?pull:stage===1?flip:'并看两处原文'
   art.setAttribute('aria-label',prompt)
   art.querySelector('span').textContent=!stage?(id===1?'向上提，或轻点茅草':'轻点画面'):(stage===1?'向左翻，或轻点画面':'再点一次，并看原文')
   const quote=stage===0?common:stage===3?'':id===1?common+'，<em>'+v.word.split('，')[1]+'</em>':common
   const size=common.length>8?' long':''
   const source=stage?`<a class="x-label" href="${v.link}">经 · ${v.name} · ${v.caption}　看原文</a>`:'<span class="x-label">经 · 两处同辞</span>'
   const full=stage===1||stage===2
   const artNote=full&&id!==1?' <div class="x-reprise">'+verse(v)+'</div>':''
   const routes=full?`<a href="#six/${v.n}/${v.i||1}">读六爻</a><a href="#change/${v.n}/2/${v.i||1}">看卦变</a>`:''
   $('.x-paper').innerHTML=`${source}<h1 class="x-title${size}">${quote}</h1>${artNote}<p class="x-line"><span>今读</span>${[first,explainA,explainB,both][stage]}</p><div class="x-actions"><button class="x-go">${prompt}</button>${routes}${stage?'<button class="x-reset">重来</button>':'<button class="x-both">并看原文</button>'}</div>`
   $('.x-duet').innerHTML=stage===3?`<div>${pair.map(pairNote).join('')}</div><p><span>今读</span>${both}</p><nav class="x-links">${id===1?'<a href="#grass/1">三种变法</a>':''}<button class="x-reset">重来</button><a href="#find/${encodeURIComponent(common.split('，')[0])}">在经传里寻「${common.split('，')[0]}」</a>${id===7?'<a href="#six/3/4">再读六四</a>':''}</nav>`:''
 }
 let held=null
 art.onpointerdown=e=>{if(e.button!==0)return;held={x:e.clientX,y:e.clientY};art.setPointerCapture(e.pointerId)}
 art.onpointermove=e=>{
   if(!held)return
   let progress=Math.min(1,Math.max(0,(held.y-e.clientY)/(art.clientWidth*.23)))
   if(!stage&&id===1){root.classList.add('x-drag');root.style.setProperty('--draw',progress)}
 }
 const clear=()=>{held=null;root.classList.remove('x-drag');root.style.removeProperty('--draw')}
 art.onpointercancel=clear
 art.onpointerup=e=>{
   if(!held)return
   let dx=e.clientX-held.x,dy=e.clientY-held.y
   clear()
   if(Math.abs(dx)+Math.abs(dy)<12||id!==1||stage>0||dy<-22){stage=(stage+1)%4;drawPage()}
 }
 art.onclick=e=>{if(e.detail===0){stage=(stage+1)%4;drawPage()}}
 root.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn||btn===art)return
   if(btn.dataset.scene)stage=+btn.dataset.scene
   else if(btn.classList.contains('x-go'))stage=(stage+1)%4
   else if(btn.classList.contains('x-both'))stage=3
   else if(btn.classList.contains('x-reset'))stage=0
   else return
   drawPage()
 }
 drawPage(false)
}
})()

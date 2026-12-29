const $=id=>document.getElementById(id)
const audio=$('audio'),music=$('music'),ring=$('ring')
const cfgEl=$('jhula-config')
let cfg=null
if(cfgEl){try{cfg=JSON.parse(cfgEl.textContent)}catch{cfg=null}}
history.scrollRestoration='manual'
window.scrollTo(0,0)
function sound(){
 music.classList.toggle('off',audio.paused)
 music.setAttribute('aria-pressed',String(!audio.paused))
}
audio.onplay=audio.onpause=sound
music.onclick=()=>audio.paused?audio.play().catch(sound):audio.pause()
const events=(cfg&&Array.isArray(cfg.events)&&cfg.events.length)?cfg.events:[
 ['Haldi','Come in yellow and<br>stay for a family lunch.','Friday','12 March 2027 · 10:00 AM','The Courtyard'],
 ['Mehndi','Henna, cups of chai<br>and songs from home.','Friday','12 March 2027 · 4:00 PM','The Rose Garden'],
 ['Sangeet','Our families have been rehearsing.<br>Bring your dancing shoes!','Saturday','13 March 2027 · 7:00 PM','The Garden Terrace'],
 ['The Wedding','Join us for the pheras at sunset,<br>followed by dinner under the stars.','Sunday','14 March 2027 · 5:00 PM','The Lakeside Mandap']
]
function frame(id){
 const outer='M200 14 Q188 35 158 39 Q126 40 116 61 Q69 57 65 96 Q27 99 29 136 Q6 149 20 179 L20 656 Q20 690 54 690 L182 690 L200 704 L218 690 L346 690 Q380 690 380 656 L380 179 Q394 149 371 136 Q373 99 335 96 Q331 57 284 61 Q274 40 242 39 Q212 35 200 14 Z'
 const inner='M200 26 Q189 45 161 49 Q132 50 123 69 Q79 66 75 102 Q39 106 41 140 Q20 152 30 179 L30 652 Q30 680 58 680 L186 680 L200 692 L214 680 L342 680 Q370 680 370 652 L370 179 Q380 152 359 140 Q361 106 325 102 Q321 66 277 69 Q268 50 239 49 Q211 45 200 26 Z'
 const defs=`<path id="archO${id}" d="${outer}"/><path id="archI${id}" d="${inner}"/><linearGradient id="gold${id}" x2="1" y2=".35"><stop stop-color="#9b6020"/><stop offset=".22" stop-color="#f3d493"/><stop offset=".48" stop-color="#b57625"/><stop offset=".74" stop-color="#ffeaa8"/><stop offset="1" stop-color="#9b6020"/></linearGradient><radialGradient id="cardBg${id}" cx="50%" cy="42%" r="65%"><stop offset="0%" stop-color="#fff6e6"/><stop offset="72%" stop-color="#ffebd0"/><stop offset="100%" stop-color="#fbe1be"/></radialGradient>`
 const half=`transform="translate(200 25) scale`
 return `<svg viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true"><defs>${defs}</defs>
 <g stroke="url(#gold${id})"><use href="#archO${id}" fill="url(#cardBg${id})" stroke-width="6.5"/><use href="#archO${id}" stroke="#fff4d6" stroke-width="1.6" fill="none"/><use href="#archI${id}" stroke-width="2" fill="none"/>
 <g>${[1,-1].map(s=>`<g ${half}(${s} 1)" fill="none" stroke-width="1.8"><path d="M0 20Q38 69 83 62Q125 60 125 94Q125 115 110 110Q99 102 110 95Q120 95 115 102 M0 24Q42 91 82 77Q133 59 152 132"/><path stroke-width="5.8" stroke-linecap="round" stroke-dasharray=".5 11" d="M0 41Q45 96 90 80Q138 66 156 136"/><path fill="#c78047" d="M0 50Q-7 29 0 13Q7 29 0 50Q3 29 19 26Q14 44 0 50Z"/><circle cx="159" cy="645" r="3" fill="url(#gold${id})"/><path d="M166 641v12h-12" stroke-width="1.4"/><polygon points="0,661 5,667 0,673 -5,667" fill="url(#gold${id})" stroke="none"/></g>`).join('')}</g></g></svg>`
}
$('cards').innerHTML=events.map(([name,caption,day,time,place],i)=>`<article class="rise"><div class="frame">${frame(i)}</div><div class="edge"></div><div class="edge right"></div><img src="ritual${i}.webp" alt=""><h2>${name}</h2><em>${caption}</em><b>${day.toUpperCase()}</b><strong>${time}</strong><span>${place}</span><img class="flowers" src="orn0.webp?v=6" alt=""><img class="flowers" src="orn0.webp?v=6" alt=""></article>`).join('')
document.querySelector('#family .frame').innerHTML=frame(4)
;(function buildHoopStage(){
 const stage=$('hoopStage')
 if(!stage)return
 const NS='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(NS,'svg')
 svg.setAttribute('class','hoop-svg')
 svg.setAttribute('viewBox','0 0 1000 1000')
 const add=(tag,attrs,p=svg)=>{const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,String(v));p.appendChild(n);return n}
 const defs=add('defs',{})
 const rg=add('linearGradient',{id:'rGold',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs)
 ;[['0%','#8e5a1b'],['18%','#e2ba64'],['36%','#fff2bd'],['54%','#b37620'],['75%','#f2cf7e'],['90%','#9c631c'],['100%','#73440d']].forEach(([o,c])=>add('stop',{offset:o,'stop-color':c},rg))
 const rs=add('linearGradient',{id:'rSpec',x1:'10%',y1:'0%',x2:'90%',y2:'100%'},defs)
 ;[['0%','#fff8dc','.3'],['28%','#ffffff','.92'],['50%','#f6d88e','.45'],['74%','#ffffff','.86'],['100%','#a86b20','.25']].forEach(([o,c,op])=>add('stop',{offset:o,'stop-color':c,'stop-opacity':op},rs))
 const pg=add('radialGradient',{id:'rPearl',cx:'34%',cy:'30%',r:'68%'},defs)
 ;[['0%','#ffffff'],['22%','#fff8ec'],['55%','#eed3aa'],['84%','#c79f6b'],['100%','#8d6438']].forEach(([o,c])=>add('stop',{offset:o,'stop-color':c},pg))
 const fl=add('filter',{id:'rDrop',x:'-20%',y:'-20%',width:'140%',height:'140%'},defs)
 add('feDropShadow',{dx:'0',dy:'2',stdDeviation:'2.4','flood-color':'#52280c','flood-opacity':'.2'},fl)
 const cx=506.48,cy=483.79,rx=432.74,ry=435.98
 add('ellipse',{cx,cy:cy+2,rx,ry,fill:'none',stroke:'#7a4814','stroke-width':'13',opacity:'.22'})
 add('ellipse',{cx,cy,rx,ry,fill:'none',stroke:'url(#rGold)','stroke-width':'11.2'})
 add('ellipse',{cx,cy,rx:rx-1.4,ry:ry-1.4,fill:'none',stroke:'url(#rSpec)','stroke-width':'2.5'})
 add('ellipse',{cx,cy,rx:rx+4.8,ry:ry+4.8,fill:'none',stroke:'#6d3e10','stroke-width':'1.1',opacity:'.52'})
 add('ellipse',{class:'ring-gleam',cx,cy,rx:rx-1,ry:ry-1,fill:'none',stroke:'#fffbe8','stroke-width':'4.5','stroke-linecap':'round',opacity:'.62'})
 const pearlStrand=(p,d,sp,r0,r1)=>{
  const tmp=add('path',{d,fill:'none',stroke:'none'},p),L=tmp.getTotalLength(),cnt=Math.max(2,Math.floor(L/sp)),g=add('g',{filter:'url(#rDrop)'},p)
  add('path',{d,fill:'none',stroke:'#c7a474','stroke-width':'1.6',opacity:'.72'},g)
  for(let i=0;i<=cnt;i++){const pt=tmp.getPointAtLength(i/cnt*L),r=r0+(r1-r0)*Math.sin(i/cnt*Math.PI);add('circle',{cx:pt.x.toFixed(1),cy:pt.y.toFixed(1),r:r.toFixed(2),fill:'url(#rPearl)'},g)}
  tmp.remove()
 }
 const pTop=add('g',{class:'pearl-swag'})
 pearlStrand(pTop,'M 526 50 Q 608 195 724 148',13.8,4.9,6.2)
 pearlStrand(pTop,'M 550 54 Q 634 232 746 164',14,5.2,6.7)
 pearlStrand(pTop,'M 848 296 Q 868 456 936 444',13.6,5,6.5)
 pearlStrand(pTop,'M 862 298 Q 885 418 939 412',13.2,4.6,5.6)
 const pBot=add('g',{class:'pearl-swag'})
 pearlStrand(pBot,'M 366 868 Q 588 1020 828 766',14.2,5.2,6.9)
 pearlStrand(pBot,'M 384 858 Q 594 978 832 758',13.8,4.9,6.2)
 pearlStrand(pBot,'M 404 848 Q 596 938 838 750',13.6,4.6,5.6)
 const tGrp=add('g',{class:'tassel-pendulum',filter:'url(#rDrop)'})
 add('circle',{cx:890,cy:686,r:9.5,fill:'none',stroke:'url(#rGold)','stroke-width':'3.5'},tGrp)
 add('circle',{cx:890,cy:704,r:5.5,fill:'none',stroke:'url(#rGold)','stroke-width':'2.8'},tGrp)
 add('path',{d:'M 890 712 C 873 718,863 736,863 756 L 917 756 C 917 736,907 718,890 712 Z',fill:'url(#rGold)',stroke:'#7b4a13','stroke-width':'1.2'},tGrp)
 ;[870,878,886,894,902,910].forEach(px=>add('circle',{cx:px,cy:750,r:4,fill:'url(#rPearl)'},tGrp))
 add('rect',{x:861,y:756,width:58,height:11,rx:4,fill:'url(#rGold)',stroke:'#7b4a13','stroke-width':'1.1'},tGrp)
 add('rect',{x:864,y:769,width:52,height:8,rx:3,fill:'#b87d28',stroke:'#7b4a13','stroke-width':'.9'},tGrp)
 add('path',{d:'M 865 777 L 841 948 Q 890 962 939 948 L 915 777 Z',fill:'url(#rGold)',stroke:'#7b4a13','stroke-width':'1.1'},tGrp)
 for(let i=0;i<=18;i++){const t=i/18;add('line',{x1:867+t*46,y1:778,x2:844+t*92,y2:947,stroke:i%2===0?'#fff0b2':'#7f4d14','stroke-width':'1.3',opacity:i%2===0?.65:.45},tGrp)}
 for(let i=0;i<=10;i++){const t=i/10;add('circle',{cx:845+t*90,cy:950+Math.sin(t*Math.PI)*5,r:4.1,fill:'url(#rPearl)'},tGrp)}
 stage.appendChild(svg)
 ;['flower-tr.webp?v=7','flower-bl.webp?v=7'].forEach((src,idx)=>{const im=document.createElement('img');im.className='floral-layer '+(idx?'flower-bl':'flower-tr');im.src=src;im.alt='';stage.appendChild(im)})
 const blooms=document.createElement('div');blooms.className='ring-blooms'
 const seeds=[
  {x:'78%',y:'19%',dx:'-14cqw',dy:'12cqw',dx2:'-22cqw',dy2:'28cqw',rot:'140deg',rot2:'290deg',w:'2.8cqw',dur:'8.2s',del:'-.5s',kind:0},
  {x:'84%',y:'24%',dx:'-8cqw',dy:'18cqw',dx2:'-16cqw',dy2:'34cqw',rot:'-120deg',rot2:'-250deg',w:'2.3cqw',dur:'9.4s',del:'-3.1s',kind:1},
  {x:'74%',y:'16%',dx:'-18cqw',dy:'10cqw',dx2:'-28cqw',dy2:'24cqw',rot:'160deg',rot2:'310deg',w:'2.5cqw',dur:'7.6s',del:'-5.2s',kind:1},
  {x:'88%',y:'29%',dx:'-12cqw',dy:'16cqw',dx2:'-20cqw',dy2:'32cqw',rot:'-150deg',rot2:'-300deg',w:'2.1cqw',dur:'8.9s',del:'-1.9s',kind:0},
  {x:'20%',y:'70%',dx:'14cqw',dy:'-10cqw',dx2:'24cqw',dy2:'-18cqw',rot:'130deg',rot2:'270deg',w:'2.9cqw',dur:'8.6s',del:'-2.4s',kind:1},
  {x:'15%',y:'60%',dx:'16cqw',dy:'8cqw',dx2:'26cqw',dy2:'18cqw',rot:'-110deg',rot2:'-220deg',w:'2.4cqw',dur:'9.1s',del:'-6.0s',kind:0},
  {x:'26%',y:'78%',dx:'15cqw',dy:'-6cqw',dx2:'27cqw',dy2:'-10cqw',rot:'145deg',rot2:'280deg',w:'2.2cqw',dur:'7.9s',del:'-4.3s',kind:0},
  {x:'12%',y:'50%',dx:'10cqw',dy:'14cqw',dx2:'18cqw',dy2:'28cqw',rot:'95deg',rot2:'210deg',w:'2.6cqw',dur:'9.6s',del:'-7.2s',kind:1},
  {x:'82%',y:'14%',dx:'-6cqw',dy:'20cqw',dx2:'-12cqw',dy2:'38cqw',rot:'170deg',rot2:'340deg',w:'2.0cqw',dur:'10.2s',del:'-4.8s',kind:0},
  {x:'31%',y:'82%',dx:'14cqw',dy:'4cqw',dx2:'28cqw',dy2:'6cqw',rot:'-140deg',rot2:'-290deg',w:'2.3cqw',dur:'8.4s',del:'-.9s',kind:1}
 ]
 for(const b of seeds){
  const s=document.createElementNS(NS,'svg')
  s.setAttribute('class','rb')
  s.setAttribute('viewBox','0 0 24 24')
  s.style.cssText=`--x:${b.x};--y:${b.y};--dx:${b.dx};--dy:${b.dy};--dx2:${b.dx2};--dy2:${b.dy2};--rot:${b.rot};--rot2:${b.rot2};--w:${b.w};--dur:${b.dur};--del:${b.del}`
  if(b.kind===1){
   for(let k=0;k<5;k++)add('path',{d:'M12 12 C9.5 7.5 9.8 3 12 1.8 C14.2 3 14.5 7.5 12 12 Z',fill:'#fffbf0',stroke:'#e6d2ae','stroke-width':'.4',transform:`rotate(${k*72} 12 12)`},s)
   add('circle',{cx:12,cy:12,r:2.1,fill:'#e3b24b'},s)
  }else{
   add('path',{d:'M12 2 C17.5 3.5 21 9 19 15 C17 20 11 22 6.5 18.5 C2.5 15 4 8 8 4.5 Z',fill:'#f5a89d',stroke:'#ffe5df','stroke-width':'.5',opacity:'.92'},s)
  }
  blooms.appendChild(s)
 }
 stage.appendChild(blooms)
})()
document.querySelectorAll('.petals').forEach(box=>{
 for(let i=0;i<11;i++){
 const p=document.createElement('i')
 p.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(9+Math.random()*9)+'s;animation-delay:-'+Math.random()*16+'s;scale:'+(0.45+Math.random()*.6)
 box.appendChild(p)
 }
})
function finish(skipped=false){
 if(!$("inside").hidden)return
 $('skip').hidden=true
 $('details').hidden=$('inside').hidden=false
 document.body.classList.remove('lock')
 beginJourney(skipped)
}
$('skip').onclick=()=>{
 window.jhula.skip()
 document.querySelectorAll('header *').forEach(el=>el.style.transition='none')
 finish(true)
}
$('open').onclick=()=>{
 $('open').hidden=true
 music.hidden=$('skip').hidden=false
 music.onclick()
 document.body.classList.add('enter')
 window.jhula.open()
 setTimeout(finish,6200)
}
const countdownIso=(cfg&&cfg.countdownIso)||'2027-03-14T17:00:00+05:30'
function tick(){
 const t=Math.max(0,Math.ceil((Date.parse(countdownIso)-Date.now())/1000))
 const units=['DAYS','HOURS','MINS','SECS']
 ;[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].forEach((v,i)=>{
  const digits=String(v).padStart(2,'0')
  const cell=$('timer').children[i]||$('timer').appendChild(document.createElement('span'))
  if(cell.dataset.value===digits)return
  cell.dataset.value=digits
  cell.innerHTML='<span>'+digits+'</span><small>'+units[i]+'</small>'
 })
}
tick(); setInterval(tick,1000)
const ride=ring.querySelector('.ride'),seat=ride.querySelector('img'),links=ride.querySelectorAll('i')
let startX=null,theta=0,speed=0,release=null,previous=0,seen=false
const calm=false
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(ring)
function moveSwing(time){
 const dt=Math.min(.04,(time-previous)/1000)
 previous=time
 if(release!==null&&time-release>1930){ride.style.opacity=0;return}
 requestAnimationFrame(moveSwing)
 if(!seen||calm)return
 if(startX===null){
  const drive=release===null?.95*Math.sin(time*.0022):0
  speed+=(drive-29*Math.sin(theta)-1.3*speed)*dt
  theta+=speed*dt
 }
 const x=100*.81*Math.sin(theta),y=100*.81*(Math.cos(theta)-1)
 for(const link of links){link.style.transformOrigin='50% 0';link.style.transform='rotate('+-theta+'rad)'}
 seat.style.transform='translate('+x*ride.clientHeight/seat.clientWidth+'%,'+y*ride.clientHeight/seat.clientHeight+'%) rotate('+-theta*.12+'rad)'
 if(release!==null)ride.style.opacity=Math.min(1,Math.max(0,(1850-time+release)/550))
}
requestAnimationFrame(moveSwing)
ring.onpointerdown=e=>{
 if(release!==null)return
 startX=e.clientX;ring.setPointerCapture(e.pointerId)
}
ring.onpointermove=e=>{
 if(startX===null||release!==null)return
 theta=Math.max(-.48,Math.min(.48,(e.clientX-startX)/ride.clientHeight))
 speed=0
}
ring.onpointercancel=()=>{startX=null}
ring.onpointerup=e=>{
 if(startX!==null&&Math.abs(e.clientX-startX)>12)ring.click()
 startX=null
}
ring.onclick=()=>{
 if(release!==null)return
 speed=Math.abs(theta)>.1?Math.sign(theta)*.42:2.25
 startX=null;release=performance.now()
 ring.classList.add('shown')
 ring.setAttribute('aria-label',(cfg&&cfg.countdownAria)||'Countdown to 14 March 2027 at 5 PM in Udaipur')
}
const gallery=$('gallery')
let index=0
function change(n){gallery.scrollTo({left:n*(gallery.scrollWidth-gallery.clientWidth)/2,behavior:'smooth'})}
$('prev').onclick=()=>change(index-1)
$('next').onclick=()=>change(index+1)
gallery.onscroll=()=>{
 index=Math.max(0,Math.min(2,Math.round(2*gallery.scrollLeft/Math.max(1,gallery.scrollWidth-gallery.clientWidth))))
 $('count').textContent=(index+1)+' / 3'
 $('prev').disabled=index===0
 $('next').disabled=index===2
}
gallery.onscroll()
const form=document.querySelector('form'),statusLine=document.querySelector('output')
for(const b of $('answer').children)b.onclick=()=>{
 for(const a of $('answer').children)a.setAttribute('aria-pressed',String(a===b))
 $('attending').hidden=b!==$('answer').firstElementChild
}
for(const b of $('events').children)b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))
form.oninput=()=>statusLine.textContent='Demo replies stay on this device.'
form.onsubmit=e=>{
 e.preventDefault()
 const attending=!$('attending').hidden
 const events=attending?Array.from(document.querySelectorAll('#events [aria-pressed=true]'),a=>a.textContent):[]
 if(attending&&!events.length){statusLine.textContent='Choose at least one celebration.';return}
 const data=Object.fromEntries(new FormData(form))
 if(!attending)data.guests=0
 try{
 localStorage.setItem((cfg&&cfg.rsvpKey)||'meera-arjun-rsvp',JSON.stringify({...data,attending,events}))
 statusLine.textContent='Thank you! Your demo reply is saved on this device only.'
 if(cfg&&cfg.whatsappPhone){
  const digits=String(cfg.whatsappPhone).replace(/\D+/g,'')
  if(digits){
   const msg=attending
    ?`Hello! ${data.guest} confirms attendance (${data.guests} guest${Number(data.guests)===1?'':'s'}) for: ${events.join(', ')}.${data.note?` Note: ${data.note}`:''}`
    :`Hello! ${data.guest} sends warm wishes but cannot attend.${data.note?` Note: ${data.note}`:''}`
   window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`,'_blank','noopener')
   statusLine.textContent='Reply saved & opened in WhatsApp!'
  }
 }
 }catch{statusLine.textContent='Your browser blocked local storage. Reply wasn’t saved.'}
}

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

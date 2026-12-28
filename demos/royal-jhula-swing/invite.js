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
 const path='M200 12 Q187 35 156 39 Q123 40 113 61 Q65 55 61 96 Q23 98 25 136 Q0 147 17 178 L17 652 Q17 690 57 690 L184 690 L200 703 L216 690 L343 690 Q383 690 383 652 L383 178 Q400 147 375 136 Q377 98 339 96 Q335 55 287 61 Q277 40 244 39 Q213 35 200 12 Z'
 let arch='<path id="arch'+id+'" d="'+path+'"/>'
 return `<svg viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true"><defs>${arch}<linearGradient id="gold${id}" x2="1" y2=".2"><stop stop-color="#a96b28"/><stop offset=".2" stop-color="#f2d69c"/><stop offset=".48" stop-color="#b67928"/><stop offset=".73" stop-color="#ffe7a4"/><stop offset="1" stop-color="#b07932"/></linearGradient></defs>
 <g stroke="url(#gold${id})"><use href="#arch${id}" fill="#ffebd0" stroke-width="8"/><use href="#arch${id}" stroke="#fff1bd" stroke-width="2" fill="none"/><use href="#arch${id}" transform="translate(7 16) scale(.965 .966)" stroke-width="2" fill="none"/>
 ${[1,-1].map(s=>`<g transform="translate(200 23) scale(${s} 1)" fill="none" stroke-width="2"><path d="M0 20Q38 69 83 62Q130 60 130 97Q130 120 113 114Q100 104 113 97Q125 97 119 104 M0 24Q44 96 87 81Q147 61 169 149" /><path stroke-width="7" stroke-linecap="round" stroke-dasharray="1 10" d="M0 41Q47 102 96 85Q153 69 174 152"/><path fill="#c78047" d="M0 49Q-6 29 0 15Q6 29 0 49Q2 29 18 27Q14 44 0 49Z"/></g>`).join('')}</g></svg>`
}
$('cards').innerHTML=events.map(([name,caption,day,time,place],i)=>`<article class="rise"><div class="frame">${frame(i)}</div><div class="edge"></div><div class="edge right"></div><img src="ritual${i}.webp" alt=""><h2>${name}</h2><em>${caption}</em><b>${day.toUpperCase()}</b><strong>${time}</strong><span>${place}</span><img class="flowers" src="orn0.webp" alt=""><img class="flowers" src="orn0.webp" alt=""></article>`).join('')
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
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(ring)
function moveSwing(time){
 const dt=Math.min(.04,(time-previous)/1000)
 previous=time
 if(release!==null&&time-release>1930){ride.style.opacity=0;return}
 requestAnimationFrame(moveSwing)
 if(!seen||calm)return
 if(startX===null){
  const drive=release===null?1.45*Math.sin(time*.0024):0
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

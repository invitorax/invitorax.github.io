// Navigation, calendar exports, countdown, interactive RSVP and photo stack.
const main=$('main'), stage=$('#stage'), nav=$('nav'), audio=$('audio'), dialog=$('dialog')
const sectionClasses=['cover','arrive','letter','calendarPage','events','clothes','photos','venues','rsvp','ending']
const title=C.bride.first+' '+C.join+' '+C.groom.first
document.title=title+' · '+fullDate(W)+' · '+C.city
for(const [key,value] of Object.entries(C.theme))document.documentElement.style.setProperty('--'+key,value)
function resize() {
  const ratio = innerWidth / Math.max(1, innerHeight);
  main.style.setProperty('--sx', ratio <= 0.58 ? innerWidth / 432 : Math.min(innerWidth / 432, innerHeight / 880));
  main.style.setProperty('--sy', ratio <= 0.58 ? innerHeight / 960 : Math.min(innerHeight / 960, innerWidth / 400));
  main.style.setProperty('--scale', Math.min(innerWidth / 432, innerHeight / 960));
}
resize();addEventListener('resize',resize)
if(window.visualViewport)visualViewport.addEventListener('resize',resize)
function fit(){
 for(const n of all('section:last-child .fit')){
  n.style.fontSize=n.style.getPropertyValue('--layer-font')
  let size=parseFloat(getComputedStyle(n).fontSize)
  while(n.clientWidth&&n.scrollWidth>n.clientWidth+2&&size>10)n.style.fontSize=--size+'px'
 }
}
let index=-1,active,activeCtx,wait,mode=M.auto||location.hash==='#play',reveal=false,lastMove=0,muted=false,locked=false,photo=0,guest='',answer=''
gsap.globalTimeline.timeScale(M.speed)
audio.src=A.audio
$('#sound').ariaLabel=T.music;$('#menu').ariaLabel=T.menu;$('#advance').ariaLabel=T.next
nav.innerHTML=button('close','×')+el('script',monogram)+T.sections.map((n,i)=>button('go-'+i,n)).join('')+button('play',T.full)
nav.firstChild.ariaLabel=T.close
function music(on){muted=!on;if(on)audio.play().catch(()=>{});else audio.pause()}
audio.onplay=audio.onpause=()=>{$('#sound').classList.toggle('on',!audio.paused);$('#sound').setAttribute('aria-pressed',!audio.paused)}
function manual(){mode=false;clearTimeout(wait)}
function later(fn,secs){clearTimeout(wait);if(mode)wait=setTimeout(fn,secs*1000/M.speed)}
function controls(){
 $('#menu').hidden=index===0||locked
 $('#advance').hidden=index===0||index===9||locked
 $('#advance span').textContent=index===1?T.scroll:''
 $('#sound').hidden=index===0;$('#quick').hidden=index===0||(!locked&&index!==1&&index!==9)
 $('#quick').textContent=locked?T.skip:T.replayIcon+' '+T.replay
}
function ready(){
 locked=false;controls()
 if(index===3&&!reveal)later(revealDate,.87)
 else if(index!==9)later(()=>step(1),M.hold[index])
 else mode=false
}
function openRose(){
 if(locked||index!==0)return
 if(!muted)music(true)
 active?.progress(1);clearTimeout(wait);activeCtx?.kill();active?.kill()
 gsap.set('.stopper',{y:0,rotation:0});gsap.set('.contactShadow',{scaleX:1,opacity:1})
 locked=true;controls()
 active=blossom()
}
function show(i,dir=0,instant=false){
 if(i<0||i>=scenes.length)return
 clearTimeout(wait);lastMove=Date.now();active?.kill();replayFlight?.kill();heartPulseTween?.kill();activeCtx?.kill();$('.blast')?.remove();nav.hidden=true
 for(const extra of all('#stage section.leaving'))extra.remove()
 let old=stage.querySelector('section:not(.leaving)')
 if(old){
  old.inert=true;old.classList.add('leaving')
  if(instant){old.remove()}
  else if(dir){gsap.to(old,{y:-160*dir,scale:0.96,opacity:0.25,duration:.62/M.speed,ease:'power3.inOut',force3D:true,onComplete:()=>old.remove()})}
  else{gsap.to(old,{opacity:0,scale:1.025,duration:.48/M.speed,ease:'power2.inOut',force3D:true,onComplete:()=>old.remove()})}
 }
 index=i;photo=0;reveal=false;locked=i===1&&!instant;controls()
 let section=document.createElement('section')
 section.className=sectionClasses[i];section.ariaLabel=T.sections[i]
 section.innerHTML=scenes[i]();stage.append(section);applyLayers(section)
 if(i===3){gsap.set('.reveal',{autoAlpha:0});tick()}
 if(i===5)tip(E.findIndex(e=>e.tip))
 if(i===8){
  const f=section.querySelector('form')
  f.elements.guest.value=guest;f.elements.reply.value=answer
  f.oninput=()=>{guest=f.elements.guest.value;answer=f.elements.reply.value}
  f.onsubmit=reply
 }
 customize(section);section.style.setProperty('--swing',(M.pendantSwing||0)+'deg');fit();document.fonts.ready.then(fit);atmosphere(i)
 activeCtx=gsap.context(()=>{active=animateScene(i,dir,ready)},section)
 if(instant)active.progress(1)
 if(window.STUDIO)inspectScene(section)
}
function step(dir){
 if(!nav.hidden||dialog.open)return
 if(index===0&&dir>0)return openRose()
 if(index===3&&dir>0&&!reveal)return revealDate()
 show(index+dir,dir)
}
function revealDate(){
 if(reveal||index!==3)return
 reveal=true;active.progress(1);clearTimeout(wait);gsap.killTweensOf('.slider')
 active=gsap.timeline({onComplete:ready}).to('.slider',{x:-207,rotation:-14,duration:.43,ease:'power2.inOut',force3D:true})
 .to('.ribbon,.slideHint',{opacity:0,y:-12,duration:.27,pointerEvents:'none'})
 .fromTo('.reveal',{y:19,autoAlpha:0},{y:0,autoAlpha:1,duration:.58,ease:'power2.out'})
}
function flip(){
 let deck=all('.print');if(deck.length<2||gsap.isTweening(deck))return
 let top=deck[photo];photo=(photo+1)%deck.length
 gsap.to(top,{x:-412,y:22,rotation:-22,duration:.46,ease:'power2.in',force3D:true,onComplete:()=>{
  if(!top.isConnected||index!==6)return
  deck.forEach((p,i)=>{let n=(i-photo+deck.length)%deck.length;p.style.zIndex=deck.length-n;gsap.to(p,{x:0,y:0,rotation:[-2,6,-8][n%3],duration:.56,ease:'back.out(1.25)',force3D:true})})
  $('.caption').textContent=C.photos[photo].caption;gsap.from('.caption',{opacity:0,y:12,duration:.42,ease:'power2.out',force3D:true})
 }})
}
function tip(n){
 let e=E[n];if(!e)return
 $('#tip').innerHTML=el('caps ruled',e.name)+el('italic',e.tip||e.colour)
}
function localTime(e){
 const raw=Date.parse(e.date+'T'+e.time+':00Z')
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:C.timeZone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(raw)
 let f=Object.fromEntries(parts.map(p=>[p.type,+p.value]))
 return 2*raw-Date.UTC(f.year,f.month-1,f.day,f.hour,f.minute)
}
const wedding=localTime(W)
function tick(){
 let timer=$('#timer');if(!timer)return
 let s=Math.max(0,Math.floor((wedding-Date.now())/1000))
 timer.innerHTML=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map((n,i)=>'<span>'+String(n).padStart(2,'0')+'<small>'+esc(T.countdown[i])+'</small></span>').join('·')
}
setInterval(tick,1000)
function save(list){
 const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace('.000','')
 const encode=s=>s.replace(/[\\;,]/g,c=>'\\'+c).replace(/\n/g,'\\n')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding//Invitation//EN']
 for(let e of list)lines.push('BEGIN:VEVENT','UID:'+localTime(e)+'-'+E.indexOf(e)+'@wedding.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(localTime(e)),'SUMMARY:'+encode(e.name+' – '+title),'LOCATION:'+encode(C.venues[e.venue].map),'END:VEVENT')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.concat('END:VCALENDAR','').join('\r\n')],{type:'text/calendar'}));a.download=title+' '+(list.length===1?list[0].name:T.celebrations)+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function popup(text,options=[]){
 dialog.querySelector('div').textContent=text;let f=dialog.querySelector('footer');f.replaceChildren()
 for(let [label,fn] of [...options,[T.close,()=>dialog.close()]]){
 let b=document.createElement('button');b.textContent=label;b.onclick=fn;f.append(b)
 }
 dialog.showModal()
}
function reply(e){
 e.preventDefault();manual()
 if(!guest.trim()||!answer)return popup(T.validation)
 let text=guest.trim()+' — '+(answer==='0'?T.accepted:T.declined)+' · '+title+' · '+range+', '+C.city
 const finish=()=>{dialog.close();show(9,1)}
 popup(text,[[T.share,async()=>{
 if(C.whatsapp||!navigator.share)window.open('https://wa.me/'+C.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(text),'_blank','noopener')
 else try{await navigator.share({text});finish()}catch(err){if(err.name!=='AbortError')dialog.querySelector('div').textContent=text}
 }],[T.unsent,finish]])
}
function maps(i){window.open('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(C.venues[i].map),'_blank','noopener')}
stage.addEventListener('click',e=>{
 let act=e.target.closest('[data-action]')?.dataset.action
 if(!act)return
 manual()
 let [verb,n]=act.split('-')
 if(verb==='hop'&&index===3){
  if(active.isActive()||replayFlight?.isActive())return
  replayFlight=calendarFlight(stage.querySelector('section:not(.leaving)')||stage.lastElementChild)
 }
 if(verb==='open')openRose()
 if(verb==='reveal')revealDate()
 if(verb==='save')save([W])
 if(verb==='saveAll')save(E)
 if(verb==='flip')flip()
 if(verb==='map')maps(n)
 if(verb==='tip'){tip(n);gsap.from('#tip',{opacity:0,y:10})}
 if(verb==='event'){
 const v=E[n];popup([v.name,fullDate(v),clock(v),C.venues[v.venue].name].join(' · '),[[T.directions,()=>maps(v.venue)],[T.add,()=>save([v])]])
 }
})
$('#sound').onclick=()=>music(audio.paused)
$('#advance').onclick=()=>{manual();step(1)}
$('#quick').onclick=()=>{manual();locked?show(1,0,true):show(0)}
$('#menu').onclick=()=>{manual();nav.hidden=false;if(!reducedMotion){gsap.fromTo(nav,{opacity:0},{opacity:1,duration:.26,ease:'power2.out'});gsap.fromTo(nav.querySelectorAll('button'),{opacity:0,y:10},{opacity:1,y:0,stagger:.025,duration:.3,ease:'power2.out',force3D:true})}}
nav.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 nav.hidden=true
 const [verb,n]=b.dataset.action.split('-')
 if(verb==='play'){mode=true;if(!muted)music(true);show(0)}
 if(verb==='go')show(+n)
}
let start
main.addEventListener('pointerdown',e=>{
 if(e.target.closest('input,form,nav')){manual();return}
 start=[e.clientX,e.clientY]
})
main.onpointercancel=()=>start=null
main.addEventListener('pointerup',e=>{
 if(!start)return
 const x=e.clientX-start[0],y=e.clientY-start[1];start=null
 if(Math.max(Math.abs(x),Math.abs(y))<31)return
 manual()
 if(index===6&&Math.abs(x)>Math.abs(y))flip()
 else if(index===3&&x< -30&&!reveal)revealDate()
 else if(Math.abs(y)>31)step(y>0?-1:1)
})
addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>12&&Date.now()-lastMove>920){manual();lastMove=Date.now();step(Math.sign(e.deltaY))}})
onkeydown=e=>{
 if(e.target.matches('.grid')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();return}
 if(e.key==='Escape')nav.hidden=true
 if(e.target.tagName==='INPUT'||dialog.open||!nav.hidden)return
 if(['ArrowDown','ArrowRight','PageDown','ArrowUp','ArrowLeft','PageUp'].includes(e.key)){manual();step(['ArrowDown','ArrowRight','PageDown'].includes(e.key)?1:-1)}
}
const design=window.STUDIO
if(location.hash==='#poster')document.documentElement.classList.add('poster')
if(design){mode=false;muted=true}
show(design?.page??(location.hash==='#calendar'?3:location.hash==='#arrival'?1:0),0,design?.still||location.hash==='#poster')
for(const src of new Set([...Object.values(A),...Object.values(C.frame),...E.flatMap(e=>[e.photo,e.attire,e.partner]),...C.photos.map(p=>p.src)].filter(s=>s&&s!==A.audio))){
 const img=new Image();img.decoding='async';img.src=file(src);img.decode?.().catch(()=>{})
}

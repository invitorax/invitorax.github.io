import {projectNames,officeProjection,createJourney} from "./railway.js";
import {applyLighting} from "./lighting.js";
"use strict";
const q=(s)=>document.querySelector(s), qa=(s)=>[...document.querySelectorAll(s)];
const scenes=[
 {name:"Departure",time:3.6,start:0},
 {name:"Save the date",time:7.1,start:6.35},
 {name:"Celebrations",time:10.7,start:10.22},
 {name:"Dinner",time:14.3,start:13.65},
 {name:"The venue",time:17.85,start:17.07},
 {name:"RSVP",time:25,start:22.41},
 {name:"Guestbook",time:32.1,start:28.12},
 {name:"Thank you",time:39.0,start:37.5}
];
const stage=q("#stage"), overlay=q("#overlay"), reference=q("#reference");
const storage={get(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const form=q('#rsvpForm'),ticket=q('.kiosk'),guest=q('#guestName'),guestCount=q('#guestCount');
const events=qa('[data-event]'),choices=()=>events.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.event);
let ticketView='',replyStarted=false,finishing=false;
function setTicketView(view){
  if(view===ticketView)return;
  ticketView=view;
  q('#nameStep').hidden=view!=='name';
  q('#eventStep').hidden=view!=='events';
  q('#ticketReceipt').hidden=view!=='receipt';
  q('#acceptTicket').textContent=finishing?'Confirm reply':'We will come';
  q('#declineTicket').textContent=finishing?'Go back':'Sorry, we cannot';
  q('#nameHint').textContent='Your reply is saved on this device.';
  q('#eventHint').textContent=''
}
function setCount(value){
  const n=Math.min(5,Math.max(1,Number(value)||1));
  guestCount.value=String(n);
  q('#takeGuest').disabled=n===1;
  q('#addGuest').disabled=n===5
}
function receipt(record,saved){
  q('#savedName').textContent=record.name;
  if(!q('#message').value)q('#wishName').value=record.name;
  q('#receiptStamp').textContent=record.attending?'See you at '+(record.events?.length===1?'the '+record.events[0].toLowerCase():'the celebration')+'!':'You will be missed!';
  q('#rsvpStatus').textContent=saved?'Reply saved on this device.':'Could not save on this device.';
  setTicketView('receipt')
}
// A short screen can show a full platform or a large form. Reuse the same
// ticket, including unsent selections, in the accessible enlarged view.
const zoomTicket=q('#ticketZoom'),ticketDialog=q('#ticketDialog'),sheet=q('#ticketSheet');
const reservation=q('.reservation');
function sizeTicket(){
  sheet.style.zoom=Math.min(1,Math.max(.62,(innerWidth-26)/410))
}
function enlargeTicket(postal=false){
  if(ticketDialog.open||compare)return;
  halt();sizeTicket();
  if(postal&&!writing&&!posted)compose();
  ticketDialog.classList.toggle('postal',postal);
  ticketDialog.setAttribute('aria-label',postal?'Write a postcard':'Wedding ticket');
  q('#closeTicket').setAttribute('aria-label',postal?'Close enlarged postcard':'Close enlarged ticket');
  sheet.append(postal?mailStock:reservation);
  ticketDialog.showModal();
  ticketDialog.scrollTop=Math.max(0,(ticketDialog.scrollHeight-ticketDialog.clientHeight)*.74)
}
zoomTicket.onclick=()=>enlargeTicket(scene===6);
q('#closeTicket').onclick=()=>ticketDialog.close();
ticketDialog.addEventListener('close',()=>{if(!ticketDialog.open)restoreStock()});
ticketDialog.addEventListener('click',event=>{
  if(event.target===ticketDialog)ticketDialog.close()
});
window.addEventListener('resize',()=>{if(ticketDialog.open)sizeTicket()});
const prev=storage.get("wedding-express-rsvp");
setCount(prev?.guests);
if(prev?.name){
  guest.value=prev.name;replyStarted=true;
  if(prev.events?.length)events.forEach(b=>b.setAttribute('aria-pressed',String(prev.events.includes(b.dataset.event))));
  receipt(prev,true)
}else setTicketView('events');
// Show the two steps in the order of the filmed approach. As soon as a guest
// interacts their choices take precedence, even if they scroll back and forth.
function followTicket(time){
  if(!replyStarted)setTicketView(time<24.88?'name':'events')
}
function startReply(){replyStarted=true}
form.addEventListener('pointerdown',startReply);
form.addEventListener('focusin',startReply);
form.addEventListener('input',startReply);
q('#takeGuest').onclick=()=>setCount(Number(guestCount.value)-1);
q('#addGuest').onclick=()=>setCount(Number(guestCount.value)+1);
for(const button of events)button.onclick=()=>{
  const selected=button.getAttribute('aria-pressed')==='true';
  button.setAttribute('aria-pressed',String(!selected));
  q('#eventHint').textContent=choices().length?'':'Please choose an event.'
};
function showName(finish){
  finishing=finish;setTicketView('name');if(ticket.getBoundingClientRect().width<287)enlargeTicket();guest.focus({preventScroll:true})
}
q('#editName').onclick=()=>showName(false);
q('#changeReply').onclick=()=>showName(false);
function saveReply(attending){
  const record={name:guest.value.trim(),attending,guests:attending?guestCount.value:'0',events:attending?choices():[],time:new Date().toISOString()};
  receipt(record,storage.set('wedding-express-rsvp',record));
  q('#changeReply').focus({preventScroll:true})
}
form.addEventListener('submit',e=>{
  e.preventDefault();startReply();
  const action=e.submitter?.value||(ticketView==='name'?'yes':'reply');
  if(action==='no'&&finishing){finishing=false;setTicketView('events');return}
  if(action==='reply'&&!choices().length){
    q('#eventHint').textContent='Please choose an event.';events[0].focus({preventScroll:true});return
  }
  if(!guest.value.trim()){
    if(ticketView==='events')showName(true);
    else{q('#nameHint').textContent='Please enter your name.';guest.focus({preventScroll:true})}
    return
  }
  if(action==='no'){saveReply(false);return}
  if(action==='yes'&&!finishing){setTicketView('events');q('#addGuest').focus({preventScroll:true});return}
  if(!choices().length){setTicketView('events');q('#eventHint').textContent='Please choose an event.';return}
  saveReply(true)
});
const mailStop=q('.mail-stop'),mailStock=q('.mail-stock'),mailLabel=q('#letterSign');
const wishForm=q('#wishForm'),wishName=q('#wishName'),wishMessage=q('#message');
const flight=q('#mailFlight'),postTitle=q('#postTitle'),receiptPanel=q('#wishReceipt');
let writing=false,posted='',sendingAt=null,postPhase=-1,viewKey='',postClock=null;
let followingPost=false;
const keystrokes=[930,933,937,938,942,946,947,951,964,966,967,969,971,974,977,979,981,982];
function compose(focus=false){
  if(sendingAt!==null)return;
  writing=true;posted='';q('#wishError').textContent='';
  viewKey='';
  flight.setAttribute('hidden','');
  displayPost(postClock?.time??32.1);
  if(focus){
    halt();
    if(!compare&&mailStop.getBoundingClientRect().width<292)enlargeTicket(true);
    (wishName.value.trim()?wishMessage:wishName).focus({preventScroll:true})
  }
}
function displayPost(time){
  const frame=time*30;
  // The filmed example animates only placeholders. It can never submit a
  // name or replace typed text. Guest input takes priority over playback.
  if(mode==='play'||mode==='scroll')followingPost=true;
  if(mode==='travel')followingPost=false;
  const demo=!writing&&!posted&&!reduce&&(compare||previewPost||followingPost);
  const answered=!!posted||(demo&&frame>=1002-1e-4&&frame<1036);
  const sample=demo&&!answered&&frame>=896&&frame<1002;
  const length=sample?keystrokes.filter(f=>f<=frame+.0001).length:0;
  const key=[answered,posted,sample,length,compare].join('|');
  if(key!==viewKey){
    viewKey=key;
    wishName.placeholder=sample?'Arun':'Your name';
    wishForm.classList.toggle('sample-name',sample&&(compare||previewPost));
    wishMessage.placeholder=length?'Happy Married Life'.slice(0,length):'Write your wishes here';
    wishForm.hidden=answered;receiptPanel.hidden=!answered;
    mailStop.classList.toggle('sent',answered);
    if(answered){
      q('#sender').textContent=posted||(!compare&&!previewPost&&wishName.value)||'Arun';
      q('#wishStatus').textContent=posted?'Your wish is saved on this device.':'A preview of your postcard';
      q('#anotherWish').textContent=posted?'Write one more':'Write your own'
    }
  }
  // The printed title resolves before the form as the camera approaches.
  const active=writing||posted||ticketDialog.open;
  postTitle.style.opacity=active?1:ease((time-28.49)/.37);
  const formOpacity=active?1:ease((time-29.48)/.26)*(1-ease((time-34.43)/.22));
  wishForm.style.opacity=receiptPanel.style.opacity=formOpacity;
  wishForm.inert=receiptPanel.inert=formOpacity<.2;
  if(sendingAt!==null)return postPhase;
  return demo ? Math.round((frame-1004)*1e6)/1e6 : -1
}
function placeEnvelope(faces){
  flight.toggleAttribute('hidden',!faces?.note);
  if(faces?.note){
    flight.style.transform='matrix3d('+faces.note.join(',')+')';
    flight.style.clipPath='inset('+(faces.inserted*100)+'% 0 0 0)'
  }
}
function animatePost(now){
  // Never couple a real submission to scroll speed or the sample message.
  if(sendingAt===null)return;
  if(sendingAt===0)sendingAt=now;
  postPhase=(now-sendingAt)*.03-2;
  if(postPhase>=10||!postClock||reduce){
    postPhase=-1;sendingAt=null;flight.setAttribute('hidden','');return
  }
  const {time,width,height,aspect}=postClock;
  placeEnvelope(officeProjection(time,width,height,aspect,postPhase));
  requestAnimationFrame(animatePost)
}
function restoreStock(){
  if(sheet.contains(mailStock))mailStop.prepend(mailStock);
  if(sheet.contains(reservation))ticket.prepend(reservation);
  ticketDialog.classList.remove('postal')
}
function beginWish(e){
  if(!writing)compose();
  if(e.type==='pointerdown'&&!compare&&!ticketDialog.open&&
    (e.target===wishName||e.target===wishMessage)&&mailStop.getBoundingClientRect().width<292){
    e.preventDefault();enlargeTicket(true);e.target.focus({preventScroll:true})
  }
}
wishForm.addEventListener('pointerdown',beginWish);
wishForm.addEventListener('focusin',beginWish);
wishForm.addEventListener('input',()=>{if(!writing)compose();q('#wishError').textContent=''});
q('#anotherWish').onclick=()=>{if(sendingAt===null)compose(true)};
wishForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(sendingAt!==null||posted)return;
  const name=wishName.value.trim(),message=wishMessage.value.trim();
  if(!name||!message){
    q('#wishError').textContent=!name?'Please enter your name.':'Please write a wish.';
    (!name?wishName:wishMessage).focus();return
  }
  const saved=storage.get('wedding-express-wishes');
  const entries=Array.isArray(saved)?saved:[];
  entries.push({name,message,time:new Date().toISOString()});
  if(!storage.set('wedding-express-wishes',entries)){
    q('#wishError').textContent='Could not save on this device. Please try again.';return
  }
  halt();
  if(ticketDialog.open){ticketDialog.close();restoreStock()}
  posted=name;writing=true;wishMessage.value='';postPhase=-1;
  displayPost(t);q('#anotherWish').focus({preventScroll:true});
  if(!reduce){sendingAt=0;requestAnimationFrame(animatePost)}
});
q("#share").addEventListener("click",async()=>{const link=new URL(location.href);link.hash="";link.searchParams.delete("frame");link.searchParams.delete("play");const data={title:"Priya & Arjun · The Wedding Express",text:"You're invited to our wedding!",url:link.href};try{if(navigator.share){await navigator.share(data);q("#shareStatus").textContent="Invitation shared."}else if(navigator.clipboard){await navigator.clipboard.writeText(data.url);q("#shareStatus").textContent="Invitation link copied."}else q("#shareStatus").textContent="Copy this page's address to share."}catch(e){if(e.name!=="AbortError")q("#shareStatus").textContent="Copy this page's address to share."}});
const music=q("#music"),musicToggle=q("#musicToggle");music.volume=.34;
let sfxCtx=null,steamBuf=null,lastHornAt=-9999,queuedHornUntil=0;
function getSfx(){
  if(sfxCtx||reduce)return sfxCtx;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  try{sfxCtx=new AC()}catch{return null}
  return sfxCtx;
}
function playDepartureHorn(force=false,level=1){
  if(reduce||recording)return false;
  const nowMs=performance.now();
  if(!force&&nowMs-lastHornAt<3400)return false;
  const ctx=getSfx();if(!ctx)return false;
  if(ctx.state==="suspended"){
    ctx.resume().then(()=>{if(ctx.state==="running")playDepartureHorn(force,level)}).catch(()=>{});
    if(ctx.state==="suspended"){queuedHornUntil=nowMs+15000;return false}
  }
  lastHornAt=nowMs;queuedHornUntil=0;
  const t0=ctx.currentTime+.02;
  // Two-tone brass steam train horn (two-blast departure cadence)
  const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(1450,t0);lp.Q.value=1.35;
  const master=ctx.createGain();master.gain.value=.24*level;master.connect(ctx.destination);lp.connect(master);
  const blast=(start,dur,gainMax=1)=>{
    const g=ctx.createGain();
    g.gain.setValueAtTime(.0001,start);
    g.gain.linearRampToValueAtTime(.42*gainMax,start+.065);
    g.gain.setValueAtTime(.38*gainMax,start+dur-.16);
    g.gain.exponentialRampToValueAtTime(.0001,start+dur);
    g.connect(lp);
    for(const [freq,amp,type] of [[277.18,.48,"sawtooth"],[349.23,.40,"sawtooth"],[415.30,.32,"triangle"],[554.37,.16,"sine"]]){
      const osc=ctx.createOscillator(),vg=ctx.createGain();
      osc.type=type;vg.gain.value=amp;
      osc.frequency.setValueAtTime(freq*.98,start);
      osc.frequency.exponentialRampToValueAtTime(freq,start+.07);
      osc.frequency.exponentialRampToValueAtTime(freq*.975,start+dur);
      osc.connect(vg);vg.connect(g);osc.start(start);osc.stop(start+dur+.04)
    }
  };
  blast(t0,.44,.88);blast(t0+.58,1.18,1);
  // Pressurized steam cylinder release & rhythmic chuff synchronized with departure motion
  if(!steamBuf){
    const len=Math.floor(ctx.sampleRate*2.4);steamBuf=ctx.createBuffer(1,len,ctx.sampleRate);
    const data=steamBuf.getChannelData(0);let last=0;
    for(let i=0;i<len;i++){last=(last+(Math.random()*2-1)*.18)*.92;data[i]=last*2.2}
  }
  const src=ctx.createBufferSource();src.buffer=steamBuf;
  const bp=ctx.createBiquadFilter();bp.type="bandpass";bp.frequency.setValueAtTime(1150,t0);bp.frequency.exponentialRampToValueAtTime(540,t0+2.3);bp.Q.value=.75;
  const sg=ctx.createGain();
  sg.gain.setValueAtTime(.0001,t0);
  sg.gain.linearRampToValueAtTime(.55,t0+.14);
  sg.gain.linearRampToValueAtTime(.18,t0+.62);
  sg.gain.linearRampToValueAtTime(.46,t0+.76);
  sg.gain.linearRampToValueAtTime(.16,t0+1.18);
  sg.gain.linearRampToValueAtTime(.42,t0+1.34);
  sg.gain.exponentialRampToValueAtTime(.0001,t0+2.35);
  src.connect(bp);bp.connect(sg);sg.connect(master);src.start(t0);src.stop(t0+2.4);
  return true
}
function unlockSfx(){
  const ctx=getSfx();
  if(!ctx)return;
  if(ctx.state==="suspended")ctx.resume().then(()=>{
    if(queuedHornUntil>performance.now()&&t>=4.2&&t<=12.5)playDepartureHorn()
  }).catch(()=>{});
  else if(queuedHornUntil>performance.now()&&t>=4.2&&t<=12.5)playDepartureHorn()
}
for(const ev of ["pointerdown","touchstart","touchend","click","keydown"])window.addEventListener(ev,unlockSfx,{capture:true,passive:true});
function musicState(on){musicToggle.setAttribute("aria-pressed",String(on));musicToggle.setAttribute("aria-label",on?"Pause background music":"Play background music");musicToggle.innerHTML=on?'♫ <span class="desktop-only">Music on</span>':'♫ <span class="desktop-only">Music</span>'}
musicToggle.addEventListener("click",async()=>{unlockSfx();if(music.paused){try{await music.play();musicState(true)}catch{musicState(false)}}else{music.pause();musicState(false)}});
music.addEventListener("pause",()=>musicState(false));music.addEventListener("play",()=>musicState(true));

const world=q("#world"),movie=q("#movie"),site=q("#site"),panels=qa(".panel"),auto=q("#auto"),both=q("#playComparison");
const reduce=new URLSearchParams(location.search).get("reduced")==="1";
const frameCount=1189, fps=30, end=(frameCount-1)/fps;
const frameIndex=seconds=>Math.min(frameCount-1,Math.max(0,Math.floor(seconds*fps+.00001)));
const timeline=q("#timeline"),bar=q("#routeProgress"),rail=q("#distance");
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
let recording=location.hash==="#original";
let compare=recording||location.hash==="#compare",slowFrames=0;
// Scene and comparison links use the one-based frame number shown below the two views.
const chosenFrame=Number(new URLSearchParams(location.search).get("frame"));
const previewPost=new URLSearchParams(location.search).get('play')==='post';
const atFrame=Number.isInteger(chosenFrame)&&chosenFrame>=1&&chosenFrame<=frameCount;
const startFrame=atFrame?chosenFrame-1:26;
// Direct links into the booth show the photographed step, even on a device
// with a receipt. The saved reply stays intact until the guest submits again.
if(atFrame && prev?.name && startFrame/fps>=scenes[5].start && startFrame/fps<scenes[6].start){
  replyStarted=false;
  followTicket(startFrame/fps)
}
let mode=reduce||compare||atFrame?"held":"play",t=compare||atFrame ? startFrame/fps : reduce ? 3.6 : 0,life=t,target=reduce||compare||atFrame?3.6:end;
let anchorWidth=0,anchorHeight=0,scrollScale=0,ambientTime=0;
let scene=-1,last=0,dirty=true,draw=null,videoMode=false,aspectName="",swipe=null;
let speed=0,expectedScroll=0,scrollRange=1,origin=0,duration=0,travelAge=0;
const stops=scenes.map((s,i)=>{
  let btn=document.createElement("button");btn.className="stop";
  btn.setAttribute("aria-label",s.name);btn.title=s.name;btn.onclick=()=>go(i);
  q("#stops").append(btn);return btn
});

// Use the browser's native scrolling and momentum. Allocate less distance
// to the two stationary form shots so a swipe never feels stuck there.
const landmarks=[[0,0],[23.3,23.3],[27.55,24.8],[29.33,26.9],[34.4,28.5],[end,33.72]];
function between(rows,value,key=0){
  let i=1;while(i<rows.length-1&&rows[i][key]<value)i++;
  const a=rows[i-1],b=rows[i],u=clamp((value-a[key])/(b[key]-a[key]));
  return a[1-key]+u*(b[1-key]-a[1-key])
}
const motionStops=scenes.map((s,i)=>[s.time,i/7]);
const distance=landmarks.at(-1)[1];
if("scrollRestoration" in history)history.scrollRestoration="manual";
function writeScroll(time){
  const y=scrollRange*between(landmarks,time)/distance;
  if(Math.abs(scrollY-y)>.4)window.scrollTo(0,y);
  expectedScroll=scrollY
}
function measure(){
  const {clientWidth:width,clientHeight:height}=document.documentElement;
  if(width===anchorWidth&&height===anchorHeight)return;
  // Mobile address bars resize the viewport during a gesture. Keep the
  // distance per second constant until the width or orientation changes.
  const changed=width!==anchorWidth;
  if(changed)scrollScale=clamp(height*.297,165,298);
  anchorWidth=width;anchorHeight=height;
  rail.style.height=(height+Math.round(distance*scrollScale))+"px";
  scrollRange=Math.max(1,rail.offsetHeight-height);
  if(changed||mode!=="scroll")writeScroll(mode==="scroll"?target:t);
  dirty=true
}
function readScroll(){
  const y=clamp(scrollY,0,scrollRange);
  if(Math.abs(y-expectedScroll)<.5)return;
  expectedScroll=y;
  target=between(landmarks,y*distance/scrollRange,1);
  if(mode!=="scroll"){
    setMode("scroll");
    if(!movie.paused)movie.pause();
    if(!reference.paused)reference.pause()
  }
}
window.addEventListener("scroll",readScroll,{passive:true});
window.addEventListener("resize",measure,{passive:true});
const fades=[[2.77,4.76],[6.35,7.95],[10.22,12.36],[13.75,15.73],[17.13,20.05],[22.73,28.10],[28.09,35.46],[37.51,41]];
function panelAt(time){
  if(!recording)applyLighting(compare?frameIndex(time)/fps:time,stage,q("#light"));
  let i=0;while(i<7&&time>=scenes[i+1].start)i++;
  if(i!==scene){
    scene=i;stage.dataset.scene=i;overlay.scrollTop=0;
    zoomTicket.title=i===6?'Enlarge postcard':'Enlarge wedding ticket';
    zoomTicket.setAttribute('aria-label',zoomTicket.title);
    panels.forEach((panel,k)=>panel.hidden=k!==i);
    stops.forEach((btn,k)=>{
      btn.classList.toggle("current",k===i);btn.classList.toggle("visited",k<i);
      if(k===i)btn.setAttribute("aria-current","step");else btn.removeAttribute("aria-current")
    });
    q("#prev").disabled=i===0;q("#next").disabled=i===7;
    q("#routeLabel").textContent=i===0?"Scroll to travel":scenes[i].name;
    q("#sceneHint").textContent=scenes[i].name
  }
  bar.style.width=100*between(motionStops,time)+"%";
  if(compare){
    const frame=frameIndex(time);
    const text=(recording?"Original":scenes[i].name)+" · "+(frame+1)+" / "+frameCount;
    q("#backFrame").disabled=frame===0;
    q("#nextFrame").disabled=frame===frameCount-1;
    if(q("#matchCaption").textContent!==text)q("#matchCaption").textContent=text;
    timeline.value=frame;timeline.setAttribute("aria-valuetext","Frame "+(frame+1)+" of "+frameCount)
  }
  stage.style.setProperty("--veil",String((mode==="held"&&!compare&&time<.15)?0:1-ease((time-.46)/.42)));
  // Under heavy scrubbing the decoded picture can trail the scroll position.
  // Keep the date, ticket and postcard tied to the picture being displayed.
  if((i===1||i===5||i===6)&&videoMode&&!recording&&world.hidden){
    const frame=mainFrames.displayedFrame();
    if(frame>=0||videoPicture>=0)time=(frame>=0?frame:videoPicture)/fps;
  }
  paintCaption(i,time)
}
function paintCaption(i,time){
  const intro=i===0&&time<2.49;
  stage.classList.toggle("inviting",intro);
  const [enter,exit]=intro?[(compare||mode==="arrival"||mode==="play") ? .54 : -1,2.35]:fades[i];
  const fadeOut=i===1||i===5 ? .30 : .47;
  const rise=ease((time-enter)/.38),leave=ease((time-exit+fadeOut)/fadeOut);
  const opacity=rise*(1-leave);
  overlay.style.opacity=opacity;
  overlay.style.setProperty("--rise",((1-rise)*3-leave*(intro?17:10)).toFixed(3)+"cqh");
  overlay.inert=opacity<.35;
}
function setMode(next){
  if(next!=="scroll")speed=0;
  mode=next;
  const run=mode==="play"||mode==="travel";
  stage.classList.toggle("running",run||mode==="scroll"||mode==="arrival");
  stage.classList.toggle("scrubbing",mode==="scroll");
  auto.setAttribute("aria-pressed",String(run));
  const replayPost=previewPost&&scene===6&&t>=34.19&&!posted&&!writing;
  auto.innerHTML=run?'<span class="playmark">Ⅱ</span> Pause':replayPost?'<span class="playmark">▶</span> Replay post':t>=end-.15?'<span class="playmark">▶</span> Replay':'<span class="playmark">▶</span> Play journey';
  both.textContent=run?(recording?"Pause":"Pause both"):t>=end-.15?(recording?"Replay":"Replay both"):(recording?"Play":"Play both");
  if(run&&mode==="play"){mainFrames.stop();sourceFrames.stop()}
  dirty=true
}
// Keep the last complete picture visible until its replacement is decoded.
function scrubLayer(video){
  const canvas=document.createElement("canvas");
  canvas.className="scrub-picture";canvas.setAttribute("aria-hidden","true");canvas.hidden=true;
  video.after(canvas);
  let id="",worker=null,ready=false,current=-1,requested=-1,displayed=-1,blocked=false;
  function stop(){
    if(requested>=0)worker?.postMessage({n:-1});
    current=requested=displayed=-1;canvas.hidden=true
  }
  function destroy(){stop();worker?.terminate();worker=null;ready=false}
  function fail(){destroy();blocked=true;cue(video,t,true)}
  function frame(name,n){
    if(blocked||!window.Worker||!window.VideoDecoder||navigator.connection?.saveData)return false;
    if(name!==id){destroy();id=name}
    if(!worker){
      try{
        worker=new Worker("frames.js");
        worker.onerror=fail;
        worker.onmessage=({data})=>{
          if(data.error){fail();return}
          if(data.ready){ready=true;return}
          const picture=data.frame;
          try{
            if(requested<0||Math.abs(data.n-requested)>Math.abs(displayed-requested)&&displayed>=0)return;
            const w=picture.displayWidth||picture.width,h=picture.displayHeight||picture.height;
            if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
            canvas.getContext("2d",{alpha:false}).drawImage(picture,0,0);
            displayed=data.n;canvas.hidden=false;
            if(video===movie)typesetFilm()
          }catch{fail()}finally{picture.close()}
        };
        worker.postMessage({name})
      }catch{fail();return false}
    }
    if(current!==n){requested=current=n;worker.postMessage({n})}
    return ready
  }
  return {stop,destroy,frame,displayedFrame:()=>canvas.hidden?-1:displayed}
}
// While both views play, use the presentation timestamp of the decoded
// source picture. The media clock can lead that picture by an entire frame.
let sourceTime=-1;
if(reference.requestVideoFrameCallback){
  const presented=(now,metadata)=>{
    sourceTime=metadata.mediaTime;
    reference.requestVideoFrameCallback(presented)
  };
  reference.requestVideoFrameCallback(presented);
  reference.addEventListener("seeking",()=>{sourceTime=-1})
}
function pictureTime(){
  const clock=reference.currentTime;
  if(sourceTime<0||reference.seeking||Math.abs(sourceTime-clock)>.09)return clock;
  return Math.round(sourceTime*fps)/fps
}
const mainFrames=scrubLayer(movie),sourceFrames=scrubLayer(reference);
// Keep the station lettering in the document. Both stations read the
// invitation heading, so updating a name changes it throughout the journey.
const officeSign=q('#ticketSign'),landscape=q('#landscape');
function placeOffice(time,width,height,aspect){
  postClock=time>=27.8&&time<=35.96?{time,width,height,aspect}:null;
  const phase=postClock?displayPost(time):-1;
  if(postClock||landscape.style.getPropertyValue('--postal-focus')){
    const softness=ease((time-29.19)/.59)-ease((time-34.49)/.52);
    if(softness>0)landscape.style.setProperty('--postal-focus',String(softness));
    else landscape.style.removeProperty('--postal-focus')
  }
  const faces=officeProjection(time,width,height,aspect,phase);
  mailLabel.hidden=!faces?.letters;
  if(faces?.letters)mailLabel.style.transform='matrix3d('+faces.letters.join(',')+')';
  if(faces?.card){
    mailStop.style.transform='matrix3d('+faces.card.join(',')+')';
    mailStop.removeAttribute('aria-hidden')
  }else if(!mailStop.hasAttribute('aria-hidden'))mailStop.setAttribute('aria-hidden','true');
  placeEnvelope(faces);
  // Restore the wider film gate as the camera passes both counters.
  if(faces?.overscan){
    const {vw,vh}=faces;
    landscape.style.setProperty('--gate-w',vw+'px');
    landscape.style.setProperty('--gate-h',vh+'px');
    landscape.style.setProperty('--gate-left',(width-vw)/2+'px');
    landscape.style.setProperty('--gate-top',(height-vh)*.56+'px');
    landscape.classList.add('framed')
  }else landscape.classList.remove('framed');
  officeSign.hidden=!faces?.sign;
  if(faces?.sign)officeSign.style.transform='matrix3d('+faces.sign.join(',')+')';
  if(faces?.paper){
    const matrix=faces.paper;
    ticket.style.transform='matrix3d('+matrix.join(',')+')';
    ticket.removeAttribute('aria-hidden');
    followTicket(time)
  }else if(!ticket.hasAttribute('aria-hidden'))ticket.setAttribute('aria-hidden','true')
}
const plate=q("#stationNames");
const names=qa(".hero h1 .given-name");
qa("#stationNames .plate-name").forEach((line,i)=>line.textContent=names[i].textContent);
let lastTypeTime=-1,priorWidth=0,priorHeight=0,priorAspect=-1,priorSize=0;
function typeset(time,aspect=0){
  const width=stage.clientWidth,height=stage.clientHeight;
  if(recording||!width||!height){
    plate.hidden=true;officeSign.hidden=true;flight.setAttribute('hidden','');mailLabel.hidden=true;lastTypeTime=-1;return
  }
  if(time===lastTypeTime&&priorWidth===width&&priorHeight===height&&priorAspect===aspect)return;
  priorWidth=width;priorHeight=height;priorAspect=aspect;lastTypeTime=time;
  placeOffice(time,width,height,aspect);
  const position=projectNames(time,width,height,aspect);
  if(!position){plate.hidden=true;return}
  if(priorSize!==position.h){
    priorSize=position.h;
    plate.style.width=position.w+"px";
    plate.style.height=position.h+"px";
    plate.style.fontSize=position.h+"px"
  }
  plate.style.transform="matrix3d("+position.matrix.join(",")+")";
  plate.style.clipPath=position.cut||"none";
  plate.hidden=false
}
// Fallback video and the worker can finish in a different order during a
// fast scroll. Associate the letters with the presented frame in each case.
let videoPicture=-1;
function typesetFilm(){
  if(!videoMode||!world.hidden)return;
  if(!movie.requestVideoFrameCallback&&!movie.seeking&&movie.readyState>=2)videoPicture=frameIndex(movie.currentTime);
  const cached=mainFrames.displayedFrame();
  const frame=cached>=0?cached:videoPicture>=0?videoPicture:frameIndex(movie.currentTime);
  const aspect=movie.videoWidth&&movie.videoHeight?movie.videoWidth/movie.videoHeight:aspectName==="portrait"?950/1800:1.6;
  const time=frame/fps;
  if(scene===1||scene===5||scene===6)paintCaption(scene,time);
  // Wide crops of the flat fallback lose sky above the clock. Ease the
  // vertical crop into the shot, returning before the next station sign.
  const sky=ease((time-5.5)/.84)-ease((time-8.04)/1.24);
  stage.style.setProperty("--film-y",(56-30*sky).toFixed(3)+"%");
  typeset(time,aspect)
}
if(movie.requestVideoFrameCallback){
  const onVideoFrame=(now,metadata)=>{
    videoPicture=Math.round(metadata.mediaTime*fps);
    typesetFilm();
    movie.requestVideoFrameCallback(onVideoFrame)
  };
  movie.requestVideoFrameCallback(onVideoFrame)
}
movie.addEventListener("seeked",()=>{
  videoPicture=frameIndex(movie.currentTime);
  typesetFilm()
});

// Coalesce pending media seeks. A time just inside the presentation interval
// avoids resolving a rounded timestamp to its preceding frame.
function cue(media,time,force=false){
  if(!media.readyState||(!force&&media.seeking))return;
  const pos=(frameIndex(time)+.25)/fps;
  if(Math.abs(media.currentTime-pos)>(force ? .001 : .014))media.currentTime=pos
}
function cueBoth(force=false){
  const scrub=mode==="scroll"||mode==="travel"||mode==="held"&&compare;
  const n=frameIndex(t);
  if(videoMode&&!recording){
    const cached=scrub&&mainFrames.frame(aspectName,n);
    if(force||!cached)cue(movie,t,force)
  }
  if(compare){
    const cached=scrub&&sourceFrames.frame("reference",n);
    if(force||!cached)cue(reference,t,force)
  }
}
function halt(){
  setMode("held");
  movie.pause();reference.pause();
  if(!compare)mainFrames.stop();
  cueBoth(true);writeScroll(t);panelAt(t)
}
function seek(time){
  t=life=clamp(time,0,end);dirty=true;
  cueBoth(true);panelAt(t);writeScroll(t)
}
function startMovie(){
  if(recording||!videoMode||!(mode==="play"||mode==="arrival"))return;
  movie.playbackRate=1;
  if(movie.paused)movie.play().catch(e=>{
    if(e.name==="NotAllowedError"){t=mode==="arrival"?3.6:t;halt();stage.classList.add("ready")}
  })
}
function run(reset=false){
  if(reset||t>=end-.15)seek(0);
  setMode("play");target=end;life=t;
  if(videoMode&&!recording)cue(movie,t,true);
  if(compare){
    cue(reference,t,true);
    reference.play().catch(()=>{if(reference.paused&&mode==="play")halt()})
  }
  startMovie()
}
function playPause(){if(mode==="play"||mode==="travel")halt();else run()}
function go(i){
  if(i<0||i>7)return;
  const goal=scenes[i].time;
  halt();
  if(compare||reduce||Math.abs(i-scene)>1||Math.abs(t-goal)<.18){seek(goal);setMode("held");return}
  target=goal;origin=t;travelAge=0;
  duration=clamp(Math.abs(target-origin)*.68,.42,2.75);
  setMode("travel")
}
function toggleComparison(on,original=false){
  if(on!==compare||original!==recording)halt();
  compare=on;recording=on&&original;
  site.classList.toggle("original",recording);
  if(!compare)sourceFrames.destroy();
  if(recording)mainFrames.destroy();
  q("#solo").textContent=recording?"Compare":"Original only";
  q("#closeCompare").setAttribute("aria-label",recording?"Open 3D invitation":"Close comparison");
  timeline.setAttribute("aria-label",recording?"Scrub original recording":"Scrub both views");
  if(recording||!compare)mainFrames.stop();
  setMode(mode);
  q("#comparison").hidden=!on;site.classList.toggle("comparing",on);
  q("#compareToggle").setAttribute("aria-pressed",String(on));
  if(on){reference.preload="auto";cue(reference,t,true);life=t}
  const hash=recording?"#original":compare?"#compare":"";
  if(location.hash!==hash){
    try{history.replaceState(null,"",location.pathname+location.search+hash)}catch{}
  }
  if(!recording){
    if(videoMode)sourceForScreen();
    if(videoMode)cue(movie,t,true)
  }
  dirty=true;panelAt(t)
}
window.addEventListener("hashchange",()=>toggleComparison(["#compare","#original"].includes(location.hash),location.hash==="#original"));
reference.addEventListener("loadedmetadata",()=>{if(compare)cue(reference,t,true)});
reference.addEventListener("ended",()=>{if(compare&&mode==="play"){t=end;halt()}});
timeline.addEventListener("input",()=>{
  const next=Number(timeline.value)/fps;
  if(mode!=="held")halt();
  seek(next);setMode("held")
});
reference.onclick=playPause;
q("#board").onclick=()=>run();
q("#replay").onclick=()=>run(true);
q("#next").onclick=()=>go(scene+1);q("#prev").onclick=()=>go(scene-1);
q("#home").onclick=()=>{halt();mainFrames.stop();seek(0);if(compare||reduce)seek(3.6);else{target=3.6;setMode("arrival");startMovie()}};
q("#compareToggle").onclick=()=>toggleComparison(!compare);
q("#closeCompare").onclick=()=>toggleComparison(false);
q("#solo").onclick=()=>toggleComparison(true,!recording);
function stepFrame(direction){
  const next=clamp(frameIndex(t)+direction,0,frameCount-1)/fps;
  if(mode!=="held")halt();
  seek(next);setMode("held")
}
q("#backFrame").onclick=()=>stepFrame(-1);
q("#nextFrame").onclick=()=>stepFrame(1);
both.onclick=playPause;
auto.onclick=()=>{
  if(previewPost&&mode==='held'&&scene===6&&t>=34.19&&!posted&&!writing){
    seek(30.7);run();target=34.24
  }else playPause()
};
qa("[data-next]").forEach(b=>b.onclick=()=>go(scene+1));
qa("form").forEach(f=>{f.addEventListener("focusin",halt);f.addEventListener("pointerdown",halt)});
q("#calendar").onclick=halt;
for(const f of qa("form"))f.addEventListener("focusout",()=>{if(videoMode)requestAnimationFrame(sourceForScreen)});
q(".venue a").onclick=halt;
document.addEventListener("keydown",e=>{
 if(ticketDialog.open)return; if(e.key==="Escape"&&compare){toggleComparison(false);return}
 if(/INPUT|TEXTAREA|SELECT|VIDEO/.test(e.target.tagName))return;
 if(compare&&["ArrowLeft","ArrowRight",",","."].includes(e.key)){
   e.preventDefault();stepFrame(e.key==="ArrowLeft"||e.key===","?-1:1);return
 }
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();go(scene+(e.key==="ArrowRight"?1:-1))}
 if(e.key===" "&&!/BUTTON|A/.test(e.target.tagName)){e.preventDefault();playPause()}
});
stage.addEventListener("touchstart",e=>{
 swipe=e.target.closest("button,a,input,select,textarea")?null:e.touches[0]
},{passive:true});
stage.addEventListener("touchend",e=>{
 if(!swipe)return;
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>1.2*Math.abs(dy))go(scene+(dx<0?1:-1));swipe=null
},{passive:true});
function sourceForScreen(){
 if(recording||!compare&&document.activeElement?.closest("form")&&aspectName)return;
 const name=!compare&&stage.clientWidth/stage.clientHeight<.82?"portrait":"panorama";
 if(aspectName===name)return;
 mainFrames.destroy();videoPicture=-1;aspectName=name;
 movie.poster="assets/"+name+".webp";
 movie.src="assets/"+name+".mp4";movie.muted=true;movie.load();
 startMovie()
}
function useFilm(){
 if(videoMode)return;
 videoMode=true;movie.hidden=false;
 if(draw)movie.style.visibility="hidden";else world.hidden=true;
 movie.addEventListener("loadedmetadata",()=>{cue(movie,t,true);startMovie()});
 movie.addEventListener("loadeddata",()=>{
   const reveal=()=>{world.hidden=true;movie.style.visibility="";stage.classList.add("ready");dirty=true;videoPicture=frameIndex(movie.currentTime);typesetFilm()};
   if(movie.seeking)movie.addEventListener("seeked",reveal,{once:true});else reveal()
 });
 movie.addEventListener("error",()=>{stage.classList.add("ready");setMode("held");world.hidden=true;movie.style.visibility="";movie.poster="assets/"+aspectName+".webp";videoPicture=108;typesetFilm()});
 sourceForScreen()
}
function tick(now){
  const delta=last?Math.min(.11,(now-last)/1000):0;last=now;
  if(document.hidden){requestAnimationFrame(tick);return}
  const prevT=t;
  readScroll();
  const active=mode!=="held";
  if(mode==="scroll"){
    // Time-based damping keeps the response consistent on 60 and 120 Hz screens.
    const gap=target-t;
    // Exact integration of a critically damped spring. Decay velocity
    // smoothly across wheel notches and when the scroll direction flips.
    const w=Math.max(4.72,15.4/Math.sqrt(1+gap*gap*.8)),fall=Math.exp(-w*delta),slope=speed-w*gap;
    const step=gap+(-gap+slope*delta)*fall;
    speed=(speed-w*slope*delta)*fall;
    t=reduce?target:clamp(t+step,0,end);life=t;
    if(reduce||Math.abs(target-t)<.005&&Math.abs(speed)<.115){
      t=life=target;cueBoth(true);setMode("held")
    }else cueBoth();
    panelAt(t)
  }else if(mode==="travel"){
    travelAge+=delta;
    t=life=origin+(target-origin)*ease(travelAge/duration);
    cueBoth();writeScroll(t);panelAt(t);
    if(travelAge>=duration){t=target;halt()}
  }else if(active){
    if(compare){
      t=clamp(pictureTime(),0,end);
      if(videoMode&&!recording&&movie.readyState>=2){
        const drift=reference.currentTime-movie.currentTime;
        if(Math.abs(drift)>.067)cue(movie,t);
        const rate=clamp(1+drift*.75,.92,1.08);
        if(Math.abs(movie.playbackRate-rate)>.009)movie.playbackRate=rate
      }
    }else if(videoMode){
      if(movie.readyState>=2)t=movie.currentTime;
    }else t+=delta;
    life=t;
    if(t>=target-.005){t=life=target;halt()}
    writeScroll(t);panelAt(t)
  }
  if(active&&!recording){
    if(prevT<4.9&&t>=4.9)playDepartureHorn(false,1);
    else if(prevT<8.85&&t>=8.85)playDepartureHorn(false,.78);
    else if(prevT<36.75&&t>=36.75)playDepartureHorn(false,.75);
  }
  if(!active&&!reduce&&!compare)ambientTime+=delta;
  life=t+(compare?0:ambientTime);
  if(!recording&&!videoMode&&draw&&(dirty||active||(!compare&&!reduce))){
    try{
      if(compare){
        const sample=frameIndex(t)/fps;
        draw(sample,sample);typeset(sample)
      }else{draw(t,life);typeset(t)}
      stage.classList.add("ready");
      if(active&&t>.35){
        slowFrames=delta>.032?slowFrames+1:Math.max(0,slowFrames-1);
        if(slowFrames>14){
          // Remain on the live camera at lower pixel density when possible.
          if(!draw.reduceLoad()&&delta>.056)useFilm();
          slowFrames=0
        }
      }
    }catch(e){useFilm()}
  }
  if(videoMode&&!recording&&(dirty||active&&!movie.requestVideoFrameCallback))typesetFilm();
  dirty=false;requestAnimationFrame(tick)
}
new ResizeObserver(()=>{
 dirty=true;
 const h=stage.clientHeight,w=stage.clientWidth;
 site.style.setProperty("--fitPaper",Math.min(h/966,w/553,1.12));
 if(videoMode)sourceForScreen()
}).observe(stage);
document.addEventListener("visibilitychange",()=>{
  last=0;
  if(document.hidden&&mode!=="held")halt()
});
async function boot(){
  measure();setMode(mode);toggleComparison(compare,recording);
  try{
    if(!world.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance"}))throw new Error("Use film");
    draw=createJourney(world,null);if(!recording){draw(t,t);typeset(t);stage.classList.add("ready")}
    world.addEventListener("webglcontextlost",useFilm,{once:true})
  }catch(e){useFilm()}
  if(previewPost&&atFrame&&t>=29.5&&t<33.42&&!reduce){
    const startPost=()=>{
      if(scene!==6||mode!=='held'||writing||posted||!stage.classList.contains('ready'))return;
      run();target=34.24
    };
    const ready=()=>{
      if(stage.classList.contains('ready'))setTimeout(startPost,400);
      else requestAnimationFrame(ready)
    };
    ready()
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(()=>{boot()})

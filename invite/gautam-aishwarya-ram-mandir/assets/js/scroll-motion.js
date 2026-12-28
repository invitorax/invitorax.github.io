
'use strict';
const within = (number, minimum=0, maximum=1) => Math.min(maximum, Math.max(minimum, number));
const shell = document.querySelector('.invitation');
const page = document.querySelector('.design-page');
const root = document.documentElement;
const all = selector => [...document.querySelectorAll(selector)];
const replayButton = document.querySelector('.replay-opening');
const pauseButton = document.querySelector('.pause-motion');
const openingAnimations = new Set();
let openingArtReady = false;

function startOpening(replay = false) {
  if (document.hidden) return;
  root.classList.add('opening-running');
  if (!replay || reducedMotion.matches) return;

  for (const animation of openingAnimations) animation.cancel();
  root.classList.remove('opening-replay');
  // Commit the class removal before restarting the CSS letter animations.
  getComputedStyle(document.querySelector('.name-letter')).animationName;
  root.classList.add('opening-replay');
  const now=document.timeline.currentTime;
  for (const [selector,settings] of Object.entries(entranceSettings)) {
    const layer=document.querySelector('.'+selector);
    if (!layer.animate || window.scrollY>100) continue;
    const displacement=springSamples[settings.bounce || 0];
    const from=settings.from, center=layer.matches('.flag,.sun')?'translateX(-50%) ':'';
    const frames=displacement.map(progress=>({
      transform:center+'translateY('+((from.y||0)*(1-progress))+'px) scale('+(1+((from.scale??1)-1)*(1-progress))+')',
      opacity:within(1+((from.opacity??1)-1)*(1-progress))
    }));
    const animation=layer.animate(frames,{duration:1000*settings.duration,delay:1000*settings.delay,fill:'backwards'});
    if(now!==null) animation.startTime=now;
    openingAnimations.add(animation);
    animation.finished.catch(()=>{}).finally(()=>openingAnimations.delete(animation));
  }
}
function startOpeningWhenVisible() {
  if (!openingArtReady || document.hidden || root.classList.contains('temple-gate-locked')) return;
  document.removeEventListener('visibilitychange', startOpeningWhenVisible);
  if (!root.classList.contains('opening-running')) startOpening();
}
replayButton.addEventListener('click', () => {
  setMotionPaused(false);
  window.scrollTo({top: 0, behavior: 'instant'});
  startOpening(true);
});
pauseButton.addEventListener('click', () => setMotionPaused(!reducedMotion.matches));
replayButton.parentElement.hidden = false;
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    root.classList.remove('opening-replay');
    for (const animation of openingAnimations) animation.cancel();
  }
  const isEn = document.documentElement.lang === 'en';
  pauseButton.textContent = reducedMotion.matches
    ? (isEn ? 'Resume motion' : 'ಚಲನೆ ಆರಂಭಿಸಿ')
    : (isEn ? 'Pause motion' : 'ಚಲನೆ ನಿಲ್ಲಿಸಿ');
});
const openingArt = all('.temple img,.bell-frame img,.ring-bell img');
document.addEventListener('templegateopen', startOpeningWhenVisible, {once: true});
Promise.race([
  Promise.allSettled([document.fonts.ready,...openingArt.map(image=>image.decode())]),
  new Promise(resolve=>setTimeout(resolve,950))
]).then(()=>{
  openingArtReady = true;
  if(document.hidden) document.addEventListener('visibilitychange',startOpeningWhenVisible);
  else startOpeningWhenVisible();
});

// Cache layout-space positions, independent of the moving elements' painted bounds.
function layoutTop(el) {
  let top=0;
  while (el && el!==page) { top+=el.offsetTop; el=el.offsetParent; }
  return top;
}
const tracks=[];
const revealGroups = new Map();
const revealed = new WeakSet();
const revealAnimations = new Set();
const neutral={translate:'0px 0px',rotate:'0deg',scale:'1',opacity:1};
function pose(x,y,angle,scale,opacity) {
  return {translate:x+'px '+y+'px',rotate:angle+'deg',scale:String(scale),opacity};
}
function addTrack(el,frames,{anchor=el,mode='background'}={}) {
  if (!el.animate) return;
  const animation=el.animate(frames,{duration:1000,fill:'both',easing:'linear'});
  animation.pause();
  animation.currentTime=0;
  tracks.push({anchor,mode,animation,last:-1});
}
const revealObserver = new IntersectionObserver(entries => {
  if (reducedMotion.matches) return;
  for (const entry of entries) {
    const parts = revealGroups.get(entry.target);
    if (!entry.isIntersecting || !parts) continue;
    revealObserver.unobserve(entry.target);
    revealGroups.delete(entry.target);
    for (const {element, from, delay, duration} of parts) {
      revealed.add(element);
      const animation = element.animate([from, neutral], {
        delay, duration, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards'
      });
      revealAnimations.add(animation);
      animation.finished.catch(() => {}).finally(() => revealAnimations.delete(animation));
    }
  }
}, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});

function reveal(element, from, {anchor = element, delay = 0, duration = 780} = {}) {
  if (revealed.has(element)) return;
  if (!revealGroups.has(anchor)) {
    revealGroups.set(anchor, []);
    revealObserver.observe(anchor);
  }
  revealGroups.get(anchor).push({element, from, delay, duration});
}
const story=document.querySelector('.story-copy');
const words=story?[...story.children]:[];
const wheel=document.querySelector('.gallery-wheel');
const stage=document.querySelector('.gallery-stage');
const cue=document.querySelector('.scroll-cue');
window.__refreshStoryWords=()=>{
  wordCount=-1;
  if(story) {
    words.length=0;
    words.push(...story.children);
  }
  dirty=true;
  schedule();
};
function makeTracks() {
  revealObserver.disconnect();
  revealGroups.clear();
  for (const animation of revealAnimations) animation.cancel();
  tracks.forEach(track=>track.animation.cancel());
  tracks.length=0;
  if(reducedMotion.matches) return;
  // The opening names move independently; no text disappears over the temple.
  for (const [selector,x,y,angle,sz,opacity] of [
    ['.groom',-38,-38,-3,.94,.95],['.joining-text',0,-29,0,.96,.96],['.bride',38,-38,3,.94,.95],
    ['.temple',0,42,0,1.035,1],['.mountain',0,98,0,1.09,1],['.sun',-22,120,0,1.16,1],
    ['.cloud',38,72,0,1.1,.92],['.birds',-22,82,0,1.04,1],['.flag',5,42,0,1.035,1],['.flag-rod',5,42,0,1.035,1],
    ['.bell-frame',0,-22,0,1.1,1],['.spray-left',-9,16,14,1.09,1],['.spray-right',9,15,-14,1.09,1]
  ]) { const el=document.querySelector(selector); if(el) addTrack(el,[neutral,pose(x,y,angle,sz,opacity)],{mode:'hero'}); }
  all('.ring-bell').forEach((el,i)=>{
    const a=i%2?-1:1;
    addTrack(el,[{rotate:'0deg'},{rotate:(4*a)+'deg',offset:.29},{rotate:(-3*a)+'deg',offset:.66},{rotate:(2.5*a)+'deg'}],{mode:'hero'});
  });
  // Reveal text and cards on a timer once they enter the viewport.
  all('.god-details > *, .family-details > *').forEach((el,i)=>{
    const name=el.matches('.groom-name,.bride-name');
    reveal(el,pose(name?(i%2?28:-28):0,name?36:28,0,name?.94:1,.25),{delay:Math.min(i*55,330)});
  });
  all('.timeline-heading,.meet-couple-heading,.map-heading,.elephant-photo .heading').forEach(el=>
    reveal(el,pose(0,50,-2,.91,.2)));
  all('.timeline-subtext,.photo-gallery-text p,.elephant-photo .sub-text,.story-copy').forEach(el=>
    reveal(el,pose(0,30,0,.98,.25)));
  all('.all-events > div').forEach((card,i)=>{
    const side=i%2?1:-1;
    reveal(card,pose(52*side,64,7*side,.88,.25),{duration:950});
    for(const [n,part] of [...card.querySelectorAll('[role="heading"],[class$="-details"] > div')].entries()){
      reveal(part,pose(0,20,0,1,.2),{anchor:card,delay:160+n*80});
    }
  });
  all('.lotus-icon-event,.top-design-image,.bottom-design-image,.countdown-divider').forEach(el=>
    reveal(el,pose(0,28,-6,.78,.3)));
  all('.frame-background > div:first-child img,.main-couple-photo img,.venue-background-photo-frame-arch img,.elephant-photo > div:first-child img').forEach(el=>{
    const anchor=el.closest('.frame-background,.main-couple-photo,.venue-background-photo-frame-arch,.elephant-photo');
    if(anchor) addTrack(el,[pose(0,12,0,1.035,1),neutral,pose(0,-9,0,1.035,1)],{mode:'background',anchor});
  });
  all('.map-panel,.address-panel,.rsvp-form').forEach((el,i)=>
    reveal(el,pose(i===1?30:-30,38,0,.96,.3)));
  all('.venue-title,.venue-address,.location-buttons > button,.rsvp-form form > *,[data-unit]').forEach(el=>
    reveal(el,pose(0,18,0,.98,.45)));
  // Long scenes have continuous reversible scroll parallax rather than one-time reveals.
  for(const [selector,range] of [['.peacock-background-2',18],['.peacock-pillar-background',14]]) {
    const el=document.querySelector(selector);
    if(el) addTrack(el,[{translate:'0px '+range+'px',scale:'1.015'},{translate:'0px '+(-range)+'px',scale:'1.005'}],{mode:'background'});
  }
  // Keep the top of the mandap artwork at or above the section boundary.
  const mandap = document.querySelector('.mandap-background');
  addTrack(mandap, [
    {translate:'0px 0px',scale:'1.021'},
    {translate:'0px -23px',scale:'1.021'}
  ]);
}
let scale=1,viewHeight=0,scrollLimit=0,storyTop=0,galleryTop=0,galleryHeight=0;
let queued=false,dirty=true,wordCount=-1;
function measure() {
  scale=shell.clientWidth/page.offsetWidth;
  page.style.transform='scale('+scale+')';
  shell.style.height=Math.ceil(page.offsetHeight*scale)+'px';
  viewHeight=document.documentElement.clientHeight;
  scrollLimit=Math.max(0,document.documentElement.scrollHeight-viewHeight);
  const pageTop=shell.offsetTop;
  const topOf=el=>pageTop+layoutTop(el)*scale;
  storyTop=story?topOf(story):0;
  galleryTop=stage?topOf(stage):0;
  galleryHeight=stage?stage.offsetHeight*scale:0;
  for(const track of tracks){
    track.top=topOf(track.anchor);
    track.height=track.anchor.offsetHeight*scale;
  }
  dirty=false;
}
function progressAt(track,y) {
  if(track.mode==='hero') return within(y/Math.max(230,Math.min(viewHeight*.63,490*scale)));
  return within((y+viewHeight-track.top)/(viewHeight+track.height));
}
function render() {
  if(dirty) measure();
  queued=false;
  const y=within(window.scrollY,0,scrollLimit);
  for(const track of tracks){
    const time=Math.round(progressAt(track,y)*1000);
    if(time!==track.last){ track.animation.currentTime=time; track.last=time; }
  }
  if(cue){
    cue.style.opacity=String(1-within(y/95));
    cue.style.visibility=y>=95?'hidden':'visible';
  }
  if(wheel && stage){
    const galleryProgress=within((y+viewHeight*.94-galleryTop)/(viewHeight*.74+galleryHeight));
    wheel.style.transform='rotate('+((reducedMotion.matches?0:galleryProgress*180))+'deg)';
  }
  if(story && words.length){
    const storyProgress=within((y+viewHeight*.92-storyTop)/(viewHeight*.22+story.offsetHeight*scale*.75));
    const next=Math.floor(storyProgress*words.length);
    if(next!==wordCount) {
      const lo=wordCount<0?0:Math.min(wordCount,next),hi=wordCount<0?words.length:Math.max(wordCount,next);
      for(let i=lo;i<hi;i++){
        const isHl=words[i].classList.contains('story-hl');
        words[i].style.color=i<next?(isHl?'#8f1f08':'#451806'):(isHl?'#9e2d10':'#5d240c');
      }
      wordCount=next;
    }
  }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
function resize(){dirty=true;schedule();}
makeTracks();
render();
const sizes=new ResizeObserver(resize);
sizes.observe(page); sizes.observe(shell);
document.fonts.ready.then(resize);
window.addEventListener('resize',resize,{passive:true});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('pageshow',resize);
reducedMotion.addEventListener('change',()=>{makeTracks();resize();});


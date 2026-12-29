const tour=$('tour'), cards=[...document.querySelectorAll('article')]
const one=s=>document.querySelector(s)
const sequence=[
 [one('header'),5200],[one('#family'),5400],[ring,5200],
 [one('#countdown'),3200],[one('#countdown + div'),1200],...cards.map(c=>[c,4100]),
 [gallery,8100],[one('.lake'),5100,$('venue')],
 [one('#venue + div'),7900,form],[one('footer'),4500]
]
let active=false,ended=false,step=0,clock=0,last=0,from=0,duration=0
function target(i){
 const [first,,end=first]=sequence[i]
 const top=first.getBoundingClientRect().top+scrollY
 const bottom=end.getBoundingClientRect().bottom+scrollY
 return Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,(top+bottom-innerHeight)/2))
}
function selectStep(i){
 step=i;clock=0;from=scrollY
 duration=Math.min(2850,Math.abs(target(i)-from)/innerHeight*2600)
}
function playing(on){
 active=on
 tour.classList.toggle('playing',on)
 tour.classList.toggle('ended',ended)
 tour.title=ended?'Replay invitation':on?'Pause invitation':'Play invitation'
 tour.setAttribute('aria-label',tour.title)
 last=performance.now()
}
function beginJourney(skipped){
 tour.hidden=false
 selectStep(0)
 playing(!skipped&&!calm)
}
function pauseJourney(){if(active)playing(false)}
for(const type of ['wheel','touchstart','pointerdown','keydown','focusin']){
 window.addEventListener(type,e=>{
  if(e.target===tour||e.target===music||e.key==='Tab'&&e.type==='keydown')return
  if(e.type==='keydown'&&!['ArrowDown','ArrowUp',' ','PageDown','PageUp','Home','End','Enter'].includes(e.key))return
  pauseJourney()
 },{passive:true})
}
tour.onclick=()=>{
 if(ended){location.reload();return}
 if(active){pauseJourney();return}
 let closest=0
 sequence.forEach((_,i)=>{if(Math.abs(target(i)-scrollY)<Math.abs(target(closest)-scrollY))closest=i})
 selectStep(closest)
 playing(true)
}
let ringTime=0,galleryTime=0,manualGallery=false
for(const node of [gallery,$('prev'),$('next')]){
 for(const type of ['pointerdown','wheel','keydown','click'])node.addEventListener(type,()=>manualGallery=true)
}
function advance(now){
 requestAnimationFrame(advance)
 const elapsed=Math.min(250,now-last)
 last=now
 if(document.hidden||tour.hidden)return
 if(active){
  clock+=elapsed
  if(duration>0&&clock<duration){
   const p=clock/duration
   window.scrollTo({top:from+(target(step)-from)*(.5-.5*Math.cos(Math.PI*p)),behavior:'instant'})
  }else{
   if(clock-elapsed<=duration)window.scrollTo({top:target(step),behavior:'instant'})
   if(clock>=duration+sequence[step][1]){
    if(step===sequence.length-1){ended=true;playing(false)}
    else selectStep(step+1)
   }
  }
 }
 if(!calm&&release===null&&startX===null){
  ringTime=ring.classList.contains('centered')?ringTime+elapsed:0
  if(ringTime>2600)ring.click()
 }
 if(!manualGallery&&!calm&&gallery.classList.contains('centered')){
  galleryTime+=elapsed
  if(galleryTime>3150&&(!active||index<2)){galleryTime=0;change((index+1)%3)}
 }
}
requestAnimationFrame(advance)

// Trigger each scene again when guests return to it.
const observeScene=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)e.target.classList.remove('live')
  else if(e.intersectionRatio>=.075)e.target.classList.add('live')
  e.target.classList.toggle('centered',e.intersectionRatio>=.8)
 }
},{threshold:[0,.075,.8]})
const scenes=document.querySelectorAll('#family,.rise,#ring,#gallery,nav,#venue,form,footer')
for(const scene of scenes){
 scene.classList.add('scene')
 const content=[...scene.children].filter(c=>!c.matches('.frame,.edge,.petals,.canopy,.ride,.hoop,.date,.hint,.rise,.flowers,.bell,.spray,.urn'))
 content.forEach((el,i)=>{
  el.classList.add('beat')
  el.style.setProperty('--beat',(.13+i*(scene.matches('article')?.27:.165))+'s')
 })
 observeScene.observe(scene)
}
for(const [i,card] of cards.entries()){
 const effects=document.createElement('div')
 effects.setAttribute('aria-hidden','true')
 effects.className='effects '+['turmeric','garden','evening','roses'][i]
 if(i===1)effects.innerHTML='<div class="butterfly"><i></i><i></i></div>'
 else for(let n=0;n<18;n++){
  const p=document.createElement('i')
  p.style.cssText='left:'+(5+n*37%91)+'%;top:'+(i===2?9+Math.abs(n-8.5)*2:0)+'%;--delay:-'+(n*1.31%6)+'s;--speed:'+(4+n*.87%4)+'s;--size:'+(.42+n*13%8/10)
  effects.append(p)
 }
 card.insertBefore(effects,card.querySelector(".flowers"))
}
for(const parent of [one('.lake'),one('footer')]){
 const sky=document.createElement('div')
 sky.className='horizon'
 sky.setAttribute('aria-hidden','true')
 sky.innerHTML='<i></i><i></i><i></i>'
 parent.append(sky)
}

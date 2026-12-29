// Optional per-scene artwork and layout overrides. Edit any CSS selector below or add one.
// x and y are offsets on a 432 x 960 artboard. x moves right, y moves down.
// Example  '.car': {x:0,y:-15,size:0.94,angle:0,src:'my-car.webp'}
// Also supported: hide:true, color:'#551033', fontSize:34. Use art/ filenames for src.
// These offsets use separate CSS properties so animations can still use transform.
const layers={
 cover:{'.trim':{},'.contactShadow':{},'.bottle':{},'.stopper':{},'.crystalLight':{}},
 arrive:{'.landscape':{},'.car':{},'.symbol':{},'.bless':{},'.intro':{}},
 letter:{'.paper':{},'.flap':{},'.seal':{},'.vines':{}},
 calendarPage:{'.cascade':{},'.calendar':{},'.ribbon':{},'.slider':{},'.meadow':{},'.reveal':{}},
 events:{'.heading':{},'.cards':{},'.card:nth-child(1) .photo':{}},
 clothes:{'.outfits':{},'.suit':{},'#tip':{}},
 photos:{'.album':{},'.pin':{},'.caption':{}},
 venues:{'.landscape':{},'.car':{},'.locations':{}},
 rsvp:{'form':{},'.pocket':{},'.stamp':{},'.mono':{}},
 ending:{'.bud':{},'.bench':{},'.sun':{},'.petalHeart':{},'.farewell':{}}
}
function applyLayers(scene){
 for(const [selector,opt] of Object.entries(layers[scene.className]||{})){
  for(const node of scene.querySelectorAll(selector)){
   if(opt.hide)node.hidden=true
   if(opt.src)node.src='art/'+opt.src
   if(opt.x||opt.y)node.style.translate=(opt.x||0)+'px '+(opt.y||0)+'px'
   if(opt.size!=null)node.style.scale=opt.size
   if(opt.angle)node.style.rotate=opt.angle+'deg'
   if(opt.fontSize)node.style.setProperty('--layer-font',opt.fontSize+'px')
   if(opt.color)node.style.color=opt.color
  }
 }
}

// Stable element addresses within each scene. Source values are inherited unless overridden.
function layerNodes(scene){
 const result=[]
 function visit(parent,path){
  Array.from(parent.children).forEach((n,i)=>{
   if(n.tagName.toLowerCase()==='path')return
   let key=path+'.'+i
   let str=[...n.childNodes].find(v=>v.nodeType===3&&v.data.trim())
   let name=n.id||n.classList[0]||n.localName
   if(n.classList.contains('full')&&n.classList[1])name=n.classList[1]
   if(n.closest('.trim'))name=n.classList[0]
   if(n.classList.contains('trim'))name='border group'
   if(n.classList.contains('suit'))name=n.classList[1]
   if(n.classList.contains('coverTap'))return
   if(n.localName==='i'&&!n.style.backgroundColor)return
   if(n.id!=='timer'&&!(n.closest('.grid')&&n.localName==='div'&&!n.classList.length)){
     n.dataset.part=key
     result.push({node:n,key,name,str})
   }
   if(n.id!=='timer')visit(n,key)
  })
 }
 visit(scene,scene.className)
 return result
}
function customize(scene){
 for(const {node:n,key,str} of layerNodes(scene)){
   const o=C.overrides?.[key];if(!o)continue
   if(o.hide)n.hidden=true
   if(str&&o.text!==undefined)str.data=o.text
   if(o.src&&n.localName==='img')n.src=file(o.src)
   if(o.x||o.y)n.style.translate=(o.x||0)+'px '+(o.y||0)+'px'
   if(o.size)n.style.scale=o.size
   if(o.angle)n.style.rotate=o.angle+'deg'
   if(o.color)n.style.color=o.color
   if(o.bg)n.style.background=o.bg
   if(o.font)n.style.fontFamily=o.font
   if(o.fontSize)n.style.setProperty('--layer-font',o.fontSize+'px')
   if(o.fade!=null)n.style.filter='opacity('+o.fade+'%)'
 }
}
function inspectScene(scene){
 let parts=layerNodes(scene)
 const send=()=>parent.postMessage({studio:true,scene:index,layers:parts.map(({node,key,name,str})=>({key,name,color:'#'+(getComputedStyle(node).color.match(/\d+/g)||[]).slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join(''),text:str?.data,file:node.getAttribute('src')?.replace('art/',''),image:node.localName==='img',type:node.localName,pt:parseFloat(getComputedStyle(node).fontSize)}))},'*')
 document.fonts.ready.then(send)
 if(!window.STUDIO.still)return
 document.querySelectorAll('section img,section div,section span,section label,section svg').forEach(n=>n.style.pointerEvents='auto')
 document.querySelectorAll('.coverTap,.trim,.vines,.instruction,.lid').forEach(n=>n.style.pointerEvents='none')
 document.addEventListener('click',e=>{
   e.preventDefault();e.stopImmediatePropagation()
   const node=e.target.closest('[data-part]')
   if(node)parent.postMessage({studio:true,select:node.dataset.part},'*')
 },true)
 addEventListener('message',e=>{
   if(e.source!==parent||!e.data?.focusPart)return
   const part=parts.find(x=>x.key===e.data.focusPart)
   if(part)part.node.animate([{outline:'2px dashed #932555',outlineOffset:'3px'},{outline:'2px dashed transparent',outlineOffset:'7px'}],{duration:1400})
 })
}

// Each function returns one editable scene. All labels and artwork are supplied by config.js.
const C=INVITATION, T=C.copy, A=C.assets, M=C.motion, E=C.events, W=E[C.ceremonyIndex]
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const file=s=>/^(data:|blob:|assets\/|https?:)/.test(s)?s:'art/'+s
const pic=(key,cls=key)=>'<img draggable="false" alt="" class="'+cls+'" src="'+esc(file(A[key]||key))+'">'
const el=(cls,text)=>'<div class="'+cls+'">'+esc(text)+'</div>'
const button=(action,text,cls='')=>'<button class="'+cls+'" data-action="'+action+'">'+esc(text)+'</button>'
const fmt=(event,options)=>new Date(event.date+'T12:00:00Z').toLocaleDateString(C.locale,{timeZone:'UTC',...options})
const day=e=>Number(e.date.slice(-2)),month=e=>fmt(e,{month:'long'}),year=e=>e.date.slice(0,4)
const shortDate=e=>day(e)+' '+month(e)
const fullDate=e=>shortDate(e)+' '+year(e)
const weekday=e=>fmt(e,{weekday:'long'})
const ordered=[...E].sort((a,b)=>a.date.localeCompare(b.date)),first=ordered[0],last=ordered.at(-1)
const range=first.date===last.date?fullDate(last):(first.date.slice(0,7)===last.date.slice(0,7)?day(first):fullDate(first))+' – '+fullDate(last)
const clock=e=>{let [h,m]=e.time.split(':').map(Number);return h===12&&!m?T.noon:(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' am':' pm')}
const locationLine=C.city+', '+C.country
const monogram=C.bride.first.charAt(0)+C.join+C.groom.first.charAt(0)
const vines=(cls='')=>'<div class="vines '+cls+'">'+pic('vine','left')+pic('vine','right')+'</div>'
const frame=(fabric='silk')=>pic(fabric,'full satin')+'<div class="full trim">'+Object.entries(C.frame).map(([key,src])=>pic(src,key)).join('')+'</div>'
const names=()=>'<div class="names">'+el('bride script fit',C.bride.first)+el('join',C.join)+el('groom script fit',C.groom.first)+'</div>'
const person=p=>el('script familyName fit',p.first+' '+p.last)+el('caps relation',p.relation)+el('parents fit',p.parents)
const symbol=()=>el('symbol',C.symbol)
function cover(){
 return frame('coverSilk')+'<div class="contactShadow"></div>'+
 pic('bottle')+pic('rose','stopper')+
 '<div class="crystalLight"></div><button type="button" class="coverTap" aria-label="'+esc(T.lift)+'" data-action="open"></button>'
}
function arrive(){
 return pic('garden','full landscape')+vines('mini')+pic('car')+symbol()+
 '<div class="bless">'+el('caps',T.blessing)+el('script fit',T.blessedBy)+'</div><div class="intro">'+el('caps ruled fit',T.introduction)+names()+el('ruled diamond',T.ornament)+el('italic',locationLine)+'</div>'
}
function letter(){
 return frame()+'<div class="paper">'+vines()+symbol()+el('italic fit',T.blessing+' '+T.blessedBy)+el('line',T.invitation)+el('line',W.name+' '+T.ceremonySuffix)+person(C.bride)+el('script ruled and',C.join)+person(C.groom)+el('caps place fit',C.city+'    ·    '+month(W)+' '+year(W))+vines('foot')+'</div><div class="flap"></div>'+pic('rose','seal')
}
function calendar(){
 let y=Number(year(W)),m=Number(W.date.slice(5,7)),offset=new Date(Date.UTC(y,m-1,1)).getUTCDay(),count=new Date(Date.UTC(y,m,0)).getUTCDate()
 let cells=Array.from({length:7},(_,i)=>el('dow',fmt({date:'2023-01-0'+(i+1)},{weekday:'short'}))).join('')+'<i></i>'.repeat(offset)
 for(let d=1;d<=count;d++)cells+='<div data-day="'+d+'">'+d+(d===day(W)?'<svg class="heart" viewBox="0 0 64 64"><path pathLength="1" d="M32 60 C29 55 4 34 4 19 C4 4 22 0 32 15 C43 -1 60 5 60 19 C60 34 36 54 32 60 Z"/></svg>':'')+'</div>'
 return pic('meadow')+vines('cascade')+el('script heading fit',T.calendar)+
 '<div class="calendar"><div class="book"><div class="month">'+vines()+'<span class="script">'+esc(month(W))+'</span> '+year(W)+'<div class="grid" tabindex="0" role="button" aria-label="'+esc(T.replayHeart)+'" data-action="hop" style="--rows:'+Math.ceil((offset+count)/7)+'">'+cells+'</div>'+vines('foot')+'</div><div class="lid">'+pic('silk','full')+vines()+el('script mono',monogram)+vines('foot')+'</div></div></div>'+
 '<button class="ribbon" data-action="reveal"><span>'+esc(T.arrow)+'</span>'+pic('rose','slider')+'</button>'+el('italic slideHint',T.slide)+
 '<div class="reveal">'+el('fit',weekday(W)+', '+fullDate(W))+'<div id="timer"></div>'+button('save',T.save)+button('saveAll',T.saveAll)+'</div>'
}
function events(){
 return frame()+el('caps fit',range)+el('heading script fit',T.celebrations)+'<div class="cards">'+E.map((e,i)=>'<button class="card" data-action="event-'+i+'">'+pic(e.photo,'photo')+'<div class="details">'+el('eventName fit',e.name)+el('fit',shortDate(e)+' '+T.eventDivider+' '+clock(e))+el('italic fit',C.venues[e.venue].name)+'</div></button>').join('')+'</div>'
}
function clothes(){
 return vines('muted')+vines('muted foot')+el('caps',T.palette)+el('script heading fit',T.dress)+'<div class="outfits">'+E.map((e,i)=>'<button class="outfit" data-action="tip-'+i+'">'+'<div class="pair">'+pic(e.attire,'suit leftOutfit')+pic(e.partner,'suit rightOutfit')+'</div>'+el('fit',e.name)+'<div class="italic">'+e.swatches.map(s=>'<i style="background-color:'+esc(s)+'"></i>').join('')+' '+esc(e.colour)+'</div></button>').join('')+'</div><div id="tip"></div>'
}
function photos(){
 return pic('meadow')+vines('muted')+el('caps',T.photos)+el('script heading fit',T.gallery)+'<button class="album" aria-label="'+esc(T.nextPhoto)+'" data-action="flip">'+C.photos.map((p,i)=>'<div class="print" style="z-index:'+(C.photos.length-i)+';transform:rotate('+[-2,6,-8][i%3]+'deg)">'+pic(p.src,'full')+'</div>').join('')+pic('rose','pin')+'</button>'+el('italic caption',C.photos[0].caption)
}
function venues(){
 return pic('temple','landscape full')+vines('mini')+pic('car')+el('caps',locationLine)+el('script heading fit',T.where)+
 '<div class="locations">'+C.venues.map((v,i)=>({v,i,labels:E.filter(e=>e.venue===i).map(e=>e.name)})).filter(o=>o.labels.length).sort((a,b)=>(b.i===W.venue)-(a.i===W.venue)).map(({v,i,labels})=>'<button data-action="map-'+i+'">'+el('caps fit',labels.join(', '))+el('venueName fit',v.name)+el('italic fit',v.area+'  ·  '+T.directions+' '+T.mapIcon)+'</button>').join('')+'</div>'
}
function rsvp(){
 return frame()+el('caps ruled',T.rsvp)+'<div class="envelope">'+pic('silk','full')+'</div>'+el('script mono',monogram)+
 '<form>'+el('script fit',T.question)+'<label>'+esc(T.name)+'<input name="guest" autocomplete="name" maxlength="100" required></label>'+el('italic fit',range+' '+T.in+' '+C.city)+
 [T.yes,T.no].map((s,i)=>'<label class="choice"><input type="radio" name="reply" value="'+i+'" required>'+esc(s)+'</label>').join('')+'<button class="submit">'+esc(T.continue)+'</button></form><div class="pocket"></div>'+pic('rose','stamp')
}
function ending(){
 return vines('mini')+pic('meadow')+'<div class="sun"></div>'+pic('ending','bench')+pic('rose','bud')+'<div class="petalHeart"></div><div class="farewell">'+el('caps ruled fit',T.love)+names()+el('italic fit',T.hug)+el('italic fit',T.goodbye.replace('{city}',C.city))+'</div>'
}
const scenes=[cover,arrive,letter,calendar,events,clothes,photos,venues,rsvp,ending]

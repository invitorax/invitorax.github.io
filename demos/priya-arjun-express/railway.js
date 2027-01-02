import * as T from './vendor/three.module.min.js';

// Track distances increase to the north. World north is -Z.
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,max,min,pow}=Math;
const clamp=t=>max(0,min(1,t)), lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,t)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
const track=s=>4+12*smooth(48,90,s)-7*smooth(-134,-98,s)+7*smooth(-57,-28,s);
const tangent=s=>Math.atan((track(s+.5)-track(s-.5)));
function spline(keys,t){
  let k=0;while(k<keys.length-2&&keys[k+1][0]<t) k++;
  const [a,x]=keys[k], [b,y]=keys[k+1], [l,u]=keys[max(0,k-1)], [r,v]=keys[min(keys.length-1,k+2)];
  const h=clamp((t-a)/(b-a)), dx=(y-u)/(b-l)*(b-a), dy=(v-x)/(r-a)*(b-a);
  return lerp(x,y,h*h*(3-2*h))+h*(1-h)*((1-h)*dx-h*dy);
}
// Metric dolly path reconstructed from the rail, platform and signal positions.
const positions=[[0,-22.26],[1.62,-21.93],[1.92,-21.14],[2.68,-9.75],[3.45,-5.71],[4.25,-5.63],[4.6,-4.5],[4.9,-.79],[5.25,3.14],[5.8,6.4],[6.5,11.56],[7.12,12.9],[7.54,13.31],[7.85,14.42],[8.13,16.6],[8.4,19.98],[8.72,22.82],[9.16,26.35],[9.49,28.68],[9.86,30.09],[10.12,28.62],[10.4,21.29],[10.7,6.41],[11.24,-8.21],[11.95,-22.66],[12.7,-37.72],[13.43,-44.84],[14.37,-51.96],[14.95,-55.62],[15.64,-62.64],[16.29,-74.2],[17.32,-86.87],[17.92,-90.47],[18.45,-95.8],[19.6,-108.6],[20.56,-126.7],[21.27,-135],[22.1,-140.23],[22.52,-143.4],[23.28,-146.005],[27.56,-146.005],[27.86,-146.97],[28.16,-149.98],[28.54,-151.21],[28.92,-152.693],[29.33,-153.15],[34.47,-153.15],[34.86,-153.43],[35.25,-156.127],[35.66,-161.91],[35.87,-164.96],[36.5,-170.48],[37.04,-175.36],[37.47,-181.85],[38.13,-184.93],[39.64,-185.225]];
// Distances of the smokebox along the rails, independent of camera motion.
const locomotive=[[0,10.4],[1.5,10.16],[2.41,9.69],[3.55,9.44],[4.33,9.34],[4.62,9.19],[4.92,9.05],[5.15,8.87],[5.37,6.78],[5.64,2.28],[5.89,-.19],[6.17,-4.12],[6.53,-8.37],[7.2,-9.13],[8.22,-9.52],[8.66,-9.98],[8.92,-10.43],[9.07,-11.31],[9.32,-15.27],[9.56,-18.4],[9.82,-21.94],[10.4,-36],[12,-95],[14,-137]];
const turn=[[0,.021],[1.77,.02],[2.42,.018],[3.33,.013],[4.39,.014],[4.85,.03],[5.39,.064],[5.68,.032],[6.2,-.063],[6.61,-.132],[7.2,-.143],[7.76,-.138],[8.23,-.119],[8.61,-.086],[8.98,-.054],[9.42,.052],[9.98,.014],[10.68,.002],[11.83,-.01],[12.9,0],[13.22,-.033],[13.42,-.309],[13.66,-.852],[13.88,-1.046],[14.13,-1.376],[14.31,-1.419],[15.29,-1.438],[15.57,-1.343],[15.81,-1.062],[16.1,-.632],[16.4,-.279],[16.67,-.048],[16.88,0],[17.84,.048],[18.84,.015],[20.9,0],[21.31,-.34],[21.65,-1.052],[22.1,-1.49],[22.69,-1.553],[23.27,-1.57],[27.68,-1.57],[28.1,-1.63],[28.54,-2.197],[29.23,-1.802],[34.52,-1.802],[35.29,-1.588],[35.94,-1.497],[36.39,-1.13],[36.96,-.289],[37.27,-.025],[37.49,.033],[38.14,.012],[39.65,.013]];
const heights=[[0,2.69],[2,2.61],[3.52,2.36],[4.42,2.32],[5.8,2.61],[7.15,2.43],[8.9,2.62],[10.9,2.66],[13.3,2.52],[15.39,2.6],[17.46,2.24],[20.72,2.29],[21.61,2.32],[23.27,2.882],[27.77,2.882],[28.56,2.492],[29.31,2.503],[34.42,2.503],[35.33,2.114],[36.96,2.13],[38.29,2.33],[39.64,2.34]];
const offsets=[[0,-4.63],[1.93,-4.56],[2.42,-4.08],[3.43,-3.77],[4.53,-3.78],[5.15,-3.32],[5.49,-3.57],[5.68,-3.94],[6.38,-4.24],[7.15,-3.96],[7.96,-3.53],[8.6,-3.3],[9.07,-3.12],[9.27,-2.93],[9.94,0],[12.9,0],[16.93,0],[20.91,0],[21.62,-3.36],[22.47,-4.287],[23.27,-4.991],[27.68,-4.991],[28.31,-3.009],[28.79,-3.87],[29.25,-5.071],[34.44,-5.071],[35.15,-5.05],[36.24,-5.33],[37.16,-3.269],[37.31,-3.24],[37.64,-3.735],[38.11,-3.82],[39.65,-3.83]];
// Monotone cubic Hermite interpolation prevents drift on held shots.
function timing(keys,t){
  let k=0;while(k<keys.length-2&&keys[k+1][0]<t)k++;
  const [a,x]=keys[k],[b,y]=keys[k+1],h=clamp((t-a)/(b-a)),dt=b-a;
  const slope=i=>(keys[i+1][1]-keys[i][1])/(keys[i+1][0]-keys[i][0]);
  const tangent=i=>{
    if(!i)return slope(i);
    if(i===keys.length-1)return slope(i-1);
    const u=slope(i-1),v=slope(i);return u*v<=0?0:2*u*v/(u+v);
  };
  return lerp(x,y,h*h*(3-2*h))+dt*h*(1-h)*((1-h)*tangent(k)-h*tangent(k+1))
}
// Arc-length parameterisation for the locomotive and its coupling offsets
const path=[[0,0]];
for(let s=1;s<=380;s++)path.push([path[s-1][0]+Math.hypot(1,track(s)-track(s-1)),s]);
function atDistance(d){
  if(d<=0) return d;
  let j=Math.min(379,Math.floor(d));
  while(j>0&&path[j][0]>d)j--;
  return j+(d-path[j][0])/(path[j+1][0]-path[j][0])
}
export function cameraPose(t,aspect){
  const phone=clamp((1.24-aspect)/.76);
  const hero=1-smooth(4.5,5.74,t)+smooth(37.11,38.14,t);
  const window=smooth(12.66,13.24,t)-smooth(16.28,16.97,t);
  const booth=smooth(21.12,21.92,t)-smooth(36.07,37.54,t);
  const s=timing(positions,t)-phone*hero*4.54;
  const x=track(s)+timing(offsets,t);
  const yaw=timing(turn,t)+Math.atan((track(s+10)-track(s))/10)*(smooth(8.9,9.7,t)-smooth(10.4,11.2,t)+smooth(15.95,16.62,t)-smooth(20.61,21.41,t));
  // The sun, distant signal and engine sit on opposite sides of a tall screen.
  const signalShot=smooth(16.9,17.68,t)-smooth(18.03,18.95,t);
  const passing=smooth(4.52,5.1,t)-smooth(5.34,5.79,t);
  const returnShot=smooth(36.75,37.25,t)-smooth(37.45,38.05,t);
  const baseFov=51+phone*(25+signalShot*14+passing*4+returnShot*6)+14*window+booth*(2+phone*13);
  const fov=lerp(lerp(baseFov,53+8.1*smooth(1.23,.74,aspect),officeShot(t)),53+6.5*smooth(1.23,.74,aspect),postalShot(t));
  const horizon=timing([[0,.716],[3.55,.707],[5.5,.708],[7.43,.653],[8.48,.684],[9.36,.744],[12.55,.761],[13.31,.691],[13.65,.641],[13.903,.561],[15.6,.54],[16.2,.619],[16.64,.657],[17.22,.756],[20.51,.734],[21.92,.514],[23.41,.516],[27.51,.516],[29.3,.51],[34.5,.51],[35.74,.545],[37.66,.745],[39.65,.735]],t);
  // Hold the glazed face in the measured part of the frame throughout the
  // approach, the gentle overshoot, and the turn back towards the platform.
  const glide=smooth(28.025,28.195,t)-smooth(35.14,35.36,t);
  const center=timing([[28.09,-.22],[28.167,.022],[28.333,.246],[28.5,.424],[28.667,.495],
    [28.833,.474],[29,.414],[29.167,.388],[29.333,.431],[29.50,.467],[29.63,.49],
    [29.78,.511],[34.53,.511],[34.68,.513],[34.8,.558],[34.91,.623],[35.0,.714],[35.1,.895],[35.24,1.265]],t);
  const bearing=Math.atan2(track(-180)+mailbox.x+.745-x, -(180+mailbox.z-.174+s));
  const postalYaw=bearing-Math.atan((center-.5)*2*1.32*Math.tan(fov*PI/360));
  const night=smooth(35.85,37.46,t);
  return {t,x,s,y:timing(heights,t),yaw:lerp(yaw,postalYaw,glide)+phone*(-.035*hero+.099*passing+.019*signalShot+.126*returnShot),pitch:Math.atan((horizon-.5)*2*Math.tan(fov*PI/360)),fov,window,night,train:t>34?-171.16+(39.64-t)*.15:timing(locomotive,t),sunset:smooth(12.47,16.8,t)*(1-.46*smooth(20,22.37,t))};
}

let seed=719;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const color=c=>new T.Color(c), vector=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function texture(w,h,paint,cpu=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d',cpu?{willReadFrequently:true}:undefined);paint(ctx,w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;return map;
}
function gradient(c,x1,y1,x2,y2,...cols){
  let g=c.createLinearGradient(x1,y1,x2,y2);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g;
}
function dot(c,x,y,r,fill,ry=r,a=0){
  c.beginPath();c.ellipse(x,y,r,ry,a,0,TAU);c.fillStyle=fill;c.fill()
}
function line(c,a,b,x,y,w,stroke){c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
function cloud(c,x,y,r,fill){
  for(let i=0;i<48;i++){const a=TAU*R(),d=r*R();dot(c,x+cos(a)*d,y+sin(a)*d,r*(R()*.26+.05),fill)}
}
let noiseTile=null;
function speckle(c,w,h,amp=10,bias=0){
  if(!noiseTile){
    noiseTile=document.createElement('canvas');noiseTile.width=96;noiseTile.height=96;
    const nc=noiseTile.getContext('2d'),img=nc.createImageData(96,96),d=img.data;
    let x=2463534242;
    for(let i=0;i<d.length;i+=4){
      x^=x<<13;x^=x>>>17;x^=x<<5;
      const shade=x&1?255:0,a=Math.abs(((x>>>8)&255)-128);
      d[i]=shade;d[i+1]=shade*.96;d[i+2]=shade*.9;d[i+3]=a
    }
    nc.putImageData(img,0,0)
  }
  c.save();c.globalAlpha=min(.18,amp/105);c.fillStyle=c.createPattern(noiseTile,'repeat');c.fillRect(0,0,w,h);
  if(bias){c.globalAlpha=min(.08,abs(bias)/40);c.fillStyle=bias>0?'#fff':'#000';c.fillRect(0,0,w,h)}
  c.restore()
}
function bleedAlpha(c,w,h){
  const img=c.getImageData(0,0,w,h),d=img.data,src=new Uint8ClampedArray(d),stride=w*4;
  for(let y=1;y<h-1;y++){
    const row=y*stride;
    for(let x=1;x<w-1;x++){
      const i=row+x*4;if(src[i+3]>=220)continue;
      const l=src[i-1]>48?i-4:src[i+7]>48?i+4:src[i-stride+3]>48?i-stride:src[i+stride+3]>48?i+stride:-1;
      if(l>=0){d[i]=src[l];d[i+1]=src[l+1];d[i+2]=src[l+2]}
    }
  }
  c.putImageData(img,0,0)
}
const treeCache={};
function foliage(palm,variant){
  if(palm){
    if(variant>=2){
      const base=treeCache['p'+(variant%2)]||(treeCache['p'+(variant%2)]=foliage(true,variant%2));
      return texture(512,768,(c,w,h)=>{
        c.translate(w,0);c.scale(-1,1);c.drawImage(base.image,0,0,w,h);
        c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,214,138,0.06)';c.fillRect(0,0,w,h)
      })
    }
    const map=texture(512,768,(c,w,h)=>{
      c.scale(512/640,768/960);
      const sc=.83+(variant%4)*.025,flip=variant%2?-1:1;
      const bend=flip*(38+((variant*31)%36));
      for(let i=0;i<72;i++){
        const k=i/72,x=320+bend*pow(k,1.65),y=960-k*682,tw=(19-9.5*k+sin(i*1.9))*sc;
        c.fillStyle=gradient(c,x-tw,y,x+tw,y,'#44281f','#9b6644','#dfb076','#6d4930');
        c.beginPath();c.ellipse(x,y+3,tw,5,0,0,TAU);c.fill();
        line(c,x-tw*.9,y+1,x+tw*.9,y,1.3,'#361d1785')
      }
      c.save();c.translate(320+bend,278);
      const fronds=16;
      for(let j=0;j<fronds;j++){
        const side=j%2?1:-1,tier=Math.floor(j/2),u=tier/((fronds/2)-1);
        c.save();c.scale(side,1);
        const ang=-1.34+u*1.76+sin(j*2.9+variant)*.11;
        const len=(180+(1-abs(u-.5))*108)*(ang<-.8?.78:1)*sc;
        c.rotate(ang);
        const lift=-76+u*23,droop=130+(variant%3)*22+u*60;
        const darkC=['#1f3e10','#294b15','#345819'][j%3];
        const midC=['#517921','#658c28','#759b2e','#476b1b'][(j+variant)%4];
        const tipC=['#a8ba3b','#d5be48','#c2bd3e','#8fa833'][(j*2+variant)%4];
        const cols=[darkC,midC,tipC];
        for(let bucket=0;bucket<3;bucket++){
          c.beginPath();c.fillStyle=cols[bucket];
          for(let sideLeaf of [-1,1]){
            const blades=44;
            for(let n=2;n<blades;n++){
              const k=n/blades;
              const cb=n%6===0||k>.74?2:n%2?1:0;
              if(cb!==bucket)continue;
              const bx=2*(1-k)*k*(len*.5)+k*k*len;
              const by=2*(1-k)*k*(lift*.7)+k*k*(lift+droop*.65);
              const env=sin(PI*pow(k,.7));
              const bLen=(sideLeaf>0?62:44)*env*(.82+.26*sin(n*2.7+j+variant));
              const sweep=bLen*(sideLeaf>0?.48:-.28)+22*k*k;
              const bWid=max(1.5,3.9*sin(PI*k)+1.5);
              c.moveTo(bx-bWid*.4,by);
              c.quadraticCurveTo(bx+bLen*.36,by+sweep*.44,bx+bLen*.94,by+sweep+(sideLeaf>0?12:-7));
              c.quadraticCurveTo(bx+bLen*.3,by+sweep*.46+bWid,bx+bWid*.4,by+bWid*.55)
            }
          }
          c.fill()
        }
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,lift*.7,len,lift+droop*.65);
        c.strokeStyle='#99aa3c';c.lineWidth=3;c.lineCap='round';c.stroke();
        c.restore()
      }
      for(let j=0;j<8;j++){
        const cx=(sin(j*2.4+variant)*22),cy=7+abs(cos(j*1.7+variant))*17,cr=9.5+(j%3)*2;
        dot(c,cx,cy,cr,j%3?'#704f1e':'#a27c2b',cr*1.15,sin(j)*.4);
        dot(c,cx-2.5,cy-2.5,cr*.35,'#deb85566')
      }
      c.restore();
      bleedAlpha(c,w,h)
    },true);
    treeCache['p'+variant]=map;return map
  }
  if(variant>=2){
    const base=treeCache['c'+(variant%2)]||(treeCache['c'+(variant%2)]=foliage(false,variant%2));
    return texture(640,422,(c,w,h)=>{
      c.translate(w,0);c.scale(-1,1);c.drawImage(base.image,0,0,w,h);
      c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,212,130,0.05)';c.fillRect(0,0,w,h)
    })
  }
  const map=texture(640,422,(c,w,h)=>{
    c.scale(640/768,422/506);
    const cx=384,by=500;
    for(let j=0;j<16;j++){
      const ox=cx-21+j*2.7;
      c.beginPath();c.moveTo(ox,by);
      c.bezierCurveTo(cx-8+j*1.1,by-92,cx-24+j*1.7,by-168,cx-13+j*1.3,by-244);
      c.lineWidth=3;c.strokeStyle=['#46241a','#5d3426','#784a35','#8e5b3e','#a97450'][j%5];c.stroke()
    }
    const limbs=12;
    for(let i=0;i<limbs;i++){
      const a=-PI*.92+(i/(limbs-1))*PI*.84,dist=92+((i*49)%120);
      line(c,cx+(i-limbs/2)*1.8,315,cx+cos(a)*dist*1.35,248+sin(a)*dist*.76,7.5,'#4d2a1b')
    }
    const baseCols=['#1c3010','#365117','#5d7e22'];
    const leafCols=['#274115','#3d5c1b','#527121','#bcc142','#dccb56','#8da334'];
    const puffs=96;
    for(let layer=0;layer<3;layer++){
      c.beginPath();c.fillStyle=baseCols[layer];
      for(let j=0;j<puffs;j++){
        const t=j/puffs,ang=(j*2.399963)+variant*1.1,rad=sqrt(t)*294;
        const x=cx+cos(ang)*rad*1.08,y=210+sin(ang)*rad*.66;
        if(Math.hypot((x-cx)/1.12,(y-210)/.76)>278)continue;
        const light=clamp(1-(y-60)/295),lb=light>.68?2:light>.38?1:0;
        if(lb!==layer)continue;
        const r=26+((j*27)%28);
        c.moveTo(x+r,y);c.ellipse(x,y,r,r*.82,0,0,TAU)
      }
      c.fill()
    }
    for(let bucket=0;bucket<6;bucket++){
      c.beginPath();c.fillStyle=leafCols[bucket];
      for(let j=0;j<puffs;j++){
        const t=j/puffs,ang=(j*2.399963)+variant*1.1,rad=sqrt(t)*294;
        const x=cx+cos(ang)*rad*1.08,y=210+sin(ang)*rad*.66;
        if(Math.hypot((x-cx)/1.12,(y-210)/.76)>278)continue;
        const r=26+((j*27)%28);
        for(let k=0;k<18;k++){
          const la=k*2.399+j*.7,ld=(k/18)*r*.95,lx=x+cos(la)*ld,ly=y+sin(la)*ld*.84;
          const sun=ly<176||k%5===0,cb=sun?3+(k%3):(k%3);
          if(cb!==bucket)continue;
          const ls=3.3+((k*9)%5.5);
          c.moveTo(lx+ls,ly);c.ellipse(lx,ly,ls*1.35,ls*.7,la,0,TAU)
        }
      }
      c.fill()
    }
    bleedAlpha(c,w,h)
  },true);
  treeCache['c'+variant]=map;return map
}
function horizonFoliage(variant){
  if(variant>0){
    const base=treeCache.h0||(treeCache.h0=horizonFoliage(0));
    return texture(1024,341,(c,w,h)=>{
      c.translate(w,0);c.scale(-1,1);c.drawImage(base.image,0,0,w,h);
      c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,205,120,0.06)';c.fillRect(0,0,w,h)
    })
  }
  const map=texture(1024,341,(c,w,h)=>{
    c.scale(1024/1280,341/426);
    const trees=30,vw=1280,vh=426;
    for(let layer=0;layer<2;layer++){
      for(let i=0;i<trees;i++){
        const u=(i+.5)/trees,x=u*vw+(layer?14:-8);
        const edge=min(1,min(u/.12,(1-u)/.12));
        const crest=(.24+.48*abs(sin(i*1.6+layer*2.1))+.14*cos(i*4.1))*(.42+.58*edge);
        const crY=vh*(1-crest*.68),rad=(46+((i*41)%48))*(layer?.82:1)*(0.6+0.4*edge);
        for(let p=0;p<18;p++){
          const a=(p/18)*TAU,d=rad*(.2+((p*29)%80)/100),lx=x+cos(a)*d*.95,ly=crY+sin(a)*d*.58;
          const sun=ly<crY;
          const col=layer?(sun?['#56772a','#688a32'][p%2]:['#36511c','#294115'][p%2]):(sun?['#99ad49','#b2be57','#80993b'][p%3]:['#537325','#405d1d','#67862f'][p%3]);
          dot(c,lx,ly,14+(p%5)*4,col,11+(p%3)*3)
        }
        dot(c,x,vh-12,rad*.76,layer?'#243a14':'#38521a',(vh-crY)*.7)
      }
    }
    for(let p=0;p<7;p++){
      const px=150+p*160+((p*29)%42),py=108+((p*27)%56);
      c.strokeStyle='#4d342399';c.lineWidth=6;c.beginPath();c.moveTo(px,py);c.lineTo(px+sin(p)*14,vh-8);c.stroke();
      c.beginPath();c.strokeStyle='#5a7d28';c.lineWidth=3;
      for(let f=0;f<10;f++){
        const a=-PI*.92+(f/9)*PI*.84,fl=26+(f%3)*9,ex=px+cos(a)*fl,ey=py+sin(a)*fl*.65+10;
        c.moveTo(px,py);c.quadraticCurveTo(px+cos(a)*fl*.55,py-10,ex,ey)
      }
      c.stroke()
    }
    c.fillStyle=gradient(c,0,vh*.62,0,vh,'#2a441600','#2c4518ee','#243914ff');
    c.beginPath();c.ellipse(vw*.5,vh*.98,vw*.48,vh*.38,0,PI,TAU);c.fill();
    bleedAlpha(c,w,h)
  },true);
  treeCache.h0=map;return map
}

function radial(stops,size=128){return texture(size,size,(c,n)=>{
  const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);stops.forEach((s,j)=>g.addColorStop(j/(stops.length-1),s));c.fillStyle=g;c.fillRect(0,0,n,n)
})}
function steamPuff(){return texture(256,256,(c,n)=>{
  // Sculpted painterly locomotive steam cloud with warm crest highlight and lilac mist underside
  const puffs=[
    [128,142,84,'226,204,224',.26],
    [92,134,62,'238,220,234',.24],
    [164,132,64,'238,220,234',.22],
    [124,108,68,'255,250,245',.34],
    [94,104,50,'255,248,242',.28],
    [156,108,52,'255,248,242',.26],
    [118,82,46,'255,254,251',.32],
    [144,86,42,'255,254,251',.28]
  ];
  for(const [x,y,r,rgb,a] of puffs){
    const g=c.createRadialGradient(x,y,r*.08,x,y,r);
    g.addColorStop(0,`rgba(${rgb},${a})`);
    g.addColorStop(.54,`rgba(${rgb},${(a*.52).toFixed(2)})`);
    g.addColorStop(1,`rgba(${rgb},0)`);
    c.fillStyle=g;c.fillRect(0,0,n,n)
  }
})}
function board(text,bg,accent,ink,sz=110,w=768,h=256){
  return texture(Math.round(w*1.5),Math.round(h*1.5),c=>{
    c.scale(1.5,1.5);
    c.fillStyle=gradient(c,0,0,w,h,bg,bg,accent+'22');c.fillRect(0,0,w,h);
    c.strokeStyle=accent;
    [5,16].forEach((d,i)=>{c.lineWidth=i?2.2:10;c.strokeRect(d,d,w-d*2,h-d*2)});
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+sz+'px Georgia, serif';c.fillText(text,w/2,h*.535,w*.9)
  })
}
function clockFace(){return texture(768,768,c=>{
  c.scale(1.5,1.5);
  dot(c,256,256,255,'#e7c377');dot(c,256,256,243,'#a97626');
  const dial=c.createRadialGradient(256,246,18,256,256,238);
  dial.addColorStop(0,'#fffaf0');dial.addColorStop(.82,'#fff3db');dial.addColorStop(1,'#e7d3ae');
  dot(c,256,256,237,dial);
  c.beginPath();c.arc(256,256,227,0,TAU);c.lineWidth=1.5;c.strokeStyle='#633a2860';c.stroke();
  c.beginPath();c.arc(256,256,196,0,TAU);c.lineWidth=1.2;c.strokeStyle='#8c643850';c.stroke();
  c.translate(256,256);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#462419';c.font='bold 41px Georgia,serif';
  for(let i=1;i<=60;i++){
    const a=i*PI/30;
    line(c,sin(a)*228,-cos(a)*228,sin(a)*(i%5?219:204),-cos(a)*(i%5?219:204),i%5?2.2:5,'#482a1e');
    if(i%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5%12],168*sin(a),-168*cos(a))
  }
  line(c,0,28,0,158,8.5,'#351b15');line(c,10,12,-94,-96,13.5,'#351b15');
  dot(c,0,0,18,'#ba842e');dot(c,0,0,8,'#ffdf8e')
})}


const boxG=new T.BoxGeometry(),ballG=new T.SphereGeometry(1,14,10),smallG=new T.SphereGeometry(1,7,5),planeG=new T.PlaneGeometry(),cache={},colors={};
const diffuse=new T.MeshLambertMaterial({vertexColors:true});
const brass=new T.MeshPhongMaterial({vertexColors:true,specular:0xd0a26d,shininess:41});
const lit=new T.MeshBasicMaterial({vertexColors:true});
const up=vector(0,1,0),p=vector(),n=vector(),rot=new T.Quaternion(),m=new T.Matrix4(),nm=new T.Matrix3();
function batch(parent,x=0,y=0,z=0){
  const root=new T.Group();parent.add(root);root.position.set(x,y,z);
  const byMat=new Map();
  function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=diffuse){
    let b=byMat.get(mat);if(!b){b={ps:[],ns:[],cs:[],ids:[]};byMat.set(mat,b)}
    const rgb=colors[c]??=color(c);
    const off=b.ps.length/3;
    if(typeof rx==='number')rot.setFromEuler(new T.Euler(rx,ry,rz));else rot.copy(rx);
    m.compose(p.set(x,y,z),rot,n.set(w,h,d));nm.getNormalMatrix(m);
    const {position,normal}=g.attributes;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(m);n.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
      b.ps.push(p.x,p.y,p.z);b.ns.push(n.x,n.y,n.z);// Local colour variation on the underside of each fitting and moulding.
      const lower=clamp(.5+(p.y-y)/max(.001,abs(h)));
      const light=mat===lit?1:.81+.19*lower-.1*max(0,-n.y);
      b.cs.push(rgb.r*light,rgb.g*light,rgb.b*light)
    }
    if(g.index)for(let i=0;i<g.index.count;i++)b.ids.push(g.index.array[i]+off);
    else for(let i=0;i<position.count;i++)b.ids.push(i+off)
  }
  const cyl=(c,x,y,z,rad,h,rx=0,rz=0,mat=diffuse,taper=1,segments=24)=>{
    let key='c'+segments+'_'+taper;
    add(cache[key]??=new T.CylinderGeometry(taper,1,1,segments),c,x,y,z,rad,h,rad,rx,0,rz,mat)
  };
  const ring=(c,x,y,z,r,th,rx=0,ry=0,mat=brass)=>{
    const k='r'+(th/r).toFixed(3);add(cache[k]??=new T.TorusGeometry(1,th/r,12,48),c,x,y,z,r,r,r,rx,ry,0,mat)
  };
  function beam(c,a,b,r,mat=diffuse,seg=12){
    const v=vector(...a),w=vector(...b),dir=w.clone().sub(v),len=dir.length();
    if(len<.00001)return;
    const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize());
    v.lerp(w,.5);cyl(c,v.x,v.y,v.z,r,len,q,0,mat,1,seg)
  }
  function leaf(x,y,z,az,reach,height,drop,width,col,seed){
    let last;
    const end=(along,across)=>{
      const k=along/22,side=across/3;
      const cut=across!==0&&along>6&&along<21&&((along+seed*7)%9===1||along===13&&across<0)?.67:1;
      const span=width*pow(max(.0001,sin(PI*k)),.61)*(1+.09*sin(along*3.4+seed))*side*cut;
      const a=az+.076*sin(4*k+seed),f=reach*(k+.094*sin(PI*k));
      const bend=height*k-drop*k*k-.436*abs(span)+.041*sin(k*19)*span;
      return [x+cos(a)*f+span*sin(a), y+bend, z+sin(a)*f-span*cos(a)]
    };
    const verts=[],inds=[],rgb=[],c0=color(col);
    for(let i=0;i<=22;i++){
      const v=end(i,0);
      if(i>0)beam('#90aa32',last,v,.0125*height*(1-.88*i/22),diffuse,5);
      last=v;
      for(let j=-3;j<=3;j++){
        const k=verts.length/3;
        verts.push(...end(i,j));
        const lighting=(j<0?.68:1.13)*(.97+.08*sin(2.8*i+seed))*(.74+i*.023);
        rgb.push(c0.r*lighting,c0.g*lighting,c0.b*lighting);
        if(i&&j>-3)inds.push(k-8,k-1,k,k-8,k,k-7);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(inds);g.computeVertexNormals();
    const ma=cache.blade??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const mesh=new T.Mesh(g,ma);root.add(mesh)
  }
  function finish(){
    for(const [mat,b] of byMat){
      const g=new T.BufferGeometry();
      for(const [k,a] of [['position',b.ps],['normal',b.ns],['color',b.cs]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
      g.setIndex(b.ids);root.add(new T.Mesh(g,mat))
    }
    byMat.clear();return root
  }
  return {root,finish,cyl,ring,beam,leaf,box:(...a)=>add(boxG,...a),
    orb:(c,x,y,z,w,h=w,d=w,mat=diffuse)=>add(ballG,c,x,y,z,w,h,d,0,0,0,mat),
    bud:(c,x,y,z,w,h=w,d=w,mat=diffuse)=>add(smallG,c,x,y,z,w,h,d,0,0,0,mat)}
}
function panel(root,mat,x,y,z,w,h,ry=0,rx=0){
  const ob=new T.Mesh(planeG,mat);ob.scale.set(w,h,1);ob.position.set(x,y,z);ob.rotation.set(rx,ry,0,'YXZ');root.add(ob);return ob
}
const gold='#e5a348',lightGold='#ffdc86',wood='#481c23',red='#aa0822',cream='#fff0d9',wine='#830c28',black='#1b1c23',iron='#343135';
function garland(b,A,B,sag,r=.06,stripes=false){
  const len=Math.hypot(...B.map((v,i)=>v-A[i]))+sag;
  let k=Math.ceil(len/r*.95);
  for(let i=0;i<=k;i++){
    const u=i/k,x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u)-sag*sin(PI*u),z=lerp(A[2],B[2],u);
    const col=stripes&&i%9<2?'#fff6cc':i%7===0?'#b5172b':i%3?'#ffb51e':'#fa6a0f';
    if(i%8===4)b.bud('#466e1d',x,y-.012*r,z+.015*r,r*1.02,r*.78,r*1.02);
    b.bud(col,x+sin(i*1.9)*r*.14,y+cos(i*2.3)*r*.1,z+cos(i*1.4)*r*.14,r*1.12,r*1.18,r*1.15)
  }
}
function skyDome(scene){
  const material=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,
    uniforms:{heading:{value:-.36},night:{value:0},dusk:{value:0},tm:{value:0}},
    vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform float night,dusk,heading,tm;
    float hash(vec2 p){return fract(sin(dot(mod(p,157.0),vec2(41.74,12.431)))*2345.12);}
    float noise(vec2 p){
       vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 d=normalize(v);float h=max(0.,d.y);
      vec2 uv=vec2(d.x-.48*d.z+tm*.0075,h*2.8+tm*.0015);
      float f=.51*noise(uv*4.)+.27*noise(uv*8.)+.14*noise(uv*16.)+.08*noise(uv*32.);
      float dist=length(d-normalize(vec3(heading,.225-.052*smoothstep(-.13,.068,heading),-1.)));
      float cloud=smoothstep(.37,.86,f)*(1.-smoothstep(.15,.53,h));
      vec3 day=mix(vec3(1.,.836,.833),vec3(.886,.738,.856),smoothstep(0.,.36,h));
      day=mix(day,vec3(.68,.601,.794),smoothstep(.21,.829,h));
      vec3 duskSky=mix(vec3(.95,.735,.632),vec3(.855,.674,.722),smoothstep(0.,.47,h));
      duskSky=mix(duskSky,vec3(.638,.523,.754),smoothstep(.32,.8,h));
      vec3 col=mix(day,duskSky,dusk);
      col=mix(col,vec3(1.,.895,.87),cloud*.25);
      float haze=1.-smoothstep(-.74,.59,d.x);
      col=mix(col,vec3(1.,.924,.956),.244*haze*haze);
      col-=vec3(.056,.033,.009)*(1.-haze);
      col+=vec3(.011,-.009,-.025)*dusk;
      col+=vec3(1.,.7,.35)*(.037*exp(-dist*5.)+.188*exp(-dist*10.))*dusk;
      col=mix(col,vec3(1.,.979,.83),(1.-smoothstep(.037,.041,dist))*dusk);
      float mountain=.073+.068*noise(vec2(d.x*6.+d.z*3.,3.))+.024*noise(vec2(d.x*13.,6.));
      col=mix(col,mix(vec3(.823,.759,.872),vec3(.855,.781,.834),dusk),.819*(1.-smoothstep(mountain-.01,mountain+.008,h)));
      vec3 dark=mix(vec3(.453,.366,.705),vec3(.197,.195,.547),smoothstep(-.1,.61,h));
      dark=mix(dark,vec3(.177,.195,.344),.94*(1.-smoothstep(mountain*.814,mountain*.82+.018,h)));
      vec2 st=vec2(d.x-d.z*.29,h)*123.;float star=hash(floor(st));
      float twinkle=.64+.36*sin(tm*2.8+star*147.2);
      dark+=vec3(.96,.86,.66)*twinkle*step(.982,star)*(1.-smoothstep(.01,.14,length(fract(st)-.5)));
      gl_FragColor=vec4(mix(col,dark,night),1.);
      #ifndef OFFLINE
      gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(2.2));
      #endif
    }`});
  const sky=new T.Mesh(new T.SphereGeometry(156,48,24),material);sky.renderOrder=-1000;scene.add(sky);return sky
}
function makeAssets(atlas){
  // The atlas stores individual botanical materials sampled from the invitation.
  function leafMap(i){
    return i<4?foliage(true,i):i<8?foliage(false,i-4):horizonFoliage(i-8)
  }
  function soil(dry){
    return texture(768,384,(c,w,h)=>{
      c.fillStyle=dry?'#b87f47':'#7d952c';c.fillRect(0,0,w,h);
      const local=(i,j)=>(sin(12.379*i+64.73*j)*132.715%1+1)%1;
      for(let bucket=0;bucket<2;bucket++){
        c.beginPath();c.fillStyle=bucket?(dry?'#ce945334':'#b0bc3a34'):(dry?'#82502732':'#45661a34');
        for(let i=0;i<140;i++){
          if(i%2!==bucket)continue;
          const x=local(i,.18)*w,y=local(i,.41)*h,r=32+local(i,.77)*66,ry=r*.55,a=local(i,.12)*TAU;
          for(const ox of [-w,0,w])for(const oy of [-h,0,h]){
            if(x+ox+r<0||x+ox-r>w||y+oy+ry<0||y+oy-ry>h)continue;
            c.moveTo(x+ox+r,y+oy);c.ellipse(x+ox,y+oy,r,ry,a,0,TAU)
          }
        }
        c.fill()
      }
      const bladeCols=dry?['#94603366','#e0ae6973']:['#40601970','#9ab1346b','#d9d25c73'];
      c.lineWidth=dry?1.2:1.4;
      for(let b=0;b<bladeCols.length;b++){
        c.beginPath();c.strokeStyle=bladeCols[b];
        for(let i=0;i<4000;i++){
          if((i%bladeCols.length)!==b)continue;
          const x=local(i,.27)*w,y=local(i,.63)*h,l=3.2+local(i,.11)*6.5,ang=sin(x*.015+y*.015)*.5;
          const dx=sin(ang)*l,dy=-cos(ang)*l*.8;
          c.moveTo(x,y);c.lineTo(x+dx,y+dy);
          if(x<10||x>w-10||y<10||y>h-10)for(const ox of [-w,0,w])for(const oy of [-h,0,h])if(ox||oy){c.moveTo(x+ox,y+oy);c.lineTo(x+ox+dx,y+oy+dy)}
        }
        c.stroke()
      }
      speckle(c,w,h,16,-2)
    })
  }
  const mat=(map,props={})=>new T.MeshLambertMaterial({map,...props}),
   print=(...params)=>mat(board(...params)),repeat=(map,x,y)=>{map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y);return map};
  const tiles=texture(768,768,(c,w,h)=>{
    c.fillStyle='#6c453e';c.fillRect(0,0,768,768);
    for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
      const x=192*i+j%2*96,y=96*j;
      c.fillStyle=['#c8a6a1','#d7afa3','#d6b6a9','#c69d96','#debaa7'][Math.floor(R()*5)];c.fillRect(x+1.3,y+1.4,189.4,93.2);
      line(c,x+1,y+2.6,x+191,y+2.6,1.8,'#ffe3bd');
      line(c,x+1,y+94,x+191,y+94,1.2,'#5d353060')
    }
    speckle(c,w,h,14,-1)
  });
  const turf=texture(384,384,(c,w,h)=>{
    c.fillStyle='#aeb53d';c.fillRect(0,0,w,h);
    for(let b=0;b<2;b++){
      c.beginPath();c.fillStyle=b?'#e4c43f2c':'#4d811b20';
      for(let i=0;i<550;i++){if(i%2!==b)continue;const x=R()*w,y=R()*h;c.moveTo(x+15,y);c.ellipse(x,y,15,4.5+R()*3.5,0,0,TAU)}
      c.fill()
    }
    for(let b=0;b<2;b++){
      c.beginPath();c.lineWidth=1.2;c.strokeStyle=b?'#ffed8d66':'#30461938';
      for(let i=0;i<2400;i++){if(i%2!==b)continue;const x=R()*w,y=R()*h;c.moveTo(x,y);c.lineTo(x+1.4,y+2.3+R()*3.5)}
      c.stroke()
    }
  });
  const water=texture(384,384,(c,w,h)=>{
    c.fillStyle='#807d7d';c.fillRect(0,0,w,h);
    const wcols=['#e493a354','#ffedceb5','#ecd2c48c','#453b4260'];
    for(let b=0;b<4;b++){
      c.beginPath();c.fillStyle=wcols[b];
      for(let i=0;i<1000;i++){if(i%4!==b)continue;const x=R()*w,y=R()*h,rx=3.5+R()*18;c.moveTo(x+rx,y);c.ellipse(x,y,rx,.4+R()*1.1,0,0,TAU)}
      c.fill()
    }
  });
  const gravel=texture(384,384,(c,w,h)=>{
    c.fillStyle='#4b3f39';c.fillRect(0,0,w,h);
    const gcols=['#796353','#544948','#423531','#a48165','#998572','#cbb09745'];
    for(let b=0;b<6;b++){
      c.beginPath();c.fillStyle=gcols[b];
      for(let j=0;j<1800;j++){if(j%6!==b)continue;const x=R()*w,y=R()*h,rx=1.6+R()*3.6;c.moveTo(x+rx,y);c.ellipse(x,y,rx,1+R()*2.3,R()*PI,0,TAU)}
      c.fill()
    }
  });
  const roofTiles=texture(384,384,(c,w,h)=>{
    c.fillStyle='#8f2119';c.fillRect(0,0,w,h);
    const cols=16,rows=14,cw=w/cols,rh=h/rows;
    for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
      const x=col*cw,y=r*rh;
      c.fillStyle=['#b93122','#a5261b','#c63d28','#b02c1e'][(r*5+col*3)%4];
      c.fillRect(x+1,y+1,cw-2,rh-2);
      line(c,x+cw*.25,y+1,x+cw*.25,y+rh-1,1.6,'#df634288');
      line(c,x+cw*.78,y+1,x+cw*.78,y+rh-1,1.6,'#5c120d88');
      line(c,x,y+rh-1,x+cw,y+rh-1,1.8,'#4a0d0ae6')
    }
    speckle(c,w,h,16,-2)
  });
  const shadow=new T.MeshBasicMaterial({map:radial(['#261325d6','#331b2790','#3c223800'],256),transparent:true,depthWrite:false});
  return {
    shadow,halo:new T.SpriteMaterial({map:radial(['#fff8bcff','#ffc45282','#ff922424','#ff7d1900'],256),blending:T.AdditiveBlending,depthWrite:false,transparent:true}),
    vapor:new T.SpriteMaterial({map:steamPuff(),transparent:true,depthWrite:false}),
    tiles:mat(repeat(tiles,2.125,7.1)),turf:mat(repeat(turf,15,2)),water:mat(repeat(water,12,3)),bed:mat(repeat(gravel,1,1)),
    roof:mat(repeat(roofTiles,1.4,6.4)),
    trees:Array.from({length:10},(_,i)=>mat(leafMap(i),{alphaTest:.16,side:T.DoubleSide})),
    meadow:mat(repeat(soil(false),5.4,1.35)),loam:mat(repeat(soil(true),5.4,1.35)),
    // The enamel has no lettering. The names are live type placed by the camera below.
    enamel:new T.MeshBasicMaterial({map:texture(1024,512,(c,w,h)=>{
      c.fillStyle=gradient(c,0,0,w*.39,h,'#ffbd26','#ffdd59','#ffd347','#ffc13b');c.fillRect(0,0,w,h);
      const gleam=c.createLinearGradient(0,0,w,0);
      for(const [i,rgba] of [[0,'#9e43102a'],[.08,'#fff4c100'],[.56,'#fff4c116'],[.93,'#fff4c100'],[1,'#953c1021']])gleam.addColorStop(i,rgba);
      c.fillStyle=gleam;c.fillRect(0,0,w,h)
    })}),
    wedding:print('WEDDING','#f5ca61','#722326','#351118',101),venue:print('THANJAVUR','#ffc044','#751e19','#361117',92),
    clock:mat(clockFace(),{alphaTest:.1}),
    number:print('1302','#231e27','#ffbe50','#ffdb88',125),
    carriage:print('WEDDING EXPRESS','#571522','#c29243','#ffdb9c',77,960,155)
  }
}
function shadow(root,a,x,y,z,w,d){return panel(root,a.shadow,x,y,z,w,d,0,-PI/2)}
function glow(root,a,x,y,z,size){
  const g=new T.Sprite(a.halo);root.add(g);g.scale.setScalar(size);g.position.set(x,y,z);return g
}


function banana(owner,x,y,z,k,phase){
  for(let j=0;j<8;j++){
    const angle=phase+j*TAU/8;
    const extended=.74+.26*cos(j*2.6+phase);
    const length=k*(.78+.74*extended);
    const height=k*(2.08+.54*sin(phase+j*4.43));
    const sag=height-k*(.47+.715*(.5+.5*sin(j*1.97+phase)));
    owner.leaf(x,y,z,angle,length,height,sag,k*(.177+.046*sin(j)),['#327212','#579013','#275419','#256710','#739824','#376d16','#295c0f','#588419'][j],j)
  }
  owner.leaf(x,y,z,phase+1.87,k*.433,k*1.944,k*.55,.16*k,'#6a9620',11)
}
function locomotiveModel(world,a){
  const b=batch(world),{box,cyl,orb,beam,ring,root}=b;
  const wheels=[],rods=[];
  // Boiler, smokebox, fluted stack and brass steam domes
  box(black,0,1.05,-3.49,2.74,.38,7.55);
  box(wine,0,1.28,-3.43,3.1,.16,7.56);
  box(gold,0,1.39,-3.5,3.1,.063,7.48);
  cyl('#84102c',0,2.46,-2.62,1.137,5.4,PI/2,0,brass,1,44);
  for(const z of [-.28,-1.53,-2.97,-4.38,-5.2])cyl(gold,0,2.46,z,1.155,.092,PI/2,0,brass,1,44);
  cyl(black,0,2.46,.094,1.15,.44,PI/2,0,diffuse,1,44);
  ring('#ac7231',0,2.46,.35,1.101,.049);ring('#654326',0,2.46,.368,.974,.028);
  orb('#171522',0,2.46,.31,.996,.996,.226,diffuse);
  for(let i=0;i<26;i++)b.bud('#a77d3d',1.023*sin(i*TAU/26),2.46+1.023*cos(i*TAU/26),.379,.028);
  cyl('#a3722f',0,2.235,.532,.303,.074,PI/2,0,brass,1,32);
  cyl('#edb448',0,2.235,.583,.253,.033,PI/2,0,diffuse,1,32);
  ring('#bd923e',0,2.235,.611,.228,.015);
  for(let i=0;i<12;i++)beam('#ffda7a',[0,2.235,.592],[.215*sin(i*TAU/12),2.235+.215*cos(i*TAU/12),.59],.014,brass);
  orb('#ffe394',0,2.235,.606,.052,.052,.03,brass);
  beam('#59515b',[-.437,3.123,.501],[0,2.823,.559],.029);
  beam('#59515b',[0,2.823,.559],[.438,3.017,.488],.025);
  panel(root,a.number,0,1.465,.606,.552,.188);
  for(let s of [-1,1]){
    cyl('#966225',s*1.048,2.333,.376,.034,1.452,0,0,brass);
    for(let y of [1.721,2.398,2.962])orb('#e3ab4c',s*1.048,y,.376,.061);
    for(let j=0;j<9;j++)b.bud('#dc9a30',s*(.179+j*.141),1.158,.664,.027);
    box('#790821',s*.632,.996,.724,1.113,.348,.137)
  }
  cyl(black,0,4.05,-.795,.239,1.03,0,0,brass,1.68);
  for(let [y,r,h] of [[3.58,.44,.14],[4.52,.46,.12],[4.69,.532,.14],[4.81,.54,.072]])cyl(y===4.69?black:gold,0,y,-.795,r,h,0,0,brass);
  cyl(black,0,4.849,-.795,.492,.02);
  for(const [z,r] of [[-2.16,.378],[-3.72,.468]]){
    cyl('#c37b2b',0,3.66,z,r,.5,0,0,brass);orb(gold,0,3.91,z,r,.24,r,brass);cyl(lightGold,0,3.59,z,r+.06,.1,0,0,brass)
  }
  box(black,0,3.61,.024,.24,.42,.5);
  cyl(gold,0,3.914,.2,.385,.49,PI/2,0,brass);
  cyl('#f6cd83',0,3.914,.47,.322,.058,PI/2,0,lit);
  orb('#ffe9ad',0,3.914,.516,.249,.249,.039,lit);
  ring(lightGold,0,3.914,.51,.33,.042);
  const headGlow=glow(root,a,0,3.92,.545,1.237);
  box(red,0,1.05,.48,3.18,.49,.35);
  for(let i=-8;i<=8;i++)beam('#700e26',[i*.138,.83,.722],[i*.159,.215,1.234],.048);
  for(let h of [.335,.677,.824])box('#511624',0,h,1.37-h*.8,2.49,.044,.081);
  box('#480e1a',0,.502,.77,2.46,.655,.096);
  box('#882030',0,.235,1.23,2.73,.123,.11);
  box('#b57949',0,.299,1.23,2.747,.018,.14);
  // Crew cabin with inset windows and an overhanging curved roof
  box('#a40826',0,2.56,-6.11,2.86,2.64,2.15);
  box(gold,0,3.89,-6.11,3.05,.09,2.37);
  for(let k=-8;k<=8;k++)box('#840e2e',k*.19,4.28-k*k*.0064,-6.11,.21,.137,2.56,0,0,-k*.062);
  for(const side of [-1,1]){
    cyl('#ce9d4a',side*1.074,3.355,-4.92,.23,.121,PI/2,0,brass,1,28);
    cyl('#761c28',side*1.074,3.355,-4.85,.196,.021,PI/2);
    for(const y of [1.382,1.839])beam(gold,[side*1.321,y,-2.677],[side*1.321,y,-.271],.022)
  }
  for(let sign of [-1,1]){
    const x=sign*1.435;
    for(let z of [-6.54,-5.7]){
      box(gold,x,3.086,z,.08,1.14,.766);box('#202833',x*1.03,3.086,z,.047,1.006,.621);
      box('#e8d0ba',x*1.05,3.35,z,.027,.43,.6,0,0,0,lit)
    }
    for(let y of [1.56,1.66,2.227,3.784])box(gold,x,y,-6.11,.062,.04,2.17);
    cyl(black,sign*1.09,1.04,.722,.215,.29,PI/2);
    cyl(gold,sign*1.09,1.04,.889,.218,.05,PI/2,0,brass);
    beam(gold,[sign*1.21,2.59,-5.21],[sign*1.21,2.59,.08],.052,brass);
    for(let z=-.09;z>-5;z-=1)beam(gold,[sign*.88,2.7,z],[sign*1.21,2.59,z],.045,brass);
    box('#991027',sign*1.32,1.917,-2.97,.07,.76,3.25);
    garland(b,[sign*1.26,2.54,0],[sign*1.26,2.54,-2.43],.6,.066,true);
    garland(b,[sign*1.26,2.54,-2.43],[sign*1.26,2.54,-4.96],.6,.066,true);
    garland(b,[0,1.28,.793],[sign*1.46,1.28,.81],.38,.079,true);
    for(let [z,r] of [[-.49,.46],[-1.65,.65],[-3.11,.65],[-4.57,.65],[-5.87,.47],[-6.87,.47]]){
      const w=batch(root,sign*1.28,r+.155,z);
      w.cyl(iron,0,0,0,r,.2,0,PI/2);
      w.cyl('#882325',sign*.113,0,0,r*.84,.052,0,PI/2);
      w.ring('#daa561',sign*.121,0,0,r*.891,.031,0,PI/2);
      for(let i=0;i<7;i++)w.box('#ca5c3d',sign*.16,0,0,.05,r*1.63,.052,PI*i/7);
      w.cyl(gold,sign*.19,0,0,r*.25,.119,0,PI/2,brass);
      wheels.push({wheel:w.finish(),r})
    }
    const rod=batch(root,sign*1.54,.805,-3.11);
    rod.box('#e9c984',0,0,0,.089,.124,3.13);
    for(let z of [-1.46,0,1.46])rod.cyl(gold,0,0,z,.14,.142,0,PI/2,brass);
    rods.push(rod.finish());
  }
  for(let j=0;j<2;j++)for(let i=0;i<=57;i++){
    const u=i/57;
    b.orb(i%5===0?'#f2ac29':i%3?'#f8bb48':'#ed9420',2.05*u-1.025,3.003+j*.13-(1.369-j*.257)*sin(PI*u),.668-.159*abs(2*u-1),.063,.074,.051);
  }
  // Pair of tied banana stems and folded leaves on the front guard.
  for(const side of [-1,1]){
    const x=1.388*side;
    cyl('#819220',x,2.489,.49,.105,2.611,0,0,diffuse,.744);
    cyl('#aac345',x-.017,2.495,.586,.016,2.589);
    for(const h of [1.47,2.97,3.628])cyl('#a8752a',x,h,.49,.111,.043);
    banana(b,x,3.754,.494,.809,side*1.37)
  }
  shadow(root,a,0,.17,-3.4,5.5,12);shadow(root,a,0,.252,-.147,4.33,3.8);b.finish();
  const car=batch(world);
  car.box(black,0,1,-.04,2.75,.47,10.86);
  car.box(red,0,2.48,0,3.08,2.71,10.997);
  car.box(cream,0,2.935,0,3.12,1.545,10.92);
  for(let j=-8;j<=8;j++)car.box('#f5ecd8',j*.199,4.074-j*j*.0044,0,.213,.168,11.18,0,0,-j*.044);
  for(const sign of [-1,1]){
    let x=1.564*sign;
    for(let y of [1.22,2.081,3.72])car.box(gold,x,y,0,.055,.071,10.98);
    for(let k=-4;k<=4;k++){
      const z=k*1.174;
      car.box(wine,x,2.948,z,.08,1.3,1.046);
      car.box('#e1cacc',x*1.023,2.948,z,.042,1.138,.881,0,0,0,lit);
      car.box('#c7a7a9',x*1.036,2.772,z,.034,.806,.885);
      car.box('#c5a090',x*1.055,2.306,z,.071,.044,.972);
      for(let j=0;j<3;j++)car.box(j===1?'#e2c9bc':'#c49686',x*1.063,2.849,z-.397+j*.038,.016,1.014,.029);
      car.box('#fff1d9',x*1.055,3.402,z,.019,.032,.866);
      car.box('#692435',x*1.051,2.95,z+.146,.04,1.153,.031);
      car.box(wood,x*1.052,3.176,z,.04,.046,.89);
      garland(car,[x*1.054,3.856,z-.586],[x*1.054,3.856,z+.586],.235,.044)
    }
    for(let z of [-4.6,-3.48,3.48,4.6]){
      car.cyl(iron,x*.82,.59,z,.45,.207,0,PI/2);
      car.cyl(gold,x*.89,.59,z,.186,.105,0,PI/2)
    }
    panel(car.root,a.carriage,x*1.022,1.629,0,2.224,.36,sign*PI/2)
  }
  shadow(car.root,a,0,.17,0,5.4,16);car.finish();
  const cars=[car.root,...Array.from({length:2},()=>{const c=car.root.clone();world.add(c);return c})];
  root.scale.set(.884,.94,1);root.position.y=.018;
  const veranda=batch(cars[2],0,0,-5.48);
  veranda.box(wood,0,1.073,-.686,3.183,.17,1.415);
  for(let k=-10;k<=10;k++){
    veranda.cyl('#663831',k*.146,1.562,-1.34,.015,.849);
    veranda.ring(gold,k*.146,1.889,-1.34,.068,.009)
  }
  for(let side of [-1,1]){
    veranda.cyl(gold,side*1.485,1.68,-1.34,.051,1.045);
    veranda.orb(gold,side*1.485,2.236,-1.34,.091);
    veranda.box(gold,side*1.485,2.074,-.66,.074,.072,1.395);
    for(let j=1;j<9;j++)veranda.cyl(iron,side*1.485,1.56,-j*.148,.016,.91);
  }
  veranda.box(gold,0,2.071,-1.339,3.112,.07,.069);veranda.finish();
  const steam=Array.from({length:28},()=>{let o=new T.Sprite(a.vapor.clone());world.add(o);return o});
  const plume=Array.from({length:34},()=>{let o=new T.Sprite(a.vapor.clone());world.add(o);return o});
  function locate(obj,d,offset){
    const s=atDistance(d+offset),theta=tangent(s);
    obj.position.set(track(s)-sin(theta)*offset,0,-s+cos(theta)*offset);obj.rotation.y=-theta
  }
  return (pose,tm)=>{
    const t=pose.t,active=t<11.6||t>36.4;
    for(const o of [root,...cars])o.visible=t<10.4||t>36.7;
    for(const o of steam)o.visible=active;
    const departEnv=smooth(4.85,5.85,t)*(1-smooth(10.35,12.1,t));
    for(const o of plume)o.visible=departEnv>.01;
    if(departEnv>.01){
      const trackHead=lerp(24,42,clamp((t-4.85)/5.8));
      plume.forEach((o,i)=>{
        const k=(i/plume.length+tm*.42)%1;
        const burst=sin(k*TAU*2.5)*.22;
        const s0=trackHead+i*.16-k*4.2;
        const drift=(k**.88)*4.4+.38*sin(tm*1.4+i*1.3);
        const w=(.78+k*2.15)*(0.85+.35*departEnv)*(1+burst*.18);
        o.position.set(track(s0)-.95+drift, .72+pow(k,.84)*4.1+.22*cos(tm*1.2+i), -s0);
        o.material.opacity=min(.36,departEnv*sin(PI*clamp(k,.03,.97))*(.38+.12*sin(i*1.7)));
        o.scale.set(w*1.32,w*.88,1)
      })
    }
    if(!active)return;
    const d=pose.train;headGlow.scale.setScalar((.956+pose.night*.491)*(1.+.075*sin(tm*3.8)));
    if(t<10.4||t>36.7){
      locate(root,d,3.5);
      wheels.forEach(o=>o.wheel.rotation.x=-d/o.r);
      for(const rod of rods){rod.position.y=.805+.324*cos(d/.65);rod.position.z=-3.11+-.324*sin(d/.65)}
      cars.forEach((car,i)=>locate(car,d+13.124+i*11.33,0));
    }
    const chug=t>4.8&&t<11.6?1.15:t>36.4?1.05:.85;
    steam.forEach((o,i)=>{
      let k=(i/steam.length+tm*(t>4.9&&t<12?.42:.33))%1, w=(.52+k*2.9)*chug;
      o.position.copy(root.position);o.position.x+=.18*sin(8*k+tm*1.4)+k*(2.4+.6*sin(4*k+tm*1.1));
      o.position.z-=.75+k*k*4.2;o.position.y=4.46+5.6*k;
      o.material.opacity=.28*chug*(1-k)**1.1*(k<.1?k*10:1);o.scale.set(w*1.2,w*.95,1)
    })
  }
}

function bouquet(a){
  const b=batch(new T.Group());
  b.cyl('#480e1b',0,.31,0,.231,.57,0,0,brass,1.72,24);
  for(let [y,r] of [[.067,.28],[.485,.396],[.567,.423]])b.cyl('#c48b47',0,y,0,r,.05,0,0,brass,1,24);
  for(let l=0;l<16;l++){
    const az=l*TAU/16+R()*.2,r=.44+R()*.1;
    b.beam(l%2?'#29591d':'#446c1f',[.24*cos(az),.58,.24*sin(az)],[r*cos(az),.46+R()*.14,r*sin(az)],.028)
  }
  for(let i=0;i<84;i++){
    const t=TAU*R(),r=.52*sqrt(R()),x=r*cos(t),z=r*sin(t),y=.66+.589*(.55-r)+R()*.18;
    b.bud(i%3?'#29581d':'#5b7721',x,y-.09,z,.14,.085,.11);
    const petal=['#f33f87','#f5c2be','#d20849','#ea597c','#bd032f','#ff8dda'][i%6];
    b.orb(petal,x,y,z,.076);
    for(let j=0;j<6;j++){
      const az=j*PI/3+i*.25,p=R()*.018+.044;
      b.bud(j%3?petal:'#ffaba8',x+cos(az)*.052,y+.035,z+sin(az)*.052,p,p*.88,p)
    }
    b.bud('#fff1d4',x,y+.084,z,.024)
  }
  shadow(b.root,a,0,.015,0,1.6,1);return b.finish()
}
function lantern(a){
  const b=batch(new T.Group());
  b.beam(gold,[0,0,0],[0,-.61,0],.013);
  for(const [h,r] of [[-.5,.042],[-.61,.1],[-.91,.126],[-1.03,.067],[-1.128,.028]])b.orb(gold,0,h,0,r);
  b.cyl('#c1792c',0,-.735,0,.312,.222,0,0,brass,.232);
  b.cyl(gold,0,-.851,0,.315,.034,0,0,brass);
  b.orb('#fff2a1',0,-.92,0,.11,.137,.11,lit);glow(b.root,a,0,-.9,0,.69);return b.finish()
}
// Local registration for the woodwork, brass channels and the two live type planes.
const office={x:-9.856,z:-34.002,yaw:PI/2-.018,roll:.015,
  ticket:{y:2.269,z:.524,w:1.603,h:2.296},sign:{y:3.893,z:.621,w:1.754,h:.303}};
const officeShot=t=>smooth(21.6,23.13,t)-smooth(27.65,28.93,t);
// Overscan the two offline camera gates to keep the whole sign on wider phones.
export const ticketGate=(t,aspect)=>aspect*(1+.622*(officeShot(t)+postalShot(t)));

function rosewood(){
  // Quarter-sawn boards with growth rings, long, wandering fibres and a
  // varnished bevel. This uses a separate seed so nothing on the train changes.
  let seed=17127;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const map=texture(384,512,(c,w,h)=>{
    c.fillStyle=gradient(c,0,0,w,.1*h,'#290816','#550f22','#360e14','#591622','#290816');c.fillRect(0,0,w,h);
    for(let b=0;b<2;b++){
      c.beginPath();c.fillStyle=b?'#16061717':'#ae42170d';
      for(let j=0;j<180;j++){if(j%2!==b)continue;const x=rand()*w,y=rand()*h,rx=rand()*110+12;c.moveTo(x+rx,y);c.ellipse(x,y,rx,rand()*16+2,rand()*.06-.03,0,TAU)}
      c.fill()
    }
    const rcols=['#14041224','#e6593113','#10012015','#ffdf9507'];
    for(let b=0;b<4;b++){
      c.beginPath();c.lineWidth=1.1;c.strokeStyle=rcols[b];
      for(let i=0;i<900;i++){
        if(i%4!==b)continue;
        const y=rand()*h;c.moveTo(-3,y);
        for(let x=0;x<w+16;x+=16)c.lineTo(x,y+4*sin(x*.011+y*.045)+1.9*sin(x*.032+y*.04)+rand()*.54)
      }
      c.stroke()
    }
    speckle(c,w,h,12,0);
    c.fillStyle=gradient(c,0,0,w,0,'#1203166a','#3a040000','#53001100','#0d000d60');c.fillRect(0,0,w,h)
  });
  return new T.MeshBasicMaterial({map})
}
function buildOffice(parent){
  const b=batch(parent,office.x,0,office.z),root=b.root;
  root.name='reservation-office';
  root.rotation.set(0,office.yaw,office.roll,'YXZ');
  const face=rosewood(),lacquer='#3e0e1a',deep='#220c16',bead='#bf7d4e';
  const plank=(x,y,z,w,h,d,col=lacquer)=>{
    b.box(col,x,y,z-d/2,w,h,d);
    panel(root,face,x,y,z+.001,w,h)
  };
  b.box(deep,0,2.262,-.041,2.16,4.52,.873);
  b.box('#531827',0,2.164,.44,2.04,4.32,.11);
  // The lower pair of recessed panels and their central stile.
  for(const side of [-1,1]){
    b.box('#800722',side*.449,.491,.487,.723,.945,.062);
    b.box('#6c061f',side*.449,.477,.52,.65,.875,.026);
    plank(side*.964,.532,.591,.279,1.07,.475);
    plank(side*.962,2.276,.57,.278,2.362,.337);
    b.box(deep,side*.827,2.268,.548,.052,2.341,.072);
    b.box(bead,side*.847,2.269,.574,.021,2.345,.022,0,0,0,brass);
    b.box('#f1b065',side*.841,2.269,.586,.008,2.336,.008,0,0,0,lit);
    b.box('#280717',side*.979,2.19,.571,.247,.021,.02);
    b.box('#612020',side*.978,2.169,.571,.25,.013,.014);
    for(const y of [.168,.792,1.195,3.322]){
      b.box('#300818',side*.966,y,.581,.274,.037,.046);
      b.box('#622128',side*.966,y+.017,.602,.273,.01,.006)
    }
  }
  plank(0,.531,.57,.178,1.06,.25);
  plank(0,.053,.62,2.227,.106,.47);
  b.box('#260917',0,office.ticket.y,.508,1.66,2.38,.024);
  const stock=panel(root,new T.MeshBasicMaterial({color:0xf0e7ee}),0,office.ticket.y,.523,office.ticket.w,office.ticket.h);
  stock.name='ticket-stock';
  // Projecting ledge, fine brass edge, lintel and inset gold enamel.
  plank(0,1.021,.791,2.256,.105,.9);
  b.box('#521021',0,1.097,.327,2.256,.05,.928);
  b.box('#e3a56d',0,1.077,.794,2.255,.014,.007,0,0,0,brass);
  b.box('#300414',0,.959,.681,2.193,.034,.588);
  plank(0,3.559,.587,2.211,.281,.657);
  plank(0,3.975,.555,2.14,.566,.558);
  plank(0,4.426,.663,2.353,.242,.995);
  for(const [y,w,h,d,col] of [[3.433,2.224,.029,.605,deep],[3.488,2.232,.045,.601,'#4c1222'],[3.522,2.215,.01,.616,'#67221a'],[3.674,1.933,.06,.584,'#360414'],[4.352,2.724,.069,.836,deep],[4.393,2.762,.046,.86,'#76222c']]){
    b.box(col,0,y,d-.054,w,h,.108)
  }
  b.box('#641129',0,3.963,.565,1.904,.694,.086);
  const goldEnamel=new T.MeshBasicMaterial({map:texture(1024,336,(c,w,h)=>{
    c.fillStyle=gradient(c,0,0,w,h,'#ef9a29','#f7bc49','#f8bc4d','#e9932b');c.fillRect(0,0,w,h);
    for(const [s,line,col] of [[4,8,'#9e3017'],[12,8,'#ffd382'],[23,7,'#762315'],[29,3,'#ffbb44']]){
      c.strokeStyle=col;c.lineWidth=line;c.strokeRect(s,s,w-2*s,h-2*s)
    }
    c.fillStyle=gradient(c,0,0,0,h,'#640e1377','#74141205','#ffda5100');c.fillRect(0,0,w,h)
  })});
  panel(root,goldEnamel,0,3.97,.617,1.824,.625).name='ticket-plaque';
  // Folded white bunting, jasmine and two arcs of marigolds.
  const bunting=texture(1024,128,(c,w,h)=>{
    for(let i=0;i<14;i++){
      const x=i*w/14,l=w/14,bottom=85+10*sin(i*2.72);
      c.fillStyle=gradient(c,x,0,x+l,0,'#bfa2aa','#fff5fa','#d9c1c7');
      c.beginPath();c.moveTo(x,0);c.lineTo(x+l,0);c.lineTo(x+l,bottom*.62);c.lineTo(x+l/2,bottom);c.lineTo(x,bottom*.62);c.closePath();c.fill()
    }
  });
  panel(root,new T.MeshBasicMaterial({map:bunting,side:T.DoubleSide,alphaTest:.5}),0,4.084,.731,2.569,.355);
  function flower(x,y,z,r,col,j){
    b.bud(col,x,y,z,r,r,r);
    for(let k=0;k<6;k++){
      const t=TAU*k/6+j*2.71;
      b.bud(k===1&&col==='#ed780a'?'#ff9711':col,x+r*cos(t)*.76,y+r*sin(t)*.73,z+r*(.5+.16*cos(k*3+j)),r*.56,r*.65,r*.47)
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<=46;j++){
      const u=j/46,clr=['#b52a0a','#ed780a','#ffc124','#e74309','#f37d14','#ffc620','#dc360f'];
      flower(side*1.277*u,4.25-.198*sin(u*PI)+.005*cos(j*4.38),.801+.006*sin(j*4),.039+.005*cos(j),clr[Math.floor(u*6.99)],j)
    }
    for(let j=0;j<38;j++){
      const u=j/37;
      flower(side*(1.296-.076*u),4.27-.645*u,.794,.018+.008*(1-u),j%5?'#fff5dd':'#fffef4',j)
    }
    for(let k=0;k<4;k++)flower(side*(1.217-.014*k),3.547-.132*k,.802,.049,k===3?'#ffad0e':k?'#dc3811':'#bc0a23',k)
  }
  b.finish()
}

// Dimensions in the arrival platform's local space. The card and the porcelain
// nameplate stay on the same two planes through the entire camera arc.
const mailbox={
  x:-8.927,z:-25.992,yaw:PI/2+.232,roll:.017,
  card:{y:1.675,z:.773,w:1.065,h:1.665},
  plaque:{y:2.814,z:.773,w:.803,h:.211}
};
const postalShot=t=>smooth(27.83,29.27,t)-smooth(34.59,35.85,t);
function buildMailbox(parent){
  const b=batch(parent,mailbox.x,0,mailbox.z),r=b.root;
  r.rotation.set(0,mailbox.yaw,mailbox.roll,'YXZ');
  r.name='letterbox';
  const enamel='#cd0024',rim='#790d22',shade='#41091c';
  b.box('#23101b',0,.108,.218,1.32,.211,1.02);
  b.box('#39131d',0,.151,.216,1.31,.027,1.02);
  b.box(enamel,0,1.564,.241,1.296,2.857,1.007);
  const face=new T.MeshBasicMaterial({map:texture(512,1024,(c,w,h)=>{
    c.fillStyle=gradient(c,0,0,w,0,'#780320','#ad0621','#c70022','#bf001e','#b60320','#940320');
    c.fillRect(0,0,w,h);
    c.fillStyle=gradient(c,0,0,0,h,'#49041aac','#b7000d00','#ce143500','#97011b0c');
    c.fillRect(0,0,w,h);
    c.fillStyle='#ec233440';c.fillRect(5,0,2,h)
  })});
  panel(r,face,0,1.564,.746,1.294,2.857);
  // Hood and its curved, overlapping rain lip.
  b.box(shade,0,2.975,.244,1.387,.038,1.062);
  b.box(rim,0,3.0,.234,1.42,.031,1.091);
  const arch=new T.Shape();
  arch.moveTo(-.724,0);arch.bezierCurveTo(-.71,.28,-.28,.438,0,.438);
  arch.bezierCurveTo(.28,.438,.71,.28,.724,0);arch.closePath();
  const shell=new T.ExtrudeGeometry(arch,{depth:1.11,bevelThickness:.012,bevelSize:.012,bevelSegments:3,curveSegments:24});
  const tones=[],points=shell.attributes.position;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
    const hue=color(z<1.09?'#d0112d':'#c70724').multiplyScalar(.81+.27*(.5-x*.5)+.36*y);
    tones.push(hue.r,hue.g,hue.b)
  }
  shell.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const hood=new T.Mesh(shell,diffuse);hood.position.set(0,3.014,-.32);r.add(hood);
  function trim(x,y,w,h,z,col){
    b.box(col,x,y,z,w,h,.012,0,0,0,lit)
  }
  const {card,plaque}=mailbox;
  trim(0,card.y+.008,1.119,1.701,.754,'#712115');
  trim(0,card.y+.01,1.099,1.688,.762,'#ef9234');
  trim(0,plaque.y,.842,.242,.756,'#741725');
  trim(0,plaque.y,.821,.222,.764,'#e6a891');
  for(const [spec,id] of [[plaque,'postal-plaque'],[card,'postcard-stock']]){
    const mat=new T.MeshBasicMaterial({map:texture(8,8,(c,w,h)=>{c.fillStyle='#f2e8f1';c.fillRect(0,0,w,h)})});
    panel(r,mat,0,spec.y,spec.z-.001,spec.w,spec.h).name=id
  }
  // Open mail slot with a dark recessed throat and a bevelled brass frame.
  trim(0,2.617,.899,.151,.754,'#802512');
  trim(0,2.617,.884,.136,.764,'#ffac4f');
  trim(0,2.617,.852,.11,.771,'#ae501d');
  trim(0,2.617,.809,.088,.778,'#4c1024');
  trim(0,2.614,.757,.071,.785,'#1b0b15');
  for(let side of [-1,1]){
    b.box('#fdb244',.423*side,2.617,.786,.018,.12,.015,0,0,0,brass);
    b.box('#f5a847',0,2.617+.06*side,.786,.889,.017,.022,0,0,0,brass);
    b.bud('#fff4bb',.426*side,2.617,.802,.006,.006,.005,lit)
  }
  function flower(x,y,z,r,col,phase){
    b.bud(col,x,y,z,r,r,r);
    for(let j=0;j<7;j++){
      const a=j*TAU/7+phase;
      b.bud(col,x+r*cos(a)*.78,y+r*sin(a)*.76,z+r*(.65+.15*cos(j*3+phase)),r*.61,r*.67,r*.48)
    }
  }
  const garlandColors=['#c62909','#ef6709','#ffb412','#ec590b','#ff9d08','#db3808','#fb6b01','#ffac16','#ec5c0b'];
  for(let j=0;j<=66;j++){
    const u=j/66;
    flower(-.717+1.434*u,3.054+.352*sin(PI*u)+.004*cos(j*5),.835,.022+.004*sin(j*7),garlandColors[Math.floor(8.99*u)],j)
  }
  for(const side of [-1,1]){
    const x=side*.713;
    b.beam('#c79d89',[x,3.04,.816],[x,2.108,.816],.0027);
    for(let j=0;j<18;j++){
      const y=3.017-j*.029;
      for(let k=-1;k<=1;k++)b.orb('#ffecdc',x+.018*k+.007*sin(j),y+.013*(k?1:0),.818+.008*sin(k+j),.01,.012,.01)
    }
    for(let j=0;j<4;j++){
      flower(x+.008*sin(j*5+side),2.476-j*.13,.82,.025+.004*j/4,['#c31a18','#d52613','#fb5708','#ffae07'][j],j)
    }
  }
  b.finish()
}

function station(world,a,start,arrive=false){
  const tx=track(start), platform=.79;
  const building=batch(world,tx,platform,-start),{root,box,cyl,beam}=building;
  const pot=bouquet(a),lamp=lantern(a),swing=[];
  pot.scale.setScalar(.916);
  const at=(model,x,y,z)=>{let o=model.clone();o.position.set(x,y,z);root.add(o);return o};
  // Tiled platform and the plastered station gable
  box('#c39490',-8.08,-.49,-6.5,12.28,.957,41);
  panel(root,a.tiles,-8.08,.001,-6.5,12.25,41,0,-PI/2);
  box('#bc0c23',-2.332,.004,-6.5,.568,.019,41);
  box('#fffbed',-2.051,.004,-6.5,.19,.023,41);
  for(let j=-14;j<27;j++)box(j%2?'#fff8ea':red,-1.929,-.393,-j-.5,.04,.758,.997);
  if(!arrive){
    box('#c39490',-8.08,-.49,-30.59,12.28,.957,7.2);
    panel(root,a.tiles,-8.08,.001,-30.59,12.25,7.2,0,-PI/2);
    box('#bc0c23',-2.332,.004,-30.59,.568,.019,7.2);
    box('#fffbed',-2.051,.004,-30.59,.19,.023,7.2);
    for(let j=27;j<34;j++)box(j%2?'#fff8ea':red,-1.929,-.393,-j-.5,.04,.758,.997)
  }
  // Continue the platform under the wider opening angle on phones.
  const apron=new T.Group();root.add(apron);
  if(!arrive){
    panel(apron,a.tiles,-8.08,.001,17.52,12.25,7.05,0,-PI/2);
    const extension=batch(apron);
    extension.box('#c39490',-8.08,-.49,17.52,12.28,.957,7.05);
    extension.box('#bc0c23',-2.332,.004,17.52,.568,.019,7.05);
    extension.box('#fffbed',-2.051,.004,17.52,.19,.023,7.05);
    extension.finish()
  }
  const wall=arrive?-11.278:-9.966,eave=-7.188;
  const front=5.21,back=arrive?-26.595:-24.78,span=front-back,midWall=(front+back)/2;
  box('#fffbfa',wall-2.46,2.264,midWall,4.92,4.53,span);
  box(red,wall-2.429,.558,midWall,5.054,1.116,span+.055);
  box('#ffeff0',wall-2.416,1.148,midWall,5.099,.093,span+.125);
  box('#ffefd8',wall-2.4,.129,midWall,5.12,.257,span+.071);
  for(let g=0;g<18;g++)box('#fff4dd',wall-2.48,4.49+g*.085,midWall,4.87-g*.23,.115,span+.02);
  box(wood,eave,3.66,midWall,.264,.27,span+.2);
  for(let side of [-1,1]){
    const center=wall-2.341+side*2.895;
    box('#b3231b',center,4.752,midWall,6.316,.176,span+.6,0,0,-side*.341);
    const rGroup=new T.Group();rGroup.position.set(center,4.844,midWall);rGroup.rotation.z=-side*.341;root.add(rGroup);
    panel(rGroup,a.roof,0,0,0,6.316,span+.6,0,-PI/2);
    box('#77251e',center,4.626,front+.256,6.287,.181,.29,0,0,-side*.341);
    box('#75201c',center,4.626,back-.22,6.287,.181,.262,0,0,-side*.341);
    for(let j=0;j<Math.floor((span+.62)/.222);j++){
      let z=front+.286-j*.222;
      beam(j%3?'#cd321e':'#af2016',[wall-2.34,5.902,z],[wall-2.34+side*5.96,3.764,z],.115,diffuse,12);
      if(j%2===0&&side===1)building.orb('#ffeca1',-6.621,3.701,z,.048,.048,.048,lit)
    }
  }
  box('#5c1e22',wall-2.47,2.33,front+.089,1.72,1.752,.163);
  for(let j=0;j<15;j++)box('#9c1628',wall-2.47,1.53+j*.114,front+.199,1.615,.096,.081);
  box('#fffce6',wall-2.47,1.42,front+.148,2.024,.13,.359);
  garland(building,[wall-4.96,4.15,front+.155],[eave,4.15,front+.155],.73,.077,true);
  // Entry arch on the station forecourt.
  const gate=batch(root,-1.478,0,10.124);gate.root.scale.set(.901,1.036,1);
  for(const x of [-7.57,.11]){
    gate.cyl('#8dad26',x,1.471,0,.226,4.48,0,0,diffuse,.7);
    for(let j=0;j<10;j++)gate.cyl(j%2?'#b7b745':'#64891f',x,j*.38,0,.196,.045);
    banana(gate,x,3.467,0,1.189,x>0?.32:1.358);
  }
  gate.box(wood,-3.73,4.51,0,7.74,.112,.135);
  for(let i=0;i<5;i++){
    let x=-7.57+i*1.536;
    garland(gate,[x,4.51,.08],[x+1.536,4.51,.08],.76,.086,true);
    garland(gate,[x,4.56,.013],[x+1.536,4.56,.013],.49,.057);
    garland(gate,[x+.768,3.79,.08],[x+.768,3.26,.08],0,.052,true)
  }
  gate.finish();gate.root.visible=!arrive;
  if(!arrive){
    const border=panel(root,a.tiles,-8.08,.001,15.87,12.25,3.748,0,-PI/2);
    box('#b99883',-8.08,-.499,15.87,12.22,.986,3.748);
    box('#bd061d',-2.333,.004,15.87,.568,.021,3.747);
    box('#fff3e5',-2.051,.004,15.87,.19,.024,3.747);
    at(pot,-9.732,.012,10.947);at(pot,-8.928,.013,8.43);
  }
  // A bellhop cart with two hard cases, brass trim, wheels and leather straps.
  const cart=batch(root,arrive?-4.26:-5.65,.008,arrive?-5.892:9.688);
  cart.root.rotation.y=arrive?.17:-.09;
  cart.box('#4c3429',0,.231,0,1.171,.092,.836);
  cart.box('#d9a13a',0,.296,0,1.187,.047,.856,0,0,0,brass);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      cart.cyl(black,side*.496,.132,end*.318,.131,.071,0,PI/2);
      cart.cyl(gold,side*.535,.132,end*.318,.056,.01,0,PI/2,brass);
      cart.cyl(gold,side*.568,.413,end*.392,.026,.298,0,0,brass)
    }
    cart.cyl('#3e392c',side*.559,.858,-.396,.029,1.25);
    cart.cyl(gold,side*.559,1.433,-.396,.044,.103,0,0,brass);
  }
  cart.box('#29231d',0,1.461,-.396,1.192,.054,.071);
  for(const [level,w,d,h,c,ang] of [[.302,1.022,.711,.553,'#b90f26',.01],[.855,.799,.533,.359,'#cb9e71',-.145]]){
    const bag=batch(cart.root,0,level,0);bag.root.rotation.y=ang;
    bag.box(c,0,h*.5,0,w,h,d);
    bag.box('#751e24',0,h*.792,0,w+.009,.013,d+.01);
    for(const side of [-1,1]){
      const x=side*w*.335;
      bag.box('#682622',x,h*.5,0,.055,h+.015,d+.026);
      bag.box(gold,x,h*.706,d*.5+.021,.065,.081,.017,0,0,0,brass);
      for(const end of [-1,1])for(const y of [.038,h-.035])bag.box('#bd7943',side*(w*.5-.033),y,end*(d*.5-.027),.079,.079,.081);
      bag.cyl(wood,side*.105,h+.029,0,.019,.063)
    }
    bag.box(wood,0,h+.064,0,.25,.045,.054);bag.finish()
  }
  shadow(cart.root,a,0,.025,0,2.69,1.584);cart.finish();
  for(let i=-1;i<(arrive?7:6);i++){
    const z=-i*4.95;
    if(arrive&&i>=5)continue;
    for(let [h,r,c] of [[.177,.242,wood],[.4,.215,'#7d3825'],[3.46,.176,wood],[3.625,.217,wood],[3.754,.24,wood]]){
      box(c,eave,h,z,r*2,.169,r*2);box(gold,eave,h+.086,z,r*2+.027,.032,r*2+.027)
    }
    cyl(wood,eave,1.923,z,.16,3.68,0,0,diffuse,.808,24);
    for(let dir of [-1,1])beam(wood,[eave,2.996,z],[eave,3.836,z+dir*.86],.095);
    for(let j=0;j<13;j++)building.orb('#ffdb7d',eave+.151,3.471-j*.234,z+.083*sin(j*1.5),.038,.038,.038,lit);
    shadow(root,a,eave,.016,z,2.28,1.24);
    if(i<(arrive?6:5)){
      const mid=arrive&&i===4?-23.925:z-2.475;
      const door=arrive?i===1:i%3===1, y=door?1.55:arrive&&i===4?2.891:2.156, h=door?3.1:arrive&&i===4?1.827:1.667;
      box(wood,wall+.059,y,mid,.13,h,1.958);
      if(arrive&&i===2){
        panel(root,a.venue,wall+.372,3.342,mid,2.109,.419,PI/2);
        box(wood,wall+.06,3.79,mid,1.084,.171,.103)
      }
      box(arrive&&i===4?'#76192b':'#952033',wall+.144,y,mid,.09,h-.217,1.707);
      for(let j=1;j<15;j++)box('#651c23',wall+.202,y-h*.433+j*h*.057,mid,.031,.034,1.633);
      if(!(arrive&&i===4))box(cream,wall+.158,y+h*.5,mid,.4,.113,2.189);
      box(wood,wall+.214,y,mid,.078,h,.068);
      if(!door)box(cream,wall+.16,arrive&&i===4?1.964:1.334,mid,.41,.102,2.092);
      for(let j=0;j<2;j++){
        const z1=z-j*2.475;
        garland(building,[eave+.268,3.88,z1],[eave+.268,3.88,z1-2.475],.79,.087,true);
        garland(building,[eave+.28,3.88,z1],[eave+.28,2.634,z1],0,.062,true)
      }
      if(!arrive||i<4)swing.push(at(lamp,eave+.29,3.75,mid));
      if(arrive&&i<4||!arrive&&i<=2)at(pot,eave+.63,.018,z-.277);
      if(i%2===0&&(!arrive||i===0)){
        box(wood,wall+.994,.573,mid,1.058,.118,3.17);box(wood,wall+.565,1.017,mid,.122,.791,3.17);
        for(let side of [-1,1])box(black,wall+.952,.293,mid+side*1.302,.706,.573,.111)
      }
    }
  }
  // The name board is viewed from the platform
  const spec=boardSpec(arrive),{sx,sz}=spec;
  const sign=batch(root,sx,spec.rise,sz);
  sign.root.name=arrive?'station-board-evening':'station-board-day';
  sign.root.rotation.y=spec.turn;sign.root.scale.set(...spec.scale);
  for(let side of [-1,1]){
    sign.cyl('#681b1c',1.456*side,1.368,0,.052,3.653);
    sign.orb('#ae4720',1.456*side,3.226,0,.115);
    sign.cyl(gold,1.456*side,.206,0,.107,.402);
    for(let h of [1.626,2.932])sign.cyl(gold,1.456*side,h,0,.084,.106)
  }
  sign.box('#63211a',0,2.232,0,2.936,1.583,.115);
  const face=panel(sign.root,a.enamel,0,spec.height,spec.front,spec.width,spec.size);
  face.name='station-enamel';
  // Milled brass mouldings, recessed vermilion keyline and domed fasteners.
  for(const side of [-1,1]){
    sign.box('#f2a233',0,spec.height+side*.757,.074,2.848,.022,.035,0,0,0,brass);
    sign.box('#9e2612',0,spec.height+side*.702,.076,2.726,.013,.013);
    sign.box('#f2a233',side*1.414,spec.height,.074,.024,1.525,.035,0,0,0,brass);
    sign.box('#9e2612',side*1.359,spec.height,.076,.014,1.41,.013);
    for(const end of [-1,1]){
      sign.orb('#83360f',side*1.283,spec.height+end*.622,.076,.031,.031,.018);
      sign.orb('#ffdc78',side*1.283,spec.height+end*.622,.088,.024,.024,.021,brass)
    }
  }
  sign.finish();
  if(!arrive){
    at(pot,-6.88,.012,sz-1.03);at(pot,-6.534,.012,sz-3.45);
    for(let i=0;i<2;i++)at(pot,-6.422-i*.471,.012,-1.196+i*.243);
  }
  at(pot,-6.438,.012,-8.922);
  for(const off of [1.87,6.85,12.25,17.38]){
    const bracket=batch(root,eave,0,-off);
    bracket.box(wood,-1.55,3.233,0,3.2,.127,.113);
    if(!arrive&&off>15){
      bracket.box(wood,-.68,2.903,-.01,1.355,.07,.102);
      panel(bracket.root,a.wedding,-.68,2.72,.02,1.325,.419)
    }
    bracket.finish()
  }
  for(let z of [-1.54,-7.45,-12.3]){
    let x=arrive?-6.27:-5.36;
    cyl('#cc8e27',x,.746,z,.044,1.431,0,0,brass);
    for(const [y,r] of [[.04,.201],[.117,.137],[.449,.081],[1.13,.102],[1.23,.178],[1.31,.122]])cyl(lightGold,x,y,z,r,.091,0,0,brass,.59);
    building.orb('#fff4ad',x,1.498,z,.041,.103,.04,lit);glow(root,a,x,1.527,z,.142)
  }
  panel(root,a.venue,wall+.37,3.375,-6.83,2.211,.43,PI/2);
  shadow(root,a,sx,.014,sz,4.34,1.027);
  // Soft shadows under the canopy, platform lamps and benches.
  const eaves=new T.MeshBasicMaterial({map:texture(128,32,c=>{
    c.fillStyle=gradient(c,0,0,128,0,'#351c2990','#4a132561','#65201d29','#44112300');
    c.fillRect(0,0,128,32)
  }),transparent:true,depthWrite:false});
  panel(root,eaves,(wall+eave+.928)/2,.023,midWall,eave-wall+.928,span,0,-PI/2);
  for(let j=0;j<(arrive?6:5);j++){
    const occlusion=shadow(root,a,eave+.24,.024,-4.95*j-.17,3.54,.38);
    occlusion.rotation.y=-.368
  }
  // Narrow pool of reflected red beneath the roof and a contact shadow at the base.
  const underRoof=new T.MeshBasicMaterial({map:texture(16,256,c=>{
    c.fillStyle=gradient(c,0,0,0,256,'#2e0919c0','#5210253f','#8e372214','#8f371600','#6b131700','#7c2d160d','#2e0b1a51');
    c.fillRect(0,0,16,256)
  }),transparent:true,depthWrite:false});
  panel(root,underRoof,wall+.012,2.746,midWall,span,2.96,PI/2);
  panel(root,underRoof,wall+.116,.56,midWall,span,1.1,PI/2);
  const cx=-5.382,cz=arrive?-35.4:-22.66;
  // The clock is directly beside the departure track.
  if(!arrive){
  cyl(black,cx,1.83,cz,.057,3.66);cyl(black,cx,.399,cz,.182,.792,0,0,brass,.7);
  for(const y of [.12,.6,.8,2.687,2.968])cyl(gold,cx,y,cz,.144,.072,0,0,brass);
  for(let j=0;j<46;j++)building.bud(j%3?'#f2ad13':'#eb4012',cx+.12*sin(j*.3),.71+j*.053,cz+.121*cos(j*.3),.064);
  cyl(wood,cx,3.59,cz,.917,.249,PI/2,0,brass,1,48);building.ring(gold,cx,3.59,cz+.14,.861,.073);
  panel(root,a.clock,cx,3.59,cz+.176,1.657,1.657);
  for(let j=0;j<42;j++)building.bud(j%5?'#ffaf1b':red,cx+.941*sin(-2.21+j*.108),3.59+.941*cos(-2.21+j*.108),cz+.142,.092);
  shadow(root,a,cx,.014,cz,1.3,.72);
  at(pot,cx-.732,.012,cz-.04);
  }
  if(arrive){
    // Arrival platform extends back to the ticket office.
    box('#a27359',-8.08,-.484,-37.5,12.28,.957,21);panel(root,a.tiles,-8.08,.001,-37.5,12.25,21,0,-PI/2);
    box('#a9262a',-2.47,.007,-37.5,.748,.017,21);box(cream,-2.06,.008,-37.5,.217,.021,21);
    for(let z of [-42.89,-39.4])at(pot,-10.57,.01,z);
    // The ticket office is set behind the end wall of the platform hall.
    // Angled return wall, shutter recess, sill, and strings of flowers.
    const wing=batch(root,-11.243,0,-26.603);
    wing.root.rotation.y=-.302;
    wing.box('#fff4ed',-4.37,2.71,.654,8.81,4.89,1.3);
    wing.box('#940e2a',-4.37,.943,.634,8.821,1.343,1.32);

    wing.box('#561523',-4.37,4.911,.633,9.38,.363,1.948);
    wing.box('#ad0f22',-4.37,5.123,.633,9.47,.155,2.03);
    wing.box('#390b18',-3.47,3.421,-.069,1.922,2.271,.156);
    wing.box('#752130',-3.47,3.421,-.114,1.858,2.105,.089);
    for(let j=0;j<17;j++)wing.box('#6b1322',-3.47,2.454+.119*j,-.174,1.874,.107,.058);
    wing.box('#fff1e8',-3.47,2.221,-.08,1.98,.081,.301);
    for(let j=0;j<2;j++){
      const x=-.592-3.92*j;
      garland(wing,[x,4.741,-.139],[x-3.92,4.741,-.139],.814,.065,true);
      garland(wing,[x,3.77,-.168],[x,3.421,-.168],0,.055,true)
    }
    wing.box('#6e1826',-4.37,-.271,.633,8.83,1.112,1.317);
    wing.box('#671428',-4.37,.368,.621,8.826,.111,1.325);
    wing.box('#ffffff',-4.37,1.822,.601,8.83,.065,1.355);
    wing.box('#940e2a',-4.37,1.66,.618,8.827,.277,1.326);
    wing.finish();
    const sandstone=a.tiles.clone();
    // Sunset tint on the return platform, kept separate from the day station.
    sandstone.map=texture(768,768,(c,w,h)=>{
      c.scale(1.5,1.5);
      for(let y=0;y<8;y++)for(let x=-1;x<4;x++){
        const u=x*128+64*(y%2),v=y*64;
        c.fillStyle=['#c49b89','#c89e89','#b68a7a','#d7aa92','#c29686'][(x+11+y*7)%5];
        c.fillRect(u,v,128,64);
        c.lineWidth=1.6;c.strokeStyle='#6d4542';c.strokeRect(u,v,128,64);
        c.lineWidth=1;c.strokeStyle='#f5dbb080';c.strokeRect(u+1,v+1,126,62);
      }
      speckle(c,w,h,12,-1)
    });
    sandstone.map.wrapS=sandstone.map.wrapT=T.RepeatWrapping;
    sandstone.map.repeat.set(1.71,1.98);
    const landing=batch(root,-8.798,0,-26.58);
    landing.root.rotation.y=-.302;
    landing.box('#96664d',-6.073,.143,2.536,12.271,.354,5.236);
    panel(landing.root,sandstone,-6.073,.321,2.535,12.278,5.235,0,-PI/2);
    landing.box('#bb8c74',-6.073,.258,-.117,12.283,.139,.137);
    landing.box('#b38370',-6.363,.049,-.275,11.7,.108,.271);
    landing.finish();
    box('#ae7b66',-18.236,-.487,-26.26,8.279,.958,11.65);
    panel(root,sandstone,-18.233,.006,-26.26,8.284,11.65,0,-PI/2);
    box('#c49880',-13.761,.156,-20.805,10.326,.319,11.61);
    panel(root,sandstone,-13.761,.344,-20.805,10.327,11.61,0,-PI/2);
    box('#e2b395',-13.754,.281,-26.61,10.36,.139,.117);
    box('#81152c',wall+.084,1.036,-23.247,.183,1.824,6.693);
    box('#ffeeed',wall+.109,1.96,-23.25,.196,.084,6.709);
    box(wood,-8.946,1.933,-25.485,.386,3.71,.386);
    for(let j=0;j<17;j++)building.bud('#ffefc3',-8.738,3.61-j*.192,-25.475+.147*sin(j*2.34),.027,.028,.027,lit);
    box('#421322',-8.946,.442,-25.485,.473,.337,.463);
    for(let z of [-20.454,-15.836]){
      box(wood,-10.798,.794,z,.922,.127,2.321);
      for(let h of [.975,1.22,1.435])box(wood,-11.051,h,z,.113,.172,2.321);
      for(let u of [-1,1])box(black,-10.771,.621,z+u*.957,.515,.523,.135);
    }
    for(let j=0;j<12;j++)building.bud(j<7?'#fff5ef':j<11?'#ff5b10':'#ff9d08',wall+1.57,4.366-.066*j,-22.673,.061,.069,.055);
    shadow(root,a,-10.881,.355,-23.405,1.821,8.612);
    shadow(root,a,-9.051,.014,-25.84,2.851,2.64);
    buildOffice(root);at(pot,-7.74,.012,-37.32);at(pot,-8.482,.012,-30.71);
    box('#83122a',wall+.08,.957,-23.434,.175,1.185,6.191);
    box('#591122',wall+.104,.386,-23.43,.176,.11,6.23);
    box('#eee0df',wall+.039,4.604,-23.416,.182,1.659,6.173);
    box('#f5e7e6',wall+.176,4.984,-23.416,.12,2.248,6.164);
    box('#571722',wall+.316,4.465,-20.873,.232,.177,1.391);
    buildMailbox(root);
    for(let z of [-26,-34])shadow(root,a,-9,.017,z,5,4);
  }
  building.finish();
  return (pose,t)=>{
    root.visible=arrive?pose.s < -89:pose.s > -77;
    apron.visible=pose.t<4&&pose.fov>51;
    gate.root.visible=!arrive;
    if(root.visible){
      swing.forEach((o,i)=>{
        o.rotation.x=.16*sin(t*1.62+i*1.3);o.rotation.z=.11*sin(t*1.38+i);
        const halo=o.children[o.children.length-1];
        if(halo&&halo.isSprite)halo.scale.setScalar(.69*(1+.1*sin(t*3.6+i*1.7)))
      })
    }
  }
}

function countryside(world,a,instanceTrees){
  const palmTrees=[],chunks=[];
  const horizonGrove=new T.Group();world.add(horizonGrove);
  for(let i=-3;i<=3;i++)panel(horizonGrove,a.trees[i%2?8:9],i*12.46,2.81,122+.79*sin(i),24,6.81+sin(i*4));
  const reflection=new T.Group();world.add(reflection);
  // Real mirrored geometry viewed through a translucent rippled surface.
  const mirrored=a.trees.map(m=>new T.MeshBasicMaterial({
    map:m.map,side:T.DoubleSide,alphaTest:.16,color:0xceaba2
  }));
  const lakeFilm=new T.MeshBasicMaterial({map:a.water.map,transparent:true,opacity:.207,depthWrite:false});
  const sunset=texture(512,256,c=>{
    c.fillStyle=gradient(c,0,0,512,0,'#ae8174','#ffc298','#ffd8be','#bd9895','#98838d');c.fillRect(0,0,512,256);
    for(let j=0;j<267;j++)dot(c,196+sin(j*14.12)*(6+j*.06),j,4+3*cos(j*12.23),'#fff0c693',.74)
  });
  panel(reflection,new T.MeshBasicMaterial({map:sunset,side:T.DoubleSide}),0,-17.8,16.77,118,36);
  panel(reflection,new T.MeshBasicMaterial({map:sunset,side:T.DoubleSide}),0,-16,48,150,128,0,-PI/2);
  const bank=texture(2048,64,c=>{
    c.fillStyle=gradient(c,0,0,0,64,'#55621b','#755021','#9d6639','#63371a','#533224');c.fillRect(0,0,2048,64);
    for(let i=0;i<7200;i++)dot(c,i*41%2048,(i*7.52)%65,1+cos(i)*.66,i%3?'#46261959':'#ccb65781',.75)
  });
  const farBank=new T.MeshBasicMaterial({map:bank,side:T.DoubleSide});
  panel(reflection,farBank,2,-.475,66.04,73,.721);
  for(let i=0;i<9;i++){
    const x=i*6.7-25.2;
    panel(reflection,mirrored[4+i%4],x,-4.16,40.87,11.6,6.5,0,PI);
    if(Math.abs(x-track(-40))>4.5)panel(reflection,a.trees[8+i%2],x,1.465,40.87,13.861,4.742);
  }
  for(let i=0;i<74;i++){
    const a0=(i*19.13)%1,r=.18+(.5+.5*sin(i*3.23))*.521;
    const x=-28+56*a0;
    if(abs(x+3)<2.45)continue;
    const b=panel(reflection,mirrored[i%4+4],x,-.106,66.09+sin(i*2.49)*.17,1.34+r,r*.83);
    b.rotation.z=.15*cos(i*.62)
  }
  for(let s=-216;s<=132;s+=12){
    const b=batch(world,track(s),0,-s),{root,box,beam}=b;
    const water=s===-96||s===-84||s===-72;
    panel(root,water?lakeFilm:(s<=-132&&s>=-156?a.loam:a.meadow),0,water?-.423:-.119,0,90,12.01,0,-PI/2);
    if(!water&&(s>-28||s<-122)){
      for(const dir of [-1,1]){
        const dry=s<=-132&&s>=-156;
        panel(root,dry?a.meadow:a.loam,dir*(dry?32.6:33.5),-.113,0,dry?28:33,12.016,0,-PI/2);

      }
    }
    for(let j=-6;j<6;j++){
      const pos=t=>track(s+t)-track(s),x=pos(j+.5),theta=tangent(s+j+.5),len=1.014/cos(theta);
      if(!water)panel(root,a.bed,x,-.058,-j-.5,3.61,len+.1,-theta,-PI/2);
      else{
        box(iron,x,-.138,-j-.5,3.62,.239,len+.051,0,-theta);
        if(j%4===0)box('#7e5540',x,-.671,-j-.5,3.41,1.298,.523,0,-theta)
      }
      for(let u of [.25,.75]){
        const t=j+u;
        box(j%2?'#624339':'#774d3c',pos(t),.013,-t,2.832,.134,.203,0,-tangent(s+t));
        for(let k of [-1,1])box('#29272a',pos(t)+k*.966/cos(theta),.112,-t,.259,.053,.137,0,-theta)
      }
      for(let k of [-1,1]){
        const xx=x+.913*k/cos(theta);
        box('#4b3433',xx,.121,-j-.5,.135,.147,len+.05,0,-theta);
        box('#daa791',xx,.195,-j-.5,.135,.03,len+.05,0,-theta,0,brass);
        if(water){
          const x1=x+k*1.745/cos(theta);
          box('#694e42',x1,.071,-j-.5,.119,.232,.114,0,-theta);
          box('#ab7652',x1,.143,-j-.5,.236,.43,len+.107,0,-theta);box('#e7be99',x1,.357,-j-.5,.239,.051,len+.107,0,-theta)
        }
      }
    }
    // Place the tree lines in world space. The narrow strips on the horizon
    // are well behind the 3D canopy and individual palms.
    const plant=(x,z,h,k,w=1,deep=0)=>{
      const width=h*w*(k<4?.706:k<8?1.518:3.14);
      const tree=panel(root,a.trees[k],x,h*.5-.13-deep,z,width,h);
      if(k>=8)tree.position.y-=.31;
      palmTrees.push({tree,root});
      if(s>=-60&&s<=-24&&Math.abs(x)<36){
        const ref=panel(reflection,mirrored[k],x+track(s),-.846-tree.position.y,z-s,width,h,0,PI);
        ref.position.x+=.061*sin(x*1.5)
      }
      if(k<8&&abs(x)<26)shadow(root,a,x,-.088,z,k<4?h*.6:width*.87,k<4?h*.31:width*.49)
    }
    const random=i=>(sin(s*122.32+i*78.233)*1745.33%1+1)%1;
    for(const dir of [-1,1]){
      if(!water&&!(dir<0&&s<-60&&s>-124))plant(dir*(38.7+random(29)*4.3),-1+2*dir,7.713+random(91)*2.12,s%24?8:9,1.14,.285);
      if(dir<0&&s===-60)plant(-36,5.84,10.226,9,1.114);
      if(dir<0&&s===-48)plant(-31,.18,10.63,8,1.16);
      if(s< -132||s>=-24&&s<36){
        if(dir>0){
          for(let i=0;i<3;i++){
            let x=6.93+9.72*random(i+65);
            if(s===0||s===-180)x=[8.64,6.61,14.1][i];
            if(s===0||s===-180){
              plant([7.82,5.927,13.474][i],[-10.44,-6.05,-12.763][i],[7.789,6.48,7.356][i],s===0?i:3,s===0?.921:1.168)
            }else plant(x,i*3.145-4.56,6.86+random(i*13)*2.13,(i+1)%4,.91+.14*random(i+31))
          }
        }else if(s< -156||s<0&&s>=-24){
          plant(-26.61,0,9.47,4+Math.abs(s/12)%4);
          plant(-28.21,-5,9.68,1)
        }
      }
      if(!water)for(let j=0;j<62;j++){
        const x=dir*(2.473+random(j*9)*9.7),z=random(j-64)*12-6;
        if(dir<0&&(s>=-12&&s<=24||s< -128))continue;
        b.bud(j%3?'#728a27':'#bb942e',x,-.115,z,.07,.034+random(j+65)*.146,.048)
      }
    }
    if(s===-60){
      plant(-8.82,-.92,4.59,6,.84);
      for(let k=0;k<8;k++){
        const x=-18.47-k*.64;
        plant(x,.824+(k-4)*4.67,3.446+.776*sin(k),k%2?8:9,.894,.367);
      }
    }
    if(s>=60){
      for(let k=-2;k<=2;k++){
        if(k===0&&s===60)continue;
        plant(k*14.9,-2,6.68+random(k)*1.28,k%2?8:9,1.24,.415)
      }
    }
    if(s===36||s===48||s===0||s===12||s===-180){
      const lake=panel(root,a.water,s===36||s===48?14.4:16.36,-.096,0,s===36||s===48?20.8:17.76,12.04,0,-PI/2);
      for(let i=0;i<19;i++)b.bud(i%2?'#7c912b':'#618126',(s===36||s===48?4.16:7.62)+.33*sin(i),-.079,i*.64-5.9,.86,.23,.63)
    }
    if(s===24){
      plant(-5.97,-14.18,6.58,0,.87);plant(-10.54,-13.71,6.91,1,.94);plant(-14.98,-17.67,5.69,4,1.1);
      plant(-12.7,-17.67,5.87,3);plant(-18,-14.26,6.62,2)
    }
    if(s===48){plant(16.39,2.3,6.81,2);plant(-17.12,-6.2,5.98,1)}
    if(s===-36||s===-48||s===-60){
      for(let i=0;i<3;i++)plant(9.87+random(i)*13.6,i*3.16-1,6.15+random(i+1)*1.4,i%3+1)
    }
    if(s===-48){
      // Coconut grove outside the dining salon, at staggered depths.
      plant(-11.72,-.724,7.04,1,.905);
      plant(-14.62,-.28,7.11,2);plant(-17.08,-.67,6.42,3,.84);
      plant(-19.65,.93,6.31,0,.89);plant(-27.63,5.03,6.69,1);
      plant(-29.66,-7.46,7.36,2);plant(-28.04,-8.943,9.2,5);
      plant(-31.64,14.87,5.61,6)
    }
    if(s===-60){
      plant(-29.93,.09,4.182,9,1.72);plant(-16.94,-1.44,4.45,1);
      plant(-20.14,1.11,5.89,2);plant(-23.69,2.23,5.37,3);
      for(let i=0;i<5;i++)plant(4.7+i*3.573,-.96+3.41*random(i),4.97+random(i+7)*1.41,(i+1)%4,.86);
      plant(19.93,-5.48,6.18,4)
    }
    if(s===-108||s===-120||s===-132){
      for(let i=0;i<4;i++)plant(10.4+random(i)*12.03,2.34*i-5,6.27+random(i*2)*2.115,i%4);
      plant(-19.27,2.45,6.88,4+(s%24?1:2),1.08);plant(-15.5,1.6,6.32,2)
    }
    if(s===-144){
      for(let i=0;i<6;i++)plant(-25.639+random(i)*3.3,i*5.98-13.72,10.22+random(21+i)*1.97,i%4,.93)
      for(let i=0;i<4;i++)plant(-21.536-random(i)*1.68,i*11.315-12.52,13.2+random(72+i)*1.68,4+i,1.16)
    }
    if(s===-144){
      plant(-25.58,2.528,10.295,4,.983);
      plant(-20.6,-4.8,5.05,2,1.07);
      plant(-20.8,-8.2,5.24,0,.87);
      plant(-17.61,-10.812,7.37,5,1.18);plant(-18.62,-6.79,6.45,2,.95);plant(-22.8,-4.88,11.24,6,1.05);
      plant(-18.9,7.7,6.006,6,.91);
      plant(-30.77,1.56,11.46,6,1.22);
      // Layered branches and flared roots at the ticket office.
      for(const [i,pos] of [-12.52,-1.205,10.11,21.425].entries()){
        const X=-21.536-random(i)*1.68;
        const bark='#553020';
        b.cyl(bark,X,2.08,pos,.529,4.55,0,0,diffuse,.72,9);
        for(let j=0;j<6;j++){
          const az=TAU*j/6+.12*i,dx=cos(az),dz=sin(az);
          b.beam(bark,[X,1.08,pos],[X+dx*.91,-.122,pos+dz*.91],.17);
          for(let k=-1;k<2;k++){
            const rise=3.122+.27*k;
            const split=[X+dx*1.84,rise+1.59,pos+dz*1.84];
            b.beam(bark,[X,rise-.61,pos],split,.137);
            if(i!==1)b.beam(bark,split,[X+dx*2.73-k*.314,rise+3.02,pos+dz*2.71+k*.324],.067)
          }
        }
      }
    }
    if([36,-84].includes(s)){
      const x=s===36?4.17:3.141;
      b.cyl('#ede8db',x,2.82,0,.052,5.686);b.cyl(black,x,.761,0,.096,1.539);
      b.cyl(black,x,5.453,.126,.179,.222,PI/2);box('#ae102c',x+.489,4.946,0,1.417,.146,.132,0,0,-.801);
      for(const side of [-1,1])b.cyl('#463744',x+side*.144,3.04,0,.013,4.15);
      b.cyl('#31293a',x,5.718,0,.053,.39,0,0,diffuse,.08);
      box('#332328',x,4.811,0,.514,.043,.128);
      box(cream,x+.957,4.658,.102,.259,.234,.021,0,0,-.676);
      b.orb('#03ad76',x,5.453,.282,.091,.091,.078,lit);
      for(let i=0;i<8;i++)box(black,x,1.529+i*.466,.023,.277,.024,.079)
    }
    chunks.push({s,root:b.finish()})
  }
  // Group foliage by texture for the live renderer. The film exporter
  // uses individual transforms from the same landscape.
  const groves=[];
  if(instanceTrees){
    for(const material of a.trees){
      const items=palmTrees.filter(o=>o.tree.material===material);
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(planeG,material,items.length);
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      for(const {tree,root} of items){
        root.remove(tree);
        tree.position.add(root.position)
      }
      world.add(mesh);groves.push({mesh,items})
    }
  }
  return (pose,tm=0)=>{
    a.water.map.offset.x=(tm*.02)%1;
    a.water.map.offset.y=.025*sin(tm*.95);
    horizonGrove.visible=pose.t>34;
    reflection.visible=pose.t>=15.47&&pose.t<=21.62;
    for(const {s,root} of chunks)root.visible=abs(s-pose.s)<95&&(s>pose.s-22||abs(pose.yaw)>.44);
    if(!instanceTrees){
      for(const {tree,root} of palmTrees)if(root.visible){
        tree.rotation.y=-pose.yaw;
        tree.rotation.z=.024*sin(tm*1.25+tree.position.x*.32+tree.position.z*.21)
      }
      return
    }
    const c=cos(pose.yaw),s=sin(pose.yaw);
    for(const {mesh,items} of groves){
      let count=0;
      for(const {tree,root} of items){
        if(!root.visible)continue;
        const {x,y,z}=tree.position,{x:w,y:h}=tree.scale;
        const sw=.026*sin(tm*1.25+x*.32+z*.21),ca=cos(sw),sa=sin(sw);
        const px=x-.5*h*c*sa,py=(y-.5*h)+.5*h*ca,pz=z-.5*h*s*sa;
        m.set(c*ca*w,-c*sa*h,-s,px, sa*w,ca*h,0,py, s*ca*w,-s*sa*h,c,pz, 0,0,0,1);
        mesh.setMatrixAt(count++,m)
      }
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true
    }
  }
}
function dining(scene){
  // In-carriage geometry at arm's length. The camera looks out over the moving landscape.
  const cabin=new T.Group();scene.add(cabin);
  const b=batch(cabin),{box,cyl,orb,root}=b;
  const woodGrain=texture(1024,512,(c,w,h)=>{
    c.scale(2,2);
    c.fillStyle=gradient(c,0,0,0,256,'#581a26','#9b152b','#641421');c.fillRect(0,0,512,256);
    for(let b=0;b<2;b++){
      c.beginPath();c.lineWidth=1.5;c.strokeStyle=b?'#e5633737':'#340d1c35';
      for(let k=0;k<900;k++){
        if(k%2!==b)continue;
        const x=.5*(sin(k*56)+.64)*512, y=.5*(sin(k*98)+1)*256;
        c.moveTo(x,y);c.lineTo(x+146+52*sin(k*4),y+1+4*cos(k*.13))
      }
      c.stroke()
    }
  });
  const lacquer=new T.MeshLambertMaterial({map:woodGrain});
  for(let side of [-1,1]){
    const x=1.57*side;
    box(wood,x,0,0,.481,2.7,.158);
    for(const [w,z] of [[.214,.124],[.278,.195],[.313,.219]])box(z>.196?gold:'#a54b28',x-side*w,0,z,.044,2.6,.062);
    for(let j=0;j<10;j++){
      let d=x-side*(.1+j*.018);
      b.beam(j%2?'#f8e7cb':'#d69c7d',[d,.95,.193],[x-side*.081,-.245,.289],.048);
      b.beam(j%2?'#f8e7cb':'#d69c7d',[x-side*.081,-.245,.289],[d,-.751,.386],.049)
    }
    box(gold,x-side*.074,-.225,.32,.261,.054,.141)
  }
  for(let y of [-.53,1.332]){
    box(wood,0,y,0,3.62,.157,.172);
    box(gold,0,y-Math.sign(y)*.082,.092,3.467,.024,.084)
  }
  box('#7b2f21',0,-.578,.439,3.927,.144,1.062);
  for(let j=0;j<13;j++)box(j%3?'#873823':'#80321f',0,-.497,.109+.076*j,3.61,.018,.075);
  for(const s of [-1,1]){
    const cup=s*.55+.419;
    cyl('#bc7c31',cup,-.405,.308,.053,.174,0,0,brass,1.18);
    cyl('#ffde89',cup,-.317,.308,.062,.013,0,0,brass);
    cyl(wood,cup,-.311,.308,.05,.006);
    cyl(gold,cup,-.477,.308,.057,.029,0,0,brass)
  }
  orb('#63831d',.518,-.49,.395,.707,.034,.316);
  box('#aac13b',.518,-.453,.411,1.37,.011,.009);
  orb('#fff4d6',.518,-.437,.494,.17,.07,.119);
  for(let j=-3;j<=3;j++){
    const c=['#c35314','#ffc446','#813420','#e7ab42','#557615','#ff9337','#f8e5bb'][j+3];
    orb(c,.518+j*.16,-.437,.297,.067,.042,.053);
    for(let k=0;k<12;k++)b.bud(c,.518+j*.16+R()*.088-.044,-.4,.297+R()*.073-.039,.015)
  }
  b.finish();
  const coach=batch(cabin),timber='#781526';
  // The camera enters the observation coach through the central vestibule.
  for(let s of [-1,1]){
    const z=2.53*s;
    coach.box(timber,0,1.24,z,3.45,.608,.117);
    coach.box(gold,0,.971,z,3.419,.041,.135);
    for(let side of [-1,1]){
      coach.box(wood,side*1.657,0,z,.201,2.75,.156);
      coach.box(timber,side*.96,-.943,z,1.105,.873,.148);
      coach.box(timber,side*.899,0,z,.325,2.75,.169);
      coach.box(timber,side*1.16,-.975,z,.86,.899,.189);
      coach.box(gold,side*1.16,-.509,z,.846,.043,.201);
      coach.box(wood,side*.74,0,z,.023,2.55,.204)
    }
    coach.box('#461e18',0,-1.32,z,3.31,.159,.175);
    coach.box('#af7940',0,-.65,z,1.56,.035,.05,0,0,0,brass);
    for(let j=-5;j<=5;j++){
      coach.cyl(wood,j*.131,-1.0,z,.018,.72);
      coach.ring('#aa6b27',j*.131,-.739,z,.061,.011)
    }
    coach.box(wood,0,1.36,s*1.41,3.38,.147,.146);
    if(s===1)coach.box('#7c3025',0,1.54,0,3.348,.13,5.056);
    coach.box('#ffdeab',0,1.527,s*1.245,3.114,.035,2.425);
    coach.box('#963332',1.102,-.96,s*1.83,.979,.452,.873);
    coach.box('#cd0a29',1.103,-.79,s*2.207,1.087,.882,.241);
    coach.box(wood,1.093,-.328,s*2.207,1.145,.086,.29);
    coach.cyl(gold,0,1.234,s*1.11,.014,.534);
    coach.cyl('#d58343',0,.974,s*1.11,.207,.137,0,0,brass,.31);
    coach.orb('#ffdf99',0,.893,s*1.11,.086,.067,.086,lit)
  }
  // Curved brass finials and interior ceiling cross members.
  for(const end of [-1,1]){
    for(let i=0;i<4;i++){
      coach.box('#5c221c',0,1.479,end*(.18+.63*i),3.24,.071,.078);
      coach.box('#b97735',0,1.439,end*(.18+.63*i),3.21,.018,.019)
    }
    for(const side of [-1,1]){
      coach.box('#8e4c26',.775*side,.13,end*2.422,.074,1.727,.063);
      coach.orb('#efb95e',.775*side,-.621,end*2.403,.051,.078,.049,brass)
    }
  }
  coach.box('#46231e',0,-1.432,0,3.381,.176,5.113);
  for(let i=0;i<16;i++)coach.box(i%2?timber:wood,-1.636,-1.33+i*.181,0,.119,.183,5.095);
  coach.box(timber,1.67,-.961,0,.149,.916,5.146);
  coach.box(wood,1.68,1.46,0,.158,.202,5.17);
  coach.box(black,0,-1.55,0,2.88,.32,5.18);
  for(const side of [-1,1])for(const end of [-1,1]){
    coach.cyl(iron,side*.94,-1.99,end*1.72,.443,.231,0,PI/2);
    coach.cyl(gold,side*1.08,-1.99,end*1.72,.193,.052,0,PI/2,brass);
    coach.cyl(black,side*.94,-1.59,end*2.672,.135,.297,PI/2);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<16;i++)coach.box(i%3===0?'#77192a':'#871522',1.67,-1.33+i*.181,sign*2.166,.136,.182,.704);
    coach.box(wood,1.64,.966,sign*2.13,.156,.128,.802);
    for(let j=0;j<4;j++)coach.box('#e6b852',sign*.86,-.682,-2.86-j*.26,.039,.047,.285)
  }
  for(let i=0;i<8;i++){
    for(let k of [-1,1])panel(coach.root,lacquer,1.594,-1.252+.351*i,2.166*k,.704,.347,-PI/2)
  }
  for(const k of [-1,1])panel(coach.root,lacquer,0,1.234,k*2.446,3.452,.568,k===1?PI:0);
  coach.finish();
  return (pose,camera,aspect)=>{
    const t=pose.t;
    cabin.visible=t>=11.6&&t<=17.14;if(!cabin.visible)return;
    const rel=timing([[12.4,9.23],[12.86,4.37],[13.09,1.052],[13.25,.149],[13.56,-.071],[14.31,-.057],[15.2,-.022],[15.93,-.1],[16.47,.116],[16.67,.439],[16.85,1.068],[17.06,4.69],[17.15,9.18]],t);
    const a=Math.atan((track(pose.s+10)-track(pose.s))/10)*(smooth(15.95,16.62,t));
    cabin.position.copy(camera.position);cabin.rotation.y=-a;cabin.translateZ(rel);
    const follow=smooth(3,10,-rel);
    cabin.position.x=lerp(cabin.position.x,track(pose.s-rel),follow);cabin.position.z=lerp(cabin.position.z,-pose.s+rel,follow);
    cabin.rotation.y=lerp(-a,-tangent(pose.s-rel),follow);

    root.rotation.y=-PI/2;root.position.set(1.714,-.202,.026);root.scale.set(-1.532,1.243,.893);
    cabin.scale.set(-1,1,1);

  }
}

function orientCamera(camera,pose,aspect){
  const {t,fov,x,y,s,yaw,pitch}=pose;
    camera.fov=fov;camera.aspect=aspect;camera.updateProjectionMatrix();
    const sway=(smooth(4.55,5.48,t)-smooth(6.4,7,t)+smooth(8.01,9,t)-smooth(21,22.8,t));
    camera.position.set(x,y+.024*sway*sin(t*4.3),-s);
    camera.rotation.set(pitch,-yaw,-.002*sway*cos(t*1.84),'YXZ');
}
// The station geometry and its typesetting share a local coordinate system.
export function boardSpec(arrive){
  return {sx:arrive?-5.615:-5.523,sz:arrive?-3.12:-3.71,rise:.332,turn:.1,
    scale:[.696,.724,.87],height:2.234,front:.067,width:2.83,size:1.52,start:arrive?-180:0}
}

export function makeWorld(instanceTrees=false,atlas=null){
  seed=719;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.04,210);
  const ambient=new T.HemisphereLight(0xffeee9,0xcba8a2,1.91),light=new T.DirectionalLight(0xffe8bc,2.08);
  world.fog=new T.FogExp2(0xffdaca,.0053);
  world.add(camera,ambient,light);light.position.set(6,11,4);
  const sky=skyDome(world),a=makeAssets(atlas),fields=countryside(world,a,instanceTrees),departure=station(world,a,0),arrival=station(world,a,-180,true),train=locomotiveModel(world,a),meal=dining(world);
  const petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),220);
  const specs=Array.from({length:220},(_,i)=>{
    petals.setColorAt(i,color(['#fbbe40','#e8697c','#fbe2bd','#f794ac','#ea7e16','#ffc857'][i%6]));
    return {x:R()*25-12.5,y:R()*14,z:R()*28-4,h:.024+R()*.034,a:R()*TAU}
  });
  petals.frustumCulled=false;world.add(petals);
  const petal=new T.Object3D();
  // Animated fluttering butterflies along station gardens and countryside route
  const wingGeo=new T.PlaneGeometry(.13,.19);
  wingGeo.translate(.065,0,0);
  const butterflies=Array.from({length:16},(_,i)=>{
    const g=new T.Group();
    const col=['#ffb838','#ff77a8','#66c8ff','#fff1b8','#e85c8a'][i%5];
    const wm=new T.MeshBasicMaterial({color:col,side:T.DoubleSide});
    const wL=new T.Mesh(wingGeo,wm),wR=new T.Mesh(wingGeo,wm);
    wR.scale.x=-1;g.add(wL,wR);g.frustumCulled=false;world.add(g);
    const sz=i<5?-(1+i*2.6):i<9?-(44+(i-5)*3.5):i<12?-(76+(i-9)*7):-(144+(i-12)*7);
    const ox=i<5?(i%2===0?-3.2:2.4):i<9?-6.5:(i%2===0?-4.8:4.2);
    const zone={bx:track(sz)+ox,by:2.05+(i%3)*.45,bz:sz};
    return {g,wL,wR,zone,phase:i*.95,r:.75+((i*37)%100)/100}
  });
  function update(t,tm,aspect){
    const pose=cameraPose(t,aspect),{x,s,y,yaw,pitch,fov,night,sunset}=pose;
    orientCamera(camera,pose,aspect);
    sky.material.uniforms.heading.value=timing([[0,-.36],[17.8,-.366],[18.56,-.26],[19.71,.053],[20.66,.62],[21.36,1.65]],t);
    sky.material.uniforms.tm.value=tm;
    sky.position.copy(camera.position);sky.material.uniforms.dusk.value=sunset;sky.material.uniforms.night.value=night;
    light.intensity=2.18-sunset*.17-night*.045;
    const platformLight=smooth(20.58,22.53,t)-smooth(36.1,37.62,t);
    ambient.intensity=2.67-night*1.068+platformLight*.09;
    ambient.color.set(0xfff9ff).lerp(color('#ffedeb'),sunset).lerp(color('#f3e3f3'),platformLight).lerp(color('#c5c1ff'),night);
    light.color.set(0xfff6ea).lerp(color('#ffdfad'),sunset).lerp(color('#fff1f4'),platformLight).lerp(color('#ffbb77'),night);
    light.position.set(5-2.916*platformLight,10-sunset*3,4);
    world.fog.color.set(0xe8d0df).lerp(color('#e6bec3'),sunset).lerp(color('#332766'),night);
    fields(pose,tm);departure(pose,tm);arrival(pose,tm);train(pose,tm);meal(pose,camera,aspect);
    petals.visible=true;
    specs.forEach(({x:dx,y:dy,z,h,a},i)=>{
      const floor=Math.floor((s-z+4)/28);
      petal.position.set(track(s)-3+dx+.95*sin(a+tm*1.2),13-((dy+tm*.92)%14),-(z+(floor+1)*28));
      petal.scale.set(h,1.62*h,h*.3);petal.rotation.set(a+tm*1.65,a+tm*1.15,tm*1.1);
      petal.updateMatrix();petals.setMatrixAt(i,petal.matrix)
    });
    petals.instanceMatrix.needsUpdate=true;
    butterflies.forEach(({g,wL,wR,zone,phase,r})=>{
      const dist=abs(zone.bz-s);
      g.visible=dist<34&&night<.7;
      if(!g.visible)return;
      const fx=zone.bx+cos(tm*1.2+phase)*r*1.8,fy=zone.by+sin(tm*2.3+phase)*.55,fz=zone.bz+sin(tm*.9+phase)*r*2.2;
      g.position.set(fx,fy,fz);
      g.rotation.set(.25,Math.atan2(-sin(tm*1.2+phase)*1.2,cos(tm*.9+phase)*.9),0);
      const flap=.95*sin(tm*13.5+phase*2.1);
      wL.rotation.y=flap;wR.rotation.y=-flap
    });
    return pose
  }
  return {world,camera,update}
}

// The near plane and far plane in the depth reconstruction match the dolly camera.
export function focusAt(t){
  return timing([[0,15],[1.87,14],[3.6,12.91],[4.51,11],[5.25,6.44],[5.78,8],[7.29,9.31],
    [8.5,12],[9.65,18],[11.84,19.24],[12.93,8],[13.5,4.2],[14.35,12],[15.36,11.3],
    [16.31,3.78],[17.12,14],[18,27],[20.52,19],[22.4,7.2],[23.32,4.36],[27.6,4.36],
    [28.5,6.12],[29.31,3.16],[34.49,3.16],[35.86,5.45],[36.87,10.45],[37.57,5.32],[38.15,10.21],[39.64,11.12]],t)
}
function makeLens(){
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
  target.texture.colorSpace=T.SRGBColorSpace;
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
  const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.01,2);
  const uniforms={sceneColor:{value:target.texture},sceneDepth:{value:target.depthTexture},focus:{value:8},resolution:{value:new T.Vector2()}};
  const material=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 uvLens; void main(){uvLens=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 uvLens;
uniform sampler2D sceneColor,sceneDepth;
uniform float focus;
uniform vec2 resolution;
float eyeDistance(vec2 v){
  float d=texture2D(sceneDepth,v).x;
  return .04/(1.-d*(1.-.04/210.));
}
vec3 readLight(vec2 v){
  vec3 px=texture2D(sceneColor,v).rgb;
  #ifdef OFFLINE
    px=px*px;
  #endif
  return px;
}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 sampleAA(vec2 uv,vec2 px){
  vec3 cM=readLight(uv),cN=readLight(uv+vec2(0.,px.y)),cS=readLight(uv-vec2(0.,px.y)),
       cE=readLight(uv+vec2(px.x,0.)),cW=readLight(uv-vec2(px.x,0.));
  float lM=luma(cM),lN=luma(cN),lS=luma(cS),lE=luma(cE),lW=luma(cW);
  float lMin=min(lM,min(min(lN,lS),min(lE,lW))),lMax=max(lM,max(max(lN,lS),max(lE,lW)));
  float range=lMax-lMin;
  if(range<max(.028,lMax*.11))return cM;
  float edgeH=abs(lN+lS-2.*lM),edgeV=abs(lE+lW-2.*lM);
  vec2 dir=edgeH>=edgeV?vec2(1.,0.):vec2(0.,1.);
  vec3 nA=readLight(uv+dir*px*.65),nB=readLight(uv-dir*px*.65);
  return mix(cM,(nA+nB+cM*.5)*.4,clamp(range*2.1,0.,.65));
}
void main(){
  vec2 uv=uvLens,px=1./resolution;
  float z=eyeDistance(uv);
  float edge=dot(uv-.5,uv-.5);
  float coc=min(1.65,abs(1.-focus/max(.1,z))*.52);
  float rad=.25+.72*coc+.35*edge;
  vec2 stepPx=(min(resolution.y,1120.)/830.)*px;
  vec3 center=sampleAA(uv,px);
  vec3 light=center*4.2;
  float wSum=4.2,occlusion=0.;
  for(int k=0;k<8;k++){
    float ang=float(k)*2.3999632;
    vec2 dir=vec2(cos(ang),sin(ang));
    float dRing=sqrt((float(k)+.5)/8.);
    vec2 occUV=clamp(uv+dir*stepPx*3.6,px,1.-px);
    float adjacent=eyeDistance(occUV);
    float diff=(z-adjacent)/max(z,.1);
    occlusion+=smoothstep(.004,.053,diff)*(1.-smoothstep(.12,.4,diff));
    vec2 tapUV=clamp(uv+dir*stepPx*rad*dRing,px,1.-px);
    float wt=1.-.42*dRing;
    light+=readLight(tapUV)*wt;
    wSum+=wt;
  }
  vec3 graded=light/wSum;
  float focusMix=.66*(1.-smoothstep(.18,1.15,coc));
  graded=mix(graded,center,focusMix);
  graded*=1.-.038*occlusion-.072*edge;
  // Lift midtones crisply and preserve delicate cream highlights on plaster and sky.
  float lum=dot(graded,vec3(.2126,.7152,.0722));
  graded=max(mix(vec3(lum),graded,1.11),vec3(0.));
  graded=graded*(1.+.21*(1.-clamp(graded,0.,1.)));
  gl_FragColor=vec4(max(graded,vec3(0.)),1.);
  #ifdef OFFLINE
    gl_FragColor.rgb=sqrt(gl_FragColor.rgb);
  #else
    #include <colorspace_fragment>
  #endif
}
`
  });
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),material);
  screen.frustumCulled=false;pass.add(screen);
  return (renderer,world,camera,time)=>{
    const size=renderer.getDrawingBufferSize(uniforms.resolution.value);
    target.setSize(size.x,size.y);
    uniforms.focus.value=focusAt(time);
    renderer.setRenderTarget(target);
    renderer.render(world,camera);
    renderer.setRenderTarget(null);
    renderer.render(pass,ortho)
  }
}

export function createJourney(canvas,atlas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const {world,camera,update}=makeWorld(true,atlas),lens=makeLens();
  let W=0,H=0,pixelBudget=3640000;
  const render=(time,life)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(w!==W||h!==H){
      W=w;H=h;
      renderer.setPixelRatio(Math.min(2.5,Math.max(1.38,window.devicePixelRatio||1),Math.sqrt(pixelBudget/(w*h))));
      renderer.setSize(w,h,false)
    }
    update(time,life,w/h);
    lens(renderer,world,camera,time)
  };
  render.reduceLoad=()=>{
    if(pixelBudget<=645000)return false;
    pixelBudget=pixelBudget>2500000?2050000:pixelBudget>1350000?1220000:645000;W=0;return true
  };
  return render
}
// Project the text plane with the same view matrix as the platform. On a
// pre-rendered view the camera aspect is fixed, followed by object-fit:cover.
const typeCamera=new T.PerspectiveCamera(51,1,.04,210);
const clipMatrix=new T.Matrix4();
const typePlanes=[false,true].map(arrive=>{
  const b=boardSpec(arrive);
  const matrix=new T.Matrix4().makeTranslation(track(b.start)+b.sx,.79+b.rise,-b.start+b.sz);
  matrix.multiply(new T.Matrix4().makeRotationY(b.turn));
  matrix.scale(vector(...b.scale));
  matrix.multiply(new T.Matrix4().makeTranslation(-b.width*.5,b.height+b.size*.5,b.front+.006));
  matrix.scale(vector(b.width,-b.size,1));
  return matrix
});

export function projectNames(time,width,height,sourceAspect=0){
  if(!width||!height||(time>5.65&&time<10.45)||(time>13.99&&time<36.77))return null;
  const evening=time>30;
  const aspect=sourceAspect||width/height;
  const pose=cameraPose(time,aspect);
  orientCamera(typeCamera,pose,aspect);
  typeCamera.updateMatrixWorld();
  const e=clipMatrix.multiplyMatrices(typeCamera.projectionMatrix,typeCamera.matrixWorldInverse)
    .multiply(typePlanes[+evening]).elements;
  // Homogeneous x, y and w for the unit-square plane. A simple bounding
  // box would make the letters slide sideways as the sign leaves the frame.
  const vw=max(width,height*aspect),vh=max(height,width/aspect);
  const cx=width/2,cy=vh/2+(height-vh)*.56;
  const X=k=>cx*e[k+3]+vw*.5*e[k],Y=k=>cy*e[k+3]-vh*.5*e[k+1];
  const q=e[15],r=e[3],s=e[7];
  if(q+min(0,r)+min(0,s)<.05)return null;
  const x=X(12),y=Y(12),xx=X(0),yx=Y(0),xy=X(4),yy=Y(4);
  if(x+max(0,xx)+max(0,xy)<0||x-width*q+min(0,xx-width*r)+min(0,xy-width*s)>0)return null;
  if(y+max(0,yx)+max(0,yy)<0||y-height*q+min(0,yx-height*r)+min(0,yy-height*s)>0)return null;
  // Set type at or above the display's resolution, including during a close pass.
  const projectedHeight=Math.hypot((x+xy)/(q+s)-x/q,(y+yy)/(q+s)-y/q);
  const h=min(1536,max(128,Math.ceil(projectedHeight/96)*192)),w=Math.round(h*1.79);
  const matrix=[xx/(w*q),yx/(w*q),0,r/(w*q),xy/(h*q),yy/(h*q),0,s/(h*q),0,0,1,0,x/q,y/q,0,1];
  let cut='';
  // The banana stalk briefly crosses the board during the reverse dolly.
  if(time>11.1&&time<12.98){
    const origin=typeCamera.position;
    const stalkZ=10.124,stalkX=track(0)-1.478+.11*.901;
    if(origin.z>stalkZ){
      const edges=[-.175,.175].map(edge=>{
        const slope=(stalkX+edge-origin.x)/(stalkZ-origin.z);
        const u=typePlanes[0].elements;
        return clamp(((origin.x-u[12])+slope*(u[14]-origin.z))/(u[0]-slope*u[2]))*100
      });
      const [l,b]=edges;
      if(b>l)cut='polygon(0 0,'+l+'% 0,'+l+'% 100%,'+b+'% 100%,'+b+'% 0,100% 0,100% 100%,0 100%)'
    }
  }
  return {matrix,w,h,cut,projectedHeight}
}

// Each piece of live type uses the same model transform and camera gate as
// its painted surface. Use the rendered movie frame if decoding trails input.
function counterSpace({x,z,yaw,roll}){
  return new T.Matrix4().makeRotationFromEuler(new T.Euler(0,yaw,roll,'YXZ'))
    .setPosition(track(-180)+x,.79,180+z)
}
const postSpace=counterSpace(mailbox);
function printPlane(parent,{w,h,y,z},width,height){
  const m=parent.clone().multiply(new T.Matrix4().makeTranslation(-w/2,y+h/2,z));
  return m.scale(vector(w/width,-h/height,1))
}
const stockMatrix=printPlane(counterSpace(office),office.ticket,410,588);
const signMatrix=printPlane(counterSpace(office),office.sign,450,78);
const cardMatrix=printPlane(postSpace,mailbox.card,410,641);
const plaqueMatrix=printPlane(postSpace,mailbox.plaque,320,84);

// A separate rigid envelope rises in front of the card. After the top
// edge reaches the slot, pivot the paper and occlude the part inside the box.
// Time is expressed in source frames so the same motion can be scrubbed.
function deposit(phase){
  if(phase<0||phase>=10)return null;
  const advance=timing([[0,0],[7,0],[8,.234],[9,.618],[10,1]],phase);
  const lift=timing([[0,2.269],[1,2.292],[2,2.328],[3,2.389],[4,2.438],
    [5,2.503],[6,2.593],[7,2.64],[8,2.64],[10,2.64]],phase);
  const z=.791+.069*(1-smooth(4,7,phase));
  const pitch=.026+.575*smooth(6.45,10,phase);
  const w=.526,h=.344;
  const envelope=postSpace.clone().multiply(new T.Matrix4().makeTranslation(-w*.5,lift,z));
  envelope.multiply(new T.Matrix4().makeRotationX(-pitch));
  envelope.multiply(new T.Matrix4().makeTranslation(0,advance*h,0));
  envelope.scale(vector(w/210,-h/137,1));
  return {envelope,advance}
}
export function officeProjection(time,width,height,filmAspect=0,phase=-1){
  if(!width||!height||time<20.85||time>35.96)return null;
  const aspect=filmAspect||width/height;
  const gate=filmAspect?ticketGate(time,aspect):aspect;
  const vw=max(width,height*gate),vh=max(height,width/gate);
  const cx=width*.5,cy=vh*.5+(height-vh)*.56;
  orientCamera(typeCamera,cameraPose(time,aspect),gate);
  typeCamera.updateMatrixWorld();
  const view=clipMatrix.multiplyMatrices(typeCamera.projectionMatrix,typeCamera.matrixWorldInverse);
  function place(m,w,h){
    const p=view.clone().multiply(m).elements;
    const q=p[15],a=p[3],b=p[7];
    if(q+min(0,w*a)+min(0,h*b)<.02)return;
    const X=i=>(cx*p[i+3]+vw*.5*p[i])/q,Y=i=>(cy*p[i+3]-vh*.5*p[i+1])/q;
    const tx=X(12),ty=Y(12),xx=X(0),yx=Y(0),xy=X(4),yy=Y(4);
    if(tx+max(0,xx*w)+max(0,xy*h)<0||tx-width+min(0,(xx-width*a/q)*w)+min(0,(xy-width*b/q)*h)>0)return;
    return [xx,yx,0,a/q,xy,yy,0,b/q,0,0,1,0,tx,ty,0,1]
  }
  const delivery=deposit(phase);
  return {
    sign:time<29.35&&place(signMatrix,450,78),paper:time<29.35&&place(stockMatrix,410,588),
    letters:time>27.8&&place(plaqueMatrix,320,84),card:time>27.8&&place(cardMatrix,410,641),
    note:delivery&&place(delivery.envelope,210,137),inserted:delivery?.advance,
    overscan:gate!==aspect,vw,vh
  }
}

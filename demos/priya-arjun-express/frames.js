// Decode the short section around the scroll position off the main thread.
// Packet offsets come from the final MP4, with presentation order preserved.
let decoder,config,bytes,index,request=-1,shown=-1,processing=false,inFlight=-1,retry=-1;
const cache=new Map();
function release(){
  for(const img of cache.values())img.close();
  cache.clear()
}
function fail(){
  postMessage({error:true});
  release();self.close()
}
async function load(name){
  const [meta,media]=await Promise.all([fetch('assets/'+name+'.json').then(r=>r.json()),fetch('assets/'+name+'.mp4').then(r=>r.arrayBuffer())]);
  if(media.byteLength!==meta.length)throw Error('Media and index differ');
  config={codec:meta.codec,description:Uint8Array.from(meta.config),codedWidth:meta.width,codedHeight:meta.height,optimizeForLatency:true};
  if(!(await VideoDecoder.isConfigSupported(config)).supported)throw Error('Use native seeking');
  bytes=media;index=meta;
  const canvas=new OffscreenCanvas(meta.width,meta.height);
  const ctx=canvas.getContext("2d",{alpha:false});
  decoder=new VideoDecoder({
    error:fail,
    output(frame){
      const n=Math.round(frame.timestamp*.00003);
      try{
        if(request<0)return;
        // During a quick flick the target can move while a group decodes.
        // Deliver the already requested frame too, provided it is closer.
        if(n===request||n===inFlight&&(shown<0||Math.abs(n-request)<Math.abs(shown-request))){
          shown=n;postMessage({n,frame},[frame]);
          return
        }
        ctx.drawImage(frame,0,0);
        cache.set(n,canvas.transferToImageBitmap())
      }finally{frame.close()}
    }
  });
  postMessage({ready:true});pump()
}
function present(){
  const img=cache.get(request);
  if(!img)return false;
  cache.delete(request);
  shown=request;postMessage({n:request,frame:img},[img]);return true
}
async function pump(){
  if(!decoder||request<0||request===shown||present()||processing)return;
  processing=true;
  try{
    const at=inFlight=request;
    let g=0;while(g+1<index.groups.length&&index.groups[g+1][0][0]<=at)g++;
    release();
    const section=index.groups[g];
    decoder.configure(config);
    for(let i=0;i<section.length;i++){
      const [n,pos,len]=section[i];
      decoder.decode(new EncodedVideoChunk({timestamp:Math.round(n*1e6/30),type:i?'delta':'key',data:new Uint8Array(bytes,pos,len)}))
    }
    await decoder.flush();
    // A reverse step can revisit a frame that was already transferred
    // while this group was decoding. Decode it once more in that case.
    if(at===request&&at!==shown&&!present()){
      if(retry===at)throw Error('Frame unavailable');
      retry=at
    }else retry=-1
  }catch{fail();return}
  processing=false;
  if(request!==shown&&request>=0)pump()
}
onmessage=({data})=>{
  if(data.name){load(data.name).catch(fail);return}
  request=data.n;
  if(request===-1){release();shown=-1;return}
  pump()
}

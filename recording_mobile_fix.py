from pathlib import Path
import re, shutil, datetime

p = Path("js/main.js")
src = p.read_text()

pattern = r'function startRecording\(\)\{.*?\n?function stopRecording\(\)\{.*?\}'
m = re.search(pattern, src, re.S)
if not m:
    raise SystemExit("ERROR: Recording functions nahi mile. Koi change nahi kiya.")

backup = p.with_name(
    p.name + ".bak-recording-mobile-" +
    datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)

replacement = r'''function startRecording(){
 if(!renderer.domElement.captureStream||!window.MediaRecorder){
  msg("Recording supported nahi hai. Latest Chrome try karo.");
  return;
 }
 if(recording)return;

 try{
  const isMobile=window.matchMedia("(max-width: 768px)").matches;
  const selectedWidth=Number($("recordQuality").value)||1280;

  // Mobile par stable recording resolution; desktop par selected quality.
  const width=isMobile?Math.min(selectedWidth,854):selectedWidth;
  const height=Math.round(width*9/16);
  const fps=isMobile?15:30;
  const bitrate=width>=1920?8000000:width>=1280?4000000:1800000;

  recording=true;
  renderer.setPixelRatio(1);
  renderer.setSize(width,height,false);
  camera.aspect=16/9;
  camera.updateProjectionMatrix();
  renderer.render(scene,camera);

  const stream=renderer.domElement.captureStream(fps);
  recStream=stream;

  // Android par VP8 ko pehle try karo; VP9 ko fallback rakho.
  const mime=[
   "video/webm;codecs=vp8",
   "video/webm",
   "video/webm;codecs=vp9"
  ].find(t=>MediaRecorder.isTypeSupported(t));

  recorder=new MediaRecorder(stream,{
   ...(mime?{mimeType:mime}:{}),
   videoBitsPerSecond:bitrate
  });

  chunks=[];
  recorder.ondataavailable=e=>{
   if(e.data&&e.data.size)chunks.push(e.data);
  };

  recorder.onstop=()=>{
   const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});
   if(blob.size){
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=`cartoon-studio-${width}x${height}.webm`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
   }

   recStream?.getTracks().forEach(t=>t.stop());
   recStream=null;
   recording=false;

   renderer.setPixelRatio(Math.min(
    devicePixelRatio||1,
    window.matchMedia("(max-width: 768px)").matches?1:1.25
   ));
   resize();

   $("record").disabled=false;
   $("stopRecord").disabled=true;
   clearInterval(timer);
   $("timer").textContent="00:00";

   msg(blob.size
    ?"Video saved. Downloads folder check karo."
    :"Recording empty hai. Dobara try karo.");
  };

  recorder.onerror=e=>{
   msg("Recording error: "+(e.error?.message||"MediaRecorder error"));
  };

  recorder.start(1000);
  const start=Date.now();

  $("record").disabled=true;
  $("stopRecord").disabled=false;

  timer=setInterval(()=>{
   const s=Math.floor((Date.now()-start)/1000);
   $("timer").textContent=
    String(Math.floor(s/60)).padStart(2,"0")+":"+
    String(s%60).padStart(2,"0");
  },500);

  msg(`Recording ${width}x${height} at ${fps} FPS...`);
 }catch(e){
  recording=false;
  recStream?.getTracks().forEach(t=>t.stop());
  recStream=null;
  clearInterval(timer);
  renderer.setPixelRatio(Math.min(
   devicePixelRatio||1,
   window.matchMedia("(max-width: 768px)").matches?1:1.25
  ));
  resize();
  $("record").disabled=false;
  $("stopRecord").disabled=true;
  msg("Recording error: "+e.message);
 }
}

function stopRecording(){
 if(recorder&&recorder.state!=="inactive"){
  recorder.stop();
 }else{
  clearInterval(timer);
  $("record").disabled=false;
  $("stopRecord").disabled=true;
 }
}'''

src = src[:m.start()] + replacement + src[m.end():]
p.write_text(src)

print("MOBILE RECORDING PATCH APPLIED")
print("Backup:", backup)

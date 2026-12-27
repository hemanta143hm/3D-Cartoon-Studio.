(()=>{const A=window.Android;if(!A)return;
const click=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
 if(!String(this.download).match(/\.(webm|mp4)$/))return click.call(this);
 const blobP=fetch(this.href).then(r=>r.blob());
 let b=document.getElementById('saveGallery');
 if(!b){b=document.createElement('button');b.id='saveGallery';b.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99;padding:16px;font-size:18px';document.body.append(b)}
 b.textContent='💾 Save to Gallery';b.hidden=false;b.disabled=false;
 b.onclick=async()=>{b.disabled=true;b.textContent='Saving…';try{const blob=await blobP;
  if(!A.saveBegin(blob.type.includes('mp4')?'mp4':'webm'))throw 0;
  for(let i=0;i<blob.size;i+=524288){const d=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(blob.slice(i,i+524288))});if(!A.saveChunk(d))throw 0}
  if(!A.saveEnd())throw 0;b.hidden=true}catch(e){A.saveAbort();A.toast('Video save nahi hua. Storage check karke dobara try karo.');b.disabled=false;b.textContent='💾 Retry Save'}}};
const ctx=new AudioContext(),an=ctx.createAnalyser(),dest=ctx.createMediaStreamDestination(),buf=new Uint8Array(256);
an.fftSize=256;an.connect(ctx.destination);an.connect(dest);window.audioDest=dest;
let gen=0,src=null;
const stop=()=>{gen++;try{src&&src.stop()}catch(e){}src=null;window.speaking=false;window.mouthLevel=undefined;A.stopSpeak()};
window.onTts=async(id,b64)=>{if(id!==gen)return;try{if(!b64)throw 0;await ctx.resume();
 const a=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer);if(id!==gen)return;
 src=ctx.createBufferSource();src.buffer=a;src.connect(an);src.onended=()=>{if(id===gen){window.speaking=false;window.mouthLevel=undefined}};src.start();
 (function lip(){if(id!==gen||!window.speaking)return;an.getByteTimeDomainData(buf);
  window.mouthLevel=.008+Math.min(.05,Math.sqrt(buf.reduce((n,v)=>n+(v-128)**2,0)/buf.length)/600);requestAnimationFrame(lip)})()
 }catch(e){window.speaking=false}};
window.SpeechSynthesisUtterance=function(t){this.text=t};
Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>{stop();window.speaking=A.speak(gen,u.text);const g=gen;setTimeout(()=>{if(g===gen&&!src){window.speaking=false}},15000);ctx.resume()},cancel:stop}});
addEventListener('DOMContentLoaded',()=>{
 const q=document.getElementById('recordQuality');const s=localStorage.getItem('q');if(s)q.value=s;q.onchange=()=>localStorage.setItem('q',q.value);
 const b=document.createElement('button');b.textContent='⚙️ Settings';b.onclick=()=>A.openSettings();(document.querySelector('.topbar')||document.body).append(b)});
let model=null;
addEventListener('DOMContentLoaded',()=>{document.getElementById('importCharacter').multiple=true});
document.addEventListener('change',e=>{if(e.target.id!=='importCharacter')return;e.stopImmediatePropagation();
 const all=[...e.target.files],main=all.find(f=>/\.(glb|gltf)$/i.test(f.name));e.target.value='';
 if(!main){if(all.length)A.toast('Ek .glb ya .gltf file bhi select karo.');return}
 model=main;window.importExtras=Object.fromEntries(all.filter(f=>f!==main).map(f=>[f.name,URL.createObjectURL(f)]));
 window.studio.importCharacter(main)},true);
addEventListener('DOMContentLoaded',()=>{
 const c=document.getElementById('driveConnect');if(!c)return;
 ['driveConnect','driveUpload','driveRefresh','driveLoad','driveDelete'].forEach(i=>document.getElementById(i).style.display='none');
 const mk=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;c.parentNode.append(b)};
 mk('📂 Drive / phone se import',()=>document.getElementById('importCharacter').click());
 mk('☁️ Model Drive mein save',()=>model?A.createDoc(model.name):A.toast('Pehle model import karo.'))});
window.onDoc=async()=>{try{for(let i=0;i<model.size;i+=524288){const d=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(model.slice(i,i+524288))});if(!A.saveChunk(d))throw 0}A.docEnd(true)}catch(e){A.docEnd(false)}};
addEventListener('pointerdown',()=>ctx.resume());
window.resetStudio=()=>{localStorage.clear();location.reload()};
})();

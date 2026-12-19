import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const $=id=>document.getElementById(id);
const stage=$("stage");
let scene,camera,renderer,clock,characters=[],selected=0,currentWorld="village";
let autoMove=false,follow=false,movieMode=false,voiceEnabled=false;
let mediaRecorder=null,recordedChunks=[],recordingInterval=null,recordingStartedAt=0;

const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.86});
function mesh(parent,geo,color,x,y,z){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(p,x,y,z,w,h,d,c){return mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z)}
function sphere(p,x,y,z,r,c){return mesh(p,new THREE.SphereGeometry(r,18,14),c,x,y,z)}
function cylinder(p,x,y,z,rt,rb,h,c){return mesh(p,new THREE.CylinderGeometry(rt,rb,h,14),c,x,y,z)}
function createCharacter(x,shirt,skin,hair){
 const group=new THREE.Group();group.position.set(x,0,0);scene.add(group);
 const body=new THREE.Group();body.position.y=1.15;group.add(body);
 box(body,0,0,0,.78,.92,.43,shirt);sphere(body,0,.76,0,.43,skin);sphere(body,0,1.08,-.02,.44,hair);
 sphere(body,-.16,.78,.365,.055,"#fff");sphere(body,.16,.78,.365,.055,"#fff");
 sphere(body,-.16,.78,.412,.025,"#222");sphere(body,.16,.78,.412,.025,"#222");sphere(body,0,.64,.42,.055,"#a65d4c");
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const a=new THREE.Group();a.position.set(side*.48,.27,0);body.add(a);cylinder(a,0,-.25,0,.12,.105,.53,skin);arms.push(a);
  const l=new THREE.Group();l.position.set(side*.19,-.48,0);body.add(l);cylinder(l,0,-.29,0,.14,.12,.6,"#35466d");box(l,0,-.6,.12,.3,.15,.42,"#332b27");legs.push(l);
 }
 const shadow=mesh(group,new THREE.CircleGeometry(.62,24),"#55734c",0,.025,0);shadow.rotation.x=-Math.PI/2;
 return {group,body,arms,legs,action:"idle",time:0};
}
function tree(g,x,z,s=1){cylinder(g,x,.75*s,z,.22*s,.3*s,1.5*s,"#79533a");sphere(g,x,1.8*s,z,.95*s,"#38804a")}
function house(g,x,z,color,scale=1){
 box(g,x,1*scale,z,4*scale,2*scale,3.5*scale,color);
 const roof=mesh(g,new THREE.ConeGeometry(3.1*scale,2*scale,4),"#79513b",x,2.95*scale,z);roof.rotation.y=Math.PI/4;
 box(g,x,.65*scale,z+1.8*scale,.7*scale,1.3*scale,.08,"#553a2b");
 box(g,x-1.1*scale,1.25*scale,z+1.8*scale,.55*scale,.55*scale,.08,"#a9def0");
 box(g,x+1.1*scale,1.25*scale,z+1.8*scale,.55*scale,.55*scale,.08,"#a9def0");
}
function buildVillage(){
 const g=new THREE.Group();box(g,0,-.18,0,100,.3,100,"#82b960");box(g,0,.01,0,4,.04,100,"#d4b78b");
 for(let i=0;i<12;i++){const x=(i%4-1.5)*15+(i%2?3:-3),z=(Math.floor(i/4)-1)*22;house(g,x,z,["#d5a66e","#e8c78c","#c89b70"][i%3],1.1);tree(g,x+(i%2?6:-6),z-5,1.15)}
 for(let i=0;i<16;i++)tree(g,-42+i*5.5,38+(i%2)*3,.85);
 return g;
}
function buildCity(){
 const g=new THREE.Group();box(g,0,-.18,0,100,.3,100,"#79b65e");box(g,0,.005,0,7,.04,100,"#aaa9a5");box(g,0,.03,0,.16,.04,100,"#f5e5b4");
 const colors=["#f0b16d","#f4d18c","#c6a6df","#e58d83","#9bc5bd","#e8c47a"];
 for(let i=0;i<16;i++){let x=(i%4-1.5)*16+(i%2?0:4),z=(Math.floor(i/4)-1.5)*20;house(g,x+(x<0?-8:8),z,colors[i%6],1.15);tree(g,x,z+7,.9)}
 return g;
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color("#91c9f0");scene.fog=new THREE.Fog("#91c9f0",80,180);
 camera=new THREE.PerspectiveCamera(48,1,.1,220);camera.position.set(19,15,27);
 renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
 stage.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight("#fff","#61784d",2));
 const sun=new THREE.DirectionalLight("#fff1d4",2.2);sun.position.set(-15,28,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const city=buildCity(),village=buildVillage();city.name="city";village.name="village";scene.add(city,village);scene.userData.city=city;scene.userData.village=village;city.visible=false;
 characters=[createCharacter(-2,"#e78339","#e8ad82","#493124"),createCharacter(2,"#428cd5","#c98b61","#34261e")];
 clock=new THREE.Clock();setupGestures();resize();addEventListener("resize",resize);$("loading").remove();$("engineStatus").textContent="● 3D engine ready";animate();
}
function setupGestures(){
 let dragging=false,moved=false,lastX=0,lastY=0;const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
 renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;lastX=e.clientX;lastY=e.clientY;camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.008);camera.position.y=THREE.MathUtils.clamp(camera.position.y+dy*.045,3,42);camera.lookAt(0,0,0)});
 renderer.domElement.addEventListener("pointerup",e=>{dragging=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pt,camera);const hits=ray.intersectObjects(characters.map(c=>c.group),true);if(hits.length){let o=hits[0].object;while(o&&!characters.some(c=>c.group===o))o=o.parent;const i=characters.findIndex(c=>c.group===o);if(i>=0)selectCharacter(i)}});
 renderer.domElement.addEventListener("pointercancel",()=>dragging=false);
 renderer.domElement.addEventListener("wheel",e=>zoom(e.deltaY>0?1.08:.92),{passive:true});
}
function zoom(f){camera.position.multiplyScalar(f);camera.position.clampLength(8,100)}
function selectCharacter(i){selected=i;document.querySelectorAll(".character-btn").forEach((b,n)=>b.classList.toggle("active",n===i));$("message").textContent=`Hero ${i+1} selected.`}
function say(t){$("message").textContent=t;if(voiceEnabled&&"speechSynthesis"in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="hi-IN";speechSynthesis.speak(u)}}
function setAction(a){const c=characters[selected];c.action=a;c.time=0;$("message").textContent=`Hero ${selected+1} · ${a.toUpperCase()}`;if(a==="talk")say(selected===0?"Namaste dost! Kya haal hai?":"Main bilkul badhiya hoon!");if(a==="laugh")say("Hahahaha!");if(a==="wave")say("Hello dost!")}
function move(d){const c=characters[selected];c.action="walk";const step=2.5;if(d==="forward")c.group.position.z-=step;if(d==="back")c.group.position.z+=step;if(d==="left")c.group.position.x-=step;if(d==="right")c.group.position.x+=step;c.group.position.x=THREE.MathUtils.clamp(c.group.position.x,-45,45);c.group.position.z=THREE.MathUtils.clamp(c.group.position.z,-45,45);c.group.rotation.y=({left:Math.PI/2,right:-Math.PI/2,back:Math.PI,forward:0})[d]}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 characters.forEach((c,i)=>{c.time+=dt;const t=c.time;if(autoMove){c.action="walk";c.group.position.x=Math.sin(t*.5+i*Math.PI)*9+(i?3:-3);c.group.position.z=Math.cos(t*.5+i*Math.PI)*8}
 c.legs.forEach((l,j)=>{l.rotation.x=0;c.arms[j].rotation.x=0;c.arms[j].rotation.z=0});c.body.position.y=1.15;c.group.position.y=0;c.group.rotation.y*=.96;
 if(c.action==="walk"||c.action==="run"){const s=c.action==="run"?13:7;c.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*s+j*Math.PI)*.65);c.arms.forEach((a,j)=>a.rotation.x=-Math.sin(t*s+j*Math.PI)*.6);c.group.position.y=Math.abs(Math.sin(t*s))*.08}
 else if(c.action==="dance"){c.group.rotation.y=Math.sin(t*8)*.5;c.group.position.y=Math.abs(Math.sin(t*9))*.28;c.arms.forEach((a,j)=>a.rotation.z=Math.sin(t*8+j*Math.PI)*1.15);c.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*8+j*Math.PI)*.5)}
 else if(c.action==="jump")c.group.position.y=Math.abs(Math.sin(t*5))*1.4;
 else if(c.action==="wave")c.arms[1].rotation.z=1.1+Math.sin(t*5)*.7;
 else if(c.action==="sit"){c.body.position.y=.78;c.legs.forEach(l=>l.rotation.x=-1.05)}
 else if(c.action==="talk"||c.action==="laugh")c.body.rotation.y=Math.sin(t*4)*.07;
 });
 if(follow){const p=characters[selected].group.position;camera.lookAt(p.x,1,p.z)}renderer.render(scene,camera);
}
function setWorld(w){currentWorld=w;const city=scene.userData.city,v=scene.userData.village;city.visible=w!=="village";v.visible=w!=="city";if(w==="both"){city.position.x=-50;v.position.x=50}else{city.position.x=0;v.position.x=0} $("worldLabel").textContent=w==="city"?"🏙️ Cartoon City":w==="village"?"🌳 Cartoon Village":"🌎 City + Village";document.querySelectorAll(".world-btn").forEach(b=>b.classList.toggle("active",b.dataset.world===w));camera.position.set(19,15,27);camera.lookAt(0,0,0)}
function startRecording(){
 if(!renderer?.domElement.captureStream||!window.MediaRecorder){say("Is browser mein video recording supported nahi hai. Latest Chrome try karo.");return}
 try{
  const stream=renderer.domElement.captureStream(30),types=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm","video/mp4"],mime=types.find(t=>MediaRecorder.isTypeSupported(t));
  mediaRecorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);recordedChunks=[];
  mediaRecorder.ondataavailable=e=>{if(e.data?.size)recordedChunks.push(e.data)};
  mediaRecorder.onstop=()=>{const blob=new Blob(recordedChunks,{type:mediaRecorder.mimeType||"video/webm"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`cartoon-scene-${new Date().toISOString().replace(/[:.]/g,"-")}.${blob.type.includes("mp4")?"mp4":"webm"}`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);say("Video save/download start ho gaya. Downloads folder check karo.");stream.getTracks().forEach(t=>t.stop())};
  mediaRecorder.start(1000);recordingStartedAt=Date.now();$("recordBtn").classList.add("recording");$("recordBtn").textContent="● Recording";$("recordBtn").disabled=true;$("stopRecordBtn").disabled=false;
  recordingInterval=setInterval(()=>{const s=Math.floor((Date.now()-recordingStartedAt)/1000);$("recordTimer").textContent=`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`},500);say("Recording started. Scene complete hone par Stop & Save dabao.");
 }catch(e){console.error(e);say("Recording start nahi hui: "+e.message)}
}
function stopRecording(){if(mediaRecorder&&mediaRecorder.state!=="inactive")mediaRecorder.stop();clearInterval(recordingInterval);$("recordBtn").classList.remove("recording");$("recordBtn").textContent="● Record";$("recordBtn").disabled=false;$("stopRecordBtn").disabled=true;$("recordTimer").textContent="00:00"}
document.querySelectorAll(".world-btn").forEach(b=>b.addEventListener("click",()=>setWorld(b.dataset.world)));
document.querySelectorAll(".character-btn").forEach(b=>b.addEventListener("click",()=>selectCharacter(+b.dataset.character)));
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>setAction(b.dataset.action)));
document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));
$("recordBtn").addEventListener("click",startRecording);$("stopRecordBtn").addEventListener("click",stopRecording);
$("autoMove").addEventListener("click",()=>{autoMove=!autoMove;$("autoMove").textContent=autoMove?"⏸ Pause automatic movement":"▶ Start automatic movement";say(autoMove?"Both characters are exploring automatically.":"Automatic movement paused.")});
$("conversation").addEventListener("click",()=>{autoMove=false;$("autoMove").textContent="▶ Start automatic movement";setAction("talk");say("Hero 1: Hello dost! Aaj kahan chalein?");setTimeout(()=>say("Hero 2: Chalo village ghoomne chalte hain!"),1800)});
$("speak").addEventListener("click",()=>say($("dialogue").value.trim()||"Hello dost!"));
$("voiceToggle").addEventListener("click",()=>{voiceEnabled=!voiceEnabled;$("voiceToggle").textContent=voiceEnabled?"🔊 Voice on":"🔇 Voice off";say(voiceEnabled?"Hindi voice enabled.":"Voice disabled.")});
$("cameraMode").addEventListener("click",()=>{movieMode=!movieMode;camera.fov=movieMode?35:48;camera.updateProjectionMatrix();camera.position.set(movieMode?14:19,movieMode?11:15,movieMode?34:27);camera.lookAt(0,0,0);$("cameraMode").textContent=movieMode?"🎮 Game camera":"🎥 Movie camera";$("cameraLabel").textContent=movieMode?"🎬 Movie Camera":"🎮 Game Camera"});
$("resetCamera").addEventListener("click",()=>{follow=false;$("followBtn").textContent="👁 Follow hero: Off";camera.position.set(19,15,27);camera.lookAt(0,0,0);say("Camera view reset.")});
$("zoomIn").addEventListener("click",()=>zoom(.82));$("zoomOut").addEventListener("click",()=>zoom(1.2));
$("followBtn").addEventListener("click",()=>{follow=!follow;$("followBtn").textContent=follow?"👁 Follow hero: On":"👁 Follow hero: Off"});
try{init()}catch(e){console.error(e);$("loading").textContent="3D engine could not start. Check internet and reload.";$("engineStatus").textContent="Engine error"}

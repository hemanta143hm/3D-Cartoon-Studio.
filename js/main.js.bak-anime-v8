import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const $=id=>document.getElementById(id),stage=$("stage");
let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder=null,recStream=null,chunks=[],timer=null,recording=false;
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.78});
function mesh(p,g,c,x,y,z){const o=new THREE.Mesh(g,mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(p,x,y,z,w,h,d,c){return mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z)}
function sphere(p,x,y,z,r,c){return mesh(p,new THREE.SphereGeometry(r,24,18),c,x,y,z)}
function cyl(p,x,y,z,rt,rb,h,c){return mesh(p,new THREE.CylinderGeometry(rt,rb,h,12),c,x,y,z)}
function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function tree(p,x,z,s=1){cyl(p,x,.65*s,z,.16*s,.25*s,1.3*s,"#79533b");sphere(p,x,1.55*s,z,.82*s,"#397d43");sphere(p,x-.35*s,1.45*s,z+.12*s,.48*s,"#4c984d");sphere(p,x+.3*s,1.62*s,z-.1*s,.5*s,"#34713d")}
function house(p,x,z,wall,roof){const h=group(p,x,0,z);box(h,0,1.05,0,3.8,2.1,3.5,wall);const r=mesh(h,new THREE.ConeGeometry(2.85,1.75,4),roof,0,2.95,0);r.rotation.y=Math.PI/4;box(h,0,.65,1.79,.8,1.3,.08,"#67402a");for(const sx of [-1.15,1.15]){box(h,sx,1.35,1.79,.65,.62,.09,"#a9d8e9");box(h,sx,1.35,1.84,.08,.7,.05,"#6d4932");box(h,sx,1.35,1.84,.7,.08,.05,"#6d4932")}box(h,0,.08,2.05,1.5,.12,.65,"#b78c61");return h}
function buildWorld(kind){const root=group(scene);root.name="world-"+kind;box(root,0,-.25,0,120,.4,120,kind==="beach"?"#e4c98c":"#83b965");
if(kind==="village"){box(root,0,-.015,0,7,.05,120,"#b7a17e");box(root,0,.02,0,2.6,.05,120,"#d9c7a2");for(let i=0;i<12;i++){let x=(i%4-1.5)*19,z=(Math.floor(i/4)-1)*27;house(root,x,z,["#d7ad7c","#e4c99b","#c99a70"][i%3],["#874e39","#a65c3d","#6e5142"][i%3]);tree(root,x+4.5,z-3,1.05);tree(root,x-5,z+5,.9);box(root,x+2,1.5,z+8,.18,3,.18,"#72523a");box(root,x+4,1.5,z+8,.18,3,.18,"#72523a");for(let j=0;j<5;j++)box(root,x+3,0.35+j*.55,z+8,.18,.1,2,"#a77a4d")}
for(let i=0;i<14;i++){let x=-50+i*7;for(let j=0;j<3;j++)box(root,x,.12,-45+j*2,5,.12,1.2,j%2?"#6d9a4d":"#a0bd5e")}
for(let i=0;i<8;i++){let x=-48+i*14;box(root,x,.3,42,5,.6,5,"#a6a6a0");box(root,x,.65,42,5,.12,5,"#d5d1c5")}
}
if(kind==="city"){box(root,0,.01,0,10,.08,120,"#555b63");for(let i=0;i<24;i++){let x=(i%6-2.5)*16,z=(Math.floor(i/6)-1.5)*28,h=7+(i%4)*3;box(root,x,h/2,z,7,h,7,["#b6c5d9","#d69c72","#9da9b6"][i%3]);for(let yy=2;yy<h;yy+=2)for(let xx of [-2,0,2])box(root,x+xx,yy,z+3.56,1,.9,.08,"#9fd7e8")}for(let i=0;i<8;i++)tree(root,-48+i*13,48,.7)}
if(kind==="beach"){box(root,0,-.02,-38,120,.08,35,"#45a6c8");for(let i=0;i<9;i++){tree(root,-48+i*12,10+(i%2)*10,.85);box(root,-42+i*11,.1,30,4,.15,2,"#d9b77e")}for(let i=0;i<8;i++){const palm=group(root,-48+i*13,0, -5+i%3*6);cyl(palm,0,2,0,.12,.2,4,"#88603e");const leaf=mesh(palm,new THREE.ConeGeometry(.22,3,5),"#36824c",0,4,0);leaf.rotation.z=Math.PI/2}}
return root}
function makeHero(x,shirt,skin,hair){
const root=group(scene,x,0,0),body=group(root,0,1.1,0);
function part(p,g,c,x=0,y=0,z=0,tag=""){const o=new THREE.Mesh(g,mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(tag)o.userData.part=tag;p.add(o);return o}
function ball(p,x,y,z,sx,sy,sz,c,tag=""){const o=part(p,new THREE.SphereGeometry(1,32,24),c,x,y,z,tag);o.scale.set(sx,sy,sz);return o}
const torso=ball(body,0,-.02,0,.48,.61,.34,shirt,"shirt");
ball(body,0,-.2,.015,.445,.39,.345,shirt,"shirt");
part(body,new THREE.CylinderGeometry(.135,.16,.28,24),skin,0,.55,0,"skin");
const head=ball(body,0,.98,0,.47,.53,.425,skin);
const ears=[],eyes=[],brows=[];
for(const s of [-1,1]){
 ears.push(ball(body,s*.455,.98,-.015,.105,.16,.105,skin));
 ball(body,s*.485,.98,.055,.045,.075,.045,"#c98272");
}
const haircap=ball(body,0,1.29,-.045,.47,.31,.43,hair);haircap.scale.set(1,.68,1);
for(const s of [-1,1]){
 ball(body,s*.31,1.2,.23,.17,.2,.19,hair);
 ball(body,s*.39,.78,-.08,.105,.2,.13,hair);
}
ball(body,-.13,1.42,.22,.18,.16,.18,hair);
ball(body,.08,1.47,.19,.19,.17,.18,hair);
ball(body,.27,1.39,.2,.17,.15,.17,hair);
for(const s of [-1,1]){
 ball(body,s*.18,1.02,.375,.112,.135,.055,"#fff");
 eyes.push(ball(body,s*.18,1.015,.423,.058,.071,.027,"#4b78a2"));
 eyes.push(ball(body,s*.18,1.015,.446,.031,.044,.018,"#17202b"));
 ball(body,s*.165,1.04,.46,.013,.017,.009,"#fff");
 const brow=part(body,new THREE.BoxGeometry(.2,.055,.055),hair,s*.18,1.205,.39);brow.rotation.z=s*.1;brows.push(brow);
 ball(body,s*.29,.84,.35,.105,.07,.025,"#d98c79");
}
ball(body,0,.91,.445,.075,.085,.09,skin);
const mouth=ball(body,0,.735,.405,.105,.055,.035,"#71302f");mouth.scale.set(1,.18,.45);
const collar=part(body,new THREE.TorusGeometry(.18,.035,8,24),"#f4e8d0",0,.48,.04);collar.rotation.x=Math.PI/2;
for(let j=0;j<2;j++)ball(body,0,.16-j*.16,.34,.025,.025,.018,"#f4d58b");
const arms=[group(body,-.49,.31,0),group(body,.49,.31,0)];
arms.forEach((a,i)=>{
 const side=i===0?-1:1;
 ball(a,0,-.04,0,.19,.2,.19,shirt,"shirt");
 const sleeve=part(a,new THREE.CapsuleGeometry(.115,.38,6,12),shirt,0,-.31,0,"shirt");sleeve.rotation.z=side*.08;
 part(a,new THREE.CylinderGeometry(.12,.12,.09,20),"#f0d7b0",0,-.54,0);
 ball(a,0,-.68,.015,.145,.16,.13,skin,"skin");
 for(let f=0;f<3;f++)ball(a,(f-1)*.065,-.79,.075,.035,.075,.035,skin,"skin");
});
const legs=[group(root,-.23,.68,0),group(root,.23,.68,0)];
legs.forEach(l=>{
 part(l,new THREE.CapsuleGeometry(.145,.42,6,14),"#33496d",0,-.29,0);
 ball(l,0,-.48,.015,.145,.13,.15,"#33496d");
 ball(l,0,-.61,.13,.2,.115,.32,"#302b2b");
 ball(l,0,-.57,.34,.14,.055,.07,"#6b6b6b");
});
const shadow=mesh(root,new THREE.CircleGeometry(.72,32),"#58764b",0,.015,0);shadow.rotation.x=-Math.PI/2;
return {root,body,torso,head,haircap,mouth,eyes,brows,arms,legs,action:"idle",t:0,emotion:"happy",talkUntil:0,base:{shirt,skin,hair}};
}
function resize(){if(!renderer||recording)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color("#94c9ee");scene.fog=new THREE.Fog("#94c9ee",95,190);camera=new THREE.PerspectiveCamera(46,16/9,.1,250);camera.position.set(18,13,25);renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.appendChild(renderer.domElement);scene.add(new THREE.HemisphereLight("#eaf7ff","#68794c",2.0));const sun=new THREE.DirectionalLight("#fff0d5",2.6);sun.position.set(-22,32,16);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;scene.add(sun);
scene.userData.worlds={village:buildWorld("village"),city:buildWorld("city"),beach:buildWorld("beach")};scene.userData.worlds.city.visible=false;scene.userData.worlds.beach.visible=false;heroes=[makeHero(-2.2,"#e78339","#e8ad82","#493124"),makeHero(2.2,"#428cd5","#c98b61","#34261e")];clock=new THREE.Clock();resize();new ResizeObserver(resize).observe(stage);gestures();$("loading").remove();$("status").textContent="● Studio ready";animate()}
function gestures(){let down=false,moved=false,lastX=0,lastY=0,pinchStart=0;const ray=new THREE.Raycaster(),p=new THREE.Vector2();renderer.domElement.addEventListener("pointerdown",e=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener("pointermove",e=>{if(!down)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;lastX=e.clientX;lastY=e.clientY;camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.008);camera.position.y=THREE.MathUtils.clamp(camera.position.y+dy*.035,3,42);camera.lookAt(0,0,0)});renderer.domElement.addEventListener("pointerup",e=>{down=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();p.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(p,camera);const hits=ray.intersectObjects(heroes.map(h=>h.root),true);if(hits.length){let o=hits[0].object;while(o&&!heroes.some(h=>h.root===o))o=o.parent;let n=heroes.findIndex(h=>h.root===o);if(n>=0)selectHero(n)}});renderer.domElement.addEventListener("wheel",e=>zoom(e.deltaY>0?1.09:.92),{passive:true});
let lastDist=0;renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2){lastDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}},{passive:true});renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(lastDist)zoom(d>lastDist?.97:1.03);lastDist=d}},{passive:true})}
function zoom(f){camera.position.multiplyScalar(f);camera.position.clampLength(7,100);camera.lookAt(0,0,0)}
function msg(t){$("message").textContent=t}
function selectHero(i){selected=i;document.querySelectorAll(".hero").forEach((b,n)=>b.classList.toggle("active",n===i));let h=heroes[i];$("shirt").value=h.base.shirt;$("skin").value=h.base.skin;$("hair").value=h.base.hair;msg(`Hero ${i+1} selected.`)}
function action(a){const h=heroes[selected];h.action=a;h.t=0;msg(`Hero ${selected+1}: ${a.toUpperCase()}`);if(a==="talk")speak("Namaste dost! Kya haal hai?");if(a==="laugh")speak("Hahaha! Bahut maza aaya!")}
function speak(text){const h=heroes[selected];h.talkUntil=performance.now()+Math.max(1700,text.length*65);h.action="talk";msg(text);if(voice&&"speechSynthesis"in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="hi-IN";speechSynthesis.speak(u)}}
function emotion(e){const h=heroes[selected];h.emotion=e;h.mouth.material.color.set(e==="angry"?"#8d2525":e==="sad"?"#4776a8":"#6f302c");h.mouth.scale.y=e==="surprised"?.8:e==="happy"?.3:.16;h.eyes.forEach(o=>o.scale.y=e==="sad"?.7:1);msg(`Expression: ${e}`)}
function move(d){const h=heroes[selected],s=2.4;h.action="walk";if(d==="forward")h.root.position.z-=s;if(d==="back")h.root.position.z+=s;if(d==="left")h.root.position.x-=s;if(d==="right")h.root.position.x+=s;h.root.rotation.y=({forward:0,back:Math.PI,left:Math.PI/2,right:-Math.PI/2})[d];h.root.position.x=THREE.MathUtils.clamp(h.root.position.x,-50,50);h.root.position.z=THREE.MathUtils.clamp(h.root.position.z,-50,50)}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),now=performance.now();heroes.forEach((h,i)=>{h.t+=dt;const t=h.t;if(auto){h.action="walk";h.root.position.x=Math.sin(t*.45+i*Math.PI)*8+(i?3:-3);h.root.position.z=Math.cos(t*.45+i*Math.PI)*7}
h.legs.forEach(l=>l.rotation.set(0,0,0));h.arms.forEach(a=>a.rotation.set(0,0,0));h.body.rotation.set(0,0,0);h.body.position.set(0,1.1,0);h.root.position.y=0;h.root.rotation.z=0;h.mouth.scale.y=h.emotion==="surprised"?.75:.18;const walking=h.action==="walk"||h.action==="run",speed=h.action==="run"?12:7;
if(walking){h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*speed+j*Math.PI)*.62);h.arms.forEach((a,j)=>a.rotation.x=-Math.sin(t*speed+j*Math.PI)*.48);h.root.position.y=Math.abs(Math.sin(t*speed))*.08}
else if(h.action==="dance"){h.root.rotation.y=Math.sin(t*7)*.5;h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*(1.1+Math.sin(t*8)*.2));h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*8+j*Math.PI)*.45);h.root.position.y=Math.abs(Math.sin(t*9))*.2}
else if(h.action==="jump")h.root.position.y=Math.abs(Math.sin(t*5))*1.3;
else if(h.action==="wave")h.arms[1].rotation.z=1.1+Math.sin(t*5)*.7;
else if(h.action==="talk"||h.action==="laugh"){h.body.rotation.y=Math.sin(t*5)*.06;h.arms[0].rotation.z=-.18;h.arms[1].rotation.z=.18}
else if(h.action==="clap"){h.arms[0].rotation.z=-.6+Math.sin(t*12)*.2;h.arms[1].rotation.z=.6-Math.sin(t*12)*.2}
else if(h.action==="cheer"){h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*2.25);h.root.position.y=Math.abs(Math.sin(t*7))*.15}
else if(h.action==="bow")h.body.rotation.x=-Math.min(t*2,1)*.6;
else if(h.action==="think"){h.arms[1].rotation.z=1.2;h.arms[1].rotation.x=-.7}
else if(h.action==="sneak"){h.body.position.y=-.2;h.body.rotation.x=.2;h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*5+j*Math.PI)*.25)}
else if(h.action==="sleep"){h.body.rotation.z=-.28;h.body.position.y=-.2}
else if(h.action==="spin"){h.root.rotation.y=t*5;h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*.9)}
if(h.talkUntil>now)h.mouth.scale.y=.65});if(follow){const p=heroes[selected].root.position;camera.lookAt(p.x,1,p.z)}renderer.render(scene,camera)}
function setWorld(w){world=w;Object.entries(scene.userData.worlds).forEach(([k,g])=>g.visible=k===w);scene.background.set(w==="beach"?"#8bd5ed":"#94c9ee");$("worldLabel").textContent=({village:"🌳 Story Village",city:"🏙️ Cartoon City",beach:"🏖️ Sunny Beach"})[w];document.querySelectorAll("[data-world]").forEach(b=>b.classList.toggle("active",b.dataset.world===w));camera.position.set(18,13,25);camera.lookAt(0,0,0)}
function applyLook(){const h=heroes[selected],shirt=$("shirt").value,skin=$("skin").value,hair=$("hair").value;h.body.traverse(o=>{if(o.isMesh&&o.userData.part==="shirt")o.material.color.set(shirt);if(o.isMesh&&o.userData.part==="skin")o.material.color.set(skin)});h.head.material.color.set(skin);h.haircap.material.color.set(hair);h.base={shirt,skin,hair};msg("Character appearance updated.")}
function startRecording(){if(!renderer.domElement.captureStream||!window.MediaRecorder){msg("Recording supported nahi hai. Latest Chrome try karo.");return}try{const width=Number($("recordQuality").value),height=Math.round(width*9/16);recording=true;renderer.setPixelRatio(1);renderer.setSize(width,height,false);camera.aspect=16/9;camera.updateProjectionMatrix();const stream=renderer.domElement.captureStream(30);recStream=stream;const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:width>=1920?12000000:width>=1280?8000000:5000000}:undefined);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`cartoon-studio-${width}x${height}.webm`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);recStream?.getTracks().forEach(t=>t.stop());recording=false;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));resize();msg("16:9 video saved. Check your Downloads folder.")};recorder.start(1000);let start=Date.now();$("record").disabled=true;$("stopRecord").disabled=false;timer=setInterval(()=>{let s=Math.floor((Date.now()-start)/1000);$("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},500);msg(`Recording ${width}x${height} at 30 FPS…`)}catch(e){recording=false;resize();msg("Recording error: "+e.message)}}
function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();clearInterval(timer);$("record").disabled=false;$("stopRecord").disabled=true;$("timer").textContent="00:00"}
document.querySelectorAll("[data-world]").forEach(b=>b.addEventListener("click",()=>setWorld(b.dataset.world)));document.querySelectorAll(".hero").forEach(b=>b.addEventListener("click",()=>selectHero(+b.dataset.hero)));document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));document.querySelectorAll("[data-emotion]").forEach(b=>b.addEventListener("click",()=>emotion(b.dataset.emotion)));
$("applyLook").addEventListener("click",applyLook);$("speak").addEventListener("click",()=>speak($("dialogue").value.trim()||"Namaste dost!"));$("voice").addEventListener("click",()=>{voice=!voice;$("voice").textContent=voice?"🔊 Voice: On":"🔇 Voice: Off";msg(voice?"Voice enabled.":"Voice disabled.")});
$("conversation").addEventListener("click",()=>{const old=selected;selected=0;speak("Hello dost! Aaj kya karein?");setTimeout(()=>{selected=1;speak("Chalo ek naya adventure karte hain!")},2300);setTimeout(()=>selectHero(old),4700)});
$("auto").addEventListener("click",()=>{auto=!auto;$("auto").textContent=auto?"⏸ Auto walk: On":"▶ Auto walk: Off";msg(auto?"Automatic walk started.":"Automatic walk paused.")});
$("resetCamera").addEventListener("click",()=>{follow=false;$("follow").textContent="👁 Follow: Off";camera.position.set(18,13,25);camera.lookAt(0,0,0)});$("follow").addEventListener("click",()=>{follow=!follow;$("follow").textContent=follow?"👁 Follow: On":"👁 Follow: Off"});
$("movie").addEventListener("click",()=>{movie=!movie;camera.fov=movie?34:46;camera.updateProjectionMatrix();camera.position.set(movie?13:18,movie?10:13,movie?34:25);camera.lookAt(0,0,0);$("cameraLabel").textContent=movie?"🎬 Cinematic Camera":"🎥 Camera 1"});
$("zoomIn").addEventListener("click",()=>zoom(.86));$("zoomOut").addEventListener("click",()=>zoom(1.16));$("record").addEventListener("click",startRecording);$("stopRecord").addEventListener("click",stopRecording);
try{init()}catch(e){console.error(e);$("loading").textContent="3D engine failed: "+e.message;$("status").textContent="Engine error"}

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const $=id=>document.getElementById(id),stage=$("stage");
let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder,chunks=[],timer;
const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.82});
function add(parent,geo,color,x,y,z){const o=new THREE.Mesh(geo,material(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cube(p,x,y,z,w,h,d,c){return add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z)}
function ball(p,x,y,z,r,c){return add(p,new THREE.SphereGeometry(r,20,16),c,x,y,z)}
function limb(p,x,y,z,r,h,c){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);add(g,new THREE.CylinderGeometry(r*.8,r,h,14),c,0,-h/2,0);return g}
function makeHero(x,shirt,skin,hair){const root=new THREE.Group();root.position.x=x;scene.add(root);const torso=new THREE.Group();torso.position.y=1.18;root.add(torso);
const shirtMesh=cube(torso,0,0,0,.78,.9,.43,shirt),head=ball(torso,0,.78,0,.43,skin),hairMesh=ball(torso,0,1.1,-.04,.44,hair);
const eyes=[];for(const s of [-1,1]){ball(torso,s*.16,.82,.38,.06,"#fff");eyes.push(ball(torso,s*.16,.82,.43,.027,"#18202b"))}
const mouth=ball(torso,0,.62,.405,.075,"#6f302c");mouth.scale.set(.9,.18,.35);
const arms=[limb(torso,-.48,.27,0,.12,.56,skin),limb(torso,.48,.27,0,.12,.56,skin)];
const legs=[limb(torso,-.2,-.48,0,.14,.62,"#35466d"),limb(torso,.2,-.48,0,.14,.62,"#35466d")];
for(const l of legs)cube(l,0,-.62,.1,.3,.14,.4,"#302b2b");
const shadow=add(root,new THREE.CircleGeometry(.62,24),"#55734c",0,.025,0);shadow.rotation.x=-Math.PI/2;
return {root,torso,shirtMesh,head,hairMesh,mouth,eyes,arms,legs,action:"idle",t:0,emotion:"happy",talkUntil:0,base:{shirt,skin,hair}};
}
function tree(g,x,z,s=1){add(g,new THREE.CylinderGeometry(.18*s,.25*s,1.3*s,10),"#79533a",x,.65*s,z);ball(g,x,1.55*s,z,.85*s,"#38804a")}
function house(g,x,z,c){cube(g,x,1,z,3.8,2,3.3,c);const r=add(g,new THREE.ConeGeometry(2.8,1.8,4),"#79513b",x,2.85,z);r.rotation.y=Math.PI/4}
function buildWorld(kind){const g=new THREE.Group();scene.add(g);cube(g,0,-.18,0,110,.3,110,kind==="beach"?"#dfc68c":"#82b960");
if(kind==="village"){for(let i=0;i<10;i++){const x=(i%5-2)*17,z=(Math.floor(i/5)-.5)*25;house(g,x,z,["#d5a66e","#e8c78c","#c89b70"][i%3]);tree(g,x+5,z-5,1.1)}}
if(kind==="city"){cube(g,0,.01,0,8,.04,110,"#858b91");for(let i=0;i<16;i++){const x=(i%4-1.5)*18,z=(Math.floor(i/4)-1.5)*22;cube(g,x,3,z,7,6+(i%3)*3,7,["#e4a96b","#a7b9d4","#d58c83"][i%3]);cube(g,x,6,z+3.56,1.2,2,.08,"#b8e5f4")}}
if(kind==="beach"){cube(g,0,-.02,-32,110,.08,28,"#4ca6c8");for(let i=0;i<10;i++)tree(g,-42+i*9,8+(i%2)*6,.8)}
return g}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color("#91c9f0");scene.fog=new THREE.Fog("#91c9f0",90,190);camera=new THREE.PerspectiveCamera(48,1,.1,240);camera.position.set(18,14,25);renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;stage.appendChild(renderer.domElement);scene.add(new THREE.HemisphereLight("#fff", "#65794d",2));const sun=new THREE.DirectionalLight("#fff0d5",2.1);sun.position.set(-15,28,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);scene.userData.worlds={village:buildWorld("village"),city:buildWorld("city"),beach:buildWorld("beach")};scene.userData.worlds.city.visible=false;scene.userData.worlds.beach.visible=false;heroes=[makeHero(-2,"#e78339","#e8ad82","#493124"),makeHero(2,"#428cd5","#c98b61","#34261e")];clock=new THREE.Clock();resize();addEventListener("resize",resize);gestures();$("loading").remove();$("status").textContent="● Studio ready";animate()}
function gestures(){let down=false,moved=false,x=0,y=0;const ray=new THREE.Raycaster(),p=new THREE.Vector2();renderer.domElement.addEventListener("pointerdown",e=>{down=true;moved=false;x=e.clientX;y=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-x,dy=e.clientY-y;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;x=e.clientX;y=e.clientY;camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.008);camera.position.y=THREE.MathUtils.clamp(camera.position.y+dy*.04,3,40);camera.lookAt(0,0,0)});renderer.domElement.addEventListener("pointerup",e=>{down=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();p.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(p,camera);const hits=ray.intersectObjects(heroes.map(h=>h.root),true);if(hits.length){let o=hits[0].object;while(o&&!heroes.some(h=>h.root===o))o=o.parent;const n=heroes.findIndex(h=>h.root===o);if(n>=0)selectHero(n)}});renderer.domElement.addEventListener("wheel",e=>zoom(e.deltaY>0?1.08:.92),{passive:true})}
function zoom(f){camera.position.multiplyScalar(f);camera.position.clampLength(8,100)}
function selectHero(i){selected=i;document.querySelectorAll(".hero").forEach((b,n)=>b.classList.toggle("active",n===i));const h=heroes[i];$("shirt").value="#"+h.base.shirt.slice(1);$("skin").value="#"+h.base.skin.slice(1);$("hair").value="#"+h.base.hair.slice(1);msg(`Hero ${i+1} selected.`)}
function msg(t){$("message").textContent=t}
function action(a){const h=heroes[selected];h.action=a;h.t=0;if(a==="talk"||a==="laugh")speak(a==="laugh"?"Hahaha!":"Namaste dost! Kya haal hai?");else msg(`Hero ${selected+1}: ${a.toUpperCase()}`)}
function speak(text){const h=heroes[selected];h.talkUntil=performance.now()+Math.max(1600,text.length*65);h.action="talk";msg(text);if(voice&&"speechSynthesis"in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="hi-IN";speechSynthesis.speak(u)}}
function emotion(e){const h=heroes[selected];h.emotion=e;h.mouth.material.color.set(e==="angry"?"#8d2525":e==="sad"?"#4776a8":"#6f302c");h.mouth.scale.y=e==="surprised"?.75:e==="happy"?.28:.16;h.eyes.forEach(o=>o.scale.y=e==="sad"?.75:1);msg(`Hero ${selected+1} emotion: ${e}`)}
function move(d){const h=heroes[selected],step=2.2;h.action="walk";if(d==="forward")h.root.position.z-=step;if(d==="back")h.root.position.z+=step;if(d==="left")h.root.position.x-=step;if(d==="right")h.root.position.x+=step;h.root.rotation.y=({forward:0,back:Math.PI,left:Math.PI/2,right:-Math.PI/2})[d];h.root.position.x=THREE.MathUtils.clamp(h.root.position.x,-48,48);h.root.position.z=THREE.MathUtils.clamp(h.root.position.z,-48,48)}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),now=performance.now();heroes.forEach((h,i)=>{h.t+=dt;const t=h.t;if(auto){h.action="walk";h.root.position.x=Math.sin(t*.45+i*Math.PI)*8+(i?3:-3);h.root.position.z=Math.cos(t*.45+i*Math.PI)*7}
h.legs.forEach((l,j)=>{l.rotation.x=0;h.arms[j].rotation.set(0,0,0)});h.torso.position.y=1.18;h.torso.rotation.set(0,0,0);h.root.position.y=0;h.root.rotation.z=0;h.mouth.scale.y=h.talkUntil>now?.55:(h.emotion==="surprised"?.75:.18);
const walk=h.action==="walk"||h.action==="run",speed=h.action==="run"?12:7;
if(walk){h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*speed+j*Math.PI)*.62);h.arms.forEach((a,j)=>a.rotation.x=-Math.sin(t*speed+j*Math.PI)*.5);h.root.position.y=Math.abs(Math.sin(t*speed))*.07}
else if(h.action==="dance"){h.root.rotation.y=Math.sin(t*7)*.5;h.arms.forEach((a,j)=>a.rotation.z=Math.sin(t*8+j*Math.PI)*1.1);h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*8+j*Math.PI)*.45);h.root.position.y=Math.abs(Math.sin(t*9))*.22}
else if(h.action==="jump")h.root.position.y=Math.abs(Math.sin(t*5))*1.3;
else if(h.action==="wave"){h.arms[1].rotation.z=1+Math.sin(t*5)*.7}
else if(h.action==="talk"||h.action==="laugh"){h.torso.rotation.y=Math.sin(t*5)*.06;h.arms[0].rotation.z=-.15;h.arms[1].rotation.z=.15}
else if(h.action==="clap"){h.arms.forEach(a=>a.rotation.x=-.55);h.arms[0].rotation.y=-.55+Math.sin(t*12)*.2;h.arms[1].rotation.y=.55-Math.sin(t*12)*.2}
else if(h.action==="cheer"){h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*2.25);h.root.position.y=Math.abs(Math.sin(t*7))*.15}
else if(h.action==="bow")h.torso.rotation.x=-Math.min(t*2,1)*.6;
else if(h.action==="think"){h.arms[1].rotation.z=1.2;h.arms[1].rotation.x=-.7}
else if(h.action==="sneak"){h.torso.position.y=.9;h.torso.rotation.x=.2;h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*5+j*Math.PI)*.25)}
else if(h.action==="sleep"){h.torso.rotation.z=-.28;h.torso.position.y=.95}
else if(h.action==="spin"){h.root.rotation.y=t*5;h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*.9)}
if(h.talkUntil>now)h.mouth.scale.y=.65;
});if(follow){const p=heroes[selected].root.position;camera.lookAt(p.x,1,p.z)}renderer.render(scene,camera)}
function setWorld(w){world=w;Object.entries(scene.userData.worlds).forEach(([k,g])=>g.visible=k===w);scene.background.set(w==="beach"?"#8bd5ed":"#91c9f0");$("worldLabel").textContent=({village:"🌳 Cartoon Village",city:"🏙️ Cartoon City",beach:"🏖️ Cartoon Beach"})[w];document.querySelectorAll("[data-world]").forEach(b=>b.classList.toggle("active",b.dataset.world===w));camera.position.set(18,14,25);camera.lookAt(0,0,0)}
function applyLook(){const h=heroes[selected],shirt=$("shirt").value,skin=$("skin").value,hair=$("hair").value;h.shirtMesh.material.color.set(shirt);h.head.material.color.set(skin);h.arms.forEach(a=>a.children[0].material.color.set(skin));h.base={shirt,skin,hair};h.hairMesh.material.color.set(hair);msg("Character look updated.")}
function startRecording(){if(!renderer.domElement.captureStream||!window.MediaRecorder){msg("Recording supported nahi hai. Latest Chrome try karo.");return}try{const stream=renderer.domElement.captureStream(30),mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="cartoon-studio-v5.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);stream.getTracks().forEach(t=>t.stop());msg("Video download start ho gaya.")};recorder.start(1000);let start=Date.now();$("record").disabled=true;$("stopRecord").disabled=false;timer=setInterval(()=>{let s=Math.floor((Date.now()-start)/1000);$("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},500);msg("Recording started.")}catch(e){msg("Recording error: "+e.message)}}
function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();clearInterval(timer);$("record").disabled=false;$("stopRecord").disabled=true;$("timer").textContent="00:00"}
document.querySelectorAll("[data-world]").forEach(b=>b.addEventListener("click",()=>setWorld(b.dataset.world)));
document.querySelectorAll(".hero").forEach(b=>b.addEventListener("click",()=>selectHero(+b.dataset.hero)));
document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));
document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));
document.querySelectorAll("[data-emotion]").forEach(b=>b.addEventListener("click",()=>emotion(b.dataset.emotion)));
$("applyLook").addEventListener("click",applyLook);$("speak").addEventListener("click",()=>speak($("dialogue").value.trim()||"Namaste dost!"));
$("voice").addEventListener("click",()=>{voice=!voice;$("voice").textContent=voice?"🔊 Voice: On":"🔇 Voice: Off";msg(voice?"Voice enabled.":"Voice disabled.")});
$("conversation").addEventListener("click",()=>{const old=selected;selected=0;speak("Hello dost! Aaj kya karein?");heroes[0].action="talk";setTimeout(()=>{selected=1;heroes[1].action="talk";speak("Chalo ek naya adventure karte hain!")},2300);setTimeout(()=>selectHero(old),4700)});
$("auto").addEventListener("click",()=>{auto=!auto;$("auto").textContent=auto?"⏸ Auto walk: On":"▶ Auto walk: Off";msg(auto?"Automatic walk started.":"Automatic walk paused.")});
$("resetCamera").addEventListener("click",()=>{follow=false;$("follow").textContent="👁 Follow: Off";camera.position.set(18,14,25);camera.lookAt(0,0,0)});
$("follow").addEventListener("click",()=>{follow=!follow;$("follow").textContent=follow?"👁 Follow: On":"👁 Follow: Off"});
$("movie").addEventListener("click",()=>{movie=!movie;camera.fov=movie?34:48;camera.updateProjectionMatrix();camera.position.set(movie?13:18,movie?10:14,movie?34:25);camera.lookAt(0,0,0);$("cameraLabel").textContent=movie?"🎬 Movie Camera":"🎥 Studio Camera"});
$("record").addEventListener("click",startRecording);$("stopRecord").addEventListener("click",stopRecording);
try{init()}catch(e){console.error(e);$("loading").textContent="3D engine failed: "+e.message;$("status").textContent="Engine error"}

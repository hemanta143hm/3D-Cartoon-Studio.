import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
const $=id=>document.getElementById(id),stage=$("stage");
let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder=null,recStream=null,chunks=[],timer=null,recording=false;
let importedRoot=null, importedMixer=null, importedClips=[], importedActive=false;
let joystickX=0,joystickY=0,joystickRun=false,joystickPointer=null;

const GOOGLE_CLIENT_ID = "155339545430-bk24304fppv153s7hsdemnmcbns55dh2.apps.googleusercontent.com";
let driveAccessToken = null;
let driveFolderId = null;
let currentCharacterFile = null;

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
function makeHero(x,shirt,skin,hair,style="boy"){
 const root=group(scene,x,0,0),body=group(root,0,1.1,0);
 const girl=style==="girl";
 const toon=c=>new THREE.MeshToonMaterial({color:c});

 function part(p,g,c,x=0,y=0,z=0,tag=""){
  const o=new THREE.Mesh(g,toon(c));
  o.position.set(x,y,z);
  o.castShadow=true;
  o.receiveShadow=true;
  if(tag)o.userData.part=tag;
  p.add(o);
  return o;
 }
 function ball(p,x,y,z,sx,sy,sz,c,tag=""){
  const o=part(p,new THREE.SphereGeometry(1,32,24),c,x,y,z,tag);
  o.scale.set(sx,sy,sz);
  return o;
 }
 function capsule(p,x,y,z,r,len,c,tag=""){
  return part(p,new THREE.CapsuleGeometry(r,len,8,16),c,x,y,z,tag);
 }

 const blush="#f39a9e";
 const white="#fffaf7";

 // Cute chibi body
 const torso=ball(body,0,-.20,0,.39,.48,.30,shirt,"shirt");
 ball(body,0,-.25,.012,.365,.30,.305,shirt,"shirt");
 part(body,new THREE.CylinderGeometry(.12,.14,.20,24),skin,0,.25,0,"skin");

 // Big anime face
 const head=ball(body,0,.91,0,.57,.61,.49,skin,"skin");

 for(const side of [-1,1]){
  ball(body,side*.555,.91,-.005,.105,.145,.095,skin,"skin");
  ball(body,side*.59,.91,.065,.042,.075,.025,"#d98b91");
 }

 // Anime hairstyle
 const haircap=ball(body,0,1.34,-.045,.565,.35,.49,hair,"hair");
 haircap.scale.y=.82;

 ball(body,-.34,1.25,.30,.23,.22,.22,hair,"hair");
 ball(body,.02,1.30,.36,.25,.24,.20,hair,"hair");
 ball(body,.32,1.24,.30,.22,.22,.22,hair,"hair");

 if(girl){
  // Girl hairstyle with ponytail and side locks
  ball(body,-.49,.91,.015,.13,.34,.16,hair,"hair");
  ball(body,.49,.92,.015,.13,.34,.16,hair,"hair");
  const pony=ball(body,.42,1.37,-.36,.20,.36,.19,hair,"hair");
  pony.rotation.z=-.42;
  ball(body,.18,1.49,.22,.19,.16,.18,hair,"hair");
 }else{
  // Boy hairstyle
  ball(body,-.19,1.48,.25,.19,.20,.20,hair,"hair");
  ball(body,.08,1.52,.25,.20,.20,.20,hair,"hair");
  ball(body,.32,1.43,.22,.18,.17,.18,hair,"hair");
 }

 // Large sparkling eyes
 const eyes=[],brows=[];

 for(const side of [-1,1]){
  ball(body,side*.225,.99,.421,.158,.192,.070,white);

  const iris=ball(
   body,side*.225,.975,.481,
   .102,.132,.040,
   girl?"#6b91d8":"#5797c8"
  );

  ball(body,side*.225,.965,.512,.060,.091,.025,"#17243c");
  ball(body,side*.19,.915,.534,.026,.035,.012,"#ffffff");
  ball(body,side*.255,1.025,.532,.014,.018,.009,"#ffffff");

  eyes.push(iris);

  const brow=part(
   body,new THREE.CapsuleGeometry(.025,.13,4,10),
   hair,side*.225,1.225,.43,"hair"
  );
  brow.rotation.z=side*.12;
  brows.push(brow);

  // Cute pink cheeks
  ball(body,side*.355,.78,.385,.115,.065,.025,blush);

  if(girl){
   const lash=part(
    body,new THREE.CapsuleGeometry(.012,.075,3,8),
    "#342535",side*.365,1.10,.47
   );
   lash.rotation.z=side*.55;
  }
 }

 // Nose and mouth
 ball(body,0,.865,.492,.060,.075,.055,skin,"skin");

 const mouth=ball(body,0,.685,.455,.055,.018,.012,"#75443f");
 mouth.scale.set(.055,.012,.012);

 // Collar and buttons
 const collar=part(
  body,new THREE.TorusGeometry(.145,.025,8,24),
  girl?"#fff0f5":"#f7e9d8",0,.245,.035
 );
 collar.rotation.x=Math.PI/2;

 for(let j=0;j<2;j++){
  ball(body,0,-.08-j*.13,.305,.018,.018,.012,"#ffe19a");
 }

 // Arms and hands
 const arms=[],elbows=[],wrists=[];

 for(let i=0;i<2;i++){
  const side=i===0?-1:1;
  const shoulder=group(body,side*.39,.02,0);
  arms.push(shoulder);

  ball(shoulder,0,-.07,0,.13,.14,.13,shirt,"shirt");
  const sleeve=capsule(shoulder,0,-.21,0,.095,.17,shirt,"shirt");
  sleeve.rotation.z=side*.08;

  const elbow=group(shoulder,0,-.34,0);
  elbows.push(elbow);
  ball(elbow,0,0,0,.083,.083,.083,skin,"skin");
  capsule(elbow,0,-.13,0,.075,.15,skin,"skin");

  const wrist=group(elbow,0,-.27,0);
  wrists.push(wrist);
  ball(wrist,0,-.055,.015,.09,.105,.085,skin,"skin");

  for(let f=0;f<4;f++){
   const finger=group(wrist,(f-1.5)*.043,-.13,.055);
   capsule(finger,0,-.035,0,.019,.045,skin,"skin");
  }
  const thumb=ball(wrist,side*.09,-.075,.075,.035,.07,.035,skin,"skin");
  thumb.rotation.z=-side*.45;
 }

 // Legs and shoes
 const legs=[],knees=[],ankles=[];

 for(let i=0;i<2;i++){
  const side=i===0?-1:1;
  const hip=group(root,side*.17,.66,0);
  legs.push(hip);

  const pants=girl?"#f6a9c4":"#3d527d";
  const shoes=girl?"#f7e8f0":"#34405b";

  capsule(hip,0,-.16,0,.105,.22,pants);
  ball(hip,0,-.32,0,.105,.075,.105,pants);

  const knee=group(hip,0,-.34,0);
  knees.push(knee);
  ball(knee,0,0,0,.085,.085,.085,pants);
  capsule(knee,0,-.14,0,.082,.16,pants);

  const ankle=group(knee,0,-.29,0);
  ankles.push(ankle);
  ball(ankle,0,0,0,.075,.075,.075,pants);
  ball(ankle,0,-.035,.105,.145,.085,.22,shoes);
  ball(ankle,0,-.015,.275,.095,.03,.045,girl?"#f4a8c5":"#d5e4f5");
 }

 if(girl){
  const skirt=part(
   body,new THREE.CylinderGeometry(.34,.48,.25,24,1),
   shirt,0,-.43,0,"shirt"
  );
  skirt.rotation.y=Math.PI/12;
 }

 const shadow=mesh(
  root,new THREE.CircleGeometry(.62,32),
  "#58764b",0,.015,0
 );
 shadow.rotation.x=-Math.PI/2;

 return {
  root,body,torso,head,haircap,mouth,eyes,brows,
  arms,elbows,wrists,legs,knees,ankles,
  action:"idle",t:0,emotion:"happy",
  talkUntil:0,base:{shirt,skin,hair},style
 };
}

function decorateCharacter(h,name){
 const b=h.body;
 const M=c=>new THREE.MeshToonMaterial({color:c});

 function part(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const o=new THREE.Mesh(g,M(c));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  o.receiveShadow=true;
  b.add(o);
  return o;
 }
 function box(x,y,z,w,ht,d,c){
  return part(new THREE.BoxGeometry(w,ht,d),c,x,y,z);
 }
 function ball(x,y,z,sx,sy,sz,c){
  return part(new THREE.SphereGeometry(1,24,16),c,x,y,z,sx,sy,sz);
 }
 function cone(x,y,z,r,ht,c){
  return part(new THREE.ConeGeometry(r,ht,8),c,x,y,z);
 }
 function ring(x,y,z,r,t,c){
  return part(new THREE.TorusGeometry(r,t,8,24),c,x,y,z);
 }

 const gold="#f7c948", white="#fffaf7";
 const dark="#292638", silver="#aebbc5";

 // Different face proportions
 const faceShapes={
  "Chotu":[.88,.91,.95],
  "Dadaji":[1.08,1.04,1],
  "Robo":[1.02,1.02,.95],
  "King Rey":[1.05,1.10,1],
  "Fufu":[1.08,.94,1.05],
  "Luma":[.96,1.08,1]
 };
 if(faceShapes[name]){
  const a=faceShapes[name];
  h.head.scale.set(
   h.head.scale.x*a[0],
   h.head.scale.y*a[1],
   h.head.scale.z*a[2]
  );
 }

 const eyeColors={
  "Luma":"#a56de2",
  "Robo":"#39e8ff",
  "Kaito":"#e8e8ff",
  "Queen Mira":"#a75bd1",
  "Fufu":"#d88928"
 };
 if(eyeColors[name]){
  h.eyes.forEach(e=>e.material.color.set(eyeColors[name]));
 }

 // DOCTOR TARA
 if(name==="Dr Tara"){
  box(-.18,-.18,.29,.18,.53,.075,white);
  box(.18,-.18,.29,.18,.53,.075,white);
  box(0,-.18,.34,.08,.48,.025,"#dce9f2");
  const st=ring(0,-.10,.405,.115,.018,"#344e68");
  st.rotation.z=Math.PI/2;
  ball(0,-.30,.41,.045,.045,.025,silver);
  box(.27,.02,.36,.10,.12,.035,"#4f9bda");
  ball(.20,1.48,-.12,.15,.15,.15,h.base.hair);
  h.root.scale.set(1.02,1.04,1.02);
 }

 // POLICE / GUARD VEER
 if(name==="Veer"){
  box(0,-.20,.32,.72,.15,.06,"#182f43");
  box(0,-.04,.35,.16,.17,.04,gold);
  const cap=part(new THREE.CylinderGeometry(.37,.39,.12,24),"#183c4a",0,1.52,0);
  ball(0,1.58,.02,.32,.08,.32,"#183c4a");
  ball(0,1.52,.39,.07,.07,.025,gold);
  box(0,-.46,.31,.65,.08,.04,"#172d39");
 }

 // KING REY
 if(name==="King Rey"){
  box(0,-.20,.32,.70,.56,.09,"#a72e43");
  box(0,-.45,.37,.70,.08,.06,gold);
  part(new THREE.CylinderGeometry(.30,.34,.13,24),gold,0,1.53,0);
  for(let i=-2;i<=2;i++){
   cone(i*.12,1.70,.01,.10,.28,gold);
  }
  ball(0,1.78,.02,.07,.07,.07,"#e84d62");
  ball(-.27,-.05,.38,.07,.07,.04,gold);
  ball(.27,-.05,.38,.07,.07,.04,gold);
  h.root.scale.y=1.08;
 }

 // QUEEN MIRA
 if(name==="Queen Mira"){
  box(0,-.30,.32,.72,.48,.09,"#a84385");
  box(0,-.53,.32,.86,.18,.10,"#d96aab");
  part(new THREE.CylinderGeometry(.29,.34,.12,24),gold,0,1.53,0);
  for(let i=-1;i<=1;i++){
   cone(i*.17,1.68,.01,.11,.25,gold);
  }
  ball(0,1.76,.03,.065,.07,.06,"#f7d45b");
  ring(0,-.02,.39,.15,.025,gold);
  ball(-.32,.13,.32,.08,.09,.06,gold);
  ball(.32,.13,.32,.08,.09,.06,gold);
 }

 // ROBOT
 if(name==="Robo"){
  box(0,-.20,.33,.58,.47,.10,"#78939d");
  box(0,-.20,.39,.34,.22,.035,"#243c4b");
  ball(-.15,.99,.47,.10,.09,.045,"#40edff");
  ball(.15,.99,.47,.10,.09,.045,"#40edff");
  box(0,.70,.48,.25,.045,.035,"#263a49");
  cone(0,1.68,0,.09,.30,"#8deaff");
  ball(0,1.84,0,.08,.08,.08,"#42e8ff");
  ball(-.43,-.05,0,.15,.18,.15,silver);
  ball(.43,-.05,0,.15,.18,.15,silver);
  h.root.scale.set(1.08,1.08,1.08);
 }

 // NINJA KAITO
 if(name==="Kaito"){
  box(0,.74,.49,.48,.17,.07,"#161923");
  box(0,1.30,.44,.78,.09,.07,"#b52f42");
  ball(.31,1.31,.47,.06,.06,.05,gold);
  box(-.25,-.15,.32,.16,.38,.07,"#20232c");
  box(.25,-.15,.32,.16,.38,.07,"#20232c");
  box(0,-.50,.32,.58,.09,.07,"#b52f42");
  h.root.scale.set(.98,1.03,.98);
 }

 // FOX FUFU
 if(name==="Fufu"){
  cone(-.34,1.57,0,.19,.52,"#b65c23");
  cone(.34,1.57,0,.19,.52,"#b65c23");
  cone(-.34,1.58,.10,.10,.30,"#f4b5a0");
  cone(.34,1.58,.10,.10,.30,"#f4b5a0");
  ball(0,.77,.49,.19,.13,.13,"#fff0db");
  ball(0,.80,.60,.055,.045,.04,"#34252b");
  const tail=ball(0,-.39,-.48,.16,.40,.16,"#d97b2c");
  tail.rotation.x=-.65;
  ball(0,-.65,-.63,.17,.15,.17,"#fff1db");
  h.root.scale.set(1.04,1.04,1.04);
 }

 // DADAJI
 if(name==="Dadaji"){
  ball(-.12,.76,.49,.14,.055,.07,"#eeeeee");
  ball(.12,.76,.49,.14,.055,.07,"#eeeeee");
  for(const x of [-.22,.22]){
   ring(x,1.0,.48,.12,.014,"#554b42");
  }
  box(0,1.0,.47,.12,.025,.025,"#554b42");
  h.root.scale.set(1.08,1.04,1.05);
 }

 // ARJUN - HERO ARMOUR
 if(name==="Arjun"){
  box(0,-.18,.34,.66,.48,.08,"#a52b36");
  for(const x of [-.39,.39]){
   ball(x,.02,0,.16,.18,.17,"#b8c4d0");
  }
  box(0,-.47,.34,.65,.09,.06,gold);
  ball(0,-.12,.41,.10,.11,.05,gold);
 }

 // ZAYAN - DARK ADVENTURE ARMOUR
 if(name==="Zayan"){
  box(0,-.17,.34,.68,.43,.08,"#34204f");
  box(0,-.44,.35,.65,.09,.06,"#8d62c7");
  for(const x of [-.39,.39]){
   ball(x,.01,0,.15,.16,.15,"#554075");
  }
 }

 // AIRA - HEROINE OUTFIT
 if(name==="Aira"){
  box(0,-.22,.32,.68,.44,.08,"#9f1730");
  box(0,-.49,.32,.78,.12,.08,"#e6a2b0");
  ball(0,.04,.39,.10,.10,.05,gold);
  ring(0,-.04,.40,.13,.018,gold);
 }

 // LUMA - FAIRY
 if(name==="Luma"){
  ball(-.48,.02,-.16,.30,.43,.07,"#d8c6ff");
  ball(.48,.02,-.16,.30,.43,.07,"#d8c6ff");
  ball(-.48,.02,-.22,.19,.30,.04,"#f5d8ff");
  ball(.48,.02,-.22,.19,.30,.04,"#f5d8ff");
  ball(0,1.52,.02,.10,.10,.10,"#f7dc69");
  h.root.scale.set(.96,1.05,.96);
 }

 // STUDENT BACKPACKS
 if(["Anaya","Rohan","Kiara","Nisha","Dev","Chotu"].includes(name)){
  box(0,-.10,-.35,.40,.42,.20,
   name==="Chotu"?"#f08b35":"#344e85");
  ball(0,-.10,-.46,.09,.09,.04,gold);
  box(0,-.46,.31,.55,.07,.04,"#f3d48b");
 }

 // MOTHER
 if(name==="Mother"){
  ring(0,.04,.37,.14,.025,"#e8b95c");
  ball(0,.04,.38,.06,.06,.035,"#e8b95c");
  box(0,-.48,.30,.75,.12,.05,"#f4a6bd");
 }

 // FATHER
 if(name==="Father"){
  box(0,-.46,.31,.65,.09,.06,"#243c58");
  ring(-.22,1.0,.47,.11,.014,"#4b5362");
  ring(.22,1.0,.47,.11,.014,"#4b5362");
  box(0,1.0,.47,.12,.02,.02,"#4b5362");
 }

 // ROHAN GLASSES
 if(name==="Rohan"){
  ring(-.22,1.0,.48,.12,.014,dark);
  ring(.22,1.0,.48,.12,.014,dark);
  box(0,1.0,.48,.13,.025,.02,dark);
 }

 // NISHA HAIR CLIP
 if(name==="Nisha"){
  ball(.42,1.34,.24,.10,.07,.05,"#f8d45c");
  ball(.42,1.34,.24,.045,.045,.035,"#fff0c0");
 }

 // DEV - TECH STUDENT
 if(name==="Dev"){
  box(0,-.17,.35,.55,.35,.07,"#365d82");
  box(0,-.16,.40,.22,.13,.025,"#9bd4ed");
  box(0,-.48,.31,.60,.08,.05,"#243b55");
 }

 // KIARA - BOW
 if(name==="Kiara"){
  ball(-.42,1.37,.20,.13,.09,.07,"#ef659f");
  ball(-.28,1.37,.20,.13,.09,.07,"#ef659f");
  ball(-.35,1.37,.26,.06,.06,.04,gold);
 }

 // FATHER AND MOTHER GET UNIQUE BODY PROPORTIONS
 if(name==="Father") h.root.scale.set(1.08,1.05,1.08);
 if(name==="Mother") h.root.scale.set(1.02,1.04,1.02);
}

function resize(){if(!renderer||recording)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color("#94c9ee");scene.fog=new THREE.Fog("#94c9ee",95,190);camera=new THREE.PerspectiveCamera(46,16/9,.1,250);camera.position.set(18,13,25);renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.appendChild(renderer.domElement);scene.add(new THREE.HemisphereLight("#eaf7ff","#68794c",2.0));const sun=new THREE.DirectionalLight("#fff0d5",2.6);sun.position.set(-22,32,16);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;scene.add(sun);
scene.userData.worlds={village:buildWorld("village"),city:buildWorld("city"),beach:buildWorld("beach")};scene.userData.worlds.city.visible=false;scene.userData.worlds.beach.visible=false;heroes=[
makeHero(-3.0,"#ff9b62","#f3c5a4","#593b35","boy"),
makeHero(-1.0,"#82b9f2","#e9b99a","#49352b","boy"),
makeHero(1.0,"#f28eb5","#f5c9b5","#57364b","girl"),
makeHero(3.0,"#a78be8","#dca987","#3d2c3e","girl")
];

const extraCharacters=[
["Arjun","#e63946","#e9b99a","#20243a","boy"],
["Anaya","#277da1","#f5c9b5","#174a78","girl"],
["Rohan","#43aa8b","#e9b99a","#382d25","boy"],
["Kiara","#f9c74f","#f5c9b5","#6a356e","girl"],
["Zayan","#533483","#dca987","#171525","boy"],
["Luma","#b8a1ff","#ffe0d6","#f4a7d8","girl"],
["Dadaji","#a9a9a9","#dca987","#eeeeee","boy"],
["Mother","#e76f9a","#f5c9b5","#40243c","girl"],
["Father","#457b9d","#dca987","#342b28","boy"],
["Chotu","#f4d35e","#f3c5a4","#754c24","boy"],
["Nisha","#ff8fab","#f5c9b5","#35204a","girl"],
["Dev","#577590","#e9b99a","#252b3a","boy"],
["Dr Tara","#f1f5f9","#f5c9b5","#55334c","girl"],
["Veer","#264653","#dca987","#252525","boy"],
["King Rey","#d4a017","#e9b99a","#38251b","boy"],
["Queen Mira","#b565a7","#f5c9b5","#402044","girl"],
["Robo","#a8dadc","#d9e5e8","#52666b","boy"],
["Kaito","#343a40","#e9b99a","#151515","boy"],
["Aira","#c1121f","#f5c9b5","#39243b","girl"],
["Fufu","#e9a23b","#f7d6ad","#a64b20","boy"]
];

extraCharacters.forEach((c,i)=>{
 const x=((i%5)-2)*2.4;
 const z= -5-Math.floor(i/5)*2.2;
 const h=makeHero(x,c[1],c[2],c[3],c[4]);
 h.name=c[0];
 decorateCharacter(h,c[0]);
 h.root.position.z=z;
 heroes.push(h);
});

heroes.forEach(h=>{h.onMap=false;h.root.visible=false;});
heroes[0].onMap=true;
heroes[0].root.visible=true;
selected=0;
renderMapCharacters();
updateCharacterStore();
setupJoystick();clock=new THREE.Clock();resize();new ResizeObserver(resize).observe(stage);gestures();$("loading").remove();$("status").textContent="● Studio ready";animate()}
function gestures(){let down=false,moved=false,lastX=0,lastY=0,pinchStart=0;const ray=new THREE.Raycaster(),p=new THREE.Vector2();renderer.domElement.addEventListener("pointerdown",e=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener("pointermove",e=>{if(!down)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;lastX=e.clientX;lastY=e.clientY;camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.008);camera.position.y=THREE.MathUtils.clamp(camera.position.y+dy*.035,3,42);camera.lookAt(0,0,0)});renderer.domElement.addEventListener("pointerup",e=>{down=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();p.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(p,camera);const hits=ray.intersectObjects(heroes.filter(h=>h.onMap).map(h=>h.root),true);if(hits.length){let o=hits[0].object;while(o&&!heroes.some(h=>h.root===o))o=o.parent;let n=heroes.findIndex(h=>h.root===o);if(n>=0)selectHero(n)}});renderer.domElement.addEventListener("wheel",e=>zoom(e.deltaY>0?1.09:.92),{passive:true});
let lastDist=0;renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2){lastDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}},{passive:true});renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(lastDist)zoom(d>lastDist?.97:1.03);lastDist=d}},{passive:true})}
function zoom(f){camera.position.multiplyScalar(f);camera.position.clampLength(7,100);camera.lookAt(0,0,0)}
function msg(t){$("message").textContent=t}

function renderMapCharacters(){
 const box=$("mapCharacters");
 if(!box)return;
 const active=heroes.filter(h=>h.onMap);
 if(!active.length){
  box.innerHTML="<p>No characters on map. Add characters from Store.</p>";
  return;
 }
 box.innerHTML=active.map(h=>{
  const i=heroes.indexOf(h);
  return `<div class="map-character-row">
   <button class="map-hero ${i===selected?"active":""}" data-map-hero="${i}">${h.name||"Hero "+(i+1)}</button>
   <button class="remove-map-hero" data-remove-hero="${i}" title="Remove from map">✕</button>
  </div>`;
 }).join("");
}

function addHeroToMap(i){
 const h=heroes[i];
 if(!h)return;
 if(!h.onMap){
  h.onMap=true;
  h.root.visible=true;
  const count=heroes.filter(x=>x.onMap).length-1;
  h.root.position.set((count%4-1.5)*2.4,0,-Math.floor(count/4)*2.4);
  msg((h.name||"Character")+" added to map.");
 }else{
  msg((h.name||"Character")+" is already on map.");
 }
 selectHero(i);
 renderMapCharacters();
 updateCharacterStore();
}

function updateCharacterStore(){
 document.querySelectorAll("#characterStore .hero").forEach(b=>{
  const i=Number(b.dataset.hero);
  const h=heroes[i];
  if(!h)return;
  const name=h.name||"Hero "+(i+1);
  b.textContent=h.onMap?"✓ "+name+" (On Map)":"＋ "+name+" (Add)";
  b.classList.toggle("on-map",!!h.onMap);
 });
}

function removeHeroFromMap(i){
 const h=heroes[i];
 if(!h)return;
 h.onMap=false;
 h.root.visible=false;
 if(selected===i){
  const next=heroes.findIndex(x=>x.onMap);
  selected=-1;
  if(next>=0)selectHero(next);
  else msg("Map empty. Add a character from Store.");
 }
 renderMapCharacters();
 updateCharacterStore();
}

function selectHero(i){
 const h=heroes[i];
 if(!h||!h.onMap)return;
 if(importedRoot){importedRoot.visible=false;importedActive=false}
 selected=i;
 renderMapCharacters();
 $("shirt").value=h.base.shirt;
 $("skin").value=h.base.skin;
 $("hair").value=h.base.hair;
 msg(`${h.name||"Hero "+(i+1)} selected.`);
}
function action(a){
 if(!importedActive&&(selected<0||!heroes[selected]?.onMap)){msg("Pehle Map se character select karo.");return;}
 if(importedActive && importedMixer){
  const words={
   walk:["walk","walking"],run:["run","running"],dance:["dance","dancing"],
   clap:["clap","clapping"],jump:["jump","jumping"],wave:["wave","waving"],
   talk:["talk","speak","talking"],laugh:["laugh","laughing"],
   cheer:["cheer","victory"],bow:["bow","greeting"],idle:["idle","stand"]
  };
  const terms=words[a]||[a];
  const clip=importedClips.find(c=>terms.some(w=>c.name.toLowerCase().includes(w)));
  importedMixer.stopAllAction();
  if(clip){
   importedMixer.clipAction(clip).reset().fadeIn(.2).play();
   msg("Imported character animation: "+clip.name);
  }else{
   msg("Is model mein "+a+" animation nahi hai. Aisa animation wala rigged GLB model import karo.");
  }
  return;
 }
 const h=heroes[selected];h.action=a;h.t=0;
 msg(`Hero ${selected+1}: ${a.toUpperCase()}`);
 if(a==="talk")speak("Namaste dost! Kya haal hai?");
 if(a==="laugh")speak("Hahaha! Bahut maza aaya!");
}


// Google Drive Character Library
function driveStatus(message) {
  $("driveStatus").textContent = message;
}

function driveRequest(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: "Bearer " + driveAccessToken
    }
  });
}

function getDriveToken() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("Google sign-in library load nahi hui. Refresh karo."));
      return;
    }

    const client = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: response => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }

        driveAccessToken = response.access_token;
        $("driveUpload").disabled = !currentCharacterFile;
        $("driveRefresh").disabled = false;
        resolve(driveAccessToken);
      }
    });

    client.requestAccessToken({
      prompt: driveAccessToken ? "" : "consent"
    });
  });
}

async function ensureDriveFolder() {
  if (driveFolderId) return driveFolderId;

  const q = encodeURIComponent(
    "name='3D-Cartoon-Studio' and mimeType='application/vnd.google-apps.folder' and trashed=false"
  );

  const found = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?q=" +
    q + "&fields=files(id,name)"
  );

  if (!found.ok) {
    throw new Error("Drive folder search failed: " + await found.text());
  }

  const data = await found.json();

  if (data.files?.length) {
    driveFolderId = data.files[0].id;
    return driveFolderId;
  }

  const made = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?fields=id",
    {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        name: "3D-Cartoon-Studio",
        mimeType: "application/vnd.google-apps.folder"
      })
    }
  );

  if (!made.ok) {
    throw new Error("Drive folder create failed: " + await made.text());
  }

  driveFolderId = (await made.json()).id;
  return driveFolderId;
}

async function refreshDriveCharacters() {
  const folder = await ensureDriveFolder();

  const q = encodeURIComponent(
    "'" + folder + "' in parents and trashed=false"
  );

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?q=" +
    q + "&fields=files(id,name,mimeType,size)&pageSize=100&orderBy=name"
  );

  if (!response.ok) {
    throw new Error("Library load failed: " + await response.text());
  }

  const data = await response.json();
  const select = $("driveCharacters");

  select.replaceChildren();

  if (!data.files?.length) {
    select.add(new Option("No saved characters yet", ""));
    $("driveLoad").disabled = true;
    $("driveDelete").disabled = true;
    return;
  }

  data.files.forEach(file => {
    select.add(new Option(file.name, file.id));
  });

  $("driveLoad").disabled = false;
  $("driveDelete").disabled = false;
}

async function uploadCharacterToDrive() {
  if (!driveAccessToken) await getDriveToken();

  if (!currentCharacterFile) {
    throw new Error("Pehle GLB/GLTF character import karo.");
  }

  const folder = await ensureDriveFolder();
  const file = currentCharacterFile;

  const metadata = {
    name: file.name,
    mimeType: file.type || "model/gltf-binary",
    parents: [folder]
  };

  const boundary = "----3DStudioBoundary";

  const body = new Blob([
    "--" + boundary + "\r\n" +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata) + "\r\n" +

    "--" + boundary + "\r\n" +
    "Content-Type: " + (file.type || "application/octet-stream") +
    "\r\n\r\n",

    file,

    "\r\n--" + boundary + "--"
  ]);

  const response = await driveRequest(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name",
    {
      method: "POST",
      headers: {
        "Content-Type": "multipart/related; boundary=" + boundary
      },
      body
    }
  );

  if (!response.ok) {
    throw new Error("Upload failed: " + await response.text());
  }

  const saved = await response.json();

  await refreshDriveCharacters();

  driveStatus("Saved successfully: " + saved.name);
}

async function loadCharacterFromDrive() {
  const id = $("driveCharacters").value;

  if (!id) throw new Error("Character select karo.");

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files/" +
    encodeURIComponent(id) + "?alt=media"
  );

  if (!response.ok) {
    throw new Error("Download failed: " + await response.text());
  }

  const blob = await response.blob();

  const name =
    $("driveCharacters").selectedOptions[0]?.textContent ||
    "DriveCharacter.glb";

  const file = new File([blob], name, {
    type: name.toLowerCase().endsWith(".gltf")
      ? "model/gltf+json"
      : "model/gltf-binary"
  });

  importAnimeCharacter(file);
}

async function deleteDriveCharacter() {
  const id = $("driveCharacters").value;

  if (!id) throw new Error("Character select karo.");

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files/" +
    encodeURIComponent(id),
    {method: "DELETE"}
  );

  if (!response.ok && response.status !== 204) {
    throw new Error("Delete failed: " + await response.text());
  }

  await refreshDriveCharacters();
  driveStatus("Character deleted from Drive.");
}

function bindDriveButton(id, task) {
  $(id).addEventListener("click", async () => {
    try {
      driveStatus("Please wait...");
      await task();
    } catch (error) {
      console.error(error);
      driveStatus(error.message);
    }
  });
}

bindDriveButton("driveConnect", async () => {
  await getDriveToken();
  await refreshDriveCharacters();
  $("driveConnect").textContent = "Google Drive Connected";
  driveStatus("Drive connected successfully.");
});

bindDriveButton("driveUpload", uploadCharacterToDrive);

bindDriveButton("driveRefresh", async () => {
  await refreshDriveCharacters();
  driveStatus("Library refreshed.");
});

bindDriveButton("driveLoad", loadCharacterFromDrive);

bindDriveButton("driveDelete", async () => {
  if (!confirm("Selected character permanently delete karein?")) return;
  await deleteDriveCharacter();
});

function importAnimeCharacter(file){
 if(!file)return;
 currentCharacterFile = file;
 $("driveUpload").disabled = !driveAccessToken;

 if(!/\.(glb|gltf)$/i.test(file.name)){
  msg("Sirf .glb ya .gltf 3D model select karo.");
  return;
 }
 const status=$("modelStatus");
 status.textContent="Loading "+file.name+" ...";
 const url=URL.createObjectURL(file);
 const loader=new GLTFLoader();

 loader.load(url,gltf=>{
  URL.revokeObjectURL(url);
  try{
   if(importedRoot){
    scene.remove(importedRoot);
    importedMixer=null;
    importedClips=[];
   }
   const wrapper=new THREE.Group();
   const model=gltf.scene;
   wrapper.add(model);
   scene.add(wrapper);

   model.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(model);
   const size=bounds.getSize(new THREE.Vector3());
   const center=bounds.getCenter(new THREE.Vector3());

   if(!Number.isFinite(size.y)||size.y<.01){
    throw new Error("Model ka size invalid hai.");
   }

   const scale=2.65/size.y;
   model.scale.setScalar(scale);
   model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   wrapper.position.copy(heroes[selected].root.position);
   wrapper.rotation.y=heroes[selected].root.rotation.y;

   heroes.forEach(h=>h.root.visible=false);
   importedRoot=wrapper;
   importedRoot.visible=true;
   importedActive=true;

   importedClips=gltf.animations||[];
   importedMixer=importedClips.length?new THREE.AnimationMixer(model):null;

   const names=importedClips.map(c=>c.name).filter(Boolean);
   status.textContent="Loaded: "+file.name+" | Animations: "+names.length;
   msg(names.length
    ?"Anime-human model loaded. Animation clips: "+names.join(", ")
    :"Model loaded, lekin isme animation clips nahi hain.");

   if(importedMixer){
    const idle=importedClips.find(c=>/idle|stand/i.test(c.name))||importedClips[0];
    importedMixer.clipAction(idle).play();
   }
  }catch(err){
   console.error(err);
   status.textContent="Model setup failed: "+err.message;
   msg("Model setup error: "+err.message);
  }
 },undefined,error=>{
  URL.revokeObjectURL(url);
  console.error(error);
  status.textContent="Model load failed.";
  msg("GLB load nahi hua. Valid GLB file try karo.");
 });
}
function speak(text){if(selected<0||!heroes[selected]?.onMap)return;const h=heroes[selected];h.talkUntil=performance.now()+Math.max(1700,text.length*65);h.action="talk";msg(text);if(voice&&"speechSynthesis"in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="hi-IN";speechSynthesis.speak(u)}}
function emotion(e){if(selected<0||!heroes[selected]?.onMap){msg("Pehle Map se character select karo.");return;}const h=heroes[selected];h.emotion=e;h.mouth.material.color.set(e==="angry"?"#8d2525":e==="sad"?"#4776a8":"#6f302c");h.mouth.scale.y=e==="surprised"?.045:e==="happy"?.018:.012;h.eyes.forEach(o=>o.scale.y=e==="sad"?.7:1);msg(`Expression: ${e}`)}
function move(d){
 if(selected<0||!heroes[selected]?.onMap){msg("Pehle Map se character select karo.");return;}const h=heroes[selected],s=2.4;h.action="walk";if(d==="forward")h.root.position.z-=s;if(d==="back")h.root.position.z+=s;if(d==="left")h.root.position.x-=s;if(d==="right")h.root.position.x+=s;h.root.rotation.y=({forward:0,back:Math.PI,left:Math.PI/2,right:-Math.PI/2})[d];h.root.position.x=THREE.MathUtils.clamp(h.root.position.x,-50,50);h.root.position.z=THREE.MathUtils.clamp(h.root.position.z,-50,50)}

function setupJoystick(){
 const base=$("moveJoystick"),knob=$("joystickKnob"),run=$("joystickRun");
 if(!base||!knob||!run)return;

 const reset=()=>{
  joystickX=0;joystickY=0;joystickPointer=null;
  knob.style.transform="translate(0px,0px)";
  if(selected>=0&&heroes[selected]?.onMap){
   const h=heroes[selected];
   if(h.action==="walk"||h.action==="run")h.action="idle";
  }
 };

 base.addEventListener("pointerdown",e=>{
  if(selected<0||!heroes[selected]?.onMap){
   msg("Pehle Map se character select karo.");return;
  }
  joystickPointer=e.pointerId;
  base.setPointerCapture(e.pointerId);
  updateStick(e);
 });
 base.addEventListener("pointermove",e=>{
  if(e.pointerId===joystickPointer)updateStick(e);
 });
 base.addEventListener("pointerup",e=>{
  if(e.pointerId===joystickPointer)reset();
 });
 base.addEventListener("pointercancel",reset);
 base.addEventListener("lostpointercapture",reset);

 function updateStick(e){
  const r=base.getBoundingClientRect();
  let dx=e.clientX-(r.left+r.width/2);
  let dy=e.clientY-(r.top+r.height/2);
  const max=43,len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  joystickX=dx/max;
  joystickY=dy/max;
  knob.style.transform=`translate(${dx}px,${dy}px)`;
 }

 run.addEventListener("click",()=>{
  joystickRun=!joystickRun;
  run.textContent=joystickRun?"🏃 Run: On":"🚶 Run: Off";
  run.classList.toggle("active",joystickRun);
 });
}

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),now=performance.now();if(importedMixer&&importedActive)importedMixer.update(dt);
if((Math.abs(joystickX)>.08||Math.abs(joystickY)>.08)&&selected>=0&&heroes[selected]?.onMap){
 const h=heroes[selected];
 const speed=joystickRun?5.2:2.6;
 h.action=joystickRun?"run":"walk";
 h.root.position.x=THREE.MathUtils.clamp(h.root.position.x+joystickX*speed*dt,-50,50);
 h.root.position.z=THREE.MathUtils.clamp(h.root.position.z+joystickY*speed*dt,-50,50);
 h.root.rotation.y=Math.atan2(-joystickX,-joystickY)+Math.PI;
}
heroes.forEach((h,i)=>{h.t+=dt;const t=h.t;if(auto&&i===selected&&h.onMap){h.action="walk";h.root.position.x=Math.sin(t*.45+i*Math.PI)*8+(i?3:-3);h.root.position.z=Math.cos(t*.45+i*Math.PI)*7}
h.legs.forEach(l=>l.rotation.set(0,0,0));
h.knees.forEach(l=>l.rotation.set(0,0,0));
h.ankles.forEach(l=>l.rotation.set(0,0,0));
h.arms.forEach(a=>a.rotation.set(0,0,0));
h.elbows.forEach(a=>a.rotation.set(0,0,0));
h.wrists.forEach(a=>a.rotation.set(0,0,0));
h.body.rotation.set(0,0,0);h.body.position.set(0,1.1,0);h.root.position.y=0;h.root.rotation.z=0;h.mouth.scale.y=h.emotion==="surprised"?.045:.012;const walking=h.action==="walk"||h.action==="run",speed=h.action==="run"?8.5:5.2;
if(walking){
 const stride=t*speed;
 h.legs.forEach((l,j)=>{
  const phase=stride+j*Math.PI;
  const swing=Math.sin(phase);
  l.rotation.x=swing*(h.action==="run"?.78:.55);
  h.knees[j].rotation.x=Math.max(0,-swing)*(h.action==="run"?1.05:.72);
  h.ankles[j].rotation.x=-h.knees[j].rotation.x*.32-swing*.12;
 });
 h.arms.forEach((a,j)=>{
  const swing=Math.sin(stride+j*Math.PI);
  a.rotation.x=-swing*(h.action==="run"?.72:.48);
  h.elbows[j].rotation.x=Math.max(0,swing)*.35;
  h.wrists[j].rotation.z=Math.sin(stride+j*Math.PI)*.08;
 });
 h.body.rotation.x=h.action==="run"?.10:.035;
 h.root.position.y=Math.abs(Math.sin(stride))*(h.action==="run"?.13:.07);
}
else if(h.action==="dance"){
 h.root.rotation.y=Math.sin(t*3.5)*.38;
 h.body.rotation.z=Math.sin(t*7)*.09;
 h.arms.forEach((a,j)=>{
  a.rotation.z=(j?1:-1)*(1.0+Math.sin(t*8)*.22);
  a.rotation.x=Math.sin(t*6+j*Math.PI)*.35;
  h.elbows[j].rotation.x=-.35+Math.sin(t*8+j*Math.PI)*.25;
 });
 h.legs.forEach((l,j)=>{
  l.rotation.x=Math.sin(t*8+j*Math.PI)*.48;
  h.knees[j].rotation.x=Math.max(0,Math.sin(t*8+j*Math.PI))*.65;
 });
 h.root.position.y=Math.abs(Math.sin(t*8))*.14;
}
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
if(h.talkUntil>now)h.mouth.scale.y=.035});if(follow&&selected>=0&&heroes[selected]?.onMap){const p=heroes[selected].root.position;camera.lookAt(p.x,1,p.z)}renderer.render(scene,camera)}
function setWorld(w){world=w;Object.entries(scene.userData.worlds).forEach(([k,g])=>g.visible=k===w);scene.background.set(w==="beach"?"#8bd5ed":"#94c9ee");$("worldLabel").textContent=({village:"🌳 Story Village",city:"🏙️ Cartoon City",beach:"🏖️ Sunny Beach"})[w];document.querySelectorAll("[data-world]").forEach(b=>b.classList.toggle("active",b.dataset.world===w));camera.position.set(18,13,25);camera.lookAt(0,0,0)}
function applyLook(){const h=heroes[selected],shirt=$("shirt").value,skin=$("skin").value,hair=$("hair").value;h.body.traverse(o=>{if(o.isMesh&&o.userData.part==="shirt")o.material.color.set(shirt);if(o.isMesh&&o.userData.part==="skin")o.material.color.set(skin);if(o.isMesh&&o.userData.part==="hair")o.material.color.set(hair)});h.head.material.color.set(skin);h.base={shirt,skin,hair};msg("Character appearance updated.")}
function startRecording(){if(!renderer.domElement.captureStream||!window.MediaRecorder){msg("Recording supported nahi hai. Latest Chrome try karo.");return}try{const width=Number($("recordQuality").value),height=Math.round(width*9/16);recording=true;renderer.setPixelRatio(1);renderer.setSize(width,height,false);camera.aspect=16/9;camera.updateProjectionMatrix();const stream=renderer.domElement.captureStream(30);recStream=stream;const mime=["video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:width>=1920?12000000:width>=1280?8000000:5000000}:undefined);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`cartoon-studio-${width}x${height}.webm`;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);recStream?.getTracks().forEach(t=>t.stop());recording=false;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));resize();msg("16:9 video saved. Check your Downloads folder.")};recorder.start(1000);let start=Date.now();$("record").disabled=true;$("stopRecord").disabled=false;timer=setInterval(()=>{let s=Math.floor((Date.now()-start)/1000);$("timer").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},500);msg(`Recording ${width}x${height} at 30 FPS…`)}catch(e){recording=false;resize();msg("Recording error: "+e.message)}}
function stopRecording(){if(recorder&&recorder.state!=="inactive")recorder.stop();clearInterval(timer);$("record").disabled=false;$("stopRecord").disabled=true;$("timer").textContent="00:00"}
document.querySelectorAll("[data-world]").forEach(b=>b.addEventListener("click",()=>setWorld(b.dataset.world)));document.querySelectorAll("#characterStore .hero").forEach(b=>b.addEventListener("click",()=>addHeroToMap(+b.dataset.hero)));
$("mapCharacters").addEventListener("click",e=>{
 const select=e.target.closest("[data-map-hero]");
 const remove=e.target.closest("[data-remove-hero]");
 if(select)selectHero(Number(select.dataset.mapHero));
 if(remove)removeHeroFromMap(Number(remove.dataset.removeHero));
});document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>action(b.dataset.action)));document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("click",()=>move(b.dataset.move)));document.querySelectorAll("[data-emotion]").forEach(b=>b.addEventListener("click",()=>emotion(b.dataset.emotion)));
$("importCharacter").addEventListener("click",()=>$("characterFile").click());
$("characterFile").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];
 if(file)importAnimeCharacter(file);
 e.target.value="";
});
$("applyLook").addEventListener("click",applyLook);$("speak").addEventListener("click",()=>speak($("dialogue").value.trim()||"Namaste dost!"));$("voice").addEventListener("click",()=>{voice=!voice;$("voice").textContent=voice?"🔊 Voice: On":"🔇 Voice: Off";msg(voice?"Voice enabled.":"Voice disabled.")});
$("conversation").addEventListener("click",()=>{const old=selected;selected=0;speak("Hello dost! Aaj kya karein?");setTimeout(()=>{selected=1;speak("Chalo ek naya adventure karte hain!")},2300);setTimeout(()=>selectHero(old),4700)});
$("auto").addEventListener("click",()=>{auto=!auto;$("auto").textContent=auto?"⏸ Auto walk: On":"▶ Auto walk: Off";msg(auto?"Automatic walk started.":"Automatic walk paused.")});
$("resetCamera").addEventListener("click",()=>{follow=false;$("follow").textContent="👁 Follow: Off";camera.position.set(18,13,25);camera.lookAt(0,0,0)});$("follow").addEventListener("click",()=>{follow=!follow;$("follow").textContent=follow?"👁 Follow: On":"👁 Follow: Off"});
$("movie").addEventListener("click",()=>{movie=!movie;camera.fov=movie?34:46;camera.updateProjectionMatrix();camera.position.set(movie?13:18,movie?10:13,movie?34:25);camera.lookAt(0,0,0);$("cameraLabel").textContent=movie?"🎬 Cinematic Camera":"🎥 Camera 1"});
$("zoomIn").addEventListener("click",()=>zoom(.86));$("zoomOut").addEventListener("click",()=>zoom(1.16));$("record").addEventListener("click",startRecording);$("stopRecord").addEventListener("click",stopRecording);
try{init()}catch(e){console.error(e);$("loading").textContent="3D engine failed: "+e.message;$("status").textContent="Engine error"}

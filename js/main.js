import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";
const $=id=>document.getElementById(id),stage=$("stage");
let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder=null,recStream=null,chunks=[],timer=null,recording=false;
let importedRoot=null, importedMixer=null, importedClips=[], importedActive=false;
let joystickX=0,joystickY=0,joystickRun=false,joystickPointer=null;
let continuousMove=false;
let followOffset=new THREE.Vector3(42,30,55),farFollow=false;
const WORLD_LIMIT=330;
const CHARACTER_SPAWN_SPACING=16;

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
function tree(p,x,z,s=1){
 const t=group(p,x,0,z);

 // Six distinct upright cartoon-jungle tree silhouettes.
 const seed=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453);
 const v=Math.floor(seed)%6;
 const widths=[1.12,1.28,.98,1.18,1.34,1.05];
 const heights=[1.12,1.05,1.2,1.28,1.08,1.16];
 t.scale.set(widths[v]*s*1.12,heights[v]*s*1.12,widths[v]*s*1.12);

 // Register actual canopy landing positions for village birds.
 if(p.userData?.villageTreePerches){
  const sx=widths[v]*s*1.12;
  const sy=heights[v]*s*1.12;
  const sz=widths[v]*s*1.12;
  for(const [lx,ly,lz] of [
   [0,3.55,0],[-.72,3.25,.35],[.72,3.25,-.35],
   [.25,3.85,.35],[-.35,3.45,-.65]
  ]){
   p.userData.villageTreePerches.push({
    x:x+lx*sx,y:ly*sy,z:z+lz*sz
   });
  }
 }

 const trunk="#80502f";
 const bark="#93603a";
 const trunkHeights=[2.75,3.05,2.65,3.2,2.85,2.95];
 const h=trunkHeights[v];

 // Trunk bottom is slightly below the soil surface.
 cyl(t,0,(h-.12)/2,0,.18,.27,h+.12,trunk);

 // Thick roots spread from inside the trunk and disappear into the soil.
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7;
  const A=new THREE.Vector3(0,.16,0);
  const B=new THREE.Vector3(Math.cos(a)*(.48+(i%2)*.12),-.28,
                            Math.sin(a)*(.48+(i%2)*.12));
  const d=B.clone().sub(A);
  const root=mesh(t,
   new THREE.CylinderGeometry(.035,.17,d.length(),10),
   bark,0,0,0);
  root.position.copy(A.clone().add(B).multiplyScalar(.5));
  root.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
 }

 // Connected branch segments; each tree has a different branch arrangement.
 function branch(points,r){
  for(let j=0;j<points.length-1;j++){
   const A=new THREE.Vector3(...points[j]);
   const B=new THREE.Vector3(...points[j+1]);
   const d=B.clone().sub(A);
   const part=mesh(t,
    new THREE.CylinderGeometry(r*.68,r,d.length(),10),
    bark,0,0,0);
   part.position.copy(A.clone().add(B).multiplyScalar(.5));
   part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  }
 }

 const branchSets=[
  [[-1,0],[1,0],[0,1],[0,-1],[-.7,-.7],[.7,.7]],
  [[-1.1,0],[1.1,0],[-.5,1],[.5,-1],[-.8,-.5],[.8,.5]],
  [[-.8,0],[.8,0],[0,1.1],[0,-1.1],[-1,-.5],[1,.5]],
  [[-1,0],[1,0],[0,.8],[0,-.8],[-.6,-1],[.6,1]],
  [[-1.2,0],[1.2,0],[-.6,.8],[.6,-.8],[-.8,-.6],[.8,.6]],
  [[-.9,0],[.9,0],[0,1],[0,-1],[-.7,-.7],[.7,.7]]
 ];

 const dirs=branchSets[v];
 for(let i=0;i<dirs.length;i++){
  const [dx,dz]=dirs[i];
  const bend=Math.sin(i*1.8+v)*.24;
  const startY=h*(.48+(i%3)*.09);
  branch([
   [0,startY,0],
   [dx*.38,startY+.35,dz*.38],
   [dx*.76+bend,startY+.62,dz*.76],
   [dx*1.08+bend,h+.05,dz*1.08]
  ],.15);
 }

 const green=[
  "#348d35","#43a63b","#58b947",
  "#72c94c","#2f7d32","#8acb52"
 ];

 // Six different canopy layouts: round, wide, tall, layered and umbrella-like.
 const profiles=[
  [[0,3.05,0,1.15,.82,1.08],[-.72,2.85,0,.78,.72,.8],[.72,2.85,0,.78,.72,.8],[0,3.62,0,.82,.72,.82]],
  [[0,3.15,0,1.05,1.12,1.02],[-.65,2.75,0,.72,.72,.72],[.65,2.75,0,.72,.72,.72],[0,3.95,0,.72,.75,.72]],
  [[0,2.95,0,1.42,.72,1.25],[-.92,3.05,0,.72,.68,.75],[.92,3.05,0,.72,.68,.75],[0,3.45,0,.88,.65,.85]],
  [[0,3.15,0,1.05,.92,1.05],[-.82,2.8,0,.7,.7,.72],[.82,2.8,0,.7,.7,.72],[0,3.85,0,.72,.72,.72]],
  [[0,3.05,0,1.48,.78,1.35],[-1.02,2.85,0,.72,.68,.75],[1.02,2.85,0,.72,.68,.75],[0,3.55,0,.9,.7,.9]],
  [[0,3.2,0,1.08,1.0,1.08],[-.72,2.75,0,.72,.7,.72],[.72,2.75,0,.72,.7,.72],[0,4.0,0,.68,.68,.68]]
 ];

 const canopy=group(t,0,0,0);
 for(let i=0;i<profiles[v].length;i++){
  const [cx,cy,cz,rx,ry,rz]=profiles[v][i];
  const leaf=mesh(canopy,
   new THREE.SphereGeometry(1,16,14),
   green[(i+v)%green.length],cx,cy,cz);
  leaf.scale.set(rx,ry,rz);
 }

 // Extra overlapping leaf puffs give every canopy a soft cartoon finish.
 const puffCount=[10,8,12,9,11,10][v];
 for(let i=0;i<puffCount;i++){
  const a=i*Math.PI*2/puffCount+v*.27;
  const radius=[1.02,.92,1.18,.98,1.22,1.0][v];
  const leaf=mesh(canopy,
   new THREE.SphereGeometry(1,12,10),
   green[(i+v+2)%green.length],
   Math.cos(a)*radius,
   3.0+(i%3)*.16,
   Math.sin(a)*radius);
  leaf.scale.set(.46+(i%2)*.08,.45+(i%3)*.06,.46);
 }

 return t;
}
function house(p,x,z,wall,roof){
 const h=group(p,x,0,z);
 const style=Math.abs(Math.floor(x*7+z*11))%4;
 const trim=["#f2d49a","#e7b66e","#f0d7b0","#d8b58a"][style];
 const wood=["#68402b","#75452d","#593b2b","#805035"][style];
 const roofEdge=["#b97843","#8c4d32","#a65c3d","#76503a"][style];

 // Traditional village house with a raised stone foundation.
 box(h,0,1.05,0,3.8,2.1,3.5,wall);
 box(h,0,.13,0,3.98,.26,3.68,"#927653");
 box(h,0,2.12,0,4.12,.13,3.82,roofEdge);

 // Timber corner supports and decorative wall bands.
 for(const sx of [-1,1]){
  box(h,sx*1.82,1.08,1.79,.12,1.95,.12,wood);
  box(h,sx*1.82,1.08,-1.79,.12,1.95,.12,wood);
 }
 box(h,0,.34,1.79,3.65,.10,.08,trim);
 box(h,0,1.92,1.79,3.65,.10,.08,trim);

 // Large sloping roof with ridge decoration.
 const r=mesh(h,new THREE.ConeGeometry(
  style===2?3.0:2.85,style===0?1.85:1.75,4
 ),roof,0,2.98,0);
 r.rotation.y=Math.PI/4;
 box(h,0,3.82,0,2.35,.13,.20,roofEdge);
 for(const sx of [-1,1]){
  sphere(h,sx*1.18,3.83,0,.12,trim);
 }

 // Different roof-edge details for each house.
 if(style===0){
  for(let i=0;i<7;i++){
   box(h,-1.55+i*.52,2.23,1.82,.38,.07,.12,"#c99a52");
  }
  box(h,0,2.27,1.9,3.9,.12,.16,"#d3a65f");
 }else if(style===1){
  for(let i=0;i<5;i++){
   box(h,-1.55+i*.78,2.25,1.83,.55,.08,.12,"#d28b55");
  }
 }else if(style===2){
  box(h,0,2.30,1.91,4.05,.16,.18,"#b96b43");
  box(h,0,2.30,-1.91,4.05,.16,.18,"#b96b43");
 }else{
  box(h,0,2.28,1.91,3.9,.12,.16,"#876044");
  for(const sx of [-1,1]){
   box(h,sx*1.55,2.34,1.9,.10,.20,.12,trim);
  }
 }

 // Detailed wooden entrance door.
 box(h,0,.76,1.805,1.02,1.48,.13,"#d2a36b");
 box(h,0,.76,1.89,.78,1.30,.10,wood);
 box(h,0,.76,1.95,.57,1.08,.035,"#96603b");
 for(const yy of [.38,.72,1.06]){
  box(h,0,yy,1.975,.52,.035,.025,"#c18a55");
 }
 sphere(h,.23,.73,2.0,.055,"#e8bd55");

 // Framed windows with colourful glass and wooden shutters.
 for(const sx of [-1.15,1.15]){
  box(h,sx,1.35,1.805,.78,.78,.13,wood);
  box(h,sx,1.35,1.89,.60,.60,.07,
      style===3?"#b8d9df":"#9ed4df");
  box(h,sx,1.35,1.94,.07,.68,.05,trim);
  box(h,sx,1.35,1.94,.68,.07,.05,trim);
  for(const side of [-1,1]){
   box(h,sx+side*.43,1.35,1.87,.12,.78,.12,
       side===-1?"#98613d":"#805035");
  }
 }

 // Small front veranda with wooden pillars.
 box(h,0,.16,2.35,3.45,.20,1.15,"#b9956a");
 box(h,0,2.16,2.45,3.65,.16,1.25,roofEdge);
 for(const sx of [-1.48,1.48]){
  box(h,sx,1.12,2.76,.13,1.95,.13,wood);
  box(h,sx,2.12,2.76,.24,.12,.24,trim);
  box(h,sx,.18,2.76,.32,.12,.32,"#927653");
 }

 // Front steps and doorstep.
 box(h,0,.10,2.98,1.65,.18,.55,"#c4a27a");
 box(h,0,.035,3.30,1.95,.07,.42,"#d6bd91");

 // Earthen flower pots.
 for(const sx of [-1.75,1.75]){
  cyl(h,sx,.19,2.20,.19,.25,.34,"#a85f3e");
  sphere(h,sx,.39,2.20,.20,
         sx<0?"#4b9b45":"#68aa48");
  sphere(h,sx-.10,.48,2.20,.09,"#f5c65b");
 }


 // Traditional decorative toran above the entrance.
 box(h,0,1.76,2.00,1.18,.075,.07,"#d6a34e");
 for(let i=0;i<7;i++){
  const tx=-.53+i*.177;
  sphere(h,tx,1.68,2.04,.065,
   i%2===0?"#4d963f":"#d5a34e");
 }
 for(const sx of [-.48,.48]){
  sphere(h,sx,1.57,2.05,.075,"#d94e43");
 }

 // Colourful traditional wall-art panels beside the windows.
 for(const sx of [-1.68,1.68]){
  box(h,sx,1.12,1.88,.30,.48,.055,trim);
  sphere(h,sx,1.15,1.93,.105,
   style===0?"#b94f3c":style===1?"#3e8750":"#bd6545");
  sphere(h,sx,1.15,1.99,.045,"#f5d58b");
  for(const side of [-1,1]){
   sphere(h,sx+side*.09,1.15,1.96,.045,"#f4d28a");
  }
 }

 // Small flower ledges below the front windows.
 for(const sx of [-1.15,1.15]){
  box(h,sx,.91,2.00,.78,.10,.28,wood);
  for(let i=0;i<3;i++){
   const fx=sx-.22+i*.22;
   sphere(h,fx,1.03,2.08,.09,
    i===1?"#e7a6c7":"#70a94d");
   sphere(h,fx,1.10,2.08,.045,
    i===1?"#f4d36b":"#f0a4a0");
  }
 }

 // Painted traditional border patterns on the front wall.
 for(let i=0;i<9;i++){
  const px=-1.52+i*.38;
  sphere(h,px,1.99,1.86,.045,
   i%2===0?"#e9c77e":"#a84f3c");
 }

 // Decorative rangoli at the front doorstep.
 const rangoli=group(h,0,.055,3.66);
 const base=mesh(rangoli,new THREE.CylinderGeometry(
  .62,.62,.025,32),"#d7c5a0",0,0,0);
 base.castShadow=false;
 sphere(rangoli,0,.035,0,.20,"#d45b45");
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const petal=sphere(rangoli,
   Math.cos(a)*.34,.045,Math.sin(a)*.34,.13,
   i%2===0?"#e7b64e":"#4c9860");
  petal.scale.set(1,.22,.62);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  sphere(rangoli,Math.cos(a)*.52,.035,
   Math.sin(a)*.52,.035,"#f6e7c2");
 }

 // Small traditional hanging lamps under the veranda roof.
 for(const sx of [-1.12,1.12]){
  cyl(h,sx,1.88,2.72,.055,.075,.16,"#b77a36");
  sphere(h,sx,1.76,2.72,.075,"#f1c45e");
  box(h,sx,2.02,2.72,.025,.18,.025,wood);
 }

 // Traditional attic vent and wall ornament.
 box(h,0,2.02,1.82,.42,.25,.07,wood);
 box(h,0,2.02,1.87,.25,.10,.035,trim);

 return h;
}

function createVillageNature(root){
 // Performance mode: keep the tree system separate; skip optional wildlife,
 // grass tufts and flower meshes.
 root.userData.natureTreePerches=[];
 root.userData.natureBirds=[];
 root.userData.naturePlants=[];
 root.userData.natureActors=[];
 root.userData.natureDeer=[];
 root.userData.natureTigers=[];
 root.userData.natureButterflies=[];
 return;

 const rand=(a,b)=>a+Math.random()*(b-a);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const plants=[];
 const actors=[];
 const butterflies=[];
 const green=["#55a843","#70bd48","#398e3b","#8acb52"];
 const flowerColors=["#ff79ad","#ffd45c","#b994ff","#ff8b67","#ffffff"];

 // Low-poly grass tufts.
 for(let i=0;i<240;i++){
  const spot=randomVillageNatureSpot(true);
  let x=spot.x,z=spot.z;
  const tuft=group(root,x,.015,z);
  for(let j=0;j<3;j++){
   const blade=mesh(tuft,new THREE.ConeGeometry(.055,rand(.24,.40),5),
    pick(green),rand(-.12,.12),rand(.10,.17),rand(-.12,.12));
   blade.rotation.z=rand(-.28,.28);
   blade.castShadow=false;
   blade.receiveShadow=false;
  }
  plants.push({root:tuft,phase:rand(0,6),amount:rand(.025,.075)});
 }

 // Colorful flowers with stems, petals and golden centres.
 for(let i=0;i<70;i++){
  const spot=randomVillageNatureSpot(true);
  let x=spot.x,z=spot.z;
  const flower=group(root,x,0,z);
  const height=rand(.25,.43);
  const stem=mesh(flower,new THREE.CylinderGeometry(.018,.025,height,6),
   "#398b43",0,height/2,0);
  stem.castShadow=false;
  const head=group(flower,0,height,0);
  const color=pick(flowerColors);
  for(let j=0;j<5;j++){
   const a=j*Math.PI*2/5;
   const petal=mesh(head,new THREE.SphereGeometry(.075,10,8),
    color,Math.cos(a)*.075,.015,Math.sin(a)*.075);
   petal.scale.set(1,.65,1);
   petal.castShadow=false;
  }
  const center=mesh(head,new THREE.SphereGeometry(.045,10,8),
   "#ffdc55",0,.035,0);
  center.castShadow=false;
  plants.push({root:flower,phase:rand(0,6),amount:.045});
 }

 // Cute cartoon monkeys and dogs.
 function makeAnimal(kind,x,z){
  const animal=group(root,x,0,z);
  const monkey=kind==="monkey";
  const brown=monkey?"#985a36":pick(["#d69a58","#f0d6a6","#77716c"]);
  const dark=monkey?"#70412e":"#694b35";
  const legs=[];

  const body=mesh(animal,new THREE.SphereGeometry(1,14,12),
   brown,0,monkey?.48:.27,0);
  body.scale.set(monkey?.22:.30,monkey?.30:.19,monkey?.19:.22);

  const head=group(animal,0,monkey?.78:.48,monkey?.12:.13);
  mesh(head,new THREE.SphereGeometry(1,16,12),
   brown,0,0,0).scale.set(monkey?.21:.19,monkey?.20:.17,monkey?.18:.17);

  const muzzle=mesh(head,new THREE.SphereGeometry(1,12,10),
   monkey?"#d6a17b":"#f4e4ca",0,-.065,.145);
  muzzle.scale.set(.12,.085,.075);

  for(const side of [-1,1]){
   const eye=mesh(head,new THREE.SphereGeometry(.035,10,8),
    "#ffffff",side*.075,.045,.15);
   const pupil=mesh(head,new THREE.SphereGeometry(.019,8,8),
    "#20202a",side*.075,.045,.18);
   if(monkey){
    const ear=mesh(head,new THREE.SphereGeometry(.09,10,8),
     brown,side*.20,.035,0);
    ear.scale.set(1,1.1,.55);
   }else{
    const ear=mesh(head,new THREE.SphereGeometry(.09,10,8),
     dark,side*.12,.15,0);
    ear.scale.set(.65,1.5,.6);
   }
  }

  for(let side of [-1,1]){
   const leg=group(animal,side*(monkey?.12:.19),monkey?.30:.17,0);
   legs.push(leg);
   const foot=mesh(leg,new THREE.SphereGeometry(1,10,8),
    dark,0,-.12,.035);
   foot.scale.set(.075,.13,.10);
   if(monkey){
    const arm=mesh(animal,new THREE.CapsuleGeometry(.045,.22,4,8),
     brown,side*.24,.48,.02);
    arm.rotation.z=side*.55;
   }
  }

  const tail=group(animal,0,monkey?.43:.30,-.17);
  const tailMesh=mesh(tail,new THREE.TorusGeometry(
   monkey?.17:.13,.035,6,12,Math.PI*1.65),dark,0,0,-.10);
  tailMesh.rotation.x=Math.PI/2;
  tail.rotation.x=monkey?.3:-.25;

  const nose=mesh(head,new THREE.SphereGeometry(.035,8,8),
   "#40302c",0,-.015,.21);

  animal.position.set(x,0,z);
  actors.push({
   root:animal,kind,legs,tail,phase:rand(0,6),
   speed:monkey?1.8:1.5,
   target:new THREE.Vector3(x,0,z),
   timer:rand(1,4),pause:0
  });
 }

 for(const kind of ["monkey","monkey","dog","dog"]){
  const spot=randomVillageNatureSpot(false);
  makeAnimal(kind,spot.x,spot.z);
 }


 // Deer herd: detailed cartoon bodies, antlers and four animated legs.
 const deerActors=[];
 const deerColours=["#bd8953","#d49b61","#c28a50","#e0b47b","#a97849"];

 function makeDeer(x,z,i){
  const animal=group(root,x,0,z);
  const coat=deerColours[i%deerColours.length];
  const legs=[];

  const body=mesh(animal,new THREE.SphereGeometry(1,20,16),
   coat,0,.78,0);
  body.scale.set(.34,.39,.68);

  const chest=mesh(animal,new THREE.SphereGeometry(.29,16,12),
   coat,0,.88,.39);
  chest.scale.set(.85,1.2,.85);

  const neck=mesh(animal,new THREE.SphereGeometry(.22,16,12),
   coat,0,1.02,.53);
  neck.scale.set(.8,1.55,.85);
  neck.rotation.x=-.28;

  const head=group(animal,0,1.36,.72);
  mesh(head,new THREE.SphereGeometry(.22,18,14),
   coat,0,0,.08).scale.set(.85,.9,1.15);

  const muzzle=mesh(head,new THREE.SphereGeometry(.13,14,10),
   "#e9c49c",0,-.09,.24);
  muzzle.scale.set(.8,.65,1);

  sphere(head,0,-.035,.35,.045,"#35251d");

  for(const side of [-1,1]){
   const eye=mesh(head,new THREE.SphereGeometry(.035,10,8),
    "#ffffff",side*.13,.055,.20);
   sphere(head,side*.14,.055,.228,.019,"#201712");

   const ear=mesh(head,new THREE.SphereGeometry(.085,12,8),
    coat,side*.19,.12,-.01);
   ear.scale.set(.55,1.65,.48);
   ear.rotation.z=side*-.3;

   if(i%3!==0){
    const antler=group(head,side*.105,.17,-.005);
    const base=mesh(antler,new THREE.CylinderGeometry(.018,.028,.22,7),
     "#e8d6b6",0,.11,0);
    base.rotation.z=side*-.18;
    const tine1=mesh(antler,new THREE.CylinderGeometry(.012,.019,.13,6),
     "#e8d6b6",side*.045,.19,0);
    tine1.rotation.z=side*-.65;
    const tine2=mesh(antler,new THREE.CylinderGeometry(.01,.016,.11,6),
     "#e8d6b6",side*-.025,.25,0);
    tine2.rotation.z=side*.45;
   }
  }

  for(const xSide of [-1,1]){
   for(const zSide of [-1,1]){
    const leg=group(animal,xSide*.19,.62,zSide*.43);
    const limb=mesh(leg,new THREE.CylinderGeometry(.055,.038,.48,9),
     coat,0,-.22,0);
    limb.rotation.x=-.05;
    sphere(leg,0,-.46,.045,.065,"#49372a");
    legs.push(leg);
   }
  }

  const tail=group(animal,0,.92,-.61);
  const tailMesh=mesh(tail,new THREE.ConeGeometry(.075,.22,8),
   "#f0dfc9",0,.08,-.08);
  tailMesh.rotation.x=-.65;

  // Small white spots on the back.
  for(let k=0;k<5;k++){
   const spot=mesh(animal,new THREE.SphereGeometry(.035,8,6),
    "#f4e4c8",-.20+(k%2)*.12,1.08,-.28+Math.floor(k/2)*.18);
   spot.scale.set(1,.45,1);
  }

  animal.position.set(x,0,z);
  deerActors.push({
   root:animal,legs,tail,phase:Math.random()*6,
   target:new THREE.Vector3(x,0,z),
   fleeing:false,fleeTimer:0
  });
 }

 for(let i=0;i<18;i++){
  const spot=randomVillageNatureSpot(true);
  makeDeer(spot.x,spot.z,i);
 }

 // Two striped cartoon tigers with articulated legs and tails.
 const tigerActors=[];

 function makeTiger(x,z,index){
  const tiger=group(root,x,0,z);
  const legs=[];
  const orange="#ed9635";
  const black="#28201d";
  const cream="#f5dfbd";

  const body=mesh(tiger,new THREE.SphereGeometry(1,24,18),
   orange,0,.55,0);
  body.scale.set(.48,.43,.85);

  // Distinct dark tiger stripes on both flanks.
  for(const side of [-1,1]){
   for(let k=0;k<5;k++){
    const stripe=mesh(tiger,new THREE.BoxGeometry(.035,.30,.09),
     black,side*.445,.59,-.52+k*.25);
    stripe.rotation.z=(k%2?-.20:.20)*side;
    stripe.rotation.x=(k%2?.18:-.18);
   }
  }

  const chest=mesh(tiger,new THREE.SphereGeometry(.31,16,12),
   orange,0,.65,.59);
  chest.scale.set(1,.95,.85);

  const head=group(tiger,0,.83,.77);
  mesh(head,new THREE.SphereGeometry(.29,20,16),
   orange,0,0,.04);

  const muzzle=mesh(head,new THREE.SphereGeometry(.17,14,12),
   cream,0,-.13,.23);
  muzzle.scale.set(1,.65,.9);

  sphere(head,0,-.08,.37,.045,black);

  for(const side of [-1,1]){
   const ear=mesh(head,new THREE.SphereGeometry(.10,12,10),
    orange,side*.20,.22,-.04);
   ear.scale.set(.85,1,.55);
   sphere(head,side*.105,.055,.27,.045,"#f8e6c9");
   sphere(head,side*.11,.055,.30,.022,"#201713");
   const cheek=mesh(head,new THREE.SphereGeometry(.12,12,10),
    cream,side*.15,-.10,.16);
   cheek.scale.set(1,.7,.7);
  }

  // Four strong animated legs.
  for(const side of [-1,1]){
   for(const front of [-1,1]){
    const leg=group(tiger,side*.29,.43,front*.48);
    mesh(leg,new THREE.CylinderGeometry(.095,.075,.39,10),
     orange,0,-.17,0);
    sphere(leg,0,-.38,.055,.105,cream);
    legs.push(leg);
   }
  }

  const tail=group(tiger,0,.66,-.76);
  for(let k=0;k<4;k++){
   const segment=mesh(tail,new THREE.CylinderGeometry(
    .045-k*.006,.055-k*.006,.20,8),
    k%2===0?orange:black,0,0,-.10-k*.17);
   segment.rotation.x=-.65;
  }

  tiger.position.set(x,0,z);
  tigerActors.push({
   root:tiger,legs,tail,phase:Math.random()*6,
   state:"rest",timer:Math.random()*5+2,
   prey:null,chaseTime:0
  });
 }

 for(let i=0;i<2;i++){
  const spot=randomVillageNatureSpot(true);
  makeTiger(spot.x,spot.z,i);
 }

 // Butterflies with individually animated wings.
 const wingColors=["#ff79b7","#72c7ff","#ffd65e","#b99aff","#ff986e"];
 for(let i=0;i<6;i++){
  const spot=randomVillageNatureSpot(false);
  const butterfly=group(root,spot.x,rand(.32,.55),spot.z);
  const color=pick(wingColors);
  const body=mesh(butterfly,new THREE.CapsuleGeometry(.018,.12,3,6),
   "#493b48",0,0,0);
  const wings=[];
  for(const side of [-1,1]){
   const pivot=group(butterfly,side*.025,.025,0);
   const wing=mesh(pivot,new THREE.SphereGeometry(1,10,8),
    color,side*.085,0,0);
   wing.scale.set(.105,.025,.13);
   wings.push({pivot,side});
  }
  const next=randomVillageNatureSpot(false);
  const target=new THREE.Vector3(next.x,rand(1.1,2.2),next.z);
  butterflies.push({
   root:butterfly,wings,target,
   timer:rand(1,4),phase:rand(0,6),
   speed:rand(.7,1.2)
  });
 }


 // Fifteen colourful village birds with individual designs.
 const birds=[];
 const birdColours=[
  ["#ff5c68","#ffd45c"],["#38bdf8","#ffffff"],
  ["#a78bfa","#f9a8d4"],["#34d399","#fef08a"],
  ["#fb923c","#fff7ed"],["#f472b6","#c4b5fd"],
  ["#facc15","#2563eb"],["#60a5fa","#fda4af"],
  ["#c084fc","#fde68a"],["#4ade80","#fb7185"],
  ["#f87171","#93c5fd"],["#eab308","#a7f3d0"],
  ["#818cf8","#fbcfe8"],["#2dd4bf","#fed7aa"],
  ["#f9a8d4","#86efac"]
 ];

 // Temporary spawn perch; replaced with real tree branches after scene construction.
 const treePerches=[{x:0,y:3.4,z:0}];

 for(let i=0;i<15;i++){
  const colours=birdColours[i];
  const perch=treePerches[i%treePerches.length];
  const bird=group(root,perch.x,perch.y,perch.z);

  const body=mesh(bird,new THREE.SphereGeometry(.22,14,12),
   colours[0],0,0,0);
  body.scale.set(.85,.85,1.25);

  const head=mesh(bird,new THREE.SphereGeometry(.145,14,12),
   colours[0],0,.13,.22);

  const eyeMat="#20202a";
  for(const side of [-1,1]){
   mesh(bird,new THREE.SphereGeometry(.025,8,8),
    "#ffffff",side*.075,.17,.32);
   mesh(bird,new THREE.SphereGeometry(.013,8,8),
    eyeMat,side*.083,.17,.34);
  }

  const beak=mesh(bird,new THREE.ConeGeometry(.075,.19,5),
   "#ffb52e",0,.105,.43);
  beak.rotation.x=Math.PI/2;

  const wings=[];
  for(const side of [-1,1]){
   const pivot=group(bird,side*.14,.055,-.015);
   const wing=mesh(pivot,new THREE.SphereGeometry(1,12,10),
    colours[1],side*.16,0,0);
   wing.scale.set(.23,.045,.32);
   wings.push({pivot,side});
  }

  for(let j=0;j<3;j++){
   const feather=mesh(bird,new THREE.ConeGeometry(.055,.28,5),
    colours[1],(j-1)*.09,-.015,-.27-j*.045);
   feather.rotation.x=-Math.PI/2;
   feather.rotation.z=(j-1)*.25;
  }

  const legs=[];
  for(const side of [-1,1]){
   const leg=mesh(bird,new THREE.CylinderGeometry(.012,.016,.13,6),
    "#a85c32",side*.07,-.19,.02);
   legs.push(leg);
  }

  const next=randomVillageNatureSpot(false);
  birds.push({
   root:bird,wings,legs,
   phase:rand(0,6),
   target:new THREE.Vector3(perch.x,perch.y,perch.z),
   speed:rand(7,10),
   state:"tree",
   landType:"tree",
   timer:rand(8,18),
   colourIndex:i
  });
 }
 root.userData.natureTreePerches=treePerches;
 root.userData.natureBirds=birds;

 root.userData.naturePlants=plants;
 root.userData.natureActors=actors;
 root.userData.natureDeer=deerActors;
 root.userData.natureTigers=tigerActors;
 root.userData.natureButterflies=butterflies;
 [...actors,...deerActors,...tigerActors,...butterflies,...birds]
  .forEach(item=>{if(item.root)item.root.visible=false;});
}

const natureAnimationState={
 plants:false,birds:false,butterflies:false,
 deer:false,tigers:false,pets:false,clouds:false
};

function updateVillageNature(dt,now){
 const root=scene?.userData?.worlds?.village;
 if(!root)return;
 const data=root.userData;
 if(!data.natureActors)return;

 dt=Math.min(Math.max(dt,0),.05);
 const t=now*.001;

 if(natureAnimationState.plants)(data.naturePlants||[]).forEach(p=>{
  p.root.rotation.z=Math.sin(t*1.7+p.phase)*p.amount;
  p.root.rotation.x=Math.sin(t*1.15+p.phase*1.4)*p.amount*.22;
 });

 const perches=data.natureTreePerches||[];
 // Tigers alternate between stalking, chasing and resting.
 if(natureAnimationState.tigers)(data.natureTigers||[]).forEach(tiger=>{
  tiger.phase+=dt;
  tiger.timer-=dt;

  if(tiger.state==="rest"&&tiger.timer<=0&&data.natureDeer.length){
   let nearest=null;
   let best=Infinity;
   for(const deer of data.natureDeer){
    const d=tiger.root.position.distanceTo(deer.root.position);
    if(d<best){best=d;nearest=deer;}
   }
   tiger.prey=nearest;
   tiger.state="chase";
   tiger.chaseTime=randNature(5,9);
  }

  if(tiger.state==="chase"){
   tiger.chaseTime-=dt;
   const prey=tiger.prey;

   if(!prey||tiger.chaseTime<=0){
    tiger.state="rest";
    tiger.timer=randNature(4,9);
    tiger.prey=null;
   }else{
    const dx=prey.root.position.x-tiger.root.position.x;
    const dz=prey.root.position.z-tiger.root.position.z;
    const distance=Math.hypot(dx,dz);

    if(distance>1.9){
     const step=Math.min(distance,4.2*dt);
     tiger.root.position.x+=dx/distance*step;
     tiger.root.position.z+=dz/distance*step;
     tiger.root.rotation.y=Math.atan2(dx,dz);
    }else{
     // Cartoon chase stops briefly near the deer; no contact or injury.
     tiger.state="rest";
     tiger.timer=randNature(5,9);
     tiger.prey=null;
    }
   }
  }

  const running=tiger.state==="chase";
  const gait=Math.sin(tiger.phase*(running?13:2));
  tiger.legs.forEach((leg,i)=>{
   leg.rotation.x=running?gait*(i%2===0?1:-1)*.65:0;
  });
  tiger.tail.rotation.x=Math.sin(tiger.phase*2.2)*.22;
  tiger.root.position.y=running?Math.abs(gait)*.035:0;
 });

 // Deer calmly graze until a nearby chasing tiger makes them flee.
 if(natureAnimationState.deer)(data.natureDeer||[]).forEach(deer=>{
  deer.phase+=dt;
  deer.fleeTimer=Math.max(0,deer.fleeTimer-dt);

  let danger=null;
  let dangerDistance=Infinity;

  for(const tiger of data.natureTigers||[]){
   if(tiger.state!=="chase")continue;
   const d=deer.root.position.distanceTo(tiger.root.position);
   if(d<13&&d<dangerDistance){
    danger=tiger;
    dangerDistance=d;
   }
  }

  if(danger){
   const dx=deer.root.position.x-danger.root.position.x;
   const dz=deer.root.position.z-danger.root.position.z;
   const len=Math.max(.01,Math.hypot(dx,dz));
   const spot=randomVillageNatureSpot(true);
   const awayX=deer.root.position.x+(dx/len)*randNature(10,17);
   const awayZ=deer.root.position.z+(dz/len)*randNature(10,17);
   deer.target.set(
    Math.max(-82,Math.min(82,awayX+(spot.x-deer.root.position.x)*.25)),
    0,
    Math.max(-82,Math.min(82,awayZ+(spot.z-deer.root.position.z)*.25))
   );
   deer.fleeing=true;
   deer.fleeTimer=1.2;
  }else if(deer.fleeTimer<=0){
   deer.fleeing=false;
  }

  if(!deer.fleeing&&deer._grazeTimer===undefined){
   deer._grazeTimer=randNature(2,6);
  }

  if(!deer.fleeing){
   deer._grazeTimer-=dt;
   if(deer._grazeTimer<=0){
    const spot=randomVillageNatureSpot(true);
    deer.target.set(spot.x,0,spot.z);
    deer._grazeTimer=randNature(4,9);
   }
  }

  const dx=deer.target.x-deer.root.position.x;
  const dz=deer.target.z-deer.root.position.z;
  const distance=Math.hypot(dx,dz);
  const speed=deer.fleeing?5.4:1.0;
  const moving=distance>.35;

  if(moving){
   const step=Math.min(distance,speed*dt);
   deer.root.position.x+=dx/distance*step;
   deer.root.position.z+=dz/distance*step;
   deer.root.rotation.y=Math.atan2(dx,dz);
  }

  const gait=Math.sin(deer.phase*(deer.fleeing?15:3));
  deer.legs.forEach((leg,i)=>{
   leg.rotation.x=moving?gait*(i%2===0?1:-1)*(deer.fleeing?.72:.12):0;
  });
  deer.tail.rotation.x=Math.sin(deer.phase*3)*.18;
  deer.root.position.y=deer.fleeing?Math.abs(gait)*.045:0;
 });



 if(natureAnimationState.pets)(data.natureActors||[]).forEach(a=>{
  if(a._natureTimer===undefined){
   a._natureTimer=randNature(.5,3);
   a._naturePause=0;
   a._natureMoving=false;
  }

  a.phase+=dt;
  a._natureTimer-=dt;

  if(a._naturePause>0){
   a._naturePause-=dt;
   a._natureMoving=false;
  }else if(a._natureTimer<=0){
   const monkey=a.kind==="monkey";
   const climb=monkey&&perches.length>0&&Math.random()<.62;

   if(climb){
    const perch=perches[Math.floor(Math.random()*perches.length)];
    a.target.set(perch.x+randNature(-.35,.35),
     Math.max(1.2,perch.y-.45),perch.z+randNature(-.35,.35));
   }else{
    const spot=randomVillageNatureSpot(true);
    a.target.set(spot.x,0,spot.z);
   }

   a._natureMoving=true;
   a._natureTimer=randNature(3,7);
  }

  const dx=a.target.x-a.root.position.x;
  const dy=a.target.y-a.root.position.y;
  const dz=a.target.z-a.root.position.z;
  const distance=Math.hypot(dx,dy,dz);
  const speed=a.kind==="monkey"?2.15:1.8;

  if(a._natureMoving&&distance>.12){
   const step=Math.min(distance,speed*dt);
   a.root.position.x+=dx/distance*step;
   a.root.position.y+=dy/distance*step;
   a.root.position.z+=dz/distance*step;
   if(Math.abs(dx)+Math.abs(dz)>.01)a.root.rotation.y=Math.atan2(dx,dz);
  }else if(a._natureMoving&&distance<=.12){
   a.root.position.copy(a.target);
   a._natureMoving=false;
   a._naturePause=randNature(1.5,4.5);
   a._natureTimer=randNature(2,5);
  }

  const moving=a._natureMoving&&distance>.15;
  const gait=Math.sin(a.phase*(a.kind==="monkey"?9:7));
  a.legs.forEach((leg,j)=>{
   leg.rotation.x=moving?gait*(j===0?1:-1)*.58:0;
  });

  if(a.kind==="monkey"){
   a.tail.rotation.x=.3+.22*Math.sin(a.phase*2.8);
   a.tail.rotation.z=Math.sin(a.phase*2)*.12;
  }else{
   a.tail.rotation.x=-.25+.18*Math.sin(a.phase*4);
  }

  if(!moving&&a.root.position.y>0){
   a.root.position.y=Math.max(0,a.root.position.y-dt*.12);
  }
 });

 if(natureAnimationState.butterflies)(data.natureButterflies||[]).forEach(b=>{
  b.phase+=dt;
  b.timer-=dt;

  if(b.timer<=0){
   const spot=randomVillageNatureSpot(false);
   b.target.set(spot.x,randNature(1,2.6),spot.z);
   b.timer=randNature(2.5,6);
  }

  const dx=b.target.x-b.root.position.x;
  const dy=b.target.y-b.root.position.y;
  const dz=b.target.z-b.root.position.z;
  const distance=Math.hypot(dx,dy,dz);
  const step=Math.min(distance,b.speed*dt);

  if(distance>.08){
   b.root.position.x+=dx/distance*step;
   b.root.position.y+=dy/distance*step;
   b.root.position.z+=dz/distance*step;
   b.root.rotation.y=Math.atan2(dx,dz);
  }

  b.root.position.y+=Math.sin(b.phase*3.2)*dt*.12;
  b.wings.forEach(w=>{
   w.pivot.rotation.z=w.side*Math.sin(b.phase*15)*.78;
  });
 });

 if(natureAnimationState.birds)(data.natureBirds||[]).forEach(b=>{
  b.phase+=dt;
  b.timer-=dt;

  if(b.timer<=0&&b.state!=="fly"){
   if(perches.length&&Math.random()<.78){
    const perch=perches[Math.floor(Math.random()*perches.length)];
    b.target.set(perch.x+randNature(-.3,.3),perch.y,
     perch.z+randNature(-.3,.3));
    b.landType="tree";
   }else{
    const spot=randomVillageNatureSpot(true);
    b.target.set(spot.x,.24,spot.z);
    b.landType="ground";
   }
   b.state="fly";
   b.timer=randNature(5,11);
  }

  if(b.state==="fly"){
   const dx=b.target.x-b.root.position.x;
   const dy=b.target.y-b.root.position.y;
   const dz=b.target.z-b.root.position.z;
   const distance=Math.hypot(dx,dy,dz);
   const step=Math.min(distance,b.speed*dt);

   if(distance>.12){
    b.root.position.x+=dx/distance*step;
    b.root.position.y+=dy/distance*step;
    b.root.position.z+=dz/distance*step;
    b.root.rotation.y=Math.atan2(dx,dz);
   }else{
    b.root.position.copy(b.target);
    b.state=b.landType==="tree"?"tree":"ground";
    b.timer=randNature(4,12);
   }
  }

  const flying=b.state==="fly";
  const flap=Math.sin(b.phase*15);
  b.wings.forEach(w=>{
   w.pivot.rotation.z=w.side*(flying?flap*.85:0);
  });

  if(flying)b.root.position.y+=Math.sin(b.phase*4)*dt*.09;
 });
}
function randNature(a,b){return a+Math.random()*(b-a)}

function randomVillageNatureSpot(avoidRoad=false){
 const houseSpots=[
  [-61,-13],[-48,-13],[-35,-13],[-22,-13],
  [-61,0],[-48,0],[-35,0],[-22,0],
  [-61,13],[-48,13],[-35,13],[-22,13]
 ];
 const landmarkSpots=[
  // Temple, school, clinic and panchayat.
  [42,10,7,7],[58,10,7,7],[42,26,7,7],[58,26,7,7],
  // Market shops.
  [-31,5,7,7],[-29,-33,7,7],[18,-34,7,7],[29,7,7,7],
  // Village square and fountain.
  [2,1,13,13],
  // Large family bungalow and garden.
  [-76,73,12,11],
  // Haunted bungalow and dark forest clearing.
  [72,-55,13,12],
  // Farmyard, crop plots and cowshed.
  [49,62,14,13],
  // Pond and well.
  [76,75,9,8],[38,72,5,5]
 ];

 const roadPaths=[
  [[0,88],[9,72],[12,54],[4,38],[-10,23],[-13,5],[-5,-12],[12,-27],[17,-45],[9,-63],[1,-87]],
  [[-10,23],[-28,31],[-48,29],[-66,17],[-73,0],[-66,-17],[-49,-29],[-31,-28],[-16,-17],[-5,-12]],
  [[-48,29],[-43,43],[-29,53],[-12,56],[1,51]],
  [[-66,17],[-78,27],[-80,43],[-69,57],[-50,64]],
  [[-49,-29],[-55,-43],[-49,-58],[-33,-68],[-15,-70]],
  [[-5,-12],[15,-4],[34,-1],[52,-10],[69,-7],[79,7],[72,24],[55,34],[35,30],[19,18],[12,-2]],
  [[34,-1],[39,-19],[54,-34],[72,-39],[83,-29]],
  [[55,34],[65,47],[62,64],[47,76],[29,79]],
  [[-13,5],[-24,-7],[-22,-25],[-8,-37],[12,-40],[29,-29],[34,-11],[25,7],[8,15],[-7,12],[-13,5]],
  [[-22,-25],[-37,-19],[-43,-5],[-37,10],[-24,17]],
  [[12,-40],[25,-52],[42,-55],[55,-47]],
  [[9,-63],[25,-67],[39,-77],[56,-81],[72,-73],[79,-58]],
  [[4,38],[22,45],[39,43],[54,52],[67,68],[80,79]],
  [[-31,-28],[-25,-39],[-11,-45],[2,-43]],
  [[72,24],[82,34],[84,48]]
 ];

 const distanceToSegment=(x,z,a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/len)):0;
  return Math.hypot(x-(a[0]+t*dx),z-(a[1]+t*dz));
 };

 for(let attempt=0;attempt<600;attempt++){
  const x=randNature(-84,84);
  const z=randNature(-84,84);

  let nearHouse=false;
  for(const [hx,hz] of houseSpots){
   if(Math.abs(x-hx)<6.5&&Math.abs(z-hz)<7){
    nearHouse=true;
    break;
   }
  }
  if(nearHouse)continue;

  if(landmarkSpots.some(([lx,lz,rx,rz])=>
   Math.abs(x-lx)<rx&&Math.abs(z-lz)<rz
  ))continue;

  if(avoidRoad){
   let nearRoad=false;
   for(const path of roadPaths){
    for(let i=0;i<path.length-1;i++){
     if(distanceToSegment(x,z,path[i],path[i+1])<5.5){
      nearRoad=true;
      break;
     }
    }
    if(nearRoad)break;
   }
   if(nearRoad)continue;
  }

  return {x,z};
 }

 return {x:randNature(-84,84),z:randNature(-84,84)};
}

function createVillageStoryPlaces(root){
 // Four independent traditional village landmarks.
 function building(x,z,wall,roof){
  const g=group(root,x,0,z);
  box(g,0,.18,0,8,.36,7,"#9c8565");
  box(g,0,2.35,0,6,4.2,5.4,wall);
  box(g,0,4.48,0,6.2,.16,5.6,"#b98753");
  const r=mesh(g,new THREE.ConeGeometry(4.7,2.5,4),
   roof,0,5.65,0);
  r.rotation.y=Math.PI/4;
  box(g,0,.12,2.78,1.35,2.25,.16,"#68452f");
  box(g,0,1.35,2.89,1.05,.12,.08,"#d4ad70");
  for(const sx of [-1.9,1.9]){
   box(g,sx,2.8,2.78,.95,1.05,.14,"#765039");
   box(g,sx,2.8,2.88,.68,.78,.07,"#9bcbd0");
  }
  return g;
 }

 // 1. Old village temple.
 const temple=building(42,10,"#d9bd91","#a85d3c");
 for(const sx of [-2.4,2.4]){
  cyl(temple,sx,1.55,3.15,.13,.16,2.7,"#b88752");
 }
 const spire=mesh(temple,new THREE.ConeGeometry(1.15,2.7,8),
  "#c47b43",0,7.55,0);
 cyl(temple,0,9.05,0,.07,.07,.65,"#a94d35");
 sphere(temple,0,9.42,0,.14,"#e6b64f");
 box(temple,0,5.0,2.9,1.8,.18,.12,"#d9a84c");

 // 2. Traditional village school.
 const school=building(58,10,"#e5d1a6","#9b6542");
 box(school,0,4.65,2.82,2.6,.72,.12,"#80543a");
 box(school,0,4.65,2.90,2.25,.48,.06,"#e8d09b");
 box(school,-1.5,5.25,0,.12,.9,.12,"#765039");
 box(school,1.5,5.25,0,.12,.9,.12,"#765039");
 box(school,0,5.72,0,3.2,.12,.12,"#765039");
 cyl(school,0,6.15,0,.12,.12,.8,"#9a7044");

 // 3. Small rural medical clinic.
 const clinic=building(42,26,"#e7dfc8","#9c6248");
 box(clinic,0,4.65,2.84,2.1,.85,.12,"#f5f0df");
 box(clinic,0,4.65,2.92,1.8,.55,.06,"#d7e9dc");
 box(clinic,0,4.68,2.98,.22,.42,.06,"#c64d42");
 box(clinic,0,4.68,3.02,.52,.16,.06,"#c64d42");

 // 4. Village panchayat with a front veranda.
 const panchayat=building(58,26,"#d7bd96","#89543b");
 for(const sx of [-2.5,2.5]){
  box(panchayat,sx,2.1,3.35,.2,3.8,.2,"#765039");
  box(panchayat,sx,4.0,3.35,.38,.18,.38,"#c79a5d");
 }
 box(panchayat,0,4.8,3.0,2.7,.7,.12,"#765039");
 box(panchayat,0,4.8,3.08,2.35,.46,.06,"#e2c58e");
}


function createVillageDestinations(root){
 // Central village square with a low circular fountain.
 const square=group(root,2,0,1);
 cyl(square,0,.09,0,10.5,10.5,.18,"#c9b99c");
 cyl(square,0,.20,0,4.0,4.0,.16,"#a99b86");
 cyl(square, .0,.48,0,2.25,2.5,.55,"#8dabb0");
 cyl(square,0,.80,0,1.35,1.35,.18,"#d9c59a");
 sphere(square,0,1.35,0,.42,"#83cde0");
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const lamp=group(square,Math.cos(a)*8.4,0,Math.sin(a)*8.4);
  cyl(lamp,0,.85,0,.10,.14,1.7,"#765039");
  sphere(lamp,0,1.78,0,.25,"#f2ca65");
 }
 tree(root,-11,9,1.35);
 tree(root,13,11,1.25);

 // Small colourful market shops around the curved bazaar.
 function shop(x,z,wall,awning){
  const g=group(root,x,0,z);
  box(g,0,.18,0,8.2,.36,6.8,"#9c8060");
  box(g,0,2.1,0,7.2,3.7,5.8,wall);
  box(g,0,4.05,0,7.8,.22,6.3,"#754b34");
  const roof=mesh(g,new THREE.ConeGeometry(5.2,2.1,4),
   awning,0,5.0,0);
  roof.rotation.y=Math.PI/4;
  box(g,0,1.65,2.98,5.4,2.5,.18,"#68452f");
  box(g,0,1.65,3.10,4.9,2.15,.08,"#e4c995");
  box(g,0,2.45,3.18,4.7,.20,.10,awning);
  for(const sx of [-2.0,2.0]){
   box(g,sx,1.0,3.22,.13,1.8,.14,"#70452e");
  }
  box(g,0,.55,3.34,4.6,.12,.55,"#8c603d");
  for(let i=0;i<5;i++){
   const item=box(g,-1.8+i*.9,.88,3.30,.48,.48,.42,
    ["#d65b42","#e5b74f","#63a85a","#d78b4d","#6ca8bd"][i]);
   item.rotation.z=(i%2?.12:-.12);
  }
  return g;
 }

 shop(-31,5,"#e4c89d","#d85b48");
 shop(-29,-33,"#e8d8ae","#4c9b63");
 shop(18,-34,"#dfbd8d","#d69a3e");
 shop(29,7,"#d8c5a2","#528eae");

 // A larger family bungalow in a quiet western garden.
 const bungalow=group(root,-76,0,73);
 box(bungalow,0,.20,0,15,.4,12,"#9c8565");
 box(bungalow,0,3.0,0,12,5.4,9.2,"#e7c99d");
 box(bungalow,0,5.78,0,12.5,.20,9.7,"#805039");
 const bRoof=mesh(bungalow,new THREE.ConeGeometry(9.0,3.8,4),
  "#a6533c",0,7.55,0);
 bRoof.rotation.y=Math.PI/4;
 box(bungalow,0,1.65,4.68,3.0,3.3,.18,"#70452e");
 box(bungalow,0,1.65,4.80,2.5,2.9,.08,"#9b6744");
 for(const sx of [-4.0,-2.0,2.0,4.0]){
  box(bungalow,sx,3.2,4.68,1.25,1.25,.15,"#70452e");
  box(bungalow,sx,3.2,4.79,1.0,1.0,.07,"#9ed4df");
 }
 for(const sx of [-5.0,5.0]){
  box(bungalow,sx,1.8,5.8,.22,3.4,.22,"#765039");
 }
 box(bungalow,0,3.55,5.8,11,.18,2.5,"#a98159");
 tree(root,-86,62,1.45);
 tree(root,-87,82,1.2);
 tree(root,-63,84,1.35);

 // Haunted Bhut Bangla on the northern forest edge.
 const haunted=group(root,72,0,-55);
 box(haunted,0,.18,0,14,.36,11,"#625b50");
 box(haunted,0,3.0,0,11,5.5,8.5,"#77716b");
 box(haunted,0,5.85,0,11.5,.22,8.8,"#403b43");
 const hRoof=mesh(haunted,new THREE.ConeGeometry(8.2,4.5,4),
  "#373442",0,7.9,0);
 hRoof.rotation.y=Math.PI/4;
 box(haunted,0,1.65,4.35,2.2,3.2,.18,"#302d37");
 box(haunted,0,1.65,4.47,1.7,2.8,.07,"#55434b");
 for(const sx of [-3.3,3.3]){
  box(haunted,sx,3.6,4.35,1.55,1.8,.18,"#44323c");
  box(haunted,sx,3.6,4.47,1.25,1.5,.07,"#a5b5a4");
  box(haunted,sx,3.6,4.52,.10,1.5,.04,"#49323d");
  box(haunted,sx,3.6,4.52,1.25,.10,.04,"#49323d");
 }
 for(const sx of [-5.0,5.0]){
  const tower=group(haunted,sx,0,-1.0);
  box(tower,0,4.1,0,2.1,8.2,2.1,"#625c60");
  const cap=mesh(tower,new THREE.ConeGeometry(1.8,2.8,4),
   "#34313b",0,9.2,0);
  cap.rotation.y=Math.PI/4;
 }
 // Dark woodland around the haunted house.
 for(const [x,z,sc] of [
  [55,-48,1.5],[58,-66,1.7],[66,-80,1.55],
  [83,-70,1.65],[86,-48,1.35],[48,-73,1.4],
  [82,-84,1.5],[40,-61,1.25]
 ])tree(root,x,z,sc);

 // Farmyard, crop plots, pond, well and cowshed.
 const farm=group(root,49,0,62);
 box(farm,0,.10,0,18,.20,15,"#b69a68");
 for(let row=0;row<4;row++){
  for(let col=0;col<5;col++){
   const x=-7+col*3.1,z=-5+row*2.6;
   box(farm,x,.18,z,2.0,.12,1.45,
    row%2?"#8a9c46":"#9eaa4e");
   for(let k=0;k<3;k++){
    const crop=group(farm,x-0.55+k*.55,.25,z);
    cyl(crop,0,.38,0,.035,.045,.75,"#477a39");
    sphere(crop,0,.75,0,.16,"#6ca849");
   }
  }
 }
 // Open-sided cowshed.
 box(farm,0,1.7,7.0,8.0,.25,4.0,"#80563a");
 for(const sx of [-3.6,3.6]){
  for(const zz of [5.2,8.8]){
   box(farm,sx,1.5,zz,.20,3.0,.20,"#765039");
  }
 }
 const shedRoof=mesh(farm,new THREE.ConeGeometry(5.8,2.1,4),
  "#9b5639",0,3.3,7.0);
 shedRoof.rotation.y=Math.PI/4;
 // Pond and stone well.
 const pond=group(root,76,0,75);
 const water=cyl(pond,0,.08,0,7.2,7.2,.16,"#55a9c4");
 water.scale.z=.72;
 const rim=cyl(pond,0,.20,0,7.6,7.6,.20,"#b7a080");
 rim.scale.z=.72;
 const well=group(root,38,0,72);
 cyl(well,0,.65,0,1.25,1.45,1.3,"#927b5b");
 cyl(well,0,1.35,0,1.55,1.55,.22,"#b69a72");
 for(const sx of [-1.3,1.3]){
  box(well,sx,2.1,0,.16,1.8,.16,"#70452e");
 }
 box(well,0,3.0,0,3.0,.18,.35,"#70452e");
 tree(root,29,61,1.25);
 tree(root,80,56,1.4);
 tree(root,86,82,1.25);
}



function createVillageStreetDetails(root){
 root.userData.villageLamps=[];
 // Warm cartoon street lamps along the winding roads.
 const lampSpots=[
  [-8,42],[-17,18],[-2,-20],[15,-47],[5,-76],
  [-38,29],[-69,1],[-47,-24],
  [34,-2],[70,15],[54,38],[24,-38],
  [42,-53],[62,-77],[64,59],[80,69],
  [-5,48],[13,62],[-16,28],[-7,12],
  [-12,-29],[7,-38],[20,-57],[2,-75],
  [-73,10],[-72,-10],[-56,35],[-39,-34],
  [39,5],[66,4],[48,29],[68,43],
  [34,-49],[58,-61],[73,72],[87,57]
 ];
 for(const [x,z] of lampSpots){
  const l=group(root,x,0,z);
  cyl(l,0,2.0,0,.13,.17,4.0,"#68472f");
  cyl(l,0,3.9,0,.34,.34,.18,"#9a7047");
  box(l,0,4.18,0,.95,.16,.95,"#60442f");
  const glow=sphere(l,0,3.55,0,.38,"#ffe39a");
  glow.scale.set(.72,1.0,.72);
  if(glow.material.emissive){
   glow.material.emissive.set("#ffbd62");
   glow.material.emissiveIntensity=0;
  }
  const light=new THREE.PointLight("#ffc879",0,38,2);
  light.position.set(0,3.55,0);
  l.add(light);
  root.userData.villageLamps.push({light,glow});
  box(l,0,3.12,0,.68,.10,.68,"#a36c3d");
 }

 // Colourful shop signboards facing the bazaar road.
 const signs=[
  [-31,5,"#d64e3e","#f5d28a"],
  [-29,-33,"#3e9360","#f8e5a8"],
  [18,-34,"#c98b32","#fff0bd"],
  [29,7,"#397da4","#f5e2ad"]
 ];
 for(const [x,z,board,trim] of signs){
  const sign=group(root,x,0,z+3.75);
  box(sign,0,3.55,0,5.4,1.15,.20,trim);
  box(sign,0,3.55,.13,5.12,.88,.10,board);
  for(const sx of [-2.25,2.25]){
   box(sign,sx,2.65,0,.14,1.8,.16,"#765039");
   sphere(sign,sx,4.18,0,.12,"#f4cf72");
  }
  for(let i=0;i<5;i++){
   sphere(sign,-1.6+i*.8,3.55,.22,.09,
    ["#f6d36f","#f6eee0","#f6d36f"][i%3]);
  }
 }

 // Wooden benches around the central village square.
 const benchSpots=[
  [-7,-7,0],[10,-7,Math.PI],[10,9,Math.PI/2],[-7,9,-Math.PI/2]
 ];
 for(const [x,z,rot] of benchSpots){
  const b=group(root,x,0,z);
  b.rotation.y=rot;
  box(b,0,.85,0,3.0,.22,.65,"#9a6038");
  box(b,0,1.55,-.28,3.0,1.15,.20,"#805039");
  for(const sx of [-1.15,1.15]){
   box(b,sx,.40,0,.16,.85,.18,"#68452f");
  }
  for(const i of [-.9,0,.9]){
   box(b,i,.85,.34,.08,.12,.08,"#d6a66c");
  }
 }

 // Small flower beds near the square and public buildings.
 const flowerBeds=[
  [-15,5],[-15,-5],[18,12],[18,22],
  [36,7],[64,7],[36,31],[64,31]
 ];
 for(const [x,z] of flowerBeds){
  const bed=group(root,x,0,z);
  box(bed,0,.12,0,3.2,.24,1.7,"#8d6849");
  box(bed,0,.25,0,2.9,.12,1.4,"#557b3d");
  for(let i=0;i<5;i++){
   const f=sphere(bed,-1.0+i*.5,.55,(i%2)*.35,.19,
    ["#e95e74","#f0c65a","#b77bd0","#f1e4d0","#e77a45"][i]);
   f.scale.set(.85,.75,.85);
  }
 }

 // Decorative low fence around the farmyard.
 const farmFence=group(root,49,0,62);
 for(const z of [-8,8]){
  for(let i=0;i<9;i++){
   box(farmFence,-8+i*2,z,.0,.16,1.15,.16,"#805438");
  }
  box(farmFence,0,1.0,z,17,.14,.14,"#a77a4d");
  box(farmFence,0,.48,z,17,.12,.12,"#a77a4d");
 }
 for(const x of [-8.5,8.5]){
  for(let i=0;i<9;i++){
   box(farmFence,x,.58,-8+i*2,.14,1.05,.14,"#805438");
  }
  box(farmFence,x,1.0,0,.14,.14,16,"#a77a4d");
  box(farmFence,x,.48,0,.12,.12,16,"#a77a4d");
 }
}


function createVillageLandscaping(root){
 // Bungalow garden: curved stepping-stone approach.
 const gardenPath=[
  [-76,80],[-76,83],[-74,85],[-71,86],[-68,86]
 ];
 for(const [x,z] of gardenPath){
  const stone=box(root,x,.12,z,1.7,.20,1.15,"#c5b49a");
  stone.rotation.y=.18;
 }

 // Small garden shrubs and colourful flower clusters.
 const gardenPlants=[
  [-84,73],[-82,78],[-80,85],[-69,84],
  [-66,78],[-68,70],[-82,67]
 ];
 for(let i=0;i<gardenPlants.length;i++){
  const [x,z]=gardenPlants[i];
  const bush=sphere(root,x,.65,z,.85,
   i%2?"#438c43":"#579b48");
  bush.scale.set(1.25,.75,1.0);
  for(let j=0;j<3;j++){
   sphere(root,x-.38+j*.38,1.18,z,.18,
    ["#e96b82","#f0c85c","#bd83d5"][j]);
  }
 }

 // Haunted forest: low bushes, rocks and bamboo-like clumps.
 const forestBushes=[
  [51,-57],[54,-78],[62,-86],[88,-61],
  [87,-80],[45,-51],[39,-70]
 ];
 for(let i=0;i<forestBushes.length;i++){
  const [x,z]=forestBushes[i];
  const bush=sphere(root,x,.65,z,.95,
   i%2?"#315c35":"#3c713b");
  bush.scale.set(1.4,.85,1.15);
 }

 const bambooSpots=[
  [48,-55],[61,-86],[88,-62],[42,-70]
 ];
 for(const [x,z] of bambooSpots){
  const clump=group(root,x,0,z);
  for(let i=0;i<4;i++){
   const bx=(i%2)*.65-.32;
   const bz=Math.floor(i/2)*.65-.32;
   cyl(clump,bx,2.0,bz,.11,.14,4.0,"#477b42");
   for(const y of [1.0,2.0,3.0]){
    box(clump,bx,y,bz,.28,.07,.28,"#315f38");
   }
   sphere(clump,bx,4.05,bz,.16,"#55944b");
  }
 }

 // Scattered old stones near the haunted forest approach.
 const forestRocks=[
  [60,-43,1.0],[84,-43,.8],[48,-65,.9],
  [87,-88,1.1],[38,-58,.7]
 ];
 for(const [x,z,s] of forestRocks){
  const rock=sphere(root,x,.35,z,s,"#77766b");
  rock.scale.set(1.35,.65,1.0);
 }

 // Pond edge reeds and smooth river stones.
 const pondPlants=[
  [68,72],[70,78],[75,81],[81,72],[83,77]
 ];
 for(const [x,z] of pondPlants){
  const reeds=group(root,x,0,z);
  for(let i=0;i<3;i++){
   const rx=(i-1)*.28;
   cyl(reeds,rx,.65,0,.035,.045,1.3,"#477c42");
   sphere(reeds,rx,1.35,0,.10,"#8cae4b");
  }
 }

 const pondRocks=[
  [66,75,.65],[70,82,.48],[82,82,.65],
  [85,73,.55],[76,83,.45]
 ];
 for(const [x,z,s] of pondRocks){
  const rock=sphere(root,x,.23,z,s,"#8d887c");
  rock.scale.set(1.4,.65,1.0);
 }

 // A small resting bench beside the pond, outside the water.
 const seat=group(root,76,0,86);
 box(seat,0,.85,0,3.0,.22,.65,"#98613b");
 box(seat,0,1.48,-.27,3.0,1.0,.18,"#795039");
 for(const x of [-1.15,1.15]){
  box(seat,x,.42,0,.15,.8,.18,"#68452f");
 }

 // A few orchard shrubs beside the farm, clear of crop rows.
 for(const [x,z] of [[34,57],[34,68],[62,53],[65,67]]){
  const bush=sphere(root,x,.65,z,.8,"#568c3e");
  bush.scale.set(1.2,.8,1.0);
 }
}


function createVillageScenicNature(root){
 // Natural outer landscape: distant mountain boundary.
 const ridge=[
  [-86,-86,13],[-65,-91,18],[-42,-88,12],
  [-18,-92,20],[8,-89,15],[32,-92,19],
  [57,-88,14],[83,-85,18]
 ];

 function mountain(x,z,h,r,colour,detail="#777b70"){
  const m=group(root,x,0,z);
  const base=mesh(m,new THREE.ConeGeometry(r,h,7),colour,0,h*.43,0);
  base.rotation.y=.18;
  // Uneven rocky shoulders and secondary peaks.
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+.4;
   const peak=mesh(m,new THREE.ConeGeometry(r*(.35+i*.045),h*(.48+i*.08),6),
    i%2?detail:colour,Math.cos(a)*r*.48,h*(.22+i*.035),Math.sin(a)*r*.43);
   peak.rotation.y=a;
  }
  // Green foothill skirt.
  const foot=sphere(m,0,h*.10,0,r*.78,"#477c42");
  foot.scale.set(1,.35,1);
  return m;
 }

 ridge.forEach(([x,z,h],i)=>{
  mountain(x,z,h,9+(i%3)*2,
   ["#68786d","#788477","#596c63"][i%3],
   "#92958a");
 });

 // Large sunset mountain on the western edge.
 const sunset=group(root,-83,0,-37);
 mountain(-83,-37,35,20,"#5c6b61","#899087");
 mountain(-98,-42,25,14,"#68776b","#8f9688");
 mountain(-69,-48,23,13,"#617568","#8a9286");
 for(const [x,z,s] of [
  [-96,-24,1.0],[-91,-57,1.1],[-75,-61,.95],
  [-67,-29,1.0],[-88,-70,1.15],[-60,-72,.9]
 ]) tree(root,x,z,s);

 // A winding blue river flowing down the sunrise side.
 // River follows the far eastern boundary, away from village buildings.
 const riverPoints=[
  [101,-105],[96,-87],[103,-69],[97,-51],[104,-32],
  [98,-13],[103,7],[96,27],[102,47],[95,68],[100,88],[96,105]
 ];
 const riverCurve=new THREE.CatmullRomCurve3(
  riverPoints.map(([x,z])=>new THREE.Vector3(x,.13,z)),
  false,"centripetal"
 );
 const verts=[],indices=[];
 const samples=180,half=4.8;
 for(let i=0;i<=samples;i++){
  const t=i/samples;
  const pos=riverCurve.getPoint(t);
  const tangent=riverCurve.getTangent(t).normalize();
  const side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize();
  const w=half*(.88+.12*Math.sin(t*Math.PI*7));
  verts.push(pos.x+side.x*w,.13,pos.z+side.z*w);
  verts.push(pos.x-side.x*w,.13,pos.z-side.z*w);
  if(i<samples){
   const a=i*2;
   indices.push(a,a+1,a+2,a+1,a+3,a+2);
  }
 }
 const riverGeo=new THREE.BufferGeometry();
 riverGeo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
 riverGeo.setIndex(indices);
 riverGeo.computeVertexNormals();
 const river=new THREE.Mesh(riverGeo,new THREE.MeshStandardMaterial({
  color:"#329fc4",roughness:.23,metalness:.08,
  transparent:true,opacity:.94,side:THREE.DoubleSide
 }));
 river.receiveShadow=true;
 root.add(river);

 // Sandy sunrise beach beside the river mouth.
 const beach=group(root,57,0,12);
 const sand=mesh(beach,new THREE.CircleGeometry(17,48),
  "#e8ce91",0,.10,0);
 sand.rotation.x=-Math.PI/2;
 sand.scale.set(1.25,.85,1.0);
 for(let i=0;i<18;i++){
  const x=-13+(i%6)*5.0;
  const z=-7+Math.floor(i/6)*7.0;
  const shell=sphere(beach,x,.22,z,.22,
   ["#f2e5c8","#e6a77d","#fff0d2"][i%3]);
  shell.scale.set(1.35,.35,.8);
 }
 for(const [x,z,s] of [[-17,-8,1.0],[15,-9,.9],[-12,14,1.1],[13,13,1.0]]){
  tree(beach,x,z,s);
 }

 // Sunrise-side riverside temple and its small courtyard.
 const temple=group(root,64,0,43);
 const platform=box(temple,0,.24,0,17,.48,13,"#c8ad82");
 const hall=box(temple,0,2.7,0,10,5.0,8,"#e8d2a6");
 box(temple,0,5.25,0,10.8,.35,8.8,"#9d563b");
 const roof=mesh(temple,new THREE.ConeGeometry(7.2,4.8,4),
  "#b95e3f",0,7.55,0);
 roof.rotation.y=Math.PI/4;
 const spire=mesh(temple,new THREE.ConeGeometry(1.5,3.4,8),
  "#d49a4d",0,11.5,0);
 cyl(temple,0,13.35,0,.09,.09,.8,"#a64d36");
 sphere(temple,0,13.85,0,.22,"#f1c65f");
 for(const x of [-5.8,-3.0,3.0,5.8]){
  cyl(temple,x,1.8,4.15,.16,.20,3.2,"#b9844e");
 }
 box(temple,0,1.8,4.2,2.0,3.4,.22,"#68452f");
 box(temple,0,1.8,4.34,1.45,2.9,.08,"#d7ad70");
 for(let i=0;i<7;i++){
  const lamp=group(temple,-7+i*2.3,0,7.5);
  cyl(lamp,0,1.0,0,.08,.11,2.0,"#805438");
  sphere(lamp,0,2.08,0,.22,"#f5d47a");
 }

 // A broad natural pond with an irregular rocky edge.
 const pond=group(root,27,0,76);
 const pondShape=new THREE.Shape();
 pondShape.moveTo(-11,-1);
 pondShape.bezierCurveTo(-13,8,-5,13,3,11);
 pondShape.bezierCurveTo(12,13,15,5,12,-3);
 pondShape.bezierCurveTo(11,-11,1,-13,-6,-9);
 pondShape.bezierCurveTo(-11,-8,-14,-5,-11,-1);
 const pondGeo=new THREE.ShapeGeometry(pondShape,32);
 const pondWater=new THREE.Mesh(pondGeo,new THREE.MeshStandardMaterial({
  color:"#4aaac5",roughness:.2,metalness:.05,
  transparent:true,opacity:.94,side:THREE.DoubleSide
 }));
 pondWater.rotation.x=-Math.PI/2;
 pondWater.position.y=.16;
 pond.add(pondWater);

 for(let i=0;i<18;i++){
  const a=i*Math.PI*2/18;
  const x=Math.cos(a)*(12.0+(i%3)*.45);
  const z=Math.sin(a)*(10.0+(i%2)*.5);
  const rock=sphere(pond,x,.38,z,.75,
   ["#88877b","#a39b88","#777d75"][i%3]);
  rock.scale.set(1.35,.7,1.0);
  if(i%3===0){
   for(let j=0;j<3;j++){
    const reed=group(pond,x+(j-1)*.22,.2,z);
    cyl(reed,0,.65,0,.035,.045,1.3,"#477c42");
    sphere(reed,0,1.32,0,.11,"#8ba84a");
   }
  }
 }
 tree(root,10,72,1.3);
 tree(root,44,82,1.25);
 tree(root,8,88,1.1);

 // Waterfall flowing from the distant mountain foothills.
 const fall=group(root,38,0,-79);
 const cliff=mesh(fall,new THREE.ConeGeometry(8,17,6),
  "#737b70",0,7.2,0);
 cliff.scale.set(1.35,1,1.0);
 const waterSheet=box(fall,0,5.0,5.7,3.2,9.4,.22,"#55b9d2");
 waterSheet.material.roughness=.2;
 for(let i=0;i<5;i++){
  const foam=sphere(fall,-1.7+i*.85,.55,5.7,.55,"#d9f4f1");
  foam.scale.set(1.4,.45,.8);
 }
 for(const [x,z,s] of [
  [25,-82,1.25],[50,-82,1.3],[24,-65,1.1],
  [54,-66,1.2],[12,-78,1.1],[61,-78,1.0]
 ]) tree(root,x,z,s);


 // Dense mountain jungle: layered trees along the slopes and foothills.
 const mountainForest=[
  [-105,-25,1.05],[-101,-39,1.25],[-105,-57,1.15],
  [-96,-75,1.25],[-85,-83,1.20],[-73,-82,1.15],
  [-63,-67,1.05],[-64,-48,1.10],[-72,-31,1.15],
  [-84,-20,1.05],[-94,-31,1.20],[-89,-48,1.25],
  [-78,-54,1.10],[-98,-85,1.0],[-60,-83,1.0],
  [-107,-72,.95]
 ];
 mountainForest.forEach(([x,z,s])=>tree(root,x,z,s));

 // Small grassy wildlife clearing, kept separate from village paths.
 const deerMeadow=group(root,-65,0,-91);
 const meadow=mesh(deerMeadow,new THREE.CircleGeometry(7.5,32),
  "#75a94c",0,.035,0);
 meadow.rotation.x=-Math.PI/2;
 meadow.scale.set(1.35,.85,1);

 // Stylised deer standing in the mountain meadow.
 const deer=group(root,-65,0,-91);
 const deerBody=mesh(deer,new THREE.SphereGeometry(1,16,12),
  "#bd8950",0,.95,0);
 deerBody.scale.set(.78,.43,.42);
 const deerChest=mesh(deer,new THREE.SphereGeometry(1,12,10),
  "#d9b77e",0,.78,.30);
 deerChest.scale.set(.42,.40,.22);
 const deerHead=group(deer,0,1.55,.52);
 mesh(deerHead,new THREE.SphereGeometry(1,14,12),
  "#c9975c",0,0,.10).scale.set(.27,.31,.27);
 mesh(deerHead,new THREE.SphereGeometry(1,12,10),
  "#f0dfc1",0,-.13,.30).scale.set(.17,.12,.13);
 for(const side of [-1,1]){
  const ear=mesh(deerHead,new THREE.SphereGeometry(1,10,8),
   "#a96f43",side*.28,.10,.02);
  ear.scale.set(.22,.09,.12);
  const eye=mesh(deerHead,new THREE.SphereGeometry(.045,8,8),
   "#25201c",side*.16,.055,.32);
  const antler=group(deerHead,side*.13,.25,-.01);
  cyl(antler,0,.25,0,.035,.055,.52,"#e8d8b8");
  const branch=mesh(antler,new THREE.CylinderGeometry(.025,.04,.30,7),
   "#e8d8b8",side*.10,.43,0);
  branch.rotation.z=-side*.48;
 }
 for(const x of [-.43,.43]){
  for(const z of [-.22,.22]){
   const leg=mesh(deer,new THREE.CylinderGeometry(.065,.045,.58,8),
    "#805638",x,.34,z);
   leg.rotation.z=x*.10;
  }
 }
 // White spots on the deer's back.
 for(let i=0;i<5;i++){
  const spot=mesh(deer,new THREE.SphereGeometry(.045,8,6),
   "#f3e1bb",-.40+i*.20,1.27,-.13+(i%2)*.16);
  spot.scale.set(1,.65,.7);
 }

 // Separate shaded forest clearing for a resting cartoon tiger.
 const tiger=group(root,-103,0,-53);
 const tigerBody=mesh(tiger,new THREE.SphereGeometry(1,18,14),
  "#e99535",0,.80,0);
 tigerBody.scale.set(.82,.43,.40);
 const tigerHead=group(tiger,0,1.12,.57);
 mesh(tigerHead,new THREE.SphereGeometry(1,16,12),
  "#f0a13d",0,0,.05).scale.set(.34,.31,.30);
 mesh(tigerHead,new THREE.SphereGeometry(1,12,10),
  "#f7e4c7",0,-.16,.27).scale.set(.22,.13,.13);
 for(const side of [-1,1]){
  const ear=mesh(tigerHead,new THREE.SphereGeometry(.12,10,8),
   "#d77c2e",side*.25,.23,-.02);
  const inner=mesh(tigerHead,new THREE.SphereGeometry(.065,8,8),
   "#f4c2a0",side*.25,.24,.055);
  mesh(tigerHead,new THREE.SphereGeometry(.045,8,8),
   "#241d19",side*.16,.06,.30);
 }
 // Dark tiger stripes on both visible sides.
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const stripe=mesh(tiger,new THREE.SphereGeometry(1,10,8),
    "#493329",side*(.34+(i%2)*.06),.88,-.27+i*.13);
   stripe.scale.set(.055,.31,.075);
   stripe.rotation.z=side*(i%2?.28:-.22);
  }
 }
 for(const x of [-.48,.48]){
  for(const z of [-.22,.22]){
   mesh(tiger,new THREE.CylinderGeometry(.075,.06,.43,8),
    "#e18a32",x,.32,z);
  }
 }
 const tigerTail=mesh(tiger,new THREE.CylinderGeometry(.045,.075,.78,8),
  "#e99535",.05,.92,-.63);
 tigerTail.rotation.x=-.85;
 for(let i=0;i<4;i++){
  const band=mesh(tiger,new THREE.SphereGeometry(1,8,8),
   "#493329",.05,.67-i*.13,-.91+i*.10);
  band.scale.set(.075,.07,.075);
 }

 // Winding footpaths connect beach, temple, pond and waterfall.
 villageRoad(root,[[80,13],[73,18],[69,27],[64,35]],2.0,"#c8b18d");
 villageRoad(root,[[57,43],[49,51],[40,57],[32,65]],1.8,"#c8b18d");
 villageRoad(root,[[38,-68],[39,-73],[38,-79]],1.8,"#b8a17e");
}

function villageRoad(root,points,width,color="#9b8b79"){
 const curve=new THREE.CatmullRomCurve3(
  points.map(([x,z])=>new THREE.Vector3(x,.055,z)),
  false,"centripetal"
 );
 const makeStrip=(roadWidth,materialColor,y)=>{
  const samples=Math.max(48,points.length*22);
  const vertices=[],indices=[];
  for(let i=0;i<=samples;i++){
   const pos=curve.getPoint(i/samples);
   const tangent=curve.getTangent(i/samples).normalize();
   const side=new THREE.Vector3(tangent.z,0,-tangent.x).normalize();
   const half=roadWidth/2;
   vertices.push(pos.x+side.x*half,y,pos.z+side.z*half);
   vertices.push(pos.x-side.x*half,y,pos.z-side.z*half);
   if(i<samples){
    const a=i*2;
    indices.push(a,a+1,a+2,a+1,a+3,a+2);
   }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const strip=new THREE.Mesh(geometry,
   new THREE.MeshStandardMaterial({
    color:materialColor,roughness:.96,side:THREE.DoubleSide
   })
  );
  strip.receiveShadow=true;
  root.add(strip);
 };
 makeStrip(width+.85,"#d2c1a3",.045);
 makeStrip(width,color,.075);

 if(width>=4.5){
  for(let t=.035;t<.97;t+=.075){
   const pos=curve.getPoint(t);
   const tangent=curve.getTangent(t);
   const dash=box(root,pos.x,.105,pos.z,.95,.035,.13,"#f1dfb8");
   dash.rotation.y=Math.atan2(tangent.x,tangent.z);
  }
 }
}

function buildWorld(kind){const root=group(scene);root.name="world-"+kind;box(root,0,-.25,0,kind==="village"?220:120,.4,kind==="village"?220:120,kind==="horror"?"#171820":kind==="beach"?"#e4c98c":"#83b965");
if(kind==="village"){
 // Actual tree branch locations are collected as village trees are created.
 root.userData.villageTreePerches=[];

 // Twelve homes arranged in a compact west-side village neighbourhood.
 const homeSpots=[
  [-61,-13],[-48,-13],[-35,-13],[-22,-13],
  [-61,0],[-48,0],[-35,0],[-22,0],
  [-61,13],[-48,13],[-35,13],[-22,13]
 ];
 homeSpots.forEach(([x,z],i)=>{
  house(root,x,z,
   ["#d7ad7c","#e4c99b","#c99a70","#e1b987"][i%4],
   ["#874e39","#a65c3d","#6e5142","#9b6040"][i%4]);
 });

 createVillageNature(root);
 createVillageStoryPlaces(root);
 createVillageDestinations(root);

 // Winding main avenue.
 villageRoad(root,[[0,88],[9,72],[12,54],[4,38],[-10,23],
 [-13,5],[-5,-12],[12,-27],[17,-45],[9,-63],[1,-87]],
 6.2,"#827b73");

 // West residential curved loop and narrow lanes.
 villageRoad(root,[[-10,23],[-28,31],[-48,29],[-66,17],
 [-73,0],[-66,-17],[-49,-29],[-31,-28],[-16,-17],[-5,-12]],
 4.2,"#978879");

 villageRoad(root,[[-48,29],[-43,43],[-29,53],[-12,56],[1,51]],
 2.8,"#a3917e");
 villageRoad(root,[[-66,17],[-78,27],[-80,43],[-69,57],[-50,64]],
 2.8,"#a3917e");
 villageRoad(root,[[-49,-29],[-55,-43],[-49,-58],[-33,-68],[-15,-70]],
 2.8,"#a3917e");

 // East public district.
 villageRoad(root,[[-5,-12],[15,-4],[34,-1],[52,-10],[69,-7],
 [79,7],[72,24],[55,34],[35,30],[19,18],[12,-2]],
 4.4,"#978879");

 villageRoad(root,[[34,-1],[39,-19],[54,-34],[72,-39],[83,-29]],
 2.9,"#a3917e");
 villageRoad(root,[[55,34],[65,47],[62,64],[47,76],[29,79]],
 2.9,"#a3917e");

 // Curved central bazaar loop.
 villageRoad(root,[[-13,5],[-24,-7],[-22,-25],[-8,-37],[12,-40],
 [29,-29],[34,-11],[25,7],[8,15],[-7,12],[-13,5]],
 4.8,"#766f69");

 villageRoad(root,[[-22,-25],[-37,-19],[-43,-5],[-37,10],[-24,17]],
 2.7,"#a3917e");
 villageRoad(root,[[12,-40],[25,-52],[42,-55],[55,-47]],
 2.7,"#a3917e");

 // Haunted bungalow forest approach.
 villageRoad(root,[[9,-63],[25,-67],[39,-77],[56,-81],[72,-73],[79,-58]],
 3.6,"#766d65");

 // South-east farming road.
 villageRoad(root,[[4,38],[22,45],[39,43],[54,52],[67,68],[80,79]],
 3.2,"#a3917e");

 // Small footpaths.
 villageRoad(root,[[-31,-28],[-25,-39],[-11,-45],[2,-43]],
 1.8,"#c5b18f");
 villageRoad(root,[[72,24],[82,34],[84,48]],
 1.8,"#c5b18f");

 // Curved pedestrian connections from the roads to important places.
 // West residential house lanes.
 villageRoad(root,[[-61,-25],[-60,-19],[-61,-13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-48,-25],[-47,-19],[-48,-13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-35,-25],[-34,-19],[-35,-13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-22,-25],[-21,-19],[-22,-13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-61,7],[-61,13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-48,7],[-48,13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-35,7],[-35,13]],
 1.55,"#c5b18f");
 villageRoad(root,[[-22,7],[-22,13]],
 1.55,"#c5b18f");

 // Public buildings connect to the eastern public-district road.
 villageRoad(root,[[42,2],[43,6],[42,10]],
 1.7,"#c5b18f");
 villageRoad(root,[[58,2],[59,6],[58,10]],
 1.7,"#c5b18f");
 villageRoad(root,[[42,34],[43,30],[42,26]],
 1.7,"#c5b18f");
 villageRoad(root,[[58,34],[59,30],[58,26]],
 1.7,"#c5b18f");

 // Bazaar shop entrances and central square access.
 villageRoad(root,[[-31,13],[-31,9],[-31,5]],
 1.6,"#c5b18f");
 villageRoad(root,[[-29,-25],[-29,-29],[-29,-33]],
 1.6,"#c5b18f");
 villageRoad(root,[[18,-27],[18,-31],[18,-34]],
 1.6,"#c5b18f");
 villageRoad(root,[[29,15],[29,11],[29,7]],
 1.6,"#c5b18f");
 villageRoad(root,[[2,-12],[2,-6],[2,1]],
 1.8,"#c5b18f");

 // Family bungalow garden approach.
 villageRoad(root,[[-69,64],[-73,68],[-76,73]],
 1.9,"#b8a17e");

 // Haunted bungalow winding forest approach.
 villageRoad(root,[[79,-58],[76,-57],[72,-55]],
 2.0,"#a3917e");

 // Farm, pond and well pedestrian access.
 villageRoad(root,[[54,52],[52,56],[49,62]],
 1.8,"#b8a17e");
 villageRoad(root,[[67,68],[72,71],[76,75]],
 1.7,"#b8a17e");
 villageRoad(root,[[47,76],[42,74],[38,72]],
 1.6,"#b8a17e");
 createVillageStreetDetails(root);
 createVillageLandscaping(root);
 createVillageExtraGardens(root);
 createVillageScenicNature(root);
 settleVillageBirdsOnTrees(root);
}

function settleVillageBirdsOnTrees(root){
 const perches=root.userData.villageTreePerches||[];
 const birds=root.userData.natureBirds||[];
 root.userData.natureTreePerches=perches;

 if(!perches.length)return;
 birds.forEach((bird,i)=>{
  const perch=perches[(i*7)%perches.length];
  bird.root.position.set(perch.x,perch.y,perch.z);
  bird.target.set(perch.x,perch.y,perch.z);
  bird.state="tree";
  bird.wings.forEach(w=>w.pivot.rotation.z=0);
 });
}

function createVillageExtraGardens(root){
 const homes=[
  [-61,-13],[-48,-13],[-35,-13],[-22,-13],
  [-61,0],[-48,0],[-35,0],[-22,0],
  [-61,13],[-48,13],[-35,13],[-22,13]
 ];

 // Low compound walls and welcoming gates around the family homes.
 homes.forEach(([x,z],i)=>{
  const yard=group(root,x,0,z);
  const wallColour=["#d7bd91","#c9b18a","#d8c49e"][i%3];

  box(yard,-4.75,.42,0,.22,.84,9.45,wallColour);
  box(yard,4.75,.42,0,.22,.84,9.45,wallColour);
  box(yard,0,.42,-4.7,9.5,.84,.22,wallColour);

  // Front wall leaves a clear central gate opening.
  for(const side of [-1,1]){
   box(yard,side*3.05,.42,4.7,3.35,.84,.22,wallColour);
   box(yard,side*1.48,.58,4.7,.24,1.16,.28,"#805438");
  }
  box(yard,0,1.18,4.7,3.05,.14,.28,"#a8794e");

  // Small flower beds inside every compound.
  for(let j=0;j<5;j++){
   const f=sphere(yard,-2.8+j*1.35,.42,3.55,.18,
    ["#e95d80","#f5d05e","#f2eee1","#b77bd0","#ed8c49"][(j+i)%5]);
   f.scale.set(.9,.8,.9);
  }

  // Alternating compounds receive a small fruit or flowering tree.
  if(i%2===0){
   const t=tree(yard,i%4===0?-3.55:3.55,-2.65,.62);
   const fruitColours=["#f3bd35","#e78a25","#72a83e"];
   for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    sphere(t,Math.cos(a)*.83,3.2+(j%2)*.22,
     Math.sin(a)*.83,.14,fruitColours[j%3]);
   }
  }else{
   for(let j=0;j<3;j++){
    const bush=sphere(yard,-2.9+j*2.8,.65,-3.35,.55,
     ["#4d913e","#5a9e43","#478b3b"][j]);
    bush.scale.set(1.15,.8,.9);
   }
  }
 });

 // Roadside trees placed in staggered pairs along winding village roads.
 const roadside=[
  [-7,83,1.0,"flower"],[15,79,1.05,"mango"],
  [19,55,1.05,"mango"],[-4,34,.95,"flower"],
  [-19,18,.95,"mango"],[-20,-3,1.0,"flower"],
  [2,-19,.95,"mango"],[24,-42,1.0,"flower"],
  [4,-69,1.05,"mango"],[8,-83,1.0,"flower"],
  [-80,15,1.05,"mango"],[-80,-15,.95,"flower"],
  [-55,42,1.05,"mango"],[-28,48,.95,"flower"],
  [-55,-38,1.0,"flower"],[-30,-52,1.05,"mango"],
  [38,-62,1.05,"mango"],[86,-44,1.0,"flower"],
  [88,20,.95,"flower"],[74,84,1.0,"mango"]
 ];

 roadside.forEach(([x,z,scale,kind],i)=>{
  const t=tree(root,x,z,scale);
  if(kind==="mango"){
   const colours=["#f1b92f","#e88a28","#80ad3c","#e6c34b"];
   for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    sphere(t,Math.cos(a)*.83,3.05+(j%3)*.2,
     Math.sin(a)*.83,.145,colours[(i+j)%colours.length]);
   }
  }else{
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    sphere(t,Math.cos(a)*.92,3.0+(j%3)*.24,
     Math.sin(a)*.92,.17,
     ["#f3a0c4","#fff0e2","#f6c7d8"][j%3]);
   }
  }
 });

 // Extra curved flower borders beside paths and open garden corners.
 const beds=[
  [-74,20],[-74,-25],[-42,48],[-17,48],
  [25,48],[35,75],[76,45],[84,-18],
  [35,-70],[-5,-78]
 ];
 beds.forEach(([x,z],i)=>{
  const bed=group(root,x,0,z);
  box(bed,0,.12,0,4.0,.22,1.35,"#98704c");
  box(bed,0,.25,0,3.75,.10,1.15,"#477d3b");
  for(let j=0;j<7;j++){
   const f=sphere(bed,-1.55+j*.5,.48,(j%2)*.24,.17,
    ["#f4c95d","#ec7b9e","#fff0df","#bd83d0"][((i+j)%4)]);
   f.scale.set(.9,.85,.9);
  }
 });
}

if(kind==="city"){box(root,0,.01,0,10,.08,120,"#555b63");for(let i=0;i<24;i++){let x=(i%6-2.5)*16,z=(Math.floor(i/6)-1.5)*28,h=7+(i%4)*3;box(root,x,h/2,z,7,h,7,["#b6c5d9","#d69c72","#9da9b6"][i%3]);for(let yy=2;yy<h;yy+=2)for(let xx of [-2,0,2])box(root,x+xx,yy,z+3.56,1,.9,.08,"#9fd7e8")}for(let i=0;i<8;i++)tree(root,-48+i*13,48,1.25)}
if(kind==="beach"){box(root,0,-.02,-38,120,.08,35,"#45a6c8");for(let i=0;i<9;i++){tree(root,-48+i*12,10+(i%2)*10,1.4);box(root,-42+i*11,.1,30,4,.15,2,"#d9b77e")}for(let i=0;i<8;i++){const palm=group(root,-48+i*13,0, -5+i%3*6);cyl(palm,0,2,0,.12,.2,4,"#88603e");const leaf=mesh(palm,new THREE.ConeGeometry(.22,3,5),"#36824c",0,4,0);leaf.rotation.z=Math.PI/2}}


if(kind==="school"){
 // Separate school campus exterior.
 const campus=group(root,0,0,0);
 const wall="#f0dfbd",trim="#9b6845",roof="#45536c";
 // Main three-storey school building.
 box(campus,0,7,-10,42,14,28,wall);
 box(campus,0,14.25,-10,43,.5,29,trim);
 box(campus,0,15,-10,44,.9,30,roof);
 // Left and right classroom wings.
 box(campus,-25,5,-10,12,10,24,"#e8d5b4");
 box(campus,25,5,-10,12,10,24,"#e8d5b4");
 box(campus,-25,10.2,-10,13,.7,25,roof);
 box(campus,25,10.2,-10,13,.7,25,roof);
 // Central entrance tower and school sign.
 box(campus,0,10,5,13,20,5,"#f5e7ce");
 box(campus,0,20,5,14,1,6,roof);
 box(campus,0,16,7.65,8,1.8,.25,"#34445c");
 // Main entrance steps and columns.
 box(campus,0,.3,7,13,.6,5,"#c5b9a8");
 box(campus,0,.65,5,10,.35,2,"#ded3c1");
 for(const x of [-5,5]){
  box(campus,x,5.5,7,1,11,1,"#f8edda");
 }
 // Repeated large blue classroom windows.
 for(const x of [-17,-11,-5,5,11,17]){
  for(const y of [5,10]){
   box(campus,x,y,4.15,3.1,2.8,.18,"#75b8d0");
   box(campus,x,y,4.28,.16,3,.12,"#f7e8d0");
   box(campus,x,y,4.28,3.1,.16,.12,"#f7e8d0");
  }
 }
 for(const x of [-29,-25,25,29]){
  for(const z of [-17,-10,-3]){
   box(campus,x,5,z, .18,2.8,2.5,"#75b8d0");
  }
 }
 // Courtyard, walkways and playground.
 box(campus,0,.02,30,100,.12,48,"#79a95e");
 box(campus,0,.12,20,12,.18,25,"#c9b99b");
 box(campus,0,.13,40,42,.18,22,"#b7a98e");
 // Basketball court.
 box(campus,-29,.18,34,22,.18,15,"#c77e55");
 for(const x of [-40,-18]){
  box(campus,x,.3,34,.18,.08,15,"#fff1d0");
 }
 box(campus,-29,.3,34,22,.08,.18,"#fff1d0");
 // Goal posts.
 for(const x of [-39,-19]){
  box(campus,x,2,34,.25,4,.25,"#eeeeea");
  box(campus,x,4,34,2.5,.2,.2,"#eeeeea");
 }
 // Full campus boundary wall and decorative perimeter fencing.
 const boundary="#d8c9ad",iron="#35495a";
 box(campus,0,2.5,-34,112,5,1.2,boundary);
 box(campus,-55,2.5,14,1.2,5,96,boundary);
 box(campus,55,2.5,14,1.2,5,96,boundary);
 // Front boundary split into two sections, leaving a clear 20-unit gate opening.
 box(campus,-32.5,2.5,62,45,5,1.2,boundary);
 box(campus,32.5,2.5,62,45,5,1.2,boundary);
 // Decorative wall caps.
 box(campus,0,5.1,-34,114,.35,1.8,trim);
 box(campus,-55,5.1,14,1.8,.35,98,trim);
 box(campus,55,5.1,14,1.8,.35,98,trim);
 box(campus,-22,5.1,62,68,.35,1.8,trim);
 box(campus,22,5.1,62,68,.35,1.8,trim);
 // Strong boundary pillars.
 for(let x=-55;x<=55;x+=11){
  box(campus,x,3,-34,1.8,6.4,1.8,"#e8d9bd");
  box(campus,x,6.3,-34,2.5,.45,2.5,trim);
 }
 for(const x of [-55,55]){
  for(let z=-26;z<=54;z+=10){
   box(campus,x,3,z,1.8,6.4,1.8,"#e8d9bd");
   box(campus,x,6.3,z,2.5,.45,2.5,trim);
  }
 }
 for(const x of [-55,-44,-33,-22,22,33,44,55]){
  box(campus,x,3,62,1.8,6.4,1.8,"#e8d9bd");
  box(campus,x,6.3,62,2.5,.45,2.5,trim);
 }
 // Tall decorative metal railings along the boundary.
 for(let x=-50;x<=50;x+=2.5){
  box(campus,x,2.1,-34,.12,3.8,.12,iron);
 }
 for(const side of [-1,1]){
  for(let z=-29;z<=57;z+=2.5)
   box(campus,side*55,2.1,z,.12,3.8,.12,iron);
 }
 for(const x of [-52,-49,-46,-43,-40,-37,-34,-31,-28,-25,25,28,31,34,37,40,43,46,49,52]){
  box(campus,x,2.1,62,.12,3.8,.12,iron);
 }
 // Grand double-leaf entrance gate.
 for(const x of [-8,8]){
  box(campus,x,5.2,62,2.8,10.4,2.8,"#e9d8b9");
  box(campus,x,10.5,62,3.8,.8,3.8,trim);
  box(campus,x,11.2,62,1.2,.8,1.2,"#d8b56d");
 }
 box(campus,0,10.2,62,16,.8,2.5,roof);
 box(campus,0,11,62,12,1.1,1.1,trim);
 box(campus,0,11.1,62.65,9,.65,.12,"#f5e8cb");
 // Gate leaves with ornamental bars and cross rails.
 for(const side of [-1,1]){
  const gate=group(campus,side*8,0,62);
  box(gate,-side*3.8,3.5,0,7.6,.35,.35,iron);
  box(gate,-side*3.8,.7,0,7.6,.35,.35,iron);
  box(gate,-side*3.8,2.1,0,7.6,.22,.22,iron);
  for(let i=0;i<=6;i++){
   const x=-side*i*1.25;
   box(gate,x,2.1,0,.16,3.5,.16,"#c6a66d");
   sphere(gate,x,4.05,0,.2,"#d8b96f");
  }
 }
 // Wide entrance driveway and central pedestrian path.
 box(campus,0,.16,36,13,.18,50,"#777d80");
 box(campus,0,.27,36,.22,.04,48,"#e8dfc9");
 for(const x of [-6.3,6.3])
  box(campus,x,.28,36,.18,.05,48,"#e8dfc9");
 // Beautiful landscaped public park and lawns.
 box(campus,-29,.12,34,39,.16,35,"#64a85d");
 box(campus,29,.12,34,39,.16,35,"#64a85d");
 box(campus,-29,.2,34,5,.12,29,"#d7c49d");
 box(campus,29,.2,34,5,.12,29,"#d7c49d");
 // Curved-look garden paths and circular flower islands.
 for(const x of [-42,-29,-16,16,29,42]){
  const island=mesh(campus,new THREE.CylinderGeometry(3.2,3.2,.22,24),"#8cba68",x,.28,42);
  sphere(campus,x,.5,42,1.25,"#4c8f4c");
 }
 // Flower beds with colorful petals.
 const flowerColors=["#f4b6cf","#f4d35e","#ffffff","#c7a4ef","#f28c78"];
 function flower(x,z,color,scale=1){
  mesh(campus,new THREE.CylinderGeometry(.045,.06,.65*scale,6),"#397b43",x,.55*scale,z);
  for(let k=0;k<5;k++){
   const a=k*Math.PI*2/5;
   sphere(campus,x+Math.cos(a)*.19*scale,.9*scale,z+Math.sin(a)*.19*scale,.16*scale,color);
  }
  sphere(campus,x, .91*scale,z,.12*scale,"#e8bd49");
 }
 for(let i=0;i<48;i++){
  const x=-46+(i%12)*8.2;
  const z=18+Math.floor(i/12)*8;
  flower(x,z,flowerColors[i%flowerColors.length],.8+(i%3)*.12);
 }
 for(let i=0;i<30;i++){
  const x=-43+(i%10)*9;
  const z=55+(Math.floor(i/10)-1)*3;
  flower(x,z,flowerColors[(i+2)%flowerColors.length],.85);
 }
 // Additional large shade trees around the park.
 for(const [x,z,r] of [
  [-48,0,3.2],[48,0,3.2],[-48,18,3],[48,18,3],
  [-47,48,3.2],[47,48,3.2],[-35,53,2.7],[35,53,2.7],
  [-18,52,2.5],[18,52,2.5]
 ]){
  mesh(campus,new THREE.CylinderGeometry(.45,.7,5,9),"#805638",x,2.5,z);
  sphere(campus,x,6,z,r,"#39834a");
  sphere(campus,x-1.5,5.5,z+.5,r*.7,"#55a65b");
  sphere(campus,x+1.3,5.8,z-.4,r*.72,"#4a9852");
 }
 // Park benches.
 for(const [x,z] of [[-38,28],[-20,48],[20,48],[38,28]]){
  box(campus,x,.9,z,3,.35,.8,"#8b593a");
  box(campus,x,1.6,z-.3,3,1,.25,"#9a6746");
  for(const dx of [-1.1,1.1])
   box(campus,x+dx,.45,z,.16,.9,.16,"#424b50");
 }
 // Decorative garden lamp posts.
 for(const [x,z] of [[-45,12],[45,12],[-45,42],[45,42],[-18,55],[18,55]]){
  mesh(campus,new THREE.CylinderGeometry(.12,.18,4,8),"#39434b",x,2,z);
  box(campus,x,4.2,z,.8,.65,.8,"#f5dfa0");
  const glow=new THREE.PointLight("#ffe5a8",.35,9);
  glow.position.set(x,4.4,z);
  campus.add(glow);
 }
 // Flying birds: animated in the main render loop.
 const birds=[];
 for(let i=0;i<9;i++){
  const bird=group(campus,-35+(i%5)*17,17+(i%3)*3,-8+Math.floor(i/5)*15);
  sphere(bird,0,0,0,.34,"#303b49");
  const left=box(bird,-.48,.05,0,.72,.12,.3,"#455565");
  const right=box(bird,.48,.05,0,.72,.12,.3,"#455565");
  left.rotation.z=-.12;
  right.rotation.z=.12;
  bird.userData={baseX:bird.position.x,baseY:bird.position.y,baseZ:bird.position.z,phase:i*1.7,left,right};
  birds.push(bird);
 }
 // Trees and garden.
 for(const [x,z] of [[-43,-22],[43,-22],[-44,23],[44,23],[-38,42],[38,42],[-15,48],[15,48]]){
  const trunk=mesh(campus,new THREE.CylinderGeometry(.35,.55,4,8),"#80583b",x,2,z);
  sphere(campus,x,5,z,2.5,"#4f9255");
  sphere(campus,x-1,4.5,z+.5,1.7,"#62a866");
 }
 // School flag.
 box(campus,0,24,5,.18,8,.18,"#d8d8d8");
 box(campus,2,26,5,4,2.2,.12,"#e9a34c");

 // Fully separate, explorable school interior.
 const interior=group(root,0,0,0);
 interior.visible=false;
 const floor="#c9bda7",insideWall="#f0e8d8",wood="#916b4d";
 box(interior,0,0,0,48,.5,40,floor);
 // Outer walls.
 box(interior,0,7,-20,48,14,.7,insideWall);
 box(interior,0,7,20,48,14,.7,insideWall);
 box(interior,-24,7,0,.7,14,40,insideWall);
 box(interior,24,7,0,.7,14,40,insideWall);
 // Central corridor and classroom partitions.
 box(interior,-3,5,0,.3,10,39,"#d9cbb4");
 box(interior,3,5,0,.3,10,39,"#d9cbb4");
 for(const x of [-13,13]){
  box(interior,x,5,0,19,.3,.3,"#b7a58e");
 }
 // Upper floor gallery and balcony.
 box(interior,0,7.2,-10,44,.45,3,"#9a7959");
 box(interior,0,7.2,10,44,.45,3,"#9a7959");
 for(const z of [-11, -9, 9, 11]){
  box(interior,0,8,z,44,.18,.18,"#72583f");
 }
 for(let x=-21;x<=21;x+=3){
  box(interior,x,7.8,-11,.12,1,.12,"#72583f");
  box(interior,x,7.8,11,.12,1,.12,"#72583f");
 }
 // Classroom furniture helper.
 function desk(p,x,z){
  box(p,x,1.25,z,2,.18,1.2,wood);
  for(const dx of [-.8,.8])for(const dz of [-.4,.4])
   box(p,x+dx,.65,z+dz,.12,1,.12,"#51483e");
  box(p,x,2.1,z-1,1.5,1.5,.16,"#b18b65");
 }
 function classroom(cx,cz,boardColor="#315b55"){
  box(interior,cx,2.3,cz-7,8,2.8,.2,boardColor);
  for(let z=cz-3;z<=cz+5;z+=3)
   for(let x=cx-3;x<=cx+3;x+=3)desk(interior,x,z);
  box(interior,cx,5.8,cz+8,17,.18,.18,"#c4a77f");
 }
 // Four furnished rooms.
 classroom(-13,-10);
 classroom(-13,10,"#315a78");
 classroom(13,-10,"#315b55");
 classroom(13,10,"#4d5678");
 // Computer lab monitors.
 for(let z=-13;z<=-7;z+=3){
  for(let x=10;x<=16;x+=3){
   box(interior,x,2.7,z,1.6,.9,.18,"#343e4b");
   box(interior,x,2.15,z,1.8,.12,1,"#77716a");
  }
 }
 // Library bookshelves and reading tables.
 for(const x of [8,13,18]){
  box(interior,x,3,13,1,5,5,"#79583f");
  for(let y=1.5;y<5;y+=1.1)
   box(interior,x,y,10.35,.85,.12,4.4,"#c69b65");
 }
 for(const x of [10,16])desk(interior,x,17);
 // Science lab benches and equipment.
 for(const x of [-18,-13,-8]){
  box(interior,x,1.5,12,2.4,.25,4,"#899b9c");
  for(const z of [11,13])box(interior,x,2.5,z,.5,1,.5,"#9bd1d2");
 }
 // Reception and principal office.
 box(interior,-13,2, -17,8,2,.25,wood);
 box(interior,-13,1,-15,3,2,2,"#a88765");
 // Cafeteria tables.
 for(const x of [-17,-9,9,17]){
  box(interior,x,1.4,17,4,.2,2.5,"#b78b5d");
  for(const dx of [-1.5,1.5])box(interior,x+dx,.65,17,.15,1.3,.15,"#51483e");
 }
 // Main staircase.
 for(let i=0;i<9;i++){
  const step=box(interior,-.8,.45+i*.55,-15+i*1.3,3,.5,2.2,"#a58a6b");
  step.userData.walkableStair=true;
 }
 // Double entrance doors with animated hinges.
 const doorLeft=group(interior,-1.25,4,19.45);
 const doorRight=group(interior,1.25,4,19.45);
 box(doorLeft,1.25,0,0,2.5,8,.3,"#684a37");
 box(doorRight,-1.25,0,0,2.5,8,.3,"#684a37");
 for(const d of [doorLeft,doorRight]){
  box(d,0,0,.2,.12,7,.08,"#d7b77c");
  sphere(d,0,0,.35,.18,"#e5bd68");
 }
 // Bright room lights.
 for(const p of [[0,10,0],[-13,8,-10],[13,8,-10],[-13,8,10],[13,8,10]]){
  const light=new THREE.PointLight("#fff0d4",1.1,48);
  light.position.set(p[0],p[1],p[2]);
  interior.add(light);
 }
 // Interior size remains separate from campus exterior.
 interior.scale.setScalar(1.15);
 root.userData.schoolFX={campus,interior,doorLeft,doorRight,doorTarget:0,birds};
}


if(kind==="market"){
 // Independent Indian shopping bazaar.
 const ground="#c8b99d",road="#62666a",cream="#f1dfc0";
 box(root,0,.03,0,112,.12,112,"#9eaa83");

 // Outer market boundary, entrance and gate pillars.
 for(const x of [-52,52])box(root,x,3,0,1.2,6,104,"#d7c8aa");
 box(root,0,3,-52,104,6,1.2,"#d7c8aa");
 box(root,-34,3,52,36,6,1.2,"#d7c8aa");
 box(root,34,3,52,36,6,1.2,"#d7c8aa");
 for(const x of [-52,-34,34,52]){
  box(root,x,6.3,52,2.5,.5,2.5,"#a8784e");
 }
 // Grand market entrance.
 for(const x of [-10,10]){
  box(root,x,5,52,2.8,10,2.8,"#e8d4ae");
  box(root,x,10.2,52,3.8,.8,3.8,"#a8784e");
 }
 box(root,0,10,52,20,1,2.5,"#34485a");
 box(root,0,10.8,52.7,13,.6,.12,"#f5df9b");
 // Wide central shopping street.
 box(root,0,.15,0,18,.18,94,road);
 for(const x of [-8.7,8.7])box(root,x,.26,0,.18,.04,94,"#e9dfc9");
 // Side pedestrian walkways.
 for(const x of [-22,22])box(root,x,.18,0,7,.18,94,"#d5c4a2");

 // Colorful shop construction helper.
 const shopColors=["#e8a06b","#75a9bd","#d5a7c2","#d8b65f","#8db58a","#b49acb"];
 function makeShop(x,z,name,color,front){
  const g=group(root,x,0,z);
  box(g,0,4,0,14,8,13,color);
  box(g,0,8.2,0,14.5,.6,13.5,"#704f42");
  box(g,0,8.7,0,15,.35,14,"#d6b982");
  const f=front;
  box(g,0,3.5,f*6.65,10,5,.35,"#f2dfbd");
  box(g,0,6.4,f*6.9,12,1.5,.3,"#344b60");
  box(g,0,6.4,f*7.1,10,.16,.12,"#f7e6c4");
  // Shop counter and awning.
  box(g,0,1.4,f*7.1,11,1.5,1.1,"#805b42");
  box(g,0,4.9,f*7.7,13,.45,2.4,"#f0d7a8");
  for(let i=0;i<7;i++){
   box(g,-5.5+i*1.83,4.9,f*8.95,1.7,.5,.12,i%2?"#fff1d9":"#d85e54");
  }
  // Decorative side pillars.
  for(const px of [-6.3,6.3]){
   box(g,px,3.2,f*6.8,.45,6.4,.5,"#f7e9d1");
  }
  return g;
 }

 // Two rows of distinct shops facing the central bazaar street.
 const shopData=[
  ["VEGETABLES","#e4b86e","veg"],
  ["FRUITS","#e7a16c","fruit"],
  ["FISH MARKET","#8db9c7","fish"],
  ["CLOTHING","#d9a0b9","clothes"],
  ["GROCERY","#9fbd88","grocery"],
  ["SHOES & BAGS","#b2a1cf","shoes"],
  ["ELECTRONICS","#91a9bd","electronics"],
  ["SWEETS & SNACKS","#e8bd76","food"],
  ["GENERAL STORE","#c9a78d","general"],
  ["TOYS & GIFTS","#e2a0a0","toys"]
 ];
 const shops=[];
 for(let i=0;i<5;i++){
  const x=-36+i*18;
  shops.push({x,z:-29,front:1,type:shopData[i]});
  shops.push({x,z:29,front:-1,type:shopData[i+5]});
 }
 for(const item of shops){
  const [name,color,type]=item.type;
  const g=makeShop(item.x,item.z,name,color,item.front);
  g.userData.marketType=type;
  const f=item.front;
  // Bright shop display lighting.
  const light=new THREE.PointLight("#ffe0a8",.45,19);
  light.position.set(item.x,5,item.z+f*8);
  root.add(light);

  if(type==="veg"||type==="fruit"){
   const colors=type==="veg"
    ?["#d94e3e","#73a84e","#e4b94f","#8d5c9c","#e77d35"]
    :["#d94e3e","#e9c34d","#7cae55","#bd75a2","#e88d43"];
   for(let row=0;row<2;row++){
    for(let c=0;c<5;c++){
     const xx=item.x-4+c*2;
     const zz=item.z+f*(7.7+row*1.8);
     box(root,xx,.8,zz,1.7,1.1,1.5,"#916647");
     for(let k=0;k<4;k++){
      sphere(root,xx-.45+(k%2)*.7,1.55+Math.floor(k/2)*.25,zz-.35+(k%2)*.65,.42,colors[(c+k)%colors.length]);
     }
    }
   }
  }else if(type==="fish"){
   // Chilled fish counter with several fish-shaped displays.
   box(root,item.x,1.8,item.z+f*8,9,.5,2.5,"#d5e1e2");
   for(let k=0;k<5;k++){
    const xx=item.x-3.5+k*1.7;
    const zz=item.z+f*8;
    const fish=sphere(root,xx,2.25,zz,.65,"#a9c6cf");
    fish.scale.set(1.35,.48,.48);
    const tail=mesh(root,new THREE.ConeGeometry(.38,.65,3),"#789ba9",xx+(.9),2.25,zz);
    tail.rotation.z=-Math.PI/2;
   }
   box(root,item.x,2.7,item.z+f*8,9,.12,2.5,"#e9f4f5");
  }else if(type==="clothes"){
   for(let k=0;k<5;k++){
    const xx=item.x-4+k*2;
    box(root,xx,4.1,item.z+f*8,.12,2.4,.12,"#665344");
    box(root,xx,3.3,item.z+f*8,.95,1.4,.25,["#e45d79","#4e91c4","#e5b64f","#8e6bb0","#68a77b"][k]);
    box(root,xx,4.1,item.z+f*8,.9,.12,.12,"#d7c5a9");
   }
  }else if(type==="grocery"||type==="general"){
   for(let k=0;k<4;k++){
    box(root,item.x-4+k*2.5,2.5,item.z+f*8,1.5,2,.8,"#b68b5f");
    for(let j=0;j<3;j++)
     box(root,item.x-4+k*2.5,3.7,item.z+f*(7.7+j*.28),.38,.7,.3,["#d7a34b","#7b9e76","#c66b58"][j]);
   }
  }else if(type==="food"){
   for(let k=0;k<3;k++){
    const xx=item.x-3+k*3;
    cyl(g,xx-item.x,3.2,f*8,.8,.8,1.1,"#b66d3c");
    box(root,xx,4.1,item.z+f*8,1.6,.18,1.6,"#e8c58a");
   }
  }else if(type==="shoes"||type==="electronics"||type==="toys"){
   for(let k=0;k<4;k++){
    box(root,item.x-4+k*2.5,2.6,item.z+f*8,1.5,2,.8,"#b68b65");
   }
   if(type==="electronics"){
    for(let k=0;k<3;k++)box(root,item.x-3+k*3,4,item.z+f*8,.9,1.3,.18,"#303b49");
   }
  }
 }

 // Vegetable and fish open-air stalls in the side market.
 for(let i=0;i<4;i++){
  const x=-36+i*24;
  const stall=group(root,x,0,-7);
  box(stall,0,3,0,9,.3,7,"#d9b47b");
  for(const dx of [-4,4])for(const dz of [-3,3])
   box(stall,dx,1.5,dz,.2,3,.2,"#75553b");
  box(stall,0,4,0,10,.3,8,["#d95c54","#e6bd65","#6c9eae","#a78bc0"][i]);
  for(let k=0;k<5;k++){
   box(root,x-3.5+k*1.7,1.3,-7,1.4,1.2,1.2,"#9a704e");
   sphere(root,x-3.5+k*1.7,2,-7,.55,["#d94e3e","#e7c04f","#74a64f"][k%3]);
  }
 }

 // Street food corner with tables and parasols.
 for(let i=0;i<3;i++){
  const x=-30+i*30,z=9;
  cyl(root,x,3,z,3.8,3.8,.3,"#d8a65e");
  cyl(root,x,5,z,2.9,2.9,3.5,["#d65c53","#e8bd62","#6d9eaf"][i]);
  for(let k=0;k<2;k++){
   box(root,x-1.4+k*2.8,1.2,z+4,1.8,.3,1.8,"#9b704d");
  }
 }

 // Decorative trees, planters and street lamps.
 for(const x of [-47,47]){
  for(const z of [-35,-10,15,40]){
   mesh(root,new THREE.CylinderGeometry(.35,.5,4,8),"#805638",x,2,z);
   sphere(root,x,5,z,2.7,"#4c9555");
   sphere(root,x-1.2,4.7,z+.4,1.8,"#65aa62");
  }
 }
 for(const x of [-20,20]){
  for(const z of [-40,-15,15,40]){
   mesh(root,new THREE.CylinderGeometry(.12,.18,5,8),"#454b50",x,2.5,z);
   box(root,x,5.2,z,.8,.7,.8,"#ffe3a0");
  }
 }
 // Park seating and flower planters near entrance.
 for(const x of [-25,25]){
  box(root,x,.8,44,3,.3,.8,"#8b6345");
  box(root,x,1.4,43.7,3,1,.2,"#9a704d");
  for(let i=0;i<6;i++){
   sphere(root,x-2.5+i,1,38,.3,["#e77e91","#eac65e","#fff0d2"][i%3]);
  }
 }
 // Small decorative sign pylons and entrance plaza.
 box(root,0,2,47,12,4,.7,"#45566b");
 box(root,0,4.2,47,10,.45,.3,"#e5c27b");

 // Living bazaar: sellers, shoppers and animated shopping bags.
 const marketPeople=[];
 function makeMarketPerson(x,z,shirt,skin,isSeller=false,bagColor="#d7a64d"){
  const person=group(root,x,0,z);
  const torso=group(person,0,1.75,0);
  box(torso,0,0,0,.95,1.25,.55,shirt);
  sphere(person,0,2.65,0,.48,skin);
  sphere(person,-.17,2.72,.39,.07,"#292522");
  sphere(person,.17,2.72,.39,.07,"#292522");
  box(person,0,2.38,.39,.42,.09,.08,"#704c39");
  const leftArm=group(person,-.58,2.15,0);
  box(leftArm,0,-.43,0,.27,.95,.3,shirt);
  sphere(leftArm,0,-.92,.02,.17,skin);
  const rightArm=group(person,.58,2.15,0);
  box(rightArm,0,-.43,0,.27,.95,.3,shirt);
  sphere(rightArm,0,-.92,.02,.17,skin);
  const leftLeg=group(person,-.25,1.15,0);
  box(leftLeg,0,-.48,0,.34,.95,.4,"#34465a");
  const rightLeg=group(person,.25,1.15,0);
  box(rightLeg,0,-.48,0,.34,.95,.4,"#34465a");
  box(person,0,.12,.2,.82,.22,.85,"#493a32");

  let bag=null;
  if(!isSeller){
   bag=group(person,.9,.8,.05);
   box(bag,0,.25,0,.65,.65,.35,bagColor);
   box(bag,0,.62,0,.42,.12,.12,"#654a35");
  }
  person.userData.marketPerson={
   seller:isSeller,leftArm,rightArm,leftLeg,rightLeg,
   bag,phase:Math.random()*6.28,
   startX:x,startZ:z,
   direction:Math.random()<.5?1:-1
  };
  marketPeople.push(person);
  return person;
 }

 const sellerShirts=["#df805b","#6e9eb8","#a17ab5","#78a779","#d0a34f"];
 const skins=["#d7a17c","#b87957","#efc6a0","#985e43","#dcae87"];
 // One dedicated shopkeeper for every shop, standing behind its counter.
 for(let i=0;i<shops.length;i++){
  const shop=shops[i];
  const x=shop.x;
  const z=shop.z+shop.front*4.5;
  const seller=makeMarketPerson(
   x,z,sellerShirts[i%sellerShirts.length],
   skins[i%skins.length],true
  );
  seller.rotation.y=shop.front===1?0:Math.PI;
  seller.userData.marketPerson.shopIndex=i;
 }
 // Customers visit shops one by one, stop at counters and buy items.
 const customerShirts=["#e36e79","#4c91b9","#d5a94f","#7d9f72","#a27db8","#e39a62","#6a9e9a","#c77f9c"];
 for(let i=0;i<8;i++){
  const x=-7+(i%4)*4.5;
  const z=2+Math.floor(i/4)*4;
  const shopper=makeMarketPerson(
   x,z,customerShirts[i],skins[(i+2)%skins.length],false,
   ["#d7a64d","#c96c58","#6397ad","#8aab70"][i%4]
  );
  const u=shopper.userData.marketPerson;
  u.shopIndex=i%shops.length;
  u.phaseState="walk";
  u.waitTimer=0;
  u.walkSpeed=5.2+(i%3)*.35;
  u.shopping=true;
 }
 root.userData.marketFX={people:marketPeople,shops:shops};

}

if(kind==="horror"){
 // Compact, independent haunted estate.
 // All geometry stays inside this world group.
 const stone="#34333b",darkStone="#22232b";
 const wood="#39262a",iron="#343b46";
 const fogs=[];

 // Dark courtyard ground.
 box(root,0,.015,0,160,.12,176,"#202129");
 box(root,0,.015,27,15,.12,48,"#51464a");

 // Boundary wall: rear and side walls.
 box(root,0,3,-51,106,6,2.8,stone);
 box(root,-52,3,0,2.8,6,104,stone);
 box(root,52,3,0,2.8,6,104,stone);

 // Front boundary, leaving a large entrance for the gate.
 box(root,-30,3,51,44,6,2.8,stone);
 box(root,30,3,51,44,6,2.8,stone);

 // Wall top coping and corner pillars.
 for(const x of [-52,52]){
  for(const z of [-51,51]){
   box(root,x,4.2,z,4.5,8.4,4.5,"#45434c");
   mesh(root,new THREE.ConeGeometry(2.8,2.5,4),darkStone,x,9.4,z);
  }
 }

 // Repeating stone caps along the boundary.
 for(let x=-45;x<=45;x+=9){
  box(root,x,6.25,-51,1.5,.65,3.1,"#55515a");
 }
 for(let z=-42;z<=42;z+=9){
  box(root,-52,6.25,z,3.1,.65,1.5,"#55515a");
  box(root,52,6.25,z,3.1,.65,1.5,"#55515a");
 }

 // Main entrance pillars.
 for(const x of [-9,9]){
  box(root,x,4.5,51,3.5,9,4.2,"#51434a");
  box(root,x,9.2,51,5,.8,5.5,"#77707a");
  mesh(root,new THREE.ConeGeometry(2.2,2.8,5),iron,x,11,51);
 }

 // Closed old iron gate.
 for(let x=-7.5;x<=7.5;x+=1.5){
  box(root,x,3.1,49.7,.22,5.8,.35,iron);
  mesh(root,new THREE.ConeGeometry(.22,.85,5),iron,x,6.45,49.7);
 }
 box(root,0,1.1,49.7,16,.28,.45,"#77717a");
 box(root,0,5.6,49.7,16,.35,.5,iron);
 box(root,0,2.7,49.7,.35,.45,.65,"#a27a43");


 // GRAND GOTHIC HAUNTED MANSION
 // Massive central mansion with two wings and multiple towers.
 const mansion=group(root,0,0,-18);
 const mansionStone="#51454a";
 const mansionDark="#29242d";
 const mansionTrim="#77707a";
 const mansionRoof="#211e29";
 const mansionWood="#39262a";

 // Large stone foundation and raised entrance platform.
 box(mansion,0,1,0,48,2,31,"#4b4445");
 box(mansion,0,2.1,0,45,1,28,"#62575a");

 // Main central building: three visible levels.
 box(mansion,0,10,0,34,17,25,mansionStone);
 box(mansion,0,19.2,-1,32,1.2,24,mansionDark);

 // Large left and right mansion wings.
 for(const side of [-1,1]){
  const wing=group(mansion,side*19,0,1);
  box(wing,0,8,0,15,13,25,"#493d45");
  box(wing,0,14.8,-.5,16,1,26,mansionDark);

  // Tall wing roofs.
  const roof=box(wing,0,17.4,0,19,1.2,29,mansionRoof);
  roof.rotation.z=side*.035;

  // Roof ridge and decorative pointed gables.
  box(wing,0,18.1,-1,17,.55,1.1,"#39313c");
  mesh(wing,new THREE.ConeGeometry(5,7,4),
       mansionRoof,0,21,8);
  mesh(wing,new THREE.ConeGeometry(4.5,6,4),
       mansionRoof,0,20.5,-9);

  // Wing facade pillars and stone trim.
  for(const z of [-10,-3,4,10]){
   box(wing,side*-6,8,z,.8,12,.9,"#302a33");
   box(wing,side*6,8,z,.8,12,.9,"#302a33");
  }

  // Large side balconies.
  box(wing,0,10.5,13,12,.45,2.2,"#302a33");
  box(wing,0,11.5,14,12,.22,.22,mansionTrim);
  for(let x=-5.5;x<=5.5;x+=1.1){
   box(wing,x,11,14,.16,1,.16,mansionTrim);
  }
 }

 // Central grand entrance tower.
 const centralTower=group(mansion,0,0,7);
 box(centralTower,0,15,0,15,26,13,"#493e47");
 box(centralTower,0,28,0,17,1.2,15,mansionDark);
 box(centralTower,0,29.2,0,13,.5,12,mansionTrim);
 mesh(centralTower,new THREE.ConeGeometry(11,15,4),
      mansionRoof,0,37,0);
 mesh(centralTower,new THREE.ConeGeometry(2,5,4),
      "#171720",0,46,0);

 // Tall side towers, one on each wing.
 let towerWin=null;
 for(const side of [-1,1]){
  const tower=group(mansion,side*20,0,-7);
  box(tower,0,12,0,9,23,10,"#40363f");
  box(tower,0,23.8,0,11,.9,12,mansionDark);
  box(tower,0,25,0,9,.35,10,mansionTrim);
  mesh(tower,new THREE.ConeGeometry(7.5,12,5),
       "#211d29",0,31,0);

  const win=box(tower,0,14,5.15,2.2,4,.2,"#a20e29");
  win.material.emissive.set("#bd102c");
  win.material.emissiveIntensity=.8;
  if(side===1)towerWin=win;

  // Narrow tower corner columns.
  for(const x of [-3.7,3.7]){
   box(tower,x,12,5.1,.65,23,.7,"#29252d");
  }
 }

 // Gothic pointed windows with dark frames and red glass.
 function hauntedWindow(x,y,z,w=2.8,h=4){
  box(mansion,x,y,z,w+.9,h+.8,.75,"#211b25");
  const glass=box(mansion,x,y,z+.42,w,h,.18,"#8b1829");
  glass.material.emissive.set("#b20b27");
  glass.material.emissiveIntensity=.85;

  box(mansion,x,y,z+.55,.2,h+.2,.2,"#28232c");
  box(mansion,x,y,z+.56,w+.2,.2,.2,"#28232c");

  // Pointed gothic arch above each window.
  mesh(mansion,new THREE.ConeGeometry(w*.58,1.7,3),
       "#29232e",x,y+h*.5+.8,z+.2);
  return glass;
 }

 // Main facade windows on three floors.
 for(const y of [6.2,12.2,21]){
  for(const x of [-13,-7,7,13]){
   hauntedWindow(x,y,12.65,2.5,3.8);
  }
 }

 // Grand central upper windows.
 for(const y of [17,25]){
  hauntedWindow(0,y,13.7,3.2,4.4);
 }

 // Side wing windows.
 for(const side of [-1,1]){
  for(const z of [-8,-1,6]){
   const glass=box(mansion,side*26,8,z,.2,4,3,"#8b1829");
   glass.material.emissive.set("#a10c25");
   glass.material.emissiveIntensity=.75;

   box(mansion,side*26.2,8,z,.3,4.7,3.7,"#211b25");
  }
 }

 // Grand entrance: deep doorway, heavy doors and stairs.
 box(mansion,0,6,13.15,7,10,.8,"#17151c");
 // Two heavy hinged entrance leaves; animation opens them automatically.
 const doorAssembly=group(mansion,0,0,0);
 const doorLeft=group(doorAssembly,-2.15,5.8,13.82);
 const doorRight=group(doorAssembly,2.15,5.8,13.82);
 box(doorLeft,1.075,0,0,2.15,8,.28,mansionWood);
 box(doorRight,-1.075,0,0,2.15,8,.28,mansionWood);
 for(const [leaf,cx] of [[doorLeft,1.075],[doorRight,-1.075]]){
  box(leaf,cx,0,.18,.14,7.6,.08,mansionTrim);
  box(leaf,cx,2.5,.19,1.5,.18,.08,"#211a22");
  box(leaf,cx,-2.5,.19,1.5,.18,.08,"#211a22");
  const handle=mesh(leaf,new THREE.SphereGeometry(.16,12,10),
                    "#d6a34f",cx+(cx>0?-.55:.55),0,.28);
 }


 // Heavy entrance columns.
 for(const x of [-5,5]){
  box(mansion,x,6.5,14,1.3,12,1.5,"#302a33");
  box(mansion,x,12.8,14,2,1,2,mansionTrim);
  box(mansion,x,1.2,14,2.1,1.1,2.1,mansionTrim);
 }

 // Wide staircase: lower courtyard steps rise toward the mansion entrance.
 // The highest step meets the raised entrance platform.
 for(let i=0;i<8;i++){
  const step=box(
   mansion,
   0,
   .16+i*.32,
   23.8-i*1.2,
   10.5-i*.22,
   .32,
   1.5,
   "#69616a"
  );
  step.userData.walkableStair=true;
 }

 // Main entrance canopy.
 box(mansion,0,13.5,15,13,.7,4,mansionDark);
 const canopy=box(mansion,0,14.1,15,15,.5,5,mansionRoof);
 canopy.rotation.x=.08;
 for(const x of [-5.5,5.5]){
  box(mansion,x,10,15,.65,7,.7,mansionTrim);
 }

 // Broken balconies on upper floors.
 for(const side of [-1,1]){
  box(mansion,side*13,16,13.8,9,.4,3,"#342b33");
  box(mansion,side*13,17,15.1,9,.22,.22,mansionTrim);
  for(let x=-4;x<=4;x+=1.3){
   if(Math.abs(x)>2.7 && x*side>0)continue;
   box(mansion,side*13+x,16.6,15.1,.16,1,.16,mansionTrim);
  }
 }

 // Roofs over central wings and decorative ridges.
 const mainRoofA=box(mansion,0,23,-5,38,1.3,17,mansionRoof);
 mainRoofA.rotation.x=.48;
 const mainRoofB=box(mansion,0,23,7,38,1.3,17,mansionRoof);
 mainRoofB.rotation.x=-.48;
 box(mansion,0,29,1,39,.8,1.8,"#171820");

 // Chimneys with dark openings.
 for(const x of [-15,-8,8,15]){
  box(mansion,x,25,-5,3,7,3,"#39323a");
  box(mansion,x,28.7,-5,3.8,.7,3.8,"#211e27");
  box(mansion,x,28.9,-5,1.5,.12,1.5,"#100f15");
 }

 // Stone gargoyles and creepy roof ornaments.
 for(const x of [-15,-7,7,15]){
  mesh(mansion,new THREE.ConeGeometry(1.6,3.8,5),
       "#29232e",x,25,13);
  mesh(mansion,new THREE.SphereGeometry(.85,10,8),
       "#625761",x,26.8,13);
 }

 // Broken facade details and cracked-looking dark stone strips.
 for(const x of [-21,-17,17,21]){
  box(mansion,x,8,13.2,.35,15,.4,"#211e27");
 }
 for(const x of [-12,12]){
  box(mansion,x,3,13.4,1.1,2.5,.55,"#29232c");
 }

 // Keep tower window reference for the existing horror light animation.
 // Old dead trees with thick branching silhouettes.
 const treePivots=[];
 function deadTree(x,z,height,lean){
  const treeStart=root.children.length;
  const top=height;
  const inward=x<0?1:-1;

  // Massive S-shaped crooked tree trunk.
  // Three thick curved sections create a natural old haunted-tree shape.

  function limb(ax,ay,az,bx,by,bz,r){
   const A=new THREE.Vector3(ax,ay,az);
   const B=new THREE.Vector3(bx,by,bz);
   const d=B.clone().sub(A);
   const part=mesh(root,
    new THREE.CylinderGeometry(r*.58,r,d.length(),8),
    "#382b2d",0,0,0);
   part.position.copy(A.clone().add(B).multiplyScalar(.5));
   part.quaternion.setFromUnitVectors(
    new THREE.Vector3(0,1,0),d.normalize()
   );
  }

  // Thick curved trunk: bends one way, then back again.
  limb(x,0,z,
       x+lean*top*.55,top*.30,z,3.2);
  limb(x+lean*top*.55,top*.30,z,
       x-lean*top*.75,top*.66,z,2.65);
  limb(x-lean*top*.75,top*.66,z,
       x+lean*top*.35,top,z,2.05);

  const base=top*.57;

  // Huge crooked branches bending towards the bungalow.
  limb(x,base,z,
       x+inward*9,base+4,z+1,1.65);
  limb(x+inward*9,base+4,z+1,
       x+inward*17,base+7,z+2,1.15);
  limb(x+inward*9,base+4,z+1,
       x+inward*13,base+11,z-2,.95);
  limb(x+inward*13,base+11,z-2,
       x+inward*17,base+14,z-3,.7);

  // Second heavy branch with crooked upward fork.
  limb(x,base+2,z,
       x-inward*6,base+7,z+2,1.3);
  limb(x-inward*6,base+7,z+2,
       x-inward*11,base+10,z+3,.9);
  limb(x-inward*6,base+7,z+2,
       x-inward*8,base+14,z-2,.85);

  // Tall broken upper branches.
  limb(x,base+5,z,
       x+inward*3,base+13,z-3,.95);
  limb(x+inward*3,base+13,z-3,
       x+inward*7,base+17,z-4,.65);
  limb(x,base+8,z,
       x-inward*4,base+16,z+2,.8);
  limb(x-inward*4,base+16,z+2,
       x-inward*8,base+19,z+3,.55);

  // Keep whole tree under one pivot for slow wind sway.
  const pivot=group(root,x,0,z);
  const parts=root.children.slice(treeStart,root.children.length-1);
  parts.forEach(part=>{
   root.remove(part);
   part.position.x-=x;
   part.position.z-=z;
   pivot.add(part);
  });
  pivot.rotation.z=lean;
  pivot.userData.baseRotation=lean;
  treePivots.push(pivot);

  // Add one hanging skeleton to the first large haunted tree.
  if(!root.userData.hangingSkeletonAdded){
   root.userData.hangingSkeletonAdded=true;

   const skeleton=group(
    pivot,inward*13,base+7,z-2
   );

   const boneColor="#d6c9a8";
   const dark="#100e13";

   function bone(ax,ay,az,bx,by,bz,r=.13){
    const A=new THREE.Vector3(ax,ay,az);
    const B=new THREE.Vector3(bx,by,bz);
    const d=B.clone().sub(A);
    const part=mesh(skeleton,
     new THREE.CylinderGeometry(r*.75,r,d.length(),7),
     boneColor,0,0,0);
    part.position.copy(A.clone().add(B).multiplyScalar(.5));
    part.quaternion.setFromUnitVectors(
     new THREE.Vector3(0,1,0),d.normalize()
    );
   }

   // Hanging rope above the skull.
   bone(0,7.2,0,0,5.65,0,.11);

   // Skull and jaw.
   mesh(skeleton,new THREE.SphereGeometry(.85,14,12),
    boneColor,0,4.85,0);
   mesh(skeleton,new THREE.BoxGeometry(1.05,.32,.75),
    boneColor,0,4.25,.02);

   // Deep black eye sockets and nose.
   mesh(skeleton,new THREE.SphereGeometry(.25,10,8),
    dark,-.34,4.95,.68);
   mesh(skeleton,new THREE.SphereGeometry(.25,10,8),
    dark,.34,4.95,.68);
   mesh(skeleton,new THREE.ConeGeometry(.13,.28,5),
    dark,0,4.52,.72);

   // Spine, ribs and pelvis.
   bone(0,4.0,0,0,1.9,0,.19);
   bone(-.72,2.0,0,.72,2.0,0,.24);

   for(let i=0;i<4;i++){
    const y=3.75-i*.43;
    bone(0,y,0,-.85,y-.12,.04,.13);
    bone(0,y,0,.85,y-.12,.04,.13);
   }

   // Arms hanging loosely.
   bone(-.55,3.8,0,-1.35,3.05,.02,.19);
   bone(-1.35,3.05,.02,-1.55,2.05,.08,.15);
   bone(.55,3.8,0,1.35,3.05,.02,.19);
   bone(1.35,3.05,.02,1.55,2.05,.08,.15);

   // Legs dangling below the pelvis.
   bone(-.35,1.9,0,-.48,.85,0,.2);
   bone(-.48,.85,0,-.5,.05,.12,.15);
   bone(.35,1.9,0,.48,.85,0,.2);
   bone(.48,.85,0,.5,.05,.12,.15);

   skeleton.rotation.z=-.08;
   skeleton.userData.hanging=true;
  }
 }
 deadTree(-35,17,36,-.08);
 deadTree(34,12,34,.12);
 deadTree(25,-42,32,-.13);
 deadTree(-39,-37,27,.1);


 // MOONLIT HORROR APPROACH
 // Wide outside road for future cars and walking characters.
 box(root,0,.10,61,22,.16,22,"#514b50");
 box(root,0,.105,73,150,.17,12,"#34343d");
 box(root,0,.20,73,150,.08,.32,"#77717a");
 for(const x of [-55,-35,-15,15,35,55])
  box(root,x,.205,73,8,.035,.22,"#b9a88c");

 // Large glowing full moon behind the haunted bungalow.
 const moonHalo=new THREE.Mesh(
  new THREE.SphereGeometry(15,24,18),
  new THREE.MeshBasicMaterial({
   color:"#8dbbe8",transparent:true,opacity:.16,depthWrite:false
  })
 );
 moonHalo.position.set(25,55,-55);
 root.add(moonHalo);

 const moon=new THREE.Mesh(
  new THREE.SphereGeometry(10.5,32,24),
  new THREE.MeshBasicMaterial({color:"#d9eaff"})
 );
 moon.position.set(25,55,-58);
 root.add(moon);

 const moonLight=new THREE.PointLight("#9fc8ff",1.35,190);
 moonLight.position.set(25,52,-48);
 root.add(moonLight);

 // Clouds passing slowly in front of the moon.
 const moonClouds=[];
 for(let i=0;i<3;i++){
  const cloud=new THREE.Mesh(
   new THREE.SphereGeometry(1,14,8),
   new THREE.MeshBasicMaterial({
    color:"#7186a5",transparent:true,opacity:.19,depthWrite:false
   })
  );
  cloud.position.set(-20+i*24,51+(i%2)*4,-48-i*1.5);
  cloud.scale.set(15,2.2,2.1);
  root.add(cloud);
  moonClouds.push(cloud);
 }

 // Large scary trees framing the entrance.
 deadTree(-45,34,40,-.13);
 deadTree(45,32,38,.13);

 // Vintage yellow street lamps.
 const streetLights=[];
 function horrorStreetLamp(x,z){
  cyl(root,x,2.2,z,.22,.3,4.4,"#25252c");
  cyl(root,x,4.45,z,.55,.42,.25,"#3c343b");
  box(root,x,5.25,z,.95,1.25,.95,"#292832");
  const glass=box(root,x,5.25,z,.68,.88,.68,"#f3c875");
  glass.material=new THREE.MeshBasicMaterial({
   color:"#ffd98b",transparent:true,opacity:.78
  });
  box(root,x,5.95,z,1.12,.18,1.12,"#25242c");
  mesh(root,new THREE.ConeGeometry(.72,.65,4),"#25242c",x,6.35,z);
  // Clearly visible glowing bulb inside the lamp.
  const bulb=new THREE.Mesh(
   new THREE.SphereGeometry(.34,14,12),
   new THREE.MeshBasicMaterial({
    color:"#ffe09a"
   })
  );
  bulb.position.set(x,5.25,z);
  root.add(bulb);

  // Soft visible halo around the bulb.
  const halo=new THREE.Mesh(
   new THREE.SphereGeometry(1.05,12,10),
   new THREE.MeshBasicMaterial({
    color:"#ffbd58",
    transparent:true,
    opacity:.16,
    depthWrite:false
   })
  );
  halo.position.set(x,5.25,z);
  root.add(halo);

  const glow=new THREE.PointLight("#ffc66e",1.0,55);
  glow.position.set(x,5.1,z);
  root.add(glow);
  glow.userData.bulb=bulb;
  glow.userData.halo=halo;
  streetLights.push(glow);
 }
 for(const z of [36,15,-3]){
  horrorStreetLamp(-14,z);
  horrorStreetLamp(14,z);
 }
 horrorStreetLamp(-20,62);
 horrorStreetLamp(20,62);

 // Small graveyard beside the bungalow.
 for(let i=0;i<8;i++){
  const x=-31+(i%4)*5.5;
  const z=-3+Math.floor(i/4)*7;
  const grave=box(root,x,1.3,z,2.4,2.6,1.1,"#77717b");
  grave.rotation.z=(i%2?.08:-.1);
  box(root,x,2.65,z,2.7,.35,1.25,"#918895");
  if(i%3===0){
   box(root,x,3.3,z,.28,2,.3,"#77717b");
   box(root,x,3.7,z,.95,.25,.3,"#77717b");
  }
 }

 // Abandoned stone well.
 cyl(root,-22,.8,17,3.2,3.5,1.5,"#57535d");
 cyl(root,-22,1.55,17,3.4,3.4,.35,"#8b8288");
 cyl(root,-22,1.75,17,2.65,2.65,.08,"#10151d");
 for(const x of [-25,-19]){
  box(root,x,4.3,17,.35,5.2,.35,"#49363a");
 }
 box(root,-22,6.9,17,7,.4,.7,"#49363a");
 box(root,-22,7.2,17,5,.25,.45,"#76616a");

 // Broken fence and scattered stones.
 for(let i=0;i<9;i++){
  const x=19+i*2.1;
  box(root,x,.8,31,.2,1.6,.2,iron);
 }
 box(root,27,1.1,31,17,.18,.2,iron);
 for(const [x,z] of [[-15,30],[14,24],[37,-17],[-38,-12],[5,-43]]){
  const rock=mesh(root,new THREE.DodecahedronGeometry(1.2,0),
   "#55515a",x,.7,z);
  rock.scale.set(1.6,.7,1.1);
 }

 // Dim red lights around the haunted house.
 const redLight1=new THREE.PointLight("#b20b2b",1.1,95);
 redLight1.position.set(-18,10,-5);
 root.add(redLight1);
 const redLight2=new THREE.PointLight("#9b102a",.9,85);
 redLight2.position.set(18,9,-15);
 root.add(redLight2);

 // Low fog patches: static, no extra animation loop.
 for(let i=0;i<5;i++){
  const fog=new THREE.Mesh(
   new THREE.SphereGeometry(1,12,8),
   new THREE.MeshBasicMaterial({
    color:"#9ca3b3",transparent:true,opacity:.075,
    depthWrite:false
   })
  );
  fog.position.set(-35+i*17,.9,25+(i%2)*9);
  fog.scale.set(12,1.1,4.5);
  root.add(fog);
  fog.userData.baseX=fog.position.x;
  fog.userData.baseZ=fog.position.z;
  fog.userData.phase=i*1.7;
  fogs.push(fog);
 }

 // Lightweight floating ghost: one body, one tail and glowing eyes.
 const ghost=group(root,0,8,-4);
 const ghostMat=new THREE.MeshBasicMaterial({
  color:"#e8f4ff",transparent:true,opacity:.78,
  depthWrite:false
 });
 const ghostBody=new THREE.Mesh(
  new THREE.SphereGeometry(2.1,14,10),ghostMat
 );
 ghostBody.scale.set(.78,1.15,.62);
 ghost.add(ghostBody);
 const ghostTail=new THREE.Mesh(
  new THREE.ConeGeometry(1.45,3.1,10),ghostMat
 );
 ghostTail.position.y=-3.1;
 ghostTail.rotation.x=Math.PI;
 ghost.add(ghostTail);
 const eyeMat=new THREE.MeshBasicMaterial({color:"#ff243e"});
 for(const ex of [-.65,.65]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.19,8,8),eyeMat);
  eye.position.set(ex,.35,1.12);
  ghost.add(eye);
 }
 const ghostGlow=new THREE.PointLight("#b9dfff",1.1,24);
 ghost.add(ghostGlow);
 // Ghost is intentionally non-solid: it can pass through every object.
 ghost.traverse(o=>{o.userData.noCollision=true;});

 ghost.userData.baseY=8;
 ghost.userData.phase=Math.random()*Math.PI*2;

 // Ten lightweight flying bats with individually moving wings.
 const bats=[];
 const batWingGeometry=new THREE.BufferGeometry();
 batWingGeometry.setAttribute("position",new THREE.Float32BufferAttribute([
  0,0,0, -1.5,.35,0, -.75,-.32,0
 ],3));
 batWingGeometry.computeVertexNormals();

 for(let i=0;i<10;i++){
  const bat=group(root);
  const body=new THREE.Mesh(
   new THREE.SphereGeometry(.48,8,6),
   new THREE.MeshBasicMaterial({color:"#17151d"})
  );
  body.scale.set(1.35,.65,.65);
  bat.add(body);

  const wingMat=new THREE.MeshBasicMaterial({
   color:"#211923",side:THREE.DoubleSide
  });
  const left=new THREE.Mesh(batWingGeometry,wingMat);
  left.position.x=-.35;
  const right=new THREE.Mesh(batWingGeometry,wingMat);
  right.position.x=.35;
  right.scale.x=-1;
  bat.add(left,right);

  bat.userData.phase=Math.random()*Math.PI*2;
  bat.userData.radius=12+Math.random()*27;
  bat.userData.centerX=(Math.random()-.5)*55;
  bat.userData.centerZ=(Math.random()-.5)*85;
  bat.userData.baseY=12+Math.random()*22;
  bats.push({root:bat,left,right});
 }


 // ---------- EXPLOREABLE HAUNTED MANSION INTERIOR ----------
 const interior=group(root,0,0,0);
 interior.name="haunted-mansion-interior";
 interior.visible=false;

 const insideStone="#49434a";
 const insideDark="#25232b";
 const insideWood="#39282a";
 const insideGold="#9a7848";

 // Main interior floor and perimeter walls.
 box(interior,0,-.25,0,58,.5,48,"#39343b");
 box(interior,0,15,-24,58,30,.8,insideStone);
 box(interior,-29,15,0,.8,30,48,insideStone);
 box(interior,29,15,0,.8,30,48,insideStone);
 box(interior,0,15,24,58,30,.8,insideStone);

 // Tall grand hall in the centre.
 box(interior,0,7.8,0,22,.5,27,"#51464b");
 for(const x of [-10,10]){
  for(const z of [-10,0,10]){
   cyl(interior,x,7,z,.65,.85,14,"#302a33");
   cyl(interior,x,14.2,z,.95,.95,.6,insideGold);
  }
 }

 // Hall ceiling beams and gothic chandeliers.
 for(const z of [-20,0,20]){
  box(interior,0,29.1,z,58,.8,.9,insideDark);
 }
 for(const x of [-28,28]){
  box(interior,x,29.1,0,.8,.8,48,insideDark);
 }
 // Tall gothic ceiling ribs.
 for(let i=-2;i<=2;i++){
  box(interior,i*10,28.2,0,.28,1.5,47,insideGold);
 }
 const chandelier=group(interior,0,12,0);
 cyl(chandelier,0,0,0,.35,.5,1.2,insideGold);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  const x=Math.cos(a)*2.4,z=Math.sin(a)*2.4;
  cyl(chandelier,x,-.5,z,.12,.16,1.8,insideGold);
  const flame=new THREE.Mesh(
   new THREE.SphereGeometry(.38,10,8),
   new THREE.MeshBasicMaterial({color:"#ffb34d"})
  );
  flame.position.set(x,-1.35,z);
  chandelier.add(flame);
  const glow=new THREE.PointLight("#ff9b45",.55,20);
  glow.position.copy(flame.position);
  chandelier.add(glow);
 }

 // Grand staircase with two rising flights and a landing.
 for(let i=0;i<10;i++){
  const leftStep=box(interior,-7+i*.72,.35+i*.55,8-i*.9,
      5,.7,2.1,"#756a70");
  const rightStep=box(interior,7-i*.72,.35+i*.55,8-i*.9,
      5,.7,2.1,"#756a70");
  leftStep.userData.walkableStair=true;
  rightStep.userData.walkableStair=true;
 }
 const stairLanding=box(interior,0,6.1,-1,12,.6,5,"#665c64");
 stairLanding.userData.walkableStair=true;
 for(const x of [-5.5,5.5]){
  for(let i=0;i<7;i++){
   const rail=box(interior,x,3.5+i*.45,5-i*.85,
                  .18,.18,.18,insideGold);
   rail.rotation.x=-.45;
  }
 }

 // Room divider walls, leaving openings for movement between rooms.
 box(interior,-17,6,-1,.6,12,18,insideDark);
 box(interior,17,6,-1,.6,12,18,insideDark);
 box(interior,0,6,-12,34,12,.6,insideDark);
 box(interior,0,6,12,34,12,.6,insideDark);


 // SECOND FLOOR: upper gallery overlooking the grand hall.
 // Four gallery wings leave a large open void above the staircase.
 box(interior,-23,16.2,0,10,.65,37,insideWood);
 box(interior,23,16.2,0,10,.65,37,insideWood);
 box(interior,0,16.2,-19,36,.65,8,insideWood);
 box(interior,0,16.2,19,36,.65,8,insideWood);

 // Ornate upper gallery railings.
 for(const side of [-1,1]){
  box(interior,side*18,17.25,0,.22,1.5,37,insideGold);
  for(let z=-17;z<=17;z+=2){
   box(interior,side*18,17.05,z,.13,1.15,.13,insideGold);
  }
 }
 for(const z of [-15,15]){
  box(interior,0,17.25,z,36,.22,.22,insideGold);
  for(let x=-16;x<=16;x+=2){
   box(interior,x,17.05,z,.13,1.15,.13,insideGold);
  }
 }

 // Upper floor room doors and gothic wall panels.
 for(const side of [-1,1]){
  for(const z of [-11,0,11]){
   box(interior,side*27,21,z,1,7,4,insideDark);
   box(interior,side*26.42,21,z, .12,5.8,2.7,insideGold);
  }
 }
 // Tall stained-glass panels above the gallery.
 for(const x of [-12,-4,4,12]){
  const pane=box(interior,x,23.5,-23.45,3.1,8,.18,"#70213a");
  pane.material.emissive.set("#7c1836");
  pane.material.emissiveIntensity=.55;
  box(interior,x,23.5,-23.3,.16,8.3,.18,insideGold);
 }

 // Upper gallery lanterns.
 for(const x of [-22,22]){
  for(const z of [-12,12]){
   const lantern=group(interior,x,21,z);
   box(lantern,0,0,0,.65,.9,.65,insideGold);
   const glow=new THREE.PointLight("#ffb66b",.65,24);
   glow.position.set(0,-.2,0);
   lantern.add(glow);
  }
 }

 // Library on the left: shelves, books and reading table.
 box(interior,-22,3,-2,10,.5,12,"#302a30");
 for(const z of [-7,-3,1,5]){
  box(interior,-27,6,z,.7,10,3,insideWood);
  for(let y=2;y<=10;y+=1.4){
   box(interior,-26.5,y,z,.45,.12,2.7,insideGold);
   for(let b=0;b<5;b++){
    box(interior,-26.4,y+.55,z-1+b*.48,
        .22,.9,.35,
        ["#6d2832","#34475b","#75603a","#4b5945"][b%4]);
   }
  }
 }
 box(interior,-21,2,-1,5,.6,4,insideWood);
 box(interior,-21,3,-1,5,.15,4,insideGold);

 // Haunted bedroom on the right.
 box(interior,22,2,-2,11,.5,12,"#393139");
 box(interior,22,2.2,-4,7,1,5,insideWood);
 box(interior,22,4,-5.7,7,3,.5,"#6a515c");
 box(interior,22,3,-1,7,.5,5,"#5a424c");
 for(const x of [18,26]){
  box(interior,x,2.5,-9,1.2,2,1.2,insideWood);
  const lamp=new THREE.PointLight("#d18a55",.45,14);
  lamp.position.set(x,4,-9);
  interior.add(lamp);
 }

 // Kitchen and dining room at the rear.
 box(interior,0,2,-18,14,.5,10,"#38343a");
 box(interior,-5,3,-20,7,2,2,insideWood);
 box(interior,5,3,-20,7,2,2,insideWood);
 box(interior,0,3,-16,8,.7,4,"#5b4c48");
 for(const x of [-3,3]){
  box(interior,x,1,-13,.5,2,.5,insideWood);
 }
 box(interior,0,2,-17,12,.3,6,insideGold);

 // Living room at the front.
 box(interior,0,2,18,16,.5,10,"#3c343b");
 for(const x of [-6,6]){
  box(interior,x,2.5,19,5,1.5,2.2,"#573b43");
  box(interior,x,3.5,18,5,.5,2.5,"#76515b");
 }
 box(interior,0,3,20,4,.5,3,insideWood);
 // Cold fireplace with eerie blue glow.
 box(interior,0,4,23,5,7,.8,insideDark);
 box(interior,0,3.3,22.45,2.5,3,.2,"#10131b");
 const fireGlow=new THREE.PointLight("#668bc4",.7,22);
 fireGlow.position.set(0,4,20);
 interior.add(fireGlow);

 // Basement entrance and visible descending steps.
 box(interior,-22,-.8,17,10,.3,9,"#29252c");
 for(let i=0;i<7;i++){
  box(interior,-22,-.6-i*.55,15-i*1.05,5,.5,1.8,"#62575e");
 }
 const basementGlow=new THREE.PointLight("#a52b45",.8,24);
 basementGlow.position.set(-22,-4,8);
 interior.add(basementGlow);

 // Interior windows with moonlit red glass.
 for(const x of [-12,12]){
  for(const z of [-19,19]){
   const glass=box(interior,x,8,z,3,5,.25,"#7d172c");
   glass.material.emissive.set("#8f1830");
   glass.material.emissiveIntensity=.45;
   box(interior,x,8,z+.2,.22,5.5,.25,insideGold);
   box(interior,x,8,z+.22,3.5,.2,.25,insideGold);
  }
 }


 // LARGE SPIDER WEBS: ceiling corners, balcony and dark room corners.
 const webMaterial=new THREE.LineBasicMaterial({
  color:"#b9b4bd",transparent:true,opacity:.52
 });
 function addSpiderWeb(parent,x,y,z,size,rotationY=0){
  const web=group(parent,x,y,z);
  web.rotation.y=rotationY;
  const count=9;
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count;
   const points=[
    new THREE.Vector3(0,0,0),
    new THREE.Vector3(Math.cos(a)*size,Math.sin(a)*size,0)
   ];
   const geo=new THREE.BufferGeometry().setFromPoints(points);
   web.add(new THREE.Line(geo,webMaterial));
  }
  for(const r of [.28,.52,.76,1]){
   const points=[];
   for(let i=0;i<=count;i++){
    const a=i*Math.PI*2/count;
    const bend=(i%2===0?1:.88)*r*size;
    points.push(new THREE.Vector3(Math.cos(a)*bend,Math.sin(a)*bend,0));
   }
   const geo=new THREE.BufferGeometry().setFromPoints(points);
   web.add(new THREE.Line(geo,webMaterial));
  }
  return web;
 }
 addSpiderWeb(interior,-27,28,-22,8,0);
 addSpiderWeb(interior,27,28,-22,7,Math.PI/2);
 addSpiderWeb(interior,-27,27,22,7,0);
 addSpiderWeb(interior,27,27,22,8,Math.PI/2);
 addSpiderWeb(interior,-17,25,-8,5,.4);
 addSpiderWeb(interior,17,25,8,5,-.4);
 addSpiderWeb(interior,-26,15,-17,4,0);
 addSpiderWeb(interior,26,15,17,4,Math.PI/2);

 // Hanging strands from the ceiling webs.
 for(const x of [-25,-18,18,25]){
  const strand=new THREE.BufferGeometry().setFromPoints([
   new THREE.Vector3(x,27,0),
   new THREE.Vector3(x+.8,22,1.2),
   new THREE.Vector3(x+.3,19,1.5)
  ]);
  interior.add(new THREE.Line(strand,webMaterial));
 }

 // Soft room lighting; local lights remain independent of outdoor daylight.
 for(const p of [[0,10,0],[-22,8,-2],[22,8,-2],[0,7,-18],[0,7,18]]){
  const light=new THREE.PointLight("#d6a879",.7,48);
  light.position.set(p[0],p[1],p[2]);
  interior.add(light);
 }

 // Enlarge the interior independently while keeping exterior proportions intact.
 interior.scale.setScalar(1.35);

 root.userData.horrorFX={
  ghost,treePivots,fogs,redLight1,redLight2,
  mansion,interior,towerWin,moon,moonHalo,moonClouds,moonLight,streetLights,
  bats,lastTime:0,
  doorLeft,doorRight,doorTarget:0,batBurstStart:0
 };
}

root.scale.setScalar(6);return root}
function makeHero(x,shirt,skin,hair,style="boy"){
 const root=group(scene,x,0,0),body=group(root,0,1.1,0);
 const girl=style==="girl";
 const toon=c=>new THREE.MeshToonMaterial({color:c});

 function part(p,g,c,x=0,y=0,z=0,tag=""){
  const o=new THREE.Mesh(g,toon(c));
  o.position.set(x,y,z);
  o.castShadow=true;
  o.receiveShadow=false;
  if(tag)o.userData.part=tag;
  p.add(o);
  return o;
 }
 function ball(p,x,y,z,sx,sy,sz,c,tag=""){
  const o=part(p,new THREE.SphereGeometry(1,48,36),c,x,y,z,tag);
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
 const eyes=[],eyeWhites=[],brows=[],pupils=[],glints=[],lids=[],cheeks=[],lashes=[],noses=[];

 for(const side of [-1,1]){
  const eyeWhite=ball(body,side*.225,.99,.421,.158,.192,.070,white);
  eyeWhites.push(eyeWhite);

  const iris=ball(
   body,side*.225,.975,.481,
   .102,.132,.040,
   girl?"#6b91d8":"#5797c8"
  );

  const pupil=ball(body,side*.225,.965,.512,.060,.091,.025,"#17243c");
  const glint1=ball(body,side*.19,.915,.534,.026,.035,.012,"#ffffff");
  const glint2=ball(body,side*.255,1.025,.532,.014,.018,.009,"#ffffff");

  eyes.push(iris);
  iris.userData.baseScaleY=iris.scale.y;
  pupils.push(pupil);
  glints.push([glint1,glint2]);

  // Animated eyelid, normally hidden.
  const lid=ball(body,side*.225,.99,.555,.158,.192,.045,skin,"skin");
  lid.scale.y=.001;
  lids.push(lid);

  const brow=part(
   body,new THREE.CapsuleGeometry(.025,.13,4,10),
   hair,side*.225,1.225,.43,"hair"
  );
  brow.rotation.z=side*.12;
  brows.push(brow);

  // Cute pink cheeks
  const cheek=ball(body,side*.355,.78,.385,.115,.065,.025,blush);
  cheeks.push(cheek);

  if(girl){
   const lash=part(
    body,new THREE.CapsuleGeometry(.012,.075,3,8),
    "#342535",side*.365,1.10,.47
   );
   lash.rotation.z=side*.55;
   lashes.push(lash);
  }
 }

 // Nose and mouth
 const nose=ball(body,0,.865,.492,.060,.075,.055,skin,"skin");
 noses.push(nose);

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
  // Shirt sleeve continues over the elbow and follows forearm movement.
  ball(elbow,0,0,0,.087,.087,.087,shirt,"shirt");
  capsule(elbow,0,-.13,0,.078,.15,shirt,"shirt");

  const wrist=group(elbow,0,-.27,0);
  wrists.push(wrist);
  // Rounded palm with soft anime-cartoon proportions.
  ball(wrist,0,-.055,.015,.095,.105,.085,skin,"skin");

  // Four individually rounded fingers, kept inside the wrist rig.
  for(let f=0;f<4;f++){
   const finger=group(wrist,(f-1.5)*.043,-.13,.055);
   capsule(finger,0,-.035,0,.019,.045,skin,"skin");
   ball(finger,0,-.064,.002,.019,.022,.020,skin,"skin");
   ball(finger,0,-.012,.002,.018,.018,.019,skin,"skin");
  }

  // Separate rounded thumb with a small joint.
  const thumb=group(wrist,side*.075,-.075,.065);
  thumb.rotation.z=-side*.38;
  ball(thumb,0,0,0,.037,.052,.038,skin,"skin");
  ball(thumb,0,-.043,.008,.032,.040,.034,skin,"skin");

  // Small sleeve-to-hand transition cuff.
  const cuff=part(
   wrist,new THREE.TorusGeometry(.083,.014,8,20),
   girl?"#ffe0ed":"#d7e7f5",0,-.005,.012
  );
  cuff.rotation.x=Math.PI/2;
 }

 // Hand-held 3D action props.
 const actionProps = {};
 const apple = group(wrists[1],0,.02,.18);
 mesh(apple,new THREE.SphereGeometry(.095,16,12),"#e7473f",0,0,0);
 mesh(apple,new THREE.CylinderGeometry(.009,.012,.055,8),"#70452a",0,.105,0);
 const leaf = mesh(apple,new THREE.SphereGeometry(.025,10,8),"#4caa55",.035,.115,0);
 leaf.scale.set(1.5,.45,.7);
 actionProps.apple = apple;

 const cup = group(wrists[1],0,.02,.18);
 mesh(cup,new THREE.CylinderGeometry(.065,.052,.16,16),"#e8f2ff",0,0,0);
 mesh(cup,new THREE.TorusGeometry(.052,.012,8,16),"#8ac9ee",0,.075,0);
 actionProps.cup = cup;

 const book = group(wrists[1],0,.02,.18);
 mesh(book,new THREE.BoxGeometry(.19,.23,.045),"#b94b62",0,0,0);
 mesh(book,new THREE.BoxGeometry(.008,.19,.047),"#f5dfad",-.07,0,.002);
 actionProps.book = book;

 Object.values(actionProps).forEach(o=>o.visible=false);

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

  // Main rounded sneaker body and toe cap.
  ball(ankle,0,-.035,.105,.145,.085,.22,shoes);
  const toe=ball(ankle,0,-.015,.275,.095,.03,.045,girl?"#f4a8c5":"#d5e4f5");
  toe.userData.shoeDetail="toe";

  // Soft, visible rubber sole.
  const sole=ball(ankle,0,-.105,.145,.15,.032,.235,"#f4f4f4");
  sole.userData.shoeDetail="sole";

  // Tongue and three tiny lace knots.
  const tongue=ball(ankle,0,.025,.155,.065,.025,.105,girl?"#f4a8c5":"#d5e4f5");
  tongue.userData.shoeDetail="tongue";

  for(let lace=0;lace<3;lace++){
   const knot=ball(ankle,0,.035,.105+lace*.052,.018,.012,.025,"#ffffff");
   knot.userData.shoeDetail="lace";
  }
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
  root,body,torso,head,haircap,mouth,eyes,eyeWhites,brows,pupils,glints,lids,cheeks,lashes,noses,
  arms,elbows,wrists,legs,knees,ankles,actionProps,
  action:"idle",t:0,emotion:"happy",
  talkUntil:0,base:{shirt,skin,hair},style
 };
}



function decorateStarterCharacter(h,name){
 const b=h.body;
 const mat=c=>new THREE.MeshToonMaterial({color:c});
 const sphere=(x,y,z,sx,sy,sz,c)=>{
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,24,20),mat(c));
  o.position.set(x,y,z);o.scale.set(sx,sy,sz);
  o.castShadow=true;o.receiveShadow=true;b.add(o);return o;
 };
 const box=(x,y,z,sx,sy,sz,c)=>{
  const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(c));
  o.position.set(x,y,z);o.castShadow=true;b.add(o);return o;
 };
 const cone=(x,y,z,r,ht,c)=>{
  const o=new THREE.Mesh(new THREE.ConeGeometry(r,ht,8),mat(c));
  o.position.set(x,y,z);o.castShadow=true;b.add(o);return o;
 };
 const ring=(x,y,z,r,t,c)=>{
  const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,24),mat(c));
  o.position.set(x,y,z);o.castShadow=true;b.add(o);return o;
 };

 const gold="#ffd166", dark="#29243a", white="#fff5eb";
 const silver="#b8c9d8";

 // AARAV: anime adventure hero
 if(name==="Aarav"){
  h.root.scale.set(1.04,1.04,1.04);
  // Spiky signature hairstyle
  for(let i=0;i<7;i++){
   const x=(i-3)*.135;
   const spike=cone(x,1.52+(i%2)*.07,-.015,.13,.38,
    i%2?"#087e91":"#13b8c4");
   spike.rotation.z=-x*.65;
  }
  // Hero headband
  box(0,1.39,.37,.91,.075,.045,"#e63946");
  sphere(.37,1.40,.405,.07,.07,.035,gold);
  // Shoulder armour
  sphere(-.40,.05,0,.17,.19,.17,silver);
  sphere(.40,.05,0,.17,.19,.17,silver);
  // Chest emblem and belt
  box(0,-.20,.29,.28,.25,.055,"#087e91");
  sphere(0,-.18,.33,.075,.075,.035,gold);
  box(0,-.49,.03,.68,.10,.37,"#e63946");
  box(0,-.49,.23,.13,.12,.045,gold);
  // Back cape
  const cape=box(0,-.03,-.28,.58,.67,.055,"#c72d48");
  cape.rotation.x=-.12;
  // Arm guards
  sphere(-.54,-.22,.02,.12,.16,.13,gold);
  sphere(.54,-.22,.02,.12,.16,.13,gold);
  // Boots
  for(const x of [-.17,.17]){
   sphere(x,-1.05,.15,.14,.09,.23,"#173c60");
   box(x,-1.00,.27,.16,.045,.035,gold);
  }
 }

 // MINTU: cute inventor and gadget genius
 if(name==="Mintu"){
  h.root.scale.set(1.02,1.02,1.02);
  // Messy inventor hair
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.15;
   const q=cone(x,1.49+(i%3)*.045,-.01,.115,.25,
    i%2?"#246b48":"#42a86d");
   q.rotation.z=-x*.5;
  }
  // Large round goggles around eyes
  for(const x of [-.225,.225]){
   const g=ring(x,.99,.475,.125,.025,gold);
   g.scale.y=1.18;
  }
  box(0,1.0,.48,.12,.035,.035,dark);
  // Inventor backpack
  box(0,-.08,-.31,.48,.43,.22,"#395b75");
  sphere(0,.15,-.34,.13,.13,.10,"#f4b942");
  // Tool belt and pockets
  box(0,-.49,.02,.68,.10,.36,"#344b5c");
  for(const x of [-.23,.23]){
   box(x,-.38,.24,.13,.16,.055,"#d48a39");
  }
  // Gadget on chest
  box(0,-.18,.30,.22,.23,.055,"#426f8f");
  sphere(0,-.18,.34,.065,.065,.035,"#51e2d1");
  // Gloves and boots
  for(const x of [-.53,.53]){
   sphere(x,-.29,.02,.12,.10,.12,"#d99b53");
  }
  for(const x of [-.17,.17]){
   sphere(x,-1.05,.14,.14,.09,.22,"#334b60");
  }
 }

 // MEERA: magical forest girl
 if(name==="Meera"){
  h.root.scale.set(1.02,1.06,1.02);
  // Long flowing side hair
  for(const x of [-.49,.49]){
   sphere(x,.91,-.015,.14,.43,.15,"#246b49");
   sphere(x*.96,.57,-.025,.12,.28,.13,"#246b49");
  }
  // Leaf crown
  for(let i=0;i<7;i++){
   const x=(i-3)*.12;
   const leaf=sphere(x,1.56,-.015,.065,.17,.055,
    i%2?"#6bc879":"#2e9e68");
   leaf.rotation.z=-x*2.2;
  }
  // Flower hair clips
  for(const x of [-.39,.39]){
   sphere(x,1.24,.18,.095,.095,.045,"#ff91bd");
   sphere(x,1.24,.225,.035,.035,.02,gold);
  }
  // Layered magical skirt
  const skirt=new THREE.Mesh(
   new THREE.CylinderGeometry(.34,.53,.30,32),
   mat("#3caa76")
  );
  skirt.position.set(0,-.44,0);
  skirt.castShadow=true;b.add(skirt);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   const petal=sphere(Math.sin(a)*.30,-.48,Math.cos(a)*.27,
    .13,.19,.07,"#75d58c");
   petal.rotation.y=a;
  }
  // Waist flower and necklace
  sphere(0,-.26,.32,.10,.10,.05,"#ff91bd");
  ring(0,.37,.03,.17,.018,gold);
  sphere(0,.18,.31,.055,.075,.035,"#f6d66a");
  // Cute shoes
  for(const x of [-.17,.17]){
   sphere(x,-1.05,.15,.14,.09,.22,"#399d70");
   sphere(x,-1.03,.30,.045,.035,.025,"#ffe18a");
  }
 }

 // TARA: royal princess
 if(name==="Tara"){
  h.root.scale.set(1.03,1.06,1.03);
  // Twin tails with bows
  for(const x of [-.49,.49]){
   sphere(x,1.19,-.015,.16,.29,.15,"#d85b9d");
   sphere(x,1.00,-.015,.13,.25,.13,"#e77bb5");
   sphere(x,1.40,.04,.14,.14,.13,"#e77bb5");
   sphere(x,1.40,.15,.085,.065,.04,"#ffda72");
  }
  // Royal crown
  const crown=new THREE.Mesh(
   new THREE.CylinderGeometry(.16,.24,.17,5),
   mat(gold)
  );
  crown.position.set(0,1.63,0);
  crown.castShadow=true;b.add(crown);
  for(let i=0;i<5;i++){
   const x=(i-2)*.075;
   cone(x,1.79,.005,.055,.16,gold);
  }
  sphere(0,1.72,.17,.07,.07,.04,"#ff5c93");
  // Puffy sleeves
  sphere(-.44,.04,.01,.18,.18,.17,"#f7c1df");
  sphere(.44,.04,.01,.18,.18,.17,"#f7c1df");
  // Royal layered gown
  const gown=new THREE.Mesh(
   new THREE.CylinderGeometry(.32,.57,.38,32),
   mat("#ec83ba")
  );
  gown.position.set(0,-.43,0);
  gown.castShadow=true;b.add(gown);
  const trim=ring(0,-.61,0,.46,.025,gold);
  trim.rotation.x=Math.PI/2;
  // Necklace and royal jewel
  ring(0,.36,.04,.17,.018,gold);
  sphere(0,.19,.32,.075,.09,.045,"#8c6ce5");
  // Princess shoes
  for(const x of [-.17,.17]){
   sphere(x,-1.05,.15,.14,.085,.21,"#bd5598");
   sphere(x,-1.03,.30,.045,.03,.025,gold);
  }
 }

 // ARJUN: armoured warrior
 if(name==="Arjun"){
  h.root.scale.set(1.08,1.06,1.05);
  // Sharp warrior hair
  for(let i=0;i<7;i++){
   const x=(i-3)*.13;
   const q=cone(x,1.53+(i%2)*.05,-.02,.13,.32,
    i%2?"#20243a":"#3c4057");
   q.rotation.z=-x*.6;
  }
  // Headband
  box(0,1.39,.38,.88,.07,.045,"#a72d3d");
  sphere(0,1.40,.42,.07,.07,.035,gold);
  // Chest plate
  box(0,-.18,.30,.55,.38,.10,silver);
  box(0,-.18,.36,.22,.25,.04,"#9e3442");
  sphere(0,-.18,.40,.075,.075,.035,gold);
  // Shoulder plates
  for(const x of [-.42,.42]){
   sphere(x,.06,.01,.20,.18,.18,"#899eae");
   sphere(x,.07,.14,.10,.09,.055,gold);
  }
  // Arm guards
  for(const x of [-.55,.55]){
   box(x,-.22,.03,.14,.23,.14,"#aebbc5");
  }
  // Warrior belt
  box(0,-.49,.03,.70,.12,.39,"#34394a");
  box(0,-.49,.25,.15,.14,.045,gold);
  // Back cape
  const cape=box(0,-.04,-.30,.62,.68,.055,"#9f293d");
  cape.rotation.x=-.10;
  // Heavy boots
  for(const x of [-.17,.17]){
   sphere(x,-1.05,.15,.15,.10,.24,"#252d42");
   box(x,-1.00,.29,.15,.04,.035,gold);
  }
 }

 // ANAYA - Nature Explorer
 if(name==="Anaya"){
  h.root.scale.set(1.04,1.06,1.02);
  for(let i=0;i<5;i++)
   sphere(.43,1.20-i*.14,-.08,.105,.16,.12,"#174a78");
  sphere(.43,.48,-.08,.12,.15,.12,"#174a78");
  box(0,1.39,.37,.78,.055,.04,"#f4b942");
  for(let i=0;i<3;i++){
   const leaf=sphere(-.48+i*.07,1.35,.12,.055,.12,.035,"#48a66a");
   leaf.rotation.z=-.55;
  }
  box(0,-.12,.27,.61,.48,.10,"#286b83");
  box(-.18,-.13,.34,.045,.40,.025,"#e9c46a");
  box(.18,-.13,.34,.045,.40,.025,"#e9c46a");
  box(0,-.43,.29,.58,.08,.07,"#174a78");
  box(-.43,-.29,-.13,.22,.29,.17,"#b87942");
  box(-.43,-.27,-.035,.15,.10,.025,"#f4d58d");
  for(const x of [-.23,.23]){
   box(x,-.38,.32,.15,.14,.055,"#d5a45b");
   sphere(x,-.70,.15,.14,.09,.23,"#31566a");
  }
  ring(0,-.16,.39,.075,.018,"#f4d58d");
  sphere(0,-.16,.405,.035,.035,.02,"#e76f51");
 }

 // ROHAN - Young Musician
 if(name==="Rohan"){
  h.root.scale.set(1.03,1.02,1.03);
  for(let i=0;i<5;i++){
   const q=cone(-.30+i*.14,1.48+(i%2)*.035,.12,.105,.24,
    i%2?"#244c42":"#382d25");
   q.rotation.z=.45;
  }
  const band=ring(0,1.30,-.025,.40,.045,"#202a36");
  band.scale.y=1.15;
  for(const x of [-.40,.40]){
   sphere(x,1.03,.08,.10,.15,.10,"#273849");
   sphere(x,1.03,.15,.065,.105,.035,"#43aa8b");
  }
  box(0,-.12,.27,.67,.48,.12,"#263b4b");
  box(0,-.12,.345,.25,.44,.035,"#43aa8b");
  box(-.22,-.39,.34,.16,.13,.05,"#d9a441");
  box(.22,-.39,.34,.16,.13,.05,"#d9a441");
  sphere(-.48,-.30,.28,.19,.25,.075,"#b66b35");
  sphere(-.48,-.30,.36,.10,.13,.025,"#f0c36a");
  box(-.30,-.10,.32,.10,.48,.065,"#65432e");
  box(-.30,.15,.35,.14,.10,.045,"#d8bd87");
  for(let i=0;i<3;i++)
   box(-.34+i*.035,-.08,.36,.008,.42,.008,"#eee4c9");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.16,.15,.085,.24,"#e8eee9");
   box(x,-.67,.32,.12,.025,.025,"#43aa8b");
  }
 }

 // KIARA - Royal Princess
 if(name==="Kiara"){
  h.root.scale.set(1.04,1.08,1.04);
  sphere(0,1.55,-.06,.20,.19,.17,"#6a356e");
  for(const x of [-.48,.48]){
   sphere(x,1.00,.015,.105,.34,.12,"#6a356e");
   sphere(x*.94,.76,.035,.09,.16,.11,"#8b4b87");
  }
  box(0,1.53,.22,.48,.045,.035,"#f5c84c");
  for(let i=0;i<3;i++){
   const x=(i-1)*.16;
   cone(x,1.66,.21,.055,.17,"#f5c84c");
  }
  sphere(0,1.57,.26,.065,.065,.035,"#e85d91");
  const gown=new THREE.Mesh(
   new THREE.CylinderGeometry(.30,.61,.48,32),mat("#f3c94f"));
  gown.position.set(0,-.43,0);gown.castShadow=true;b.add(gown);
  const overskirt=new THREE.Mesh(
   new THREE.CylinderGeometry(.25,.49,.25,32),mat("#fff0b8"));
  overskirt.position.set(0,-.37,.025);
  overskirt.castShadow=true;b.add(overskirt);
  for(const x of [-.44,.44]){
   sphere(x,.02,.02,.18,.18,.17,"#fff0b8");
   sphere(x,.02,.13,.10,.11,.06,"#e8ad45");
  }
  box(0,-.25,.30,.58,.075,.07,"#d49a30");
  sphere(0,-.25,.35,.085,.08,.04,"#e85d91");
  ring(0,.36,.07,.18,.02,"#f5c84c");
  sphere(0,.16,.32,.06,.075,.035,"#e85d91");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.16,.14,.085,.22,"#a94d83");
   sphere(x,-.67,.30,.045,.035,.025,"#f5c84c");
  }
 }

 // ZAYAN - Shadow Ninja
 if(name==="Zayan"){
  h.root.scale.set(1.06,1.05,1.04);
  sphere(0,1.17,-.12,.53,.59,.30,"#171525");
  cone(0,1.66,-.05,.28,.36,"#29223e");
  box(0,.78,.43,.52,.20,.075,"#242039");
  for(const x of [-.22,.22])
   sphere(x,1.00,.49,.075,.035,.025,"#a58cff");
  box(0,-.12,.27,.65,.49,.12,"#302744");
  box(0,-.17,.35,.13,.40,.045,"#7150a1");
  const sash=box(0,-.08,.40,.72,.075,.035,"#a58cff");
  sash.rotation.z=-.45;
  for(const x of [-.43,.43]){
   sphere(x,.04,.03,.18,.17,.15,"#29223e");
   box(x,-.25,.16,.13,.23,.12,"#51426d");
  }
  box(0,-.47,.04,.70,.10,.38,"#171525");
  sphere(0,-.47,.25,.07,.07,.035,"#a58cff");
  for(const x of [-.17,.17]){
   box(x,-.60,.10,.16,.12,.16,"#342b4a");
   sphere(x,-.70,.16,.14,.085,.22,"#201b30");
  }
  const cloth=box(0,-.13,-.28,.47,.55,.045,"#211b34");
  cloth.rotation.x=-.10;
 }

 // LUMA - Magical Fairy
 if(name==="Luma"){
  h.root.scale.set(1.02,1.08,1.02);
  for(const x of [-.28,.28]){
   const stem=cone(x,1.67,-.015,.045,.28,"#f4a7d8");
   stem.rotation.z=x>0?-.35:.35;
   sphere(x*1.25,1.79,.01,.075,.075,.055,"#ffe6fb");
  }
  for(const side of [-1,1]){
   const upper=sphere(side*.48,.28,-.25,.30,.43,.045,
    side<0?"#a8e8f0":"#e8b9f4");
   upper.rotation.z=side*.42;
   const lower=sphere(side*.49,-.16,-.24,.23,.31,.04,
    side<0?"#d7f5f3":"#f6d4ef");
   lower.rotation.z=-side*.35;
   const vein=box(side*.49,.10,-.19,.025,.48,.025,"#fff1ff");
   vein.rotation.z=side*.40;
  }
  box(0,-.12,.28,.42,.40,.10,"#c28de5");
  sphere(0,.02,.35,.11,.12,.04,"#fff0ff");
  const skirt=new THREE.Mesh(
   new THREE.CylinderGeometry(.26,.52,.38,32),mat("#b8a1ff"));
  skirt.position.set(0,-.44,0);skirt.castShadow=true;b.add(skirt);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   const petal=sphere(Math.sin(a)*.34,-.44,Math.cos(a)*.30,
    .11,.17,.045,i%2?"#f4a7d8":"#e9d5ff");
   petal.rotation.y=a;
  }
  ring(0,-.23,.03,.25,.025,"#f5d6ff");
  sphere(0,-.23,.32,.075,.09,.04,"#fff0a8");
  sphere(0,1.60,.15,.07,.08,.04,"#a8e8f0");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.15,.12,.08,.20,"#d7b7fa");
   sphere(x,-.68,.28,.04,.04,.025,"#fff0a8");
  }
 }

}

function decorateCharacter(h,name){
 const b=h.body;
 const M=c=>new THREE.MeshToonMaterial({color:c});

 function part(g,c,x=0,y=0,z=0,sx=1,sy=1,sz=1){
  const o=new THREE.Mesh(g,M(c));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  o.receiveShadow=false;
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
  // Doctor coat and lapels.
  box(-.18,-.18,.32,.18,.56,.075,"#ffffff");
  box(.18,-.18,.32,.18,.56,.075,"#ffffff");
  box(-.13,.12,.37,.13,.16,.025,"#dce9f2",-.28);
  box(.13,.12,.37,.13,.16,.025,"#dce9f2",.28);
  box(0,-.18,.39,.055,.46,.025,"#dce9f2");

  // Stethoscope and chest piece.
  ring(0,.12,.405,.105,.018,"#344e68");
  box(0,-.06,.405,.035,.25,.025,"#344e68");
  ball(0,-.22,.42,.045,.045,.025,"#aebdca");

  // Doctor ID and red medical cross.
  box(.24,.02,.405,.11,.14,.025,"#e8f4ff");
  ball(.24,.07,.425,.025,.025,.012,"#d94848");
  box(.24,.02,.43,.012,.075,.012,"#d94848");

  // Medical bag on the side.
  box(.39,-.34,.05,.20,.23,.16,"#dceaf3");
  box(.39,-.22,.05,.12,.035,.18,"#547b9b");
  box(.39,-.34,.145,.035,.09,.015,"#d94848");
  box(.39,-.34,.15,.09,.025,.015,"#d94848");

  // Rear coat panel and collar.
  box(0,-.18,-.315,.42,.55,.045,"#ffffff");
  box(0,.12,-.34,.22,.10,.025,"#dce9f2");
 }

 // POLICE / GUARD VEER


 if(name==="Veer"){
  // Khaki police uniform.
  h.torso.material.color.set("#b88b50");

  // Full front uniform jacket.
  box(0,-.18,.355,.68,.55,.075,"#b88b50");
  box(-.28,.04,.385,.15,.13,.045,"#a77a43");
  box(.28,.04,.385,.15,.13,.045,"#a77a43");

  // Shoulder epaulettes and stars.
  box(-.28,.13,.40,.19,.075,.055,"#a77a43");
  box(.28,.13,.40,.19,.075,.055,"#a77a43");
  for(const x of [-.28,.28]){
   ball(x,.14,.435,.025,.025,.014,"#f5d77b");
   ball(x,.14,.45,.012,.012,.01,"#ffffff");
  }

  // Shirt buttons and pocket flaps.
  for(const y of [.02,-.12,-.26,-.40]){
   ball(0,y,.405,.018,.018,.012,"#f3d47b");
  }
  box(-.20,-.08,.407,.15,.14,.025,"#c49a5c");
  box(.20,-.08,.407,.15,.14,.025,"#c49a5c");

  // Police badge and nameplate.
  ball(-.20,-.02,.43,.055,.065,.018,"#f2d16e");
  box(.19,.02,.435,.12,.045,.018,"#e8d9a6");

  // Police duty belt, buckle and equipment.
  box(0,-.44,.41,.73,.09,.065,"#252b30");
  box(0,-.44,.45,.13,.105,.025,"#e3c16b");
  box(.32,-.34,.41,.12,.18,.08,"#343b42");
  box(-.32,-.34,.41,.12,.18,.08,"#343b42");

  // PROPER POLICE PEAKED CAP: broad crown and projecting visor.
  part(new THREE.CylinderGeometry(.34,.35,.07,40),"#a77a43",0,1.55,0);
  part(new THREE.CylinderGeometry(.29,.32,.19,40),"#b88b50",0,1.66,0);
  ball(0,1.72,0,.30,.13,.29,"#b88b50");

  // Wide black visor projecting forward.
  box(0,1.56,.34,.66,.065,.31,"#20262b");

  // Prominent front police badge.
  box(0,1.68,.30,.20,.14,.035,"#80602e");
  ball(0,1.69,.33,.075,.085,.025,"#f5d77b");
  ball(0,1.69,.35,.032,.04,.012,"#fff4c5");

  // Gold band around the cap.
  part(new THREE.CylinderGeometry(.326,.326,.025,40),"#f0d17c",0,1.60,0);

  // Back uniform panel and shoulder seam.
  box(0,-.18,-.32,.62,.54,.045,"#b88b50");
  box(0,.04,-.35,.52,.09,.025,"#a77a43");
  box(0,-.44,-.35,.68,.075,.035,"#252b30");

  // Dark police footwear.
  box(-.16,-1.07,.05,.22,.10,.30,"#252b30");
  box(.16,-1.07,.05,.22,.10,.30,"#252b30");
 }

 // KING REY


 if(name==="King Rey"){
  function kingCloth(points,color,z){
   const sh=new THREE.Shape();
   sh.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++)sh.lineTo(points[i][0],points[i][1]);
   sh.closePath();
   const m=new THREE.Mesh(
    new THREE.ShapeGeometry(sh),
    new THREE.MeshToonMaterial({color,side:THREE.DoubleSide})
   );
   m.position.z=z;
   b.add(m);
   return m;
  }

  // Complete royal sherwani silhouette.
  kingCloth([
   [-.32,.25],[.32,.25],[.36,-.55],
   [.43,-.72],[-.43,-.72],[-.36,-.55]
  ],"#a72e43",.365);

  // Golden embroidered borders.
  kingCloth([
   [-.32,.25],[-.27,.25],[-.30,-.69],[-.36,-.69]
  ],"#e6c36b",.375);
  kingCloth([
   [.27,.25],[.32,.25],[.36,-.69],[.30,-.69]
  ],"#e6c36b",.375);

  // Royal collar and central embroidery.
  box(-.12,.20,.405,.13,.12,.04,"#e6c36b",-.35);
  box(.12,.20,.405,.13,.12,.04,"#e6c36b",.35);
  box(0,-.12,.40,.045,.55,.025,"#f2d27a");

  for(const y of [.10,-.04,-.18,-.32,-.46]){
   ball(0,y,.425,.025,.025,.014,"#ffe29a");
  }

  // Royal waist sash and jewel.
  box(0,-.40,.42,.65,.075,.045,"#e6c36b");
  ball(0,-.40,.45,.055,.06,.025,"#b72e48");

  // Flowing royal cape behind the shoulders.
  kingCloth([
   [-.31,.28],[.31,.28],[.47,-.53],
   [.36,-.66],[-.36,-.66],[-.47,-.53]
  ],"#62203b",-.365);

  kingCloth([
   [-.31,.25],[-.25,.25],[-.34,-.62],[-.40,-.62]
  ],"#e6c36b",-.38);
  kingCloth([
   [.25,.25],[.31,.25],[.40,-.62],[.34,-.62]
  ],"#e6c36b",-.38);

  // Royal lower garment.
  part(new THREE.CylinderGeometry(.30,.48,.48,32),"#842b45",0,-.63,0);
  part(new THREE.CylinderGeometry(.46,.48,.045,32),"#e6c36b",0,-.86,0);

  // LARGE KING'S GOLDEN ROYAL MUKUT.
  part(new THREE.CylinderGeometry(.32,.36,.13,40),"#bd9138",0,1.57,0);
  part(new THREE.CylinderGeometry(.35,.35,.045,40),"#ffe08a",0,1.50,0);

  // Broad five-point crown plate.
  {
   const crown = new THREE.Shape();
   crown.moveTo(-.36,1.56);
   crown.lineTo(-.36,1.78);
   crown.lineTo(-.25,1.70);
   crown.lineTo(-.19,1.94);
   crown.lineTo(-.08,1.77);
   crown.lineTo(0,2.04);
   crown.lineTo(.08,1.77);
   crown.lineTo(.19,1.94);
   crown.lineTo(.25,1.70);
   crown.lineTo(.36,1.78);
   crown.lineTo(.36,1.56);
   crown.closePath();

   const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(crown),
    new THREE.MeshToonMaterial({color:"#e6bd55",side:THREE.DoubleSide})
   );
   mesh.position.z=.39;
   b.add(mesh);
  }

  // Large centre ruby and four blue jewels.
  ball(0,1.79,.425,.09,.11,.045,"#b51f38");
  ball(0,1.79,.45,.04,.05,.02,"#fff0a8");
  for(const x of [-.24,-.12,.12,.24]){
   ball(x,1.70,.425,.04,.05,.025,"#2877bd");
  }
  box(0,1.59,.41,.68,.065,.035,"#ffe08a");

  // Royal necklace.
  ring(0,.08,.42,.14,.025,"#e6c36b");
  ball(0,-.06,.45,.045,.055,.025,"#d94b58");

  h.root.scale.y=1.08;
 }

 // QUEEN MIRA


 if(name==="Queen Mira"){
  function queenCloth(points,color,z){
   const sh=new THREE.Shape();
   sh.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++)sh.lineTo(points[i][0],points[i][1]);
   sh.closePath();
   const m=new THREE.Mesh(
    new THREE.ShapeGeometry(sh),
    new THREE.MeshToonMaterial({color,side:THREE.DoubleSide})
   );
   m.position.z=z;
   b.add(m);
   return m;
  }

  // Proper royal blouse.
  queenCloth([
   [-.30,.25],[-.22,.02],[.22,.02],[.30,.25],
   [.19,.35],[-.19,.35]
  ],"#8d3475",.37);

  // Blouse neckline and embroidered sleeves.
  box(0,.27,.405,.20,.045,.025,"#f3d27b");
  box(-.31,.17,.36,.13,.16,.05,"#d9a1c9");
  box(.31,.17,.36,.13,.16,.05,"#d9a1c9");

  // Full flared royal lehenga.
  queenCloth([
   [-.27,-.20],[.27,-.20],[.37,-.38],
   [.52,-.79],[-.52,-.79],[-.37,-.38]
  ],"#a84385",.37);

  // Golden skirt panels and embroidered hem.
  for(const x of [-.28,-.14,0,.14,.28]){
   queenCloth([
    [x-.025,-.30],[x+.025,-.30],
    [x+.10,-.77],[x-.10,-.77]
   ],"#e9c36c",.38);
  }

  queenCloth([
   [-.51,-.73],[.51,-.73],[.52,-.80],[-.52,-.80]
  ],"#e9c36c",.39);

  // Waistband and jewellery.
  box(0,-.23,.415,.59,.075,.04,"#e9c36c");
  ball(0,-.23,.45,.05,.055,.02,"#d94d83");

  // DUPATTA over the head and shoulders.
  // Rear veil: head covering continues down the back.
  queenCloth([
   [-.29,1.53],[.29,1.53],[.43,1.13],
   [.42,.43],[.30,.22],[-.30,.22],
   [-.42,.43],[-.43,1.13]
  ],"#d77caf",-.39);

  // Gold border on the rear dupatta.
  queenCloth([
   [-.29,1.52],[-.24,1.52],[-.36,.30],[-.42,.30]
  ],"#f0d27b",-.405);
  queenCloth([
   [.24,1.52],[.29,1.52],[.42,.30],[.36,.30]
  ],"#f0d27b",-.405);

  // Front shoulder drapes, keeping the face visible.
  queenCloth([
   [-.35,1.36],[-.25,1.39],[-.30,.50],
   [-.43,-.15],[-.49,-.20],[-.45,.55]
  ],"#d77caf",.16);
  queenCloth([
   [.25,1.39],[.35,1.36],[.45,.55],
   [.49,-.20],[.43,-.15],[.30,.50]
  ],"#d77caf",.16);

  // DUPATTA golden front edges.
  queenCloth([
   [-.35,1.36],[-.31,1.37],[-.41,-.15],[-.46,-.15]
  ],"#f0d27b",.18);
  queenCloth([
   [.31,1.37],[.35,1.36],[.46,-.15],[.41,-.15]
  ],"#f0d27b",.18);

  // LARGE QUEEN'S GOLDEN ROYAL CROWN.
  part(new THREE.CylinderGeometry(.32,.36,.13,40),"#c69b48",0,1.57,0);
  part(new THREE.CylinderGeometry(.35,.35,.045,40),"#ffe4a0",0,1.50,0);

  // Broad ornamental crown with three high peaks.
  {
   const crown = new THREE.Shape();
   crown.moveTo(-.36,1.56);
   crown.lineTo(-.36,1.74);
   crown.lineTo(-.25,1.85);
   crown.lineTo(-.16,1.73);
   crown.lineTo(-.08,1.96);
   crown.lineTo(0,1.84);
   crown.lineTo(.08,1.96);
   crown.lineTo(.16,1.73);
   crown.lineTo(.25,1.85);
   crown.lineTo(.36,1.74);
   crown.lineTo(.36,1.56);
   crown.closePath();

   const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(crown),
    new THREE.MeshToonMaterial({color:"#edce78",side:THREE.DoubleSide})
   );
   mesh.position.z=.40;
   b.add(mesh);
  }

  // Large pink centre jewel and blue side jewels.
  ball(0,1.80,.435,.095,.11,.045,"#c92f78");
  ball(0,1.80,.46,.045,.055,.02,"#fff4c7");
  for(const x of [-.24,-.12,.12,.24]){
   ball(x,1.70,.43,.04,.05,.025,"#397fc1");
  }
  box(0,1.59,.42,.68,.065,.035,"#ffe4a0");

  // Royal necklace, earrings and bangles.
  ring(0,.04,.42,.15,.025,"#f2d17a");
  ball(0,-.08,.45,.045,.055,.025,"#d94d83");
  ball(-.34,.12,.40,.065,.09,.04,"#e9c36c");
  ball(.34,.12,.40,.065,.09,.04,"#e9c36c");
  ring(-.43,-.18,.04,.07,.018,"#e9c36c");
  ring(.43,-.18,.04,.07,.018,"#e9c36c");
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
  const gold="#f7c948";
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


 // AIRA - HEROINE OUTFIT
 if(name==="Aira"){
  const gold="#f7c948";
  box(0,-.22,.32,.68,.44,.08,"#9f1730");
  box(0,-.49,.32,.78,.12,.08,"#e6a2b0");
  ball(0,.04,.39,.10,.10,.05,gold);
  ring(0,-.04,.40,.13,.018,gold);
 }


 // STUDENT BACKPACKS
 if(["Nisha","Dev","Chotu"].includes(name)){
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
  // Recognizable school uniform.
  box(0,-.17,.35,.60,.43,.075,"#e8edf4");
  box(-.18,.09,.38,.15,.10,.035,"#dce5ee",-.28);
  box(.18,.09,.38,.15,.10,.035,"#dce5ee",.28);

  // Tie and collar.
  box(0,.02,.415,.075,.12,.025,"#315b91");
  box(0,-.18,.42,.065,.27,.03,"#315b91");
  cone(0,-.34,.43,.045,.09,"#315b91");

  // School badge and pocket.
  box(.21,-.08,.415,.13,.14,.025,"#f4f7fb");
  ball(.21,-.08,.435,.035,.035,.012,"#e3b94e");
  box(0,-.46,.34,.62,.08,.055,"#263b58");

  // Backpack straps and rear school bag.
  box(-.25,-.13,-.32,.09,.42,.05,"#315b91");
  box(.25,-.13,-.32,.09,.42,.05,"#315b91");
  box(0,-.18,-.39,.43,.38,.13,"#315b91");
  box(0,-.05,-.47,.16,.045,.02,"#e3b94e");

  // Small book held against the side.
  box(.40,-.30,.08,.17,.23,.045,"#d65b55");
  box(.40,-.30,.108,.13,.19,.012,"#fff1d5");
 }

 // FATHER AND MOTHER GET UNIQUE BODY PROPORTIONS
 if(name==="Father") h.root.scale.set(1.08,1.05,1.08);
 if(name==="Mother") h.root.scale.set(1.02,1.04,1.02);
}



function finishNextFiveCharacter(h,name){
 const profiles={
  Dadaji:{height:.92,head:1.03,limbs:.97},
  Mother:{height:1.00,head:1.00,limbs:1.00},
  Father:{height:1.06,head:1.00,limbs:1.02},
  Chotu:{height:.82,head:1.15,limbs:.88},
  Nisha:{height:.94,head:1.04,limbs:.96}
 };

 const q=profiles[name];
 if(!q)return;

 // Age-based height without stretching the body sideways.
 h.root.scale.set(1,q.height,1);
 h.head.scale.multiplyScalar(q.head);

 h.arms.forEach(a=>{a.scale.y=q.limbs});
 h.legs.forEach(a=>{a.scale.y=q.limbs});

 const b=h.body;
 const mat=c=>new THREE.MeshToonMaterial({color:c});

 function box(x,y,z,w,ht,d,color,rz=0){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),mat(color));
  o.position.set(x,y,z);
  o.rotation.z=rz;
  o.castShadow=true;
  o.receiveShadow=true;
  b.add(o);
  return o;
 }

 function ball(x,y,z,sx,sy,sz,color){
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),mat(color));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  b.add(o);
  return o;
 }

 function ring(x,y,z,r,t,color,back=false){
  const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,24),mat(color));
  o.position.set(x,y,z);
  if(back)o.rotation.y=Math.PI;
  b.add(o);
  return o;
 }

 const gold="#e9bd58";
 const cream="#fff0d8";

 if(name==="Dadaji"){
  // Traditional kurta, shawl and front buttons.
  box(-.29,-.17,.285,.13,.52,.045,"#eee6d6",-.20);
  box(-.31,-.17,-.285,.13,.52,.045,"#eee6d6",-.20);
  box(0,-.43,.30,.65,.09,.035,"#b58a55");
  for(let y of [-.10,-.25,-.40]){
   ball(0,y,.325,.018,.018,.012,gold);
  }
  // Back shawl decoration.
  box(0,-.15,-.305,.40,.36,.035,"#d8c9ad");
  ring(0,-.16,-.33,.12,.018,gold,true);
  // Gentle elderly moustache.
  ball(-.09,.72,.50,.09,.035,.025,"#eeeeee");
  ball(.09,.72,.50,.09,.035,.025,"#eeeeee");
 }


 if(name==="Mother"){
  // Traditional silk saree with a clearly visible drape.
  function cloth(points,color,z){
   const shape=new THREE.Shape();
   shape.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++){
    shape.lineTo(points[i][0],points[i][1]);
   }
   shape.closePath();
   const mesh=new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshToonMaterial({
     color,
     side:THREE.DoubleSide
    })
   );
   mesh.position.z=z;
   mesh.castShadow=true;
   mesh.receiveShadow=true;
   b.add(mesh);
   return mesh;
  }

  const pink="#e98eae";
  const light="#f7c5d5";
  const gold="#e9bd58";
  const dark="#b85c83";

  // Main saree skirt wrapping the lower body.
  cloth([
   [-.34,-.48],[-.29,-.62],[.29,-.62],[.34,-.48],
   [.27,-.12],[-.27,-.12]
  ],pink,.335);

  // Pleat lines on the front.
  for(const x of [-.20,-.10,0,.10,.20]){
   cloth([
    [x-.025,-.58],[x-.045,-.18],
    [x+.015,-.18],[x+.035,-.58]
   ],light,.342);
  }

  // Diagonal pallu across the blouse and torso.
  cloth([
   [-.30,.35],[-.13,.38],[.30,-.39],
   [.20,-.48],[.08,-.40]
  ],light,.355);

  // Golden pallu border.
  cloth([
   [-.32,.35],[-.27,.37],[.25,-.39],
   [.20,-.43]
  ],gold,.36);

  // Decorative lower saree border.
  cloth([
   [-.34,-.57],[.34,-.57],[.32,-.62],[-.32,-.62]
  ],gold,.36);

  // Back pallu and rear saree border.
  cloth([
   [-.30,.34],[-.12,.37],[.28,-.38],
   [.18,-.47],[.02,-.35]
  ],pink,-.335);

  cloth([
   [.22,-.40],[.29,-.37],[-.17,.37],[-.23,.35]
  ],gold,-.36);

  // Blouse neckline and sleeve accents.
  cloth([
   [-.18,.27],[0,.19],[.18,.27],[.15,.34],[-.15,.34]
  ],dark,.365);

  // Traditional jewellery.
  ring(0,.07,.375,.12,.018,gold);
  ball(0,-.045,.39,.035,.045,.025,gold);

  // Small golden decorative details.
  for(const x of [-.22,-.11,0,.11,.22]){
   ball(x,-.53,.365,.018,.018,.012,gold);
  }
 }


 if(name==="Father"){
  // Smart shirt, collar, tie and pocket.
  box(0,-.20,.315,.045,.40,.025,"#f0f3f7");
  box(-.20,.12,.31,.16,.09,.035,"#dbe8f0",-.25);
  box(.20,.12,.31,.16,.09,.035,"#dbe8f0",.25);
  box(.20,-.12,.325,.13,.13,.025,"#eaf2f8");
  ball(.20,-.12,.345,.018,.018,.012,gold);
  // Back yoke and seam.
  box(0,.02,-.305,.55,.09,.035,"#294f70");
  box(0,-.23,-.31,.035,.34,.025,"#d8e5ee");
  box(0,-.46,.31,.66,.07,.035,"#243c58");
  // Watch on one wrist.
  const watch=new THREE.Mesh(
   new THREE.BoxGeometry(.105,.075,.07),mat("#d8bd70")
  );
  watch.position.set(.49,-.29,.04);
  h.arms[1].add(watch);
 }

 if(name==="Chotu"){
  // Child-sized school uniform with playful details.
  box(-.20,.10,.315,.13,.10,.035,"#fff5e6",-.35);
  box(.20,.10,.315,.13,.10,.035,"#fff5e6",.35);
  box(0,-.12,.322,.055,.28,.025,"#fff5e6");
  box(-.22,-.25,.325,.12,.13,.025,"#f08b35");
  ball(-.22,-.25,.345,.025,.025,.012,gold);
  // Small school emblem on front.
  ball(0,-.31,.35,.065,.065,.025,"#fff0a8");
  box(0,-.31,.38,.025,.065,.012,"#4779a8");
  // Back uniform panel, backpack is already provided by existing design.
  box(0,-.20,-.305,.40,.30,.035,"#e9a23b");
  ball(0,-.20,-.33,.075,.075,.018,"#fff0a8");
 }

 if(name==="Nisha"){
  // Teen fashion jacket with contrasting trims.
  box(-.27,-.17,.31,.09,.45,.035,"#f6c7dc");
  box(.27,-.17,.31,.09,.45,.035,"#f6c7dc");
  box(0,-.43,.31,.60,.07,.035,"#6d477f");
  box(0,.04,.32,.28,.06,.035,"#fff0f6");
  // Decorative back panel and star-like accents.
  box(0,-.16,-.305,.42,.38,.035,"#6d477f");
  box(0,-.16,-.33,.25,.21,.018,"#f2b4d0");
  ball(0,-.16,-.35,.055,.055,.015,gold);
  for(const x of [-.14,.14]){
   ball(x,-.40,-.33,.025,.025,.012,"#fff0f6");
  }
 }
}


function finishNewFiveCharacter(h,name){
 const b=h.body;
 const mat=c=>new THREE.MeshToonMaterial({color:c});
 function box(x,y,z,w,ht,d,color,rz=0){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),mat(color));
  o.position.set(x,y,z);
  o.rotation.z=rz;
  o.castShadow=true;
  o.receiveShadow=true;
  b.add(o);
  return o;
 }
 function ball(x,y,z,sx,sy,sz,color){
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),mat(color));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  b.add(o);
  return o;
 }
 function cone(x,y,z,r,ht,color,rz=0){
  const o=new THREE.Mesh(new THREE.ConeGeometry(r,ht,8),mat(color));
  o.position.set(x,y,z);
  o.rotation.z=rz;
  o.castShadow=true;
  b.add(o);
  return o;
 }
 function cylinder(x,y,z,rt,rb,ht,color){
  const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,ht,16),mat(color));
  o.position.set(x,y,z);
  o.castShadow=true;
  b.add(o);
  return o;
 }
 function ring(x,y,z,r,t,color){
  const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,28),mat(color));
  o.position.set(x,y,z);
  b.add(o);
  return o;
 }
 function cloth(points,color,z){
  const shape=new THREE.Shape();
  shape.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) shape.lineTo(points[i][0],points[i][1]);
  shape.closePath();
  const o=new THREE.Mesh(
   new THREE.ShapeGeometry(shape),
   new THREE.MeshToonMaterial({color,side:THREE.DoubleSide})
  );
  o.position.z=z;
  o.castShadow=true;
  b.add(o);
  return o;
 }

 // ROBO - FUTURE GUARDIAN
 if(name==="Robo"){
  h.root.scale.set(1.02,1.04,1.02);
  const silver="#b9cbd2",dark="#405966",blue="#31c9ff",gold="#f5d36a";
  // Armoured chest and energy core.
  box(0,-.17,.335,.58,.48,.09,silver);
  box(0,-.17,.39,.34,.32,.035,dark);
  ball(0,-.15,.425,.105,.105,.045,blue);
  ring(0,-.15,.46,.14,.018,gold);
  // Shoulder armour and chest markings.
  ball(-.39,.10,.06,.19,.16,.20,silver);
  ball(.39,.10,.06,.19,.16,.20,silver);
  box(-.18,-.39,.39,.10,.07,.025,blue);
  box(.18,-.39,.39,.10,.07,.025,blue);
  // Mechanical face visor and glowing eyes.
  box(0,.98,.455,.72,.19,.055,dark);
  ball(-.18,.99,.49,.075,.045,.025,blue);
  ball(.18,.99,.49,.075,.045,.025,blue);
  // Side antenna.
  cylinder(.43,1.48,.02,.025,.035,.20,gold);
  ball(.43,1.59,.02,.055,.055,.055,blue);
  // Back battery and mechanical spine.
  box(0,-.12,-.34,.38,.48,.15,dark);
  box(0,-.12,-.43,.19,.32,.035,silver);
  for(const y of [.04,-.10,-.24]){
   box(0,y,-.46,.12,.035,.025,blue);
  }
  ball(0,-.42,-.42,.12,.10,.06,blue);
  // Knee and boot armour.
  for(const x of [-.19,.19]){
   ball(x,-.66,.12,.13,.12,.15,silver);
   box(x,-1.08,.10,.23,.12,.28,dark);
  }
 }

 // KAITO - ROYAL SHADOW NINJA
 if(name==="Kaito"){
  h.root.scale.set(1.00,1.08,1.00);
  const navy="#18243f",black="#101522",blue="#4779bb",silver="#cbd5e1",red="#b8324b";
  // Layered ninja jacket.
  box(0,-.18,.335,.61,.48,.065,navy);
  box(0,-.18,.38,.12,.43,.035,black);
  cloth([[-.30,.12],[-.17,.18],[0,-.12],[-.13,-.25]],blue,.405);
  // Waist sash and knot.
  box(0,-.47,.36,.68,.10,.07,red);
  ball(.32,-.45,.39,.09,.08,.07,red);
  cloth([[.28,-.44],[.52,-.78],[.40,-.82],[.20,-.50]],red,.30);
  // Forehead band and silver emblem.
  box(0,1.30,.47,.78,.095,.045,red);
  box(0,1.30,.50,.17,.065,.018,silver);
  ball(0,1.30,.52,.035,.035,.018,blue);
  // Shoulder and forearm wraps.
  for(const x of [-.40,.40]){
   ball(x,.08,.02,.17,.14,.17,navy);
   box(x*.98,-.17,.10,.12,.22,.10,blue,x<0?-.12:.12);
  }
  // Long rear scarf and layered back armour.
  cloth([[-.22,.48],[-.05,.53],[.10,.02],[.48,-.43],[.36,-.50],[.02,-.18]],red,-.37);
  box(0,-.15,-.34,.47,.43,.045,navy);
  box(0,-.17,-.38,.30,.24,.025,blue);
  // Two diagonal sword sheaths on the back.
  box(-.13,.12,-.43,.10,.78,.10,black,-.42);
  box(.12,.13,-.44,.10,.72,.10,silver,.42);
  ball(-.31,-.25,-.40,.07,.07,.07,red);
  ball(.31,-.25,-.40,.07,.07,.07,red);
  // Boot guards.
  for(const x of [-.19,.19]){
   box(x,-1.09,.10,.22,.13,.26,black);
   box(x,-1.00,.18,.18,.07,.035,blue);
  }
 }

 // AIRA - CRYSTAL FAIRY PRINCESS
 if(name==="Aira"){
  h.root.scale.set(1.00,.98,1.00);
  const purple="#9b75d8",pink="#f2a7d6",light="#d9c5ff",gold="#f5d477",white="#fff0fa";
  // Fitted magical bodice and layered skirt.
  box(0,-.15,.34,.40,.43,.07,purple);
  cloth([[-.18,-.34],[.18,-.34],[.38,-.70],[.29,-.77],[-.29,-.77],[-.38,-.70]],pink,.37);
  cloth([[-.22,-.39],[0,-.48],[.22,-.39],[.30,-.70],[-.30,-.70]],light,.39);
  box(0,.04,.39,.25,.07,.025,gold);
  ball(0,-.15,.43,.07,.09,.035,white);
  // Large crystal butterfly wings.
  const wingMat=new THREE.MeshToonMaterial({
   color:"#a9e6ff",transparent:true,opacity:.62,side:THREE.DoubleSide
  });
  function wing(points,x,flip){
   const sh=new THREE.Shape();
   sh.moveTo(points[0][0],points[0][1]);
   for(let i=1;i<points.length;i++) sh.lineTo(points[i][0],points[i][1]);
   sh.closePath();
   const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),wingMat);
   m.position.set(x,.22,-.34);
   m.scale.x=flip;
   m.castShadow=true;
   b.add(m);
   return m;
  }
  const wingPoints=[[0,0],[.12,.30],[.38,.55],[.53,.34],[.42,.08],[.18,-.12]];
  wing(wingPoints,-.12,1);
  wing(wingPoints,.12,-1);
  wing([[0,0],[.15,.18],[.30,.23],[.25,-.04],[.10,-.16]],-.10,1);
  wing([[0,0],[.15,.18],[.30,.23],[.25,-.04],[.10,-.16]],.10,-1);
  // Wing vein crystals.
  for(const x of [-.42,-.27,.27,.42]){
   ball(x,.45,-.31,.035,.09,.025,white);
  }
  // Flower crystal tiara.
  ring(0,1.43,.03,.31,.025,gold);
  ball(0,1.52,.08,.09,.12,.06,pink);
  for(const x of [-.19,.19]){
   ball(x,1.46,.08,.055,.07,.04,light);
  }
  // Necklace and magical wand.
  ring(0,.16,.39,.13,.018,gold);
  ball(0,.02,.42,.045,.055,.025,pink);
  cylinder(.50,-.20,.24,.018,.025,.58,gold);
  ball(.50,.12,.24,.09,.09,.06,light);
  ball(.50,.12,.29,.045,.045,.025,pink);
  // Back crystal ornament.
  ball(0,.24,-.40,.13,.16,.07,purple);
  ball(0,.24,-.46,.07,.09,.035,light);
 }

 // FUFU - LITTLE FOX ADVENTURER
 if(name==="Fufu"){
  h.root.scale.set(1.00,.86,1.00);
  const orange="#e98235",cream="#fff0d8",brown="#9b4e2c",pink="#f6a9b5",gold="#e9bd58";
  // Soft fox ears with visible inner fur.
  for(const x of [-.31,.31]){
   const ear=cone(x,1.54,.015,.17,.42,orange,x<0?-.18:.18);
   ear.scale.z=.62;
   ball(x,1.52,.105,.075,.15,.035,pink);
   ball(x,1.39,.09,.10,.045,.035,cream);
  }
  // Cream adventure tunic and collar.
  box(0,-.18,.34,.55,.48,.07,cream);
  box(0,-.35,.385,.42,.13,.035,orange);
  box(0,.10,.39,.25,.09,.035,brown);
  // Belt and pouch.
  box(0,-.45,.40,.62,.085,.045,brown);
  box(.28,-.40,.43,.15,.16,.07,gold);
  box(.28,-.40,.47,.10,.10,.025,orange);
  // Fluffy tail visible from behind.
  ball(0,-.42,-.43,.22,.30,.22,orange);
  ball(.06,-.55,-.58,.17,.24,.17,orange);
  ball(.10,-.68,-.68,.14,.16,.13,cream);
  // Tail tip and fur tufts.
  cone(.10,-.77,-.68,.13,.20,cream,.10);
  // Fox paw boots.
  for(const x of [-.19,.19]){
   box(x,-1.09,.13,.24,.13,.28,brown);
   ball(x,-1.14,.25,.12,.055,.09,cream);
  }
  // Back mini travel pack.
  box(0,-.12,-.36,.38,.36,.13,brown);
  box(0,-.07,-.44,.23,.18,.035,orange);
  ball(0,-.20,-.45,.06,.06,.025,gold);
  // Tiny shoulder straps.
  box(-.22,-.08,-.31,.07,.34,.04,gold,-.15);
  box(.22,-.08,-.31,.07,.34,.04,gold,.15);
 }

 // ARIN - YOUNG EXPLORER
 if(name==="Arin"){
  h.root.scale.set(1.00,.94,1.00);
  const olive="#627c48",dark="#354b32",tan="#c89b62",cream="#f1e4c8",brown="#754a2d",gold="#e9bd58";
  // Explorer jacket with collar and front pockets.
  box(0,-.17,.34,.60,.47,.07,olive);
  box(0,-.17,.385,.075,.43,.025,dark);
  box(-.19,.08,.39,.16,.10,.035,cream,-.28);
  box(.19,.08,.39,.16,.10,.035,cream,.28);
  for(const x of [-.20,.20]){
   box(x,-.24,.40,.15,.16,.035,dark);
   box(x,-.19,.425,.09,.035,.018,tan);
  }
  // Utility belt, compass and map pouch.
  box(0,-.45,.38,.65,.085,.055,brown);
  box(.30,-.39,.42,.16,.17,.07,tan);
  ring(-.24,.10,.43,.065,.018,gold);
  ball(-.24,.10,.45,.035,.035,.02,cream);
  // Explorer cap with front badge.
  ball(0,1.47,.015,.34,.13,.30,olive);
  box(0,1.42,.27,.49,.055,.27,tan);
  ball(0,1.46,.32,.07,.07,.025,gold);
  // Backpack, straps and rolled sleeping mat.
  box(0,-.13,-.39,.43,.47,.17,brown);
  box(0,-.12,-.49,.29,.26,.035,olive);
  for(const x of [-.25,.25]){
   box(x,-.12,-.30,.07,.40,.045,tan,x<0?-.12:.12);
  }
  cylinder(0,.18,-.49,.09,.09,.36,olive);
  ball(0,-.34,-.49,.10,.08,.04,gold);
  // Water bottle on backpack side.
  cylinder(.27,-.10,-.39,.055,.055,.30,"#79b8c7");
  cylinder(.27,.07,-.39,.035,.035,.055,gold);
  // Cargo trouser pockets and hiking boots.
  for(const x of [-.22,.22]){
   box(x,-.65,.13,.14,.17,.045,tan);
   box(x,-1.10,.13,.24,.13,.28,dark);
  }
  // Back jacket panel and explorer emblem.
  box(0,-.18,-.32,.42,.28,.035,olive);
  ball(0,-.18,-.35,.08,.08,.025,gold);
 }
}


function addDetailedFiveCharacter(h,name){
 const b=h.body;
 const mat=c=>new THREE.MeshToonMaterial({color:c});
 function box(x,y,z,w,ht,d,c,rz=0){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),mat(c));
  m.position.set(x,y,z);m.rotation.z=rz;
  m.castShadow=true;b.add(m);return m;
 }
 function ball(x,y,z,sx,sy,sz,c){
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),mat(c));
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  m.castShadow=true;b.add(m);return m;
 }
 function tube(points,r,c){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const m=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,8,false),mat(c));
  m.castShadow=true;b.add(m);return m;
 }
 function cylinder(x,y,z,rt,rb,ht,c){
  const m=new THREE.Mesh(
   new THREE.CylinderGeometry(rt,rb,ht,16),
   mat(c)
  );
  m.position.set(x,y,z);
  m.castShadow=true;
  b.add(m);
  return m;
 }
 function ring(x,y,z,r,t,c){
  const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,24),mat(c));
  m.position.set(x,y,z);b.add(m);return m;
 }

 if(name==="Robo"){
  const steel="#e0edf1",dark="#263b4b",blue="#36d9ff",gold="#ffd36c";
  // Layered shoulder plates and rivets.
  for(const x of [-.40,.40]){
   ball(x,.10,.20,.20,.13,.18,steel);
   ball(x,.10,.31,.12,.07,.035,dark);
   for(const dx of [-.055,.055]) ball(x+dx,.10,.35,.018,.018,.012,gold);
  }
  // Chest control panel, vents and bolts.
  box(0,-.29,.45,.30,.12,.035,dark);
  for(const x of [-.09,0,.09]) box(x,-.29,.475,.035,.055,.018,blue);
  for(const x of [-.24,.24]){
   ball(x,-.02,.44,.025,.025,.018,gold);
   box(x,-.38,.44,.07,.025,.02,steel);
  }
  // Arm joint covers and forearm plating.
  for(const arm of h.arms){
   ball(0,-.18,0,.12,.13,.12,dark).position.set(0,-.18,0);
   const plate=new THREE.Mesh(new THREE.BoxGeometry(.16,.25,.08),mat(steel));
   plate.position.set(0,-.34,.055);plate.castShadow=true;arm.add(plate);
   const light=new THREE.Mesh(new THREE.BoxGeometry(.09,.035,.02),mat(blue));
   light.position.set(0,-.34,.105);arm.add(light);
  }
  // Detailed shin guards and boot panels.
  for(const x of [-.19,.19]){
   box(x,-.70,.255,.15,.12,.035,steel);
   box(x,-1.09,.245,.16,.035,.025,blue);
   ball(x,-1.16,.20,.055,.035,.07,dark);
  }
  // Back reactor vents and screws.
  for(const y of [.08,-.04,-.16,-.28]){
   box(.24,y,-.43,.07,.045,.025,blue);
   ball(-.24,y,-.43,.025,.025,.02,gold);
  }
 }

 if(name==="Kaito"){
  const navy="#101b32",blue="#5b83c1",silver="#d7e2f2",red="#bd3b52",gold="#f7c948";
  // Layered jacket edging and fabric seam lines.
  tube([[-.28,.16,.43],[-.18,.02,.44],[0,-.16,.45],[.18,.02,.44],[.28,.16,.43]],.018,silver);
  tube([[-.29,-.38,.40],[0,-.42,.43],[.29,-.38,.40]],.014,blue);
  // Arm wraps and glove cuffs attached to articulated arms.
  h.arms.forEach((arm,i)=>{
   const side=i===0?-1:1;
   for(let j=0;j<3;j++){
    const band=new THREE.Mesh(new THREE.TorusGeometry(.09,.018,6,18),mat(j===1?red:silver));
    band.rotation.x=Math.PI/2;
    band.position.set(0,-.30-j*.055,.015);
    arm.add(band);
   }
   const glove=new THREE.Mesh(new THREE.BoxGeometry(.15,.10,.13),mat(navy));
   glove.position.set(0,-.48,.02);arm.add(glove);
  });
  // Sword sheath fittings and pommels.
  for(const x of [-.13,.12]){
   ball(x,.43,-.45,.075,.07,.07,red);
   box(x,.34,-.46,.12,.045,.045,silver);
   box(x,-.20,-.47,.13,.045,.045,gold);
  }
  // Scarf seam and tassels.
  tube([[.05,.35,-.39],[.20,.10,-.41],[.38,-.18,-.42],[.47,-.42,-.40]],.018,gold);
  ball(.47,-.44,-.40,.045,.07,.04,red);
  // Forehead plate engraving.
  box(-.045,1.30,.525,.025,.045,.012,gold);
  box(.045,1.30,.525,.025,.045,.012,gold);
 }

 if(name==="Aira"){
  const gold="#f4d477",pink="#f6b6df",ice="#bdeaff",purple="#9871d2";
  // Decorative bodice lace and centre gem.
  tube([[-.17,.20,.42],[0,.12,.44],[.17,.20,.42]],.014,gold);
  ball(0,-.01,.46,.045,.055,.025,ice);
  for(const x of [-.13,.13]){
   ball(x,-.22,.43,.025,.025,.015,gold);
  }
  // Layered skirt scallops and gold hem.
  for(let i=0;i<7;i++){
   const x=-.27+i*.09;
   ball(x,-.64,.405,.045,.075,.018,i%2?pink:ice);
  }
  tube([[-.32,-.70,.41],[-.16,-.74,.42],[0,-.75,.42],[.16,-.74,.42],[.32,-.70,.41]],.018,gold);
  // Crystal drops on wings.
  for(const x of [-.46,-.32,.32,.46]){
   ball(x,.28,-.30,.035,.06,.025,ice);
   ball(x,.18,-.30,.022,.035,.02,pink);
  }
  // Crown side chains and earrings.
  tube([[-.27,1.42,.12],[-.20,1.34,.20],[0,1.32,.23],[.20,1.34,.20],[.27,1.42,.12]],.012,gold);
  for(const x of [-.48,.48]){
   ring(x,.78,.10,.045,.012,gold);
   ball(x,.72,.12,.025,.04,.025,pink);
  }
  // Wand star ornament.
  ball(.50,.24,.27,.065,.065,.035,gold);
  ball(.50,.24,.30,.035,.035,.02,ice);
  // Back crystal clasp.
  ring(0,.24,-.49,.12,.025,gold);
  ball(0,.24,-.52,.07,.09,.04,pink);
 }

 if(name==="Fufu"){
  const orange="#f39a4e",cream="#fff1d9",brown="#9a552e",gold="#f0cb6b";
  // Soft muzzle and tiny fox nose.
  ball(0,.76,.48,.15,.09,.055,cream);
  ball(0,.80,.535,.035,.025,.02,brown);
  ball(-.10,.72,.52,.045,.025,.018,cream);
  ball(.10,.72,.52,.045,.025,.018,cream);
  // Tail fur rings and extra fluffy tip.
  for(let i=0;i<3;i++){
   const y=-.43-i*.075;
   const fur=ball(.04+i*.025,y,-.58-i*.045,.17-i*.018,.055,.15-i*.015,i===2?cream:orange);
  }
  // Tunic stitching and buttons.
  tube([[-.25,.05,.405],[-.22,-.20,.42],[-.20,-.39,.42]],.012,gold);
  tube([[.25,.05,.405],[.22,-.20,.42],[.20,-.39,.42]],.012,gold);
  for(const y of [-.12,-.25,-.37]) ball(.06,y,.43,.018,.018,.012,gold);
  // Backpack flap, buckles and travel emblem.
  box(0,.02,-.49,.27,.07,.025,gold);
  ball(0,-.14,-.50,.055,.055,.025,cream);
  box(-.18,-.12,-.45,.06,.19,.035,gold);
  box(.18,-.12,-.45,.06,.19,.035,gold);
  // Boot paw pads.
  for(const x of [-.19,.19]){
   ball(x,-1.15,.30,.065,.025,.035,cream);
   for(const dx of [-.045,0,.045]) ball(x+dx,-1.10,.31,.022,.025,.02,gold);
  }
  // Ear inner highlights.
  for(const x of [-.31,.31]) ball(x,1.55,.14,.035,.09,.018,cream);
 }

 if(name==="Arin"){
  const olive="#82995a",tan="#d9b47b",dark="#43543a",gold="#f0cc70",cream="#f1e4c8";
  // Jacket stitching and shoulder epaulettes.
  tube([[-.28,.12,.41],[-.25,-.12,.42],[-.27,-.39,.41]],.012,tan);
  tube([[.28,.12,.41],[.25,-.12,.42],[.27,-.39,.41]],.012,tan);
  for(const x of [-.23,.23]){
   box(x,.13,.40,.13,.045,.025,dark);
   ball(x,.13,.42,.025,.025,.015,gold);
  }
  // Pocket flaps, buttons and zipper.
  for(const x of [-.20,.20]){
   box(x,-.23,.445,.13,.045,.025,tan);
   ball(x,-.30,.45,.018,.018,.012,gold);
  }
  tube([[0,.02,.42],[0,-.20,.43],[0,-.42,.42]],.012,gold);
  // Backpack side pockets and straps.
  box(-.24,-.27,-.43,.10,.16,.09,olive);
  box(.24,-.27,-.43,.10,.16,.09,olive);
  for(const x of [-.25,.25]){
   ball(x,-.20,-.49,.035,.035,.025,gold);
  }
  // Compass needle and wrist watch.
  ring(-.24,.10,.475,.052,.012,gold);
  box(-.24,.10,.49,.012,.07,.012,dark);
  const watch=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.025,16),mat(gold));
  watch.rotation.x=Math.PI/2;watch.position.set(.48,-.30,.10);h.arms[1].add(watch);
  // Cap badge and stitched brim.
  ring(0,1.46,.37,.055,.012,gold);
  ball(0,1.46,.38,.025,.035,.02,cream);
  // Map roll and side bottle cap.
  cylinder(-.27,.10,-.43,.045,.045,.29,tan);
  cylinder(.27,.07,-.39,.035,.035,.045,gold);
  // Cargo pocket flap details.
  for(const x of [-.22,.22]){
   box(x,-.65,.17,.15,.045,.025,olive);
   ball(x,-.65,.19,.015,.015,.012,"#f0cc70");
  }
 }
}

function finishFirstTenCharacter(h,name){
 const heights={
  Aarav:1.08,
  Mintu:0.90,
  Meera:0.98,
  Tara:0.94,
  Arjun:1.15,
  Anaya:1.00,
  Rohan:1.07,
  Kiara:0.92,
  Zayan:1.12,
  Luma:0.88
 };
 const height=heights[name];
 if(height) h.root.scale.y=height;
}





function applyCharacterHairIdentity(h){
 const profiles={
  "Aarav":[-.12,.04,.37,.22,.22,.18,.08,"spike"],
  "Mintu":[.10,.00,.38,.25,.19,.20,.12,"curl"],
  "Meera":[-.18,.02,.35,.20,.24,.18,.12,"flower"],
  "Tara":[.16,.04,.36,.21,.22,.18,.10,"clip"],
  "Arjun":[-.20,.08,.34,.24,.24,.18,.06,"spike"],
  "Anaya":[.02,.06,.37,.24,.24,.19,.12,"flower"],
  "Rohan":[.20,.02,.35,.22,.20,.19,.08,"spike"],
  "Kiara":[-.14,.05,.38,.23,.25,.18,.14,"bow"],
  "Zayan":[.12,.09,.34,.24,.22,.18,.08,"spike"],
  "Luma":[-.04,.08,.39,.25,.25,.20,.15,"star"],
  "Dadaji":[.18,-.03,.34,.23,.17,.18,.05,"side"],
  "Mother":[-.16,.02,.37,.23,.23,.19,.14,"clip"],
  "Father":[.14,-.02,.34,.23,.18,.19,.05,"side"],
  "Chotu":[-.04,.10,.39,.25,.25,.20,.12,"curl"],
  "Nisha":[.12,.06,.37,.24,.24,.19,.14,"flower"],
  "Dev":[-.18,.04,.35,.22,.21,.18,.07,"spike"],
  "Dr Tara":[.16,.03,.37,.22,.22,.18,.12,"clip"],
  "Veer":[-.12,-.02,.34,.24,.18,.19,.05,"side"],
  "King Rey":[.08,.07,.36,.25,.23,.19,.08,"crown"],
  "Queen Mira":[-.16,.08,.39,.25,.25,.20,.15,"crown"],
  "Robo":[.02,.08,.37,.25,.23,.20,.08,"antenna"],
  "Kaito":[.18,.04,.35,.23,.21,.18,.07,"spike"],
  "Aira":[-.10,.08,.39,.25,.25,.20,.15,"bow"],
  "Fufu":[.10,.02,.38,.24,.23,.20,.10,"curl"],
  "Arin":[-.18,.03,.35,.23,.21,.18,.08,"leaf"]
 };

 const q=profiles[h.name];
 if(!q)return;

 const [x,y,z,sx,sy,sz,sideVolume,accessory]=q;
 const hairColor=h.base.hair;
 const body=h.body;

 function hairBall(px,py,pz,ax,ay,az){
  const o=new THREE.Mesh(
   new THREE.SphereGeometry(1,20,14),
   new THREE.MeshToonMaterial({color:hairColor})
  );
  o.position.set(px,py,pz);
  o.scale.set(ax,ay,az);
  o.castShadow=true;
  o.receiveShadow=true;
  o.userData.part="hair";
  body.add(o);
  return o;
 }

 function accentBall(px,py,pz,ax,ay,az,color){
  const o=new THREE.Mesh(
   new THREE.SphereGeometry(1,16,12),
   new THREE.MeshToonMaterial({color})
  );
  o.position.set(px,py,pz);
  o.scale.set(ax,ay,az);
  o.castShadow=true;
  body.add(o);
  return o;
 }

 // Individual front fringe / bangs.
 const fringe=hairBall(x,1.40+y,z,sx,sy,sz);
 fringe.rotation.z=x*.65;

 // Side volume gives every hairstyle a different silhouette.
 hairBall(-.43,1.17,.13,sideVolume,.27,.16);
 hairBall(.43,1.17,.13,sideVolume,.27,.16);

 // Extra top tuft for a more expressive anime hairstyle.
 if(accessory==="spike"){
  const spike=hairBall(x*.5,1.62+y,.20,.105,.27,.11);
  spike.rotation.z=-.35;
 }else if(accessory==="curl"){
  hairBall(x,1.62+y,.22,.15,.14,.14);
 }else if(accessory==="antenna"){
  const antenna=hairBall(0,1.69,.08,.055,.22,.055);
  antenna.rotation.z=-.18;
  accentBall(0,1.84,.08,.09,.09,.09,"#39e8ff");
 }

 // Signature accessories.
 if(accessory==="flower"){
  accentBall(.43,1.49,.34,.10,.10,.045,"#ff83bd");
  accentBall(.43,1.49,.39,.045,.045,.025,"#ffe27a");
 }else if(accessory==="clip"){
  accentBall(-.43,1.39,.35,.13,.045,.035,"#f4c6e0");
 }else if(accessory==="bow"){
  accentBall(-.42,1.48,.30,.13,.085,.045,"#ef77b5");
  accentBall(-.30,1.48,.33,.055,.055,.035,"#ffe39b");
 }else if(accessory==="star"){
  accentBall(.40,1.48,.34,.10,.10,.045,"#f8df75");
 }else if(accessory==="crown"){
  accentBall(0,1.68,-.02,.30,.065,.22,"#f7c948");
  for(const px of [-.19,0,.19]){
   accentBall(px,1.77,-.005,.055,.10,.055,"#fff0a6");
  }
 }else if(accessory==="leaf"){
  const leaf=hairBall(.40,1.51,.22,.08,.18,.045);
  leaf.rotation.z=-.5;
 }else if(accessory==="side"){
  hairBall(-.38,1.36,.24,.18,.10,.09);
 }
}


function applyCharacterFootwearIdentity(h){
 const profiles={
  "Aarav":["#263b59","#f6c85f","#e63946"],
  "Mintu":["#245c63","#54e2d1","#f5f5f5"],
  "Meera":["#f7e8ee","#65b98b","#ffffff"],
  "Tara":["#713c75","#f5c2dc","#ffda72"],
  "Arjun":["#29384e","#d5e1eb","#d65b55"],
  "Anaya":["#8e4772","#ffe0a6","#f7a8c8"],
  "Rohan":["#244c68","#e9c46a","#ffffff"],
  "Kiara":["#9a477e","#f8d7ed","#e49acb"],
  "Zayan":["#39345f","#e6c36b","#8c79d8"],
  "Luma":["#583d80","#f5d6ff","#b68bea"],
  "Dadaji":["#554c45","#e5cfaa","#a7a7a7"],
  "Mother":["#75445f","#f4d6a5","#e9a6c8"],
  "Father":["#354d60","#d8c59b","#ffffff"],
  "Chotu":["#80552d","#fff0b5","#e5a64c"],
  "Nisha":["#854d70","#ffe0a8","#e68eae"],
  "Dev":["#28536b","#f2d27a","#ffffff"],
  "Dr Tara":["#526d86","#ffffff","#5d91c9"],
  "Veer":["#51422f","#f5d77b","#b28b55"],
  "King Rey":["#552b39","#e6c36b","#d4aa49"],
  "Queen Mira":["#633d79","#ffe0a8","#bd79d5"],
  "Robo":["#263d46","#39e8ff","#39e8ff"],
  "Kaito":["#293440","#c2d8f5","#8da9c8"],
  "Aira":["#87465f","#ffd6e7","#e58bb5"],
  "Fufu":["#805027","#ffe18a","#d88928"],
  "Arin":["#435538","#e4d69a","#8ba95d"]
 };
 const q=profiles[h.name];
 if(!q)return;

 const [soleColor,lacesColor,accentColor]=q;
 h.ankles.forEach(ankle=>{
  ankle.traverse(o=>{
   if(!o.isMesh||!o.userData.shoeDetail)return;
   const detail=o.userData.shoeDetail;
   if(detail==="sole")o.material.color.set(soleColor);
   if(detail==="lace")o.material.color.set(lacesColor);
   if(detail==="toe"||detail==="tongue")o.material.color.set(accentColor);
  });
 });
}

function applyCharacterHandIdentity(h){
 const colors={
  "Aarav":"#ffd166","Mintu":"#51e2d1","Meera":"#ffe18a",
  "Tara":"#ffda72","Arjun":"#d5e1eb","Anaya":"#ffe0a6",
  "Rohan":"#e9c46a","Kiara":"#f8d7ed","Zayan":"#e6c36b",
  "Luma":"#f5d6ff","Dadaji":"#e5cfaa","Mother":"#f4d6a5",
  "Father":"#d8c59b","Chotu":"#fff0b5","Nisha":"#ffe0a8",
  "Dev":"#f2d27a","Dr Tara":"#ffffff","Veer":"#f5d77b",
  "King Rey":"#e6c36b","Queen Mira":"#ffe0a8","Robo":"#39e8ff",
  "Kaito":"#c2d8f5","Aira":"#ffd6e7","Fufu":"#ffe18a",
  "Arin":"#e4d69a"
 };
 const color=colors[h.name];
 if(!color)return;

 h.wrists.forEach(w=>{
  w.traverse(o=>{
   if(o.isMesh&&o.geometry?.type==="TorusGeometry"){
    o.material.color.set(color);
   }
  });
 });
}

function applyCharacterOutfitIdentity(h){
 const profiles={
  "Aarav":["#e63946","#ffd166","adventure"],
  "Mintu":["#d48a39","#51e2d1","inventor"],
  "Meera":["#3caa76","#ffe18a","nature"],
  "Tara":["#ec83ba","#ffda72","royal"],
  "Arjun":["#9e3442","#d5e1eb","warrior"],
  "Anaya":["#e58ab7","#ffe0a6","flower"],
  "Rohan":["#367b9b","#e9c46a","sport"],
  "Kiara":["#d76ba5","#f8d7ed","fashion"],
  "Zayan":["#6656a8","#e6c36b","adventure"],
  "Luma":["#9364c9","#f5d6ff","magic"],
  "Dadaji":["#8a745e","#e5cfaa","classic"],
  "Mother":["#b65f91","#f4d6a5","elegant"],
  "Father":["#426b83","#d8c59b","classic"],
  "Chotu":["#e5a64c","#fff0b5","cute"],
  "Nisha":["#cf6d9d","#ffe0a8","flower"],
  "Dev":["#397b9b","#f2d27a","sport"],
  "Dr Tara":["#547b9b","#ffffff","medical"],
  "Veer":["#a77a43","#f5d77b","police"],
  "King Rey":["#a72e43","#e6c36b","royal"],
  "Queen Mira":["#a75bd1","#ffe0a8","royal"],
  "Robo":["#527d83","#39e8ff","robot"],
  "Kaito":["#343a40","#c2d8f5","cool"],
  "Aira":["#c1121f","#ffd6e7","magic"],
  "Fufu":["#d88928","#ffe18a","cute"],
  "Arin":["#718b4d","#e4d69a","nature"]
 };

 const q=profiles[h.name];
 if(!q)return;

 const [accent,trim,style]=q;
 const b=h.body;

 const material=c=>new THREE.MeshToonMaterial({color:c});

 function box(x,y,z,w,ht,d,c){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,ht,d),material(c));
  o.position.set(x,y,z);
  o.castShadow=true;
  o.receiveShadow=true;
  b.add(o);
  return o;
 }

 function ball(x,y,z,sx,sy,sz,c){
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),material(c));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  b.add(o);
  return o;
 }

 function ring(x,y,z,r,t,c){
  const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,24),material(c));
  o.position.set(x,y,z);
  o.rotation.x=Math.PI/2;
  b.add(o);
  return o;
 }

 // Character-specific chest emblem.
 ball(0,-.12,.326,.105,.105,.035,trim);

 // Costume-specific front decoration.
 if(style==="royal"||style==="elegant"||style==="magic"){
  ring(0,.29,.22,.145,.018,trim);
  ball(0,.12,.34,.055,.075,.035,accent);
 }else if(style==="inventor"||style==="medical"||style==="robot"){
  box(0,-.16,.337,.20,.17,.035,accent);
  ball(0,-.16,.36,.045,.045,.025,trim);
 }else if(style==="police"||style==="warrior"||style==="adventure"){
  box(0,-.43,.325,.58,.075,.045,accent);
  box(0,-.43,.355,.105,.09,.025,trim);
 }else if(style==="nature"||style==="flower"||style==="cute"){
  ball(0,-.43,.30,.16,.07,.045,accent);
  ball(0,-.43,.35,.055,.055,.025,trim);
 }else{
  box(0,-.43,.325,.56,.065,.04,accent);
  box(0,-.43,.35,.10,.075,.025,trim);
 }

 // Two small costume pockets / decorative panels.
 for(const side of [-1,1]){
  if(style==="royal"||style==="elegant"){
   ball(side*.23,-.12,.335,.045,.055,.025,trim);
  }else{
   box(side*.22,-.22,.325,.105,.12,.025,accent);
   ball(side*.22,-.22,.345,.018,.018,.012,trim);
  }
 }

 // Small shoulder highlights.
 if(style==="warrior"||style==="adventure"||style==="police"){
  for(const side of [-1,1]){
   ball(side*.37,.045,.12,.12,.105,.10,accent);
   ball(side*.37,.045,.205,.035,.035,.02,trim);
  }
 }

 // A small signature pendant for selected characters.
 if(["Meera","Tara","Anaya","Kiara","Luma","Mother","Nisha","Queen Mira","Aira"].includes(h.name)){
  ring(0,.30,.245,.105,.014,trim);
  ball(0,.16,.34,.045,.06,.025,accent);
 }
}

function applyCharacterFaceIdentity(h){
 const profiles={
  "Aarav":[1.08,1.06,1.00,1.00,1.00,1.00,"#ff9eae",1.00,1.00,1.08,.02],
  "Mintu":[1.12,.94,1.12,1.04,1.12,1.00,"#f59cab",1.00,.92,1.12,-.04],
  "Meera":[1.02,1.14,.92,1.00,1.08,1.04,"#ff91b5",1.12,1.12,1.02,.05],
  "Tara":[1.10,1.08,.94,.94,1.04,1.00,"#f49ac2",1.18,1.12,1.06,.08],
  "Arjun":[.96,1.02,1.12,1.08,.96,.94,"#e98c9a",.92,.96,.96,-.08],
  "Anaya":[1.14,1.12,.92,.94,1.10,1.04,"#ff9fbd",1.16,1.14,1.10,.06],
  "Rohan":[1.02,.96,1.08,1.02,1.00,.96,"#ee9a9e",.96,.94,1.02,-.03],
  "Kiara":[1.16,1.10,.90,.92,1.14,1.08,"#ff8fbd",1.22,1.16,1.12,.10],
  "Zayan":[.98,1.08,1.06,1.00,.94,.96,"#e994a8",.94,1.04,.98,-.10],
  "Luma":[1.20,1.16,.88,.92,1.12,1.10,"#ffa0d0",1.24,1.20,1.14,.12],
  "Dadaji":[.92,.90,1.12,1.10,.90,.88,"#c98286",.82,.82,.92,-.12],
  "Mother":[1.10,1.08,.94,.96,1.08,1.04,"#ff9cbd",1.12,1.10,1.08,.06],
  "Father":[.94,.96,1.12,1.08,.92,.92,"#d98d91",.88,.90,.96,-.08],
  "Chotu":[1.20,1.14,.88,.90,1.16,1.12,"#ff9ab8",1.12,1.08,1.16,.02],
  "Nisha":[1.16,1.12,.90,.92,1.12,1.08,"#ffa0c3",1.20,1.16,1.12,.08],
  "Dev":[1.04,1.00,1.04,1.00,.98,.96,"#ec9aa2",1.00,.98,1.02,-.02],
  "Dr Tara":[1.08,1.08,.94,.96,1.02,1.00,"#f19bb5",1.12,1.10,1.06,.06],
  "Veer":[.92,.96,1.14,1.12,.90,.90,"#d98b85",.86,.90,.94,-.12],
  "King Rey":[1.02,1.04,1.08,1.08,.94,.94,"#e49b83",.94,.96,1.00,-.06],
  "Queen Mira":[1.16,1.14,.90,.92,1.14,1.10,"#ffa0c8",1.22,1.18,1.14,.10],
  "Robo":[1.10,1.08,.96,1.00,.92,.92,"#7de7ed",.90,.94,1.02,0],
  "Kaito":[.96,1.02,1.04,1.02,.94,.94,"#d4a0a2",.92,.98,.98,-.06],
  "Aira":[1.18,1.16,.88,.90,1.14,1.10,"#ff9bc6",1.24,1.18,1.14,.12],
  "Fufu":[1.12,1.00,1.10,1.04,1.08,1.02,"#ffb16f",.98,.96,1.08,-.02],
  "Arin":[1.00,1.02,1.06,1.04,.96,.96,"#d9a17e",.94,.98,1.00,-.04]
 };

 const q=profiles[h.name];
 if(!q)return;

 const [ew,eh,nw,nh,cw,ch,cheekColor,lw,lh,mw,browTilt]=q;

 h.eyeWhites.forEach(o=>{o.scale.x*=ew;o.scale.y*=eh});
 h.eyes.forEach(o=>{o.scale.x*=ew;o.scale.y*=eh});
 h.pupils.forEach(o=>{o.scale.x*=ew;o.scale.y*=eh});
 h.lids.forEach(o=>{o.scale.x*=ew;o.scale.y*=eh});
 h.glints.forEach(pair=>pair.forEach(o=>{o.scale.x*=ew;o.scale.y*=eh}));

 h.noses.forEach(o=>{o.scale.x*=nw;o.scale.y*=nh});
 h.cheeks.forEach(o=>{
  o.scale.x*=cw;
  o.scale.y*=ch;
  o.material.color.set(cheekColor);
 });
 h.lashes.forEach(o=>{o.scale.x*=lw;o.scale.y*=lh});
 h.brows.forEach((o,i)=>{o.rotation.z+=(i===0?-browTilt:browTilt)});
 h.mouth.scale.x*=mw;
}


function applyCharacterBodyShape(h){
 const profiles={
  "Aarav":[1.02,1.02,1.00,1.00,1.00,1.00,1.00],
  "Mintu":[1.04,1.00,1.12,1.06,1.08,1.06,1.02],
  "Meera":[.98,1.04,.96,.98,.96,.96,.98],
  "Tara":[1.04,1.02,1.00,.98,1.00,1.00,.98],
  "Arjun":[.98,1.00,1.08,1.06,1.06,1.08,1.06],
  "Anaya":[1.02,1.04,.98,.98,.98,.98,.98],
  "Rohan":[1.00,1.00,1.04,1.02,1.04,1.02,1.04],
  "Kiara":[1.04,1.04,.98,.96,.98,.98,.96],
  "Zayan":[.98,1.02,1.02,1.00,1.02,1.02,1.02],
  "Luma":[1.06,1.08,.94,.94,.94,.94,.94],
  "Dadaji":[1.04,1.00,1.04,1.04,1.02,.98,.96],
  "Mother":[1.02,1.04,1.02,1.00,1.02,1.00,.98],
  "Father":[.98,1.00,1.10,1.08,1.08,1.06,1.06],
  "Chotu":[1.10,1.08,1.08,1.06,1.04,1.02,.96],
  "Nisha":[1.04,1.06,.98,.96,.98,.96,.96],
  "Dev":[1.00,1.00,1.00,1.00,1.00,1.00,1.00],
  "Dr Tara":[1.02,1.04,.98,.98,1.00,.98,.98],
  "Veer":[.98,1.00,1.10,1.08,1.08,1.08,1.06],
  "King Rey":[1.04,1.04,1.12,1.08,1.10,1.06,1.04],
  "Queen Mira":[1.06,1.08,1.00,.98,1.00,1.00,.98],
  "Robo":[1.02,1.02,1.12,1.10,1.12,1.08,1.08],
  "Kaito":[.98,1.02,.96,.96,.98,.96,1.02],
  "Aira":[1.06,1.08,.96,.94,.96,.94,.94],
  "Fufu":[1.10,1.04,1.12,1.10,1.08,1.04,1.00],
  "Arin":[1.00,1.02,1.04,1.02,1.04,1.02,1.02]
 };

 const q=profiles[h.name];
 if(!q)return;

 const [headX,headY,bodyX,bodyY,bodyZ,armX,legX]=q;

 h.head.scale.x*=headX;
 h.head.scale.y*=headY;

 h.torso.scale.x*=bodyX;
 h.torso.scale.y*=bodyY;
 h.torso.scale.z*=bodyZ;

 // Keep limbs attached to their existing animation hierarchy.
 h.arms.forEach(a=>a.scale.x*=armX);
 h.legs.forEach(l=>l.scale.x*=legX);
}

function applyCharacterSkinIdentity(h){
 const tones={
  "Aarav":"#f0bd98",
  "Mintu":"#d99b72",
  "Meera":"#f5c6a8",
  "Tara":"#c98b68",
  "Arjun":"#b97855",
  "Anaya":"#e8b99b",
  "Rohan":"#c98d68",
  "Kiara":"#f0c4a8",
  "Zayan":"#9d684d",
  "Luma":"#f4d3c9",
  "Dadaji":"#b77e5d",
  "Mother":"#e2ad8e",
  "Father":"#a96f50",
  "Chotu":"#e7b38c",
  "Nisha":"#d99b83",
  "Dev":"#bd805d",
  "Dr Tara":"#efc3aa",
  "Veer":"#986044",
  "King Rey":"#bd815c",
  "Queen Mira":"#e7b5a3",
  "Robo":"#d9e5e8",
  "Kaito":"#d2a184",
  "Aira":"#f1c9b8",
  "Fufu":"#e5ad70",
  "Arin":"#b9825d"
 };

 const skin=tones[h.name];
 if(!skin)return;

 h.body.traverse(o=>{
  if(o.isMesh&&o.userData.part==="skin"){
   o.material.color.set(skin);
  }
 });

 h.base.skin=skin;
}

function applyCharacterDiversity(h){
 const profiles={
  "Aarav":[1.00,1.04,.98,1.02,1.00,1.00,1.00,1.02,1.00,1.02,1.04],
  "Mintu":[1.08,1.02,1.06,1.08,1.00,1.04,1.04,1.00,1.02,.98,1.08],
  "Meera":[1.02,1.06,.98,.94,1.00,.98,.96,1.00,.96,1.00,1.00],
  "Tara":[1.04,1.02,1.00,.96,1.02,.98,.98,1.00,.96,.98,1.04],
  "Arjun":[.96,1.02,1.00,1.08,1.02,1.06,1.08,1.04,1.06,1.04,.96],
  "Anaya":[1.04,1.04,.98,.98,1.00,.98,.98,1.00,.98,1.00,1.04],
  "Rohan":[1.02,.98,1.04,1.04,1.00,1.02,1.02,1.00,1.02,1.00,1.00],
  "Kiara":[1.04,1.02,1.00,.96,1.00,.98,.98,1.00,.96,.98,1.05],
  "Zayan":[.96,1.04,1.00,.98,1.00,1.02,1.00,1.02,1.02,1.02,.96],
  "Luma":[1.02,1.08,.98,.92,.98,.94,.94,.98,.94,.98,1.02],
  "Dadaji":[1.04,1.00,1.02,1.02,.98,1.02,.98,.98,.98,.98,.98],
  "Mother":[1.02,1.04,1.00,.98,1.00,.98,.98,1.00,.98,1.00,1.02],
  "Father":[.98,1.02,1.04,1.08,1.02,1.06,1.06,1.02,1.06,1.04,.98],
  "Chotu":[1.12,1.08,1.00,.94,.96,.96,.92,.94,.92,.92,1.08],
  "Nisha":[1.06,1.04,.98,.96,1.00,.98,.96,.98,.96,.98,1.04],
  "Dev":[1.00,1.00,1.02,1.00,1.00,1.00,1.00,1.00,1.00,1.00,1.00],
  "Dr Tara":[1.02,1.04,1.00,.98,1.00,.98,.98,1.00,.98,1.00,1.02],
  "Veer":[.98,1.00,1.04,1.08,1.02,1.06,1.06,1.04,1.06,1.04,.98],
  "King Rey":[1.04,1.04,1.02,1.08,1.02,1.06,1.04,1.02,1.04,1.02,1.02],
  "Queen Mira":[1.06,1.06,1.00,.96,1.00,.98,.96,1.00,.96,.98,1.06],
  "Robo":[1.04,1.00,1.06,1.10,1.04,1.08,1.08,1.04,1.06,1.04,1.00],
  "Kaito":[.98,1.04,1.02,.98,1.00,1.02,1.00,1.02,1.02,1.02,.98],
  "Aira":[1.04,1.08,.98,.92,.98,.94,.94,.98,.94,.98,1.04],
  "Fufu":[1.10,1.06,1.02,1.04,1.06,1.04,1.00,1.00,.98,.96,1.08],
  "Arin":[1.00,1.02,1.04,1.04,1.00,1.04,1.02,1.02,1.02,1.02,1.00]
 };

 const q=profiles[h.name];
 if(!q)return;

 const [hx,hy,hz,tx,ty,tz,ax,ay,lx,ly,eyeGap]=q;

 // Different head silhouettes and torso builds.
 h.head.scale.x*=hx;
 h.head.scale.y*=hy;
 h.head.scale.z*=hz;

 h.torso.scale.x*=tx;
 h.torso.scale.y*=ty;
 h.torso.scale.z*=tz;

 // Preserve the animated limb hierarchy.
 h.arms.forEach(a=>{
  a.scale.x*=ax;
  a.scale.y*=ay;
 });
 h.legs.forEach(l=>{
  l.scale.x*=lx;
  l.scale.y*=ly;
 });

 // Character-specific eye spacing and iris proportions.
 h.eyes.forEach(e=>{e.position.x*=eyeGap});
 h.pupils.forEach(e=>{e.position.x*=eyeGap});
 h.brows.forEach(e=>{e.position.x*=eyeGap});
 h.lids.forEach(e=>{e.position.x*=eyeGap});
 h.glints.forEach(pair=>pair.forEach(e=>{e.position.x*=eyeGap}));

 h.mouth.scale.x*=hx;
}

function applyAnimeEyeStyle(h){
 const profiles={
  "Aarav":["#24c9d8",1.08,1.08],
  "Mintu":["#65bd83",1.12,1.04],
  "Meera":["#62a8ed",1.04,1.12],
  "Tara":["#a77be8",1.10,1.10],
  "Arjun":["#d65b55",1.04,1.02],
  "Anaya":["#35a9c5",1.12,1.12],
  "Rohan":["#65b99b",1.02,1.04],
  "Kiara":["#e49acb",1.13,1.10],
  "Zayan":["#8c79d8",1.03,1.06],
  "Luma":["#b68bea",1.16,1.16],
  "Dadaji":["#8796a5",0.94,0.94],
  "Mother":["#bd83c5",1.08,1.08],
  "Father":["#648eae",0.98,1.00],
  "Chotu":["#e5a64c",1.18,1.12],
  "Nisha":["#e68eae",1.14,1.12],
  "Dev":["#4d9bc2",1.04,1.02],
  "Dr Tara":["#5d91c9",1.08,1.08],
  "Veer":["#b28b55",0.98,1.00],
  "King Rey":["#d4aa49",1.02,1.04],
  "Queen Mira":["#bd79d5",1.12,1.14],
  "Robo":["#39e8ff",1.08,1.08],
  "Kaito":["#c2d8f5",1.02,1.04],
  "Aira":["#e58bb5",1.14,1.12],
  "Fufu":["#d88928",1.12,1.06],
  "Arin":["#8ba95d",1.06,1.04]
 };

 const profile=profiles[h.name];
 if(!profile)return;

 const [color,width,height]=profile;
 h.eyes.forEach(eye=>{
  eye.material.color.set(color);
  eye.scale.x*=width;
  eye.scale.y*=height;
  eye.userData.baseScaleY=eye.scale.y;
 });
}

function resize(){if(!renderer||recording)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
function captureCharacterFaceBases(h){
 h.eyes.forEach(o=>{
  o.userData.faceBasePosition=o.position.clone();
  o.userData.baseScaleY=o.scale.y;
 });
 h.pupils.forEach(o=>o.userData.faceBasePosition=o.position.clone());
 h.glints.forEach(pair=>pair.forEach(o=>{
  o.userData.faceBasePosition=o.position.clone();
 }));
 h.brows.forEach(o=>{
  o.userData.faceBasePosition=o.position.clone();
  o.userData.faceBaseRotation=o.rotation.z;
 });
}

function init(){const mobilePerformanceMode=window.matchMedia("(max-width: 768px)").matches;scene=new THREE.Scene();scene.background=new THREE.Color("#94c9ee");scene.fog=new THREE.Fog("#94c9ee",450,1000);camera=new THREE.PerspectiveCamera(46,16/9,.1,1100);camera.position.set(460,390,540);renderer=new THREE.WebGLRenderer({antialias:!mobilePerformanceMode,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobilePerformanceMode?1:1.25));renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;stage.appendChild(renderer.domElement);const hemiLight=new THREE.HemisphereLight("#eaf7ff","#68794c",2.0);scene.add(hemiLight);scene.userData.hemiLight=hemiLight;const sun=new THREE.DirectionalLight("#fff0d5",2.6);scene.userData.sunLight=sun;sun.position.set(-22,32,16);sun.castShadow=false;sun.shadow.mapSize.set(mobilePerformanceMode?512:768,mobilePerformanceMode?512:768);sun.shadow.camera.left=-220;sun.shadow.camera.right=220;sun.shadow.camera.top=220;sun.shadow.camera.bottom=-220;scene.add(sun);applySunTime(Number($("sunTime").value));
scene.userData.worlds={village:buildWorld("village"),city:buildWorld("city"),beach:buildWorld("beach")};
createSkySystem();initNatureAnimationControls();applySunTime(Number($("sunTime").value));scene.userData.worlds.city.visible=false;scene.userData.worlds.beach.visible=false;heroes=[
makeHero(-3.0,"#ff9b62","#f3c5a4","#593b35","boy"),
makeHero(-1.0,"#82b9f2","#e9b99a","#49352b","boy"),
makeHero(1.0,"#f28eb5","#f5c9b5","#57364b","girl"),
makeHero(3.0,"#a78be8","#dca987","#3d2c3e","girl")
];


heroes[0].name="Aarav";
heroes[1].name="Mintu";
heroes[2].name="Meera";
heroes[3].name="Tara";
decorateStarterCharacter(heroes[0],"Aarav");
decorateStarterCharacter(heroes[1],"Mintu");
decorateStarterCharacter(heroes[2],"Meera");
decorateStarterCharacter(heroes[3],"Tara");
["Aarav","Mintu","Meera","Tara"].forEach((n,i)=>finishFirstTenCharacter(heroes[i],n));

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
["Fufu","#e9a23b","#f7d6ad","#a64b20","boy"],
["Arin","#718b4d","#e9b99a","#69452d","boy"]
];

extraCharacters.forEach((c,i)=>{
 const x=((i%5)-2)*2.4;
 const z= -5-Math.floor(i/5)*2.2;
 const h=makeHero(x,c[1],c[2],c[3],c[4]);
 h.name=c[0];
 if(["Arjun","Anaya","Rohan","Kiara","Zayan","Luma"].includes(c[0])) decorateStarterCharacter(h,c[0]);
 decorateCharacter(h,c[0]);
 finishFirstTenCharacter(h,c[0]);
 finishNextFiveCharacter(h,c[0]);
 finishNewFiveCharacter(h,c[0]);
 addDetailedFiveCharacter(h,c[0]);
 h.root.position.z=z;
 heroes.push(h);
});

heroes.forEach(applyCharacterDiversity);
heroes.forEach(applyCharacterBodyShape);
heroes.forEach(applyAnimeEyeStyle);
heroes.forEach(applyCharacterFaceIdentity);
heroes.forEach(applyCharacterHairIdentity);
heroes.forEach(applyCharacterOutfitIdentity);
heroes.forEach(applyCharacterHandIdentity);
heroes.forEach(applyCharacterFootwearIdentity);
heroes.forEach(captureCharacterFaceBases);
heroes.forEach(applyCharacterSkinIdentity);


// Taller anime proportions for every named character.
// Profile values: stature, head, torso, legs.
function applyTallAnimeProportions(h){
 const profiles = {"Aarav": [1.14, 0.91, 1.06, 1.08], "Mintu": [1.12, 0.9, 1.05, 1.08], "Meera": [1.12, 0.91, 1.06, 1.08], "Tara": [1.12, 0.91, 1.06, 1.08], "Arjun": [1.16, 0.9, 1.06, 1.1], "Anaya": [1.13, 0.91, 1.06, 1.08], "Rohan": [1.15, 0.91, 1.06, 1.09], "Kiara": [1.12, 0.91, 1.06, 1.08], "Zayan": [1.16, 0.9, 1.06, 1.1], "Luma": [1.1, 0.92, 1.05, 1.07], "Dadaji": [1.08, 0.94, 1.04, 1.05], "Mother": [1.13, 0.92, 1.06, 1.08], "Father": [1.16, 0.91, 1.07, 1.09], "Chotu": [1.0, 0.98, 1.02, 1.03], "Nisha": [1.1, 0.93, 1.05, 1.07], "Dev": [1.15, 0.91, 1.06, 1.09], "Dr Tara": [1.13, 0.92, 1.06, 1.08], "Veer": [1.17, 0.9, 1.07, 1.1], "King Rey": [1.17, 0.9, 1.07, 1.1], "Queen Mira": [1.14, 0.91, 1.06, 1.09], "Robo": [1.15, 0.92, 1.07, 1.09], "Kaito": [1.15, 0.91, 1.06, 1.09], "Aira": [1.12, 0.92, 1.05, 1.08], "Fufu": [1.08, 0.94, 1.04, 1.05], "Arin": [1.13, 0.92, 1.06, 1.08]};

 const q=profiles[h.name];
 if(!q)return;

 const [stature,head,torso,legs]=q;

 // Increase overall height while preserving individual height differences.
 h.root.scale.y*=stature;

 // Reduce the head silhouette relative to the body.
 h.head.scale.multiplyScalar(head);

 // Slightly lengthen the upper body.
 h.torso.scale.y*=torso;

 // Lengthen the animated leg rigs without replacing their joints.
 h.legs.forEach(l=>{l.scale.y*=legs});
}

heroes.forEach(applyTallAnimeProportions);

// Uniformly enlarge every character after all individual character presets.
heroes.forEach(h=>{
 h.root.scale.multiplyScalar(4);
});

heroes.forEach(h=>{
 h.root.traverse(o=>{
 });
 h.onMap=false;
 h.root.visible=false;
});
heroes[0].onMap=true;
heroes[0].root.visible=true;
selected=0;
renderMapCharacters();
updateCharacterStore();
setupJoystick();clock=new THREE.Clock();resize();new ResizeObserver(resize).observe(stage);gestures();$("loading").remove();$("status").textContent="● Studio ready";animate()}
function gestures(){let down=false,moved=false,lastX=0,lastY=0,pinchStart=0;const ray=new THREE.Raycaster(),p=new THREE.Vector2();renderer.domElement.addEventListener("pointerdown",e=>{down=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener("pointermove",e=>{if(!down)return;let dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;lastX=e.clientX;lastY=e.clientY;const target=follow&&selected>=0&&heroes[selected]?.onMap?heroes[selected].root.position:new THREE.Vector3(0,0,0);const offset=camera.position.clone().sub(target);offset.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.008);offset.y=THREE.MathUtils.clamp(offset.y+dy*.035,3,145);camera.position.copy(target).add(offset);if(follow&&selected>=0&&heroes[selected]?.onMap)followOffset.copy(offset).multiplyScalar(farFollow?1/1.8:1);camera.lookAt(target.x,follow?target.y+4:0,target.z)});renderer.domElement.addEventListener("pointerup",e=>{down=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();p.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(p,camera);const hits=ray.intersectObjects(heroes.filter(h=>h.onMap).map(h=>h.root),true);if(hits.length){let o=hits[0].object;while(o&&!heroes.some(h=>h.root===o))o=o.parent;let n=heroes.findIndex(h=>h.root===o);if(n>=0)selectHero(n)}});renderer.domElement.addEventListener("wheel",e=>zoom(e.deltaY>0?1.09:.92),{passive:true});
let lastDist=0;renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2){lastDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)}},{passive:true});renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(lastDist)zoom(d>lastDist?.97:1.03);lastDist=d}},{passive:true})}
function zoom(f){const target=follow&&selected>=0&&heroes[selected]?.onMap?heroes[selected].root.position:new THREE.Vector3(0,0,0);const offset=camera.position.clone().sub(target).multiplyScalar(f);offset.clampLength(7,1200);camera.position.copy(target).add(offset);if(follow&&selected>=0&&heroes[selected]?.onMap)followOffset.copy(offset).multiplyScalar(farFollow?1/1.8:1);camera.lookAt(target.x,follow?target.y+4:0,target.z)}
function msg(t){$("message").textContent=t}


function getCharacterRole(name){
 const roles={
  "Aarav":"adventure hero","Mintu":"inventor",
  "Meera":"forest fairy","Tara":"princess",
  "Arjun":"warrior","Anaya":"nature explorer",
  "Rohan":"musician","Kiara":"princess",
  "Zayan":"ninja","Luma":"fairy",
  "Dadaji":"grandfather","Mother":"mother",
  "Father":"father","Chotu":"little boy",
  "Nisha":"student","Dev":"hero",
  "Dr Tara":"doctor","Veer":"police",
  "King Rey":"king","Queen Mira":"queen",
  "Robo":"robot","Kaito":"ninja",
  "Aira":"fairy","Fufu":"fox","Arin":"explorer"
 };
 return roles[name]||"character";
}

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
  const name=h.name||"Hero "+(i+1);
  const role=getCharacterRole(name);
  const safeName=String(name).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  return `<div class="map-character-row">
   <button class="map-hero ${i===selected?"active":""}" data-map-hero="${i}">${safeName} <small style="font-size:9px;opacity:.65;font-weight:400">· ${role}</small></button>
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
  h.root.position.set((count%4-1.5)*CHARACTER_SPAWN_SPACING,0,-Math.floor(count/4)*CHARACTER_SPAWN_SPACING);
  h.userData ||= {};
  h.userData.spawnSnap=true;
  moveHeroWithCollision(h,0,0);
  h.userData.spawnSnap=false;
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
  const role=getCharacterRole(name);
  const safeName=String(name).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  b.innerHTML=(h.onMap?"✓ ":"＋ ")+safeName+
   ` <small style="font-size:9px;opacity:.65;font-weight:400">· ${role}</small> `+
   (h.onMap?"(On Map)":"(Add)");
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
 continuousMove=!importedActive&&(a==="walk"||a==="run");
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
 const manager=new THREE.LoadingManager();const extra=window.importExtras||{};manager.setURLModifier(u=>extra[decodeURIComponent(u.split('/').pop())]||u);const loader=new GLTFLoader(manager);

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
function emotion(e){if(selected<0||!heroes[selected]?.onMap){msg("Pehle Map se character select karo.");return;}const h=heroes[selected];h.emotion=e;h.mouth.material.color.set(e==="angry"?"#8d2525":e==="sad"?"#4776a8":"#6f302c");h.mouth.scale.y=e==="surprised"?.045:e==="happy"?.018:.012;h.eyes.forEach(o=>o.scale.y=(o.userData.baseScaleY||.132)*(e==="sad"?.7:1));msg(`Expression: ${e}`)}

// Universal solid collision, recovery and walkable object surfaces.
function moveHeroWithCollision(h,dx,dz){
 if(!h?.root || h.userData?.isGhost || h.isGhost) return false;
 h.userData ||= {};

 const worldRoot=scene?.userData?.worlds?.[world];
 if(!worldRoot) return false;

 // Free movement: objects, walls, furniture aur decorations
 // character ki movement ko block nahi karenge.
 const x=THREE.MathUtils.clamp(
  h.root.position.x+dx,-WORLD_LIMIT,WORLD_LIMIT
 );
 const z=THREE.MathUtils.clamp(
  h.root.position.z+dz,-WORLD_LIMIT,WORLD_LIMIT
 );

 h.root.position.x=x;
 h.root.position.z=z;

 // Existing ground height ko preserve karo.
 const y=Number.isFinite(h.userData.groundY)
  ? h.userData.groundY
  : h.root.position.y;

 h.userData.targetGroundY=y;
 if(!Number.isFinite(h.userData.groundY)){
  h.userData.groundY=y;
 }

 return true;
}

function move(d){
 if(selected<0||!heroes[selected]?.onMap){
  msg("Pehle Map se character select karo.");return;
 }
 continuousMove=false;
 const h=heroes[selected],step=8;
 h.action="walk";
 let dx=0,dz=0;
 if(d==="forward")dz=-step;
 if(d==="back")dz=step;
 if(d==="left")dx=-step;
 if(d==="right")dx=step;
 moveHeroWithCollision(h,dx,dz);
 h.root.rotation.y=({forward:0,back:Math.PI,left:Math.PI/2,right:-Math.PI/2})[d];
}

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

let natureUpdateAccumulator=0,skyUpdateAccumulator=0;

function updateHorrorWorld(dt,now){
 const root=scene.userData.worlds?.horror;
 if(!root?.visible)return;
 const fx=root.userData.horrorFX;
 if(!fx)return;

 const t=now*.001;
 const night=1-(fx.daylight??0);

 // Smooth automatic door movement.
 const doorAmount=fx.doorTarget??0;
 if(fx.doorLeft)fx.doorLeft.rotation.y=-1.28*doorAmount;
 if(fx.doorRight)fx.doorRight.rotation.y=1.28*doorAmount;

 // Bats burst out through the doorway after the player enters.
 const burstAge=t-(fx.batBurstStart||0);
 if(fx.batBurstStart&&burstAge>=0&&burstAge<5.5){
  const u=Math.min(1,burstAge/5.5);
  fx.bats.forEach((bat,i)=>{
   const spread=(i-4.5);
   bat.root.position.set(
    spread*1.1+Math.sin(t*5+i)*2.5,
    8+u*20+Math.sin(t*7+i)*2.5,
    -7+u*62
   );
   bat.root.rotation.y=Math.sin(t*3+i)*.9;
   const flap=Math.sin(t*10+i)*.85;
   bat.left.rotation.z=flap;
   bat.right.rotation.z=-flap;
  });
 }
 const ghost=fx.ghost;
 const gp=ghost.userData.phase;

 // Wandering flying ghost.
 ghost.position.x=Math.sin(t*.21+gp)*31+
                  Math.sin(t*.47+gp)*9;
 ghost.position.z=2+Math.cos(t*.17+gp)*34+
                  Math.sin(t*.31+gp)*9;
 ghost.position.y=ghost.userData.baseY+
                  Math.sin(t*.43+gp)*8+
                  Math.sin(t*.91+gp)*3;
 ghost.rotation.z=Math.sin(t*.7+gp)*.2;
 ghost.rotation.y=Math.sin(t*.35+gp)*.75;

 // Ten independently flying bats.
 fx.bats.forEach((bat,i)=>{
  const v=bat.root.userData;
  const phase=t*(.24+i*.012)+v.phase;
  bat.root.position.set(
   v.centerX+Math.sin(phase)*v.radius,
   v.baseY+Math.sin(phase*1.7)*5,
   v.centerZ+Math.cos(phase*.83)*19
  );
  bat.root.rotation.y=Math.sin(phase)*.8;
  const flap=Math.sin(t*8+v.phase)*.75;
  bat.left.rotation.z=flap;
  bat.right.rotation.z=-flap;
 });

 // Gentle tree movement.
 fx.treePivots.forEach((tree,i)=>{
  tree.rotation.z=tree.userData.baseRotation+
   Math.sin(t*.62+i*1.8)*.035;
  tree.rotation.x=Math.sin(t*.43+i)*.018;
 });

 // Moving fog.
 fx.fogs.forEach((fog,i)=>{
  fog.position.x=fog.userData.baseX+
   Math.sin(t*.19+fog.userData.phase)*5;
  fog.position.z=fog.userData.baseZ+
   Math.cos(t*.16+fog.userData.phase)*2.5;
  fog.material.opacity=.045+
   (Math.sin(t*.7+i)*.5+.5)*.045;
 });

 // Red horror lights remain visible, stronger at night.
 const pulse=.5+.5*Math.sin(t*1.8);
 fx.redLight1.intensity=.35+night*(1.5+pulse*.8);
 fx.redLight2.intensity=.3+night*(1.3+(1-pulse)*.7);
 fx.towerWin.material.emissiveIntensity=.25+night*(.8+pulse);

 // Moonlight follows Day/Night slider.
 fx.moonLight.intensity=night*
  (1.35+(.5+.5*Math.sin(t*.28))*.35);
 fx.moonHalo.material.opacity=night*
  (.12+(.5+.5*Math.sin(t*.22))*.09);

 // Slow moving clouds in front of the moon.
 fx.moonClouds.forEach((cloud,i)=>{
  cloud.position.x=-20+i*24+Math.sin(t*.10+i)*7;
  cloud.position.y=51+(i%2)*4+Math.sin(t*.16+i)*1.2;
 });

 // Street lamps become brighter at night and gently flicker.
 fx.streetLights.forEach((light,i)=>{
  const flicker=Math.sin(t*1.7+i*2.1)*.12+
                 Math.sin(t*.53+i*4)*.08;
  // Lamps stay gently lit in daytime and glow strongly at night.
  light.intensity=.65+night*(1.35+flicker);
  if(light.userData.bulb){
   light.userData.bulb.material.color.set(
    night>.35?"#ffe09a":"#fff0c9"
   );
  }
  if(light.userData.halo){
   light.userData.halo.material.opacity=.10+night*.13;
  }
 });
}

function animate(){requestAnimationFrame(animate);if(document.hidden){clock.getDelta();return}const dt=Math.min(clock.getDelta(),.05),now=performance.now();updateHorrorWorld(dt,now);const schoolFX=scene.userData.worlds?.school?.userData?.schoolFX;if(schoolFX){for(const b of schoolFX.birds){const u=b.userData,t=now*.00035+u.phase;b.position.x=u.baseX+Math.sin(t)*7;b.position.y=u.baseY+Math.sin(t*1.7)*1.5;b.position.z=u.baseZ+Math.cos(t*.8)*4;u.left.rotation.z=Math.sin(now*.009+u.phase)*.65;u.right.rotation.z=-Math.sin(now*.009+u.phase)*.65;}}
const marketFX=scene.userData.worlds?.market?.userData?.marketFX;
if(marketFX&&world==="market"){
 const shops=marketFX.people.length?scene.userData.worlds.market.userData.shopList:null;
 for(const person of marketFX.people){
  const u=person.userData.marketPerson;
  const t=now*.004+u.phase;

  if(u.seller){
   // Shopkeeper stays at their own counter and serves customers.
   u.leftArm.rotation.x=Math.sin(t*1.5)*.12;
   u.rightArm.rotation.x=-.35+Math.sin(t*1.8)*.3;
   u.leftLeg.rotation.x=0;
   u.rightLeg.rotation.x=0;
   continue;
  }

  if(!u.shopping)continue;
  const shop=marketFX.shops[u.shopIndex];
  if(!shop)continue;

  if(u.phaseState==="buy"){
   u.waitTimer-=dt;
   u.leftArm.rotation.x=-.65+Math.sin(t*2)*.15;
   u.rightArm.rotation.x=-.8+Math.sin(t*2+1)*.18;
   u.leftLeg.rotation.x=0;
   u.rightLeg.rotation.x=0;
   if(u.waitTimer<=0){
    u.shopIndex=(u.shopIndex+1)%marketFX.shops.length;
    u.phaseState="walk";
   }
  }else{
   const targetX=shop.x;
   const targetZ=shop.z+shop.front*10.5;
   const dx=targetX-person.position.x;
   const dz=targetZ-person.position.z;
   const distance=Math.sqrt(dx*dx+dz*dz);

   if(distance<1.25){
    u.phaseState="buy";
    u.waitTimer=2.8+(u.shopIndex%3)*.7;
    u.leftArm.rotation.x=-.6;
    u.rightArm.rotation.x=-.6;
    u.leftLeg.rotation.x=0;
    u.rightLeg.rotation.x=0;
   }else{
    const step=Math.min(distance,u.walkSpeed*dt);
    moveHeroWithCollision(
     {root:person,userData:person.userData||(person.userData={})},
     (dx/distance)*step,
     (dz/distance)*step
    );
    person.rotation.y=Math.atan2(dx,dz);
    const walk=Math.sin(t*3.2);
    u.leftLeg.rotation.x=walk*.48;
    u.rightLeg.rotation.x=-walk*.48;
    u.leftArm.rotation.x=-walk*.3;
    u.rightArm.rotation.x=walk*.3;
   }
  }
  if(u.bag)u.bag.rotation.z=Math.sin(t*2)*.1;
 }
}
skyUpdateAccumulator+=dt;if(skyUpdateAccumulator>=1/20){updateSkyClouds(skyUpdateAccumulator,now);skyUpdateAccumulator=0}if(importedMixer&&importedRoot?.visible)importedMixer.update(dt);
if((Math.abs(joystickX)>.08||Math.abs(joystickY)>.08)&&selected>=0&&heroes[selected]?.onMap){
 continuousMove=false;
 const h=heroes[selected];
 const speed=joystickRun?17:9.5;
 h.action=joystickRun?"run":"walk";
 moveHeroWithCollision(h,joystickX*speed*dt,joystickY*speed*dt);
 h.root.rotation.y=Math.atan2(-joystickX,-joystickY)+Math.PI;
}
if(continuousMove&&selected>=0&&heroes[selected]?.onMap){
 const h=heroes[selected];
 const speed=h.action==="run"?18:10;
 moveHeroWithCollision(h,Math.sin(h.root.rotation.y)*speed*dt,Math.cos(h.root.rotation.y)*speed*dt);
}
heroes.forEach((h,i)=>{if(!h.onMap||!h.root.visible)return;h.t+=dt;const t=h.t;if(false&&auto&&i===selected&&h.onMap){h.action="walk";h.root.position.x=Math.sin(t*.45+i*Math.PI)*8+(i?3:-3);h.root.position.z=Math.cos(t*.45+i*Math.PI)*7}
h.legs.forEach(l=>l.rotation.set(0,0,0));
h.knees.forEach(l=>l.rotation.set(0,0,0));
h.ankles.forEach(l=>l.rotation.set(0,0,0));
h.arms.forEach(a=>a.rotation.set(0,0,0));
h.arms.forEach(a=>a.position.z=0);
h.elbows.forEach(a=>a.rotation.set(0,0,0));
h.wrists.forEach(a=>a.rotation.set(0,0,0));
h.body.rotation.set(0,0,0);h.body.position.set(0,1.1,0);
h.userData ||= {};
const groundTarget=Number.isFinite(h.userData.targetGroundY)?h.userData.targetGroundY:(h.userData.groundY||0);
h.userData.groundY=THREE.MathUtils.damp(h.userData.groundY??groundTarget,groundTarget,12,dt);
let heroVerticalOffset=0;
h.root.rotation.z=0;h.mouth.scale.y=h.emotion==="surprised"?.045:h.emotion==="happy"?.018:.012;
h.actionProps.apple.visible=h.action==="eat";
h.actionProps.cup.visible=h.action==="drink";
h.actionProps.book.visible=h.action==="hold";

// Natural independent blinking for every character.
const blinkInterval=0;
const blinkPhase=0;
const blink=0;
h.lids.forEach(l=>l.scale.y=.192*blink);

// Subtle eye tracking and pupil movement.
const gazeX=0;
const gazeY=0;
h.eyes.forEach((o,j)=>{
 const base=o.userData.faceBasePosition;
 if(base)o.position.set(base.x+gazeX,base.y+gazeY,base.z);
 const pupil=h.pupils[j],pupilBase=pupil.userData.faceBasePosition;
 if(pupilBase)pupil.position.set(pupilBase.x+gazeX,pupilBase.y+gazeY,pupilBase.z);
 h.glints[j].forEach(g=>{
  const gb=g.userData.faceBasePosition;
  if(gb)g.position.set(gb.x+gazeX,gb.y+gazeY,gb.z);
 });
 o.scale.y=(o.userData.baseScaleY||o.scale.y)*(h.emotion==="sad"?.7:1);
});
h.brows.forEach((b,j)=>{
 const base=b.userData.faceBaseRotation;
 const emotionTilt=h.emotion==="angry"?(j===0?-.20:.20):
  h.emotion==="sad"?(j===0?.13:-.13):0;
 b.rotation.z=(base??(j===0?-.12:.12))+emotionTilt+Math.sin(t*1.5+i)*.012;
});

const walking=h.action==="walk"||h.action==="run",speed=h.action==="run"?8.5:5.2;
if(walking){
 const stride=t*speed;
 h.legs.forEach((l,j)=>{
  const phase=stride+j*Math.PI;
  const swing=Math.sin(phase);
  l.rotation.x=swing*(h.action==="run"?.78:.55);
  h.knees[j].rotation.x=Math.max(0,-swing)*(h.action==="run"?1.05:.72);
  h.ankles[j].rotation.x=
   -h.knees[j].rotation.x*.32
   -swing*(h.action==="run"?.32:.24);
 });
 h.arms.forEach((a,j)=>{
  const swing=Math.sin(stride+j*Math.PI);
  a.rotation.x=-swing*(h.action==="run"?.72:.48);
  h.elbows[j].rotation.x=Math.max(0,swing)*.35;
  h.wrists[j].rotation.z=Math.sin(stride+j*Math.PI)*.08;
 });
 h.body.rotation.x=h.action==="run"?.10:.035;
 heroVerticalOffset=Math.abs(Math.sin(stride))*(h.action==="run"?.13:.07);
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
 heroVerticalOffset=Math.abs(Math.sin(t*8))*.14;
}
else if(h.action==="jump")heroVerticalOffset=Math.abs(Math.sin(t*5))*1.3;
else if(h.action==="wave")h.arms[1].rotation.z=1.1+Math.sin(t*5)*.7;
else if(h.action==="talk"||h.action==="laugh"){h.body.rotation.y=Math.sin(t*5)*.06;h.arms[0].rotation.z=-.18;h.arms[1].rotation.z=.18}
else if(h.action==="clap"){
 const clapPulse=Math.sin(t*10)*.09;
 h.arms[0].rotation.z=2.15+clapPulse;
 h.arms[1].rotation.z=-2.15-clapPulse;
 h.arms[0].rotation.x=-.42;
 h.arms[1].rotation.x=-.42;
 h.elbows[0].rotation.z=.65+Math.sin(t*10)*.08;
 h.elbows[1].rotation.z=-.65-Math.sin(t*10)*.08;
 h.elbows[0].rotation.x=-.42;
 h.elbows[1].rotation.x=-.42;
 h.wrists[0].rotation.x=-.18;
 h.wrists[1].rotation.x=-.18;
}
else if(h.action==="cheer"){h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*2.25);heroVerticalOffset=Math.abs(Math.sin(t*7))*.15}
else if(h.action==="bow")h.body.rotation.x=-Math.min(t*2,1)*.6;
else if(h.action==="think"){h.arms[1].rotation.z=1.2;h.arms[1].rotation.x=-.7}
else if(h.action==="sneak"){h.body.position.y=-.2;h.body.rotation.x=.2;h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*5+j*Math.PI)*.25)}
else if(h.action==="sleep"){h.body.rotation.z=-.28;h.body.position.y=-.2}
else if(h.action==="eat"){
 // Bring the right hand in front of the face.
 const chew=Math.sin(t*3.2);
 const bite=Math.max(0,chew);

 h.arms[1].rotation.z=-.55+chew*.035;
 h.arms[1].rotation.x=-.45;

 h.elbows[1].rotation.z=-.60+chew*.05;
 h.elbows[1].rotation.x=-.35;

 h.wrists[1].rotation.x=-.08+chew*.035;

 // Gentle forward nod while eating.
 h.body.position.y=1.075+Math.sin(t*3.2)*.008;
 h.body.rotation.x=.06;

 // Visible chewing.
 h.mouth.scale.y=.012+bite*.025;
}
else if(h.action==="drink"){
 // Keep the cup visible in front of the face.
 const sip=Math.sin(t*2.2);

 h.arms[1].rotation.z=-.55+sip*.025;
 h.arms[1].rotation.x=-.45;

 h.elbows[1].rotation.z=-.60+sip*.035;
 h.elbows[1].rotation.x=-.35;

 h.wrists[1].rotation.x=.12+sip*.025;

 h.body.position.y=1.075+Math.sin(t*2.2)*.006;
 h.body.rotation.x=.06;
 h.mouth.scale.y=.012+Math.max(0,sip)*.018;
}
else if(h.action==="hold"){
 h.arms[1].rotation.z=-.62;
 h.arms[1].rotation.x=-.30;
 h.elbows[1].rotation.z=-.35;
 h.elbows[1].rotation.x=-.30;
 h.wrists[1].rotation.x=.08;
}
else if(h.action==="spin"){h.root.rotation.y=t*5;h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*.9)}
if(false&&h.action==="idle"){
 // Soft breathing with a relaxed upper-body sway.
 const idlePhase=t*1.35+i*1.17;
 h.body.position.y=1.1+Math.sin(t*1.8+i)*.012;
 h.body.rotation.z=Math.sin(idlePhase)*.012;
 h.body.rotation.y=Math.sin(idlePhase*.72)*.012;

 // Gentle, independent arm movement while standing.
 h.arms.forEach((a,j)=>{
  const phase=idlePhase+j*Math.PI;
  a.rotation.x=Math.sin(phase)*.018;
  a.rotation.z=(j===0?-1:1)*(.012+Math.sin(phase*.8)*.012);
 });
}
h.root.position.y=h.userData.groundY+heroVerticalOffset;
if(h.talkUntil>now)h.mouth.scale.y=window.mouthLevel??.035});if(scene.userData.worlds?.village?.visible){natureUpdateAccumulator+=dt;if(natureUpdateAccumulator>=1/20){updateVillageNature(natureUpdateAccumulator,now);natureUpdateAccumulator=0}}else{natureUpdateAccumulator=0}if(follow&&selected>=0&&heroes[selected]?.onMap){const p=heroes[selected].root.position,k=1-Math.exp(-3*dt);const desired=p.clone().add(followOffset.clone().multiplyScalar(farFollow?1.8:1));camera.position.lerp(desired,k);camera.lookAt(p.x,p.y+4,p.z)}renderer.render(scene,camera)}

function createSkySystem(){
 const skyGroup=new THREE.Group();
 skyGroup.name="animated-sky-system";
 scene.add(skyGroup);

 const sunMaterial=new THREE.MeshBasicMaterial({
  color:"#fff1a6",
  toneMapped:false
 });
 const sunVisual=new THREE.Mesh(
  new THREE.SphereGeometry(7,32,24),
  sunMaterial
 );
 sunVisual.name="visible-cartoon-sun";
 sunVisual.renderOrder=2;
 skyGroup.add(sunVisual);

 const clouds=[];
 // Performance mode: keep the sun, skip optional cloud meshes.
 scene.userData.skySystem={
  group:skyGroup,
  sunVisual,
  clouds
 };
 return;

 const cloudColors=["#ffffff","#f4f7fa","#e8eef5"];

 for(let i=0;i<13;i++){
  const cloud=new THREE.Group();
  const material=new THREE.MeshStandardMaterial({
   color:cloudColors[i%cloudColors.length],
   roughness:1,
   metalness:0
  });

  const puffCount=5+Math.floor(Math.random()*3);
  for(let j=0;j<puffCount;j++){
   const puff=new THREE.Mesh(
    new THREE.SphereGeometry(1,14,10),
    material
   );
   const angle=(j/puffCount)*Math.PI*2;
   puff.position.set(
    Math.cos(angle)*2.8,
    Math.sin(angle)*.65,
    Math.sin(angle)*1.8
   );
   const scale=.8+Math.random()*.8;
   puff.scale.set(scale,scale*.65,scale*.8);
   puff.castShadow=false;
   puff.receiveShadow=false;
   cloud.add(puff);
  }

  const size=.8+Math.random()*.9;
  cloud.scale.set(size,size,size);
  cloud.position.set(
   -170+Math.random()*340,
   58+Math.random()*35,
   -145+Math.random()*290
  );
  cloud.userData.speed=2+Math.random()*5;
  cloud.userData.material=material;
  cloud.userData.phase=Math.random()*Math.PI*2;
  skyGroup.add(cloud);
  clouds.push(cloud);
 }

 scene.userData.skySystem={
  group:skyGroup,
  sunVisual,
  clouds
 };
 clouds.forEach(cloud=>cloud.visible=false);
}

function updateSkyClouds(dt,now){
 if(!natureAnimationState.clouds)return;
 const sky=scene.userData.skySystem;
 if(!sky)return;

 sky.clouds.forEach((cloud,i)=>{
  cloud.position.x+=cloud.userData.speed*dt;
  cloud.position.z+=Math.sin(now*.00012+cloud.userData.phase)*.35*dt;
  cloud.position.y+=Math.sin(now*.0003+cloud.userData.phase)*.12*dt;

  if(cloud.position.x>185){
   cloud.position.x=-185;
   cloud.position.z=-145+Math.random()*290;
  }
 });
}


function applySunTime(value){
 const level=THREE.MathUtils.clamp(value,0,100)/100;
 const sun=scene.userData.sunLight;
 const hemi=scene.userData.hemiLight;
 if(!sun||!hemi)return;

 // One complete sun journey:
 // Night -> sunrise on east -> daytime -> sunset on west -> night.
 const angle=-Math.PI/2+level*Math.PI*2;
 const elevation=Math.sin(angle);
 const eastWest=Math.cos(angle);

 const sunX=eastWest*125;
 const sunY=12+elevation*78;
 const sunZ=-37;

 sun.position.set(sunX,sunY,sunZ);
 sun.target.position.set(0,0,0);
 if(!sun.target.parent)scene.add(sun.target);
 sun.target.updateMatrixWorld();

 const daylight=THREE.MathUtils.smoothstep(elevation,-.12,.28);
 const horizon=1-THREE.MathUtils.smoothstep(Math.abs(elevation),.05,.65);

 const night=new THREE.Color("#101b35");
 const dawn=new THREE.Color("#e99b70");
 const day=new THREE.Color("#94c9ee");
 const skyColor=night.clone().lerp(dawn,THREE.MathUtils.clamp((elevation+.15)*1.7,0,1));
 skyColor.lerp(day,daylight*.85);

 scene.background.copy(skyColor);

 if(scene.fog){
  const fogColor=new THREE.Color("#263047").lerp(
   new THREE.Color("#d99b7b"),daylight
  ).lerp(day,daylight*.65);
  scene.fog.color.copy(fogColor);
 }

 sun.intensity=.04+2.65*daylight;
 sun.color.set(
  horizon>.35 ? "#ffbd83" : "#fff0d5"
 );
 sun.castShadow=false;

 hemi.intensity=.22+1.8*daylight;
 hemi.color.set(daylight<.2?"#8290b8":"#eaf7ff");
 hemi.groundColor.set(daylight<.2?"#30364b":"#68794c");

 const sky=scene.userData.skySystem;
 if(sky){
  sky.sunVisual.position.set(sunX,sunY,sunZ);
  sky.sunVisual.visible=elevation>-.12;
  sky.sunVisual.material.color.set(
   horizon>.35?"#ffb56f":"#fff1a6"
  );

  sky.clouds.forEach(cloud=>{
   const cloudColor=new THREE.Color("#ffffff");
   cloudColor.lerp(new THREE.Color("#e7a58a"),horizon*.65);
   cloudColor.lerp(new THREE.Color("#59647e"),1-daylight);
   cloud.userData.material.color.copy(cloudColor);
  });
 }

 // Existing village lamps follow the same day/night value.
 const village=scene.userData.worlds?.village;
 const nightFactor=1-daylight;
 (village?.userData?.villageLamps||[]).forEach(({light,glow})=>{
  light.intensity=nightFactor*1.25;
  if(glow.material?.emissive){
   glow.material.emissiveIntensity=nightFactor*1.35;
  }
 });

 if(world==="horror"){
  const horrorNight=1-daylight;

  // Bright cloudy daytime, dark blue horror night.
  scene.background.set("#080b16");
  scene.background.lerp(new THREE.Color("#8295a8"),daylight);

  if(scene.fog){
   scene.fog.color.set("#17131e");
   scene.fog.color.lerp(new THREE.Color("#788797"),daylight);
  }

  // Day/Night slider controls actual Horror world brightness.
  sun.intensity=.12+2.65*daylight;
  hemi.intensity=.48+1.8*daylight;
  sun.color.set(daylight>.45?"#fff0dc":"#aabce0");
  hemi.color.set(daylight>.45?"#eaf5ff":"#9aafd8");

  const fx=scene.userData.worlds?.horror?.userData?.horrorFX;
  if(fx){
   fx.daylight=daylight;
   if(fx.moon)fx.moon.visible=horrorNight>.2;
   if(fx.moonHalo)fx.moonHalo.visible=horrorNight>.2;
   if(fx.moonLight)fx.moonLight.intensity=horrorNight*1.7;
  }

  if(sky)sky.sunVisual.visible=elevation>-.12;
 }

 const label=$("sunTimeLabel");
 if(label){
  label.textContent=
   level<.12||level>.88?"Night":
   level<.34?"Sunrise":
   level<.66?"Day":
   "Sunset";
 }
}


function applyNatureAnimationState(){
 const root=scene?.userData?.worlds?.village;
 if(root){
  const d=root.userData;
  [
   [d.natureActors,natureAnimationState.pets],
   [d.natureDeer,natureAnimationState.deer],
   [d.natureTigers,natureAnimationState.tigers],
   [d.natureButterflies,natureAnimationState.butterflies],
   [d.natureBirds,natureAnimationState.birds]
  ].forEach(([items,on])=>{
   (items||[]).forEach(item=>{
    if(item.root)item.root.visible=on;
   });
  });
 }
 const sky=scene?.userData?.skySystem;
 if(sky)sky.clouds.forEach(c=>{
  c.visible=natureAnimationState.clouds;
 });

 document.querySelectorAll("[data-nature-toggle]").forEach(b=>{
  const on=!!natureAnimationState[b.dataset.natureToggle];
  b.textContent=(on?"⏸ ":"▶ ")+b.dataset.label+(on?" ON":" OFF");
  b.classList.toggle("active",on);
 });

 const master=document.getElementById("natureMaster");
 if(master){
  const all=Object.values(natureAnimationState).every(Boolean);
  master.textContent=all?"⏸ Stop All Animations":"▶ Start All Animations";
  master.classList.toggle("active",all);
 }
}

function initNatureAnimationControls(){
 document.querySelectorAll("[data-nature-toggle]").forEach(b=>{
  b.addEventListener("click",()=>{
   const key=b.dataset.natureToggle;
   natureAnimationState[key]=!natureAnimationState[key];
   applyNatureAnimationState();
  });
 });

 const master=document.getElementById("natureMaster");
 if(master)master.addEventListener("click",()=>{
  const all=Object.values(natureAnimationState).every(Boolean);
  Object.keys(natureAnimationState).forEach(k=>{
   natureAnimationState[k]=!all;
  });
  applyNatureAnimationState();
 });

 applyNatureAnimationState();
}


let horrorAudio=null;
function toggleHorrorSound(){
 const button=document.getElementById("horrorSoundToggle");
 if(!button)return;
 if(horrorAudio){
  try{horrorAudio.context.close()}catch(e){}
  horrorAudio=null;
  button.textContent="🔇 Horror Sound: OFF";
  button.classList.remove("active");
  return;
 }
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx){
  button.textContent="Sound not supported";
  return;
 }
 try{
  const context=new AudioCtx();
  const master=context.createGain();
  master.gain.value=.0001;
  master.connect(context.destination);

  const low=context.createOscillator();
  low.type="sine";
  low.frequency.value=48;
  const lowGain=context.createGain();
  lowGain.gain.value=.16;
  low.connect(lowGain).connect(master);

  const high=context.createOscillator();
  high.type="sine";
  high.frequency.value=71;
  const highGain=context.createGain();
  highGain.gain.value=.045;
  high.connect(highGain).connect(master);

  const lfo=context.createOscillator();
  lfo.frequency.value=.11;
  const lfoGain=context.createGain();
  lfoGain.gain.value=.045;
  lfo.connect(lfoGain).connect(lowGain.gain);

  low.start();high.start();lfo.start();
  master.gain.setTargetAtTime(.22,context.currentTime,1.8);
  horrorAudio={context,master,low,high,lfo};
  button.textContent="🔊 Horror Sound: ON";
  button.classList.add("active");
 }catch(err){
  button.textContent="Sound unavailable";
 }
}


function enterHorrorInterior(){
 const fx=scene.userData.worlds?.horror?.userData?.horrorFX;
 if(world!=="horror"||!fx?.interior){
  msg("Pehle Horror world open karo.");
  return;
 }
 follow=false;
 farFollow=false;
 fx.doorTarget=1;
 fx.batBurstStart=performance.now()*.001;
 fx.bats.forEach((bat,i)=>{
  bat.root.position.set((i-4.5)*1.1,8+i*.25,-7);
 });
 fx.mansion.visible=false;
 fx.interior.visible=true;
 scene.userData.horrorInteriorMode=true;
 scene.userData.horrorInteriorPrevFov=camera.fov;
 camera.fov=58;
 camera.updateProjectionMatrix();
 // Wide, elevated view: the high ceiling, gallery and staircase stay in frame.
 camera.position.set(0,225,510);
 camera.lookAt(0,78,0);
 $("enterHorrorInterior").hidden=true;
 $("exitHorrorInterior").hidden=false;
 $("worldLabel").textContent="🏚️ Haunted Mansion · Interior";
 msg("Mansion ke andar aa gaye. Camera drag aur zoom se rooms explore karo.");
}
function exitHorrorInterior(){
 const fx=scene.userData.worlds?.horror?.userData?.horrorFX;
 if(fx){
  fx.interior.visible=false;
  fx.mansion.visible=true;
  fx.doorTarget=0;
  fx.batBurstStart=0;
 }
 if(scene.userData.horrorInteriorPrevFov){
  camera.fov=scene.userData.horrorInteriorPrevFov;
  camera.updateProjectionMatrix();
  scene.userData.horrorInteriorPrevFov=null;
 }
 scene.userData.horrorInteriorMode=false;
 $("enterHorrorInterior").hidden=false;
 $("exitHorrorInterior").hidden=true;
 camera.position.set(0,112,535);
 camera.lookAt(0,18,-15);
 $("worldLabel").textContent="👻 Haunted Bungalow";
 msg("Mansion ke bahar aa gaye.");
}


function enterSchoolInterior(){
 const fx=scene.userData.worlds?.school?.userData?.schoolFX;
 if(world!=="school"||!fx){msg("Pehle School map open karo.");return}
 follow=false;farFollow=false;
 fx.doorTarget=1;
 fx.campus.visible=false;
 fx.interior.visible=true;
 scene.userData.schoolInteriorMode=true;
 camera.position.set(0,145,300);
 camera.lookAt(0,48,0);
 $("enterSchoolInterior").hidden=true;
 $("exitSchoolInterior").hidden=false;
 $("worldLabel").textContent="🏫 School · Interior";
 msg("School ke andar aa gaye. Camera drag aur zoom se rooms explore karo.");
}
function exitSchoolInterior(){
 const fx=scene.userData.worlds?.school?.userData?.schoolFX;
 if(fx){
  fx.interior.visible=false;
  fx.campus.visible=true;
  fx.doorTarget=0;
 }
 scene.userData.schoolInteriorMode=false;
 $("enterSchoolInterior").hidden=false;
 $("exitSchoolInterior").hidden=true;
 camera.position.set(0,100,190);
 camera.lookAt(0,0,0);
 $("worldLabel").textContent="🏫 School Campus";
 msg("School campus ke bahar aa gaye.");
}

function setWorld(w){
 const soundButton=document.getElementById("horrorSoundToggle");
 if(soundButton&&!soundButton.dataset.bound){soundButton.dataset.bound="1";soundButton.addEventListener("click",toggleHorrorSound)}
 if(!scene.userData.worlds[w]){
  if(w==="horror"||w==="school"||w==="market"){
   msg(w==="market"?"Preparing Shopping Market...":w==="school"?"Preparing School Campus...":"Preparing Haunted World...");
   scene.userData.worlds[w]=buildWorld(w);
  }else return;
 }
 if(scene.userData.schoolInteriorMode)exitSchoolInterior();if(scene.userData.horrorInteriorMode)exitHorrorInterior();
 world=w;
 Object.entries(scene.userData.worlds).forEach(([k,g])=>g.visible=k===w);
 applySunTime(Number($("sunTime").value));
 $("enterHorrorInterior").hidden=w!=="horror";
 $("exitHorrorInterior").hidden=true;
 $("enterSchoolInterior").hidden=w!=="school";
 $("exitSchoolInterior").hidden=true;
 $("worldLabel").textContent=({
  village:"🌳 Story Village",
  city:"🏙️ Cartoon City",
  beach:"🏖️ Sunny Beach",
  horror:"👻 Haunted Bungalow",
  school:"🏫 School Campus",
  market:"🛍️ Indian Shopping Market"
 })[w];
 document.querySelectorAll("[data-world]").forEach(b=>
  b.classList.toggle("active",b.dataset.world===w)
 );
 const views={
  village:[460,390,540,0,0,0],
  city:[108,78,150,0,0,0],
  beach:[108,78,150,0,0,0],
  horror:[0,112,535,0,18,-15],
  school:[0,100,190,0,0,0],
  market:[0,105,165,0,0,0]
 };
 const v=views[w]||views.village;
 camera.position.set(v[0],v[1],v[2]);
 camera.lookAt(v[3],v[4],v[5]);
}
function applyLook(){const h=heroes[selected],shirt=$("shirt").value,skin=$("skin").value,hair=$("hair").value;h.body.traverse(o=>{if(o.isMesh&&o.userData.part==="shirt")o.material.color.set(shirt);if(o.isMesh&&o.userData.part==="skin")o.material.color.set(skin);if(o.isMesh&&o.userData.part==="hair")o.material.color.set(hair)});h.head.material.color.set(skin);h.base={shirt,skin,hair};msg("Character appearance updated.")}
function startRecording(){
 if(!renderer.domElement.captureStream||!window.MediaRecorder){
  msg("Recording supported nahi hai. Latest Chrome try karo.");
  return;
 }
 if(recording)return;

 try{
  const isMobile=window.matchMedia("(max-width: 768px)").matches;
  const selectedWidth=Number($("recordQuality").value)||1280;

  // Mobile par stable recording resolution; desktop par selected quality.
  const width=isMobile&&!window.Android?Math.min(selectedWidth,854):selectedWidth;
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
  if(window.audioDest)stream.addTrack(window.audioDest.stream.getAudioTracks()[0].clone());

  // Android par VP8 ko pehle try karo; VP9 ko fallback rakho.
  const mime=[
   ...(window.Android?["video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/mp4","video/webm;codecs=vp8,opus"]:[]),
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
}
$("sunTime").addEventListener("input",e=>applySunTime(Number(e.target.value)));document.querySelectorAll("[data-world]").forEach(b=>b.addEventListener("click",()=>setWorld(b.dataset.world)));document.querySelectorAll("#characterStore .hero").forEach(b=>b.addEventListener("click",()=>addHeroToMap(+b.dataset.hero)));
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
$("enterHorrorInterior").addEventListener("click",enterHorrorInterior);
$("exitHorrorInterior").addEventListener("click",exitHorrorInterior);
$("enterSchoolInterior").addEventListener("click",enterSchoolInterior);
$("exitSchoolInterior").addEventListener("click",exitSchoolInterior);
$("resetCamera").addEventListener("click",()=>{follow=false;farFollow=false;$("follow").textContent="👁 Follow: Off";$("farFollow").textContent="🎥 Far Follow: Off";if(scene.userData.schoolInteriorMode){camera.position.set(0,145,300);camera.lookAt(0,48,0)}else if(scene.userData.horrorInteriorMode){camera.position.set(0,225,510);camera.lookAt(0,78,0)}else{camera.position.set(world==="village"?460:world==="horror"?0:108,world==="village"?390:world==="horror"?112:78,world==="village"?540:world==="horror"?535:150);camera.lookAt(0,world==="horror"?18:0,world==="horror"?-15:0)}});
function setDefaultFollowOffset(){
 followOffset.set(0,22,42);
 if(selected>=0&&heroes[selected]?.onMap){
  const p=heroes[selected].root.position;
  camera.position.copy(p).add(followOffset);
  camera.lookAt(p.x,p.y+4,p.z);
 }
}
$("follow").addEventListener("click",()=>{if(follow&&!farFollow){follow=false}else{if(!follow)setDefaultFollowOffset();follow=true;farFollow=false}$("follow").textContent=follow&&!farFollow?"👁 Follow: On":"👁 Follow: Off";$("farFollow").textContent=follow&&farFollow?"🎥 Far Follow: On":"🎥 Far Follow: Off"});
$("farFollow").addEventListener("click",()=>{if(follow&&farFollow){follow=false;farFollow=false}else{if(!follow)setDefaultFollowOffset();follow=true;farFollow=true}$("follow").textContent=follow&&!farFollow?"👁 Follow: On":"👁 Follow: Off";$("farFollow").textContent=follow&&farFollow?"🎥 Far Follow: On":"🎥 Far Follow: Off"});
$("movie").addEventListener("click",()=>{movie=!movie;camera.fov=movie?34:46;camera.updateProjectionMatrix();camera.position.set(movie?84:108,movie?66:78,movie?180:150);camera.lookAt(0,0,0);$("cameraLabel").textContent=movie?"🎬 Cinematic Camera":"🎥 Camera 1"});
$("zoomIn").addEventListener("click",()=>zoom(.86));$("zoomOut").addEventListener("click",()=>zoom(1.16));$("record").addEventListener("click",startRecording);$("stopRecord").addEventListener("click",stopRecording);

// ---------- LOCAL TEXT-TO-VIDEO STORY ENGINE ----------
let textVideoScenes = [];
let textVideoIndex = 0;
let textVideoTimer = null;
let textVideoPlaying = false;

function buildTextVideoStory(prompt, count) {
 const q = prompt.toLowerCase();

 const has = (...words) => words.some(w => q.includes(w));

 const themes = [
  {
   keys:["funny","comedy","comedy","mazak","majak","hasi","hasna","joke","jokes","मजाक","हंसी","हंसना"],
   scenes:[
    ["A Funny Meeting","wave","Aaj kuch funny hone wala hai!"],
    ["A Silly Surprise","surprised","Arre! Yeh kya ho gaya?"],
    ["The Funny Dance","dance","Dekho mera funny dance!"],
    ["Everyone Laughs","laugh","Hahaha! Bahut maza aaya!"]
   ]
  },
  {
   keys:["love","romance","romantic","pyar","pyaar","prem","ishq","crush","प्रेम","प्यार","इश्क"],
   scenes:[
    ["A Sweet Meeting","wave","Tumse milkar bahut achha laga."],
    ["A Special Moment","talk","Tum meri zindagi ke khaas dost ho."],
    ["A Heartfelt Promise","bow","Main hamesha tumhara saath dunga."],
    ["A Beautiful Ending","happy","Yeh pal hamesha yaad rahega."]
   ]
  },
  {
   keys:["friend","friends","friendship","dosti","dost","yaari","दोस्ती","दोस्त"],
   scenes:[
    ["Meeting a Friend","wave","Arre dost! Tum aa gaye!"],
    ["Helping Each Other","cheer","Dost hamesha ek dusre ki help karte hain."],
    ["A Fun Adventure","run","Chalo saath mein adventure karte hain!"],
    ["Forever Friends","clap","Hamari dosti hamesha rahegi."]
   ]
  },
  {
   keys:["family","parivar","pariwar","maa","ma","mother","mom","father","papa","dad","bhai","behen","sister","brother","दादी","नानी","परिवार","माँ","पापा","भाई","बहन"],
   scenes:[
    ["Family Gathering","wave","Sabhi family members ka swagat hai!"],
    ["Family Helping","talk","Hum ek dusre ka saath denge."],
    ["Happy Family Time","clap","Family ke saath har pal special hai."],
    ["Together Forever","cheer","Hamari family sabse pyari hai."]
   ]
  },
  {
   keys:["horror","bhoot","ghost","haunted"," डर","dar","scary"," डरावना","भूत","चudail","witch"],
   scenes:[
    ["A Mysterious Place","walk","Yeh jagah itni sunsaan kyun hai?"],
    ["A Strange Sound","surprised","Kaun hai wahan?"],
    ["The Hidden Mystery","think","Humein sach ka pata lagana hoga."],
    ["Brave Escape","run","Chalo yahan se nikalte hain!"]
   ]
  },
  {
   keys:["action","fight","battle","war","yudh","ladayi","ladai","मार","युद्ध","लड़ाई"],
   scenes:[
    ["The Challenge","think","Humein is challenge ka saamna karna hoga."],
    ["The Big Battle","cheer","Main haar nahi maanunga!"],
    ["The Brave Move","jump","Yeh hamara mauka hai!"],
    ["Victory","victory","Hum jeet gaye!"]
   ]
  },
  {
   keys:["superhero","super hero","hero","superman","spiderman","batman","superpower","super power","shakti","शक्तिशाली","सुपरहीरो"],
   scenes:[
    ["A Hero Appears","cheer","Ek naya hero aa gaya!"],
    ["Discovering Powers","surprised","Mere paas special powers hain!"],
    ["Saving the Day","run","Main sabki madad karunga!"],
    ["Hero Celebration","victory","Aaj sab safe hain!"]
   ]
  },
  {
   keys:["magic","magical","jadugar","jadu","wizard","witch","fairy","pari","जादू","जादूगर","परी"],
   scenes:[
    ["A Magical Discovery","think","Yeh jagah jaadui lag rahi hai."],
    ["The Magic Spell","wave","Abracadabra!"],
    ["A Wonderful Surprise","surprised","Wow! Yeh toh magic hai!"],
    ["Magic Celebration","dance","Kitni magical duniya hai!"]
   ]
  },
  {
   keys:["princess","prince","king","queen","raja","rani","mahal","castle","राजा","रानी","राजकुमारी","राजकुमार"],
   scenes:[
    ["The Royal Palace","wave","Swagat hai hamare mahal mein!"],
    ["A Royal Mission","bow","Humein ek zaroori kaam karna hai."],
    ["The Royal Celebration","dance","Aaj mahal mein utsav hai!"],
    ["A Happy Kingdom","cheer","Hamare rajya mein khushiyan hain."]
   ]
  },
  {
   keys:["school","teacher","class","student","homework","exam","school","vidyalaya","स्कूल","शिक्षक","छात्र","पढ़ाई"],
   scenes:[
    ["Welcome to School","wave","Good morning dosto!"],
    ["Learning Together","think","Aaj kuch naya seekhte hain."],
    ["A School Activity","clap","Yeh activity bahut interesting hai!"],
    ["School Memories","cheer","School ke din yaadgar hain."]
   ]
  },
  {
   keys:["college","university","campus","hostel","lecture","कॉलेज","यूनिवर्सिटी"],
   scenes:[
    ["College Life","wave","Welcome to our college!"],
    ["New Friends","talk","Chalo canteen chalte hain!"],
    ["Campus Adventure","walk","Aaj campus explore karte hain."],
    ["College Memories","clap","Yeh din yaad rahenge."]
   ]
  },
  {
   keys:["village","gaon","gaw","kisan","farmer","farming","खेती","गाँव","किसान"],
   scenes:[
    ["Beautiful Village","wave","Hamare gaon mein swagat hai!"],
    ["A Village Morning","walk","Aaj gaon mein bahut sundar mausam hai."],
    ["Helping the Farmer","clap","Milkar kaam karna achha hai."],
    ["Village Celebration","dance","Gaon mein khushiyan chha gayi hain."]
   ]
  },
  {
   keys:["city","town","traffic","market","shopping","mall","shehar","शहर","बाजार"],
   scenes:[
    ["Welcome to the City","wave","Kitna bada aur sundar shehar hai!"],
    ["City Exploration","walk","Chalo market dekhte hain."],
    ["A Busy Day","surprised","Yahan kitni bheed hai!"],
    ["City Lights","cheer","Shehar ki raunak kamaal hai."]
   ]
  },
  {
   keys:["beach","sea","ocean","samundar","sagar","wave","समुद्र","समुंदर","सागर"],
   scenes:[
    ["Sunny Beach","wave","Beach par kitna maza aa raha hai!"],
    ["Seaside Adventure","walk","Chalo samundar ke paas chalte hain."],
    ["A Big Wave","surprised","Wow! Kitni badi lehar!"],
    ["Sunset Memories","clap","Yeh sunset bahut khoobsurat hai."]
   ]
  },
  {
   keys:["jungle","forest","wildlife","safari","jangal","जंगल","वन"],
   scenes:[
    ["Into the Forest","walk","Chalo jungle explore karte hain."],
    ["Wildlife Discovery","surprised","Dekho! Kitne sundar animals!"],
    ["A Forest Mystery","think","Yahan kuch raaz chhupa hai."],
    ["Safe Return","wave","Jungle adventure yaad rahega."]
   ]
  },
  {
   keys:["animal","animals","dog","cat","puppy","kitten","elephant","lion","tiger","rabbit","monkey","हाथी","शेर","बिल्ली","कुत्ता","जानवर"],
   scenes:[
    ["Meeting the Animals","wave","Hello little friends!"],
    ["A Cute Animal Surprise","surprised","Kitna cute animal hai!"],
    ["Playing Together","dance","Chalo saath mein khelte hain!"],
    ["Animal Friends","clap","Animals bhi hamare friends hain."]
   ]
  },
  {
   keys:["cricket","football","soccer","basketball","tennis","match","sports","खेल","क्रिकेट","फुटबॉल"],
   scenes:[
    ["The Big Match","cheer","Aaj hamara big match hai!"],
    ["Practice Time","run","Chalo practice shuru karte hain."],
    ["Amazing Performance","jump","Kya zabardast shot tha!"],
    ["Victory Celebration","victory","Team ne match jeet liya!"]
   ]
  },
  {
   keys:["dance","dancing","dancer","nach","naach","नाच","डांस"],
   scenes:[
    ["Dance Practice","dance","Music chalao, dance shuru!"],
    ["A New Dance Move","spin","Yeh naya step dekho!"],
    ["Dance Competition","cheer","Sabse achha dance kaun karega?"],
    ["Dance Party","dance","Aaj sab dance karenge!"]
   ]
  },
  {
   keys:["music","song","sing","singing","singer","gana","gaana","गाना","संगीत"],
   scenes:[
    ["A Musical Start","wave","Music ka time ho gaya!"],
    ["The Singing Moment","talk","Chalo ek gaana gaate hain."],
    ["Music Party","dance","Music par sab jhoom utho!"],
    ["A Happy Melody","clap","Music dil ko khush kar deta hai."]
   ]
  },
  {
   keys:["festival","diwali","holi","durga puja","eid","christmas","new year","rakhi","ganesh","दिवाली","होली","त्योहार","ईद","क्रिसमस"],
   scenes:[
    ["Festival Preparations","walk","Aaj festival ki taiyari karte hain!"],
    ["Decorating Together","clap","Sab milkar sajawat karenge."],
    ["Festival Celebration","dance","Happy festival dosto!"],
    ["Sharing Happiness","wave","Sabke liye dher saari khushiyan!"]
   ]
  },
  {
   keys:["birthday","janamdin","party","cake","जन्मदिन","केक"],
   scenes:[
    ["Birthday Surprise","surprised","Yeh surprise mere liye hai?"],
    ["Birthday Cake","clap","Chalo cake cut karte hain!"],
    ["Birthday Dance","dance","Aaj party hogi!"],
    ["Birthday Wishes","wave","Happy Birthday!"]
   ]
  },
  {
   keys:["travel","trip","journey","tour","holiday","vacation","safar","yatra","यात्रा","सफर"],
   scenes:[
    ["The Journey Begins","wave","Chalo trip par chalte hain!"],
    ["A New Destination","walk","Yeh jagah kitni sundar hai."],
    ["Unexpected Discovery","surprised","Yahan toh amazing view hai!"],
    ["Travel Memories","clap","Safar bahut yaadgar raha."]
   ]
  },
  {
   keys:["space","planet","moon","mars","galaxy","astronaut","rocket","अंतरिक्ष","चाँद","ग्रह"],
   scenes:[
    ["Space Mission","cheer","Space mission shuru!"],
    ["Exploring a Planet","walk","Hum ek naye planet par hain."],
    ["Cosmic Surprise","surprised","Yeh toh amazing galaxy hai!"],
    ["Mission Complete","victory","Mission successful!"]
   ]
  },
  {
   keys:["robot","robotic","android","machine","ai","रोबोट"],
   scenes:[
    ["A New Robot","wave","Hello! Main ek robot hoon."],
    ["Robot Discovery","think","Main naye skills seekh raha hoon."],
    ["Robot Adventure","walk","Chalo mission complete karte hain."],
    ["Friends Forever","clap","Human aur robot friends ban sakte hain."]
   ]
  },
  {
   keys:["detective","mystery","secret","clue","crime","rahasya","जासूस","रहस्य"],
   scenes:[
    ["A Strange Mystery","think","Yahan kuch ajeeb hua hai."],
    ["Finding a Clue","sneak","Humein clues dhoondhne honge."],
    ["The Big Revelation","surprised","Ab mujhe sach pata chal gaya!"],
    ["Mystery Solved","cheer","Case solved!"]
   ]
  },
  {
   keys:["treasure","khazana","gold","diamond","jewel","खजाना","सोना","हीरा"],
   scenes:[
    ["The Treasure Map","think","Is map mein ek secret hai."],
    ["Searching for Treasure","walk","Khazana yahin kahin hoga."],
    ["The Hidden Treasure","surprised","Humne khazana dhoondh liya!"],
    ["A Great Discovery","cheer","Hamari mehnat safal hui!"]
   ]
  },
  {
   keys:["doctor","hospital","nurse","patient","health","डॉक्टर","अस्पताल"],
   scenes:[
    ["At the Hospital","wave","Hello! Aap kaise hain?"],
    ["Helping Someone","talk","Hum aapki madad karenge."],
    ["A Caring Moment","clap","Dusron ki help karna zaroori hai."],
    ["Happy Recovery","cheer","Ab sab theek hai!"]
   ]
  },
  {
   keys:["police","cop","officer","traffic police","police","पुलिस"],
   scenes:[
    ["The Duty Begins","cheer","Aaj duty par nikalte hain."],
    ["Helping the People","walk","Hum sabki suraksha karenge."],
    ["A Brave Mission","run","Chalo jaldi madad karte hain!"],
    ["Mission Complete","victory","Sabhi safe hain."]
   ]
  },
  {
   keys:["pirate","ship","boat","island","समुद्री डाकू","जहाज","टापू"],
   scenes:[
    ["The Pirate Ship","wave","Ahoy! Samundari safar shuru!"],
    ["Searching the Island","walk","Island par kuch chhupa hai."],
    ["A Mysterious Discovery","surprised","Yeh toh secret treasure hai!"],
    ["Sailing Home","cheer","Mission complete, captain!"]
   ]
  },
  {
   keys:["food","cooking","chef","restaurant","pizza","burger","khana","rasoi","खाना","रसोई"],
   scenes:[
    ["Cooking Time","wave","Aaj kuch tasty banate hain!"],
    ["A Special Recipe","think","Ismein thoda aur masala daalte hain."],
    ["The Tasty Surprise","surprised","Wow! Kitna delicious hai!"],
    ["Food Party","clap","Sab milkar khana khate hain."]
   ]
  },
  {
   keys:["sad","sadness","cry","rona","dukhi","दुखी","रोना"],
   scenes:[
    ["A Sad Moment","sad","Aaj mera mann udaas hai."],
    ["A Friend Arrives","wave","Main tumhare saath hoon."],
    ["Finding Hope","cheer","Sab kuch dheere dheere theek hoga."],
    ["A New Smile","happy","Ab mujhe achha lag raha hai."]
   ]
  },
  {
   keys:["inspiration","motivation","success","dream","goal","mehnat","safalta","सफलता","सपना","मेहनत"],
   scenes:[
    ["A Big Dream","think","Mera ek bada sapna hai."],
    ["Hard Work","run","Main kabhi haar nahi maanunga."],
    ["Overcoming Challenges","cheer","Har mushkil ka solution hota hai."],
    ["Success Day","victory","Mera sapna sach ho gaya!"]
   ]
  }
 ];

 const matched = themes.filter(t => t.keys.some(k => q.includes(k)));

 const targetWorld =
  has("horror","bhoot","ghost","haunted","dar","scary","भूत","चudail","witch") ? "horror" :
  has("beach","sea","ocean","samundar","sagar","समुद्र","समुंदर") ? "beach" :
  has("city","town","shehar","market","mall","शहर","बाजार") ? "city" :
  "village";

 let combined = [];
 matched.forEach(theme => {
  combined.push(...theme.scenes);
 });

 if (!combined.length) {
  combined = [
   ["Story Begins","wave","Namaste dosto! Hamari kahani shuru hoti hai."],
   ["A New Journey","walk","Chalo, ek nayi journey par chalte hain."],
   ["An Unexpected Moment","surprised","Arre wah! Yeh toh kamaal hai!"],
   ["Working Together","clap","Hum sab milkar kar sakte hain!"],
   ["A Happy Celebration","dance","Yay! Aaj ka din bahut special hai!"],
   ["A Beautiful Memory","cheer","Yeh pal hamesha yaad rahega."],
   ["The End","wave","Hamari kahani yahin khatam hoti hai. Bye!"]
  ];
 }

 const scenes = [];
 for (let i = 0; i < count; i++) {
  const base = combined[i % combined.length];
  scenes.push([
   i >= combined.length ? base[0] + " - Part " + (Math.floor(i / combined.length) + 1) : base[0],
   base[1],
   base[2]
  ]);
 }

 return {
  world: targetWorld,
  scenes,
  prompt: prompt.trim(),
  matchedThemes: matched.length
 };
}
function generateTextVideoStory() {
 const prompt = $("textVideoPrompt").value.trim();
 if (!prompt) {
  $("textVideoStatus").textContent = "Pehle apni story likho.";
  return;
 }

 const count = Number($("textVideoLength").value);
 const story = buildTextVideoStory(prompt, count);
 textVideoScenes = story.scenes.map((scene, i) => ({
  title: scene[0],
  action: scene[1],
  dialogue: i === 0
   ? "Aaj ki kahani: " + prompt.slice(0, 110) + ". " + scene[2]
   : scene[2],
  world: story.world
 }));

 $("textVideoSceneList").replaceChildren();
 textVideoScenes.forEach((scene, i) => {
  const li = document.createElement("li");
  li.textContent = (i + 1) + ". " + scene.title;
  $("textVideoSceneList").appendChild(li);
 });

 $("textVideoStatus").textContent =
  textVideoScenes.length + " scenes ready. Create Video dabao.";
}

function playTextVideoScene() {
 if (!textVideoPlaying) return;

 if (textVideoIndex >= textVideoScenes.length) {
  stopTextVideo(true);
  return;
 }

 const sceneData = textVideoScenes[textVideoIndex];

 setWorld(sceneData.world);

 const available = heroes
  .map((h, i) => ({h, i}))
  .filter(item => item.h && item.h.onMap);

 if (!available.length) {
  $("textVideoStatus").textContent =
   "Pehle Character Store se kam se kam ek character Map par add karo.";
  stopTextVideo(false);
  return;
 }

 const actor = available[textVideoIndex % available.length];
 selectHero(actor.i);
 action(sceneData.action);
 speak(sceneData.dialogue);

 $("textVideoStatus").textContent =
  "Scene " + (textVideoIndex + 1) + "/" +
  textVideoScenes.length + ": " + sceneData.title;

 const items = $("textVideoSceneList").children;
 Array.from(items).forEach((item, i) => {
  item.style.fontWeight = i === textVideoIndex ? "700" : "400";
 });

 textVideoIndex++;
}

function stopTextVideo(autoFinished = false) {
 textVideoPlaying = false;
 if (textVideoTimer !== null) {
  clearInterval(textVideoTimer);
  textVideoTimer = null;
 }

 $("textVideoStart").disabled = false;
 $("textVideoStop").disabled = true;

 if (recording) stopRecording();

 if (autoFinished) {
  $("textVideoStatus").textContent =
   "Story complete! WebM video Downloads mein save ho raha hai.";
 } else {
  $("textVideoStatus").textContent = "Video stopped.";
 }
}

function startTextVideo() {
 if (textVideoPlaying) return;

 if (!textVideoScenes.length) {
  generateTextVideoStory();
 }
 if (!textVideoScenes.length) return;

 if (!heroes.some(h => h && h.onMap)) {
  $("textVideoStatus").textContent =
   "Pehle Character Store se character Map par add karo.";
  return;
 }

 if (recording) {
  $("textVideoStatus").textContent =
   "Pehle existing recording stop karo.";
  return;
 }

 startRecording();
 if (!recording) {
  $("textVideoStatus").textContent =
   "Recording start nahi hui. Browser support check karo.";
  return;
 }

 textVideoIndex = 0;
 textVideoPlaying = true;
 $("textVideoStart").disabled = true;
 $("textVideoStop").disabled = false;

 playTextVideoScene();
 textVideoTimer = setInterval(playTextVideoScene, 5000);
}

$("textVideoGenerate").addEventListener("click", generateTextVideoStory);
$("textVideoStart").addEventListener("click", startTextVideo);
$("textVideoStop").addEventListener("click", () => stopTextVideo(false));

// ---------- END TEXT-TO-VIDEO ENGINE ----------


try{init()}catch(e){console.error(e);$("loading").textContent="3D engine failed: "+e.message;$("status").textContent="Engine error"}

window.studio={importCharacter:importAnimeCharacter,get imported(){return importedRoot},get clips(){return importedClips},set importedOn(v){importedActive=v&&!!importedRoot},get importedOn(){return importedActive},THREE,setWorld,action,emotion,speak,selectHero,addHeroToMap,removeHeroFromMap,startRecording,stopRecording,enterHorrorInterior,enterSchoolInterior,get heroes(){return heroes},get camera(){return camera},get recording(){return recording}};

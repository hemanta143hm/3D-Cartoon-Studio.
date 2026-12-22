from pathlib import Path
from datetime import datetime
import shutil

p = Path("js/main.js")
src = p.read_text()

creation_anchor = " // Butterflies with individually animated wings."
update_anchor = " const perches=data.natureTreePerches||[];"
store_anchor = " root.userData.natureActors=actors;"

if src.count(creation_anchor) != 1:
    raise SystemExit("STOP: Deer creation insertion point mismatch.")
if src.count(update_anchor) != 1:
    raise SystemExit("STOP: Nature update insertion point mismatch.")
if src.count(store_anchor) != 1:
    raise SystemExit("STOP: Nature storage insertion point mismatch.")
if "natureDeer" in src or "natureTigers" in src:
    raise SystemExit("STOP: Deer/tiger system already detected. No changes made.")

creation = r'''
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

'''

src = src.replace(creation_anchor, creation + creation_anchor, 1)

update = r'''
 // Tigers alternate between stalking, chasing and resting.
 (data.natureTigers||[]).forEach(tiger=>{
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
 (data.natureDeer||[]).forEach(deer=>{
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

'''

src = src.replace(update_anchor, update_anchor + update, 1)
src = src.replace(
    store_anchor,
    store_anchor + "\n root.userData.natureDeer=deerActors;\n root.userData.natureTigers=tigerActors;",
    1
)

backup = p.with_name(
    p.name + ".bak-deer-tiger-" + datetime.now().strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)
p.write_text(src)

print("DEER AND TIGER SYSTEM ADDED")
print("Deer:", 18)
print("Tigers:", 2)
print("Backup:", backup)

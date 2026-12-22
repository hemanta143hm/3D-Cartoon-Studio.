from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

marker = "function finishFirstTenCharacter(h,name){"

if "function finishNextFiveCharacter(h,name){" in s:
    raise SystemExit("Next-five design function already exists. Stopping safely.")

design = r'''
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
  // Elegant sari drape across the front.
  box(-.18,-.12,.315,.13,.53,.035,"#f6c4d3",-.48);
  box(.24,-.31,.315,.14,.32,.035,"#f1b1c5",-.48);
  box(0,-.47,.315,.69,.08,.035,"#d98ba9");
  // Pallu and embroidered back panel.
  box(.24,-.10,-.31,.16,.57,.04,"#d98ba9",-.38);
  box(0,-.43,-.31,.48,.10,.035,"#f5d6df");
  for(const x of [-.15,0,.15]){
   ball(x,-.43,-.34,.025,.025,.012,gold);
  }
  // Necklace detail.
  ring(0,.06,.36,.105,.018,gold);
  ball(0,-.04,.385,.035,.045,.025,"#e9a5bd");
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

'''

s = s.replace(marker, design + marker, 1)

old = ''' decorateCharacter(h,c[0]);
 finishFirstTenCharacter(h,c[0]);
 h.root.position.z=z;'''

new = ''' decorateCharacter(h,c[0]);
 finishFirstTenCharacter(h,c[0]);
 finishNextFiveCharacter(h,c[0]);
 h.root.position.z=z;'''

if old not in s:
    raise SystemExit("Character creation block not found. No changes written.")

s = s.replace(old,new,1)
p.write_text(s)

print("NEXT 5 AGE-BASED DESIGNS APPLIED")
print("Dadaji, Mother, Father, Chotu and Nisha updated.")
print("First 10 character designs left untouched.")

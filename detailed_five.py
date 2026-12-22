from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

marker = "function finishFirstTenCharacter(h,name){"
call = " finishNewFiveCharacter(h,c[0]);"

if "function addDetailedFiveCharacter(h,name){" in s:
    raise SystemExit("Detailed design already exists. No changes made.")
if marker not in s or call not in s:
    raise SystemExit("Required insertion point missing. No changes made.")

fn = r'''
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
   box(x,-.84,.245,.16,.035,.025,blue);
   ball(x,-.91,.20,.055,.035,.07,dark);
  }
  // Back reactor vents and screws.
  for(const y of [.08,-.04,-.16,-.28]){
   box(.24,y,-.43,.07,.045,.025,blue);
   ball(-.24,y,-.43,.025,.025,.02,gold);
  }
 }

 if(name==="Kaito"){
  const navy="#101b32",blue="#5b83c1",silver="#d7e2f2",red="#bd3b52";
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
   ball(x,-.90,.30,.065,.025,.035,cream);
   for(const dx of [-.045,0,.045]) ball(x+dx,-.85,.31,.022,.025,.02,gold);
  }
  // Ear inner highlights.
  for(const x of [-.31,.31]) ball(x,1.55,.14,.035,.09,.018,cream);
 }

 if(name==="Arin"){
  const olive="#82995a",tan="#d9b47b",dark="#43543a",gold="#f0cc70";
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
   ball(x,-.65,.19,.015,.015,.012,gold);
  }
 }
}

'''

s = s.replace(marker, fn + marker, 1)
s = s.replace(call, call + '\n addDetailedFiveCharacter(h,c[0]);', 1)

p.write_text(s)
print("DETAILED FIVE CHARACTER PASS ADDED")
print("Extra 3D clothing seams, armour, jewellery, props and accessories added.")
print("Existing base designs and animation code retained.")

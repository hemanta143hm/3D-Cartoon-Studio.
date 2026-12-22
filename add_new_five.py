from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

marker = "function finishFirstTenCharacter(h,name){"

if "function finishNewFiveCharacter(h,name){" in s:
    raise SystemExit("New-five design function already exists. No changes made.")

if marker not in s:
    raise SystemExit("Insertion point not found. No changes made.")

new_function = r'''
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
   box(x,-.88,.10,.23,.12,.28,dark);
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
   box(x,-.84,.10,.22,.13,.26,black);
   box(x,-.70,.18,.18,.07,.035,blue);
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
   box(x,-.84,.13,.24,.13,.28,brown);
   ball(x,-.89,.25,.12,.055,.09,cream);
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
   box(x,-.85,.13,.24,.13,.28,dark);
  }
  // Back jacket panel and explorer emblem.
  box(0,-.18,-.32,.42,.28,.035,olive);
  ball(0,-.18,-.35,.08,.08,.025,gold);
 }
}

'''

s = s.replace(marker, new_function + marker, 1)

old_row = '["Fufu","#e9a23b","#f7d6ad","#a64b20","boy"]'
new_row = old_row + ',\n["Arin","#718b4d","#e9b99a","#69452d","boy"]'

if old_row not in s:
    raise SystemExit("Fufu list entry not found. No changes saved.")

s = s.replace(old_row, new_row, 1)

old_call = ' finishNextFiveCharacter(h,c[0]);'
new_call = old_call + '\n finishNewFiveCharacter(h,c[0]);'

if old_call not in s:
    raise SystemExit("Character setup call not found. No changes saved.")

s = s.replace(old_call, new_call, 1)

p.write_text(s)
print("NEW FIVE CHARACTER DESIGNS ADDED")
print("Robo, Kaito, Aira, Fufu and Arin are connected.")
print("Arin added to the character store roster.")
print("Existing character designs and animation functions preserved.")

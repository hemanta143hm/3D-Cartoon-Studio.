from pathlib import Path
import re

p = Path("js/main.js")
s = p.read_text()

def replace_block(source, start, end, replacement):
    pattern = re.escape(start) + r".*?(?=" + re.escape(end) + r")"
    result, count = re.subn(pattern, lambda m: replacement + "\n\n", source, count=1, flags=re.S)
    if count != 1:
        raise SystemExit("Could not safely locate: " + start)
    return result

# VEER: Complete police uniform and proper peaked cap.
s = replace_block(
    s,
    ' if(name==="Veer"){',
    ' // KING REY',
r'''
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

  // REAL POLICE CAP: crown, visor and front badge.
  part(new THREE.CylinderGeometry(.26,.32,.17,32),"#b88b50",0,1.56,0);
  ball(0,1.62,0,.29,.10,.29,"#b88b50");
  box(0,1.50,.27,.57,.045,.27,"#252b30");
  box(0,1.54,.33,.18,.10,.035,"#a77a43");
  ball(0,1.55,.355,.055,.065,.025,"#f5d77b");

  // Back uniform panel and shoulder seam.
  box(0,-.18,-.32,.62,.54,.045,"#b88b50");
  box(0,.04,-.35,.52,.09,.025,"#a77a43");
  box(0,-.44,-.35,.68,.075,.035,"#252b30");

  // Dark police footwear.
  box(-.16,-.72,.05,.22,.10,.30,"#252b30");
  box(.16,-.72,.05,.22,.10,.30,"#252b30");
 }'''
)

# KING: Full sherwani, royal lower garment, cape and prominent crown.
s = replace_block(
    s,
    ' if(name==="King Rey"){',
    ' // QUEEN MIRA',
r'''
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

  // Large, unmistakable royal MUKUT.
  part(new THREE.CylinderGeometry(.27,.33,.14,32),"#e6c36b",0,1.52,0);
  part(new THREE.CylinderGeometry(.22,.27,.10,32),"#f3d27c",0,1.64,0);

  for(let i=-2;i<=2;i++){
   cone(i*.105,1.78,.015,.09,.30,"#e6c36b");
   ball(i*.105,1.91,.02,.035,.045,.035,"#d94b58");
  }

  ball(0,1.69,.27,.085,.10,.045,"#d94b58");
  ball(0,1.69,.31,.045,.055,.02,"#fff0a8");

  // Royal necklace.
  ring(0,.08,.42,.14,.025,"#e6c36b");
  ball(0,-.06,.45,.045,.055,.025,"#d94b58");

  h.root.scale.y=1.08;
 }'''
)

# QUEEN: Complete lehenga, choli, head dupatta and proper crown.
s = replace_block(
    s,
    ' if(name==="Queen Mira"){',
    ' // ROBOT',
r'''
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

  // Large royal QUEEN MUKUT.
  part(new THREE.CylinderGeometry(.27,.33,.13,32),"#e6c36b",0,1.53,0);
  part(new THREE.CylinderGeometry(.22,.27,.10,32),"#f4d98d",0,1.64,0);

  for(let i=-2;i<=2;i++){
   cone(i*.105,1.77,.01,.085,.28,"#e6c36b");
   ball(i*.105,1.89,.02,.035,.045,.035,"#c94d82");
  }

  ball(0,1.67,.29,.075,.09,.04,"#d94d83");
  ball(0,1.67,.32,.04,.05,.02,"#fff0a8");

  // Royal necklace, earrings and bangles.
  ring(0,.04,.42,.15,.025,"#f2d17a");
  ball(0,-.08,.45,.045,.055,.025,"#d94d83");
  ball(-.34,.12,.40,.065,.09,.04,"#e9c36c");
  ball(.34,.12,.40,.065,.09,.04,"#e9c36c");
  ring(-.43,-.18,.04,.07,.018,"#e9c36c");
  ring(.43,-.18,.04,.07,.018,"#e9c36c");
 }'''
)

p.write_text(s)
print("KING, QUEEN AND POLICE COMPLETE OUTFIT REDESIGN APPLIED")
print("King: large mukut, sherwani, royal lower garment and cape.")
print("Queen: large mukut, lehenga, choli and head dupatta.")
print("Veer: police cap with visor, khaki uniform and duty belt.")
print("Existing animation functions preserved.")

from pathlib import Path
import re

p = Path("js/main.js")
s = p.read_text()

replacements = [
(
' if(name==="Dr Tara"){',
' // POLICE / GUARD VEER',
r'''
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
'''
),
(
' if(name==="Veer"){',
' // KING REY',
r'''
 if(name==="Veer"){
  // Proper khaki police uniform.
  box(0,-.18,.32,.72,.52,.075,"#b88b50");
  box(-.29,.02,.35,.15,.13,.055,"#a77a43");
  box(.29,.02,.35,.15,.13,.055,"#a77a43");

  // Shoulder epaulettes.
  box(-.28,.12,.37,.20,.07,.055,"#c49a5c");
  box(.28,.12,.37,.20,.07,.055,"#c49a5c");
  ball(-.28,.13,.405,.025,.025,.012,"#e6c66c");
  ball(.28,.13,.405,.025,.025,.012,"#e6c66c");

  // Shirt buttons and police badge.
  for(let y of [.02,-.12,-.26,-.40]){
   ball(0,y,.375,.018,.018,.012,"#f4d77e");
  }
  ball(-.21,-.02,.405,.075,.085,.025,"#e7c46b");
  ball(-.21,-.02,.43,.035,.045,.012,"#f5e2a4");

  // Police belt, buckle and radio.
  box(0,-.43,.39,.72,.09,.06,"#252b30");
  box(0,-.43,.43,.13,.10,.035,"#e5c46b");
  box(.31,-.37,.40,.12,.17,.07,"#343b42");

  // Khaki police cap.
  part(new THREE.CylinderGeometry(.30,.34,.13,24),"#b88b50",0,1.53,0);
  ball(0,1.59,.02,.29,.075,.29,"#c49a5c");
  box(0,1.52,.34,.25,.045,.035,"#a77a43");
  ball(0,1.53,.38,.065,.07,.025,"#f0d17c");

  // Rear uniform yoke and back badge.
  box(0,.03,-.315,.55,.12,.04,"#a77a43");
  box(0,-.18,-.34,.48,.30,.035,"#b88b50");
  box(0,-.43,-.36,.68,.07,.035,"#252b30");
 }
'''
),
(
' if(name==="King Rey"){',
' // QUEEN MIRA',
r'''
 if(name==="King Rey"){
  // Royal embroidered sherwani.
  box(0,-.20,.34,.70,.57,.10,"#a72e43");
  box(0,-.46,.39,.72,.09,.055,"#d9ad48");
  box(0,.10,.37,.25,.12,.045,"#d9ad48");
  box(0,-.16,.405,.045,.43,.025,"#f2d27a");

  // Royal buttons and chest emblem.
  for(let y of [.02,-.12,-.26,-.40]){
   ball(0,y,.43,.025,.025,.015,"#f7dc8c");
  }
  ball(-.20,-.02,.42,.065,.07,.025,"#f3d77f");
  ball(-.20,-.02,.445,.03,.035,.012,"#b72f46");

  // Royal shoulder cape, visible from behind.
  box(0,.02,-.34,.76,.38,.07,"#6e2038");
  box(0,-.19,-.39,.70,.12,.045,"#d9ad48");
  box(0,-.02,-.39,.035,.32,.025,"#e6c36b");

  // Crown and central jewel.
  part(new THREE.CylinderGeometry(.30,.34,.13,24),"#e3bd58",0,1.53,0);
  for(let i=-2;i<=2;i++){
   cone(i*.12,1.70,.01,.10,.28,"#e3bd58");
  }
  ball(0,1.78,.02,.07,.07,.07,"#e84d62");
  ball(-.27,-.05,.43,.07,.07,.04,"#e9c35d");
  ball(.27,-.05,.43,.07,.07,.04,"#e9c35d");

  // Royal waist sash.
  box(0,-.34,.44,.48,.07,.035,"#f0d17c");
 }
'''
),
(
' if(name==="Queen Mira"){',
' // ROBOT',
r'''
 if(name==="Queen Mira"){
  // Royal lehenga skirt.
  box(0,-.30,.34,.72,.48,.10,"#a84385");
  box(0,-.53,.36,.86,.18,.11,"#d96aab");
  box(0,-.57,.425,.78,.055,.025,"#e9c36c");

  // Decorative lehenga panels.
  for(let x of [-.25,-.12,0,.12,.25]){
   box(x,-.37,.405,.025,.34,.025,"#f1c66d");
  }

  // Fitted royal blouse and neckline.
  box(0,.08,.35,.43,.22,.075,"#9b3477");
  box(0,.17,.40,.22,.055,.025,"#f0cf7c");

  // Dupatta over shoulders and down the back.
  box(-.29,-.08,.30,.11,.52,.045,"#e7a5cf",-.28);
  box(.29,-.08,.30,.11,.52,.045,"#e7a5cf",.28);
  box(0,-.12,-.34,.60,.48,.055,"#8d3475");
  box(0,-.37,-.38,.56,.055,.025,"#e9c36c");

  // Royal crown and jewel.
  part(new THREE.CylinderGeometry(.29,.34,.12,24),"#e3bd58",0,1.53,0);
  for(let i=-1;i<=1;i++){
   cone(i*.17,1.68,.01,.11,.25,"#e3bd58");
  }
  ball(0,1.76,.03,.065,.07,.06,"#f7d45b");

  // Necklace, earrings and royal bangles.
  ring(0,.04,.41,.15,.025,"#f2d17a");
  ball(0,-.08,.44,.045,.055,.025,"#d94d83");
  ball(-.32,.13,.38,.07,.09,.045,"#e9c36c");
  ball(.32,.13,.38,.07,.09,.045,"#e9c36c");
  ring(-.43,-.18,.04,.07,.018,"#e9c36c");
  ring(.43,-.18,.04,.07,.018,"#e9c36c");
 }
'''
),
(
' if(name==="Dev"){',
' // FATHER AND MOTHER GET UNIQUE BODY PROPORTIONS',
r'''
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
'''
)
]

for start, end, new in replacements:
    a = s.find(start)
    if a < 0:
        raise SystemExit(f"Missing start marker: {start}")
    b = s.find(end, a + len(start))
    if b < 0:
        raise SystemExit(f"Missing end marker: {end}")
    s = s[:a] + new + "\n" + s[b:]

p.write_text(s)
print("FIVE ROLE DESIGNS IMPROVED")
print("Dev, Dr Tara, Veer, King Rey and Queen Mira updated.")
print("Existing animation and movement code preserved.")

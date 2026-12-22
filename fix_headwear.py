from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

def replace_once(old, new, label):
    global s
    if old not in s:
        raise SystemExit(f"ERROR: {label} block not found. No changes saved.")
    s = s.replace(old, new, 1)
    print(label, "UPDATED")

# VEER: Proper peaked police cap
old = '''  // REAL POLICE CAP: crown, visor and front badge.
  part(new THREE.CylinderGeometry(.26,.32,.17,32),"#b88b50",0,1.56,0);
  ball(0,1.62,0,.29,.10,.29,"#b88b50");
  box(0,1.50,.27,.57,.045,.27,"#252b30");
  box(0,1.54,.33,.18,.10,.035,"#a77a43");
  ball(0,1.55,.355,.055,.065,.025,"#f5d77b");'''

new = '''  // PROPER POLICE PEAKED CAP: broad brim, raised crown and badge.
  part(new THREE.CylinderGeometry(.34,.34,.075,40),"#a77a43",0,1.55,0);
  part(new THREE.CylinderGeometry(.285,.32,.17,40),"#b88b50",0,1.65,0);
  ball(0,1.70,0,.30,.14,.29,"#b88b50");

  // Wide black front visor projecting forward.
  box(0,1.555,.34,.62,.055,.30,"#20262b");

  // Clearly visible police cap front badge.
  box(0,1.68,.292,.19,.12,.035,"#8b682e");
  ball(0,1.69,.32,.065,.075,.025,"#f7d77a");
  ball(0,1.69,.345,.027,.035,.012,"#fff0b0");

  // Gold piping around cap band.
  part(new THREE.CylinderGeometry(.326,.326,.025,40),"#e3c16b",0,1.59,0);'''

replace_once(old, new, "VEER POLICE CAP")

# KING: Wide, unmistakable five-peak royal crown
old = '''  // Large, unmistakable royal MUKUT.
  part(new THREE.CylinderGeometry(.27,.33,.14,32),"#e6c36b",0,1.52,0);
  part(new THREE.CylinderGeometry(.22,.27,.10,32),"#f3d27c",0,1.64,0);
  for(let i=-2;i<=2;i++){
   cone(i*.105,1.78,.015,.09,.30,"#e6c36b");
   ball(i*.105,1.91,.02,.035,.045,.035,"#d94b58");
  }
  ball(0,1.69,.27,.085,.10,.045,"#d94b58");
  ball(0,1.69,.31,.045,.055,.02,"#fff0a8");'''

new = '''  // KING'S LARGE GOLDEN FIVE-PEAK ROYAL CROWN.
  part(new THREE.CylinderGeometry(.31,.35,.12,40),"#bd9138",0,1.57,0);
  part(new THREE.CylinderGeometry(.34,.34,.045,40),"#f5d77e",0,1.51,0);

  // Broad front crown plate with five unmistakable peaks.
  {
   const crown = new THREE.Shape();
   crown.moveTo(-.34,1.57);
   crown.lineTo(-.34,1.78);
   crown.lineTo(-.23,1.70);
   crown.lineTo(-.18,1.91);
   crown.lineTo(-.07,1.76);
   crown.lineTo(0,2.00);
   crown.lineTo(.07,1.76);
   crown.lineTo(.18,1.91);
   crown.lineTo(.23,1.70);
   crown.lineTo(.34,1.78);
   crown.lineTo(.34,1.57);
   crown.closePath();
   const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(crown),
    new THREE.MeshToonMaterial({color:"#e6bd55",side:THREE.DoubleSide})
   );
   mesh.position.z=.355;
   b.add(mesh);
  }

  // Raised central ruby and side jewels.
  ball(0,1.77,.385,.085,.105,.045,"#b51f38");
  ball(0,1.77,.415,.043,.055,.022,"#fff0a8");
  for(const x of [-.23,-.12,.12,.23]){
   ball(x,1.72,.38,.035,.045,.025,"#2877bd");
  }
  // Crown base front gold strip.
  box(0,1.59,.375,.65,.065,.035,"#ffdf83");
  for(const x of [-.25,-.17,.17,.25]){
   ball(x,1.61,.405,.025,.025,.018,"#fff0a8");
  }'''

replace_once(old, new, "KING ROYAL MUKUT")

# QUEEN: Elegant broad royal crown with curved-looking three peaks
old = '''  // Large royal QUEEN MUKUT.
  part(new THREE.CylinderGeometry(.27,.33,.13,32),"#e6c36b",0,1.53,0);
  part(new THREE.CylinderGeometry(.22,.27,.10,32),"#f4d98d",0,1.64,0);

  for(let i=-2;i<=2;i++){
   cone(i*.105,1.77,.01,.085,.28,"#e6c36b");
   ball(i*.105,1.89,.02,.035,.045,.035,"#c94d82");
  }

  ball(0,1.67,.29,.075,.09,.04,"#d94d83");
  ball(0,1.67,.32,.04,.05,.02,"#fff0a8");'''

new = '''  // QUEEN'S WIDE GOLDEN ROYAL CROWN WITH THREE HIGH PEAKS.
  part(new THREE.CylinderGeometry(.31,.35,.12,40),"#c69b48",0,1.57,0);
  part(new THREE.CylinderGeometry(.34,.34,.045,40),"#f5d98b",0,1.51,0);

  // Broad ornamental front plate, not hair-like spikes.
  {
   const crown = new THREE.Shape();
   crown.moveTo(-.34,1.57);
   crown.lineTo(-.34,1.73);
   crown.lineTo(-.25,1.83);
   crown.lineTo(-.16,1.72);
   crown.lineTo(-.08,1.91);
   crown.lineTo(0,1.82);
   crown.lineTo(.08,1.91);
   crown.lineTo(.16,1.72);
   crown.lineTo(.25,1.83);
   crown.lineTo(.34,1.73);
   crown.lineTo(.34,1.57);
   crown.closePath();
   const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(crown),
    new THREE.MeshToonMaterial({color:"#edce78",side:THREE.DoubleSide})
   );
   mesh.position.z=.36;
   b.add(mesh);
  }

  // Pink centre gemstone and blue side gemstones.
  ball(0,1.77,.40,.09,.105,.045,"#c92f78");
  ball(0,1.77,.43,.045,.055,.022,"#fff4c7");
  for(const x of [-.23,-.12,.12,.23]){
   ball(x,1.70,.40,.04,.05,.025,"#397fc1");
  }

  // Ornamental gold crown band.
  box(0,1.59,.385,.66,.065,.035,"#ffe4a0");
  for(const x of [-.25,-.17,.17,.25]){
   ball(x,1.61,.415,.025,.025,.018,"#fff2c2");
  }'''

replace_once(old, new, "QUEEN ROYAL MUKUT")

p.write_text(s)
print("\\nALL THREE HEADWEAR REDESIGNS APPLIED")
print("Dress, hairstyles, body and animation code preserved.")

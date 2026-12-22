from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

def replace_between(start, end, replacement, label):
    global s
    a = s.find(start)
    if a < 0:
        raise SystemExit("ERROR: Start marker missing: " + label)
    b = s.find(end, a + len(start))
    if b < 0:
        raise SystemExit("ERROR: End marker missing: " + label)
    s = s[:a] + replacement + s[b:]
    print(label, "UPDATED")

# VEER: Proper police peaked cap
replace_between(
'''  // REAL POLICE CAP: crown, visor and front badge.''',
'''  // Back uniform panel and shoulder seam.''',
'''  // PROPER POLICE PEAKED CAP: broad crown and projecting visor.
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

''',
"VEER CAP"
)

# KING: large five-point royal crown
replace_between(
'''  // Large, unmistakable royal MUKUT.''',
'''  // Royal necklace.''',
'''  // LARGE KING'S GOLDEN ROYAL MUKUT.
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

''',
"KING MUKUT"
)

# QUEEN: broad three-peak royal crown
replace_between(
'''  // Large royal QUEEN MUKUT.''',
'''  // Royal necklace, earrings and bangles.''',
'''  // LARGE QUEEN'S GOLDEN ROYAL CROWN.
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

''',
"QUEEN MUKUT"
)

p.write_text(s)
print("\\nALL THREE HEADWEAR SECTIONS SAVED")
print("Clothing, hair, face and animation sections preserved.")

from pathlib import Path
import re

p = Path("js/main.js")
s = p.read_text()

if "function finishFirstTenCharacter(h,name)" in s:
    raise SystemExit("Finishing patch already exists. No changes made.")

# Remove duplicate older accessories for the redesigned characters.
patterns = [
    r'\n\s*// ARJUN - HERO ARMOUR.*?(?=\n\s*// ZAYAN - DARK ADVENTURE ARMOUR)',
    r'\n\s*// ZAYAN - DARK ADVENTURE ARMOUR.*?(?=\n\s*// AIRA - HEROINE OUTFIT)',
    r'\n\s*// LUMA - FAIRY.*?(?=\n\s*// STUDENT BACKPACKS)',
    r'\n\s*// KIARA - BOW.*?(?=\n\s*// FATHER AND MOTHER GET UNIQUE BODY PROPORTIONS)'
]
removed = []
for pattern in patterns:
    s, count = re.subn(pattern, "\n", s, count=1, flags=re.S)
    removed.append(count)

# These three already have their own role-specific bags/details.
s = s.replace(
    'if(["Anaya","Rohan","Kiara","Nisha","Dev","Chotu"].includes(name)){',
    'if(["Nisha","Dev","Chotu"].includes(name)){'
)

helper = r'''
function finishFirstTenCharacter(h,name){
 const profiles={
  Aarav:{scale:[1.04,1.10,1.02],torso:1.03,mark:"#e63946",role:0},
  Mintu:{scale:[1.10,.94,1.08],torso:1.16,mark:"#42a86d",role:1},
  Meera:{scale:[.96,1.04,.94],torso:.94,mark:"#3caa76",role:2},
  Tara:{scale:[1.04,.98,1.06],torso:1.08,mark:"#ec83ba",role:3},
  Arjun:{scale:[1.10,1.09,1.08],torso:1.10,mark:"#a72d3d",role:4},
  Anaya:{scale:[1.01,1.04,.96],torso:.98,mark:"#48a66a",role:5},
  Rohan:{scale:[.96,1.12,.94],torso:.94,mark:"#43aa8b",role:6},
  Kiara:{scale:[1.06,1.03,1.08],torso:1.08,mark:"#f5c84c",role:7},
  Zayan:{scale:[.96,1.06,.96],torso:.96,mark:"#a58cff",role:8},
  Luma:{scale:[.98,1.00,.94],torso:.94,mark:"#d7a5ff",role:9}
 };
 const q=profiles[name];
 if(!q)return;

 // Final size is applied after earlier role decorations.
 h.root.scale.set(q.scale[0],q.scale[1],q.scale[2]);

 // Change torso width only; animation joints remain untouched.
 h.torso.scale.x=q.torso;

 const material=c=>new THREE.MeshToonMaterial({color:c});

 // Unique front chest badge.
 const front=new THREE.Mesh(
  new THREE.SphereGeometry(1,20,16),material(q.mark)
 );
 front.position.set(0,-.18,.307);
 front.scale.set(.105,.105,.035);
 front.castShadow=true;
 h.body.add(front);

 const core=new THREE.Mesh(
  new THREE.SphereGeometry(1,16,12),material("#fff1c9")
 );
 core.position.set(0,-.18,.337);
 core.scale.set(.038,.038,.012);
 h.body.add(core);

 // Unique rear badge and role silhouette.
 const rear=new THREE.Mesh(
  new THREE.TorusGeometry(.105,.018,8,24),material(q.mark)
 );
 rear.position.set(0,-.17,-.305);
 rear.rotation.y=Math.PI;
 rear.castShadow=true;
 h.body.add(rear);

 const shapes=[
  new THREE.ConeGeometry(.075,.16,5),
  new THREE.BoxGeometry(.13,.13,.025),
  new THREE.OctahedronGeometry(.09),
  new THREE.SphereGeometry(.085,16,12),
  new THREE.ConeGeometry(.09,.18,4),
  new THREE.OctahedronGeometry(.085),
  new THREE.BoxGeometry(.16,.055,.025),
  new THREE.ConeGeometry(.085,.15,6),
  new THREE.BoxGeometry(.055,.17,.025),
  new THREE.SphereGeometry(.07,12,10)
 ];

 const emblem=new THREE.Mesh(shapes[q.role],material("#fff1c9"));
 emblem.position.set(0,-.17,-.326);
 emblem.rotation.y=Math.PI;
 emblem.castShadow=true;
 h.body.add(emblem);

 const stripe=new THREE.Mesh(
  new THREE.BoxGeometry(.30,.025,.018),material(q.mark)
 );
 stripe.position.set(0,-.39,-.305);
 stripe.rotation.y=Math.PI;
 h.body.add(stripe);
}

'''

if "function resize(){" not in s:
    raise SystemExit("resize() not found. No changes written.")

s = s.replace("function resize(){", helper + "function resize(){", 1)

old = 'decorateStarterCharacter(heroes[3],"Tara");'
if old not in s:
    raise SystemExit("Tara decoration call not found. No changes written.")

s = s.replace(
    old,
    old + '\n["Aarav","Mintu","Meera","Tara"].forEach((n,i)=>finishFirstTenCharacter(heroes[i],n));',
    1
)

old = 'decorateCharacter(h,c[0]);\n h.root.position.z=z;'
if old not in s:
    raise SystemExit("Extra character decoration point not found. No changes written.")

s = s.replace(
    old,
    'decorateCharacter(h,c[0]);\n finishFirstTenCharacter(h,c[0]);\n h.root.position.z=z;',
    1
)

p.write_text(s)

print("FIRST 10 FINISHING PATCH APPLIED")
print("Duplicate blocks removed:", removed)
print("10 individual size profiles and front/back insignia added.")

from pathlib import Path
import re

p = Path("js/main.js")
s = p.read_text()

start = "function decorateStarterCharacter(h,name){"
end = "function decorateCharacter(h,name){"

if start not in s or end not in s:
    raise SystemExit("ERROR: Character design function nahi mila.")

design = r'''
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
   sphere(x,-.70,.15,.14,.09,.23,"#173c60");
   box(x,-.64,.27,.16,.045,.035,gold);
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
   sphere(x,-.70,.14,.14,.09,.22,"#334b60");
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
   sphere(x,-.70,.15,.14,.09,.22,"#399d70");
   sphere(x,-.68,.30,.045,.035,.025,"#ffe18a");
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
   sphere(x,-.70,.15,.14,.085,.21,"#bd5598");
   sphere(x,-.68,.30,.045,.03,.025,gold);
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
   sphere(x,-.70,.15,.15,.10,.24,"#252d42");
   box(x,-.65,.29,.15,.04,.035,gold);
  }
 }
}
'''

pattern = re.compile(
    r'function decorateStarterCharacter\(h,name\)\s*\{.*?\n\}\s*(?=function decorateCharacter\(h,name\)\{)',
    re.S
)
s2, count = pattern.subn(design + "\n", s, count=1)
if count != 1:
    raise SystemExit("ERROR: Purana design function replace nahi hua.")

# Ensure the first four characters have their new names and designs.
needle = 'const extraCharacters=['
if 'decorateStarterCharacter(heroes[0],"Aarav")' not in s2:
    addition = '''
heroes[0].name="Aarav";
heroes[1].name="Mintu";
heroes[2].name="Meera";
heroes[3].name="Tara";
decorateStarterCharacter(heroes[0],"Aarav");
decorateStarterCharacter(heroes[1],"Mintu");
decorateStarterCharacter(heroes[2],"Meera");
decorateStarterCharacter(heroes[3],"Tara");

'''
    if needle not in s2:
        raise SystemExit("ERROR: extraCharacters list nahi mili.")
    s2 = s2.replace(needle, addition + needle, 1)

# Ensure Arjun gets the new warrior design.
if 'decorateStarterCharacter(h,"Arjun")' not in s2:
    target = "decorateCharacter(h,c[0]);"
    if target not in s2:
        raise SystemExit("ERROR: Character creation loop nahi mila.")
    s2 = s2.replace(
        target,
        'if(c[0]==="Arjun") decorateStarterCharacter(h,"Arjun");\n '+target,
        1
    )

p.write_text(s2)
print("PREMIUM 3D CHARACTER REDESIGN APPLIED")

from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

marker = "\n}\n\nfunction decorateCharacter(h,name){"
if marker not in s:
    raise SystemExit("ERROR: Function boundary missing. No changes made.")

designs = r'''
 // ANAYA - Nature Explorer
 if(name==="Anaya"){
  h.root.scale.set(1.04,1.06,1.02);
  for(let i=0;i<5;i++)
   sphere(.43,1.20-i*.14,-.08,.105,.16,.12,"#174a78");
  sphere(.43,.48,-.08,.12,.15,.12,"#174a78");
  box(0,1.39,.37,.78,.055,.04,"#f4b942");
  for(let i=0;i<3;i++){
   const leaf=sphere(-.48+i*.07,1.35,.12,.055,.12,.035,"#48a66a");
   leaf.rotation.z=-.55;
  }
  box(0,-.12,.27,.61,.48,.10,"#286b83");
  box(-.18,-.13,.34,.045,.40,.025,"#e9c46a");
  box(.18,-.13,.34,.045,.40,.025,"#e9c46a");
  box(0,-.43,.29,.58,.08,.07,"#174a78");
  box(-.43,-.29,-.13,.22,.29,.17,"#b87942");
  box(-.43,-.27,-.035,.15,.10,.025,"#f4d58d");
  for(const x of [-.23,.23]){
   box(x,-.38,.32,.15,.14,.055,"#d5a45b");
   sphere(x,-.70,.15,.14,.09,.23,"#31566a");
  }
  ring(0,-.16,.39,.075,.018,"#f4d58d");
  sphere(0,-.16,.405,.035,.035,.02,"#e76f51");
 }

 // ROHAN - Young Musician
 if(name==="Rohan"){
  h.root.scale.set(1.03,1.02,1.03);
  for(let i=0;i<5;i++){
   const q=cone(-.30+i*.14,1.48+(i%2)*.035,.12,.105,.24,
    i%2?"#244c42":"#382d25");
   q.rotation.z=.45;
  }
  const band=ring(0,1.30,-.025,.40,.045,"#202a36");
  band.scale.y=1.15;
  for(const x of [-.40,.40]){
   sphere(x,1.03,.08,.10,.15,.10,"#273849");
   sphere(x,1.03,.15,.065,.105,.035,"#43aa8b");
  }
  box(0,-.12,.27,.67,.48,.12,"#263b4b");
  box(0,-.12,.345,.25,.44,.035,"#43aa8b");
  box(-.22,-.39,.34,.16,.13,.05,"#d9a441");
  box(.22,-.39,.34,.16,.13,.05,"#d9a441");
  sphere(-.48,-.30,.28,.19,.25,.075,"#b66b35");
  sphere(-.48,-.30,.36,.10,.13,.025,"#f0c36a");
  box(-.30,-.10,.32,.10,.48,.065,"#65432e");
  box(-.30,.15,.35,.14,.10,.045,"#d8bd87");
  for(let i=0;i<3;i++)
   box(-.34+i*.035,-.08,.36,.008,.42,.008,"#eee4c9");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.16,.15,.085,.24,"#e8eee9");
   box(x,-.67,.32,.12,.025,.025,"#43aa8b");
  }
 }

 // KIARA - Royal Princess
 if(name==="Kiara"){
  h.root.scale.set(1.04,1.08,1.04);
  sphere(0,1.55,-.06,.20,.19,.17,"#6a356e");
  for(const x of [-.48,.48]){
   sphere(x,1.00,.015,.105,.34,.12,"#6a356e");
   sphere(x*.94,.76,.035,.09,.16,.11,"#8b4b87");
  }
  box(0,1.53,.22,.48,.045,.035,"#f5c84c");
  for(let i=0;i<3;i++){
   const x=(i-1)*.16;
   cone(x,1.66,.21,.055,.17,"#f5c84c");
  }
  sphere(0,1.57,.26,.065,.065,.035,"#e85d91");
  const gown=new THREE.Mesh(
   new THREE.CylinderGeometry(.30,.61,.48,32),mat("#f3c94f"));
  gown.position.set(0,-.43,0);gown.castShadow=true;b.add(gown);
  const overskirt=new THREE.Mesh(
   new THREE.CylinderGeometry(.25,.49,.25,32),mat("#fff0b8"));
  overskirt.position.set(0,-.37,.025);
  overskirt.castShadow=true;b.add(overskirt);
  for(const x of [-.44,.44]){
   sphere(x,.02,.02,.18,.18,.17,"#fff0b8");
   sphere(x,.02,.13,.10,.11,.06,"#e8ad45");
  }
  box(0,-.25,.30,.58,.075,.07,"#d49a30");
  sphere(0,-.25,.35,.085,.08,.04,"#e85d91");
  ring(0,.36,.07,.18,.02,"#f5c84c");
  sphere(0,.16,.32,.06,.075,.035,"#e85d91");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.16,.14,.085,.22,"#a94d83");
   sphere(x,-.67,.30,.045,.035,.025,"#f5c84c");
  }
 }

 // ZAYAN - Shadow Ninja
 if(name==="Zayan"){
  h.root.scale.set(1.06,1.05,1.04);
  sphere(0,1.17,-.12,.53,.59,.30,"#171525");
  cone(0,1.66,-.05,.28,.36,"#29223e");
  box(0,.78,.43,.52,.20,.075,"#242039");
  for(const x of [-.22,.22])
   sphere(x,1.00,.49,.075,.035,.025,"#a58cff");
  box(0,-.12,.27,.65,.49,.12,"#302744");
  box(0,-.17,.35,.13,.40,.045,"#7150a1");
  const sash=box(0,-.08,.40,.72,.075,.035,"#a58cff");
  sash.rotation.z=-.45;
  for(const x of [-.43,.43]){
   sphere(x,.04,.03,.18,.17,.15,"#29223e");
   box(x,-.25,.16,.13,.23,.12,"#51426d");
  }
  box(0,-.47,.04,.70,.10,.38,"#171525");
  sphere(0,-.47,.25,.07,.07,.035,"#a58cff");
  for(const x of [-.17,.17]){
   box(x,-.60,.10,.16,.12,.16,"#342b4a");
   sphere(x,-.70,.16,.14,.085,.22,"#201b30");
  }
  const cloth=box(0,-.13,-.28,.47,.55,.045,"#211b34");
  cloth.rotation.x=-.10;
 }

 // LUMA - Magical Fairy
 if(name==="Luma"){
  h.root.scale.set(1.02,1.08,1.02);
  for(const x of [-.28,.28]){
   const stem=cone(x,1.67,-.015,.045,.28,"#f4a7d8");
   stem.rotation.z=x>0?-.35:.35;
   sphere(x*1.25,1.79,.01,.075,.075,.055,"#ffe6fb");
  }
  for(const side of [-1,1]){
   const upper=sphere(side*.48,.28,-.25,.30,.43,.045,
    side<0?"#a8e8f0":"#e8b9f4");
   upper.rotation.z=side*.42;
   const lower=sphere(side*.49,-.16,-.24,.23,.31,.04,
    side<0?"#d7f5f3":"#f6d4ef");
   lower.rotation.z=-side*.35;
   const vein=box(side*.49,.10,-.19,.025,.48,.025,"#fff1ff");
   vein.rotation.z=side*.40;
  }
  box(0,-.12,.28,.42,.40,.10,"#c28de5");
  sphere(0,.02,.35,.11,.12,.04,"#fff0ff");
  const skirt=new THREE.Mesh(
   new THREE.CylinderGeometry(.26,.52,.38,32),mat("#b8a1ff"));
  skirt.position.set(0,-.44,0);skirt.castShadow=true;b.add(skirt);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   const petal=sphere(Math.sin(a)*.34,-.44,Math.cos(a)*.30,
    .11,.17,.045,i%2?"#f4a7d8":"#e9d5ff");
   petal.rotation.y=a;
  }
  ring(0,-.23,.03,.25,.025,"#f5d6ff");
  sphere(0,-.23,.32,.075,.09,.04,"#fff0a8");
  sphere(0,1.60,.15,.07,.08,.04,"#a8e8f0");
  for(const x of [-.17,.17]){
   sphere(x,-.70,.15,.12,.08,.20,"#d7b7fa");
   sphere(x,-.68,.28,.04,.04,.025,"#fff0a8");
  }
 }
'''

s = s.replace(marker, "\n" + designs + marker, 1)

old = 'if(c[0]==="Arjun") decorateStarterCharacter(h,"Arjun");'
new = 'if(["Arjun","Anaya","Rohan","Kiara","Zayan","Luma"].includes(c[0])) decorateStarterCharacter(h,c[0]);'

if old not in s:
    raise SystemExit("ERROR: Character creation line missing. No changes made.")

s = s.replace(old, new, 1)
p.write_text(s)
print("NEXT 5 ROLE-BASED DESIGNS ADDED")

from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

marker = "function decorateCharacter(h,name){"

if "function decorateStarterCharacter(h,name){" not in s:
    code = r'''
function decorateStarterCharacter(h,name){
 const b=h.body;
 const M=c=>new THREE.MeshToonMaterial({color:c});

 function add(g,c,x,y,z,sx=1,sy=1,sz=1){
  const o=new THREE.Mesh(g,M(c));
  o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);
  o.castShadow=true;
  o.receiveShadow=true;
  b.add(o);
  return o;
 }
 function ball(x,y,z,sx,sy,sz,c){
  return add(new THREE.SphereGeometry(1,24,16),c,x,y,z,sx,sy,sz);
 }
 function box(x,y,z,w,ht,d,c){
  return add(new THREE.BoxGeometry(w,ht,d),c,x,y,z,w,ht,d);
 }
 const gold="#ffd166", dark="#25243a";

 if(name==="Aarav"){
  h.base.shirt="#16a6b5";
  ball(0,1.52,-.02,.12,.16,.12,"#16a6b5");
  ball(-.16,1.48,-.02,.12,.18,.12,"#16a6b5");
  ball(.16,1.48,-.02,.12,.18,.12,"#16a6b5");
  box(0,.72,.02,.58,.18,.12,"#ffd166");
  box(0,.95,.23,.12,.32,.06,"#e63946");
  box(0,.48,-.18,.55,.12,.08,"#e63946");
  ball(-.31,.85,0,.13,.15,.13,gold);
  ball(.31,.85,0,.13,.15,.13,gold);
 }else if(name==="Mintu"){
  h.base.shirt="#45a66b";
  ball(-.28,1.55,.02,.11,.11,.11,"#45a66b");
  ball(.28,1.55,.02,.11,.11,.11,"#45a66b");
  ball(0,1.68,-.03,.27,.09,.17,"#45a66b");
  ball(-.16,1.25,.24,.10,.10,.06,gold);
  ball(.16,1.25,.24,.10,.10,.06,gold);
  box(0,.58,-.23,.48,.34,.12,"#334b60");
  box(0,.37,.03,.52,.10,.34,gold);
 }else if(name==="Meera"){
  h.base.shirt="#37996b";
  for(let i=0;i<5;i++){
   let x=(i-2)*.13;
   let leaf=ball(x,1.66,-.02,.07,.17,.055,"#71c878");
   leaf.rotation.z=-x*2;
  }
  ball(-.30,1.25,.04,.08,.08,.06,"#ff8fbd");
  ball(.30,1.25,.04,.08,.08,.06,"#ff8fbd");
  box(0,.47,-.02,.72,.20,.42,"#4bbd83");
  ball(0,1.02,.24,.08,.08,.05,gold);
 }else if(name==="Tara"){
  h.base.shirt="#e77bb5";
  ball(-.32,1.38,-.02,.14,.27,.13,"#e77bb5");
  ball(.32,1.38,-.02,.14,.27,.13,"#e77bb5");
  const crown=add(new THREE.ConeGeometry(.22,.28,5),gold,0,1.75,-.02);
  crown.rotation.y=.5;
  ball(-.15,1.76,.05,.055,.055,.055,"#ff5c93");
  ball(.15,1.76,.05,.055,.055,.055,"#ff5c93");
  box(0,.48,-.02,.70,.20,.42,"#f5a0cf");
  ball(0,1.02,.24,.09,.09,.05,gold);
 }else if(name==="Arjun"){
  h.base.shirt="#b52d39";
  box(0,.75,.23,.38,.22,.06,"#aebbc5");
  box(0,.76,.27,.12,.12,.03,gold);
  ball(-.31,.85,.02,.15,.17,.14,"#aebbc5");
  ball(.31,.85,.02,.15,.17,.14,"#aebbc5");
  box(0,.43,-.18,.56,.12,.08,"#b52d39");
  ball(0,1.65,-.03,.23,.07,.12,gold);
 }
}
'''
    if marker not in s:
        raise SystemExit("ERROR: decorateCharacter marker nahi mila.")
    s = s.replace(marker,code+"\n"+marker,1)

needle = "const extraCharacters=["
if 'decorateStarterCharacter(heroes[0],"Aarav")' not in s:
    if needle not in s:
        raise SystemExit("ERROR: extraCharacters list nahi mili.")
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
    s=s.replace(needle,addition+needle,1)

loop = "decorateCharacter(h,c[0]);"
if 'decorateStarterCharacter(h,"Arjun")' not in s:
    if loop not in s:
        raise SystemExit("ERROR: extra character decoration line nahi mili.")
    s=s.replace(loop,'if(c[0]==="Arjun") decorateStarterCharacter(h,"Arjun");\n '+loop,1)

p.write_text(s)
print("BATCH 1 DESIGN PATCH APPLIED")

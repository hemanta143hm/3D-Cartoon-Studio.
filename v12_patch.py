
from pathlib import Path

p = Path("js/main.js")
s = p.read_text()

def replace_once(old, new, label):
    global s
    count = s.count(old)
    if count != 1:
        raise SystemExit(f"STOP: {label} expected once, found {count}. No file written.")
    s = s.replace(old, new, 1)

old_arms = ''' const arms=[group(body,-.39,.02,0),group(body,.39,.02,0)];

 arms.forEach((a,i)=>{
  const side=i===0?-1:1;
  ball(a,0,-.025,0,.145,.16,.145,shirt,"shirt");

  const sleeve=capsule(a,0,-.25,0,.105,.26,shirt,"shirt");
  sleeve.rotation.z=side*.08;

  part(a,new THREE.CylinderGeometry(.105,.105,.065,18),
   skin,0,-.42,0,"skin");

  ball(a,0,-.53,.015,.12,.13,.11,skin,"skin");

  for(let f=0;f<3;f++){
   ball(a,(f-1)*.052,-.625,.075,.026,.060,.026,skin,"skin");
  }
 });'''

new_arms = ''' const arms=[],elbows=[],wrists=[];

 for(let i=0;i<2;i++){
  const side=i===0?-1:1;
  const shoulder=group(body,side*.39,.02,0);
  arms.push(shoulder);

  ball(shoulder,0,-.07,0,.13,.14,.13,shirt,"shirt");
  const sleeve=capsule(shoulder,0,-.21,0,.095,.17,shirt,"shirt");
  sleeve.rotation.z=side*.08;

  const elbow=group(shoulder,0,-.34,0);
  elbows.push(elbow);
  ball(elbow,0,0,0,.083,.083,.083,skin,"skin");
  capsule(elbow,0,-.13,0,.075,.15,skin,"skin");

  const wrist=group(elbow,0,-.27,0);
  wrists.push(wrist);
  ball(wrist,0,-.055,.015,.09,.105,.085,skin,"skin");

  for(let f=0;f<4;f++){
   const finger=group(wrist,(f-1.5)*.043,-.13,.055);
   capsule(finger,0,-.035,0,.019,.045,skin,"skin");
  }
  const thumb=ball(wrist,side*.09,-.075,.075,.035,.07,.035,skin,"skin");
  thumb.rotation.z=-side*.45;
 }'''

old_legs = ''' const legs=[group(root,-.17,.66,0),group(root,.17,.66,0)];

 legs.forEach(l=>{
  if(girl){
   capsule(l,0,-.20,0,.105,.29,"#f6a9c4");
   ball(l,0,-.42,.01,.11,.10,.12,"#f6a9c4");
   ball(l,0,-.54,.12,.16,.085,.24,"#f7e8f0");
   ball(l,0,-.51,.30,.105,.035,.045,"#f4a8c5");
  }else{
   capsule(l,0,-.22,0,.12,.34,"#3d527d");
   ball(l,0,-.43,.01,.12,.10,.12,"#3d527d");
   ball(l,0,-.55,.12,.17,.09,.25,"#34405b");
   ball(l,0,-.52,.30,.11,.035,.045,"#d5e4f5");
  }
 });'''

new_legs = ''' const legs=[],knees=[],ankles=[];

 for(let i=0;i<2;i++){
  const side=i===0?-1:1;
  const hip=group(root,side*.17,.66,0);
  legs.push(hip);

  const pants=girl?"#f6a9c4":"#3d527d";
  const shoes=girl?"#f7e8f0":"#34405b";

  capsule(hip,0,-.16,0,.105,.22,pants);
  ball(hip,0,-.32,0,.105,.075,.105,pants);

  const knee=group(hip,0,-.34,0);
  knees.push(knee);
  ball(knee,0,0,0,.085,.085,.085,pants);
  capsule(knee,0,-.14,0,.082,.16,pants);

  const ankle=group(knee,0,-.29,0);
  ankles.push(ankle);
  ball(ankle,0,0,0,.075,.075,.075,pants);
  ball(ankle,0,-.035,.105,.145,.085,.22,shoes);
  ball(ankle,0,-.015,.275,.095,.03,.045,girl?"#f4a8c5":"#d5e4f5");
 }'''

replace_once(old_arms, new_arms, "arm rig")
replace_once(old_legs, new_legs, "leg rig")

replace_once(
'''  arms,legs,action:"idle",t:0,emotion:"happy",''',
'''  arms,elbows,wrists,legs,knees,ankles,
  action:"idle",t:0,emotion:"happy",''',
"hero rig return"
)

replace_once(
'''h.legs.forEach(l=>l.rotation.set(0,0,0));h.arms.forEach(a=>a.rotation.set(0,0,0));h.body.rotation.set(0,0,0);''',
'''h.legs.forEach(l=>l.rotation.set(0,0,0));
h.knees.forEach(l=>l.rotation.set(0,0,0));
h.ankles.forEach(l=>l.rotation.set(0,0,0));
h.arms.forEach(a=>a.rotation.set(0,0,0));
h.elbows.forEach(a=>a.rotation.set(0,0,0));
h.wrists.forEach(a=>a.rotation.set(0,0,0));
h.body.rotation.set(0,0,0);''',
"joint reset"
)

replace_once(
'''if(walking){h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*speed+j*Math.PI)*.62);h.arms.forEach((a,j)=>a.rotation.x=-Math.sin(t*speed+j*Math.PI)*.48);h.root.position.y=Math.abs(Math.sin(t*speed))*.08}''',
'''if(walking){
 const stride=t*speed;
 h.legs.forEach((l,j)=>{
  const phase=stride+j*Math.PI;
  const swing=Math.sin(phase);
  l.rotation.x=swing*(h.action==="run"?.78:.55);
  h.knees[j].rotation.x=Math.max(0,-swing)*(h.action==="run"?1.05:.72);
  h.ankles[j].rotation.x=-h.knees[j].rotation.x*.32-swing*.12;
 });
 h.arms.forEach((a,j)=>{
  const swing=Math.sin(stride+j*Math.PI);
  a.rotation.x=-swing*(h.action==="run"?.72:.48);
  h.elbows[j].rotation.x=Math.max(0,swing)*.35;
  h.wrists[j].rotation.z=Math.sin(stride+j*Math.PI)*.08;
 });
 h.body.rotation.x=h.action==="run"?.10:.035;
 h.root.position.y=Math.abs(Math.sin(stride))*(h.action==="run"?.13:.07);
}''',
"walking animation"
)

replace_once(
'''else if(h.action==="dance"){h.root.rotation.y=Math.sin(t*7)*.5;h.arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*(1.1+Math.sin(t*8)*.2));h.legs.forEach((l,j)=>l.rotation.x=Math.sin(t*8+j*Math.PI)*.45);h.root.position.y=Math.abs(Math.sin(t*9))*.2}''',
'''else if(h.action==="dance"){
 h.root.rotation.y=Math.sin(t*3.5)*.38;
 h.body.rotation.z=Math.sin(t*7)*.09;
 h.arms.forEach((a,j)=>{
  a.rotation.z=(j?1:-1)*(1.0+Math.sin(t*8)*.22);
  a.rotation.x=Math.sin(t*6+j*Math.PI)*.35;
  h.elbows[j].rotation.x=-.35+Math.sin(t*8+j*Math.PI)*.25;
 });
 h.legs.forEach((l,j)=>{
  l.rotation.x=Math.sin(t*8+j*Math.PI)*.48;
  h.knees[j].rotation.x=Math.max(0,Math.sin(t*8+j*Math.PI))*.65;
 });
 h.root.position.y=Math.abs(Math.sin(t*8))*.14;
}''',
"dance animation"
)

p.write_text(s)
print("V12 joint rig and animation patch applied.")

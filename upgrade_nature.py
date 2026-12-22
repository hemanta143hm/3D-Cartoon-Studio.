from pathlib import Path
from datetime import datetime
import shutil

p = Path("js/main.js")
src = p.read_text()

start = src.find("function updateVillageNature(dt,now){")
end = src.find("function randNature(a,b)", start)

if start < 0 or end < 0:
    raise SystemExit("STOP: Function boundaries nahi mile. File unchanged.")

new_function = r'''function updateVillageNature(dt,now){
 const root=scene?.userData?.worlds?.village;
 if(!root)return;
 const data=root.userData;
 if(!data.natureActors)return;

 dt=Math.min(Math.max(dt,0),.05);
 const t=now*.001;

 (data.naturePlants||[]).forEach(p=>{
  p.root.rotation.z=Math.sin(t*1.7+p.phase)*p.amount;
  p.root.rotation.x=Math.sin(t*1.15+p.phase*1.4)*p.amount*.22;
 });

 const perches=data.natureTreePerches||[];

 (data.natureActors||[]).forEach(a=>{
  if(a._natureTimer===undefined){
   a._natureTimer=randNature(.5,3);
   a._naturePause=0;
   a._natureMoving=false;
  }

  a.phase+=dt;
  a._natureTimer-=dt;

  if(a._naturePause>0){
   a._naturePause-=dt;
   a._natureMoving=false;
  }else if(a._natureTimer<=0){
   const monkey=a.kind==="monkey";
   const climb=monkey&&perches.length>0&&Math.random()<.62;

   if(climb){
    const perch=perches[Math.floor(Math.random()*perches.length)];
    a.target.set(perch.x+randNature(-.35,.35),
     Math.max(1.2,perch.y-.45),perch.z+randNature(-.35,.35));
   }else{
    const spot=randomVillageNatureSpot(true);
    a.target.set(spot.x,0,spot.z);
   }

   a._natureMoving=true;
   a._natureTimer=randNature(3,7);
  }

  const dx=a.target.x-a.root.position.x;
  const dy=a.target.y-a.root.position.y;
  const dz=a.target.z-a.root.position.z;
  const distance=Math.hypot(dx,dy,dz);
  const speed=a.kind==="monkey"?2.15:1.8;

  if(a._natureMoving&&distance>.12){
   const step=Math.min(distance,speed*dt);
   a.root.position.x+=dx/distance*step;
   a.root.position.y+=dy/distance*step;
   a.root.position.z+=dz/distance*step;
   if(Math.abs(dx)+Math.abs(dz)>.01)a.root.rotation.y=Math.atan2(dx,dz);
  }else if(a._natureMoving&&distance<=.12){
   a.root.position.copy(a.target);
   a._natureMoving=false;
   a._naturePause=randNature(1.5,4.5);
   a._natureTimer=randNature(2,5);
  }

  const moving=a._natureMoving&&distance>.15;
  const gait=Math.sin(a.phase*(a.kind==="monkey"?9:7));
  a.legs.forEach((leg,j)=>{
   leg.rotation.x=moving?gait*(j===0?1:-1)*.58:0;
  });

  if(a.kind==="monkey"){
   a.tail.rotation.x=.3+.22*Math.sin(a.phase*2.8);
   a.tail.rotation.z=Math.sin(a.phase*2)*.12;
  }else{
   a.tail.rotation.x=-.25+.18*Math.sin(a.phase*4);
  }

  if(!moving&&a.root.position.y>0){
   a.root.position.y=Math.max(0,a.root.position.y-dt*.12);
  }
 });

 (data.natureButterflies||[]).forEach(b=>{
  b.phase+=dt;
  b.timer-=dt;

  if(b.timer<=0){
   const spot=randomVillageNatureSpot(false);
   b.target.set(spot.x,randNature(1,2.6),spot.z);
   b.timer=randNature(2.5,6);
  }

  const dx=b.target.x-b.root.position.x;
  const dy=b.target.y-b.root.position.y;
  const dz=b.target.z-b.root.position.z;
  const distance=Math.hypot(dx,dy,dz);
  const step=Math.min(distance,b.speed*dt);

  if(distance>.08){
   b.root.position.x+=dx/distance*step;
   b.root.position.y+=dy/distance*step;
   b.root.position.z+=dz/distance*step;
   b.root.rotation.y=Math.atan2(dx,dz);
  }

  b.root.position.y+=Math.sin(b.phase*3.2)*dt*.12;
  b.wings.forEach(w=>{
   w.pivot.rotation.z=w.side*Math.sin(b.phase*15)*.78;
  });
 });

 (data.natureBirds||[]).forEach(b=>{
  b.phase+=dt;
  b.timer-=dt;

  if(b.timer<=0&&b.state!=="fly"){
   if(perches.length&&Math.random()<.78){
    const perch=perches[Math.floor(Math.random()*perches.length)];
    b.target.set(perch.x+randNature(-.3,.3),perch.y,
     perch.z+randNature(-.3,.3));
    b.landType="tree";
   }else{
    const spot=randomVillageNatureSpot(true);
    b.target.set(spot.x,.24,spot.z);
    b.landType="ground";
   }
   b.state="fly";
   b.timer=randNature(5,11);
  }

  if(b.state==="fly"){
   const dx=b.target.x-b.root.position.x;
   const dy=b.target.y-b.root.position.y;
   const dz=b.target.z-b.root.position.z;
   const distance=Math.hypot(dx,dy,dz);
   const step=Math.min(distance,b.speed*dt);

   if(distance>.12){
    b.root.position.x+=dx/distance*step;
    b.root.position.y+=dy/distance*step;
    b.root.position.z+=dz/distance*step;
    b.root.rotation.y=Math.atan2(dx,dz);
   }else{
    b.root.position.copy(b.target);
    b.state=b.landType==="tree"?"tree":"ground";
    b.timer=randNature(4,12);
   }
  }

  const flying=b.state==="fly";
  const flap=Math.sin(b.phase*15);
  b.wings.forEach(w=>{
   w.pivot.rotation.z=w.side*(flying?flap*.85:0);
  });

  if(flying)b.root.position.y+=Math.sin(b.phase*4)*dt*.09;
 });
}
'''

backup = p.with_name(p.name + ".bak-nature-upgrade-" +
                      datetime.now().strftime("%Y%m%d-%H%M%S"))
shutil.copy2(p, backup)
p.write_text(src[:start] + new_function + src[end:])

print("NATURE ANIMATION UPGRADE APPLIED")
print("Backup:", backup)

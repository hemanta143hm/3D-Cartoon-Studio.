from pathlib import Path
from datetime import datetime
import shutil
import re

p = Path("js/main.js")
src = p.read_text()

if "function createSkySystem()" in src:
    raise SystemExit("STOP: Sky system already exists. Duplicate patch nahi lagaya.")

backup = p.with_name(
    p.name + ".bak-sun-clouds-" + datetime.now().strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)

# Create visible sun and animated clouds.
sky_code = r'''
function createSkySystem(){
 const skyGroup=new THREE.Group();
 skyGroup.name="animated-sky-system";
 scene.add(skyGroup);

 const sunMaterial=new THREE.MeshBasicMaterial({
  color:"#fff1a6",
  toneMapped:false
 });
 const sunVisual=new THREE.Mesh(
  new THREE.SphereGeometry(7,32,24),
  sunMaterial
 );
 sunVisual.name="visible-cartoon-sun";
 sunVisual.renderOrder=2;
 skyGroup.add(sunVisual);

 const clouds=[];
 const cloudColors=["#ffffff","#f4f7fa","#e8eef5"];

 for(let i=0;i<13;i++){
  const cloud=new THREE.Group();
  const material=new THREE.MeshStandardMaterial({
   color:cloudColors[i%cloudColors.length],
   roughness:1,
   metalness:0
  });

  const puffCount=5+Math.floor(Math.random()*3);
  for(let j=0;j<puffCount;j++){
   const puff=new THREE.Mesh(
    new THREE.SphereGeometry(1,14,10),
    material
   );
   const angle=(j/puffCount)*Math.PI*2;
   puff.position.set(
    Math.cos(angle)*2.8,
    Math.sin(angle)*.65,
    Math.sin(angle)*1.8
   );
   const scale=.8+Math.random()*.8;
   puff.scale.set(scale,scale*.65,scale*.8);
   puff.castShadow=false;
   puff.receiveShadow=false;
   cloud.add(puff);
  }

  const size=.8+Math.random()*.9;
  cloud.scale.set(size,size,size);
  cloud.position.set(
   -170+Math.random()*340,
   58+Math.random()*35,
   -145+Math.random()*290
  );
  cloud.userData.speed=2+Math.random()*5;
  cloud.userData.material=material;
  cloud.userData.phase=Math.random()*Math.PI*2;
  skyGroup.add(cloud);
  clouds.push(cloud);
 }

 scene.userData.skySystem={
  group:skyGroup,
  sunVisual,
  clouds
 };
}

function updateSkyClouds(dt,now){
 const sky=scene.userData.skySystem;
 if(!sky)return;

 sky.clouds.forEach((cloud,i)=>{
  cloud.position.x+=cloud.userData.speed*dt;
  cloud.position.z+=Math.sin(now*.00012+cloud.userData.phase)*.35*dt;
  cloud.position.y+=Math.sin(now*.0003+cloud.userData.phase)*.12*dt;

  if(cloud.position.x>185){
   cloud.position.x=-185;
   cloud.position.z=-145+Math.random()*290;
  }
 });
}
'''

anchor = "function applySunTime(value){"
if src.count(anchor) != 1:
    raise SystemExit("STOP: applySunTime anchor unique nahi mila.")

src = src.replace(anchor, sky_code + "\n" + anchor, 1)

# Replace existing sunlight function, keeping the same slider.
start = src.index("function applySunTime(value){")
end = src.index("\nfunction setWorld(w)", start)

new_function = r'''
function applySunTime(value){
 const level=THREE.MathUtils.clamp(value,0,100)/100;
 const sun=scene.userData.sunLight;
 const hemi=scene.userData.hemiLight;
 if(!sun||!hemi)return;

 // One complete sun journey:
 // Night -> sunrise on east -> daytime -> sunset on west -> night.
 const angle=-Math.PI/2+level*Math.PI*2;
 const elevation=Math.sin(angle);
 const eastWest=Math.cos(angle);

 const sunX=eastWest*125;
 const sunY=12+elevation*78;
 const sunZ=-37;

 sun.position.set(sunX,sunY,sunZ);
 sun.target.position.set(0,0,0);
 if(!sun.target.parent)scene.add(sun.target);
 sun.target.updateMatrixWorld();

 const daylight=THREE.MathUtils.smoothstep(elevation,-.12,.28);
 const horizon=1-THREE.MathUtils.smoothstep(Math.abs(elevation),.05,.65);

 const night=new THREE.Color("#101b35");
 const dawn=new THREE.Color("#e99b70");
 const day=new THREE.Color("#94c9ee");
 const skyColor=night.clone().lerp(dawn,THREE.MathUtils.clamp((elevation+.15)*1.7,0,1));
 skyColor.lerp(day,daylight*.85);

 scene.background.copy(skyColor);

 if(scene.fog){
  const fogColor=new THREE.Color("#263047").lerp(
   new THREE.Color("#d99b7b"),daylight
  ).lerp(day,daylight*.65);
  scene.fog.color.copy(fogColor);
 }

 sun.intensity=.04+2.65*daylight;
 sun.color.set(
  horizon>.35 ? "#ffbd83" : "#fff0d5"
 );
 sun.castShadow=true;

 hemi.intensity=.22+1.8*daylight;
 hemi.color.set(daylight<.2?"#8290b8":"#eaf7ff");
 hemi.groundColor.set(daylight<.2?"#30364b":"#68794c");

 const sky=scene.userData.skySystem;
 if(sky){
  sky.sunVisual.position.set(sunX,sunY,sunZ);
  sky.sunVisual.visible=elevation>-.12;
  sky.sunVisual.material.color.set(
   horizon>.35?"#ffb56f":"#fff1a6"
  );

  sky.clouds.forEach(cloud=>{
   const cloudColor=new THREE.Color("#ffffff");
   cloudColor.lerp(new THREE.Color("#e7a58a"),horizon*.65);
   cloudColor.lerp(new THREE.Color("#59647e"),1-daylight);
   cloud.userData.material.color.copy(cloudColor);
  });
 }

 // Existing village lamps follow the same day/night value.
 const village=scene.userData.worlds?.village;
 const nightFactor=1-daylight;
 (village?.userData?.villageLamps||[]).forEach(({light,glow})=>{
  light.intensity=nightFactor*1.25;
  if(glow.material?.emissive){
   glow.material.emissiveIntensity=nightFactor*1.35;
  }
 });

 const label=$("sunTimeLabel");
 if(label){
  label.textContent=
   level<.12||level>.88?"Night":
   level<.34?"Sunrise":
   level<.66?"Day":
   "Sunset";
 }
}
'''

src = src[:start] + new_function + src[end:]

# Create the sky system once, after world creation.
world_anchor = (
 "scene.userData.worlds={village:buildWorld(\"village\"),"
 "city:buildWorld(\"city\"),beach:buildWorld(\"beach\")};"
)
if src.count(world_anchor) != 1:
    raise SystemExit("STOP: World creation anchor unique nahi mila.")

src = src.replace(
 world_anchor,
 world_anchor + "\ncreateSkySystem();",
 1
)

# Animate clouds from the existing animation loop.
anim_anchor = "function animate(){requestAnimationFrame(animate);"
if src.count(anim_anchor) != 1:
    raise SystemExit("STOP: Animation loop anchor unique nahi mila.")

src = src.replace(
 anim_anchor,
 anim_anchor + "updateSkyClouds(dt,now);",
 1
)

p.write_text(src)

print("SUN + CLOUD SYSTEM ADDED")
print("Sunrise: East side")
print("Sunset: West mountain side")
print("Moving clouds: 13")
print("Existing Day/Night slider: Reused")
print("Backup:", backup)

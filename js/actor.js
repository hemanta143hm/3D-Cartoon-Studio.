// AI camera shots, smoother body movement, clearly visible lip-sync, and a map survey for the AI.
(()=>{
const poses=new WeakMap();let speaker=null,T;
const baseGuide=window.EPISODE_GUIDE||'';
const read=()=>{try{const w=window.studio?.world||'';return(localStorage.getItem('survey')||'').split('\\n').filter(x=>x.startsWith(w+':')).join('\\n')}catch(e){return''}};
const guide=()=>{window.EPISODE_GUIDE=baseGuide+`\nYOU control the camera. In every scene add "shots":[{"at":0..1,"angle":degrees around the subject 0..360,"height":2..50,"distance":6..80,"on":actor id or null for the whole group}] with 2-4 shots. Use close (distance 8-12, height 5) for the speaker.`+(read()?`\nCOMPLETE ACTIVE MAP SURVEY: map boundaries, 4x4 area grid, object names and exact world coordinates are listed below. Understand the WHOLE map, not only its centre. Plan scenes in different occupied grid areas, travel between distant locations when the story requires it, and never remain confined to one small area. Never place actors or cameras inside scanned solid objects:\n${read()}`:'')};
guide();
function smooth(h){if(!h.arms)return;const joints=[...h.arms,...(h.elbows||[]),...(h.legs||[]),...(h.knees||[]),h.head,h.body].filter(Boolean);let old=poses.get(h);
 joints.forEach((j,i)=>{if(old?.[i]!==undefined)j.rotation.x=old[i]+(j.rotation.x-old[i])*.3});poses.set(h,joints.map(j=>j.rotation.x))}
function lips(h,now){const m=h.mouth;if(!m)return;m.userData.base??={x:m.scale.x,z:m.scale.z};const b=m.userData.base;
 if(h.talkUntil>now)speaker=h;
 const talking=h.talkUntil>now||(window.speaking&&speaker===h);
 if(!talking){m.scale.x=b.x;m.scale.z=b.z;return}
 const level=window.mouthLevel!==undefined?Math.min(1,(window.mouthLevel-.008)/.035):Math.abs(Math.sin(now*.016)*Math.sin(now*.0047+1));
 m.scale.y=.012+level*.07;m.scale.x=b.x*(1.15-level*.3);m.scale.z=b.z+.02}
function shoot(camera,heroes){
 const d=window.shot;
 if(!window.moviePlaying||window.aiShoot===false||!Array.isArray(d?.s.shots))return;
 const list=d.s.shots.filter(x=>x&&(Number(x.at)||0)<=d.k),x=list[list.length-1];
 if(!x)return;
 const cast=heroes.filter(h=>h.onMap),target=heroes[x.on]?.onMap?[heroes[x.on]]:cast;
 if(!target.length)return;
 const f=target.reduce((v,h)=>v.add(h.root.position),new T.Vector3()).divideScalar(target.length);
 const n=(v,def,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(+v)?+v:def));
 const angle=n(x.angle,0,-360,360)*Math.PI/180,dist=n(x.distance,24,6,80);
 const desired=new T.Vector3(f.x+Math.sin(angle)*dist,f.y+n(x.height,10,2,50),f.z+Math.cos(angle)*dist);
 const look=f.clone();look.y+=3;
 const root=window.studio?.scene?.userData?.worlds?.[window.studio?.world];
 if(root){
  const origin=f.clone();origin.y+=2;
  const direction=desired.clone().sub(origin),length=direction.length();
  if(length>2){
   direction.normalize();
   const ray=new T.Raycaster(origin,direction,0.5,length);
   const hits=ray.intersectObject(root,true);
   if(hits.length)desired.copy(origin).addScaledVector(direction,Math.max(2,hits[0].distance-1.5));
  }
 }
 camera.position.lerp(desired,0.12);
 camera.lookAt(look);
}
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,lib)=>{previous?.(scene,camera,heroes,world,lib);T=lib;shoot(camera,heroes);
 const now=performance.now();for(const h of heroes)if(h.onMap){smooth(h);lips(h,now)}};
const panel=document.querySelector?.('aside.controls');
if(panel){
 const b=document.createElement('button');
 b.textContent='🎬 Movie camera: AI';
 b.onclick=()=>{
  window.aiShoot=window.aiShoot===false;
  b.textContent='🎬 Movie camera: '+(window.aiShoot===false?'Meri':'AI');
 };
 panel.prepend(b);
}
})();

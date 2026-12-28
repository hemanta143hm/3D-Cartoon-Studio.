// AI camera shots, smoother body movement, clearly visible lip-sync, and a map survey for the AI.
(()=>{
const poses=new WeakMap();let speaker=null,T;
const baseGuide=window.EPISODE_GUIDE||'';
const guide=()=>{window.EPISODE_GUIDE=baseGuide+`\nYOU control the camera. In every scene add "shots":[{"at":0..1,"angle":degrees around the subject 0..360,"height":2..50,"distance":6..80,"on":actor id or null for the whole group}] with 2-4 shots. Use close (distance 8-12, height 5) for the speaker. Keep camera positions in open space and vary shots naturally.`};
guide();
window.refreshEpisodeGuide=guide;
function smooth(h){if(!h.arms)return;const joints=[...h.arms,...(h.elbows||[]),...(h.legs||[]),...(h.knees||[]),h.head,h.body].filter(Boolean);let old=poses.get(h);
 joints.forEach((j,i)=>{if(old?.[i]!==undefined)j.rotation.x=old[i]+(j.rotation.x-old[i])*.3});poses.set(h,joints.map(j=>j.rotation.x))}
function lips(h,now){const m=h.mouth;if(!m)return;m.userData.base??={x:m.scale.x,z:m.scale.z};const b=m.userData.base;
 if(h.talkUntil>now)speaker=h;
 const talking=h.talkUntil>now||(window.speaking&&speaker===h);
 if(!talking){m.scale.x=b.x;m.scale.z=b.z;return}
 const level=window.mouthLevel!==undefined?Math.min(1,(window.mouthLevel-.008)/.035):Math.abs(Math.sin(now*.016)*Math.sin(now*.0047+1));
 m.scale.y=.012+level*.07;m.scale.x=b.x*(1.15-level*.3);m.scale.z=b.z+.02}
// stand on the real floor or platform instead of sinking into it
let ray;const floors=new WeakMap();
function ground(h,root){if(h.action==='jump')return;const p=h.root.position;let c=floors.get(h);
 if(!c||c.root!==root||Math.hypot(p.x-c.x,p.z-c.z)>.7){ray??=new T.Raycaster();ray.set(new T.Vector3(p.x,4.5,p.z),new T.Vector3(0,-1,0));ray.camera=window.studio?.camera;
  const hit=ray.intersectObject(root,true).find(i=>i.object.isMesh);c={root,x:p.x,z:p.z,y:hit?Math.max(0,hit.point.y):0};floors.set(h,c)}
 p.y=c.y}
// is anything between the actor's face and the camera?
function hidden(root,from,to){ray??=new T.Raycaster();const dir=new T.Vector3(to.x-from.x,to.y-from.y,to.z-from.z),dist=dir.length();ray.set(from,dir.normalize());ray.far=dist;ray.camera=window.studio?.camera;
 const hit=ray.intersectObject(root,true).some(i=>i.object.isMesh);ray.far=Infinity;return hit}
let pick={key:null,a:0,up:0,time:0};
function shoot(camera,heroes,root){
 const d=window.shot;if(!window.moviePlaying||window.aiShoot===false||!Array.isArray(d?.s.shots))return;
 const list=d.s.shots.filter(x=>x&&(Number(x.at)||0)<=d.k),x=list[list.length-1];if(!x)return;
 const cast=heroes.filter(h=>h.onMap),target=heroes[x.on]?.onMap?[heroes[x.on]]:cast;if(!target.length)return;
 const f=target.reduce((v,h)=>v.add(h.root.position),new T.Vector3()).divideScalar(target.length);
 const n=(v,def,lo,hi)=>Math.min(hi,Math.max(lo,Number.isFinite(+v)?+v:def)),a=n(x.angle,0,-360,360)*Math.PI/180,r=n(x.distance,24,6,80),up=n(x.height,10,4,50);
 const at=(da,du)=>new T.Vector3(f.x+Math.sin(a+da)*r,f.y+up+du,f.z+Math.cos(a+da)*r),now=performance.now();
 if(root&&(pick.key!==x||now-pick.time>700)){pick={key:x,a:0,up:0,time:now};
  search:for(const du of [0,8,18,32])for(const da of [0,.7,-.7,1.6,-1.6,2.4,-2.4,Math.PI]){const pos=at(da,du);
   if(target.every(h=>!hidden(root,new T.Vector3(h.root.position.x,h.root.position.y+3,h.root.position.z),pos))){pick.a=da;pick.up=du;break search}}}
 const pos=at(root?pick.a:0,root?pick.up:0);camera.position.set(pos.x,pos.y,pos.z);camera.lookAt(f.x,f.y+3,f.z)}
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,lib)=>{previous?.(scene,camera,heroes,world,lib);T=lib;const root=T.Raycaster?scene.userData?.worlds?.[world]:null;
 if(root&&window.moviePlaying)for(const h of heroes)if(h.onMap)ground(h,root);
 shoot(camera,heroes,root);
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

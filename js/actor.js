// AI camera shots, smoother body movement, clearly visible lip-sync, and a map survey for the AI.
(()=>{
const poses=new WeakMap();let speaker=null,T;
const baseGuide=window.EPISODE_GUIDE||'';
const read=()=>{try{return localStorage.getItem('survey')||''}catch(e){return''}};
const guide=()=>{window.EPISODE_GUIDE=baseGuide+`\nYOU control the camera. In every scene add "shots":[{"at":0..1,"angle":degrees around the subject 0..360,"height":2..50,"distance":6..80,"on":actor id or null for the whole group}] with 2-4 shots. Use close (distance 8-12, height 5) for the speaker.`+(read()?`\nSCANNED SOLID MAP OBJECTS per map as name,x,z,width,depth,height. Never place actors or cameras inside these objects:\n${read()}`:'')};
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
// survey: open every map once and remember where its big objects are
async function scan(button){const S=window.studio,back=S.world,out=[];button.disabled=true;
 for(const el of [...document.querySelectorAll('[data-world]')]){const w=el.dataset.world;try{button.textContent='Scan: '+w;S.setWorld(w);await new Promise(r=>setTimeout(r,300));
   const root=S.scene.userData.worlds?.[w];if(!root)continue;root.updateMatrixWorld(true);const found=[];
   root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const b=new S.THREE.Box3().setFromObject(o),dx=b.max.x-b.min.x,dz=b.max.z-b.min.z;
    if(b.max.y-b.min.y>2&&b.min.y<3&&dx<60&&dz<60&&dx*dz>6)found.push([String(o.name||o.type||'mesh').replace(/[|,\\n]/g,' ').slice(0,32),Math.round((b.min.x+b.max.x)/2),Math.round((b.min.z+b.max.z)/2),Math.round(dx),Math.round(dz),Math.round(b.max.y-b.min.y)])});
   found.sort((p,q)=>q[3]*q[4]-p[3]*p[4]);out.push(w+': '+found.slice(0,40).map(v=>v.join(',')).join(' | '))}catch(e){console.warn(w,e)}}
 try{localStorage.setItem('survey',out.join('\n'))}catch(e){}guide();if(back)S.setWorld(back);button.textContent=`✓ ${out.length} maps scanned`;button.disabled=false}
const panel=document.querySelector?.('aside.controls');
if(panel){const make=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>f(b);panel.prepend(b)};
 make('🗺 AI ke liye maps scan karo',scan);
 make('🎬 Movie camera: AI',b=>{window.aiShoot=window.aiShoot===false;b.textContent='🎬 Movie camera: '+(window.aiShoot===false?'Meri':'AI')})}
})();

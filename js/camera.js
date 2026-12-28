// Fixed camera by default: drag to rotate, pinch to zoom, two fingers to move. It stays where you leave it.
(()=>{
let auto=false,view=null,map=null,cam=null;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),store=k=>'cam:'+k;
const load=k=>{try{return JSON.parse(localStorage.getItem(store(k)))}catch(e){return null}};
const save=()=>{try{if(view&&map)localStorage.setItem(store(map),JSON.stringify(view))}catch(e){}};
// start from the map's own default view
function fromCamera(c){const d=c.getWorldDirection(c.position.clone()),p=c.position;
 let dist=d.y<-.02?(p.y-3)/-d.y:40;dist=clamp(dist,5,300);
 return{x:p.x+d.x*dist,y:3,z:p.z+d.z*dist,dist,yaw:Math.atan2(-d.x,-d.z),pitch:clamp(Math.asin(clamp(-d.y,-1,1)),.03,1.5)}}
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,T)=>{previous?.(scene,camera,heroes,world,T);cam=camera;
 if(window.aiShoot||auto||(window.moviePlaying&&window.aiShoot!==false)){map=null;view=null;return}
 if(world!==map||!view){map=world;view=load(world)||fromCamera(camera)}
 const flat=Math.cos(view.pitch)*view.dist;
 camera.position.set(view.x+Math.sin(view.yaw)*flat,view.y+Math.sin(view.pitch)*view.dist,view.z+Math.cos(view.yaw)*flat);
 camera.lookAt(view.x,view.y,view.z);
 // keep the scene-transition fade in front of this camera
 const veil=scene.children.find(o=>o.renderOrder===999);
 if(veil){veil.quaternion.copy(camera.quaternion);veil.position.copy(camera.position).add(camera.getWorldDirection(camera.position.clone()).multiplyScalar(camera.near+.5))}};
const touches=new Map();
addEventListener('pointerdown',e=>{if(e.target.tagName!=='CANVAS')return;e.target.style.touchAction='none';touches.set(e.pointerId,[e.clientX,e.clientY])});
const end=e=>{if(touches.delete(e.pointerId))save()};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
addEventListener('pointermove',e=>{const old=touches.get(e.pointerId);if(!old||auto||!view)return;const now=[e.clientX,e.clientY],dx=now[0]-old[0],dy=now[1]-old[1];
 if(touches.size===1){view.yaw-=dx*.008;view.pitch=clamp(view.pitch+dy*.006,.03,1.5)}
 else{const other=[...touches].find(t=>t[0]!==e.pointerId)[1],was=Math.hypot(old[0]-other[0],old[1]-other[1]),is=Math.hypot(now[0]-other[0],now[1]-other[1]);
  if(is>10&&was>10)view.dist=clamp(view.dist*was/is,5,300);
  const k=view.dist*.0008,s=Math.sin(view.yaw),c=Math.cos(view.yaw);view.x-=(c*dx+s*dy)*k;view.z-=(-s*dx+c*dy)*k}
 touches.set(e.pointerId,now)});
addEventListener('wheel',e=>{if(e.target.tagName==='CANVAS'&&view&&!auto){view.dist=clamp(view.dist*(e.deltaY>0?1.1:.9),5,300);save()}},{passive:true});
const bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;top:64px;z-index:90;display:flex;gap:4px';
const add=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.style.cssText='padding:8px 10px';b.onclick=()=>{fn(b);save()};bar.append(b)};
add('🔒 Camera Fixed',b=>{auto=!auto;view=null;b.textContent=auto?'🎬 Camera Auto':'🔒 Camera Fixed'});
add('⬆',()=>{if(view)view.y+=2});add('⬇',()=>{if(view)view.y=Math.max(0,view.y-2)});
add('↺',()=>{try{localStorage.removeItem(store(map))}catch(e){}auto=false;bar.firstChild.textContent='🔒 Camera Fixed';map=null;view=null;document.querySelector(`[data-world="${lastWorld}"]`)?.click()});
let lastWorld='';const wrapped=window.cinemaTick;window.cinemaTick=(...a)=>{lastWorld=a[3];wrapped(...a)};
document.body.append(bar);
})();

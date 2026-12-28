// Movie-time helpers: keep actors out of objects, keep the camera view clear, light music.
const PURPOSE={village:'old village',newvillage:'village life, homes (prefer over village)',city:'city streets',beach:'beach, holiday',horror:'spooky night',school:'study, teacher, friends',market:'buying vegetables, shopping',forest:'jungle adventure',police:'complaint, safety',hospital:'illness, doctor',railway:'train journey',airport:'flights',farm:'farming, animals',restaurant:'eating',railwayjunction:'changing trains',templefair:'festival fair',zoo:'animals',railwaycrossing:'waiting for a train',shoppingstreet:'walking among shops',transport:'bus or auto travel',sports:'games, match',museum:'history, learning',construction:'building work',firestation:'fire rescue',metro:'big city travel',college:'college life',shoppingmall:'mall shopping',wedding:'marriage ceremony',amusement:'rides, fun'};
window.EPISODE_GUIDE=`\nEPISODE RULES: one story with a clear beginning, middle and ending. Open each new location with a wide or reveal shot, use close or over_shoulder for dialogue and tracking for walking or running. Total 180-240 seconds (16-24 scenes of 8-15 s with enough Hindi dialogue). Choose each map by story purpose, use at least 6 different maps when the story allows, never more than 3 scenes in a row on one map. Keep the same character ids throughout. Map purposes: ${Object.entries(PURPOSE).map(([k,v])=>k+'='+v).join('; ')}.`;
const cache=new WeakMap();let last=null,raw=null,offset=0,height=0,checked=0,T,ray,box3;
function obstacles(root){let list=cache.get(root);if(list)return list;list=[];root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const boxes=[];
  if(o.isInstancedMesh){o.geometry.computeBoundingBox();const m=new T.Matrix4();for(let i=0;i<Math.min(o.count,400);i++){o.getMatrixAt(i,m);boxes.push(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld)))}}
  else boxes.push(new T.Box3().setFromObject(o));
  for(const b of boxes){const w=b.max.x-b.min.x,h=b.max.y-b.min.y,d=b.max.z-b.min.z;
  if(h>1.2&&w<30&&d<30&&b.min.y<8)list.push(b)}});cache.set(root,list);return list}
function unstick(h,list){const p=h.root.position;for(const b of list){if(b.min.y>2||p.x<=b.min.x||p.x>=b.max.x||p.z<=b.min.z||p.z>=b.max.z)continue;
 const moves=[[b.min.x-.6-p.x,0],[b.max.x+.6-p.x,0],[0,b.min.z-.6-p.z],[0,b.max.z+.6-p.z]].sort((a,c)=>Math.abs(a[0]+a[1])-Math.abs(c[0]+c[1]));p.x+=moves[0][0];p.z+=moves[0][1]}}
const blocked=(from,to,list)=>{const dir=to.clone().sub(from),dist=dir.length();ray.set(from,dir.normalize());return list.some(b=>{if(b.containsPoint(from))return false;const hit=ray.ray.intersectBox(b,box3);return hit&&hit.distanceTo(from)<dist})};
window.cinemaTick=(scene,camera,heroes,world,lib)=>{if(!window.moviePlaying)return;T=lib;ray??=new T.Raycaster();box3??=new T.Vector3();
 const root=scene.userData.worlds?.[world];if(!root)return;const list=obstacles(root),cast=heroes.filter(h=>h.onMap&&h.root.visible);if(!cast.length)return;
 for(const h of cast)if(!['sit','sleep','eat','drink'].includes(h.action))unstick(h,list);
 const focus=cast.reduce((v,h)=>v.add(h.root.position),new T.Vector3()).divideScalar(cast.length);
 if(last&&camera.position.distanceTo(last)<.001)camera.position.copy(raw);raw=camera.position.clone();last=null;
 const rel=camera.position.clone().sub(focus),radius=Math.hypot(rel.x,rel.z),base=Math.atan2(rel.x,rel.z);
 const at=(a,up)=>new T.Vector3(focus.x+Math.sin(base+a)*radius,camera.position.y+up,focus.z+Math.cos(base+a)*radius);
 const clear=pos=>cast.every(h=>!blocked(h.root.position.clone().setY(h.root.position.y+3),pos,list));
 if(performance.now()-checked>500){checked=performance.now();
  search:for(const up of [0,6,14])for(const a of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4,Math.PI])if(clear(at(a,up))){offset=a;height=up;break search}}
 if(offset||height){camera.position.copy(at(offset,height));camera.lookAt(focus.x,focus.y+3,focus.z);last=camera.position.clone()}
 sounds(cast)};
// soft generated background music, mixed into the recording
let timer=null,step=0;
setInterval(()=>{const out=window.audioDest;if(!window.moviePlaying||window.noMusic){clearInterval(timer);timer=null;return}if(timer||!out)return;
 const ctx=out.context;ctx.resume();timer=setInterval(()=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='triangle';o.frequency.value=[262,330,392,330,294,349,440,349][step++%8];
 g.gain.setValueAtTime(window.speaking?.012:.035,t);g.gain.exponentialRampToValueAtTime(.001,t+.55);o.connect(g);g.connect(out);g.connect(ctx.destination);o.start(t);o.stop(t+.6)},600)},500);
// sound effects: footsteps, jump, clap (mixed into the recording)
const played=new WeakMap();
function beep(freq,end,dur,vol,type){const out=window.audioDest;if(!out)return;const c=out.context,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);g.connect(c.destination);o.start(t);o.stop(t+dur)}
function sounds(cast){const now=performance.now();for(const h of cast){const gap={walk:480,run:280,jump:900,clap:450}[h.action];if(!gap||now-(played.get(h)||0)<gap)continue;played.set(h,now);
 if(h.action==='jump')beep(220,660,.3,.08,'sine');else if(h.action==='clap')beep(1800,900,.05,.06,'square');else beep(120,50,.08,.1,'sine')}}

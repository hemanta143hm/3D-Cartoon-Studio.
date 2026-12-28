// Story effects: visible night, rain, wind, fog, bike, ghost, crying, and frequent camera changes.
(()=>{
let T,scene_=null,began=0,lights=null,rain=null,bikes=new Map(),noise=null;const ghosts=new Map();
function ensure(scene){if(lights)return;lights=new T.HemisphereLight('#b9c8ff','#55557a',1.8);scene.add(lights);
 const n=innerWidth<768?450:900,a=new Float32Array(n*6);for(let i=0;i<n;i++){const x=Math.random()*70-35,y=Math.random()*35,z=Math.random()*70-35;a.set([x,y,z,x-.15,y+1.4,z],i*6)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));rain=new T.LineSegments(g,new T.LineBasicMaterial({color:'#b8d4ff',transparent:true,opacity:.7}));rain.frustumCulled=false;scene.add(rain)}
function rainSound(on){const out=window.audioDest;if(!out)return;const c=out.context;if(on&&!noise){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=2500;v.gain.value=.025;s.connect(f);f.connect(v);v.connect(out);v.connect(c.destination);s.start();noise=s}
 if(!on&&noise){noise.stop();noise=null}}
function bike(scene){const g=new T.Group(),m=c=>new T.MeshLambertMaterial({color:c});
 const add=(geo,c,x,y,z,ry=0)=>{const o=new T.Mesh(geo,m(c));o.position.set(x,y,z);o.rotation.y=ry;g.add(o)};
 for(const z of [-1.6,1.6])add(new T.TorusGeometry(.75,.2,8,16),'#181818',0,.9,z,Math.PI/2);
 add(new T.BoxGeometry(.6,.6,2.8),'#c62828',0,1.4,0);add(new T.BoxGeometry(.5,.2,1.5),'#222222',0,1.8,-.4);add(new T.BoxGeometry(.2,1.4,.2),'#777777',0,1.9,1.4);add(new T.BoxGeometry(1.4,.15,.15),'#777777',0,2.6,1.4);
 add(new T.SphereGeometry(.28,8,6),'#fff3b0',0,2.1,1.75);scene.add(g);return g}
function fade(h,amount){let saved=ghosts.get(h);if(!saved){saved=[];h.root.traverse(o=>{if(o.isMesh){saved.push([o,o.material]);o.material=o.material.clone();o.material.transparent=true;o.material.depthWrite=false}});ghosts.set(h,saved)}for(const [o] of saved)o.material.opacity=amount}
function restore(){for(const list of ghosts.values())for(const [o,old] of list){o.material.dispose();o.material=old}ghosts.clear()}
function clear(scene){for(const b of bikes.values()){scene.remove(b);b.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}bikes.clear();restore()}
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,lib)=>{previous?.(scene,camera,heroes,world,lib);T=lib;const s=window.moviePlaying?window.shot?.s:null;
 if(!s){if(scene_){scene_=null;clear(scene);rainSound(false);lights.visible=rain.visible=false;scene.fog=null}return}
 ensure(scene);const now=performance.now();
 if(s!==scene_){scene_=s;began=now;clear(scene);const who=(s.lines||[])[0]?.id??s.actors?.[0]?.id??null,len=Math.max(5,(s.end-s.start)||s.seconds||8),turn=Math.floor((s.start||0)/5)*25%90-45;
  // a new camera angle about every five seconds
  const views=[[0,20,8,null],[25,11,5,who],[-40,15,6,null],[60,10,5,who],[-15,24,12,null]];
  s.shots=Array.from({length:Math.ceil(len/5)},(_,i)=>{const [a,d,h,on]=views[i%views.length];return{at:i*5/len,angle:turn+a,distance:d,height:h,on}});
  scene.fog=s.weather==='fog'?new T.Fog('#8d98b8',15,90):null;rainSound(s.weather==='rain')}
 lights.visible=s.time==='night'||s.weather==='rain';
 rain.visible=s.weather==='rain';if(rain.visible){rain.position.set(camera.position.x,0,camera.position.z-8);const a=rain.geometry.attributes.position;for(let i=0;i<a.array.length;i+=6){let y=a.array[i+1]-.9;if(y<0)y+=35;a.array[i+1]=y;a.array[i+4]=y+1.4}a.needsUpdate=true}
 let rider=null;
 for(const actor of s.actors||[]){const h=heroes[actor.id];if(!h?.onMap)continue;const p=h.root.position;
  if(actor.vehicle==='bike'){rider=h;let b=bikes.get(actor.id);if(!b){b=bike(scene);bikes.set(actor.id,b)}b.position.copy(p);b.rotation.y=h.root.rotation.y;p.y+=.5}
  if(actor.vehicle==='back'&&rider){const a=rider.root.rotation.y;p.set(rider.root.position.x-Math.sin(a)*1.2,rider.root.position.y,rider.root.position.z-Math.cos(a)*1.2);h.root.rotation.y=a}
  if((actor.vehicle==='bike'||actor.vehicle==='back'&&rider)&&h.legs){for(const l of h.legs)l.rotation.x=-1.3;for(const k of h.knees||[])k.rotation.x=1.3;if(actor.vehicle==='bike')for(const m of h.arms)m.rotation.x=-1.1}
  if(actor.action==='cry'&&h.arms){h.head.rotation.x=.4;for(const m of h.arms)m.rotation.x=-1.9;for(const m of h.elbows||[])m.rotation.x=-1.8}
  if(actor.ghost||actor.vanish){const k=window.shot.k;fade(h,actor.vanish?Math.max(0,.6*(1-k*1.2)):.6)}}}
})();

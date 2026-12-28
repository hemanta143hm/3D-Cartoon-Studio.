// Story look: visible moonlit night, rain/fog, bike, ghost effects, closer camera, varied locations.
(()=>{
const RULES=`\nSTORY RULES: change world or place whenever the story moves; never keep one place for more than 2 scenes in a row; use at least 6 different world+place pairs in a long story. Night road = newvillage road or forest or village; old broken house = horror; asking an elder = newvillage temple; next morning = newvillage grocery or well. Every scene also has "time":"day|night", "weather":"clear|rain|fog|wind". Actor may have "ride":"bike", "effect":"ghost|vanish", "color":"#ffffff" (ghost's white clothes, keep it in every scene). Set rain exactly when the story says rain. Direct the camera freely: each scene has "cameraPlan":[2-4 of aerial,crane_down,crane_up,pan,orbit,behind,front,side,low,top,over_shoulder,close,sky], one per 5 seconds. Start a new location with aerial, crane_down or pan; vary shots, do not stay on close.`;
const refresh=window.refreshEpisodeGuide;
window.refreshEpisodeGuide=()=>{refresh?.();window.EPISODE_GUIDE=(window.EPISODE_GUIDE||'')+RULES};
let T,current=null,began=0,light=null,rain=null,noise=null,bikes=new Map(),tinted=[],view={time:0,a:0};
const text=s=>JSON.stringify(s).toLowerCase();
function sky(scene,s){const night=s.time==='night'||/रात|raat|night/.test(text(s))&&s.time!=='day';
 const sun=document.getElementById('sunTime');if(sun){sun.value=night?70:50;sun.dispatchEvent(new Event('input'))}
 if(!light){light=new T.HemisphereLight(0xc4d6ff,0x58607a,1);scene.add(light)}light.intensity=night?1.6:0;
 const w=s.weather||(/बारिश|baarish|barish|\brain/.test(text(s))?'rain':'clear');
 scene.fog=w==='fog'?new T.Fog(0x8494ad,25,160):null;
 if(w==='rain'&&!rain){const a=new Float32Array(2100);for(let i=0;i<a.length;i+=3)a.set([Math.random()*60-30,Math.random()*30,Math.random()*60-30],i);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));rain=new T.Points(g,new T.PointsMaterial({color:0xb8d4ff,size:.3}));rain.frustumCulled=false;scene.add(rain)}
 if(rain)rain.visible=w==='rain';sound(w==='rain'?.05:w==='wind'||w==='fog'?.025:0)}
function sound(volume){const out=window.audioDest;if(!out)return;const c=out.context;
 if(!noise){const buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;src.loop=true;f.type='lowpass';f.frequency.value=2500;g.gain.value=0;src.connect(f);f.connect(g);g.connect(out);g.connect(c.destination);src.start();noise=g}
 noise.gain.value=volume}
function bike(){const g=new T.Group(),part=(geo,color,x,y)=>{const m=new T.Mesh(geo,new T.MeshLambertMaterial({color}));m.position.set(x||0,y,0);g.add(m);return m};
 for(const x of [-1.4,1.4])part(new T.TorusGeometry(.8,.2,8,16),0x151515,x,.9).position.set(0,.9,x);
 part(new T.BoxGeometry(.6,.6,2.4),0xc0392b,0,1.4);part(new T.BoxGeometry(1.8,.15,.15),0x999999,0,2.3).position.z=1.2;
 part(new T.SphereGeometry(.25,8,6),0xfff3b0,0,1.8).position.z=1.6;g.children.slice(0,2).forEach(m=>m.rotation.y=Math.PI/2);return g}
function restore(){for(const [m,old] of tinted){m.material.dispose();m.material=old}tinted=[]}
function dress(h,color){const from=h.base?.shirt;if(from===undefined)return;const hex=new T.Color(from).getHex();
 h.root.traverse(m=>{if(m.material?.color?.getHex()===hex){tinted.push([m,m.material]);m.material=m.material.clone();m.material.color.set(color)}})}
function actors(scene,s,heroes,age){const riding=new Set();
 for(const a of s.actors||[]){const h=heroes[a.id];if(!h?.onMap)continue;const p=h.root.position;
  if(a.effect==='vanish')h.root.visible=age<2.5||(age<5&&Math.floor(age*8)%2===0);else h.root.visible=true;
  if(a.effect==='ghost'||a.effect==='vanish')p.y+=.25+Math.sin(age*2)*.15;
  if(a.ride==='bike'){riding.add(a.id);let b=bikes.get(a.id);if(!b){b=bike();bikes.set(a.id,b);scene.add(b)}b.visible=true;b.position.copy(p);b.rotation.y=h.root.rotation.y;p.y+=.7;
   h.legs?.forEach(l=>l.rotation.x=-1.3);h.knees?.forEach(l=>l.rotation.x=1.3);h.arms?.forEach(l=>l.rotation.x=-1)}}
 for(const [id,b] of bikes)if(!riding.has(id))b.visible=false}
// free cinema camera. Each shot moves over time: k goes 0..1. f=subject, y=facing direction
// returns [camX,camY,camZ, lookX,lookY,lookZ] relative to the subject
const R=(a,d)=>[Math.sin(a)*d,Math.cos(a)*d];
const SHOTS={
 aerial:(k,y)=>{const [x,z]=R(y+k*1.2,34);return[x,30-k*6,z,0,0,0]},
 crane_down:(k,y)=>{const [x,z]=R(y+.4,24-k*10);return[x,28-k*22,z,0,3,0]},
 crane_up:(k,y)=>{const [x,z]=R(y+2.6,10+k*14);return[x,4+k*22,z,0,3,0]},
 pan:(k,y)=>{const [x,z]=R(y+1.2,20),[u,w]=R(y-1.9+k*1.6,16);return[x,9,z,u*(1-k),4,w*(1-k)]},
 orbit:(k,y)=>{const [x,z]=R(y+k*4,16);return[x,8,z,0,3,0]},
 behind:(k,y)=>{const [x,z]=R(y+Math.PI,13-k*3),[u,w]=R(y,10);return[x,7,z,u,2,w]},
 front:(k,y)=>{const [x,z]=R(y,14-k*6);return[x,5,z,0,3.5,0]},
 side:(k,y)=>{const [x,z]=R(y+Math.PI/2,15),[u,w]=R(y,8*k-4);return[x+u,5,z+w,u,3,w]},
 low:(k,y)=>{const [x,z]=R(y+.7-k*.5,9);return[x,1.2,z,0,4.5,0]},
 top:(k,y)=>{const [x,z]=R(y+k,5);return[x,26-k*5,z,0,0,0]},
 over_shoulder:(k,y)=>{const [x,z]=R(y+Math.PI+.45,8-k),[u,w]=R(y,8);return[x,6,z,u,3,w]},
 close:(k,y)=>{const [x,z]=R(y+.35-k*.3,8);return[x,4.5,z,0,3.8,0]},
 sky:(k,y)=>{const [x,z]=R(y+Math.PI,14);return[x,3,z,0,3+(1-k)*18,0]}
};
const CYCLE=['behind','orbit','low','side','front','crane_up','over_shoulder','pan','top','close'];
let count=0;
function direct(scene,camera,heroes,world,s,now){const cast=(s.actors||[]).map(a=>heroes[a.id]).filter(h=>h?.onMap&&h.root.visible);if(!cast.length)return;
 const t=(now-began)/1000,index=Math.floor(t/5),k=(t%5)/5,talker=cast.find(h=>h.talkUntil>now);
 if(view.scene!==s||view.index!==index){const plan=(Array.isArray(s.cameraPlan)?s.cameraPlan:[]).filter(n=>SHOTS[n]);
  let name=plan[index%(plan.length||1)];
  if(!name)name=index===0?['aerial','crane_down','pan','sky'][count++%4]:talker?['over_shoulder','close','low','side'][count++%4]:CYCLE[count++%CYCLE.length];
  view={scene:s,index,name,turn:0,who:talker};
  // if the subject is hidden, try the same shot from another side
  const root=scene.userData?.worlds?.[world],who=talker||cast[0],p=who.root.position;
  if(root){const ray=new T.Raycaster();ray.camera=camera;for(const off of [0,.7,-.7,1.6,-1.6,2.6,-2.6]){const q=SHOTS[name](.5,(who.root.rotation.y||0)+off);
    const from=new T.Vector3(p.x,p.y+3,p.z),dir=new T.Vector3(p.x+q[0],p.y+q[1],p.z+q[2]).sub(from),len=dir.length();ray.set(from,dir.normalize());ray.far=len;
    if(!ray.intersectObject(root,true).some(i=>i.object.isMesh)){view.turn=off;break}}}}
 const who=view.who?.onMap?view.who:cast[0],p=who.root.position,q=SHOTS[view.name](k,(who.root.rotation.y||0)+view.turn);
 camera.position.set(p.x+q[0],Math.max(1,p.y+q[1]),p.z+q[2]);camera.lookAt(p.x+q[3],p.y+q[4],p.z+q[5])}
window.filmShots=SHOTS;
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,lib)=>{previous?.(scene,camera,heroes,world,lib);
 try{T=lib;const s=window.moviePlaying?window.shot?.s:null,now=performance.now();
  if(!s){if(current){current=null;restore();if(rain)rain.visible=false;if(light)light.intensity=0;scene.fog=null;sound(0);bikes.forEach(b=>b.visible=false);heroes.forEach(h=>{if(h.onMap)h.root.visible=true})}return}
  if(s!==current){current=s;began=now;view={time:0};restore();sky(scene,s);for(const a of s.actors||[])if(a.color&&heroes[a.id])dress(heroes[a.id],a.color)}
  if(rain?.visible){const p=rain.geometry.attributes.position;for(let i=1;i<p.array.length;i+=3){p.array[i]-=.9;if(p.array[i]<0)p.array[i]=30}p.needsUpdate=true;rain.position.set(camera.position.x,0,camera.position.z)}
  actors(scene,s,heroes,(now-began)/1000);direct(scene,camera,heroes,world,s,now)}catch(e){window.logError?.('story: '+e.message)}};
})();

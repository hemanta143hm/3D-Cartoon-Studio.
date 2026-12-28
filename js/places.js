// Named locations (from the map builders' coordinates), ready camera shots and daylight for 5 maps.
(()=>{
// name:[x,z,camera angle in degrees (0 = camera on the +z side)]
const P={
 newvillage:{road:[0,8,0],pond:[-24,16,0],temple:[0,-38,0],grocery:[-9,-38,0],bus_stop:[11,-39,0],well:[2,29,0],cattle_shed:[0,40,180],haystack:[8,37,0]},
 school:{gate:[0,56,0],courtyard:[0,32,0],entrance_steps:[0,13,0],driveway:[0,42,20]},
 market:{entrance:[0,44,0],main_street:[0,20,0],middle_bazaar:[0,0,0],far_street:[0,-28,0]},
 hospital:{road:[0,-25,0],entry:[0,8,0],reception:[-8,0,0]},
 railway:{platform:[0,-17,0],ticket_counter:[-25,-19,0],station_office:[20,-19,0],station_front:[0,-21,20]}
};
const five={center:[0,0,0],front:[0,20,0],back:[0,-20,0],left:[-20,0,0],right:[20,0,0]};
for(const b of document.querySelectorAll?.('[data-world]')||[])if(!P[b.dataset.world])P[b.dataset.world]=five;
// spiral outwards until a point and its surroundings are low, open floor
function open_(root,T,x,z){if(!root||!T?.Raycaster)return[x,z];const ray=new T.Raycaster();ray.camera=window.studio?.camera;
 const free=(px,pz)=>[[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([dx,dz])=>{ray.set(new T.Vector3(px+dx,30,pz+dz),new T.Vector3(0,-1,0));const hit=ray.intersectObject(root,true).find(i=>i.object.isMesh);return hit&&hit.point.y<1.5});
 for(let r=0;r<=18;r+=3)for(let i=0;i<(r?8:1);i++){const px=x+Math.cos(i*Math.PI/4)*r,pz=z+Math.sin(i*Math.PI/4)*r;if(free(px,pz))return[px,pz]}
 return[x,z]}
for(const [w,l] of Object.entries(window.LOCATIONS||{}))P[w]={...Object.fromEntries(Object.entries(l).map(([n,[x,z]])=>[n,[x,z,0]])),...(['school','market','hospital','railway'].includes(w)?P[w]:{})};
const TEXT=`\nFor maps ${Object.keys(P)} every scene MUST include "place" (one listed name) and may include "time":"day|night". Use the place that matches the action. Keep actor x,z within 8 of each other; the engine moves them to the place and chooses camera shots. Places: ${Object.entries(P).map(([w,l])=>w+': '+Object.keys(l).join(',')).join(' | ')}.`;
const refresh=window.refreshEpisodeGuide;
window.refreshEpisodeGuide=()=>{refresh?.();window.EPISODE_GUIDE=(window.EPISODE_GUIDE||'')+TEXT};
if(!refresh)window.EPISODE_GUIDE=(window.EPISODE_GUIDE||'')+TEXT;
let scene_=null,offset=null,frame=null;
function start(s,heroes,root,T){scene_=s;offset=null;
 const day=s.time!=='night'&&!String(s.world).startsWith('horror'),sun=document.getElementById('sunTime');
 if(sun){sun.value=day?50:68;sun.dispatchEvent(new Event('input'))}
 window.PLACES=P;window.sceneOffset=null;const spot=P[s.world]&&(P[s.world][s.place]||Object.values(P[s.world])[0]);if(!spot)return;
 const cast=heroes.filter(h=>h.onMap);if(!cast.length)return;
 const [sx,sz]=open_(root,T,spot[0],spot[1]);
 let x=0,z=0;for(const h of cast){x+=h.root.position.x;z+=h.root.position.z}
 offset=[sx-x/cast.length,sz-z/cast.length];window.sceneOffset=offset;
 const a=spot[2],speaker=(s.lines||s.dialogues||[])[0]?.id??null;
 s.shots=[{at:0,angle:a,distance:30,height:11,on:null},{at:.3,angle:a+20,distance:12,height:6,on:speaker},{at:.65,angle:a-35,distance:19,height:8,on:null}]}
const st=window.studio;
if(st?.speak&&st.selectHero){let who=0;const select=st.selectHero,speak=st.speak;
 st.selectHero=i=>{who=i;return select(i)};
 st.speak=text=>{const girl=st.heroes?.[who]?.style==='girl';window.Android?.setPitch?.((girl?1.3:.9)+[0,.12,-.14,.22][who%4]);return speak(text)}}
const previous=window.cinemaTick;
window.cinemaTick=(scene,camera,heroes,world,lib)=>{const s=window.moviePlaying?window.shot?.s:null;
 if(!s){scene_=null;offset=null}else{if(s!==scene_)start(s,heroes,scene.userData?.worlds?.[world],lib);
  // add the offset only when the story engine has written a new frame
  if(offset&&window.shot!==frame){frame=window.shot;for(const h of heroes)if(h.onMap){h.root.position.x+=offset[0];h.root.position.z+=offset[1]}}}
 previous?.(scene,camera,heroes,world,lib)};
})();

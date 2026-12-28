// Walking routes around solid objects, and a scene checker.
(()=>{
const boxes=new WeakMap(),routes=new Map();let scene_=null;
function solid(root,T){let l=boxes.get(root);if(l)return l;l=[];root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const b=new T.Box3().setFromObject(o),w=b.max.x-b.min.x,d=b.max.z-b.min.z;
  if(b.max.y>2&&b.min.y<2&&w<40&&d<40)l.push([b.min.x-1.1,b.max.x+1.1,b.min.z-1.1,b.max.z+1.1])});boxes.set(root,l);return l}
// A* on a 2-unit grid around start and goal
function route(a,b,list){const S=2,key=(i,j)=>i+','+j,at=(i,j)=>[a[0]+i*S,a[1]+j*S],gi=Math.round((b[0]-a[0])/S),gj=Math.round((b[1]-a[1])/S);
 const hit=(x,z)=>list.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3]),lim=Math.max(Math.abs(gi),Math.abs(gj))+12,h=(i,j)=>Math.hypot(i-gi,j-gj);
 const open=[{i:0,j:0,g:0,f:h(0,0),p:null}],seen=new Set([key(0,0)]);
 for(let n=0;open.length&&n<1500;n++){let m=0;for(let k=1;k<open.length;k++)if(open[k].f<open[m].f)m=k;const c=open.splice(m,1)[0];
  if(c.i===gi&&c.j===gj){const path=[b];for(let q=c.p;q&&q.p;q=q.p)path.unshift(at(q.i,q.j));path.unshift(a);return path}
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=c.i+di,j=c.j+dj;
   if(seen.has(key(i,j))||Math.abs(i)>lim||Math.abs(j)>lim)continue;seen.add(key(i,j));if((i!==gi||j!==gj)&&hit(...at(i,j)))continue;
   const g=c.g+Math.hypot(di,dj);open.push({i,j,g,f:g+h(i,j),p:c})}}
 return[a,b]}
function along(path,t){const len=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1]));let d=t*len.reduce((x,y)=>x+y,0);
 for(let i=0;i<len.length;i++){if(d<=len[i]||i===len.length-1){const k=len[i]?Math.min(1,d/len[i]):1,[x,z]=path[i],[u,v]=path[i+1];return[x+(u-x)*k,z+(v-z)*k,Math.atan2(u-x,v-z)]}d-=len[i]}}
let frame=null;
function walk(scene,heroes,world,T){const shot=window.shot,s=shot?.s,root=scene.userData?.worlds?.[world];if(!window.moviePlaying||!s||!root||!T?.Box3||shot===frame)return;frame=shot;
 if(s!==scene_){scene_=s;routes.clear()}const [ox,oz]=window.sceneOffset||[0,0];
 for(const actor of s.actors||[]){const h=heroes[actor.id];if(!h?.onMap||actor.toX===undefined&&actor.toZ===undefined)continue;
  const a=[(+actor.x||0)+ox,(+actor.z||0)+oz],b=[(+(actor.toX??actor.x)||0)+ox,(+(actor.toZ??actor.z)||0)+oz],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz;if(n<4)continue;
  if(!routes.has(actor.id))routes.set(actor.id,route(a,b,solid(root,T)));
  const p=h.root.position,t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/n)),[x,z,face]=along(routes.get(actor.id),t);p.x=x;p.z=z;if(t>0&&t<1)h.root.rotation.y=face}}
window.findRoute=route;
const previous=window.cinemaTick;
// one failing helper must never freeze the screen
window.cinemaTick=(scene,camera,heroes,world,lib)=>{try{previous?.(scene,camera,heroes,world,lib);walk(scene,heroes,world,lib)}catch(e){window.logError?.('movie: '+e.message)}};
// scene checker
const $=id=>document.getElementById(id);
function check(){const scenes=window.getScenes?.()||[],heroes=window.studio?.heroes||[],bad=[];let fixed=0;
 scenes.forEach((s,i)=>{const places=window.PLACES?.[s.world];if(places&&!places[s.place]){s.place=Object.keys(places)[0];fixed++}
  const list=(s.actors||[]).filter(a=>heroes[a.id]);if(list.length!==(s.actors||[]).length){s.actors=list;fixed++}
  for(const a of list)for(const k of ['x','z','toX','toZ'])if(a[k]!==undefined&&!(Math.abs(+a[k])<=60)){a[k]=0;fixed++}
  if(!list.length||!(s.lines||[]).some(l=>String(l.text||'').trim()))bad.push(i)});
 return{total:scenes.length,fixed,bad}}
async function repair(button){button.disabled=true;const status=$('textVideoStatus');
 for(const i of check().bad.slice(0,8)){const re=[...$('textVideoSceneList').querySelectorAll('button')].filter(b=>/Regenerate/i.test(b.textContent))[i],old=window.getScenes()[i];if(!re)continue;
  status.textContent=`Scene ${i+1} dobara ban raha hai…`;re.click();for(let n=0;n<240&&window.getScenes()[i]===old&&re.isConnected;n++)await new Promise(r=>setTimeout(r,500))}
 const r=check();status.textContent=`${r.total} scenes check hue, ${r.fixed} galtiyan theek, ${r.bad.length?'abhi kharab: '+r.bad.map(i=>i+1).join(', '):'sab theek'}`;button.disabled=false}
const start=$('textVideoStart');
if(start){const b=document.createElement('button');b.textContent='🔍 Scene check';b.onclick=()=>repair(b);start.before(b);
 addEventListener('click',e=>{if(e.target===start)check()},true)}
})();

const $=id=>document.getElementById(id), S=()=>window.studio, A=window.Android;
const WORLDS=['village','city','beach','horror','school','market','horror_inside','school_inside'];
const ACTIONS=['idle','walk','run','dance','jump','wave','talk','laugh','clap','cheer','bow','think','sneak','sleep','spin','eat','drink','hold'];
let scenes=[],playing=false,prompt_='';
const preview=document.createElement('button');preview.textContent='👁 Preview';
if(A)$('textVideoStart').before(preview);
const status=t=>$('textVideoStatus').textContent=t;
const pending={};let seq=0;
window.onGemini=(id,ok,text)=>{const p=pending[id];delete pending[id];p&&(ok?p[0](text):p[1](new Error(text)))};
const ask=p=>new Promise((ok,no)=>{if(!A)return no(new Error('Gemini sirf Android app mein chalta hai.'));const id=++seq;pending[id]=[ok,no];A.gemini(id,p)});
const rules=()=>`Return ONLY JSON {"scenes":[{"title":"","world":"","seconds":8,"camera":"wide|close|orbit","actors":[{"id":0,"x":0,"z":0,"toX":0,"toZ":0,"action":"","emotion":"happy|sad|angry|surprised"}],"lines":[{"id":0,"text":"Hindi in Devanagari"}]}]}.
world is one of ${WORLDS}. action is one of ${ACTIONS}. x,z,toX,toZ are between -30 and 30; keep actors at least 8 apart. Use only these character ids: ${S().heroes.map((h,i)=>i+'='+(h.name||'Hero '+(i+1))).join('; ')}${S().imported?'; "imported"=user ka imported model (id string)':''}. Max 4 actors per scene. No other features exist.`;
const parse=t=>{const j=JSON.parse(t.replace(/```json|```/g,'').trim());const l=j.scenes||[j];if(!l.length||!l.every(s=>WORLDS.includes(s.world)&&Array.isArray(s.actors)&&s.actors.every(a=>a&&['x','z','toX','toZ'].every(k=>a[k]===undefined||Number.isFinite(a[k])))&&(s.lines===undefined||Array.isArray(s.lines)&&s.lines.every(l=>typeof l?.text==='string'))))throw new Error('AI ka jawab sahi format mein nahi tha. Dobara try karo.');return l};
function render(){$('textVideoSceneList').replaceChildren(...scenes.map((s,i)=>{const d=document.createElement('details'),h=document.createElement('summary'),t=document.createElement('textarea'),save=document.createElement('button'),re=document.createElement('button');
 h.textContent=`${i+1}. ${s.title} (${s.world})`;t.rows=10;t.style.width='100%';t.value=JSON.stringify(s,null,1);save.textContent='Edit save';re.textContent='♻ Regenerate';
 save.onclick=()=>{try{scenes[i]=parse(t.value)[0];render()}catch(e){status(e.message)}};
 re.onclick=async()=>{re.disabled=true;status('Regenerating…');try{scenes[i]=parse(await ask(`${rules()}\nStory: ${prompt_}\nRewrite only this one scene, return exactly one:\n${t.value}`))[0];render();status('Ready')}catch(e){status(e.message);re.disabled=false}};
 d.append(h,t,save,re);return d}))}
async function make(){prompt_=$('textVideoPrompt').value.trim();if(!prompt_){status('Pehle story likho.');return}
 const btn=$('textVideoGenerate');btn.disabled=true;status('Gemini soch raha hai…');
 try{scenes=parse(await ask(`${rules()}\nMake exactly ${Number($('textVideoLength').value)||4} scenes for this story: ${prompt_}`));render();status(scenes.length+' scenes ready')}catch(e){status(e.message)}btn.disabled=false}
const frames=(ms,step)=>new Promise(done=>{const t0=performance.now();(function f(n){const k=Math.min(1,(n-t0)/ms);if(!playing||k>=1)return done();step(k);requestAnimationFrame(f)})(t0)});
async function runScene(s){const st=S(),[w,inside]=s.world.split('_');st.setWorld(w);if(inside)(w==='horror'?st.enterHorrorInterior:st.enterSchoolInterior)();
 const cast=s.actors.filter(a=>st.heroes[a.id]),ids=cast.map(a=>a.id);
 const ext=st.imported&&s.actors.find(a=>a.id==='imported');st.importedOn=false;if(st.imported)st.imported.visible=!!ext;let extAct='';
 const extPlay=x=>{if(x!==extAct){extAct=x;st.importedOn=true;st.action(x);st.importedOn=false}};
 st.heroes.forEach((h,i)=>{if(h.onMap&&!ids.includes(i))st.removeHeroFromMap(i)});
 for(const a of cast){st.addHeroToMap(a.id);if(ACTIONS.includes(a.action)&&!['talk','laugh'].includes(a.action))st.action(a.action);else st.heroes[a.id].action=a.action||'idle';if(a.emotion)st.emotion(a.emotion);st.heroes[a.id].root.position.set(a.x||0,0,a.z||0)}
 const lines=s.lines||[],len=Math.max((s.seconds||8)*1000,lines.reduce((n,l)=>n+1500+l.text.length*90,0));let at=0,n=0;
 fade(st,1);await frames(len,k=>{const c=new st.THREE.Vector3();
  if(ext){const m=Math.min(1,k*2),x=ext.x||0,z=ext.z||0,tx=ext.toX??x,tz=ext.toZ??z,moving=m<1&&(tx!==x||tz!==z),o=st.imported;
   o.position.set(x+(tx-x)*m,0,z+(tz-z)*m);o.rotation.y=moving?Math.atan2(tx-x,tz-z):0;c.add(o.position);
   const talking=window.speaking&&lines[n-1]?.id==='imported';extPlay(moving?(ext.action==='run'?'run':'walk'):talking?'talk':ACTIONS.includes(ext.action)?ext.action:'idle');
   o.traverse(q=>{for(const [key,i] of Object.entries(q.morphTargetDictionary||{}))if(/mouthopen|jawopen|viseme_aa/i.test(key))q.morphTargetInfluences[i]=talking?Math.min(1,(window.mouthLevel||0)*20):0})}
  for(const a of cast){const h=st.heroes[a.id],m=Math.min(1,k*2),x=a.x||0,z=a.z||0,tx=a.toX??x,tz=a.toZ??z,moving=m<1&&(tx!==x||tz!==z);
   h.root.position.x=x+(tx-x)*m;h.root.position.z=z+(tz-z)*m;h.action=moving?(a.action==='run'?'run':'walk'):h.talkUntil>performance.now()?'talk':a.action||'idle';
   h.root.rotation.y=moving?Math.atan2(tx-x,tz-z):0;c.add(h.root.position)}
  c.divideScalar(cast.length+(ext?1:0)||1);
  const l=lines[n];if(l&&k*len>=at&&!window.speaking){if(ids.includes(l.id)){st.selectHero(l.id);st.speak(l.text)}else if(ext&&l.id==='imported'){speechSynthesis.speak(new SpeechSynthesisUtterance(l.text))}at+=1500+l.text.length*90;n++}
  const size=new st.THREE.Box3();cast.forEach(a=>size.expandByObject(st.heroes[a.id].root));if(ext)size.expandByObject(st.imported);const tall=size.isEmpty()?10:size.max.y-size.min.y;
  const d=tall*(s.camera==='close'?2.2:4),ang=s.camera==='orbit'?k*1.2-.6:0;
  st.camera.position.set(c.x+Math.sin(ang)*d,c.y+tall,c.z+Math.cos(ang)*d);st.camera.lookAt(c.x,c.y+tall*.6,c.z);fade(st,Math.max(0,1-k*len/600,1-(1-k)*len/600))});
 while(playing&&window.speaking)await new Promise(r=>setTimeout(r,100));
 for(const a of cast){st.selectHero(a.id);st.action('idle')}}
let veil;function fade(st,o){const T=st.THREE,cam=st.camera;
 if(!veil){veil=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({color:0,transparent:true,depthTest:false,depthWrite:false,fog:false}));veil.renderOrder=999;veil.frustumCulled=false}
 let root=st.heroes[0].root;while(root.parent)root=root.parent;if(veil.parent!==root)root.add(veil);
 veil.material.opacity=o;veil.visible=o>0;veil.quaternion.copy(cam.quaternion);veil.position.copy(cam.position).add(new T.Vector3(0,0,-(cam.near+.5)).applyQuaternion(cam.quaternion))}
async function play(rec){if(playing||!scenes.length)return status('Pehle scenes banao.');playing=true;$('textVideoStop').disabled=false;$('textVideoStart').disabled=true;
 try{if(rec){S().startRecording();if(!S().recording)throw new Error('Recording start nahi hui.')}for(const [i,s] of scenes.entries()){if(!playing)break;status(`Scene ${i+1}/${scenes.length}`);await runScene(s)}status('Done')}
 catch(e){status(e.message)}playing=false;$('textVideoStop').disabled=true;$('textVideoStart').disabled=false;if(veil)veil.visible=false;if(rec&&S().recording)S().stopRecording()}
const aiPlay=$('aiPlay'),aiRec=$('aiRec');if(aiPlay)aiPlay.onclick=()=>play(false);if(aiRec)aiRec.onclick=()=>play(true);preview.onclick=()=>play(false);
if(A)addEventListener('click',e=>{const id=e.target.closest?.('button')?.id;
 if(!['textVideoGenerate','textVideoStart','textVideoStop'].includes(id))return;e.stopImmediatePropagation();
 if(id==='textVideoGenerate')make();else if(id==='textVideoStart')play(true);else{playing=false;speechSynthesis.cancel()}},true);

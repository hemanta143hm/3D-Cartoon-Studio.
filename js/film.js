// One-button AI Film Director. With uploaded audio, the audio clock drives the whole film.
(()=>{
const $=id=>document.getElementById(id),S=()=>window.studio,sleep=ms=>new Promise(r=>setTimeout(r,ms));
let audio=null,running=false,stopped=false,status=()=>{};
const ACTIONS=['cry','idle','walk','run','dance','jump','wave','talk','laugh','clap','cheer','bow','think','sneak','sit','eat','drink','sleep'];
addEventListener('pointerdown',lock,true);addEventListener('pointermove',lock,true);addEventListener('wheel',lock,true);
function lock(e){if(window.filmLock&&e.target.tagName==='CANVAS')e.stopImmediatePropagation()}
// any format the phone can decode becomes a small 16 kHz mono WAV for Gemini
function wav(buf){const rate=16000,n=Math.floor(buf.duration*rate),out=new DataView(new ArrayBuffer(44+n*2)),d=buf.getChannelData(0);
 const str=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));str(0,'RIFF');out.setUint32(4,36+n*2,true);str(8,'WAVEfmt ');
 [[16,16],[24,rate],[28,rate*2]].forEach(([o,v])=>out.setUint32(o,v,true));[[20,1],[22,1],[32,2],[34,16]].forEach(([o,v])=>out.setUint16(o,v,true));str(36,'data');out.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)out.setInt16(44+i*2,Math.max(-1,Math.min(1,d[Math.floor(i*buf.sampleRate/rate)]))*32767,true);return new Uint8Array(out.buffer)}
const base64=bytes=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(new Blob([bytes]))});
const pending={},previous=window.onGemini;let seq=3e6;
window.onGemini=(id,ok,text)=>{const p=pending[id];if(!p)return previous?.(id,ok,text);delete pending[id];ok?p[0](text):p[1](new Error(text))};
async function plan(buf,story,retry){const A=window.Android;if(!A?.setAudio)throw new Error('Audio film ke liye nayi APK chahiye.');
 window.refreshEpisodeGuide?.();const worlds=[...document.querySelectorAll('[data-world]')].map(b=>b.dataset.world);
 const prompt=`Direct a cartoon film that follows the attached audio exactly (${buf.duration.toFixed(1)} seconds). Story notes: ${story||'none'}. Return ONLY JSON {"scenes":[{"start":0,"end":8,"world":"","place":"","time":"day|night","weather":"clear|rain|fog","actors":[{"id":0,"x":0,"z":0,"toX":0,"toZ":0,"action":"","vehicle":"|bike|back","ghost":false,"vanish":false}],"lines":[{"id":0,"start":0.0,"end":2.0}]}]}. Scenes cover the whole audio in order without gaps. lines are the exact spoken intervals in seconds with the speaking character id. worlds: ${worlds}. actions: ${ACTIONS}. characters: ${S().heroes.slice(0,12).map((h,i)=>i+'='+h.name+' ('+h.style+')').join('; ')}. x,z within -8..8. STAGING: change world or place whenever the story moves, use at least 4 different worlds for a long story (night road: city or newvillage road; ruined old house: horror; village elder: newvillage; morning: time day). Keep scenes 6-15 s. Set weather rain while the story says it rains. Riding: the driver has vehicle bike and a passenger listed after him has vehicle back, move them far with toX,toZ. A spirit character has ghost true, and vanish true when it disappears. Action cry is allowed.`+(window.EPISODE_GUIDE||'').replace(/EPISODE RULES:[^\n]*/,'');
 A.setAudio(await base64(wav(buf)),'audio/wav');
 const text=await new Promise((ok,no)=>{const id=++seq;pending[id]=[ok,no];A.gemini(id,prompt)});
 const list=(JSON.parse(text.replace(/```json|```/g,'').trim()).scenes||[]).filter(s=>worlds.includes(s.world)&&+s.end>+s.start).sort((a,b)=>a.start-b.start);
 if(!list.length)throw new Error('AI se sahi scene plan nahi mila. Dobara try karo.');
 if(!retry&&buf.duration>60&&new Set(list.map(s=>s.world)).size<3){status('Sirf ek-do jagah mili, dobara plan ho raha hai…');return plan(buf,story+' Use several different worlds that fit the story.',true)}
 list.forEach((s,i)=>{s.start=i?+s.start:0;s.end=i<list.length-1?+list[i+1].start:buf.duration;
  s.actors=(s.actors||[]).filter(a=>S().heroes[a.id]).slice(0,4);s.lines=(s.lines||[]).filter(l=>S().heroes[l.id]);
  if(!s.actors.length)s.actors=[{id:s.lines[0]?.id??0,x:0,z:0}]});return list}
function enter(s){const st=S();st.setWorld(s.world);const ids=s.actors.map(a=>a.id);
 st.heroes.forEach((h,i)=>{if(h.onMap&&!ids.includes(i))st.removeHeroFromMap(i)});
 s.actors.forEach(a=>{st.addHeroToMap(a.id);const h=st.heroes[a.id];h.root.position.set(+a.x||0,0,+a.z||0);h.talkUntil=0})}
function pose(s,t){const k=Math.min(1,(t-s.start)/(s.end-s.start)),line=s.lines.find(l=>t>=l.start&&t<l.end);
 for(const a of s.actors){const h=S().heroes[a.id],x=+a.x||0,z=+a.z||0,tx=+(a.toX??x),tz=+(a.toZ??z),m=Math.min(1,k*2),moving=m<1&&Math.hypot(tx-x,tz-z)>1;
  h.root.position.x=x+(tx-x)*m;h.root.position.z=z+(tz-z)*m;const talks=line&&line.id===a.id;
  h.action=moving?(a.action==='run'?'run':'walk'):talks?'talk':ACTIONS.includes(a.action)&&a.action!=='talk'?a.action:'idle';
  h.talkUntil=talks?performance.now()+120:0;h.root.rotation.y=moving?Math.atan2(tx-x,tz-z):0}
 window.shot={s,k}}
async function playAudio(scenes,buf){const st=S(),dest=window.audioDest,ctx=dest.context;await ctx.resume();
 // load every map before recording so loading never happens mid-film
 for(const w of new Set(scenes.map(s=>s.world))){status('Map load: '+w);st.setWorld(w);await sleep(250)}
 let current=scenes[0];enter(current);
 const source=ctx.createBufferSource(),meter=ctx.createAnalyser(),data=new Uint8Array(256);meter.fftSize=256;source.buffer=buf;source.connect(meter);meter.connect(ctx.destination);meter.connect(dest);
 window.noMusic=window.moviePlaying=true;st.startRecording();if(!st.recording)throw new Error('Recording start nahi hui.');
 const t0=ctx.currentTime+.1;source.start(t0);
 await new Promise((done,fail)=>{(function frame(){try{const t=Math.max(0,ctx.currentTime-t0);if(stopped||t>=buf.duration)return done();
   const s=scenes.find(x=>t<x.end)||scenes.at(-1);if(s!==current){current=s;enter(s)}pose(s,t);
   meter.getByteTimeDomainData(data);window.mouthLevel=.008+Math.min(.04,Math.sqrt(data.reduce((n,v)=>n+(v-128)**2,0)/256)/700);
   status(`Film ban rahi hai ${Math.round(t)}/${Math.round(buf.duration)} s`);requestAnimationFrame(frame)}catch(e){fail(e)}})()}).finally(()=>{try{source.stop()}catch(e){}source.disconnect()})}
async function playStory(){const story=$('textVideoPrompt').value.trim();if(!story)throw new Error('Story likho ya audio upload karo.');
 const old=window.getScenes?.(),generate=$('textVideoGenerate');status('AI scenes bana raha hai…');generate.click();
 for(let i=0;generate.disabled||window.getScenes()===old;i++){if(stopped)return;if(i>1200||(i>6&&!generate.disabled&&window.getScenes()===old))throw new Error('Scenes nahi bane. Upar ka status dekho.');await sleep(500)}
 $('textVideoStart').click();await sleep(1000);while(window.moviePlaying&&!stopped)await sleep(500)}
async function make(button){if(running){stopped=true;$('textVideoStop').click();return}
 running=true;stopped=false;const shoot=window.aiShoot;window.filmLock=window.aiShoot=true;button.textContent='■ Film roko';
 try{if(audio){status('Audio padh raha hoon…');const buf=await window.audioDest.context.decodeAudioData(await audio.arrayBuffer());
    if(buf.duration>238)throw new Error('Audio 3 min 58 sec se chhota rakho (recording limit).');
    status('AI audio sun kar film plan kar raha hai…');const scenes=await plan(buf,$('textVideoPrompt').value.trim());if(!stopped)await playAudio(scenes,buf)}
  else await playStory();status(stopped?'Film roki gayi.':'Film tayyar. Save to Gallery dabao. Camera ab aapka hai.')}
 catch(e){status(e.message);window.logError?.('film: '+e.message)}
 if(audio){window.moviePlaying=window.noMusic=false;window.shot=null;window.mouthLevel=undefined;if(S().recording)S().stopRecording()}
 window.filmLock=false;window.aiShoot=shoot;running=false;button.textContent='🎬 AI Film banao'}
const anchor=$('textVideoPrompt');
if(anchor){const box=document.createElement('div');box.innerHTML=`<p>🎙 Voice/audio (optional) <input type="file" id="filmAudio" accept="audio/*,video/*"></p><button id="filmGo">🎬 AI Film banao</button><p id="filmStatus"></p>`;
 anchor.after(box);status=t=>$('filmStatus').textContent=t;$('filmAudio').onchange=e=>audio=e.target.files[0]||null;$('filmGo').onclick=e=>make(e.target)}
})();

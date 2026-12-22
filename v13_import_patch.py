from pathlib import Path

js = Path("js/main.js")
html = Path("index.html")
s = js.read_text()
h = html.read_text()

def replace_once(source, old, new, label):
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"STOP: {label}: expected 1 match, found {count}")
    return source.replace(old, new, 1)

s = replace_once(
    s,
    'import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";',
    '''import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";''',
    "Three.js import"
)

s = replace_once(
    s,
    'let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder=null,recStream=null,chunks=[],timer=null,recording=false;',
    '''let scene,camera,renderer,clock,heroes=[],selected=0,world="village",follow=false,movie=false,auto=false,voice=true,recorder=null,recStream=null,chunks=[],timer=null,recording=false;
let importedRoot=null, importedMixer=null, importedClips=[], importedActive=false;''',
    "imported character state"
)

s = replace_once(
    s,
    'function selectHero(i){selected=i;document.querySelectorAll(".hero").forEach((b,n)=>b.classList.toggle("active",n===i));',
    'function selectHero(i){if(importedRoot){importedRoot.visible=false;importedActive=false}heroes.forEach(h=>h.root.visible=true);selected=i;document.querySelectorAll(".hero").forEach((b,n)=>b.classList.toggle("active",n===i));',
    "hero selection"
)

s = replace_once(
    s,
    'function action(a){const h=heroes[selected];h.action=a;h.t=0;msg(`Hero ${selected+1}: ${a.toUpperCase()}`);if(a==="talk")speak("Namaste dost! Kya haal hai?");if(a==="laugh")speak("Hahaha! Bahut maza aaya!")}',
    '''function action(a){
 if(importedActive && importedMixer){
  const words={
   walk:["walk","walking"],run:["run","running"],dance:["dance","dancing"],
   clap:["clap","clapping"],jump:["jump","jumping"],wave:["wave","waving"],
   talk:["talk","speak","talking"],laugh:["laugh","laughing"],
   cheer:["cheer","victory"],bow:["bow","greeting"],idle:["idle","stand"]
  };
  const terms=words[a]||[a];
  const clip=importedClips.find(c=>terms.some(w=>c.name.toLowerCase().includes(w)));
  importedMixer.stopAllAction();
  if(clip){
   importedMixer.clipAction(clip).reset().fadeIn(.2).play();
   msg("Imported character animation: "+clip.name);
  }else{
   msg("Is model mein "+a+" animation nahi hai. Aisa animation wala rigged GLB model import karo.");
  }
  return;
 }
 const h=heroes[selected];h.action=a;h.t=0;
 msg(`Hero ${selected+1}: ${a.toUpperCase()}`);
 if(a==="talk")speak("Namaste dost! Kya haal hai?");
 if(a==="laugh")speak("Hahaha! Bahut maza aaya!");
}

function importAnimeCharacter(file){
 if(!file)return;
 if(!/\\.(glb|gltf)$/i.test(file.name)){
  msg("Sirf .glb ya .gltf 3D model select karo.");
  return;
 }
 const status=$("modelStatus");
 status.textContent="Loading "+file.name+" ...";
 const url=URL.createObjectURL(file);
 const loader=new GLTFLoader();

 loader.load(url,gltf=>{
  URL.revokeObjectURL(url);
  try{
   if(importedRoot){
    scene.remove(importedRoot);
    importedMixer=null;
    importedClips=[];
   }
   const wrapper=new THREE.Group();
   const model=gltf.scene;
   wrapper.add(model);
   scene.add(wrapper);

   model.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(model);
   const size=bounds.getSize(new THREE.Vector3());
   const center=bounds.getCenter(new THREE.Vector3());

   if(!Number.isFinite(size.y)||size.y<.01){
    throw new Error("Model ka size invalid hai.");
   }

   const scale=2.65/size.y;
   model.scale.setScalar(scale);
   model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   wrapper.position.copy(heroes[selected].root.position);
   wrapper.rotation.y=heroes[selected].root.rotation.y;

   heroes.forEach(h=>h.root.visible=false);
   importedRoot=wrapper;
   importedRoot.visible=true;
   importedActive=true;

   importedClips=gltf.animations||[];
   importedMixer=importedClips.length?new THREE.AnimationMixer(model):null;

   const names=importedClips.map(c=>c.name).filter(Boolean);
   status.textContent="Loaded: "+file.name+" | Animations: "+names.length;
   msg(names.length
    ?"Anime-human model loaded. Animation clips: "+names.join(", ")
    :"Model loaded, lekin isme animation clips nahi hain.");

   if(importedMixer){
    const idle=importedClips.find(c=>/idle|stand/i.test(c.name))||importedClips[0];
    importedMixer.clipAction(idle).play();
   }
  }catch(err){
   console.error(err);
   status.textContent="Model setup failed: "+err.message;
   msg("Model setup error: "+err.message);
  }
 },undefined,error=>{
  URL.revokeObjectURL(url);
  console.error(error);
  status.textContent="Model load failed.";
  msg("GLB load nahi hua. Valid GLB file try karo.");
 });
}''',
    "action and model loader"
)

s = replace_once(
    s,
    'function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),now=performance.now();heroes.forEach',
    'function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),now=performance.now();if(importedMixer&&importedActive)importedMixer.update(dt);heroes.forEach',
    "animation mixer update"
)

s = replace_once(
    s,
    '$("applyLook").addEventListener("click",applyLook);',
    '''$("importCharacter").addEventListener("click",()=>$("characterFile").click());
$("characterFile").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];
 if(file)importAnimeCharacter(file);
 e.target.value="";
});
$("applyLook").addEventListener("click",applyLook);''',
    "file picker events"
)

h = replace_once(
    h,
    '<section class="panel"><h2>🎨 Character Studio</h2>',
    '''<section class="panel"><h2>🎨 Character Studio</h2>
        <div style="padding:12px;border:1px solid #456080;border-radius:12px;margin-bottom:12px">
          <h3>✨ Import Anime Human Character</h3>
          <p>Apna rigged 3D GLB/GLTF character upload karo.</p>
          <input id="characterFile" type="file" accept=".glb,.gltf" hidden>
          <button id="importCharacter" class="wide">📂 Import 3D Character</button>
          <p id="modelStatus" class="message">No external character loaded.</p>
          <p>Note: Walking, dancing, clapping jaise actions ke liye model ke andar animation clips hone chahiye.</p>
        </div>''',
    "character import panel"
)

js.write_text(s)
html.write_text(h)
print("V13 GLB character import patch applied.")

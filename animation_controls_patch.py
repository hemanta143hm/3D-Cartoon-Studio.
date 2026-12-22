from pathlib import Path
from datetime import datetime
import shutil
import re

js = Path("js/main.js")
html = Path("index.html")
s = js.read_text()
h = html.read_text()

def need(condition, message):
    if not condition:
        raise SystemExit("STOP: " + message)

def replace_once(src, old, new, label):
    count = src.count(old)
    need(count == 1, f"{label}: expected 1 match, found {count}")
    return src.replace(old, new, 1)

# All checks and modifications happen in memory first.
need("function updateVillageNature(dt,now){" in s, "Nature function missing")
need("function updateSkyClouds(dt,now){" in s, "Cloud function missing")
need("function setWorld(w){" in s, "setWorld function missing")
need('createSkySystem();applySunTime(Number($("sunTime").value));' in s,
     "World initialization missing")
need('<section class="panel"><h2>🎭 Dialogue & Story</h2>' in h,
     "Sidebar location missing")

# Shared animation states.
s = replace_once(
    s,
    "function updateVillageNature(dt,now){",
    """const natureAnimationState={
 plants:false,birds:false,butterflies:false,
 deer:false,tigers:false,pets:false,clouds:false
};

function updateVillageNature(dt,now){""",
    "Animation state"
)

# Pause individual nature animations.
pairs = [
 ("(data.naturePlants||[]).forEach(p=>{",
  "if(natureAnimationState.plants)(data.naturePlants||[]).forEach(p=>{"),
 ("(data.natureTigers||[]).forEach(tiger=>{",
  "if(natureAnimationState.tigers)(data.natureTigers||[]).forEach(tiger=>{"),
 ("(data.natureDeer||[]).forEach(deer=>{",
  "if(natureAnimationState.deer)(data.natureDeer||[]).forEach(deer=>{"),
 ("(data.natureActors||[]).forEach(a=>{",
  "if(natureAnimationState.pets)(data.natureActors||[]).forEach(a=>{"),
 ("(data.natureButterflies||[]).forEach(b=>{",
  "if(natureAnimationState.butterflies)(data.natureButterflies||[]).forEach(b=>{"),
 ("(data.natureBirds||[]).forEach(b=>{",
  "if(natureAnimationState.birds)(data.natureBirds||[]).forEach(b=>{")
]
for i,(old,new) in enumerate(pairs):
    s = replace_once(s,old,new,f"Nature loop {i+1}")

# Hide optional wildlife initially.
s = replace_once(
    s,
    "root.userData.natureButterflies=butterflies;",
    """root.userData.natureButterflies=butterflies;
 [...actors,...deerActors,...tigerActors,...butterflies,...birds]
  .forEach(item=>{if(item.root)item.root.visible=false;});""",
    "Initial wildlife visibility"
)

# Pause cloud movement and hide clouds initially.
s = replace_once(
    s,
    "function updateSkyClouds(dt,now){",
    "function updateSkyClouds(dt,now){\\n if(!natureAnimationState.clouds)return;",
    "Cloud animation pause"
)

pattern = r"(scene\.userData\.skySystem\s*=\s*\{\s*group:skyGroup,\s*sunVisual,\s*clouds\s*\};)"
s2,n = re.subn(
    pattern,
    r"\1\n clouds.forEach(cloud=>cloud.visible=false);",
    s,
    count=1
)
need(n == 1, f"Cloud visibility insertion: expected 1 match, found {n}")
s = s2

# UI control functions.
functions = """
function applyNatureAnimationState(){
 const root=scene?.userData?.worlds?.village;
 if(root){
  const d=root.userData;
  [
   [d.natureActors,natureAnimationState.pets],
   [d.natureDeer,natureAnimationState.deer],
   [d.natureTigers,natureAnimationState.tigers],
   [d.natureButterflies,natureAnimationState.butterflies],
   [d.natureBirds,natureAnimationState.birds]
  ].forEach(([items,on])=>{
   (items||[]).forEach(item=>{
    if(item.root)item.root.visible=on;
   });
  });
 }
 const sky=scene?.userData?.skySystem;
 if(sky)sky.clouds.forEach(c=>{
  c.visible=natureAnimationState.clouds;
 });

 document.querySelectorAll("[data-nature-toggle]").forEach(b=>{
  const on=!!natureAnimationState[b.dataset.natureToggle];
  b.textContent=(on?"⏸ ":"▶ ")+b.dataset.label+(on?" ON":" OFF");
  b.classList.toggle("active",on);
 });

 const master=document.getElementById("natureMaster");
 if(master){
  const all=Object.values(natureAnimationState).every(Boolean);
  master.textContent=all?"⏸ Stop All Animations":"▶ Start All Animations";
  master.classList.toggle("active",all);
 }
}

function initNatureAnimationControls(){
 document.querySelectorAll("[data-nature-toggle]").forEach(b=>{
  b.addEventListener("click",()=>{
   const key=b.dataset.natureToggle;
   natureAnimationState[key]=!natureAnimationState[key];
   applyNatureAnimationState();
  });
 });

 const master=document.getElementById("natureMaster");
 if(master)master.addEventListener("click",()=>{
  const all=Object.values(natureAnimationState).every(Boolean);
  Object.keys(natureAnimationState).forEach(k=>{
   natureAnimationState[k]=!all;
  });
  applyNatureAnimationState();
 });

 applyNatureAnimationState();
}

"""

s = replace_once(
    s,
    "function setWorld(w){",
    functions + "function setWorld(w){",
    "Control functions"
)

s = replace_once(
    s,
    'createSkySystem();applySunTime(Number($("sunTime").value));',
    'createSkySystem();initNatureAnimationControls();applySunTime(Number($("sunTime").value));',
    "Control initialization"
)

# Add panel without moving existing panels.
panel = """
      <section class="panel">
        <h2>🎬 Animation Controls</h2>
        <p>Animals aur clouds OFF par hide rahenge. Grass, trees aur flowers visible rahenge.</p>
        <button type="button" id="natureMaster">▶ Start All Animations</button>
        <div class="row">
          <button type="button" data-nature-toggle="birds" data-label="🐦 Birds">🐦 Birds OFF</button>
          <button type="button" data-nature-toggle="butterflies" data-label="🦋 Butterflies">🦋 Butterflies OFF</button>
        </div>
        <div class="row">
          <button type="button" data-nature-toggle="deer" data-label="🦌 Deer">🦌 Deer OFF</button>
          <button type="button" data-nature-toggle="tigers" data-label="🐅 Tigers">🐅 Tigers OFF</button>
        </div>
        <div class="row">
          <button type="button" data-nature-toggle="pets" data-label="🐒 Monkeys & Dogs">🐒 Monkeys & Dogs OFF</button>
          <button type="button" data-nature-toggle="plants" data-label="🌿 Grass & Flowers">🌿 Grass & Flowers OFF</button>
        </div>
        <div class="row">
          <button type="button" data-nature-toggle="clouds" data-label="☁️ Clouds">☁️ Clouds OFF</button>
        </div>
      </section>

"""

h = replace_once(
    h,
    '      <section class="panel"><h2>🎭 Dialogue & Story</h2>',
    panel + '      <section class="panel"><h2>🎭 Dialogue & Story</h2>',
    "HTML panel"
)

# Save backups and write only after every check succeeds.
stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
jb = js.with_name(js.name + ".bak-animation-controls-" + stamp)
hb = html.with_name(html.name + ".bak-animation-controls-" + stamp)

shutil.copy2(js,jb)
shutil.copy2(html,hb)
js.write_text(s)
html.write_text(h)

print("ANIMATION CONTROLS PATCH APPLIED")
print("JS backup:",jb)
print("HTML backup:",hb)

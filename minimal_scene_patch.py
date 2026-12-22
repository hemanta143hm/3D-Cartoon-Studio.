from pathlib import Path
from datetime import datetime
import shutil

p = Path("js/main.js")
src = p.read_text()

old_nature = "function createVillageNature(root){"
new_nature = """function createVillageNature(root){
 // Performance mode: keep the tree system separate; skip optional wildlife,
 // grass tufts and flower meshes.
 root.userData.natureTreePerches=[];
 root.userData.natureBirds=[];
 root.userData.naturePlants=[];
 root.userData.natureActors=[];
 root.userData.natureDeer=[];
 root.userData.natureTigers=[];
 root.userData.natureButterflies=[];
 return;
"""

if src.count(old_nature) != 1:
    raise SystemExit("STOP: createVillageNature location unexpected")

old_cloud = " const clouds=[];"
new_cloud = """ const clouds=[];
 // Performance mode: keep the sun, skip optional cloud meshes.
 scene.userData.skySystem={
  group:skyGroup,
  sunVisual,
  clouds
 };
 return;
"""

if src.count(old_cloud) != 1:
    raise SystemExit("STOP: cloud creation location unexpected")

updated = src.replace(old_nature, new_nature, 1)
updated = updated.replace(old_cloud, new_cloud, 1)

backup = p.with_name(
    p.name + ".bak-minimal-scene-" +
    datetime.now().strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)
p.write_text(updated)

print("MINIMAL SCENE PATCH APPLIED")
print("Backup:", backup)

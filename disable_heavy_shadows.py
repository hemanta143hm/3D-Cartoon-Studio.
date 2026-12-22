from pathlib import Path
from datetime import datetime
import shutil

p = Path("js/main.js")
src = p.read_text()

old_renderer = "renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;"
if src.count(old_renderer) != 1:
    raise SystemExit("STOP: Renderer shadow setting unexpected.")

old_sun = "sun.castShadow=true;"
sun_count = src.count(old_sun)
if sun_count < 2:
    raise SystemExit(f"STOP: Expected sun shadow settings, found {sun_count}.")

updated = src.replace(
    old_renderer,
    "renderer.shadowMap.enabled=false;",
    1
)
updated = updated.replace(old_sun, "sun.castShadow=false;")

backup = p.with_name(
    p.name + ".bak-no-heavy-shadows-" +
    datetime.now().strftime("%Y%m%d-%H%M%S")
)
shutil.copy2(p, backup)
p.write_text(updated)

print("HEAVY SHADOW RENDERING DISABLED")
print("Sun shadow settings changed:", sun_count)
print("Lighting and Day/Night system preserved.")
print("Backup:", backup)

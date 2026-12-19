# 3D Cartoon Studio V3

Mobile-first 3D cartoon playground using HTML, CSS, JavaScript and Three.js.

## V3 upgrades
- Mobile-first layout: large viewport with compact scrollable controls below.
- Recording controls overlay the 3D viewport: Record, timer, Stop & Save.
- Browser MediaRecorder captures the 3D canvas at 30 FPS and downloads a WebM (or supported MP4) clip.
- Expanded procedural city and village worlds.
- Two original placeholder characters with walk, run, dance, jump, sit, wave, talk, laugh and stop actions.
- Character selection, directional movement, automatic movement, dialogue, optional browser speech, camera rotate/zoom/follow and movie camera mode.

## Run locally
Serve this folder over HTTP (ES modules require a web server):
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

## Cloudflare Pages
Connect the GitHub repository. Framework preset: None. Build command: `exit 0`. Build output directory: `/` (root). No build step is required.

## Recording notes
Recording support depends on the browser. Use a recent Chrome browser and allow downloads. Clips are normally saved as WebM. Recording captures only the 3D viewport, not the control panel or UI overlays. Very long clips can use significant phone memory.

## Project structure
```text
3D-Cartoon-Studio-V3/
├── index.html
├── css/style.css
├── js/main.js
└── README.md
```
Three.js is loaded from jsDelivr CDN, so internet access is required.

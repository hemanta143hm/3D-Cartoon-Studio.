# 3D Cartoon Studio V5

Mobile-first interactive 3D cartoon playground built with HTML, CSS, JavaScript and Three.js.

## V5 features
- Two selectable procedural 3D cartoon characters.
- Village, city and beach environments.
- Walk, run, dance, jump, wave, talk, laugh, clap, cheer, bow, think, sneak, sleep and spin actions.
- Simple mouth movement while speaking (visual lip-sync approximation).
- Hindi speech using the browser's SpeechSynthesis voice when available.
- Happy, sad, angry and surprised expression controls.
- Shirt, skin and hair colour customization.
- Character-to-character dialogue sequence.
- Camera rotate, zoom, follow and movie camera modes.
- WebM recording of the 3D viewport (browser support required).

## Run locally
Serve this folder over HTTP; ES modules do not run reliably from a file:// URL:
```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Cloudflare Pages
Framework preset: None. Build command: `exit 0`. Build output directory: `/` when the project root is this folder. No build step is required.

## Notes
Three.js is loaded from jsDelivr, so internet access is required. Speech voice availability depends on the device/browser. Lip-sync is a procedural mouth animation, not phoneme-accurate AI lip-sync. Recording captures the 3D canvas only and usually downloads WebM.

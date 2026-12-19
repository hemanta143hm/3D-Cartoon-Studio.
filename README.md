# 3D Cartoon Studio V6

A browser-based 3D cartoon playground using Three.js.

## V6 updates
- 16:9 preview stage.
- 16:9 WebM recording at selectable 480p, 720p, or 1080p, 30 FPS where supported.
- Mouse wheel, drag, mobile pinch zoom, and zoom buttons.
- Procedural village with houses, roof shapes, windows, doors, paths, trees, crop rows, and fence details.
- City and beach scenes.
- Two customizable original cartoon characters.
- Walk, run, dance, jump, wave, talk, laugh, clap, cheer, bow, think, sneak, sleep, spin.
- Four facial expressions and browser Hindi speech synthesis.
- Two-character conversation and auto-walk.
- Camera follow and cinematic view.

## Run
Serve the folder over HTTP (ES modules require a server):
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

## Cloudflare Pages
Framework preset: None
Build command: `exit 0`
Build output directory: `/` (repository root)
No build step required.

## Notes
- Three.js loads from jsDelivr, so an internet connection is needed.
- Recording exports WebM; support and playback depend on the browser.
- The recording captures the 3D scene canvas. It does not mix microphone audio.
- Hindi voice availability depends on the device's installed browser voices.
- Character lip movement is procedural, not phoneme-accurate AI lip sync.
- Characters and environments are original procedural assets, not copies of existing TV characters.

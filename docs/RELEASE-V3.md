# LIKO Desktop v3.0

This release adds:
- Portrait-screen guidance with a user-initiated landscape lock attempt.
- A lightweight Three.js 3D exploration scene with keyboard movement and mouse look (WebGL and network required).
- LIKO App Center with installable/uninstallable built-in mini-apps stored locally.
- PWA install prompt and a same-origin offline cache through the service worker.

Notes:
- Browser security does not permit installing arbitrary EXE/APK files into the simulator.
- Landscape locking depends on browser/device support; the orientation gate remains as a fallback.
- The 3D scene loads Three.js from jsDelivr and therefore needs internet on first load.

Deployment is configured through the repository's GitHub Pages workflow.

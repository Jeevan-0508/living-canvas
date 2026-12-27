# AETHER Studio

A dependency-free, local-first browser editor. It uses Canvas 2D with a deterministic seeded particle system and periodic camera/lighting motion, not external AI services or a replacement for the gallery's KOI and world engines. The three AETHER source landscapes were generated specifically for the project. Original collection posters remain in their existing asset directory.

## Workflow
1. Open AETHER Studio from the gallery, edit a source poster, or import PNG/JPG/WebP (max 12 MB and 40 megapixels).
2. Adjust atmosphere, camera, framing and loop length; pause/scrub to choose a still frame.
3. Save projects in local IndexedDB, or download a portable .aether JSON file containing the source image and settings. Browser storage can be cleared; portable files are the backup.
4. Export PNG/JPG at a chosen long-edge resolution (up to 3840 px; upscaling does not add source detail), HTML with embedded art and renderer, or a silent real-time video using a supported MediaRecorder container (up to 1920 px, 6/10/15 seconds). Keep the recording tab visible. Actual codec/container and frame timing depend on browser support. Preview speed affects preview and HTML; video uses the selected loop length.
5. For a live Windows wallpaper, import exported HTML or video into a compatible wallpaper application. Studio is not a native Windows wallpaper manager and does not change Windows settings.

Use a modern Chrome/Edge/Firefox installation on localhost or HTTPS. PWA install availability depends on the browser. The service worker caches the studio and its three included landscapes; gallery posters are fetched from the existing repository. No upload or analytics code is included. All project storage and video recording run in the browser.

## Development
Run `npm test` and `npm run serve`. The standalone editor URL is `studio/`; gallery mode uses `studio/?gallery=1` and optionally `&art=koi` (or any of the eight collection codes).

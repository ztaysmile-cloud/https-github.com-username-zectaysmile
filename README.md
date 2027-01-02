# ZectaySmile AI

A free, browser-first AI video production studio.

ZectaySmile AI creates a shot plan from a written idea, previews animated scenes,
generates voice narration in the browser, and exports a silent MP4/WebM video with
the **ZECTAYSMILE AI** watermark.

## Run locally

```bash
node server.js
```

Open <http://localhost:3000>.

No build step or third-party package is required.
The public app is published from the `main` branch with GitHub Pages at
<https://ztaysmile-cloud.github.io/https-github.com-username-zectaysmile/>.

## Features

- Demo agent mode that works without an API key
- Optional Gemini, OpenAI-compatible, and Anthropic-compatible providers
- Script generation and scene planning
- 16:9 animated canvas preview
- Browser speech synthesis
- MP4 or WebM video export when supported by the browser
- Persistent project settings in local storage
- ZECTAYSMILE AI watermark on every scene
- Installable PWA with offline app shell and Android/iOS/desktop icons
- Portrait 9:16 and landscape 16:9 preview/export

## Install on devices

Open the HTTPS GitHub Pages site above, then install from a supported browser:

- **iPhone/iPad:** open in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open in Chrome and choose **Install app** from the browser menu.
- **PC/Mac:** use the install icon in Chrome/Edge, or the browser menu.

PWA icon files are in `icons/`: Android uses the 192×192 and 512×512 PNGs
(including a maskable icon); Apple home-screen icons use `apple-touch-icon.png`.
This repository provides an installable web app, not a signed Android APK or
Apple App Store package. Publishing native packages requires platform-specific
build/signing credentials and store setup.

## API keys

API keys are stored only in your browser's local storage. For a public deployment,
prefer a server-side proxy and never expose private provider keys in client code.
# Juljakten i Alfta
A free browser/mobile community Christmas adventure, set in a stylized snowy 3D recreation of Alfta Centrum. Created and directed by Johan Åslund. Swedish player-facing text.

**Current development build: [v3.59](https://alftajohan-sys.github.io/juljakten-alfta/v359.html)**  
Latest prior rollback build: [v3.58](https://alftajohan-sys.github.io/juljakten-alfta/v358.html) (`59cd74b5e27f19499004cd78b666e329ce65490e`). Earlier versioned HTML builds are retained as rollback points. The historical `index.html` is NOT the current game.

## Start here
- [AGENTS.md](AGENTS.md): required scope and engineering guardrails for coding assistants.
- [Project handover](docs/PROJECT-HANDOVER.md): architecture, canonical versions, design, outstanding work and release plan.
- [Release & deployment workflow](docs/DEPLOYMENT.md): Cloudflare Pages `production` branch workflow, export script, safe caching and rollback.
- [Cloudflare staging setup & verification](docs/STAGING-SETUP.md): isolated `staging` deployment instructions for Johan and verification checklist.
- [Acceptance & QA](docs/QA-CHECKLIST.md): manual and automated regression tests.
- [Antigravity prompt workflow](docs/ANTIGRAVITY-WORKFLOW.md): first-session prompt, change-request template and reporting format.
- [QA tools](qa/README.md): install development-only dependencies and run the checks.

## Local development
Clone this repository, then from its root run `python -m http.server 8000` and open `http://localhost:8000/v359.html`. Three.js 0.170.0 and GLTFLoader are vendored locally under `vendor/three-0.170.0/`, so no external CDN access is required at runtime. Use a modern WebGL-capable browser and a touch device for mobile acceptance. Opening an HTML file directly from the file system is not the supported workflow.

No application build step or backend required. Keep the GitHub Pages path and versioned release scheme. Do not replace the game with an unrelated framework or recreate approved Alfta assets.

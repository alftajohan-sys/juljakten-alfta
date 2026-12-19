# Juljakten i Alfta — engineering instructions for coding agents

## Authority and scope
- Johan Åslund is product owner and final visual/gameplay approver. ChatGPT serves as senior game lead/director and QA reviewer; Antigravity implements the owner-approved change requests.
- Read `docs/PROJECT-HANDOVER.md`, `docs/QA-CHECKLIST.md` and `docs/ANTIGRAVITY-WORKFLOW.md` before edits. The explicit current request overrides these historical notes. If a location, approved design, or finale specification is ambiguous, ask rather than invent.
- Work on the actual latest versioned HTML and the modules it imports. Initial baseline is **v358.html**, not index.html, v351.html or whichever file happens to be open. After the baseline, inspect the latest actual Git commit and numbered entry point. Do not modify previous versioned builds or unrelated modules.
- Never redesign approved Alfta buildings, road layouts, characters, mini-game mechanics, story, dialogue, logos or audio without targeted approval. No broad refactors during release stabilization. Original artwork/assets and permissioned user-provided artwork only; do not copy existing proprietary game assets. Swedish UI, no ads, no monetization.
- Do not implement the forthcoming secret-area finale until Johan provides its design. Do not invent story beats, sponsors, rewards, or announce unapproved prizes. Keep developer zoom and collision controls during development; remove/hide for release only with authorization.

## Change and release discipline
1. Inspect `git status`, `git log -5 --oneline`, current HTML imports, and existing design. If unexpected uncommitted changes exist, preserve them; don't reset or overwrite them.
2. Scope the change and identify regression risks. Make the smallest effective implementation in a new numbered HTML (e.g. v359.html) and version only changed ES modules; use existing assets/helpers. If new shared modules are introduced, update imports of the new versions only.
3. Preserve mission IDs, save schema `juljakten.adventure.v1`, completion event and cleanup contract. Entrance coordinates, collision shapes and quest locations must agree. Keep actual UI pointer interactions and real mesh/scene geometry, not cosmetic mockups.
4. Test desktop and mobile, including portrait/landscape, touch cancellation, exit/re-entry, persistent progress and gameplay loop. Run the QA suite, and perform real browser visual checks. Use screenshots/videos evidence. Mock tests do not establish graphical quality or actual device performance.
5. Update the handover baseline/current task status if appropriate; one coherent commit per approved build. Commit only intended files; never include temporary QA instrumentation, node_modules, secrets, logs or credentials. Do not push multiple incremental fixes just to get a deployment. Once instructed to push, push one commit to the agreed branch; confirm the Pages workflow status and exact playable URL. Do not claim green unless verified.
6. If a test fails, fix or report explicitly. Do not bypass tests, hide crashes or assert unobserved results. Do not ship with known game-breaking issues. Report all changed files, behavior, tests, limitations, commit SHA, deployment status, rollback version and review questions.

## Non-negotiable quality gates
- 16 independently completable missions; no duplicate rewards, lost saves, inaccessible doors or trap states.
- ICA and Ekmans: exactly 10 customers each, valid total/card payment, groceries actually disappear into the bag. Apoteket: 60 pills (20 each of three colors). Do not alter other approved task lengths without approval.
- Bobo & Gnuttarna exterior decorations appear only after mission completion, persist on reload, and previously earned completion remains compatible with saves.
- Mobile: responsive pointer input, touch targets, reliable multitouch, no scrolling, no stuck controls, proper orientation fallback and correct viewport coordinates; maintain keyboard/mouse support.
- Performance: retain culled snow-wall tiles and limited geometry, shared textures and object disposal; don't restore the massive original snow wall. The new northeast passage stays accessible from the town and enclosed by its snow banks.

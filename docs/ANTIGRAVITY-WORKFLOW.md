# Collaboration workflow: director + implementer

Johan supplies the latest game feedback, screenshots, approved design and release goals. ChatGPT serves as senior game lead/director and QA reviewer: translates intent into prioritized requirements, identifies technical scope and acceptance criteria, interprets test results/screenshots, challenges quality and writes the next optimized prompt. Antigravity reads the repo, edits/tests the code and reports reproducible evidence; Johan approves live changes. Do not assume ChatGPT can automatically observe Antigravity's session. Relay its implementation report, commit SHA, screenshots/console output, and exact build link back to ChatGPT for independent review.

## First-session prompt — paste into Antigravity once repo access is granted

```text
You are the implementation engineer on Juljakten i Alfta. Johan Åslund is product owner and ChatGPT is our senior game director and QA lead. Your job is to continue the existing original game, not rebuild it.

Repository: alftajohan-sys/juljakten-alfta. Baseline game v3.58 (v358.html), commit 59cd74b5e27f19499004cd78b666e329ce65490e. Verify latest HEAD and active numbered HTML before using it. The historical index.html is NOT the game.
Read AGENTS.md, README.md, docs/PROJECT-HANDOVER.md, docs/QA-CHECKLIST.md, docs/ANTIGRAVITY-WORKFLOW.md, and qa/README.md as your operating context. Treat approved map and art as locked unless explicitly requested.

For this first session: inspect the repository only. Identify active game and exact versioned mini-game imports, progression and save contract, current mobile controls, collision/quest integration, and the Pages deployment workflow. Start a local HTTP server and smoke-test the current game if you have WebGL browser access. Run the provided QA checks (install only qa dev dependencies if needed). Report pass, fail, and not-run separately; don't represent mocked tests as real device validation. Identify blockers and any discrepancy with the handover. Do not modify the game, do not implement a finale, do not commit or push, and don't create new designs yet. Wait for the director's next scoped task.
```

## Optimized change-request template — use one per batch

```text
JULJAKTEN / CHANGE REQUEST [ID]
Baseline: v[NNN].html, latest verified HEAD [commit]. Target v[next].
Read AGENTS.md and current handover. Do not use index.html.

Owner feedback:
[Exact requested changes and screenshot context; reference actual geography and approved result.]

Objective:
[Observable player-facing improvement; define completion.]

Scope / expected files:
[Inspect these initial anchors, actual import paths and helpers. Version changed modules, preserve older versions.]
[Change only what is needed; preserve unrelated assets, scene layout, task lengths, and approved mechanics.]

Implementation constraints:
- Maintain Swedish UI, correct mission IDs, save schema, completion/event/exit contract.
- Resize/touch correctness and desktop support.
- Original/authorized visuals, no copy of another existing game.
- Keep collision geometry, entrance coordinates, and wayfinding consistent.
- Do not silently add finale ideas, content, new sponsors, or features.
- Avoid new libraries, heavy geometry, duplicate event handlers, and broad refactors.

Acceptance:
1. [Specific visual or interaction condition, including screenshot angle.]
2. [Functional happy path, negative path and completion.]
3. [Mobile portrait/landscape, controls/visibility and desktop regression.]
4. [Save/reload + exit/re-entry as relevant.]
5. [QA command and relevant manual checks; report tests actually performed.]

Delivery:
Make a new numbered HTML and version only changed ES modules. Leave all older builds unchanged.
Inspect actual changes and test locally first. Report changed files, results, limitations, screenshots, risk/rollback. If explicitly requested to push, use one coherent commit to main, then verify the exact Pages run and link. Do not push partial work or redundant deployments. Keep v[baseline] available as rollback. Stop if requirements are ambiguous or a major regression is discovered; ask Johan/the director for clarification.
```

## Return-to-director review packet

```text
Build / commit:
Live preview URL / deployment run:
Owner request:
Changed files (with short summary per file):
Acceptance condition -> observed result (pass/fail/not run):
Manual device/browser resolution / screenshot evidence:
Automated tests / commands and exact outcomes:
Known flaws and limitations:
Any unrequested design decisions (explain why):
Potential regressions:
Rollback entry URL:
What needs owner approval:
```

Director reviews the diff against the owner request, the actual screenshots, manual results, and prior approved look. Director can request a targeted correction, reject a regression, or recommend approval. Owner decides. Be objective: a green GitHub workflow only confirms deployment, not visual or gameplay approval.

## When ChatGPT usage is exhausted
The repo handover remains the persistent source of context. Antigravity can continue with the last approved scoped task and the acceptance rules. It should not invent the next design request or rewrite the game while waiting. Save the review packet, links and screenshots to relay when ChatGPT is available again. Avoid overlapping edits by multiple tools on the same baseline; verify HEAD before every new task.

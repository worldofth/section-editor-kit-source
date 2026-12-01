# Task Creation Result — ms-6-1

## Task overview

- **ID / title**: ms-6-1 — Build the git-ls-files-driven two-theme packaging script (lean; Sage pre-built, classic assets)
- **Phase**: 6 (Starter-kit ZIP subsystem)
- **What it accomplishes**: Stands up the greenfield packaging script that bundles both starter-kit themes into one lean downloadable ZIP, emitted into marketing-site's static download path and regenerated on build. This is the subsystem that makes the site's primary conversion (the starter-kit download) real. It does NOT wire the Download CTA or author the full README — those are ms-6-2.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator**: `templates/generator/general.md`, adapted as a **Node build-script brief** — a deliberate departure from the `self-contained-astro-subpackage` content shape that Phases 1–5 used, because the deliverable is a `.mjs` build script plus build-wiring, not an `.astro` page. Drew on general.md's build-script guidance, the `execFile` subprocess discipline, the surgical config-edit discipline, and the empty-`context[]` + runtime-read-list shape.
- **Evaluator**: `templates/evaluator/prompt.md`, adapted to a four-phase independent audit (mechanical build gates → subprocess/fixture-isolation/generated-artefact disciplines → unzip-and-assert packaging contract → browser activation re-verification). Isolated Sub-Package mechanical profile (root tokens `not-applicable`).
- **Documentation**: `templates/documentation/deviation.md` — the script carries real latitude (Sage pre-build mechanism, astro-hook shape, zip mechanism).

## Validations rationale

`[marketing-build, browser]` — corrected from the create-tasks index default `[build, browser]` to the marketing-scoped build token (confirmed present in `config/commands.json` as `marketing-build`).

- `marketing-build` is load-bearing twice: it confirms the site still builds AND that the astro build-hook regenerates the ZIP without hard-failing (the standalone-extraction guard bar).
- `build:kit` is run directly by the evaluator too (not a separate validation token — it is `node scripts/build-kit-zip.mjs`) to confirm standalone regeneration and idempotence.
- `browser` is the two-theme activation render check in docker WP — the first real validation of AVL assumption A1 (pre-built Sage renders on activation). It is an `agent-browser` gate run at the generator layer.
- No `marketing-test`: this task authors no voice-gated prose. The script lives under `scripts/` (outside the gate's `src/{pages,content,components,layouts}` scan roots) and the full README prose is ms-6-2's deliverable.

## Prompt design choices

- The generator prompt front-loads the four prescribed lessons and ties each to a concrete script-design requirement so the pitfalls cannot occur (args-array shell-outs; Sage pre-build in a throwaway copy with a clean-tree assertion; container-canonical activation paths; gitignored generated ZIP).
- Three maker-confirmed decisions are pinned in the prompt: (1) build-wiring = `build:kit` npm script + a graceful-skip astro build hook so standalone extraction does not hard-fail; (2) the `marketing-site/kit/README.md` placeholder-then-ms-6-2-authors cross-task contract; (3) Sage pre-build isolation via throwaway copy + clean-tree assertion.
- The prompt is explicit about the include/exclude set from research §5, with the Sage `public/build/` injection (git cannot list the gitignored build dir) called out as the one explicit add-on-top-of-tracked step.
- The browser deliverable instructs the generator to run `agent-browser` itself (the browser gate), with a grounded `browser-crash-fallback-via-analysis` path only if docker is genuinely unavailable — not a silent pass.

## Context files

Empty `context[]` by design (Mode-B runtime-read list). No static snapshots staged — the theme trees, research §5, `scripts/build-icons.mjs`, `astro.config.mjs`, and `package.json` are canonical live sources read at runtime; a frozen snapshot would go stale and these are stable canonical files.

## Predecessor deviations

ms-3-2 (the declared dependency) landed with **no deviations** (all three pages assembled exactly per brief). ms-3-3 (a practical predecessor for the download-button state) recorded that both "Download the starter kit" buttons in `StarterKitHero.astro` and `ConvertBand.astro` were left at `href="#"` as documented exemptions, explicitly deferred to "the downstream ZIP-packaging deliverable" — i.e. this task's ZIP (which ms-6-2 then wires). The prompt reflects this reality: ms-6-1 produces the ZIP at a stable public path; it does not touch the buttons.

## Concerns and risks

- **Docker availability for the activation check.** The Deliverable 5 two-theme activation is the richest validation but depends on a reachable docker WP stack and on `make up` not being sandbox-denied. The prompt provides a grounded fallback (`browser-crash-fallback-via-analysis`) but flags that a bare "could not test" is not acceptable. If docker is unavailable, A1 stays `Pending`.
- **Build-vs-extraction tension.** "Regenerate on build" (plan intent) conflicts with Phase 8 extraction, where the monorepo theme sources vanish from the standalone checkout. The graceful-skip guard resolves this for the build, but committing/regenerating the ZIP in the extracted repo remains an OPEN forward coordination note owned by Phase 8 (ms-8-2). Surfaced in the prompt and the documentation notes.
- **Sage pre-build weight.** Building Sage on every `marketing-build` is heavy (vite + possibly a composer/npm install). The throwaway-copy isolation adds cost. The generator may choose to reuse the committed `node_modules` (copied/symlinked into the throwaway tree) to avoid a full install; the hard requirement is only that the build *output* comes from the copy, not from writing into the committed theme. (Phase-6-review L1 fix) A **freshness-skip** guard is now explicitly sanctioned in Deliverable 2 — skip regeneration when the ZIP is newer than all theme sources — so Phase 7/8 repeat builds stay cheap without deleting the regenerate-on-build behaviour. (Phase-6-review L2 fix) Deliverable 1 now explicitly prohibits building in the committed theme "just this once"; the throwaway copy is non-negotiable and the human-decision gate calls this latitude point out for sign-off.

- **Hook ordering → `dist/downloads/` (Phase-6-review M1 fix).** The astro build hook must fire before Astro's `public/` → `dist/` static copy, or the regenerated ZIP lands in `public/downloads/` but is absent from the `dist/downloads/` the deployed site serves and the ms-6-2 CTA resolves to. The prompt now pins `astro:build:start` (not `build:done`) and both the generator Verify and the evaluator Phase 1 assert the ZIP is present in BOTH `public/downloads/` and `dist/downloads/` after `marketing-build` — so the failure is caught in ms-6-1 (which owns the hook) rather than deferred to ms-6-2's gate.

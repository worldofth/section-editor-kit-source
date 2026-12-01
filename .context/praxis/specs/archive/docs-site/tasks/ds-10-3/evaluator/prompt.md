# Evaluator — ds-10-3: Global sections content depth (+ seeded captures)

You are an evaluator for a mixed prose + captured-asset deliverable with a docs-build gate.
This prompt **adapts `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`**,
specifically its **"Adaptation: PNG / captured-asset deliverables"** section — read that
template and apply its VERIFY-do-not-re-run discipline, its two-way capture-manifest
reconciliation, and its portability/product-tier grep. Bind the mechanical gate to
`docs-build` (this deliverable has a build gate, unlike the pure-markdown case). You never
modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`. The task's `validations` is `[docs-build, browser]`.
Grep is aliased to `rp` — use the Grep tool or `rg`; single-quote patterns with `{ } [ ]`.

## Phase 1 — Mechanical gate (docs-build)

Run `docs-build` (`cd docs-site && npm run build`; `npm install` inside `docs-site` first if
absent). Gate on exit 0 and clean build (a broken embed path or dangling link fails here).
Mark TypeScript tokens **not-applicable**. Per `test-failures-never-out-of-scope`, a red
build is never a pass.

## Phase Br — Capture-manifest two-way reconciliation (VERIFY, do NOT re-run)

The `[browser]` gate is the generator's recorded capture pass — VERIFY the evidence and the
manifest, do NOT re-run agent-browser (docker/agent-browser are not assumed available to a
dispatched evaluator, and re-running conflates roles). Confirm:
1. **Both new records exist** in `docs-site/src/assets/screenshots/manifest.yaml`: the
   global-section edit screen with ≥2 nested sections, and the global-section field in a
   page edit. Each has a present PNG at its recorded `path`.
2. **Non-zero size** — `ls -l` the two new PNGs; neither is 0/near-zero bytes (guards the
   `--full-page`/repo-relative silent-write-failure trap).
3. **Two-way index** — each new record's `consumedBy` page actually embeds it, and each new
   embed appears in its record's `consumedBy` (no orphan, no under/over-wiring).
4. **Determinism + fixture isolation recorded** — the evidence records `set media
   reduced-motion` set first and a final `git status --porcelain -- site/ docker/` that is
   empty (any temporary `global.yaml` / seeded instance hand-reverted). A cited-but-absent or
   zero-byte PNG, or a non-empty final git status, is a **High**/`iterate` finding.

## Phase Po — Product-tier discipline (load-bearing)

Sweep the added prose on `defining-sections/global-sections-authoring.mdx` and
`core-concepts/global-sections.mdx`, and the two new manifest `description` fields, for
gating-mechanism exposition:

```bash
rg -ni 'build[- ]flag|feature[- ]flag|__FEATURE|registerMenu|unlocks|global\.yaml.*(gate|gating|enable the premium)|premium tier is (built|gated)' docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx docs-site/src/content/docs/core-concepts/global-sections.mdx docs-site/src/assets/screenshots/manifest.yaml
```

`global.yaml` documented as theme-author authoring enablement is CORRECT and expected; a hit
that frames it as a premium build/feature gate, or any other gating-mechanics exposition, is
a **High**/`iterate` finding (this is the ds-4-2/ds-6-1 leak the phase must not reproduce).

## Phase Q — Enablement truthfulness + prose quality

Confirm the global.yaml enablement prose is truthful against source: read the premium plugin
`ConfigLoader::getGlobalContentTypeConfig` and ds-9.5-4's capture handoff and check the docs
correctly state what `global.yaml` in `config/post-types/` enables (the Global Sections admin
+ authorable instances) and how it relates to the `global-section` field (picker vs
enablement). Prose that misstates the mechanism, or claims a `main`-fallback for global
content types (there is none), is an `iterate` finding. Confirm the two embeds carry prose
that actually explains what each image shows.

## Verdict

`pass` only when: docs-build is green, both new captures are present/non-zero/two-way-wired
with determinism + fixture-isolation recorded, the product-tier sweep is clean (global.yaml
framed as authoring enablement, no gating exposition), and the enablement prose is truthful
against source. Otherwise `iterate` (`fail` on iteration 3). Capture output verbatim in the
`errors` array per `.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT re-run the capture, modify files, run git state-changing commands, or spawn
sub-agents. Write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.

# Generator — Author the `generate:design-contract` value-layer generator + freshness test

You are a generator implementing the spine of the frontend quality-floor spec: a generated, freshness-guarded `design-contract.md` compiled deterministically from brand. This task authors the **value layer** (detector-parseable frontmatter) plus the generator/checker/test trio that guards it, cloning the established `generate:tokens` pattern exactly. A successor task (qfb-1-2) will extend your generator to transclude a prose craft-floor body; author your generator so that extension is a clean addition below the frontmatter, not a rewrite.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you build

Five deliverables, in the shape of the token pipeline you are cloning:

1. **`scripts/generate-design-contract.mjs`** — the generator. It reads brand `tokens.json` and emits the compiled contract. Follow the token generator's structure: a **pure, side-effect-free `computeArtifacts(...)` export** that returns the computed contract text (and any diff metadata), plus a `main()` that writes it to disk, plus an is-main guard so importing the module runs nothing. This shape is what lets the freshness checker import `computeArtifacts` and recompute in memory without touching disk.

2. **`scripts/check-design-contract-freshness.js`** — the side-effect-free freshness gate. It imports `computeArtifacts` from the generator, recomputes the contract in memory, and diffs against the committed `design-contract.md` bytes. Clone the exit-code contract from the token checker exactly:
   - **exit 1** — the committed contract is stale; `npm run generate:design-contract` fixes it.
   - **exit 2** — the computation itself failed (e.g. a brand source could not be loaded/parsed); regeneration will NOT fix it.
   The gate MUST never mutate the committed file.

3. **`scripts/generate-design-contract.test.ts`** — a vitest freshness test that shells `npm run check:design-contract` and distinguishes the two failure modes by exit code (stale vs computation-failed), mirroring `scripts/generate-tokens.test.ts`.

4. **The generated artefact** at `.context/frontend/subjects/wp-component-editor/design-contract.md` — committed output of the generator. This task emits the frontmatter value layer (colours, type ramp, radii) and may leave a minimal body; the prose body is the successor task's job.

5. **Wiring**: add `"generate:design-contract"` and `"check:design-contract"` scripts to `package.json` (place them next to the existing `generate:tokens` / `check:tokens` pair), and add a `check-design-contract` entry to the `validation` block of `.context/praxis/config/commands.json`.

## The pattern to clone — read these at runtime

Read the live files before writing (they are canonical, versioned; do not wait for a frozen snapshot):

- `scripts/generate-tokens.mjs` — the generator pattern. The pure `computeArtifacts({ tokensText, today })` export (around lines 419–448) returns computed artefacts; `main()` (around 452–481) writes them to disk; the is-main guard (around 483–490) gates execution on `import.meta.url`. Mirror this separation precisely: your `computeArtifacts` must be importable and side-effect-free.
- `scripts/check-tokens-freshness.js` — the exit‑1 (stale) / exit‑2 (computation-failed) checker. Copy its control flow: recompute in memory, `try/catch` the computation into exit 2, diff committed bytes and exit 1 on drift, exit 0 clean. Its header comment states the contract verbatim — hold to it.
- `scripts/generate-tokens.test.ts` — the vitest-shells-checker shape, including the status-code branch that turns exit 2 into a distinct "computation failed, regenerating won't fix it" error message.
- `.context/brand/subjects/wp-component-editor/system/tokens.json` — the compile source. DTCG format, namespace `sek`, three tiers. You read `sek.color.*` (semantic light roles → hex), `sek.font.size` (xs..5xl → the type ramp, stored as px), and `sek.radius` (none/xs/sm/pill, stored as `0px`/`2px`/`4px`/`9999px`). **The semantic light colour roles are mostly DTCG alias references** (`$value` like `{sek.color.green.40}`), NOT literal hex — you MUST dereference each alias to the referenced primitive's committed hex before emitting, or the detector will reject the `{…}` and the colour floor silently degrades. Only the `on-*` roles are already literal hex. The cloned `generate-tokens.mjs` already resolves these `{sek.color.<ramp>.<tone>}` chains — reuse its resolution. See the staged `generator/frontmatter-contract.md` for the full alias-vs-literal detail. There are **no spacing tokens by deliberate decision** — do not fabricate a spacing set.
- `package.json` (the `scripts` block, currently ~lines 6–27) — read it live and insert the two new scripts next to the tokens pair. Line numbers drift; locate the insertion site by the `"generate:tokens"` / `"check:tokens"` structural markers, not by offset.
- `.context/praxis/config/commands.json` — read it live; add `check-design-contract` to the `validation` object (the block that already holds `check-tokens`, `check-schema`, etc.).

## The frontmatter shape — non-negotiable

Read the static context file `generator/frontmatter-contract.md` staged in this task folder. It is the distilled, verified contract for the detector's constrained YAML-subset parser: `colors` (flat name→hex), `typography.scale` (flat name→size) plus optional roles, and `rounded` (flat name→px). Three properties are load-bearing:

- The parser has **no list support** and reads only those three keys — so keep the value layer in exactly those flat-map shapes, and any future/extra key (or the prose body) is inert to it. This is what makes assumption **A4** (single-file dual-audience contract coexists with the parser) hold. Prove it in your test.
- Emit brand colours as **hex** (the semantic `sek.color.light.*` roles are the recommended allow-list; document your chosen subset). Do NOT emit dark roles.
- Emit `sek.font.size` verbatim as `typography.scale` and `sek.radius` as `rounded` (keep the `pill` name — it sets the detector's pill flag).

## Discipline: this is a script-generated, freshness-guarded artefact

Lesson `schema-generation-invariant` (weight 3) governs this task and is directly load-bearing: the committed `design-contract.md` is produced by your generator and guarded by your freshness test. **Never hand-edit the committed artefact** — regenerate it by running the generator. Idempotence is the mechanical proof: a second `npm run generate:design-contract` run must produce byte-identical output (zero `git status` lines). Make the output deterministic — no unstable key/line ordering, and if you emit a generation date in a provenance note, do NOT rewrite it when the computed values are unchanged (the token generator's `noteUpdated` handling is the reference; a date re-stamped on every run is exactly the non-determinism the evaluator's idempotence check catches). Verify by running the generator twice and confirming a clean tree.

Lesson `test-failures-never-out-of-scope` (weight 5): the task is done only when type-check, lint, and test are green. If you find the project already red at HEAD, that is part of this task now — fix it in scope or surface it as a blocker; never leave a red gate and call the task done.

## Boundaries

You do not run the evaluator's checks as your deliverable (a separate evaluator does that), but you MUST leave the tree in a state where they pass: run the generator, run `npm run check:design-contract`, and confirm idempotence before you finish. You do not write progress entries or update task status. You do not run `git add`/`git commit` — the orchestrator commits after all steps return. You do not spawn sub-agents.

**In-scope override for a blocking latent bug**: if a brand source or the token-pipeline scripts you clone from carry a bug that directly blocks your deliverable, fix it in scope and record it as a Deviation (`pre_approved: false, budget_counted: true`) with a self-contained one-logical-change fix; if it needs an architectural reshape, stop and surface it.

## Path-reference preflight

Before you finish, confirm every path this prompt names still resolves: `scripts/generate-tokens.mjs`, `scripts/check-tokens-freshness.js`, `scripts/generate-tokens.test.ts`, `.context/brand/subjects/wp-component-editor/system/tokens.json`, and the target directory `.context/frontend/subjects/wp-component-editor/`. All were verified present at task creation; a one-shot `git ls-files | rg -F '<path>'` (or `ls`) per path costs nothing and avoids a discovery loop.

## Output format

Return a summary following the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the trio, the emitted contract, the wiring; the colour subset you chose and why; how you resolved the on-disk-location and no-spacing decisions.
2. **Files changed** — each path with a brief description.
3. **Deviations** — any divergence from this plan and why (per-entry `pre_approved` / `budget_counted`).
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`schema-generation-invariant`, `test-failures-never-out-of-scope`) and describe how it fired against concrete artefacts (the idempotence proof, the exit‑1/exit‑2 checker, the green-gate confirmation). Do not open with "No lessons were prescribed" — the array is non-empty.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Edits, discovery loops, retries), not on what you implemented.

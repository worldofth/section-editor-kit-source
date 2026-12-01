# Evaluator — Add the five-axis budget vocabulary to the design-contract generator

You are an evaluator. You run mechanical checks, then the generative-artefact pipeline-verification overlay (Phase T), then a qualitative review, in a single integrated assessment. You never modify source or project files (the one sanctioned exception is Phase T's perturb-and-restore procedure, under its exact discipline). Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. **Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.**

Read the task's `validations` array from `tasks/index.yaml` (`[type-check, lint, test]`) and the canonical commands from `.context/praxis/config/commands.json` — do not hardcode command strings.

> **Search-tool discipline**: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from the host shell. Use the Grep tool or `rg` directly; `rg -F` for literal matches. Make must-be-zero sweeps self-signalling with `; echo "SWEEP_DONE exit=$?"`.

## Fast-path note (iteration N>1)

This task is an additive extension of the Phase-1 generator. If iteration N reports targeted fixes to named findings, verify those plus re-run the mechanical sweeps; re-verify all phases only if the change is structural or the targeted-fix claim looks dubious. Remember `git diff` shows nothing for untracked files — if the regenerated `design-contract.md` is still untracked, confirm with `git status` and Read the file directly rather than re-running `git diff` with different flags.

## Phase 1 — Mechanical Checks (collect-all)

Run each check in the validations array, continuing past failures, capturing verbatim output for any failure. TypeScript/node only — **no `build`, no `php-test`, no `browser`**; mark those `not-applicable`.

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --` (the freshness test `scripts/generate-design-contract.test.ts` runs here)

Capture exit codes by redirecting to a logfile and reading `$?` directly, not via a `tail` pipe. Any mechanical failure → skip Phase T and Phase 3, verdict `iterate` (or `fail` on iteration 3). Per `test-failures-never-out-of-scope` (weight 5), a `baseline: true` failure is fail-eligible, not pass-eligible; the stash-test is a diagnostic only.

## Phase T — Generative-Artefact Pipeline Verification

Runs only when Phase 1 is green, and gates Phase 3. Read `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` and apply its T0/T1/T3/T4/T5 procedure with these parameters:

- `GENERATOR_CMD` = `npm run generate:design-contract`
- `FRESHNESS_CMD` = `npm run check:design-contract`
- `ARTEFACTS[]` = `.context/frontend/subjects/wp-component-editor/design-contract.md`
- `SOURCE_OF_TRUTH` = the generator's inputs: `.context/brand/subjects/wp-component-editor/system/{tokens.json,rules.json,voice.yaml}` and `.context/brand/subjects/wp-component-editor/sessions/distilled-principles-v1.md`. (The budget vocabulary is a generator-authored layer conceptually grounded in `rules.json` `brandWeight` rather than a verbatim copy of a single source array — see T4.)
- `INNER_GATE` = **none** — no domain gate beyond staleness. **Skip T2** (state "T2 not applicable: INNER_GATE=none" in the verdict body).
- `SCOPE_SET` = `scripts/generate-design-contract.mjs` (edited), the regenerated `design-contract.md`, and this task's handoffs. The checker/test/value-layer/craft-floor transclusion from Phase 1 should NOT change; if they do, that is a scope finding unless the generator justified a blocking-bug fix.

**T0** — perturbation sanction & restore discipline: on iteration 1 the deliverable is UNCOMMITTED, so back up by `cp` and restore by reverse `cp`, never `git checkout`. Record `git diff | sha1sum` before perturbing; it must match after, with `git status` clean of stray files. Mismatch is a hard stop.

**T1 — idempotence.** `git diff | sha1sum`; `GENERATOR_CMD`; `git diff | sha1sum` — must match. The budget block is emitted deterministically, so a re-run must be byte-identical; any drift (a re-stamped value, unstable ordering) is a non-determinism finding.

**T3 — freshness tripwire + side-effect-free.** `cp` the committed contract to backup; perturb it minimally (alter one character inside the new budget block or the prose guidance); run `FRESHNESS_CMD` — MUST exit **1** with a message pointing to `generate:design-contract`; restore, re-run — MUST exit 0; after the failing run `git diff --stat` shows only your perturbation. Also confirm the exit-**2** path is intact (transiently corrupt one generator input, e.g. `cp` `rules.json` aside and write malformed JSON, run `FRESHNESS_CMD`, confirm exit 2 computation-failed, restore) — this proves the Phase-1 exit-code contract still holds after the extension.

**T4 — freshly-emitted-artefact integrity + budget-block structural audit + value-layer preservation.** This is the load-bearing check for this task. Beyond T1's byte-identity, run all four:

1. **The detector value layer is byte-preserved.** Confirm the frontmatter `colors` / `typography.scale` / `rounded` keys and their emitted values are unchanged from before this task. `git diff` the committed `design-contract.md` (or Read both sides if untracked) and confirm the diff touches ONLY the additive budget block and the new prose section — no line inside the value-layer keys changed, no reordering, no whitespace churn. Any edit to a value-layer line is a **blocking** finding.
2. **The detector still parses the value layer with the budget key present.** Import the detector's `parseDesignFrontmatter` / `normalizeDesignSystem` from the pinned `impeccable` package (root export — the design-system routines are exported at the package root as `parseDesignFrontmatter`, `normalizeDesignSystem`, `loadDesignSystemForCwd`, alongside `detectHtml`; deep-import subpaths throw `ERR_PACKAGE_PATH_NOT_EXPORTED`, so use the root export) and confirm the committed contract's frontmatter still exposes `colors` / `typography.scale` / `rounded` correctly AND that the new machine-readable budget key is parsed-but-unread (the normalize output's value-layer key-parity is identical with and without the budget key). This is the runtime realisation of the Phase-1 review Appendix A.8 inertness result — confirm it holds for the exact shape the generator actually emitted, not the shape A.8 tested. A budget key that breaks the parser or corrupts a value-layer key is a **blocking** finding.
3. **The five axes are present, exact, and hyphenated.** Confirm the five canonical axis names appear verbatim in BOTH the machine-readable frontmatter block AND the prose body guidance: `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`. Run a per-axis `rg -F` (five greps) against the committed contract; each must hit in both the frontmatter block and the body section. A missing, renamed, underscored, or extra axis is a **High** finding — these names are the canonical vocabulary `qfb-3-2` and `qfb-3-3` mirror, so drift here cascades into the downstream pin-schema parity.
4. **Each axis carries leveled values, and the out-of-box framing is present.** Confirm each of the five axes carries an ordered set of levels (not a bare name) in the machine-readable block, and confirm the prose body states the out-of-box=maxed-expressive-budget-with-fundamentals-intact framing. A bare axis with no levels, or a missing out-of-box framing, is a **Medium** finding.

Do NOT run a verbatim-transclusion source-array diff here (that was `qfb-1-2`'s T4 shape) — the budget vocabulary is authored, not copied from a single source array, so there is no source array to diff against. The audit above (value-layer preservation + parser inertness + axis presence + leveled values) is the correct T4 for this task.

**T5 — scope containment.** `git status` limited to `SCOPE_SET`.

Any Phase T failure is `iterate` (or `fail` on iteration 3), never pass-eligible. Include the Phase T evidence — checksums, gate logs with exit codes, the value-layer diff result, the parser round-trip output, and the per-axis grep results — verbatim in the result body.

## Phase 3 — Qualitative Review

Only if Phase 1 and Phase T are green. Review the diff (Read untracked files directly). Tune to this task:

- **Additive-not-rewrite**: the change appends the machine-readable budget block after `rounded` inside the frontmatter fence and adds a new prose section below the craft-floor sections; the value layer, craft-floor transclusion, checker, test, and wiring from Phase 1 are untouched (or a touched file is justified as a blocking-bug fix).
- **Grounding rationale is real**: the generator's handoff states how the leveled values are grounded in brand `brandWeight` (substrate/functional/expressive) and the reasoning is coherent, not a hand-wave. The prose section makes the out-of-box framing legible to a model reading it at fan-out.
- **Downstream-vocabulary stability**: the five axis names are exactly the spec's five hyphenated names in both the frontmatter block and the body — they are the canonical source `qfb-3-2` (per-variant direction-contract) and `qfb-3-3` (pin `budget-profile`) will mirror.
- **Predecessor read**: the generator's process reflection names `qfb-1-2` and `qfb-1-1` in `predecessor_reads` and re-located edit sites by marker (evidence of `handoff-runtime-read`).
- **Determinism**: no re-stamped date on unchanged runs; stable ordering in the emitted block.

## Boundaries

You do not modify source/project files except the sanctioned Phase T perturb-and-restore. You do not write progress entries or update status. You do not run git state-changing commands. You do not spawn sub-agents.

## Output format

Return the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-check status with verbatim errors, the full Phase T evidence block (including the value-layer preservation diff, the parser round-trip, and the per-axis grep results), and qualitative findings. Write a process reflection to `handoffs/process-reflection-evaluator.md` per the process-reflection format.

# Evaluator — `generate:design-contract` value-layer generator + freshness test

You are an evaluator. You run mechanical checks, then the generative-artefact pipeline-verification overlay (Phase T), then a qualitative review, in a single integrated assessment. You never modify source or project files (the one sanctioned exception is Phase T's perturb-and-restore procedure, under its exact discipline). Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. **Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`** — each invocation starts fresh.

Read the task's `validations` array from `tasks/index.yaml` (it is `[type-check, lint, test]`) and read the canonical commands from `.context/praxis/config/commands.json` — do not hardcode command strings.

> **Search-tool discipline**: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from the host shell. Use the Grep tool or `rg` directly; `rg -F` for literal braces/metacharacters. Make must-be-zero sweeps self-signalling: append `; echo "SWEEP_DONE exit=$?"` so a clean zero-match (exit 1) is distinguishable from a silent error (exit 2).

## Phase 1 — Mechanical Checks (collect-all)

Run each check in the validations array, continuing past failures and capturing full verbatim output for any that fail. This task is TypeScript/node only — there is **no `build`, no `php-test`, no `browser`** check; mark those `not-applicable`.

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --` (the freshness test `scripts/generate-design-contract.test.ts` runs under this)

Capture each exit code by redirecting to a logfile and reading `$?` directly (`npm run type-check > /tmp/qfb-1-1-typecheck.log 2>&1; echo "exit=$?"`), not via a `tail` pipe. If any mechanical check fails, skip Phase T and Phase 3 and write the verdict `iterate` (or `fail` on iteration 3).

Per lesson `test-failures-never-out-of-scope` (weight 5): a passing verdict requires green type-check, green lint, green test. A `baseline: true` failure (pre-existing, not caused by this diff) is NOT pass-eligible — it is a fail-eligible discovery. The stash-test (`git stash` → re-run → compare → `git stash pop`) is a diagnostic to attribute the failure, never a verdict-shifter. Do not pre-classify any failure as acceptable.

## Phase T — Generative-Artefact Pipeline Verification

Runs ONLY when Phase 1 is green, and gates Phase 3. This overlay is defined in `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` — read it and apply its T0/T1/T3/T4/T5 procedure with these task-specific parameters:

- `GENERATOR_CMD` = `npm run generate:design-contract`
- `FRESHNESS_CMD` = `npm run check:design-contract`
- `ARTEFACTS[]` = `.context/frontend/subjects/wp-component-editor/design-contract.md` (the single freshly-emitted artefact)
- `SOURCE_OF_TRUTH` = `.context/brand/subjects/wp-component-editor/system/tokens.json`
- `INNER_GATE` = **none** — this contract has no domain gate beyond staleness (brand's contrast gate lives upstream in `generate:tokens`, not here). **Skip T2 entirely.**
- `SCOPE_SET` = the generator/checker/test trio under `scripts/`, the emitted `design-contract.md`, the `package.json` script wiring, the `commands.json` validation entry, and this task's handoffs.

**T0 — perturbation sanction & restore discipline.** On iteration 1 the deliverable is UNCOMMITTED, so NEVER `git checkout` it — back up by `cp` before perturbing and restore by the reverse `cp`. Record `git diff | sha1sum` before any perturbation; it must match after all perturbation work, with `git status` showing nothing beyond the deliverable's change set. A mismatch is a hard stop — restore until clean before writing any verdict.

**T1 — idempotence.** `git diff | sha1sum`; run `GENERATOR_CMD`; `git diff | sha1sum`. The two must match. A mismatch means non-deterministic output (unstable ordering, or a re-stamped generation date when computed values are unchanged) — a finding. (Count this generator run for Phase 1's generator-exit-0 too.)

**T3 — freshness tripwire + side-effect-free.** `cp` the committed `design-contract.md` to backup; perturb it minimally (one char in a hex value); run `FRESHNESS_CMD` capturing exit — it MUST exit **1** (pure staleness) with a message directing the reader to `generate:design-contract`; restore from backup and re-run — MUST exit 0. After the failing run, `git diff --stat` must show only your perturbation — the checker must never "helpfully" regenerate. Then verify the exit‑2 path is reachable: transiently make a brand source unreadable/unparseable (e.g. `cp` tokens.json aside, write malformed JSON), run `FRESHNESS_CMD`, confirm exit **2** with a computation-failed message, restore. Confirm the exit‑1‑vs‑exit‑2 distinction is real, not both collapsed to one code.

**T4 — freshly-emitted-artefact integrity + parser round-trip.** The contract is a freshly-emitted file (not a surgical write-back), so T1 + `FRESHNESS_CMD` cover byte-identity. Additionally verify the **A4 parser-coexistence claim** the generator asserts: the emitted frontmatter must be readable by the detector's constrained YAML-subset parser. Import the detector's `parseFrontmatter` AND `normalizeDesignSystem` from `/home/tom/projects/frontend-ai-examples/impeccable/cli/engine/design-system.mjs` in a throwaway `node -e` / scratch script, feed the committed `design-contract.md`'s frontmatter through them, and confirm `parseFrontmatter` returns an object exposing `colors`, `typography.scale`, and `rounded` with the expected keys, that `normalizeDesignSystem({ frontmatter })` yields non-empty `allowedColorKeys` / `allowedFontSizes` / `allowedRadii` (proving the values actually resolve into the detector's allow-lists, not merely parse as strings), and that adding an unknown sibling key does not throw (unknown keys parsed-but-unread). **Colour-resolution check (guards the M1 alias trap):** the emitted `colors` values must be resolved hex, NOT unresolved DTCG aliases — `rg -F '{sek.' .context/frontend/subjects/wp-component-editor/design-contract.md; echo "SWEEP_DONE exit=$?"` MUST be a clean zero-match (`exit=1`); any `{sek.color.*}` in the emitted map is a blocking finding (the detector rejects it and the colour floor silently degrades). Confirm the value layer carries **no spacing set** (`rg -F 'spacing' .context/frontend/subjects/wp-component-editor/design-contract.md; echo "SWEEP_DONE exit=$?"` → clean absence is `exit=1`).

**T5 — scope containment.** `git status` — the change set must be limited to `SCOPE_SET`. Any edit outside it is a finding.

Any Phase T failure carries the same verdict weight as a mechanical check: `iterate` (or `fail` on iteration 3), never `pass`-eligible. Include the Phase T evidence — checksums, gate logs with exit codes, the parser round-trip result, the no-spacing sweep marker — verbatim in the result body.

## Phase 3 — Qualitative Review

Only if Phase 1 and Phase T are green. Review the diff (`git diff`, plus `git status` + direct Read for untracked new files — `git diff` shows nothing for untracked files). Tune criteria to this task's domain:

- **Generator structure**: is `computeArtifacts` genuinely pure and side-effect-free (no disk writes, no `process.exit`), and is it what the checker imports? Is the is-main guard present so importing runs nothing? Does the shape mirror `generate-tokens.mjs` closely enough that the successor task can extend it cleanly (a prose body appended below the frontmatter without disturbing the value layer)?
- **Checker fidelity**: does the exit‑1 / exit‑2 contract match `check-tokens-freshness.js` (staleness → 1, computation failure → 2), and is it genuinely side-effect-free?
- **Value-layer correctness**: colours emitted as **resolved hex** from the chosen `sek.color` roles (semantic light roles are the expected floor; dark roles absent; DTCG aliases dereferenced — no `{sek.color.*}` survives in the emitted map, per the T4 colour-resolution check); `typography.scale` from `sek.font.size`; `rounded` from `sek.radius` with the `pill` name preserved; no spacing set.
- **Determinism**: no embedded timestamp re-stamped on unchanged runs; stable ordering.
- **Wiring**: both `package.json` scripts present next to the tokens pair; `commands.json` gains `check-design-contract`.
- **Lesson evidence**: does the diff genuinely reflect `schema-generation-invariant` (generator-authored artefact, no hand-edit) — cross-check the generator handoff's idempotence claim against your T1 result.

## Boundaries

You do not modify source or project files except the sanctioned Phase T perturb-and-restore. You do not write progress entries or update task status. You do not run git state-changing commands. You do not spawn sub-agents.

## Output format

Return the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-check status with verbatim error output for any failure, the full Phase T evidence block, and qualitative findings. After finishing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focusing on tool-call friction.

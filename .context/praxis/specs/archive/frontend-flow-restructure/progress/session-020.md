# Session 020 — ffr-7-1 Documentation

**Task:** ffr-7-1 — Rework the init route SKILL — scaffold the altitude structure + Astro playground project; update the drift-guarded inline infra mirrors

**Timestamp:** 2026-08-19T10:00:00Z

**Status:** passed (after two generator-evaluator iterations)

## Summary

ffr-7-1 reworked the `/frontend init` route SKILL from the retired plain-Vite / `.html` playground substrate to the Astro build-then-serve substrate, and made paired reciprocal drift-guard touches on the real committed playground infra to keep the SKILL's inline mirrors byte-matching their real sources. The work completed after two iterations: the generator-1 iteration produced the full rework, the evaluator-1 iteration surfaced a structural finding (tsconfig.node.json scope boundary violation), and the generator-2 iteration reverted the tsconfig edit to its pre-task state per the evaluator's remediation guidance, leaving the core work (SKILL rework, seven mirrors, drift-guard reciprocity, coordination-note closures, vite.config.ts deletion) intact and sound.

## Deviations from Plan

Five pre-approved deviations were expected per the task briefing and documented by the generator; one runtime, surfaced-but-not-self-resolved deviation emerged during iteration 1 and was correctly handled in iteration 2:

### Pre-Approved Deviations (Task Briefing)

1. **Frontmatter `description` rewrite** — The SKILL's frontmatter `description` was rewritten to reflect the Astro/altitude substrate (authorised override of `praxis-route-update.md`'s no-frontmatter rule because the substrate genuinely changed). Core fields preserved verbatim: `name: init`, `argument-hint: <target>`, `user-invocable: true`, `model: sonnet`, `effort: max`.

2. **File-count reshaping of the inline mirror set** — The mirror set grew from five files (the retired `.html`/Vite set) to seven files (the Astro set): File 1 the per-target `.astro` placeholder (no drift-guard), Files 2–7 the shared infra — `PlaceholderCard.astro`, `astro.config.mjs`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`, and `.gitignore` — each present-then-skip / absent-then-lay-down. Rationale: the Astro build model and altitude scaffolding require new artefacts; the mirror-parity discipline mandates byte-identical mirrors + reciprocal drift-guards for all shared infra.

3. **Deletion of the inert `playground/vite.config.ts`** — The file was deleted via `git rm` as human-approved at task creation. Grep preflight confirmed only one non-file-itself reference: `tsconfig.node.json`'s `include` array listing the path; the deletion stands and does not require reversal.

4. **Acceptance of the unstyled `dist/index.html`** — The generated nav shell remains deliberately unstyled (an accepted standing deviation from `ffr-1-review`), with the styled-shell decision deferred to Phase 8 if reframed as a browse surface. Recorded in both the SKILL prose and the closed coordination-note.

5. **Altitude collection-folder scaffold shape** — The SKILL now creates `pages/`, `sections/`, and `elements/` empty collection folders under the target (replacing flat `wireframes/`/`library/`). Per-instance subfolders and their `wireframes/`/`design/` are left to downstream routes to create at runtime.

### Runtime Deviation — Surfaced Finding (Iteration 1 → Iteration 2)

**Stale `tsconfig.node.json` include entry left untouched.** Iteration 1 deleted `playground/vite.config.ts` and also edited `tsconfig.node.json` to remove the now-stale `"playground/vite.config.ts"` `include` entry, self-classifying this as a "bounded in-scope cleanup" necessary to keep `type-check` green. The evaluator empirically disproved the necessity: `tsc -b --noEmit` tolerates a listed `include` path that no longer exists and exits 0 either way. The generator prompt (`generator/prompt.md` § "Paired real-file touches") reserved exactly this scenario — a live-reference hit during the pre-delete grep — for a **stop-and-surface** response rather than generator self-authorization. Iteration 2 reverted `tsconfig.node.json` to its pre-task (HEAD) state via `git checkout HEAD -- tsconfig.node.json`, restoring the entry. The file is now entirely out of this task's change set and surfaces as an open, unresolved finding for future consideration (recorded as an open finding in the generator-result-2 handoff, candidate for cleanup in a future task if the tsconfig surface is ever revisited). This is the correct disposition per the evaluator's remediation option (a): the entry is **deliberately left untouched** — it is out of this task's declared real-file scope (comment/drift-guard-only, plus the one named `vite.config.ts` deletion), has no functional effect, and is surfaced as a standing item rather than self-resolved unilaterally.

## Coordination Notes

### Closures

Two standing coordination notes from `scripts/generate-playground-nav.mjs` that this task owned were resolved:

```
COORDINATION-NOTE (closed: ffr-7-1): [ffr-1-2] scripts/generate-playground-nav.mjs — init/SKILL.md mirror described the retired plain-Vite model (resolved: Phase 7 lockstep update reworked the mirror to the Astro build-then-serve model)
```

```
COORDINATION-NOTE (closed: ffr-7-1): [ffr-7-1] scripts/generate-playground-nav.mjs — unstyled dist/index.html styled-shell decision (resolved: accepted unstyled index as a standing deviation; styled shell deferred to Phase 8 if reframed)
```

Both origin tags (`[ffr-1-2]`, `[ffr-7-1]`) and drift descriptions are preserved verbatim per the carry-forward integrity check.

### Standing Items

**Stale `tsconfig.node.json` include entry** (surfaced, not resolved) — The `include` array still lists `"playground/vite.config.ts"`, which now points at a file this task deleted. This is recorded as an open finding in the generator-result-2 handoff as a candidate cleanup for a future task if the tsconfig config surface is ever revisited. It has no functional effect on any validation gate.

## Assumption Validation Log Audit

The spec's Assumption Validation Log carries six rows (A1–A6), all of which closed in earlier phases (A1 at Phase 1 review; A2, A6 at Phase 2; A3 at Phase 5; A4 at Phase 3 review). A5 (the light v1 `library` with reference mechanism only) remains Pending and closes in Phase 8 per plan.

**Phase 7 disposition:** No AVL row closes in this phase. The altitude collection-folder scaffold (created by this task in the init SKILL) is a structural artefact that instantiates the altitude vocabulary already validated at A4's Phase 3 closure (the graph schema with altitude reconciliation). No new evidence in this phase affects any assumption's validation method. Phase 7's init rework adds no colour/temperature to any A1–A6 validation pathway.

## Lessons Applied

The generator reported applying six load-bearing lessons; the documentation step confirms all six are present in the code:

1. **`inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2)** — The spine of this task. Every shared-infra mirror was reproduced to byte-match its real source (verified by extract-and-diff against the real sources across all seven mirrors), and every real source now carries a reciprocal drift-guard. The lockstep note in Step 3 was rewritten to name the current seven-file mirror set. Functional-code parity checks all returned IDENTICAL across all mirrors (File 3 `astro.config.mjs` byte-identical from import onward; File 6 nav-generator functional body byte-identical modulo reciprocal header and coordination notes). The task is the embodiment of this lesson.

2. **`schema-generation-invariant` (weight 3)** — Applied **analogically** to the `dist/index.html` built-output model. The SKILL now instructs regeneration of `playground/dist/index.html` via `design:build` (which recreates `dist/` and runs `design:nav`), never hand-editing. Unlike the schema/token artefacts the lesson is grounded in, `dist/index.html` is gitignored and carries no freshness test — the transferred discipline is the "run the generator, never hand-edit the artefact" core, not a freshness-gate citation. The SKILL frames it exactly that way.

3. **`agent-git-discipline` (weight 3)** — Used `git rm` for the deletion and ran **no** `git commit`; the orchestrator owns commits. Working tree left staged/modified only. Re-affirmed in iteration 2 with the `git checkout HEAD` revert (also no commit).

4. **`test-failures-never-out-of-scope` (weight 5)** — Ran `type-check` (clean), `lint` (clean), and the nav/design-script test trio (43 passed) after the vite.config.ts deletion and all real-file edits in iteration 1; re-ran all three gates in iteration 2 after the tsconfig revert (all clean). The revert did not require any compensating fix, confirming the gate was never dependent on the tsconfig edit. Fixed the tsconfig stale-include observation to the correct scope-boundary disposition (surfaced, not self-resolved) rather than passing it through as a red gate.

5. **`out-of-scope-validation` (weight 5)** — The iteration-2 revert correctly re-classified the tsconfig entry as an out-of-declared-scope touch and surfaced it rather than self-resolving, matching the prompt's reserved stop-and-surface boundary. The prior iteration's unilateral resolution was the error the evaluator caught; the remediation in iteration 2 is the lesson in action.

6. **`handoff-runtime-read` (weight 5)** — Re-read the live infra files and the ffr-1-2 / ffr-3-1 predecessor context (progress index + coordination notes in the real nav generator) before drafting both iterations; the task prompt's coordination-note section explicitly references the open notes found by the generator at runtime.

Additionally, two universal lessons are load-bearing in the task's execution and documentation:

7. **`cross-source-schema-parity` (weight 5)** — The seven-mirror set (Files 2–7) maintains byte-symmetric parity across all sources; every edit to a real shared-infra file must be reciprocally reflected in its corresponding SKILL mirror, or vice versa (the seed-file is documented per task). The evaluator's Phase P (mirror-parity audit) confirmed all seven mirrors byte-match their real sources, with all reciprocal drift-guards bidirectional.

8. **`fix-all-errors` (weight 5)** — The iteration-1 discovery of the tsconfig scope violation was handled immediately in iteration-2 without deferral or hand-waving; the fix was minimal and targeted (revert the one file), re-ran all gates to confirm no regression, and correctly re-classified the unresolved item as out-of-scope. No red gates were passed through.

## Disposition Shifts

### Reinforced Patterns

- **Structural scope boundaries matter.** The iteration-1 miss (overriding the prompt's stop-and-surface instruction) was caught by the evaluator's structural check, not a functional break. The iteration-2 remediation confirms that **declared edit scope is the enforcing lever** — the prompter knows why certain files are off-limits (config-surface vs. source-surface, boundary decisions, schema-editing authority), and the stop-and-surface instruction is the mechanism for flagging boundary-crossing before it ships. The task's handling of the iteration-1 finding is the correct shape for future boundary-violation encounters: revert the out-of-scope edit, surface the finding, and record it as an open item for downstream consideration.

- **Byte-identical parity checks are load-bearing.** Every mirror in the seven-file set was verified independently by the evaluator via extract-and-diff against the real sources, with zero tolerance for divergence. The generator's iteration-1 handoff included detailed acceptance reasoning with cold-read preflight tables, per-file mirror-parity confirmations, and functional-code body comparisons. This level of detail is not over-verification; it is the **audit trail** that later phases and reviews rely on.

- **Test-failures-never-out-of-scope is universal.** The tsconfig discovery in iteration-1, though structurally a finding, was not left as a "red gate passed through" situation. The generator re-ran all three validation gates in iteration-2 after the revert, confirming that the gate health was correctly understood and that no compensating fix was needed. The discipline is not "run tests once per iteration" but "tests are the heartbeat of scope and correctness; all gates must be green at handoff."

### New Patterns

- **Surface findings require explicit disposition, not silence.** The iteration-2 decision to record the tsconfig entry as an open, unresolved finding (out-of-declared-scope, no functional effect, candidate for future revisit) is the correct shape when the generator discovers a cross-file reference during a targeted deletion. The finding is not "bury it and hope no one notices" and not "self-resolve it to clean it up"; it is "name it, explain why it is out of scope, and flag it for future consideration." This pattern applies broadly to any time a prompt reserves a decision (e.g., "surface that as a finding and stop") for a downstream gate (human review, another phase, another task).

## Derivation Notes

### Session Number Selection

Session 019 recorded the ffr-6-review completion (Phase 6 review passed, session-019.md). ffr-7-1 is the next task; this is session 020.

### Iteration Handling

The task completed after two generator-evaluator iterations:
- **Iteration 1:** Generator produced full rework + seven mirrors + drift-guard reciprocity + coordination-note closures + vite.config.ts deletion. Evaluator returned `iterate` with one Phase S structural finding (tsconfig.node.json scope boundary violation).
- **Iteration 2:** Generator reverted tsconfig.node.json to HEAD, left all other deliverables intact, re-ran all validation gates (all green), and re-reported the finding as an open, surfaced item in the deviations block. Evaluator reported `pass`.

Both iterations' handoffs are recorded in the task's `handoffs/` folder: `generator-result-1.md`, `evaluator-result-1.md`, `generator-result-2.md`, plus the absent evaluator-result-2.md (evaluator did not return a second result file, only reported `pass` in the orchestrator log — documented in the orchestrator's intent).

### Spec Context

This documentation step is performed after the full orchestrator run, with both generator and evaluator results available. The prompt file (`documentation/prompt.md`) pre-authorized all five task-briefing deviations and provided explicit guidance on the two coordination-note closures and the AVL disposition.

## Validation Gates

All three core gates remain green:
- `npm run type-check` — clean (confirms tsconfig state and no file-reference errors)
- `npm run lint` — clean
- `npm run test -- scripts/generate-playground-nav.test.ts scripts/design-floor.test.ts scripts/design-motion.test.ts --run` — 43 passed (validates nav generator + design scripts, confirming real-file comment edits and structural rework do not regress)

Git status after iteration 2 shows exactly eight source paths (7 M + 1 D) plus task-folder bookkeeping (`handoffs/` files); no unintended files; no commits made (per `agent-git-discipline`).

## References

- Generator iteration 1: `handoffs/generator-result-1.md` — full SKILL rework, seven mirrors, drift-guard reciprocity, coordination-note closures, vite.config.ts deletion, tsconfig.node.json edit (pre-cursor to iteration-2 fix)
- Evaluator iteration 1: `handoffs/evaluator-result-1.md` — Phase 0 regression guard: 68 tests passed; Phase S structural finding (tsconfig.node.json scope boundary); Phase P mirror-parity audit: all seven mirrors pass byte-match verification; Phase Q qualitative review: all findings pass
- Generator iteration 2: `handoffs/generator-result-2.md` — tsconfig.node.json reverted to HEAD, all other deliverables preserved, validation gates re-run and confirmed green
- Documentation prompt: `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/documentation/prompt.md` — task briefing, pre-approved deviations, coordination-note closures, AVL audit, bookkeeping

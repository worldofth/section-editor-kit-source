# Generator Result — ffr-7-1 (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict
`iterate` with one Phase S structural finding against `tsconfig.node.json`. The iter-1
deliverable is preserved at `generator-result-1.md`; this handoff documents only the
delta. The evaluator's Phase P (mirror-parity, all seven mirrors), Phase Q (qualitative /
surgical-diff scope-containment), and Phase 0 (no-regression) all PASSED in iter-1 and are
not re-litigated here — the single finding was scoped to one file.

## What Was Fixed

### Finding (Phase S) — `tsconfig.node.json` edit outside declared real-file scope

The iter-1 dispatch deleted `playground/vite.config.ts` (sound, human-approved, kept) but
*also* edited `tsconfig.node.json` to remove the now-stale `"playground/vite.config.ts"`
`include` entry, self-classifying it as a bounded in-scope cleanup "necessary to keep
type-check green." The evaluator empirically disproved that necessity: `tsc -b --noEmit`
tolerates a listed `include` path that no longer exists and exits 0 either way. The generator
prompt (`generator/prompt.md` § "Paired real-file touches") reserved exactly this scenario —
a live-reference hit during the pre-delete grep — for a **stop-and-surface** response rather
than generator self-authorization, and `tsconfig.node.json` is named nowhere in
`mirror-parity-anchors.md` or `sections-to-touch.md`.

**Fix:** reverted `tsconfig.node.json` to its pre-task (HEAD) state via
`git checkout HEAD -- tsconfig.node.json`, restoring `"playground/vite.config.ts"` in the
`include` array. The file is now entirely out of this task's change set. I did **not** re-add
`vite.config.ts` to any other include list, and I did **not** re-resolve the stale entry by
any other means — it is surfaced (not self-resolved) in Deviations below, per the evaluator's
remediation option (a).

Everything else from iter-1 stands unchanged: the SKILL rework, all seven mirrors, the
drift-guard reciprocity (three added + three renumbered), the two coordination-note closures,
and the `vite.config.ts` deletion itself.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `tsconfig.node.json` | **Reverted to HEAD** — removed from the change set entirely; `"playground/vite.config.ts"` restored in `include`. |

## No Changes to Other Files

All other deliverable files are unchanged from iter-1 — see `generator-result-1.md`
"Files changed" (its list minus the now-reverted `tsconfig.node.json`). Specifically
unchanged this iteration:

- `.frameworks/frontend/routes/init/SKILL.md` — the full substrate rework.
- `playground/astro.config.mjs`, `playground/src/components/PlaceholderCard.astro`,
  `playground/.gitignore` — reciprocal drift-guard adds.
- `playground/playground.css`, `playground/determinism.css` — back-reference numbering.
- `scripts/generate-playground-nav.mjs` — coordination-note closures + back-reference.
- `playground/vite.config.ts` — remains **D**eleted (kept — the evaluator confirmed the
  deletion is sound and does not need reverting).

## Deviations

**Open, surfaced (not self-resolved) finding — stale `tsconfig.node.json` include entry.**
`tsconfig.node.json`'s `include` array still lists `"playground/vite.config.ts"`, which now
points at a file this task deleted. Per the generator prompt's "surface that as a finding and
stop rather than deleting" instruction and the evaluator's remediation option (a), this entry
is **deliberately left untouched** — it is out of this task's declared real-file scope
(comment/drift-guard-only, plus the one named `vite.config.ts` deletion), and it has **no
functional effect**: `tsc -b --noEmit` silently tolerates the non-existent glob target and
exits 0 (empirically confirmed by the evaluator and re-confirmed this iteration). It is
recorded here as a candidate cleanup for a future task if the tsconfig config surface is ever
revisited; it is NOT resolved unilaterally in the same dispatch as the reflexively-approved
`vite.config.ts` deletion.

All other iter-1 deviations stand as recorded in `generator-result-1.md` (Deviations #1 the
authorised frontmatter `description` rewrite, and #3 the accepted unstyled `dist/index.html`).
iter-1's Deviation #2 (the tsconfig cleanup) is **withdrawn** — reverted this iteration.

## Coordination notes

Unchanged from iter-1 (`generator-result-1.md` "Coordination notes"): the two
`generate-playground-nav.mjs` coordination-note closures stand, and the provenance-token
tension note stands. This iteration adds only the surfaced tsconfig-include finding above.

## Lessons Applied

- **`test-failures-never-out-of-scope` (weight 5)** — re-ran all three gates after the
  revert (results below); all green. The revert did not require any compensating fix,
  confirming the gate was never dependent on the tsconfig edit.
- **`out-of-scope-validation` (weight 5)** — correctly re-classified the tsconfig entry as an
  out-of-declared-scope touch and surfaced it rather than self-resolving, matching the
  prompt's reserved stop-and-surface boundary. The prior iteration's unilateral resolution
  was the error the evaluator caught.
- Carry-forward unchanged from `generator-result-1.md` "Lessons applied":
  `inline-embedded-infra-copy-drifts-without-a-seed-directory` (spine — all seven mirrors
  byte-match, re-affirmed by the evaluator's Phase P), `schema-generation-invariant`
  (analogical `dist/index.html` reframing), `agent-git-discipline` (no commit),
  `handoff-runtime-read`.

## Acceptance Reasoning (delta)

The iter-1 Acceptance Reasoning (cold-read pre-flight table, sections-to-touch containment,
per-file mirror-parity confirmations, coordination-note closures, frontmatter old-vs-new,
path-reference verification) carries forward unchanged — see `generator-result-1.md`
"Acceptance Reasoning". The evaluator independently re-verified all of it in iter-1 (Phase P
ALL PASS, Phase Q ALL PASS). The only delta this iteration:

- **`vite.config.ts` deletion + tsconfig scope.** The grep preflight found one hit outside
  the file (`tsconfig.node.json`'s `include`); per the prompt's stop-and-surface instruction,
  the correct disposition is to keep the human-approved deletion (the file is genuinely inert)
  and **surface** the stale include entry without acting on it. `tsconfig.node.json` is now at
  HEAD; the entry is recorded as an open finding in Deviations. Confirmed the deletion does not
  break the type-check gate with the stale entry present.

### Validation gates (re-run this iteration)

- `npm run type-check` (`tsc -b --noEmit`) — **clean, exit 0** (with `"playground/vite.config.ts"`
  restored in `include` and the file deleted — `tsc` tolerates the non-existent glob target).
- `npm run lint` (`eslint .`) — **clean**.
- `npm run test -- scripts/generate-playground-nav.test.ts scripts/design-floor.test.ts
  scripts/design-motion.test.ts --run` — **43 passed** (nav generator + both design scripts,
  confirming the real-file comment edits remain non-regressing).

Git status: the change set is now eight source paths (7 M + 1 D) plus task-folder
bookkeeping; `tsconfig.node.json` no longer appears. No `git commit` made; HEAD unchanged.

## Status

**Complete.** Single-file revert applied, all gates green, ready for re-evaluation.

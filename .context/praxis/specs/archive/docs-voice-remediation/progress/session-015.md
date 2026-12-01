# Session 015: Phase 4 review REQUEST_CHANGES remediation (L1 scope widen + L2 shared-read + template R1)

**Task:** dvr-4-review — Phase 4 review
**Phase:** 4 (Detection gate)
**Status:** passed
**Type:** review-fix
**Session number:** 15
**Timestamp:** 2026-09-18T17:30:00Z

## Summary

Phase 4 review returned APPROVE with two non-blocking Low findings; the human-decision gate overrode
to **REQUEST_CHANGES — fix all** on the code findings, approved the reviewer's no-new-lessons
recommendation, and approved template Recommendation 1 (priority low). The review-fix step remediated
both Low findings directly in the gate module `docs-site/src/lib/__checks__/no-emdash.test.ts`
(L1 scope widen, L2 shared-read Map), applied the approved template catalogue update in
`templates/generator/general.md` plus a mirrored catalogue-note in `templates/composition-diagram.md`,
and made no lesson-index edits. All three docs-site gates re-ran green; a mutation self-test against
the widened scope re-proved the gate has teeth. No content or generated fragment was hand-edited. No
task marked failed — both findings were future-proofing/efficiency, not deliverable defects. A2 AVL
row was already `Confirmed` by dvr-4-1's documentation step; no spec.md edit needed.

## Review Findings

- **Critical**: None
- **High**: None
- **Medium**: None
- **Low**: Two findings (L1 content-scope narrowing, L2 redundant per-file reads), both fixed per
  human override
- **Coordination notes**: none open (the sole dvr-2-review carry-forward candidate was already closed
  in Phase 2; docs-site tree-wide em-dash sweep = 0)

**L1 — `CONTENT_DIR` scoped to `src/content/docs`, one level below R1/R8's stated `src/content/**`.**
Harmless today (all `.mdx` lives under `content/docs`; `en.json` is filtered by `.endsWith('.mdx')`),
but a future second content collection (e.g. `content/blog/*.mdx`) would silently escape the gate.

**L2 — each `.mdx` read from disk ~5x per run** (once for em dash, once per banned term). Negligible
at 74 files / ~160ms, but a shared `Map<file, string>` collapses it to one read per file with
identical semantics.

## Human Decisions

- **Decision 1 — Code findings: REQUEST_CHANGES (fix all).** Remediate both Low findings (L1 widen
  `CONTENT_DIR` to `src/content`; L2 shared read-once Map). Re-run docs-test/type-check/build and
  re-confirm teeth via a mutation test against the widened scope. No literal U+2014 in the module's
  own source; self-sweep.
- **Decision 2 — Lessons: approve (no changes).** Ratifies the reviewer's no-new-lessons
  recommendation; all four prescribed lessons confirmed applied. No lesson-index edits.
- **Decision 3 — Template catalogue: approve Recommendation 1 (priority low).** Capture the
  general.md-as-docs-site-TypeScript-check-module adaptation (derived twice: dvr-2-1, dvr-4-1).

## Remediation Applied

### L1 — Widen `CONTENT_DIR` to the content root (`no-emdash.test.ts`)

Changed `const CONTENT_DIR = resolve(SRC_DIR, 'content', 'docs')` to
`resolve(SRC_DIR, 'content')` so the recursive walk covers the whole content root, not just the
`docs` collection. A future sibling collection (`content/blog/*.mdx`, etc.) can no longer escape the
gate; the existing `.endsWith('.mdx')` filter keeps the widening false-positive-free (it still
excludes the sole non-docs entry `content/i18n/en.json`). Updated the `CONTENT_DIR` rationale comment,
the `collectMdxFiles` docstring, and the file-discovery sanity test name (`under content/docs` →
`under content`) to match the widened root.

### L2 — Read each file once into a shared Map (`no-emdash.test.ts`)

Added a module-load `const fileContents = new Map<string, string>(allFiles.map(f => [f, readFileSync(f, 'utf-8')]))`
built once, then rewired both gates to iterate the Map directly
(`for (const [file, text] of fileContents)`), eliminating the per-`it`/per-term `readFileSync` calls.
Iterating the Map (rather than `allFiles` + `.get()`) keeps `text` typed as `string` with no
non-null assertion, so `docs-type-check` stays clean. Semantics are identical — the tree does not
change mid-run. `readFileSync` remains imported and is now used solely to seed the Map.

### Self-trip discipline

Module source re-swept for a literal U+2014 glyph after every edit: `rg -n '<U+2014>' no-emdash.test.ts`
→ 0 matches (exit 1). All em-dash references in the module stay in JS Unicode-escape form.

### Lessons — none

Per Decision 2, no lesson-index edits.

### Template Recommendation 1 (Decision 3)

- **`templates/generator/general.md`** § "Self-Contained Prompt with Runtime-Read List (empty
  `context` array)": added a **"Worked example — the docs-site TypeScript check-module adaptation
  (derived independently twice: dvr-2-1, dvr-4-1)"** subsection capturing the four constituent
  disciplines — empty `context[]` + live runtime-read list; dual-tree coverage via importing the
  generator's own `OUT_DIR` (+ requirement-root scoping so a sibling collection cannot escape); the
  U+2014-escape self-trip discipline (authored as the literal `—` escape text, not a glyph, to
  keep the template's own teaching example honest); and the Isolated Sub-Package evaluator profile
  (`docs-test`/`docs-type-check`/`docs-build`, root tokens `not-applicable`, `docs-type-check`
  load-bearing, mandatory mutation self-test). Closes with a promote-to-`docs-site-check.md` trigger
  on a third instance.

### composition-diagram.md catalogue update

Added a **"Catalogue-note — docs-site TypeScript check-module (no template yet; worked example lives
in `generator/general.md`)"** entry alongside the existing general.md-reshape catalogue-notes, so
create-next-tasks can pattern-match the sub-shape to the general.md worked example rather than
re-deriving it. Frames it as the fourth `general.md` reshape sub-shape, records the two-instance
derivation (dvr-2-1, dvr-4-1) and the promote-on-third-instance rule. (No new template file was
created and general.md's applicability did not change materially, so this is a discoverability
catalogue-note rather than a base-template applicability rewrite.)

## Deferrals

None. All scoped items (L1, L2, Recommendation 1) applied.

## Follow-on Tasks

None. Phase 4 is clean for advance once the documentation step closes the task; re-review recommended.

## Lessons Applied

None. Decision 2 approved the reviewer's no-new-lessons recommendation as-is. (The four prescribed
lessons — `handoff-runtime-read`, `test-failures-never-out-of-scope`, `spec-assumption-verification`,
`enumerate-then-reconcile-for-completeness-contracts` — remain confirmed-applied from dvr-4-1; this
review-fix did not alter their status.)

## Validation

| Gate / check | Result |
|---|---|
| `docs-test` (`cd docs-site && npm test`) | **PASS** — 3 files / 99 tests |
| `docs-type-check` (`cd docs-site && npm run type-check`) | **PASS** — 0 errors / 0 warnings / 0 hints (14 files) |
| `docs-build` (`cd docs-site && npm run build`) | **PASS** — 32 pages, exit 0 (pre-existing unrelated sitemap WARN only) |
| Module self-trip sweep (`rg -n '<U+2014>' no-emdash.test.ts`) | **0** (exit 1) — no literal glyph in module source |
| Mutation self-test — plant U+2014 in NEW `src/content/blog/__throwaway__.mdx` (raw bytes) | **RED** — suite named `content/blog/__throwaway__.mdx` line 2 (proves the widened scope now catches a sibling collection the old root would have missed) |
| Mutation self-test — remove throwaway | **GREEN** restored; `git status` shows no throwaway residue |

All docs-site gates green after remediation. The template edits live under `.context/praxis/`,
outside the docs-site build, so they do not affect docs-build (re-confirmed green regardless).

## Assumption Validation Log

No changes this session. A2 was already flipped `Pending` → `Confirmed` (Validated When:
`Phase 4 (dvr-4-1)`) by dvr-4-1's documentation step and re-audited grounded in the review's
Appendix B; per the human decision no further spec.md AVL edit is needed. A1/A3/A4/A5 closed in
earlier phases, unchanged.

## Coordination Notes

None open. The review's coordination-note sweep confirmed the sole dvr-2-review carry-forward
candidate was already closed in Phase 2 (`(closed: dvr-2-review)`), and the docs-site tree is at zero
em dashes tree-wide. No token flips required this session.

## Diagrams

Review-fix touched no architectural code; no diagrams to evaluate.

## Session Metadata

**Files changed:** `docs-site/src/lib/__checks__/no-emdash.test.ts` (L1 + L2) +
`templates/generator/general.md` (Recommendation 1 worked example) +
`templates/composition-diagram.md` (mirrored catalogue-note). Total: 3 files.
**Validations run:** 3 docs-site gates (all green) + module self-trip sweep (0) + a two-step mutation
self-test against the widened scope (red-on-plant / green-on-remove, clean tree).
**Self-corrections:** 1 — the template's escape-teaching inline-code span initially carried a literal
U+2014 glyph where it should show the `—` escape text; rewritten via a byte-level Python replace
so the worked example demonstrates the escape form it prescribes.
**Phase 4 status after this session:** Remediated; clean for advance. Re-review recommended.

# Review-Fix Result — dvr-4-review (Phase 4: Detection gate)

## Outcome: REMEDIATED — all scoped items applied, all gates green, re-review recommended

The human-decision gate recorded **REQUEST_CHANGES — fix all** on the code findings (overriding the
reviewer's APPROVE), **approve (no changes)** on lessons, and **approve Recommendation 1 (priority
low)** on the template catalogue. This review-fix executed exactly that recorded scope. No re-scoping
dialogue was opened (per the Phase-4 prompt: honour the human-decision handoff).

## Code findings remediated (both in `docs-site/src/lib/__checks__/no-emdash.test.ts`)

### L1 — Widened `CONTENT_DIR` to the content root

`const CONTENT_DIR = resolve(SRC_DIR, 'content', 'docs')` → `resolve(SRC_DIR, 'content')`. The
recursive walk now covers the whole `src/content` root (R1/R8's stated `src/content/**`), not just the
`docs` collection, so a future sibling collection (`content/blog/*.mdx`, etc.) can no longer silently
escape the gate. The existing `.endsWith('.mdx')` filter keeps the widening false-positive-free (it
still excludes the sole non-docs entry `content/i18n/en.json`). Updated the `CONTENT_DIR` rationale
comment, the `collectMdxFiles` docstring, and the file-discovery sanity test name (`under content/docs`
→ `under content`) to match.

### L2 — Read each file once into a shared Map

Added a module-load
`const fileContents = new Map<string, string>(allFiles.map((file) => [file, readFileSync(file, 'utf-8')]))`
built once, then rewired both gates to iterate the Map directly
(`for (const [file, text] of fileContents)`). This eliminates the previous ~5x-per-file reads (one for
em dash + one per banned term). Iterating the Map (rather than `allFiles` + `.get()`) keeps `text`
typed `string` with no non-null assertion, so `docs-type-check` stays clean. Semantics are identical —
the tree does not change mid-run. `readFileSync` stays imported, now used solely to seed the Map.

### Self-trip discipline honoured

Module source re-swept after every edit — `rg -n '<U+2014>' no-emdash.test.ts` → 0 (exit 1). Every
em-dash reference in the module remains in JS Unicode-escape form; no literal glyph was introduced.

## Lessons

No lesson-index edits (Decision 2). The four prescribed lessons remain confirmed-applied from dvr-4-1;
this review-fix did not alter their status.

## Template catalogue update (Decision 3 / Recommendation 1)

- **`templates/generator/general.md`** § "Self-Contained Prompt with Runtime-Read List (empty
  `context` array)": added a **"Worked example — the docs-site TypeScript check-module adaptation
  (derived independently twice: dvr-2-1, dvr-4-1)"** subsection capturing the four constituents —
  empty `context[]` + live runtime-read list; dual-tree coverage via importing the generator's own
  `OUT_DIR` (+ requirement-root scoping); the U+2014-escape self-trip discipline; and the Isolated
  Sub-Package evaluator profile (`docs-test`/`docs-type-check`/`docs-build`, root tokens
  `not-applicable`, `docs-type-check` load-bearing, mandatory mutation self-test). The escape-teaching
  inline-code span was authored to display the literal `—` escape text (a byte-level Python
  replace corrected an initial literal-glyph paste), so the template's own example is honest.
- **`templates/composition-diagram.md`**: added a mirrored **"Catalogue-note — docs-site TypeScript
  check-module (no template yet; worked example lives in `generator/general.md`)"** entry alongside the
  existing general.md-reshape catalogue-notes, so create-next-tasks can pattern-match the sub-shape.
  Framed as the fourth `general.md` reshape sub-shape; records the two-instance derivation and the
  promote-to-`generator/docs-site-check.md`-on-third-instance rule. (No new template file was created
  and general.md's applicability did not change materially, so this is a discoverability catalogue-note
  rather than a base-template applicability rewrite — consistent with the base template's
  "update composition-diagram.md" intent that the change not be dead to create-next-tasks.)

## A2 AVL row

No spec.md edit. A2 was already `Confirmed` (Validated When: `Phase 4 (dvr-4-1)`) by dvr-4-1's
documentation step and re-audited grounded in the review's Appendix B; the human decision confirmed no
further edit is needed.

## Coordination notes

None flipped. The sole dvr-2-review carry-forward candidate was already closed in Phase 2
(`(closed: dvr-2-review)`); no live `(open)` token survives; docs-site is at zero em dashes tree-wide.

## Validation (all re-run after remediation)

| Gate / check | Result |
|---|---|
| `docs-test` (`cd docs-site && npm test`) | **PASS** — 3 files / 99 tests |
| `docs-type-check` (`cd docs-site && npm run type-check`) | **PASS** — 0 errors / 0 warnings / 0 hints (14 files) |
| `docs-build` (`cd docs-site && npm run build`) | **PASS** — 32 pages, exit 0 (pre-existing unrelated sitemap WARN only) |
| Module self-trip sweep (`rg -n '<U+2014>' no-emdash.test.ts`) | **0** (exit 1) |
| Mutation self-test vs widened scope — plant U+2014 in NEW `src/content/blog/__throwaway__.mdx` (raw bytes `e2 80 94`) | **RED** — suite named `content/blog/__throwaway__.mdx` line 2, proving the widened root now catches a sibling collection the old `content/docs` root would have missed |
| Mutation self-test — remove throwaway | **GREEN** restored; no throwaway residue (`src/content/blog` gone) |

The mutation test was deliberately targeted at a NEW sibling collection (not `content/docs`) so it
proves the L1 widening specifically, in addition to re-confirming the gate's teeth. Per
`test-failures-never-out-of-scope`, all gates are green and the throwaway is removed.

## Files changed

- `docs-site/src/lib/__checks__/no-emdash.test.ts` (L1 + L2)
- `templates/generator/general.md` (Recommendation 1 worked example)
- `templates/composition-diagram.md` (mirrored catalogue-note)
- `.context/praxis/specs/docs-voice-remediation/progress/session-015.md` (new) + `progress/index.yaml`
  (registered session 15, `type: review-fix`)

## Recommendation

**Re-review recommended.** Phase 4 is remediated and clean for advance toward `dvr-review-full`. Both
Low findings are resolved with replacements (not additions), the gate's teeth are re-proven against the
widened scope, and the approved template capture is in place and discoverable by create-next-tasks.

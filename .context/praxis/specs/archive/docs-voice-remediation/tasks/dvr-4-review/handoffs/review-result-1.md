# Review Result — dvr-4-review (Phase 4: Detection gate)

## Recommendation: APPROVE

The full review report is saved at
`.context/praxis/specs/docs-voice-remediation/reviews/phase-4-review.md` (three-section spine +
two-appendix Phase-4 analyses + coordination-note disposition). This handoff is the orchestrator-facing
summary.

## Verdict summary

Phase 4 (single task `dvr-4-1` + this review) adds `docs-site/src/lib/__checks__/no-emdash.test.ts`, a
vitest detection gate auto-discovered by `docs-test`. The gate is genuine, precise, and well-built. No
Critical / High / Medium findings. Two Low findings, neither blocking.

## Gate efficacy (Appendix A — mutation-tested independently, recorded passes NOT trusted)

| Check | Observed | Verdict |
|-------|----------|---------|
| Clean tree green | 3 files / 99 tests passed | PASS |
| Plant U+2014 into nested `content/docs` subdir | Suite RED, names `content/docs/getting-started/__throwaway__.mdx` line 1 (teeth + recursion proven) | PASS |
| Remove throwaway | Green restored; `git status` clean, no residue | PASS |
| Plant bare `solution` | Suite RED, names the term/line | PASS |
| `resolution` control on adjacent line | NOT flagged — `\bsolution\b` word-boundary sound | PASS |
| Remove ban-test file | Green restored; `git status` clean | PASS |

The gate has teeth on both halves and the content walk genuinely recurses. No planted violation left
behind.

## Validation gates (re-run from repo root)

- `docs-test`: PASS (3 files / 99 tests)
- `docs-type-check`: PASS (0 errors / 0 warnings / 0 hints)
- `docs-build`: PASS (32 pages, exit 0; pre-existing unrelated sitemap WARN only)
- Acceptance grep `rg -c '\x{2014}' docs-site/` (excl. node_modules): **0** (exit 1) — tree-wide clean,
  broader than the gate's two trees
- Self-trip sweep `rg -n '\x{2014}' no-emdash.test.ts`: 0 (exit 1) — module source carries no literal glyph
- No new token in `commands.json` (gate rides `docs-test` by auto-discovery)
- Root type-check/lint/test/build correctly `not-applicable` (isolated docs-site sub-package)

## A2 closure (Appendix B)

A2 ("a small allowlist keeps the banned-term gate low-false-positive") was already flipped to
`Confirmed` / Validated When `Phase 4 (dvr-4-1)` by dvr-4-1's documentation step. This review re-audited
that closure against grounded evidence (the two exact `component` A5 exemption sites verified live, the
`\bsolution\b`→excludes-`resolution` mechanism proven in the mutation test, per-`(file, line, term)`
keying). **Verdict: OK — grounded.** No finding; the row is correctly closed, not left Pending.

## Coordination-note disposition

The only carry-forward candidate (the dvr-2-review note about docs-site em dashes outside the
field-reference subsystem) is **already closed in Phase 2** — token flipped to
`(closed: dvr-2-review)` in `phase-2-review.md:330` and dvr-2-review's `review-result-1.md:51`.
Confirmed closure holds tree-wide (`rg -c '\x{2014}' docs-site/` = 0). No live `(open)` token survives
in any session or review file. Nothing to re-carry. (The gate covers only `src/content` + `_generated`
by design; non-content docs-site surfaces are currently at zero em dashes and R1-exempt where they are
code comments — a full-spec-review concern, not a Phase 4 gap.)

## Findings (both Low, non-blocking)

- **L1** — `CONTENT_DIR` is scoped to `src/content/docs` (`no-emdash.test.ts:29`), one level below
  R1/R8's stated `src/content/**`. Harmless today (all `.mdx` lives under `content/docs`; `en.json` is
  filtered by `.endsWith('.mdx')`), but a future non-docs content collection would escape the gate. Fix:
  widen to `resolve(SRC_DIR, 'content')`. Optional future-proofing.
- **L2** — Each `.mdx` is `readFileSync`'d ~5× per run (once for em dash, once per banned term).
  Negligible at 74 files / ~160ms; consolidate to a `Map<file, string>` if ever unified. Cosmetic.

## Lesson alignment

All four prescribed lessons (`handoff-runtime-read`, `test-failures-never-out-of-scope`,
`spec-assumption-verification`, `enumerate-then-reconcile-for-completeness-contracts`) confirmed applied
in the code, no discrepancies. No new lessons / weight changes recommended.

## Template catalogue

One Low-priority Recommendation 1: capture the "docs-site TypeScript vitest-check-module" adaptation of
`general.md` (used twice now — dvr-2-1, dvr-4-1) as a worked example or a `generator/docs-site-check.md`
variant. Non-blocking; both derivations succeeded without it.

## Disposition for the orchestrator

APPROVE. No review-fix is required to proceed. The two Low findings may be waived or folded into
full-spec closure at the orchestrator's discretion; there is no REQUEST_CHANGES gate here. Phase 4 can
be marked review-passed and the pipeline advanced toward `dvr-review-full`.

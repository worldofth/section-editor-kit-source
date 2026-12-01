# Human Decision Result — dvr-4-review (Phase 4)

Recorded by the orchestrator from the main-thread decision gate transcript.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all.**

The human directed "code fix all" — remediate every finding including Low severity.

- L1 — Widen `CONTENT_DIR` from `src/content/docs` to `src/content` so a future second content
  collection (e.g. `content/blog/*.mdx`) cannot silently escape the gate. The `.endsWith('.mdx')`
  filter already excludes `content/i18n/en.json`, so widening the root is strictly safer with no
  false-positive cost.
- L2 — Read each `.mdx` file once per run into a shared `Map<file, string>` and reuse it across both
  the em-dash and banned-term gates, eliminating the ~5×-per-file redundant `readFileSync` reads.

Routes to the `review-fix` step for code remediation. After the fix, re-run docs-test / docs-type-check
/ docs-build and re-confirm the gate still has teeth (mutation test) with the widened scope.

## Decision 2: Lessons

**Approved — no lesson recommendations to apply.** The review's Section 2 recommended no new lessons,
weight adjustments, or rewrites; all four prescribed lessons were confirmed genuinely applied. Nothing
for review-fix to edit in the lessons index.

## Decision 3: Template Catalogue

**Approved — apply Recommendation 1 (priority: low).**

Capture the `general.md`-as-docs-site-TypeScript-check-module adaptation (independently derived twice:
dvr-2-1 and dvr-4-1) in the template catalogue: empty `context[]` + live runtime-read list, dual-tree
coverage via importing the generator's own `OUT_DIR`, `—`-escape self-trip discipline, and the Isolated
Sub-Package evaluator profile. review-fix applies this catalogue update.

## Routing

- Decision 1 REQUEST_CHANGES → `review-fix` step (code remediation: L1 + L2).
- Decision 2 → no lesson index edits.
- Decision 3 → review-fix applies the template catalogue update (Recommendation 1).
- A2 AVL row already closed to `Confirmed` by dvr-4-1's documentation step; no further spec.md edit needed.

# Human Decision Result — ds-3-review: Phase 3 (field-types reference generator)

Decision recorded by the orchestrator from the main-thread human-decision gate.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human elected to **fix all** code findings — every severity, including Low. Both findings
are remediated by the review-fix step:

- **L1** — Pin the frequency-derived base-property set with an equality-assertion test so an
  upstream schema change that shifts the frequency profile fails loudly rather than silently
  mis-subtracting. Assert `deriveBaseProperties` against the live schema equals the explicit
  expected set `{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type,
  validation}`.
- **L2** — The two intentionally-unlinked-but-routable demo pages (`select.mdx`,
  `premium-badge-demo.mdx`). The finding itself scopes the promote/relocate/delete resolution to
  the ds-9-1 consistency sweep (premature to resolve in Phase 3, as content phases have not run).
  Phase-3-scoped fix: make the carry-forward **explicit and tracked** in the ds-9-1 task context so
  the sweep cannot miss it — do NOT prematurely delete/relocate the pages (that would destroy the
  mechanism proof + demo).

Routing: REQUEST_CHANGES → review-fix step runs (code remediation).

## Decision 2 — Lessons: APPROVE

No new lessons, no weight changes, no summary rewrites, no deprecations/merges. The reviewer's
analysis (both prescribed lessons genuinely applied and effective; the three floated candidates
resolve to template/prose concerns) is approved as-is. Nothing for review-fix to apply to the
lessons index.

## Decision 3 — Template Catalogue: APPROVE (all)

All four Section 3 recommendations approved, plus naming the Phase-2b include-render check as a
reusable evaluator pattern. review-fix applies these inline:

1. (med) `templates/generator/general.md` — `jq -r` null-artefact + bare-`$ref` resolution caveat
   for schema extraction.
2. (med) `templates/evaluator/generative-artefact-pipeline-verification.md` — fixed-cwd/content-only
   checksum discipline + `find -printf '%f\n'` over `ls` for untracked-artefact `comm` sets.
3. (low) `templates/generator/general.md` — author MDX-comment-documenting recipes as visible prose
   + fenced code, never same-syntax `{/* … */}` blocks.
4. (med) `.context/praxis/config/commands.json` — register a `docs-type-check` token
   (`cd docs-site && npm run type-check`).
   Plus: name the Phase-2b include-render check as a reusable evaluator pattern in the evaluator
   catalogue.

## Routing summary

- Decision 1 REQUEST_CHANGES → **review-fix runs** (code: L1 + L2).
- Decision 2 APPROVE → no lesson-index edits.
- Decision 3 APPROVE → review-fix applies the four template/config edits + the Phase-2b pattern naming.
- Phase does NOT block; after review-fix, documentation closes the phase (ds-3-review → passed).

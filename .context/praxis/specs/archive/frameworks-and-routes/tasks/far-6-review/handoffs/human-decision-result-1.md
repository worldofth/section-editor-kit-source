# Human Decision — far-6-review (Phase 6 review)

## Decision

**APPROVE with fixes** — proceed to review-fix step.

## Scope

### Code fixes (apply)
- **M1**: Update `.claude/specs/frameworks-and-routes/spec.md` line 70, A4 assumption-validation-log row.
  - Change "Current Status" from `Partially validated (Phase 2 — route shape)` to `Validated (Phase 2 route shape + Phase 6 context shape)`.
  - Append to the Outcome column the Phase 6 evidence paragraph as drafted in the review report (zero-hit grep sweep, 23-archive-path preservation, 58-file scope, ten-family rewrite table).

### Code fixes (skip)
- **M2**: Skip. Do NOT create a new `handoff-claim-fidelity` lesson. Do NOT amend `sweep-table-in-handoff.md` for this. The handoff-fidelity drift is noted in the review report and that is sufficient.

### Lesson edits (apply)
- Promote `sweep-table-in-handoff` weight by one (consistent effective application across Phases 1, 2, 6). Update both `lessons/index.yaml` and the lesson detail file's frontmatter if weight is stored there.

### Template edits (apply all)
- Create new template: `.claude/templates/generator/content-copy-with-path-rewrites.md` — captures the Phase 1 + Phase 6 pattern (scope manifest × path-rewrite families × archive carve-out × stub discipline × runtime-read × sweep-table).
- Create new template: `.claude/templates/evaluator/content-copy-audit.md` — captures the Phase 5 + Phase 6 pattern (four-phase structural audit replacing mechanical checks).
- Edit `.claude/templates/evaluator/prompt.md` — pre-add `--pcre2` to rg commands using PCRE look-ahead/look-behind.

## Low findings

Both L1 and L2 require no action per review report.

## Next step

Proceed with `review-fix` step.

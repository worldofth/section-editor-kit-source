# Review Result — far-2-review: Phase 2 (Routes migration)

## Recommendation

**APPROVE** — with two Medium findings to address via text-only remediation (sweep-table Notes inaccuracy in `generator-result-1.md`, and Assumption Validation Log row updates in `spec.md`).

## Report location

`.claude/specs/frameworks-and-routes/reviews/phase-2-review.md`

## Scope reviewed

Phase 2 of the `frameworks-and-routes` spec — the single implementation task `far-2-1` that migrated 13 praxis skill directories from `.claude/skills/` to `frameworks/praxis/routes/` with coordinated path-family rewrites across 18 destination files (13 SKILL.md + 5 `mermaid-diagram/reference/` syntax files). The commit under review is `d4e34cf4`.

## Findings summary

- **Critical**: 0
- **High**: 0
- **Medium**: 2
  - **M1**: `work-next` sweep-table Notes claims "14 script refs rewritten" but actual count is 12. All refs are correctly rewritten; documentation-only inaccuracy that carries forward the Phase 1 M2 pattern. Evaluator Phase 6d caught it. Text-only fix.
  - **M2**: Spec's Assumption Validation Log still shows "Pending" for A2 (frontmatter inertness) and A4 (path-rewrite catches all forms), despite Phase 2 being the validation checkpoint. Text-only fix; update log rows with partial-validation wording.
- **Low**: 3 (appendix row count wording, pause appendix entry double-role, commit model-attribution consistency)
- **Process observations**: generator Edit-before-Read friction recurred from Phase 1; evaluator hit new frictions (zsh glob expansion on backtick+slash pattern, `rg -c` zero-match exit-1 breaking `&&` pipelines)

## Independent verification re-runs

All of these passed independently from the evaluator's claims:

- Primary stale-path sweep (`rg -n --pcre2 ...`): **zero hits**
- Directory shape: exactly 13 directories, no `agent-browser/`
- File count: exactly 18
- Preserved `.claude/parallel-worktrees/`: exactly 4 hits, all in `work-next/SKILL.md` at lines 209, 245, 261, 317
- `.claude/skills/` source preservation: `git diff HEAD -- .claude/skills/` empty
- Frontmatter byte-identicality: confirmed for create-spec, work-next, mermaid-diagram (only Gotcha 4 description-field rewrite on mermaid-diagram)
- Slash-syntax appendix line numbers: all match disk (spot-checked review-progress, generate-diagram, work-next)
- Per-row ref-count audits: create-spec 12→0, work-next 18→4, compact-lessons 12→0, create-next-task 26→1, manage-tasks 0→0 — all match sweep table

## Lesson alignment

All three prescribed lessons applied correctly:

- `sweep-table-in-handoff` — 18-row table with full column discipline; one Notes inaccuracy caught by evaluator Phase 6d discipline (M1)
- `fix-all-errors` — applied with genuine judgement (two rewrites + one preserve of the same "reference docs under `.claude/`" phrase based on context)
- `handoff-runtime-read` — re-read of far-1-1 handoffs confirmed Phase 1 destinations exist; no drift surfaced because the discipline prevented it

## Phase 1 review carry-over verification

- M1 (per-file enumeration authoritative): **honoured** — 18 rows, not aggregate count
- M2 (sweep-table Notes cite actual evidence): **evaluator Phase 6d caught the one inaccuracy** — the discipline works as designed
- M3 (stale `.claude/worktrees/` comments): **out of scope but not repeated** — Phase 2 didn't touch `.claude/scripts/` and introduced no new stale comments

## Template Catalogue signal

Phase 2 is the second task to use heavy evaluator adaptation + static context pairing (inventory + gotchas). Both patterns are now **doubly confirmed**, strengthening Phase 1 review's Recommendations 1 and 3 from "suggested" to "should act before Phase 6". New pattern emerging: slash-syntax prose inventory appendix (Phase 2 only so far).

Five specific catalogue recommendations detailed in the report, with priorities. Top two:
- **High priority**: promote `evaluator/migration.md` to the catalogue (Phase 1 review Recommendation 1 — now doubly needed before Phase 6)
- **High priority**: fix "Read-before-Edit after cp" friction in `generator/coordinated-fix.md` and `generator/general.md` — same friction recurred in two phases

## Items for human-decision gate

1. M1 remediation — amend sweep-table Notes in `generator-result-1.md` (text-only)
2. M2 remediation — update spec.md Assumption Validation Log A2/A4 rows with partial-validation wording
3. Template Catalogue promotions — act on Recommendations 1, 3, 4 now or defer to Phase 999
4. New lesson candidates — `slash-syntax-prose-vs-path-reference` (weight 2), `assumption-validation-log-update-during-review` (weight 1); add now or defer
5. L3 process consistency — model-attribution `Co-Authored-By` lines (Phase 2 added `Claude Haiku 4.5`; prior spec commits did not); pick convention uniformly

## Next step

Human-decision step per the review pipeline. The review agent's APPROVE is a recommendation; the human's verdict on the Medium findings and Template Catalogue actions closes the gate.

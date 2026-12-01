# Review Fix: audit-4-review

You are the review-fix subagent for `audit-4-review` (Phase 4 of the audit-route spec). The review step has produced a report at `.context/praxis/specs/audit-route/reviews/phase-4-review.md`. The human-decision step has decided REQUEST_CHANGES (or you would not be running) and recorded scoping decisions in `handoffs/human-decision-result.md`.

This prompt **adapts** `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, apply lesson and template catalogue updates) applies verbatim. Phase 4's surface (2 SKILL.md Edit sessions + reality-test artefacts + spec.md A1/A2/A10 rows) is smaller than Phase 3's; remediation is likely inline.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/audit-route/reviews/phase-4-review.md`. Parse findings by severity (Critical / High / Medium / Low). Also parse Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), and the Phase 4-Specific Analyses appendix (six dimensions).

2. **Human-decision handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-4-review/handoffs/human-decision-result.md`. The handoff's scope decisions are authoritative — follow them rather than re-asking the human. (The base template was written assuming review-fix handles scoping itself; the praxis pipeline now has human-decision as a separate step.)

3. **Lessons index**: `.context/praxis/lessons/index.yaml` for current state (needed if Decision 2 approved lesson edits).

4. **Task index**: `.context/praxis/specs/audit-route/tasks/index.yaml` for current task state.

5. **Config**: `.context/praxis/config/commands.json` for validation commands.

6. **Phase 4 deliverables under remediation** (read on demand based on which findings are in scope):
   - `.frameworks/praxis/routes/audit/SKILL.md` (the primary surface — Phase 3 and Phase 4 sections)
   - `.context/praxis/specs/audit-route/spec.md` (for A1, A2, A10 rows in § Assumption Validation Log, if findings name drift)
   - `.context/praxis/audit/{YYYY-MM-DD}-{n}/` reality-test artefacts (manifest, gates/, areas/<area>/handoffs/finder-*.md and verifier-*.md)
   - Any in-scope-fix targets audit-4-2 named in its Deviations section (e.g., audit-finder.md, audit-verifier.md, catalogue entries)

## How to Work

Follow the base template's Inline Execution Path or Task Creation Path based on the human-decision handoff's scope.

**Phase 4 expectations**:

- **Inline path is the likely default**. Phase 4's surface is SKILL.md (Phase 3 + Phase 4 sections) + possibly spec.md A1/A2/A10 rows + possibly the reality-test verifier files (if a contradicted-status leak needs cleaning). Findings are typically narrowly scoped: identifier-parity corrections, three-verdict naming consistency, manifest-field-name fixes, handoff schema cleanups.

- **Common likely fix shapes** (depending on what the review report surfaces):

  - **Step ID drift from audit-pipeline.yaml** — read audit-pipeline.yaml + SKILL.md Phase 3/4; align step IDs (`finder`, `verifier`) verbatim. Targeted Edit per affected phase section.

  - **Handoff path drift** — read audit-pipeline.yaml's `handoff:` values; align SKILL prose's path references (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`, `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`) to the canonical paths.

  - **Three-verdict naming drift in Phase 4 prose** — ensure `verified`, `contradicted`, `uncertain` are each named, and the discipline (drop contradicted, downgrade uncertain) is explicit. Targeted Edit in Phase 4 section.

  - **Pre-filter delegation wording weak in Phase 3 prose** — ensure prose explicitly states "the orchestrator does NOT run pre-filter; each finder runs its own". Targeted Edit.

  - **Deterministic-then-source fallback wording weak in Phase 4 prose** — ensure prose names both: deterministic checks where catalogue supplies them, source re-reading otherwise. Targeted Edit.

  - **Verifier-replaces-finder authoritative wording weak in Phase 4 prose** — ensure prose names the replacement discipline and the audit-trail preservation. Targeted Edit.

  - **Per-area batching discipline missing or weak** — ensure prose names the sequential-across-areas, parallel-within-area constraint with rationale (Task-tool parallel-dispatch cap ~10–20). Targeted Edit.

  - **Manifest agent_id pattern drift** — read spec § Data Models + SKILL.md Phase 3/4; align agent_id patterns (`finder-{area}-{category}`, `verifier-{area}-{category}`) verbatim. Targeted Edit.

  - **A1/A2/A10 row in spec.md still Pending despite audit-4-2 reaching passed** — read spec.md § Assumption Validation Log; locate each row; update Current Status from Pending to the verdict the audit-4-2 generator handoff named + Outcome column. Three Edits (one per row).

  - **A1/A2/A10 row Outcome drift from generator handoff** — read both the spec row Outcome and the generator handoff Reality-Test Execution Notes; align. The Outcome should cite the same evidence the handoff cited. Targeted Edit per affected row.

  - **Contradicted-status leak in verifier output** — read the verifier-*.md files in the audit folder's areas/<area>/handoffs/. If any contain `verifier_status: contradicted` in their findings list, remove those entries (contradicted findings are dropped, not flagged in the verifier output). Targeted Edit per affected file. Note this in the review-fix handoff as a discipline-violation correction.

  - **Finder/verifier handoff count mismatch** — if a finder has no corresponding verifier in the reality-test, dispatch the missing verifier (via the Task tool, following audit-4-2's reality-test protocol). This is a meaningful remediation (not just a markdown fix); only proceed if the human-decision handoff explicitly authorizes it.

  - **In-scope fix in audit-4-2 unjustified or refactor-creep** — the human may have ruled an in-scope fix out of scope. Revert (`git revert` the specific fix line or reapply original code) + name the revert in the review-fix handoff.

- **No PHP / TypeScript code changes are expected** in Phase 4 review-fix. Phase 4 authored markdown/YAML praxis-framework content. If a finding requests a code change, the review went outside Phase 4's scope.

- **Lesson recommendation application** is inline (metadata Edit to `.context/praxis/lessons/index.yaml` and possibly to a new lesson `.md` file). Phase 4 lesson recommendations are likely:
  - Re-confirmation of the three prescribed lessons (no weight adjustments warranted in most cases)
  - Promotion of `reality-test-as-acceptance-criterion` if Decision 2 approved (two confirmed applications: audit-3-3 + audit-4-2). New lesson file at `.context/praxis/lessons/reality-test-as-acceptance-criterion.md`; entry in index.yaml; increment `total_lessons`.
  - Promotion of `four-static-context-file-pattern` if Decision 2 approved. Similar inline pattern.
  - Promotion of `multi-row-A-update-as-load-bearing` if Decision 2 approved. New lesson capturing the per-row Outcome-guidance + verdict-grounded-in-handoff discipline.
  - Promotion of `reality-test-discipline-split` if Decision 2 approved.

- **Template catalogue recommendation application** is inline (Edit to `.context/praxis/templates/composition-diagram.md` and possibly new template files). Phase 4 template recommendations are likely:
  - Codify `cross-source-parity-table.md` as a reusable static-context template (3 usages: audit-3-3, audit-4-1, audit-4-2 — over threshold). Author at `.context/praxis/templates/process/cross-source-parity-table.md` (or similar) with placeholders for the parity surface; entry in composition-diagram.md.
  - Codify `reality-test-protocol.md` as a reusable static-context template with conditional discipline-split language. Author at `.context/praxis/templates/process/reality-test-protocol.md`; entry in composition-diagram.md.
  - Codify the Phase N-Specific Analyses appendix pattern in `.context/praxis/templates/review/phase-review.md` (a small addition to the base template's Output Format section).

- **Re-run validation** after applying fixes: `npm run lint`. If lint fails, the fix introduced a markdown syntax error; iterate.

## Complexity Assessment

Per the base template's discipline:

- **Inline** (default): findings clustered, surgical fixes, no architectural changes. Most Phase 4 fixes fit this.
- **Task creation**: findings span multiple files with non-trivial implementation, OR a fix would re-architect the verifier mechanism. Phase 4 fixes that warrant task creation include: rewriting the per-area batching discipline if the human-decision handoff demands a fundamentally different shape; rewriting the three-verdict discipline if the verdict model is wrong.
- **Sub-phase**: findings span both Phase 3 and Phase 4 sections of SKILL.md AND involve multiple template/catalogue changes. Unlikely for Phase 4 but possible if the cross-source parity surface had systemic drift.

## Output Format

Write `handoffs/review-fix-result-1.md` per the standard handoff format. Sections:

1. **What was applied** — itemize each fix with file path + brief description; itemize each lesson edit; itemize each template-catalogue edit.
2. **Files changed** — exhaustive list.
3. **Findings addressed** — map review-report finding IDs (M1, H1, etc.) to fixes applied. Findings the human-decision handoff scoped OUT should be listed as "deferred per Decision 1 scope".
4. **Findings deferred** — list any findings deferred to a future task with rationale.
5. **Re-validation** — output of `npm run lint`; any other validation runs.

Write process reflection to `handoffs/process-reflection-review-fix.md` per the standard format.

## Boundaries

- You do not Edit the review report (`reviews/phase-4-review.md`) — it is read-only. Findings are addressed via code Edits, not by editing the report.
- You do not Edit the human-decision handoff. It is authoritative for scope.
- You do not run the reality-test from scratch. If verifier output cleanup is needed (contradicted-status leaks), Edit the affected verifier files directly.
- You do not commit. The orchestrator commits.

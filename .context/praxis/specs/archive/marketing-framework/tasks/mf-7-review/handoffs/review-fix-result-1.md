# Review Fix: Phase 7 (Corpus Evolution) — mf-7-review

## Scope honoured (verbatim from `handoffs/human-decision-result-1.md`)

The human input was "approve all". The recorded scope, honoured verbatim (no re-presentation, no re-ask, no expansion or contraction):

- **Decision 1: Code Findings — APPROVE.** "No code findings at any severity (Critical/High/Medium/Low all empty). Nothing routed to review-fix for code remediation." → No code fixes applied. The two Phase 7 SKILL deliverables (`.frameworks/marketing/routes/category-retrospective/SKILL.md`, `.frameworks/marketing/routes/review-questions/SKILL.md`) were NOT touched.
- **Decision 2: Lessons — none.** "No lesson recommendations — proceeding." → No lesson index or detail file edited. `cross-category-schema-parity-via-predecessor-read` (w4) left unchanged.
- **Decision 3: Template Catalogue — T1 Approve, T2 Approve.** "Both Section 3 recommendations approved" → both applied inline in this pass.
- **AVL**: no movement recommended (A3/A7 touched but their closing evidence is Phase 8's behavioural surface; both remain Pending). No ratification line required.

The closure-phase live-regression sidebar does not apply (phase review of a spec with no live-site reproduction work), per the human-decision record.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (none) | — | — | Decision 1 APPROVE — findings set empty at every severity; no code remediation in scope |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| (none) | — | No findings existed to defer |

## Lesson Changes Applied

- None. Decision 2 recorded no lesson recommendations. `lessons/index.yaml` and all `lessons/*.md` untouched; `total_lessons` unchanged.

## Template Catalogue Changes Applied

Both approved recommendations applied inline (they are prompt/metadata edits, applied regardless of the code-fix decision):

- **T1 (priority: low)** — `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Added a new Phase-P (Pattern-Parity) subsection: `### Adaptation-Completeness Donor-Vocabulary Census: The Standing Fourth Legitimacy Class` (line 225), placed immediately after the "Negation-Prose Disambiguation for Verbatim Anti-Pattern Greps" section. It names the recurring three-class carve-out set for a brand-donor adaptation census (donor-artefact prefix / soft-gate consumption / donor-path pins), then codifies the **standing fourth legitimacy class** — "task-mandated re-keying disclosure sentences (a required 'this structure replaces the donor's X' statement)" — and instructs the evaluator to confirm such sentences against the generator prompt's explicit instruction rather than treating them as residue. A census line matching the fourth class AND traceable to a generator-prompt-mandated disclosure is `LEGIT (mandated content)`, not a finding. Cites the mf-7-1 origin (evaluator opened the generator prompt to reconcile lines 201/209/211).

- **T2 (priority: low)** — `.context/praxis/templates/generator/session-skill.md`. Added a new H2 section `## Grep-Census Count Semantics` (line 159), after the Acceptance Reasoning Enumeration section. It directs a generator reporting a `rg -n` census (canonically the residual-donor-vocabulary census) to report the **count of matching lines** (the number of `rg -n` line-number prefixes), NOT total substring occurrences, and to state the semantic explicitly in the handoff ("N matching lines per `rg -n`"). Notes the convention holds for any prompt asking for a `rg -n` census. Cites the mf-7-1 origin ("Eleven lines" reported vs live `rg -n` 10; one line carried 5 `brand` substrings).

- **Composition diagram sync**: reviewed, no changes needed. Both edits are in-place guidance additions to two existing, already-catalogued template files. No template file was created, renamed, removed, or had its purpose/applicability materially changed. Both files remain documented at their existing `composition-diagram.md` subsections (lines 68 `generator/session-skill.md`, 852 `evaluator/prompt-markdown-only.md`) and Template Reference entries (lines 1114, 1144); the catalogue's file-to-subsection correspondence still holds. Per the base template's contract, the catalogue was reviewed and left unchanged because no file-set or purpose change occurred.

## Verification (independent check suites, re-run scoped to what was touched)

Because Decision 1 was APPROVE with no code fixes, the Phase 7 SKILL bodies were not touched. The SKILL-scoped suites therefore hold unchanged from the review's independently-re-run PASS; nothing on the route bodies moved to re-run. The touched surface is two praxis-template markdown files. Commands and results:

- **Scope containment** — `git status --short`:
  ```
   M .context/praxis/templates/evaluator/prompt-markdown-only.md
   M .context/praxis/templates/generator/session-skill.md
   M .context/praxis/specs/marketing-framework/progress/index.yaml
  ?? .context/praxis/specs/marketing-framework/progress/session-028.md
  ```
  (plus mf-7-review task-folder bookkeeping: `handoffs/index.yaml`, this handoff, the upstream review / human-decision / process-reflection handoffs, and the `reviews/phase-7-review.md` report). The two Phase 7 route SKILL bodies (`category-retrospective/SKILL.md`, `review-questions/SKILL.md`) are ABSENT from the diff → no gate-contract, refusal-count, schema, anti-grep, provenance-marker, or seam surface on the deliverables was disturbed. PASS.

- **Portability grep (both touched template files)** —
  `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .context/praxis/templates/evaluator/prompt-markdown-only.md .context/praxis/templates/generator/session-skill.md`
  → hits returned are ALL pre-existing content outside my additions (the "WordPress Plugin-Active Verification" S-phase section and the Phase Po grep-pattern example lines, which legitimately name the project's own identifiers as praxis-framework infrastructure). My T1/T2 additions reference only task IDs (`mf-7-1`) and donor/framework names (`brand`) — zero project identifiers. PASS. (Project-bound praxis-template content; Phase Po default-skip framing applies — the grep confirmed no NEW leakage was introduced.)

- **Template-edit landmarks** —
  `rg -n 'Standing Fourth Legitimacy Class|standing fourth class' .context/praxis/templates/evaluator/prompt-markdown-only.md` → 225, 231 (anchor + directive present).
  `rg -n 'Grep-Census Count Semantics|count of matching lines' .context/praxis/templates/generator/session-skill.md` → 159, 161 (anchor + directive present). PASS.

- **Coordination-note sweep** — the review's base-step-9 sweep found no live open notes registered by Phase 7; nothing to disposition. This pass registered none. Unchanged. PASS.

- **SKILL-scoped suites (Appendix A / B / C, gate-counts, refusal-sentence counts, subjects/-negation-prose check)** — NOT re-run because the route SKILLs were not touched (Decision 1 APPROVE, zero code fixes). They hold from the review's own independently-re-run PASS. Delegated-nil: there is no residual gate set to hand off — no runtime source, no PHP/Playwright/live-render surface, and no deliverable-body change was involved in this pass.

## Escalations / follow-on

None. Decision 1 was APPROVE (no code findings), so no fix touched a Phase 7 SKILL deliverable, an init File block, spec.md Data Models, a definition file, `routes.md`, a brand donor, or any landed Phase 4/5/6 SKILL — none of the escalation surfaces enumerated in the Phase 7 remediation notes were approached. Both template edits are prompt-infrastructure additions outside the deliverable surface. No follow-on task, no sub-phase.

## Progress & commit

- Progress session recorded at `.context/praxis/specs/marketing-framework/progress/session-028.md` (`type: review-fix`), registered in `progress/index.yaml` (session 28; `total_sessions`/`last_session` → 28). This handoff registered in `handoffs/index.yaml`.
- **Commit deferred to the closure step (matching repo precedent).** This spec's established practice is a single bundled closure commit per review phase, made at the documentation/closure step — Phase 6's `b7d69646` ("Mark Phase 6 review passed, record session-025") folded the review-fix template edits + session-024 into the same commit as the closure's session-025 + phase-review report + `tasks/index.yaml` boundary advance; Phase 5's `73d3bec8` did the same. Consistent with the global "commit only when asked" rule, this review-fix pass leaves the working tree staged-ready (two template files + session-028 + progress/handoff bookkeeping) for the Phase 7 documentation/closure step to bundle and commit alongside the boundary advance to Phase 8. No separate review-fix commit was made.

## Recommend Re-Review

A re-review is NOT required. There were no code fixes (Decision 1 APPROVE); the only changes are two low-priority praxis-template guidance additions outside the deliverable surface. Scope-containment, portability, and landmark checks all pass. Route to the Phase 7 documentation/closure step to record the phase-review pass and advance the phase boundary to Phase 8 (behavioural validation).

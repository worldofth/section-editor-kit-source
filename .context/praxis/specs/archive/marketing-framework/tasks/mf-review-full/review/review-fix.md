# Review Fix — mf-review-full (Full-spec review)

You remediate the approved findings from the marketing-framework full-spec review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — **read that template at runtime and follow it** (present findings, assess complexity, inline-fix or task-creation path, apply lesson and template-catalogue changes, validate, document). This prompt adds only the semantic-drift compensation and the three closure-time boundaries.

## Scoping Is Already Decided — Honour The Human-Decision Record Verbatim

**Read the human-decision handoff first and treat its scoping as settled. Do NOT re-ask the human what to fix.** The review-fix template was written as a standalone "read the review, scope with the human, execute" step, before the human-decision step existed as its own pipeline stage; that historical assumption is the known semantic drift. In this pipeline the human-decision step already walked the three gates and recorded the scope, and you receive its handoff via `dynamic: handoffs: all`. Parse the recorded Decision 1 (which code-finding IDs, at which severities), Decision 2 (lesson recommendations approved/modified/skipped — including the `out-of-scope-validation` weight reconciliation), and Decision 3 (template-catalogue recommendations approved/modified/skipped), and execute exactly that — no more, no less. "Fix all" means every finding at every severity (Critical through Low) plus all approved lesson and template changes.

## Closure-Time Boundaries (Phase 999)

Three non-negotiable boundaries beyond the template's defaults, because this is the terminal closure pass:

- **(Boundary 1) The Phase 8 behavioural evidence is load-bearing history — do not rewrite it.** `.context/praxis/specs/marketing-framework/tasks/mf-8-1/generator/validation-evidence.md` and the `spec.md` Assumption Validation Log rows (A1–A7) are the ratified audit trail. Edit them ONLY to correct a provable factual error the review named (a quoted excerpt that does not appear verbatim in its cited source; a boilerplate grounding clause on a row the review flagged). Do NOT re-run scenarios, re-author evidence prose, or flip A3/A4 to Confirmed — they remain Pending by design (first-cycle reality-tests per the spec's Review Triggers).
- **(Boundary 2) Do not manufacture subject deliverables.** There is no live marketing subject, and none should be created to satisfy a finding. If a finding pressures the *framework* schema (init template, runner contract, reader), fix the framework prose; never fabricate a `.context/marketing/subjects/…` artefact.
- **(Boundary 3) Architectural / v2 concerns ESCALATE, they do not execute inline.** The spec's `## Review Triggers` and the "Out of scope for v1" line name the deferred surfaces (the `marketing-impact` analysis route, backward-flowing evidence to discovery, external tool integration, any daemon/push mechanism). A finding that pressures one of these belongs in a follow-up spec, not this review-fix. Stop and surface it to the human rather than expanding scope silently. The A2 content-system-quartet merge and the A7 soft-gate structural-only gap are named first-cycle watch-items — record them in the closure disposition, do not "fix" them here.

## Likely In-Scope Fix Surface

Approved findings most plausibly land in one of these narrow, prose-or-metadata shapes:

- **Portability scrubs** in `.frameworks/marketing/` — a leaked `wp-component-editor` or `sek` identifier scrubbed to the portable placeholder (Appendix D). Pure identifier edits; replace, do not add a fallback alongside.
- **Schema-parity corrections** — a drifted key/order/count reconciled to the canonical source across the init template, runner contract, and reader (Appendix B). Replace the drifted form; do not carry both.
- **spec.md AVL row corrections** — a thin grounding clause given its specific scenario+observation citation, or a scope-note added to A7 (Appendix E). This review-fix is the writer for AVL closure corrections.
- **A missing canonical phase review** copied from `tasks/mf-{N}-review/handoffs/review-result-1.md` to `reviews/phase-{N}-review.md` (Appendix A) — only if the sweep found a gap (it should not).
- **Lesson-index edit** — reconcile the `out-of-scope-validation` detail file weight to 5 to match `lessons/index.yaml` (Decision 2). Metadata edit, applied inline regardless of the Decision 1 path.
- **Template-catalogue edit** — the Decision 3 item, if approved, with the mandatory `templates/composition-diagram.md` sync if any template file is added/renamed/removed.

## Validation, Lessons, Templates, Documentation

There is no mechanical gate (`validations: []`); the "validation" for prose/schema/AVL fixes is a re-grep of the corrected surface against its canonical source (confirm the corrected key/order/count now matches; confirm a scrubbed identifier is gone from the portable tree; confirm the AVL row now cites a specific scenario+observation). Apply approved lesson-index and template-catalogue edits inline per the template (including the `composition-diagram.md` sync if any template file changes). Record a `type: review-fix` progress note of what was fixed. Recommend a re-review to verify remediation. Do not run git commit — the orchestrator commits after the documentation step. Write `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only.

# Review Fix — fr-review-full (Full-spec review)

You remediate the approved findings from the frontend-framework full-spec review. This prompt adapts
`.context/praxis/templates/review/review-fix.md` — **read that template at runtime and follow it**
(present findings, assess complexity, inline-fix or task-creation path, apply lesson and
template-catalogue changes, validate, document). This prompt adds only the semantic-drift compensation
and the closure-time boundaries.

- **Review report**: `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md`. Spec
  path: `.context/praxis/specs/frontend-framework`. Working directory:
  `/data/projects/wp-component-editor/`.

## Scoping Is Already Decided — Honour The Human-Decision Record Verbatim

**Read the human-decision handoff first and treat its scoping as settled. Do NOT re-ask the human what
to fix.** The review-fix template was written as a standalone "read the review, scope with the human,
execute" step, before the human-decision step existed as its own pipeline stage; that historical
assumption is the known semantic drift. In this pipeline the human-decision step already walked the
three gates and recorded the scope (the orchestrator passes you its handoff at dispatch alongside the
review handoff). Parse the recorded Decision 1 (which code-finding IDs, at which severities, plus the
diagram-flip authorisation), Decision 2 (lesson recommendations), and Decision 3 (template-catalogue
recommendations), and execute exactly that — no more, no less. "Fix all" means every finding at every
severity (Critical through Low) plus all approved lesson and template changes.

## Closure-Time Boundaries (Phase 999)

Four non-negotiable boundaries beyond the template's defaults, because this is the terminal closure
pass:

- **(Boundary 1) The Phase 6 behavioural evidence is load-bearing history — do not rewrite it.**
  `.context/praxis/specs/frontend-framework/tasks/fr-6-1/generator/validation-evidence.md` and the
  `spec.md` Assumption Validation Log rows (A1–A7) are the ratified audit trail. Edit them ONLY to
  correct a provable factual error the review named (a quoted excerpt that does not appear verbatim in
  its cited source; a boilerplate grounding clause on a row the review flagged). Do NOT re-run
  scenarios, re-author evidence prose, or flip A1/A2/A4/A6/A7 to Confirmed — they remain
  Partial/Pending by design (first-cycle reality-tests per the spec's Review Triggers; A6's port half
  is a downstream theme-build spec).
- **(Boundary 2) Do not manufacture subject/target deliverables.** There is no live frontend target,
  and none should be created to satisfy a finding. If a finding pressures the *framework* schema (a
  pin template, the design or library SKILL contract, a route archetype), fix the framework prose;
  never fabricate a `.context/frontend/subjects/…/targets/…` artefact or a `library/{pin-id}/` pin.
- **(Boundary 3) Architectural / downstream-theme-build concerns ESCALATE, they do not execute
  inline.** The spec's design-only boundary and the "separate downstream praxis spec" line name the
  deferred surface (the Blade/SEK theme build, the soft feedback loop into brand tokens, the
  side-by-side compare view). A finding that pressures one of these belongs in a follow-up spec, not
  this review-fix. Stop and surface it to the human rather than expanding scope silently. The
  real-dogfood-descent (A1/A2/A4), the Blade-port hypothesis (A6), and the positive
  interactivity-flag case (A7) are named first-cycle watch-items — record them in the closure
  disposition, do not "fix" them here.
- **(Boundary 4) Pin-schema and route-archetype fixes align the CONSUMER to the canonical source,
  never the reverse.** If Appendix B.1 found a pin-schema drift, correct the *drifting* source (the
  design or library SKILL) to byte-match the pin templates + spec Data Models — the templates and
  Data Models are authoritative. If Appendix B.2 found a wrong gate (a workshop route missing its
  gate, or the library/init route carrying a fabricated gate), fix the SKILL's archetype (add the
  gate where the workshop archetype requires it; REMOVE it from library/init to restore the
  suggestion-driven / deterministic shape), mirroring the brand orchestrator and the deterministic
  init archetype respectively. After any such fix, re-run the relevant grep from Appendix B and
  confirm the expected counts.

## Likely In-Scope Fix Surface

Approved findings most plausibly land in one of these narrow, prose-or-metadata shapes:

- **Portability scrubs** in `.frameworks/frontend/` — a leaked `wp-component-editor` identifier or a
  baked literal `website`/page-id scrubbed to the `{subject}` / `{target}` / `{page}` placeholder
  (Appendix D). Pure identifier edits; replace, do not add a fallback alongside. Do NOT scrub the
  permitted infra tokens (`playground` / `design:dev` / `agent-browser`) from the design route — those
  are the framework's own infra names, not leaks.
- **Pin-schema corrections** — a drifted key / order / list-vs-scalar shape / hyphenation reconciled
  to the canonical pin templates + Data Models across the design and library SKILLs (Appendix B.1).
  Replace the drifted form; do not carry both.
- **Route-archetype / gate-polarity corrections** — add or remove a gate sentence to restore the
  correct archetype (Appendix B.2).
- **Playground-infra drift** — if the fr-3-1 inline-embedded infra copy has drifted from the live
  `playground/` source (Appendix B.3), reconcile the inline copy to the live source (the live
  `playground/` is the reference).
- **spec.md AVL row corrections** — a thin grounding clause given its specific phase+evidence
  citation, or a Partial/Pending row wrongly narrated as Confirmed corrected back (Appendix E). This
  review-fix is the writer for AVL closure corrections — but never flip A1/A2/A4/A6/A7 to Confirmed.
- **Diagram correction** — if the review found `architecture/frontend-framework-flow.md` inaccurate
  (blocking the `implemented` flip), correct it via `/mermaid-diagram update
  .context/praxis/diagrams/architecture/frontend-framework-flow.md "<description>"` so the
  documentation step can then flip it to `implemented`. Do NOT flip the status to `implemented`
  yourself — that is the documentation step's closure action once the diagram is accurate.
- **A missing canonical phase review** copied from `tasks/fr-{N}-review/handoffs/review-result-1.md`
  to `reviews/phase-{N}-review.md` (Appendix A) — only if the sweep found a gap (it should not).
- **Lesson-index or template-catalogue edits** — the Decision 2 / Decision 3 items, if approved, with
  the mandatory `templates/composition-diagram.md` sync if any template file is added / renamed /
  removed.

## Validation, Lessons, Templates, Documentation

The frontend spec DID ship runtime code (Phase 2). If a review-fix touches any file under
`playground/`, `scripts/`, or `package.json`, run the code gates (`npm run type-check`, `npm run
lint`, `npm run build`, `npm run test`) and record the results — per the base template's
post-closure-audit note, do not leave "green at HEAD" silently lapsed after a runtime-source change.
For prose / schema / AVL / diagram fixes there is no mechanical gate — the "validation" is a re-grep
of the corrected surface against its canonical source (confirm the corrected key / order / count now
matches; confirm a scrubbed identifier is gone from the portable tree; confirm the AVL row now cites
specific phase evidence; confirm the corrected diagram parses via the mermaid self-check). Apply
approved lesson-index and template-catalogue edits inline per the template (including the
`composition-diagram.md` sync if any template file changes). Record a `type: review-fix` progress note
of what was fixed. Recommend a re-review to verify remediation. Do not run `git add` / `git commit` —
the orchestrator commits after the documentation step. Write
`handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`
— friction only.

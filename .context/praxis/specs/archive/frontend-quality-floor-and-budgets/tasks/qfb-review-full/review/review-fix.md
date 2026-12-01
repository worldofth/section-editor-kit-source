# Review Fix — qfb-review-full (Full-spec review)

You remediate the findings the human approved at the full-spec-review human-decision gate. This prompt **adapts** `.context/praxis/templates/review/review-fix.md` — read it in full at runtime and follow its Inline / Task-creation paths, its "fix all means every severity" rule, its composition-diagram sync discipline, and its output format. Working directory: `/data/projects/wp-component-editor/`.

**Scope is already decided.** The orchestrator passes you both the review report (`handoffs/review-result.md`) and the human-decision handoff (`handoffs/human-decision-result.md`). Honour the recorded decisions — which code findings to fix, which lesson recommendations to apply, which template catalogue updates to apply — rather than re-asking the human to scope. (This resolves the known review-fix/human-decision template drift: the base review-fix.md was written to scope with the human itself, but the human-decision step already did that; follow the recorded decisions.)

## Closure-time remediation boundaries

This is the last task's remediation before spec close. Stay inside these boundaries:

- **Never flip an AVL row to Confirmed on authoring-only evidence.** The Phase 2/4/5/6 behavioural evidence and the AVL rows are load-bearing closure history. Edit an A-row only to correct a provable factual error, never to close A1/A2/A3/A5/A6 — those are Pending by design (deferred to the first real design-session fan-out). A1/A2/A3/A5/A6 staying Pending is the correct outcome, not a finding to "fix."
- **Pin-schema fixes align SKILLs to the canonical sources, never the reverse.** If a finding concerns the four-source `budget-profile` parity, align the `design`/`library` SKILL to the `pin-meta.yaml`/`pin-rationale.md` templates + spec Data Models (templates + Data Models are canonical). Keep the hyphenated `budget-profile` key. Do not "fix" parity by editing a template to match a drifted SKILL.
- **Frontend proposes, brand authors — absolute.** No fix may let the `design` route author a brand artefact (`tokens.json`/`voice.yaml`/`rules.json`) or hand-edit the generated `design-contract.md`; the route writes only the subject-scoped `brand-proposals/` artifact, and the design-contract stays generated-only.
- **Determinism-envelope segregation holds.** Any motion-pass fix keeps the pass strictly outside the `determinism.css` envelope and preserves the reduced-motion session-leak reset (`agent-browser set media light` before every motion-pass invocation). Do not move the pass inside the byte-identical screenshot gate.
- **Replace, don't layer.** Per the base template, a fix replaces the problematic code/prose rather than adding a workaround alongside it.
- **Downstream / architectural concerns escalate, they do not execute inline.** A finding that genuinely requires a new design-session fan-out, a brand regeneration, or a downstream theme-build change is recorded as a follow-on (task-creation path or an escalation note), not force-fit inline at closure.

## Validation after fixes — the runtime-source re-run rule is load-bearing here

This spec shipped runtime source under `scripts/` (`generate-design-contract.mjs`, `check-design-contract-freshness.js`, `design-floor.mjs`, `design-motion.mjs`) plus their Vitest suites. If your remediation touches ANY of that runtime source (or `package.json` / `config/commands.json` / the pinned detector dependency) AFTER the review's green-at-HEAD statement, the three-gate default (type-check / lint / test) is **not sufficient** — the review's "green at HEAD" silently lapses. Do one of two things, never neither:

- **(a)** Re-run the FULL closure gate set the review ran — `type-check`, `lint`, `test`, AND `build` — capturing each exit code via a logfile + `$?` read (never a `| tail` pipe). Record all results in the review-fix handoff.
- **(b)** Hand the residual gate set to the documentation step / a re-review with an explicit named list, stating exactly which gates you re-ran and which you are delegating, so nothing in "green at HEAD" goes silently unverified.

If the fix is markdown/YAML-only (a SKILL/template/spec edit, a lesson-index edit), the three-gate default is enough (they should stay clean baseline; a red gate is fixed in scope per `test-failures-never-out-of-scope`, never passed through). Re-run the infra-driving-route Phase Po greps if the fix touched `.frameworks/frontend/`. Lesson-index and template-catalogue edits are applied inline regardless of the code-fix path; if any template file under `.frameworks/frontend/templates/` or `.context/praxis/templates/` is added/renamed/removed or materially changed, update `.context/praxis/templates/composition-diagram.md` in the same pass.

If the review found the diagram inaccurate and the human approved fixing it, correct `architecture/frontend-quality-floor-flow.md` (both the shared-root copy under `.context/praxis/diagrams/` and the spec-local mirror) so the documentation step can then perform the `prescriptive -> implemented` flip.

Recording a `type: review-fix` progress note is the documentation step's job — you produce the code/prose changes and the review-fix handoff; do NOT run `git add/commit` (the orchestrator commits). Return your results in the base template's Inline Execution Output (or Task Creation Output) format, then recommend a re-review.

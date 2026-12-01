## Session 24 - 2026-07-22T00:00:00Z

### Task: mf-6-review - marketing-framework: Phase 6 review-fix (Cycle & Synthesis Routes)

**Status**: passed
**Type**: review-fix
**Complexity**: 1 hr

### Scope honoured (from human-decision-result-1)

- **Decision 1: REQUEST_CHANGES fix L1** — reconcile `routes.md`'s `synthesise-plan` and `check` catalogue trigger phrases against their SKILL `description` runtime surface (`routes.md:51`, `routes.md:57`); `new-cycle` matches byte-for-byte and was left untouched. Flip both open coordination-note mirror tokens to `(closed: phase-6-review)` (mf-6-2 routes.md drift; mf-6-3 literal-negation gotcha, no-code-change closure).
- **Decision 2: Lessons** — no lesson changes (review recommended none; `cross-source-schema-parity` weight 5 unchanged).
- **Decision 3: Template catalogue** — T1, T2, T3 all approved, applied inline in this pass.
- **AVL**: no row movement — A6 remains Pending (authoring ≠ exercising; closure deferred to Phase 8 scenario (e) + first cycle), A1 stays Confirmed. No ratification line required.

### What was done

**L1 (Low, cosmetic) — routes.md catalogue trigger-phrase drift.** Reconciled the two drifting catalogue entries in `.frameworks/marketing/routes.md` so their `Trigger phrases:` lists align with the SKILL `description` runtime surface (the dispatch skill's actual read surface):

- `synthesise-plan` (line 51): replaced the Phase-1 five-phrase list with the SKILL description's six phrases, in SKILL order — "synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan", "produce the marketing plan", "run plan synthesis".
- `check` (line 57): replaced the Phase-1 six-phrase list with the SKILL description's eight phrases, in SKILL order — "check this idea", "does this fit the plan", "should I do this", "should I do X", "/marketing check", "check idea against the plan", "is this on-strategy", "run a marketing check".
- `new-cycle` (line 45): already byte-identical to its SKILL description — not touched.

This is a documentation-consistency fix only; dispatch already worked correctly (it matches against the SKILL `description`, not `routes.md`). The three route SKILL bodies were NOT modified — trigger phrases are not a governed schema surface, so no schema-parity, gate-contract, refusal, or seam surface moved. No cross-describer seam wave and no prior-phase escalation was required (routes.md edit authority was granted by the human-decision record; the L1 finding was presented and authorised at the gate).

**Coordination notes closed.** Flipped both live open notes' mirror tokens to `(closed: phase-6-review)`:
- mf-6-2 routes.md trigger-phrase drift — source session `progress/session-022.md:54` + greppable mirror `tasks/mf-6-2/handoffs/documentation-result-1.md:70`. Paired with the L1 fix above.
- mf-6-3 literal-negation anti-grep gotcha — source session `progress/session-023.md:23` + greppable mirror `tasks/mf-6-3/handoffs/documentation-result-1.md:32`. No-code-change closure: the deliverable is already clean (0 forbidden-word hits, re-verified in the review's Appendix A); the underlying authoring concern is carried into Template Recommendation 3 (below).

Post-flip sweep: 0 live `COORDINATION-NOTE (open): [mf-6...` tokens remain across `progress/` + `tasks/`.

**Template catalogue (T1, T2, T3) applied inline.**

- **T1 (medium)** — expected-failure probes must be standalone, not `&&`-chained. Added a new `### Expected-Failure Probes Must Be Standalone, Never &&-Chained` subsection under Phase S of `.context/praxis/templates/evaluator/prompt-markdown-only.md`. It directs that an absence probe (e.g. `ls .context/marketing/`, expected to exit non-zero because the directory must not exist during framework development) be composed as a standalone command; an `&&` chain short-circuits on the correctly-failing probe and silently swallows the remaining checks. Names the mf-6-2 + mf-6-3 origin.
- **T2 (medium)** — mandate `-i` on the no-gate literal positive grep. Amended the Two-pattern check bullet in the Negation-Prose Disambiguation section of the same template: the positive-half literal pattern MUST be case-insensitive (`rg -i` / `rg -Fi`), because a deliverable may lowercase the gate phrase inside its negation prose and a capital-`W` `rg -F` under-counts, producing a false "zero gates" reading. Names the mf-6-3 origin and directs task-authored prompts to mandate `-i` explicitly.
- **T3 (low)** — describe anti-grep targets indirectly. Extended the existing "Negative-assertion-grep collision" reminder in `.context/praxis/templates/generator/skill-implementation.md` with a fourth resolution-shape bullet covering the donor-vocabulary-rename form (describe the retired verdict/status vocabulary indirectly rather than quoting the forbidden words verbatim inside the negation sentence), and added the mf-6-3 origin to the detection paragraph. Added a companion pointer in `generator/session-skill.md`'s "What This Route Does NOT Do" section directing authors to the parent's collision guidance. Added a closing cross-reference in the evaluator template's Negation-Prose Disambiguation section noting that the collision is preventable at the authoring end (the evaluator rubric remains the backstop).

**Composition-diagram sync**: reviewed, no change needed. T1/T2/T3 are in-place guidance additions to three existing template files (`evaluator/prompt-markdown-only.md`, `generator/skill-implementation.md`, `generator/session-skill.md`); no template file was created, renamed, removed, or had its purpose/applicability materially changed, so `templates/composition-diagram.md` requires no update.

### Files changed

- `.frameworks/marketing/routes.md` — L1 fix: reconciled `synthesise-plan` (line 51) and `check` (line 57) trigger phrases to the SKILL descriptions.
- `.context/praxis/specs/marketing-framework/progress/session-022.md` — mf-6-2 coordination-note token flipped to closed.
- `.context/praxis/specs/marketing-framework/progress/session-023.md` — mf-6-3 coordination-note token flipped to closed.
- `.context/praxis/specs/marketing-framework/tasks/mf-6-2/handoffs/documentation-result-1.md` — mf-6-2 note mirror flipped to closed.
- `.context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/documentation-result-1.md` — mf-6-3 note mirror flipped to closed.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1 standalone-probe subsection + T2 `-i` mandate on positive grep + T3 evaluator cross-reference.
- `.context/praxis/templates/generator/skill-implementation.md` — T3 donor-vocabulary indirect-description resolution bullet + origin.
- `.context/praxis/templates/generator/session-skill.md` — T3 companion pointer to parent collision guidance.

### Validations

No mechanical validations apply — every touched file is markdown infrastructure (a catalogue file, progress/handoff records, praxis templates); no runtime source under `src/` or a plugin tree changed, so no closure gate re-run is triggered. Per the established mf-2..mf-6 convention (`validations: []`), the verification surface is the review's independent grep suite, re-run scoped to what was touched:

- **Trigger-phrase reconciliation (byte-check, set-equal)**: extracted the quoted phrases from `routes.md:51`/`:57` and diffed against the SKILL `description` phrase sets — `synthesise-plan` MATCH (set-equal), `check` MATCH (set-equal). `new-cycle` control MATCH (unchanged). PASS.
- **Portability grep (`routes.md`)**: `sek|section-editor-kit|wp-component-editor|tom-hopkins|wce|npm run|make up|make ps|docker|wp-admin` = **0 hits**. PASS.
- **Scope containment (`git status`)**: the three route SKILL bodies (`new-cycle/SKILL.md`, `synthesise-plan/SKILL.md`, `check/SKILL.md`) are ABSENT from the working-tree diff — confirming no gate-contract (0/3/0), refusal-count, anti-grep, or seam surface was disturbed. Those suites therefore hold unchanged from the review's independently-re-run PASS; nothing on the route bodies moved to re-run.
- **Coordination-note clean-sweep**: 0 live `COORDINATION-NOTE (open): [mf-6...` tokens remain across `progress/` + `tasks/`; all four mf-6 markers now read `closed: phase-6-review`. Remaining `(open)` grep hits are all template/prompt/mechanism-description prose.
- **Template-edit landmarks**: all three additions present — `Expected-Failure Probes Must Be Standalone` (prompt-markdown-only.md:100), `MUST be case-insensitive` in the Two-pattern check (prompt-markdown-only.md:218), `donor-vocabulary rename indirectly` (skill-implementation.md:148), collision pointer (session-skill.md:99).

### Escalations / follow-on

None. L1 landed entirely on the Phase-1 catalogue file (`routes.md`) under the human-authorised edit; no route SKILL body, no prior-phase surface, and no cross-describer wave was touched. No follow-on task, no sub-phase.

### Lessons Applied

Task `lessons` array is empty. No lessons prescribed for the review-fix step; none applied. (Decision 2 confirmed no lesson changes.)

### Next action

Route to the Phase 6 documentation/closure step to record the phase-review pass and advance the phase boundary. A re-review is not required — L1 was a contained cosmetic catalogue reconciliation with no route-body change; the trigger-phrase byte-check, portability grep, scope-containment, and coordination-note sweep all re-pass, and the template-catalogue edits are prompt-infrastructure additions outside the deliverable surface.

---

# Human Decision: cef-review-full — Full-spec review

This step pauses the pipeline for the human. The orchestrator runs in the main conversation thread, presents the review report's findings inline, and walks through three sequential decision points plus a fourth informal gate on spec-closure readiness. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/full-spec-review.md` (or `full-spec-re-review.md` on re-review) before presenting. The report follows `templates/review/full-spec-review.md`'s three-section structure.

---

## Decision 1: Code Findings

Present the review's Section 1 (Code Findings) inline, grouped by severity.

For a full-spec review, "code findings" span all phases and include cross-phase inconsistencies, end-to-end data flow breaks, transformer contract violations, assumption-log gaps, spec-fidelity failures, dev-harness stale references, and the cef-5-3 / cef-6-2 integration risk.

Severity calibration for full-spec:

- **Critical** — Broken round-trip for post_type / taxonomy / children.sections in the current code state. Spec fidelity failure (any of the four acceptance criteria not met). A cross-phase regression where Phase N re-introduced a bug Phase M fixed. Security or data-loss risk surfaced across multiple phases.
- **High** — Cross-phase inconsistencies (transformer asymmetry violated in one direction), assumption-log entries that do not match reality, the `_inline` detection path broken by Phase 6 (breaks showcase's `meta_tag` round-trip), previous review findings that fell through the cracks, stale dev-harness references in live skills/agents/templates.
- **Medium** — Pattern drift across phases (later task didn't follow a convention earlier tasks established), lesson prescription gaps (pattern recurred 3+ times without a lesson), template catalogue customisations repeated 3+ times without formalisation, deviation-budget under-count evidence (unrecorded approach changes).
- **Low** — Documentation improvements, stale references in archived spec folders (low impact), minor naming inconsistencies, spec-closure-readiness notes.

Present:

- **Critical** — [list verbatim, or "None"]
- **High** — [list verbatim, or "None"]
- **Medium** — [list verbatim, or "None"]
- **Low** — [list verbatim, or "None"]

### Options

**APPROVE** — Spec is coherent and complete; minor issues can be addressed in future specs.

Use when:
- No Critical or High findings (or all are cleanly scoped and the human accepts the current state)
- All four spec acceptance criteria verifiably met in the final code state
- Round-trip fidelity holds for post_type / taxonomy / children.sections
- Assumption Validation Log complete and accurate
- Cross-phase consistency holds (no drift between Phase 1 and Phase 4's transformer handlers, no Phase 6 regression of Phase 5's `_inline` detection)
- Both recorded deviations (cef-4-5, cef-5-3) assessed as permanent value (not technical debt the spec is deferring)

**REQUEST_CHANGES** — Issues need fixing before spec closure. Review-fix runs to remediate.

Use when:
- An acceptance criterion has a gap (e.g., cef-6-2's browser test missed the negative case for sections.yaml)
- Assumption Validation Log has stale or missing rows
- A dev-harness stale reference in a live skill or template
- Cross-phase consistency drift worth fixing before closure (easier to fix now than in a follow-up spec)
- The `_inline` detection path has evidence of breakage
- Both Phase 5 and Phase 6 review-fixes left cleanup items that were deferred; this is the last chance to close them

**BLOCK** — Fundamental problem forces a stop. cef-review-full is marked `failed`, cef-final cannot advance.

Use when:
- Round-trip data flow is broken for one of the three primary structures (post_type, taxonomy, children.sections)
- A spec-level acceptance criterion is unmet in a way that can't be fixed by review-fix alone (requires new implementation tasks)
- Security regression surfaced by cross-phase analysis
- Deviation assessment reveals a deviation (cef-4-5 or cef-5-3) that introduces permanent technical debt the human is not willing to accept as-is — this requires a new phase or task, not a review-fix

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optional rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1 and H2; defer M3 to next spec")
- `BLOCK` — with explanation + proposed next-step shape (new phase? new task? re-open a closed phase?)

---

## Decision 2: Lessons

Present the review's Section 2 (Lesson Recommendations) inline.

Full-spec lesson decisions have broader scope than phase reviews:

- **Under-prescription findings**: lessons that should have been prescribed on more tasks. Remediation: prescribe retroactively on the lesson's detail file under "Also Applies To" or similar, OR update the index.yaml for tasks in scope (historical editing is usually not valuable; forward-looking detail-file reinforcement is).
- **Over-prescription findings**: lessons prescribed on tasks where they were no-ops. Remediation: downweight, re-scope, or deprecate the lesson.
- **Emergent lesson candidates**: patterns that recurred across 3+ phases without a corresponding lesson. Candidates surfaced in phase reviews include:
  - "Implicit grouping beats explicit layout-type fencing" (Phase 6 candidate — cef-6-2 resisted adding a tab/tabs/sections special-case)
  - "Spike deliverables as design inputs, not suggestions" (Phase 5 candidate — cef-5-2 followed cef-5-1's spike faithfully)
  - Either or both may appear here as formal recommendations depending on what the review found.
- **Lesson detail-file updates**: existing lessons may need updated origin stories or counter-examples based on `config-editor-fixes` evidence.

### Options

**APPROVE LESSON CHANGES** — All lesson catalogue changes the review recommended are accepted.

**APPROVE SOME** — Cherry-pick: accept specific recommendations, reject others.

**REJECT LESSON CHANGES** — No catalogue changes made. Prescribed lessons' evidence is accepted as-is even if thin.

**SPAWN STANDALONE TASK** — Lesson edits are thick enough to deserve their own task (rare at the full-spec review level; more common is a bundled review-fix).

### Response Format (Decision 2)

Reply with one of:
- `APPROVE LESSON CHANGES` — accept all
- `APPROVE SOME` — specify which (e.g., "add new lesson 'implicit-grouping-beats-explicit-fencing'; reject weight change on premature-abstraction")
- `REJECT LESSON CHANGES` — nothing changes
- `SPAWN STANDALONE TASK` — specify task shape

---

## Decision 3: Template Catalogue

Present the review's Section 3 (Template Catalogue Recommendations) inline.

Full-spec template decisions tend to be thicker than phase reviews because customisation-frequency aggregation across 22 tasks surfaces patterns single-phase reviews miss.

Pre-identified candidate (carried forward from Phase 5): `generator/add-field-type-yaml.md` default rule ("all YAMLs in configs/field-types/ appear in the picker") was invalidated by cef-5-2. If the review confirms this still needs action, the update is in scope for review-fix OR can be spawned as a standalone task.

Other likely candidates:

- Customisation patterns that appeared in 3+ tasks should be formalised into the template. Examples from the review may include: explicit Predecessor Output sections, runtime-read-predecessor-handoff instructions, fixture-isolation rules for save-path browser scenarios (partially already there).
- New template variants for work shapes this spec surfaced (e.g., "design-directed implementation" pairing a spike deliverable with an implementation task).
- Composition-diagram updates for selection-criteria gaps.

### Options

**APPROVE TEMPLATE CHANGES** — Accept all proposed changes (bundled into review-fix).

**APPROVE SOME** — Cherry-pick.

**REJECT TEMPLATE CHANGES** — No catalogue changes; existing templates stand.

**SPAWN STANDALONE TASK** — For thicker updates (new template file, coordinated change across multiple templates + composition-diagram). This is the most common choice for full-spec template recommendations.

### Response Format (Decision 3)

Reply with one of:
- `APPROVE TEMPLATE CHANGES` — accept all (review-fix handles)
- `APPROVE SOME` — specify which
- `REJECT TEMPLATE CHANGES` — nothing changes
- `SPAWN STANDALONE TASK` — specify task shape (task ID suggestion, template files, scope)

---

## Gate 4 (Informal): Spec-Closure Readiness

After the three formal decisions, ask explicitly:

> "Based on the full-spec review findings and your decisions above, is the spec ready to transition to `completed.yaml` via `cef-final`?"

This gate is informal because it is implied by Decision 1's verdict — APPROVE implies ready; REQUEST_CHANGES implies not-yet-ready; BLOCK implies not-ready. But stating it explicitly surfaces any lingering concern that did not fit into the three sections.

### Response Format (Gate 4)

Reply with one of:
- `READY` — proceed to review-fix (if needed) then documentation; cef-final is unblocked
- `NOT_READY` — specify what else must happen before the spec can close (a new task, a deferred finding to resolve, a missing evidence artifact)

---

## Emitting the Handoff

After all four gates are captured, write the human-decision handoff to `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-{N}.md` (N = iteration).

Include:

- **Decision 1** — verdict + scoping notes
- **Decision 2** — lesson decision + specifics
- **Decision 3** — template decision + specifics (including any SPAWN STANDALONE TASK specifications)
- **Gate 4** — closure readiness verdict + any specified prerequisites
- **Routing** — what the orchestrator should do next:
  - On APPROVE + READY: skip `review-fix`, run `documentation` to close out the review task; cef-final becomes next
  - On any REQUEST_CHANGES: pass the handoff to `review-fix` as dynamic context; after review-fix, return to documentation; cef-final becomes next only after Gate 4 reads READY
  - On SPAWN STANDALONE TASK (for any of Decisions 2 or 3): emit task specification(s) for the orchestrator to author via `/create-next-task` AFTER this task closes; the spawned tasks are technically Phase 999 additions but do not block cef-final
  - On BLOCK: mark cef-review-full `failed`; cef-final stays blocked; propose the next step to the human (new phase? re-open closed phase?)

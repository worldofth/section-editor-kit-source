## Session 15 - 2026-08-09T00:00:00Z

### Task: qfb-5-review - Phase 5 review
**Status**: passed
**Type**: review-fix (human applied REQUEST_CHANGES; review-fix remediation applied)

---

## Review Summary

Phase 5 implements the first framework sub-agent dispatch — a fresh-context adversarial pre-read reviewer that sharpens the human's read at the design route's Phase 3 gate without replacing the human's own commit-gate authority. The review found Phase 5 substantially sound: first-level dispatch is correctly isolated (no intermediary orchestrator), boundary reconciliation is exemplary across three SKILL sites, sharpens-never-gates contract holds across both deliverables (the new `adversarial-pre-read.md` reviewer prompt and the SKILL dispatch-wiring), and all byte-preservation constraints are met.

However, a Medium-severity contract mismatch surfaced: the SKILL Phase 3 wiring hands the reviewer three artefacts, while the reviewer prompt's own input contract and its load-bearing `limitations` caveat both depend on a fourth — the variant's HTML/markup. In a real Phase 3 run, the reviewer would be unable to perform the "empty or thin manifest against what the variant's markup authors" comparison the caveat prescribes, degrading a named Phase 5 motion-degradation safeguard. A Low-severity observation noted that the validation record's Scenario 1 pre-supplied a fourth input (the `budget-axes` frontmatter), masking the reviewer's own live-re-read-of-contract path under `tool_uses: 0`.

The human approved REQUEST_CHANGES (fix all), approved a sharpening of the `conversational-skill-validation-discipline` lesson (weight 4), and approved both template-catalogue evolution recommendations. All fixes landed in review-fix; all validation gates remain green.

---

## Review Findings

### Medium (M)

**M1 — SKILL Phase 3 handover omits variant HTML (the four-input contract mismatch)**

The SKILL's Phase 3 dispatch-wiring paragraph at `SKILL.md:105` handed the reviewer three inputs: direction-contract declaration, detector floor findings, and motion manifest. But the `adversarial-pre-read.md` reviewer prompt expected four inputs: the same three artefacts plus the variant itself (the variant HTML/markup). The mismatch was structural: the `limitations` caveat in the reviewer prompt (`adversarial-pre-read.md:21`) operates by comparing an empty or thin `animations` array against what the variant's HTML/CSS authors, a comparison impossible without the variant's markup.

**Disposition**: FIXED in review-fix. Extended the `SKILL.md:105` handover sentence to include the variant's HTML/markup as a fourth input, matching the reviewer prompt's four-input contract verbatim. The existing "route does not pre-digest contracts on the reviewer's behalf" sentence that follows was preserved. The fix restores the load-bearing motion-degradation safeguard (`limitations` caveat) and reconciles the two deliverables' input-contract lists cell-for-cell.

### Low (L)

**L1 — Validation record over-supplied a convenience input, masking the reviewer's live-re-read path**

The validation record's Scenario 1 pre-supplied the `design-contract.md` `budget-axes` frontmatter as a fourth convenience input; combined with `tool_uses: 0` on both recorded dispatches, the reviewer's own live-re-read-of-contract instruction (which the SKILL prose promises with "route does not pre-digest those contracts") was never exercised. This is the opposite vector from M1 (record over-supply vs SKILL under-supply), with distinct fix sites.

**Disposition**: RECORDED (no source-code change). The review-fix step added a Cross-scenario observations note in `generator/validation-evidence.md` naming the pre-supplied frontmatter and the `tool_uses: 0` on both dispatches as the reason the reviewer's re-read path was unexercised, and stated the forward disposition: a future subagent-dispatch validation record should omit the pre-supplied frontmatter so the reviewer's own Read-tool invocation is genuinely exercised (non-zero `tool_uses`), per the sharpened `conversational-skill-validation-discipline` lesson.

---

## Human Decisions Across Three Gates

### Decision 1: Code Findings

**Human response**: REQUEST_CHANGES — fix all.

The human approved fixing every severity (High, Medium, Low). For this phase, that meant:
- M1 (blocking): Extend SKILL.md:105 handover to include variant HTML.
- L1 (completeness): Record the disposition in validation-evidence.md for future iterations.

### Decision 2: Lesson Recommendations

**Human response**: Approve.

Approve the sharpening of `conversational-skill-validation-discipline` (weight 4, unchanged): add a clause that when the validated behaviour is a subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's literal handover list exactly — no convenience extras — so the dispatched agent's own runtime-read instructions are genuinely exercised. This addresses the L1 pattern directly.

### Decision 3: Template Catalogue Recommendations

**Human response**: Approve (both recommendations).

- **Rec 1 (medium priority)**: Add a "Behavioural-Validation-of-a-First-Level-Dispatch Variant" section to `evaluator/prompt-markdown-only.md` to codify the `[]`-validation shape for dispatch-wiring tasks: verify first-level-dispatch proof (direct Agent-tool call, `tool_uses: 0`), flag convenience-extra inputs (the L1 shape), and reconcile SKILL handover against dispatched prompt's input contract (the M1 shape).
- **Rec 2 (low priority)**: Note that `node -e` scratch-script fixture-re-derivation must run from inside the project tree (ESM bare-specifier resolution), not the session scratchpad, then be deleted.

---

## Remediation Applied (Review-Fix)

### M1 (Medium) — SKILL Handover Contract Reconciliation

**File**: `.frameworks/frontend/routes/design/SKILL.md`

Extended the Phase 3 dispatch-wiring handover sentence at line 105 to include the variant's HTML/markup as a fourth handover input. The new sentence names the four inputs explicitly: direction-contract declaration, floor findings, motion manifest, and the variant's own HTML/markup ("the file the route already has open in the playground"). A follow-up clarity sentence states this matches "the four-input contract `adversarial-pre-read.md` expects (three data artefacts plus the variant itself)" so the reviewer "can weigh a thin or empty `animations` array against what the variant's markup actually authors, the comparison its load-bearing `limitations` caveat prescribes." The existing "route does not pre-digest those contracts on the reviewer's behalf" sentence was preserved verbatim (not duplicated). `adversarial-pre-read.md` was left unchanged — the prescribed direction was to align SKILL to the richer prompt, not narrow the prompt.

**Byte-preservation verification**: Four gate sentences (`rg -c "Wait for user to explicitly approve moving forward"`) = 4 unchanged. Sub-agent reconciliation family (`rg -ic "sub-?agent"` on SKILL.md) = 1 hit (the Boundaries sentence); no bare "does not spawn sub-agents" sentence left standing. Floor wiring, motion wiring, four-element contract, and pin schema all untouched.

### L1 (Low) — Validation-Record Completeness Notation

**File**: `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-5-1/generator/validation-evidence.md`

Added a Cross-scenario observations section documenting L1: the pre-supplied `budget-axes` frontmatter and `tool_uses: 0` on both dispatches prevented the reviewer's own live-re-read-of-contract path from being exercised. Named this as the opposite vector from M1 (record over-supply vs SKILL under-supply, distinct fix sites) and stated the forward disposition — a future validation record should omit convenience extras so the reviewer's Read-tool invocation is truly exercised. No source-code change; this is a validation-record completeness note the review already dispositioned forward.

### Decision 2 (Lessons) — Sharpening Applied

**Files**: `.context/praxis/lessons/conversational-skill-validation-discipline.md` and `index.yaml`

Added a dated "Subagent-dispatch subject sharpening" milestone to the lesson detail file, carrying the approved clause: when the validated behaviour is a subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's literal handover list exactly (no convenience extras) so the dispatched agent's own runtime-read instructions are genuinely exercised. Weight unchanged at 4. The matching clause was appended to `index.yaml`'s `summary` field per the two-file lesson convention. The sharpening establishes symmetry to the verbatim-recording discipline (over-supplied inputs false-green the re-read check, just as paraphrased quotes false-green the quote-source check) and codifies the producer/consumer input-contract reconciliation requirement.

### Decision 3 (Template Catalogue) — Both Recommendations Applied

**File**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`

Added a new `## Phase Behavioural-D: Behavioural-Validation-of-a-First-Level-Dispatch Variant` section as a sibling to Phase Behavioural-S:

- **D1 (first-level-dispatch proof)**: Verify the recorded dispatch is a direct first-level Agent-tool call with `tool_uses: 0` (ruling out nested dispatch and confirming no intermediary orchestrator). Missing this would be a High finding.
- **D2 (convenience-extra-input flag)**: Flag if the recorded dispatch supplied more inputs than the SKILL wiring's literal handover list. This is the L1 shape — a Low finding with a forward disposition for future validation records.
- **D3 (SKILL-handover vs dispatched-prompt input-contract reconciliation)**: Reconcile the dispatching SKILL's handover list against the dispatched prompt's input contract. Mismatches (like M1 — SKILL hands three, prompt expects four) are Medium findings.

The section includes a verdict block and a worked qfb-5-1 example. Also added Rec 2: a note that `node -e`/scratch-script fixture-re-derivation scripts must live inside the project tree (for ESM bare-specifier resolution against `node_modules`), then be deleted; origin from the evaluator's `ERR_MODULE_NOT_FOUND` on the scratchpad path.

**File**: `.context/praxis/templates/composition-diagram.md`

Updated the template-catalogue index to register Phase Behavioural-D in both the `prompt-markdown-only.md` detailed entry and the index-level summary (catalogue-sync requirement for materially-changed templates).

---

## Validation Results

All gates remain green baseline (confirmed, not passed through per `test-failures-never-out-of-scope`):

| Check | Result |
|-------|--------|
| Type-check | PASS (`npm run type-check` exit 0) |
| Lint | PASS (`npm run lint` exit 0) |
| Test | PASS (134 files, 2109/2109 passing) |

Markdown/prose-only deliverable; no `.ts`/`.tsx`/`.php`/compiled surface touched. No regression structurally possible; gates are baseline-clean.

---

## Deferrals

No unresolved findings deferred to future phases. L1 is carried forward as a notation (not a deferral) — it is a validation-record completeness gap, not a source defect, and the forward path is already documented in the record itself.

---

## Follow-on Tasks Suggested

None. The review-fix step applied all human-approved decisions inline (code remediation, lesson sharpening, template updates). No downstream tasks were spawned.

---

## Lessons Applied

- **conversational-skill-validation-discipline** (weight 4) — This phase is the discipline's first behavioural validation whose subject is a first-level Task dispatch rather than a main-thread response. The validation ran in the main conversation thread (the generator IS the route's Phase 3 runtime for the recorded walk), reviewer returns were reproduced verbatim, and the three-layer cross-check held: generator recorded → evaluator independently re-derived → review reconciles. The sharpening clause now codifies that dispatch inputs must match the SKILL handover list exactly (no convenience extras) so runtime-read instructions are genuinely exercised. Directly influenced the review-fix lesson update.
- **conversational-vs-autonomous** (weight 4, from qfb-5-1) — Both Phase 5 dispatch records are depth-one first-level `Task` calls (`tool_uses: 0`, no intermediary). The SKILL prose names the first-level / no-intermediary contract at three sites, making it load-bearing rather than implicit. The review layer confirmed this constraint was clean and informed the template-catalogue addition (Phase Behavioural-D, D1 proof requirement).
- **handoff-runtime-read** (weight 5, from qfb-5-1) — The generator runtime-read qfb-2-1's and qfb-4-1's latest generator handoffs for the floor-findings and motion-manifest shapes. The evaluator independently re-derived fixtures and both layers' re-reads were verified in the review's Appendix A. This session inherited that discipline.
- **test-failures-never-out-of-scope** (weight 5) — Applied in preventive mode: all three source gates green, independently confirmed by the review layer.

---

## Coordination-Note Sweep

`rg -n 'COORDINATION-NOTE \(open\)'` over the spec's progress and tasks trees returned no open markers. The prior phase review (qfb-4-review, session-013) explicitly recorded "no open markers to disposition" and this session confirms none carried forward. **Nothing to disposition.**

---

## Appendix A — Behavioural-Evidence Reconciliation (qfb-5-1)

The review layer performed a four-layer cross-check on the qfb-5-1 validation record (A.1 through A.5 in the review report). Key verdicts:

- **A.1 (Quote-source)**: Gate sentence, reviewer output contract, `limitations` text, and reused fixtures all trace byte-identical to live sources. PASS.
- **A.2 (First-level-dispatch proof)**: Two direct Agent-tool calls, `tool_uses: 0` on each, no intermediary orchestrator, matching SKILL prose. PASS.
- **A.3 (Sharpens-not-gates)**: Reviewer read surfaced verbatim; route reached unmodified Phase 3 gate and stopped. No auto-advance, no pass/fail/ranking vocabulary. PASS.
- **A.4 (Recording-vs-execution drift)**: Scenario 1 and 2 reads emit the exact three parts of the output contract; Scenario 2 honours the `limitations` caveat. PASS.
- **A.5 (Cross-layer parity)**: Generator and evaluator verdicts align (both confirm first-level, verbatim, sharpens-not-gates, graceful degradation). The reviewer layer adds M1, which is a two-deliverable contract gap prior layers' scopes did not catch. PASS with reviewer-added finding.

All assumptions validated exactly (A6 row in spec.md updated to add Phase 5 partial-evidence citation; current status remains Pending, the correct third disposition).

---

## Process Notes

The review found Phase 5 substantially sound with one in-phase-fixable contract mismatch. All four prior handoffs (review-result-1.md, human-decision-result-1.md, review-fix-result-1.md, and this documentation step) align on findings, decisions, and remediation scope. No friction was encountered reading the handoff chain or updating indices.

The M1/L1 pair is instructive: they are adjacent but distinct. M1 is a SKILL under-supply (wiring hands three, prompt expects four); L1 is validation over-supply (record handed four, masking the re-read path). Both are now addressed — SKILL reconciled to handover four, validation-record explicitly documented to inform future iterations to omit convenience extras. This completes Phase 5 (qfb-5-1 passed in session-014; qfb-5-review now passes in this session).

---

## Assumption Validation Closure

The spec's AVL table row A6 (`delight` can be budgeted meaningfully beyond motion + compositional boldness) now carries a Phase 5 (qfb-5-1) partial-evidence citation and a substantive Outcome addition (the adversarial pre-read's per-axis budget-adherence judgement). Current Status remains Pending (one main-thread simulation is not a full close, the correct partial-evidence third disposition).

---

## Phase 5 Completion Status

Both Phase 5 tasks are now passed:
- **qfb-5-1** (session-014): Passed — author fresh-context adversarial pre-read subagent + gate wiring.
- **qfb-5-review** (this session-015): Passed — review + REQUEST_CHANGES remediation applied + gates green.

Phase 5 is closed. The phase boundary advances, and qfb-6-1 (Phase 6) becomes the next eligible pending task (its only dependency, qfb-5-review, is now passed).

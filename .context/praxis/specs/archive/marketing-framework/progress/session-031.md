## Session 31 - 2026-07-23T00:00:00Z

### Task: mf-8-review - marketing-framework: Phase 8 review-fix (Behavioural validation)

**Status**: passed
**Type**: review-fix
**Complexity**: < 30 min

### Scope honoured (from human-decision-result)

- **Decision 1: REQUEST_CHANGES (scope: L1 only)** — apply exactly one code fix: L1 (AVL row A6's Scenario (a) grounding clause cites no explicit numbered observation). Fix = point the Scenario (a) clause at Scenario (a) observation #2 (cadence arithmetic resolving under `cycles/2026/reviews/…`) and observation #6 (completeness model reading `cycles/2026/sessions/…`). Citation-granularity refinement only — A6 status stays **Confirmed**, substantive claim unchanged. Edited the A6 row in `spec.md` and mirrored it in `validation-evidence.md` for schema-parity.
- **Decision 2: Lessons — APPROVE, no action.** No new lessons, no weight adjustments. The `out-of-scope-validation` index-vs-detail weight drift (index 5 vs detail 4) stays deferred to a lessons-governance pass / mf-review-full. No lesson index or detail file touched.
- **Decision 3: Template catalogue — APPROVE, no action.** Both low-priority recommendations (the `ls`→`eza` mtime-inspection note; the weight-drift reconciliation) are deferred governance items, not applied in this pass. No template file touched, no `composition-diagram.md` sync needed (no template file changed).

### What was done

One citation-granularity fix, applied identically to both surfaces.

**A6 Scenario (a) grounding — before:**
> Scenario (a) — plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/` while the registry and corpora stayed cycle-agnostic; Scenario (e) observation #3 — …

**A6 Scenario (a) grounding — after:**
> Scenario (a) observations #2 and #6 — plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/`, with the cadence arithmetic resolving under `cycles/2026/reviews/…` (observation #2) and the completeness model reading `cycles/2026/sessions/…` (observation #6), while the registry and corpora stayed cycle-agnostic; Scenario (e) observation #3 — …

The Scenario (e) observation #3 half was already explicitly numbered and is unchanged. The A6 Refined/Invalidated path is N/A — the row is Confirmed and stays Confirmed; no counterexample is required. The mirrored A6 row in `validation-evidence.md` received the same numbered-observation insertion (with its existing "all plan artefacts …" / "registry/corpora" wording preserved) so the deliverable and `spec.md` stay consistent.

### Files changed

- `.context/praxis/specs/marketing-framework/spec.md` — A6 row (line 60), Validation Method column: Scenario (a) grounding now cites observations #2 and #6.
- `.context/praxis/specs/marketing-framework/tasks/mf-8-1/generator/validation-evidence.md` — A6 row (line 365) in the "Assumption Validation Log — proposed transitions" table: mirrored numbered-observation grounding.

No SKILL file, no `.frameworks/` file, no other AVL row, no lesson file, and no template file was touched.

### Validations

No mechanical gate (`validations: []`, per the mf-1..mf-7 convention — no runtime source changed). Verification is a re-grep of the corrected surface against its observation source:

- **Numbered-observation grounding present**: `rg -n "A6.*observations #2 and #6"` returns both rows (spec.md:60, validation-evidence.md:365). PASS.
- **Observation-source correspondence**: observation #2 in the Scenario (a) checklist (validation-evidence.md:93) is the period-string cadence arithmetic (2026-04-30 + 7 = 2026-05-07 < 2026-05-20) resolving over the `cycles/2026/reviews/monthly` + `reviews/quarterly` fixture dirs; observation #6 (line 97) is the completeness model presenting repeatables "open for further instances" read from `cycles/2026/sessions/`. The two cited numbers match the fix directive verbatim. PASS.
- **Status unchanged**: A6 remains **Confirmed** in both files; substantive claim (cycle-subtree cut held across a full rollover, registry/corpora cycle-agnostic) unchanged. PASS.
- **Scope containment (`git status`)**: only `spec.md` and `validation-evidence.md` appear in the fix diff (plus task-folder bookkeeping — handoffs, this progress record, progress index). No SKILL body, no `.frameworks/` file, no other AVL row, no lesson, no template. PASS.

### Escalations / follow-on

None. The fix is confined to citation granularity on a single already-Confirmed AVL row; it changes no verdict, no SKILL behaviour, and no scenario evidence, so no scenario needs re-recording in `validation-evidence.md`. A re-review is recommended only to confirm the two mirrored rows now carry the numbered-observation grounding.

### Lessons Applied

Task `lessons` array carries no review-fix-step prescriptions; none applied. Decision 2 confirmed no lesson changes.

### Next action

Route to the Phase 8 documentation/closure step to record the review-fix pass. This is the last phase review before full-spec closure — Criterion 10 stays MET, A6 stays Confirmed, and nothing propagates as a closure blocker into mf-review-full.

---

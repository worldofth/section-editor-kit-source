## Session 11 - 2026-08-18T10:00:00Z DEVIATION SESSION

### Task: ffr-3-1 - Migrate the pin schema to the graph model byte-symmetric across all six parity sources; fix the five-vs-six-keys drift
**Status**: passed
**Complexity**: 4hr -> actual: 4hr

### What was done

The pin schema was migrated from a flat, self-contained node to a **graph node**, landed byte-symmetric in one lockstep change across all six parity sources plus the seventh anchor-describer file (`frontend-flow-restructure/spec.md`). Two new keys were added, altitude was reconciled across folder/scalar/pin-id encodings, and two pre-existing drift fixes were applied.

**Files changed** (8 modified):
- `.context/praxis/specs/frontend-flow-restructure/spec.md` — § Data Models (lines 102–107) firmed up with concrete field shapes, altitude reconciliation decision, and three-way anchor split
- `.frameworks/frontend/templates/pin-meta.yaml` — header rewritten for six-source/Phase-3 parity, `altitude: layout` → `altitude: page`, added `child-references` (list-of-triples) and `render-link` (scalar) keys (lines 8–23)
- `.frameworks/frontend/templates/pin-rationale.md` — schema-anchor note rewritten to name the two new keys and two-tree split (lines 5–8, 17–22)
- `.frameworks/frontend/routes/design/SKILL.md` — Element 4 key count drift fix (lines 113, 156), altitude enum `layout` → `page` (lines 14, 75, 160), parity sentence updated to six sources/Phase 3 (lines 33–37)
- `.frameworks/frontend/routes/library/SKILL.md` — Element 3 parity sentence updated to six sources/Phase 3 (lines 38–43), six-keys → eight-keys (line 154), `altitude` enum and examples updated, `child-references` and `render-link` bullets added (lines 156–165)
- `.context/praxis/specs/frontend-framework/spec.md` — § Data Models parity sentence updated to six sources/Phase 3/three-way anchor (line 239)
- `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — § Data Models parity sentence updated to six sources/Phase 3/three-way anchor (line 111)

**Byte-symmetric parity confirmed**: All six sources carry the eight-key set in canonical order (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`) with identical anchor split. The generator's paired-grep self-check (re-run independently by evaluator) confirms:
- Original five keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) present in all six sources
- `budget-profile` present in all sources except `frontend-framework/spec.md` (legitimate asymmetry; FW=0, QF=7, rest present)
- New keys `child-references` and `render-link` present in all four framework sources (templates + SKILLs), zero in both governing specs (mirroring established `budget-profile` asymmetry; FW=0, QF=0)
- Underscored variants (`child_references`, `render_link`) swept clean: zero hits across all six sources
- YAML `pin-meta.yaml` parses valid with exactly eight top-level keys in canonical order

### Deviations from Plan

**Expected approach:**
The plan deferred the concrete field-shape choices and altitude-vocabulary reconciliation to this task, naming them as pre-approved planner divergences to be decided at implementation time.

**Reality required:**
The generator chose the field shapes directly: `child-references` as a list of `{ altitude, id, variant }` triples with unhyphenated scalar sub-fields; `render-link` as a scalar path to the `.astro` artefact. The altitude reconciliation chose folder vocabulary as the winner: singular scalars (`page`/`section`/`element`) retiring `layout`.

**Why the deviation:**
- The concrete field-shape choices and altitude-vocabulary decision were **pre-approved planner divergences** settled at task-creation time — the plan (ffr-2-review) deliberately deferred these exact shapes to this task, recognizing that they could not be known before composition was validated live
- The shape choices follow naturally from the requirements: a reference triple must name the three canonical entity fields without a fourth slot-name field (spec says `{ altitude, id, variant }`, not `{ altitude, id, variant, slot-name }`); the link key must be a scalar (1:1 path binding, not N:N map)
- The altitude reconciliation (folder vocabulary wins, `layout` → `page`) is forced by the requirement "make the scalar, the folder names, and the pin-id scheme agree"

**What assumption was wrong:**
None. The plan correctly anticipated that these field shapes could not be locked in Phase 2 before the composition model was proven live.

**What this teaches us:**
- Pre-approved planner divergences work as a mechanism: they permit deferred concrete design decisions without requiring rework of the plan or scope expansion
- Byte-symmetric parity can be achieved in one lockstep change when all seven sources are edited under one disciplined process (canonical anchor spec first, then mirrored into all six parity sources in paired edits)
- The prose-sweep sub-discipline (renaming `four sources` → `six sources`, `Phase 7` → `Phase 3`, `layout` → `page` across behaviour-adjacent tokens, not just schema contract sections) is load-bearing for cross-source coherence

**Impact on remaining tasks:**
- Phase 3 review (ffr-3-review) now has a byte-symmetric baseline to audit independently
- Phase 6 (ffr-6-1, design route rework) will render pins into altitude-keyed `design/` folders under the new schema
- Phase 7 (ffr-7-1, init route rework) scaffolds the altitude structure and mirrors the eight-key schema inline
- Phase 9 (ffr-9-2, cross-spec reconciliation) must reconcile both governing specs' acceptance criteria to the new six-source/eight-key baseline

### Disposition Shifts

**Reinforced patterns:**
- **Cross-source-schema-parity (weight 5)** — the spine of this task. Applied by: (1) canonical field shapes authored in anchor spec first; (2) per-key paired-`rg -Fc` self-check at authoring time; (3) every key hyphenated, never underscored; (4) prose-level renamed-identifier sweep covering both schema and behaviour-adjacent prose; (5) each parity sentence placed on a single physical line for `rg -F` clarity. Evaluator re-ran the paired-grep independently and confirmed exact match, count-for-count.
- **Enumerate-then-reconcile-for-completeness-contracts (weight 3)** — distinct hyphenated-key enumeration over all three YAML-key sources (before and after migration) reconciled every distinct form to exactly one disposition (schema key / sub-key / enum value / not-a-schema-key). No distinct form is unaccounted-for; completeness contract satisfied.

**Challenged patterns:**
None. The task confirmed that pre-approved planner divergences work without scope expansion when the deferred decision is settled clearly at task-creation time.

**New patterns emerged:**
- Altitude reconciliation across multiple encodings (folders / `meta.yaml` scalar / `pin-id` scheme / reference triple sub-field) is resolvable by choosing the load-bearing dimension (folders are fixed by the graph model and anchor spec) as winner, with all other encodings forced to agree.

### Validations

- **Structural verification**: git status confirms exactly the six declared parity sources, the seventh anchor file, and task-folder bookkeeping. No `.ts`/`.tsx`/`.php`/playground files, no `composition-model.md` (stays conceptual), no `init/SKILL.md` in the diff. All seven declared files carry non-trivial diffs.
- **Byte-symmetric parity**: Evaluator re-ran the paired-grep independently across all six keys. Verbatim output matches generator's Acceptance Reasoning table exactly, count-for-count. Anchor-split statement present in all six sources (verified via case-insensitive `rg -ni 'anchor|drift is a finding'`), each on a single physical line.
- **Completeness enumeration**: Inventory-independent distinct-hyphenated-key enumeration `rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:'` across the three YAML-key sources (pin-meta.yaml, design/SKILL.md, library/SKILL.md) returned 17 distinct forms. Reconciled each against the generator's per-form disposition table — exact match, form-for-form and disposition-for-disposition.
- **Portability grep**: `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins|/home/[^/ ]+/"` across both portable templates (pin-meta.yaml, pin-rationale.md) returned zero hits. No project-identity leak.
- **YAML parse**: `pin-meta.yaml` parses valid with exactly eight top-level keys in claimed order.
- **Drift fixes**: Design-SKILL count phrases now read "eight keys" in both Phase-4 line and Element 4; five-vs-six drift resolved. `four source|four-source|four-way|Phase 7` sweep across the four framework files returned zero hits; stale parity-count prose fixed.

**Evaluator verdict**: pass (overall_status: passed, iteration: 1)

### Assumption Validation Log Audit

**Spec under review**: `frontend-flow-restructure/spec.md` (six-row AVL, A1–A6).

Row **A4** ("a graph pin schema fits the existing `meta.yaml`+folder shape without breaking the byte-symmetric parity audit") is the primary exercise in this task. This task LANDS the migration; the full parity-audit closure is `ffr-3-review`'s responsibility.

**Disposition**: A4 remains at **Pending** with **partial evidence** recorded per the third disposition. The schema landed byte-symmetric across six sources per the evaluator's independent parity grep; self-audit passed. The full `Confirmed` closure (independent parity-audit verification) is `ffr-3-review`'s to make.

**Edit to spec.md**:
- `Validated When`: "Phase 3 (ffr-3-1) — partial"
- `Validation Method`: "Schema migrated and self-audited at ffr-3-1; byte-symmetric across six parity sources confirmed by paired-grep re-run; full parity-audit closure is ffr-3-review"
- `Outcome`: "Schema landed byte-symmetric across all six sources with the three-way anchor split and altitude reconciliation. Self-audit passed per inventory-independent distinct-key enumeration and per-key paired-grep. Closure to `Confirmed` awaits ffr-3-review's independent parity audit."
- `Current Status`: Leave at `Pending` (do not overclaim to `Confirmed` on the generator's own self-check)

Other rows (A1–A3, A5–A6) remain unchanged; they are not exercised by this task.

### Coordination Notes

**Standing carry-forward from ffr-2-review:**
- COORDINATION-NOTE (open): [ffr-1-1, re-carried] `.frameworks/frontend/routes/init/SKILL.md` (Phase 7 / ffr-7-1) — the four playground infra files (`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`) plus the placeholder variant carry DRIFT-GUARD comments stating they are mirrored inline in init/SKILL.md (Step 3, Files 1–5) with no automated sync; ffr-1-1 changed the real playground infra (retired plain-Vite dev server, added the Astro project + design:* script rewrite) but did NOT touch the init/SKILL.md mirrors, so the mirrors still describe the retired setup. That lockstep drift-guard reconciliation is Phase 7 (ffr-7-1); ffr-3-1 does not touch init/SKILL.md, so the note stays open and is re-carried unchanged. (deferred: init route mirrors are outside this task's edit boundary; Phase 7 / ffr-7-1 owns the drift-guard reconciliation) → RESOLVED: closed by ffr-7-1 (init/SKILL.md mirrors reworked to the Astro/altitude substrate) — see progress/session-020.md and session-021.md. [Retroactive traceability back-pointer added by ffr-review-full.]

**New coordination notes from ffr-3-1:**
- COORDINATION-NOTE (closed: phase-6-review): [ffr-3-1] `index.html` vs `.astro` rendered-half naming — the four-file descriptions in both SKILLs and templates still name the rendered half `index.html`, while `render-link` correctly points at `.astro`. Phase 6 design-route rework will rename `index.html` → `index.astro` across the sources under the design-folders rework; scope boundary reserves route behaviour for Phase 6. Not a defect, deferred explicitly to Phase 6. — resolved in-phase by ffr-6-1: the four-source rendered-half reconciliation landed (design/SKILL.md, library/SKILL.md, pin-meta.yaml, pin-rationale.md); zero rendered-half `index.html` residue and eight schema keys untouched, confirmed at phase-6-review.
- COORDINATION-NOTE (open): [ffr-3-1] Governing-spec count/audit prose outside § Data Models — BOTH governing specs still carry stale "four source"/"Phase 7" parity-count language outside their § Data Models blocks: `frontend-framework/spec.md` in Testing Strategy, Acceptance Criteria, Review Triggers, and the recursive-descent contract note, AND `frontend-quality-floor-and-budgets/spec.md` in its Architecture/Requirements/Testing-Strategy/How-We'll-Learn/Review-Triggers prose (the "four-source" parity-count phrasing on lines 20/42/63/72/117/121/126). Both lie outside § Data Models, my only task-boundary edit surface. Left unedited and routed to the broader spec-reconciliation the acceptance criterion "both governing specs are reconciled to the new shape" implies. Deferred to Phase 9 documentation task (ffr-9-2). → RESOLVED: closed by ffr-9-2 — the consolidating `COORDINATION-NOTE (closed: ffr-9-2)` line (which folds this [ffr-3-1] note in with [ffr-8-2]) is at progress/session-024.md:41. [Retroactive traceability back-pointer added by ffr-review-full.]

### Lessons Applied

- **`cross-source-schema-parity` (weight 5)** — The spine of the task. Applied by: (1) authoring canonical field shapes in the anchor spec first, then mirroring byte-identically into all six sources in one lockstep change; (2) running per-key paired-`rg -Fc` self-check at authoring time and evaluator independently re-ran; (3) every key hyphenated, never underscored, with hyphenation note extended to the two new keys and triple sub-fields; (4) prose-level renamed-identifier sweep (`four sources` → `six sources`, `Phase 7` → `Phase 3`, `layout` → `page`) covering both schema-contract and behaviour-adjacent prose; (5) placing each parity sentence on a single physical line for `rg -F` clarity. Evidence: Evaluator re-check matched generator's Acceptance Reasoning table exactly, count-for-count; anchor split present in all six sources; zero hits on underscored variants.

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — Did not certify completeness from the row set; inventory-independent distinct-hyphenated-key enumeration over the three YAML-key sources reconciled every distinct form to exactly one disposition (schema key / sub-key / enum value / not-a-schema-key). The two new keys appear as new rows; everything else maps deterministically. No distinct form is unaccounted-for; completeness contract satisfied per independent re-enumeration.

### Next action

- Phase 3 review (ffr-3-review) gates on the independent byte-symmetric parity audit, confirming the evaluator's re-check with a separate auditor's fresh perspective
- Phase 4 (ffr-4-1) can proceed in parallel: the content-hierarchy route does not depend on the schema, only on ffr-2-review
- Phase 6 (ffr-6-1) and Phase 7 (ffr-7-1) both depend on ffr-3-review's closure, not ffr-3-1 directly; they consume the migrated schema

---

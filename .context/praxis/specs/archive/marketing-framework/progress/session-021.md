## Session 21 - 2026-07-22T00:00:00Z

### Task: mf-6-1 - `new-cycle` route SKILL (cycle rollover + pre-seed)
**Status**: passed
**Complexity**: 2hr

### What was done
Authored `.frameworks/marketing/routes/new-cycle/SKILL.md`, the marketing framework's cycle-rollover route. The route implements the init-subject shape (conversational bootstrap with no phase gates) and includes five pre-flight gates (discovery foundation absent, marketing tree absent, subject not bootstrapped, corrupted cycle state, cycle-id collision), a horizon exchange to derive cycle-id per File 7's expanded grammar, rollover and pre-seed mechanics using the pointer-plus-surface mechanism, skeleton creation (cycle.yaml, kpis.yaml, six directories), and commit discipline. The generator submitted a complete 273-line SKILL with 17-row Acceptance Reasoning table covering all contract elements.

The evaluator iteration-1 identified a handoff-completeness finding: the Acceptance Reasoning table omitted an explicit enumerated row for the deliberate absence of a "no active cycle" gate, even though the underlying implementation was correct (verified at line 134 of the deliverable). The generator iteration-2 added the missing row (bringing the table to 18 rows) with no change to the deliverable itself. The evaluator iteration-2 confirmed the completeness gap was resolved and the deliverable passed all structural, pattern-parity, portability, and qualitative checks.

**Files changed:**
- `/data/projects/wp-component-editor/.frameworks/marketing/routes/new-cycle/SKILL.md` — new file (273 lines)

### Decisions Made
- Pointer-plus-surface pre-seed mechanism (human-ratified at task creation) was honoured: no seed file written; `seeded-from` key plus prior cycle's immutable review files are the sole durable trail
- Seed-cycle selection rule follows the stated order: active cycle if one exists, else most recent prior cycle by cycle-id lexicographic ordering
- Skeleton inventory includes exactly 2 files (cycle.yaml, kpis.yaml) + 6 directories matching the Data Models cycle subtree; no plan.md, no stub review files
- Five gates ordered explicitly: Gates 1–4 evaluate before horizon exchange, Gate 5 (collision) evaluates after cycle-id derivation
- Cycle-id derived via File 7's expanded form (`{YYYY}` / `{YYYY}-h1` / `{YYYY}-h2`) as the byte-target; routes.md's collapsed form is semantically, not byte-, equivalent
- Commit discipline: atomic skeleton + optional prior-cycle status flip, never `git add .` / `-A`; Co-Authored-By trailer; hash surfaced

### Validations
- Generator iter-1: All sections present and structurally correct per spec shape (heading spine mirrors init-subject, frontmatter complete, gate structure valid)
- Generator iter-1 and iter-2: Acceptance Reasoning table walked and verified substantive (17→18 rows; every row cites specific line and concrete on-disk fact)
- Evaluator iter-1 and iter-2: Phase S (structural) — file present, git status clean, frontmatter complete, heading spine correct, gate count and closing sentences verified, no "no active cycle" gate statement confirmed at line 134
- Evaluator Phase P (pattern-parity): Decisions grammar byte-identical across review SKILL producer and init File 12 (em-dash preserved); cadence defaults byte-identical to File 7; cycle.yaml schema byte-identical to File 7 template (runtime placeholders expected); kpis.yaml structure correct (header comment + empty register)
- Evaluator Phase Po (portability): Zero hits on wp-component-editor, section-editor-kit, tom-hopkins, sek.* — no portability leak
- Evaluator Phase A (acceptance): 18-row table is complete (all required enumeration elements from task prompt present); every row independently verified against deliverable with concrete file:line citations
- Evaluator Phase Q (qualitative): Mechanical coherence confirmed; surface-never-synthesise discipline explicit and enforced; scope discipline complete (boundaries section enumerates all excluded responsibilities); producer-consumer accuracy verified (Decisions read scoped to reviews/quarterly only); invariant reasoning sound (at-most-one-active-cycle holds at commit boundary); no-pre-seed and early-close tone shame-free

### Assumption Validation Log Audit

Walked the AVL in spec.md per task-specific expectations:

**A6 (cycle subtree granularity is the right cut)**: This task gives A6 its first structural realisation — the route that writes the cycle-scoped subtree (plan artefacts, calendar, logs, reviews cycle-scoped; check subject-scoped; corpus framework-scoped). Authoring the writer is NOT evidence the cut is right; that evidence arrives at Phase 8's scenario (e) and SEK's first real rollover. **Disposition**: No row closes this task. Recorded as explicit "no row closes" with the realisation named and the deferred closure instrument (Phase 8 scenario (e), SEK rollover) noted.

**A5 (pull-based temporal awareness suffices)**: The pointer-plus-surface pre-seed extends the pull-based posture to rollover (no duplicated seed artefact; consumers read at source). Accumulating evidence. **Disposition**: Pending, status unchanged. Evidence defers to Phase 8's scenario (e).

**All other rows (A1–A4, A7–A8)**: Reviewed and confirmed out of this task's scope. A1 is already Confirmed per Phase 4 review. **Disposition**: No status changes this phase.

### Lessons Applied
**cross-source-schema-parity** (weight 5) — Applied as the task's sole prescribed lesson. The review SKILL's `## Element 4 — The Decisions Schema (Quarterly) and Its Consumer` is the producer of the `## Decisions` line grammar (`- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`). This task's `new-cycle` route is its first real consumer, closing the seam mf-5-review's seam walk left "reasoned, not exercised." The grammar is quoted verbatim in the SKILL (line 152, confirmed by `rg -F --` match against review SKILL Element 4), and the "No seed file is written" paragraph carries explicit pin sentences naming cycle.yaml template (File 7) and Decisions grammar (review SKILL producer, File 12) as sources with "any drift is a finding" re-greppable safeguards. Underscored-variant anti-findings (seeded_from, double_down, grace_days, horizon_months) returned zero hits; situation-input anti-finding also returned zero. Lesson's full producer-consumer sub-shape codification (bcf-6-3) and broader cross-source schema parity mandate both satisfied.

### Coordination Notes
None. This task creates a new route file under a path no other Phase 6 task touches. Reads (never edits) `.frameworks/marketing/routes/{init, review, init-subject, log}/SKILL.md` and `routes.md` as canonical sources — no drift found in any against anchors this task's Cross-Source Schema Parity table names.

### Next action
- Phase 6 proceeds to mf-6-2 (synthesise-plan route SKILL) once phase boundary is confirmed ready
- mf-6-2 depends on mf-6-1 (now passed); no blocking gates remain

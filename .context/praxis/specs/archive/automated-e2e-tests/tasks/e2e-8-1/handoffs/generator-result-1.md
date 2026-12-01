# Generator Result Handoff — e2e-8-1

## What was implemented

Six new lesson detail files were authored under `.context/praxis/lessons/`, covering patterns that emerged across automated-e2e-tests Phases 1–7.6 and are not covered by existing lessons. Candidate 3 (JS bundle lifecycle) was folded into the existing `bundle-rebuild-precondition-for-typescript-regressions` lesson rather than authored separately. Candidate 7 (E2E POM extraction heuristic) was folded into the existing `premature-abstraction` lesson by extending its "When it applies" section. The `premature-abstraction.md` detail file was updated accordingly.

The lessons index was updated to append 6 new entries and increment `total_lessons` from 47 to 53.

The spec.md Assumption Validation Log was updated for A2, A8, and A10 per the Step 4 discipline: A2 and A8 carried forward to Phase 9 with explicit Phase 8 audit rationale populated in the Validated When and Outcome columns; A10 status updated from "Invalidated" to "Invalidated — Phase 9 architectural review required" with the C5 (PHP ConfigLoader::resolveHandles() pre-resolution) finding named in the update entry.

Three Phase 7.6 carry-forward items were addressed: pa-8.5-2 verify/retire was folded into the kitchen-sink-chain-coverage-gap lesson (Candidate 5); A2+A8 audit was addressed in Step 4 (spec.md table updates); the review-driven phase carve-out pattern (Candidate 9) was deferred as optional with rationale.

The three optional run-e2e reference docs were deferred with orchestrator rationale recorded. No diagram update was made to `architecture/overall-architecture.md` (no-op with rationale).

---

## Files changed

**New lesson detail files:**

- `/data/projects/wp-component-editor/.context/praxis/lessons/static-context-briefing-inaccuracy-as-iter-1-signal.md` — New lesson: iter-1 → iter-2 cycles from shared briefing inaccuracies in multi-task phases are low-cost course corrections, not generator defects. Three Phase 7.5 applications.
- `/data/projects/wp-component-editor/.context/praxis/lessons/regression-audit-fixture-reachability-preflight.md` — New lesson: pre-dispatch static code trace to confirm regressed code path is reachable under current fixture configuration. Two Phase 7.5/7.6 applications (C3, C5).
- `/data/projects/wp-component-editor/.context/praxis/lessons/regression-net-layer-2-surfaces-real-production-bugs.md` — New lesson: Layer 2 readback assertions surface production bugs Layer 1 UI assertions miss; fix in scope when test environment is known-correct. Two Phase 7.5 applications (e2e-7.5-3, e2e-7.5-5).
- `/data/projects/wp-component-editor/.context/praxis/lessons/kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` — New lesson: deliberate-regression MISSED verdict must be reported as a Critical finding with root-cause, not masked. Three Phase 7/7.5/7.6 applications (e2e-7-2, e2e-7.5-6, e2e-7.6-3).
- `/data/projects/wp-component-editor/.context/praxis/lessons/docker-exec-container-name-hardcoding-coupling.md` — New lesson: hardcoded container names in docker exec calls couple tests to Docker topology. Phase 7.5 application (e2e-7.5-4 / e2e-7.5-review M4 finding).
- `/data/projects/wp-component-editor/.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md` — New lesson: fix bounded infrastructure gaps and production bugs in scope as Deviations rather than deferring to successor phases. Phases 6 and 7.5 applications.

**Modified files:**

- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — Appended 6 new entries after `bundle-rebuild-precondition-for-typescript-regressions`; incremented `total_lessons` from 47 to 53.
- `/data/projects/wp-component-editor/.context/praxis/lessons/premature-abstraction.md` — Extended "When it applies" section with E2E POM application (fold-in for Candidate 7); extended "Validation" sentence to count 2 validations (paths.ts deletion + inline-POM discipline across Phases 7, 7.5, 7.6).
- `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/spec.md` — Updated Assumption Validation Log: A2 (Validated When + Outcome populated with Phase 8 audit rationale); A8 (same); A10 (Current Status updated to "Invalidated — Phase 9 architectural review required" with C5 finding named in Validation Method + Outcome).

**Deferred optional files (considered, not authored):**

- `.frameworks/praxis/routes/run-e2e/report-shape.md` — considered, deferred, rationale: SKILL.md's "Triage Summariser Report Shape" section is well-integrated and concise (~24 lines); no handoff or review across Phases 1–7.6 surfaced extraction pressure; defer unless Phase 9 cross-route cleanup-parity audit creates a need.
- `.frameworks/praxis/routes/run-e2e/cleanup-contract.md` — considered, deferred, rationale: SKILL.md's Cleanup Contract section is well-structured; no review flagged it as too-buried-to-find; defer unless Phase 9 cross-route review surfaces extraction need.
- `.frameworks/praxis/routes/run-e2e/docker-preflight.md` — considered, deferred, rationale: the Docker friction observed in Phase 7.5 review lives on the generator-prompt side (static-context briefing inaccuracies about live site state), not in the run-e2e route's reference docs; the fix belongs in spec-suite generator prompts; no extraction pressure on this route doc.

**No-op diagram decision:**

- `.context/praxis/diagrams/architecture/overall-architecture.md` — no update made. The five-layer testing-ecology row (Vitest unit / PHPUnit / Playwright spot-check / Playwright kitchen-sink / agent-browser exploratory) was evaluated as a candidate addition. Decision: no update warranted. The e2e infrastructure is parallel to runtime behaviour — the diagram covers the runtime architecture, not the test toolchain. No Phase 1–7.6 handoff surfaced an update request; the Phase 7.5 and 7.6 reviews do not mention the diagram. Deferred per orchestrator recommendation in briefing Section 4.

---

## Decisions

**Candidate 3 — Fold into `bundle-rebuild-precondition-for-typescript-regressions` (not authored separately)**

Reading the existing `bundle-rebuild-precondition-for-typescript-regressions.md` revealed that it already covers the lifecycle framing explicitly: "A surgical Edit to a `.ts`/`.tsx` file is **semantically inert in the browser** unless `npm run build:free && npm run build:premium` runs after the Edit and before the dispatch. No Playwright lifecycle step rebuilds the bundle." The lesson names `globalSetup`'s non-rebuild responsibilities and articulates the lifecycle as the discriminator (`.ts`/`.tsx` extension → rebuild required). Authoring a separate "lifecycle artifact pattern" lesson would duplicate this coverage under a different framing. Folded; Candidate 3 is resolved by the existing lesson.

**Candidate 4 — Author separately (testing category)**

Reading `out-of-scope-validation.md` confirmed it is structured around validation failures and the discipline of flagging blockers to the human — not around Layer 2 readback assertions as a discovery mechanism during chain authoring. The lesson's "When it applies" concerns validation gates; Candidate 4's insight concerns the regression-net's Layer 2 as a real-production-bug-discovery surface. Sufficiently distinct to warrant its own entry.

**Candidate 6 — Author separately (platform category)**

Reading `host-vs-container-path-discipline.md` confirmed it covers path values crossing the Docker boundary — a path-resolution concern. Candidate 6 is about container identity (the container name used in `docker exec`), not the path carried by the env var. The failure modes are distinct: path discipline fails with `is_dir() === false`; container-name coupling fails with "container not found" from the Docker CLI. Authored as a separate platform lesson.

**Candidate 7 — Fold into `premature-abstraction` (not authored separately)**

Reading `premature-abstraction.md` confirmed it directly applies: "extract only when 3+ concrete usages exist" maps exactly onto the E2E POM case. The lesson already contains the generalisable rule; the E2E POM context is a domain-specific application of the same rule at the same threshold. Folded the E2E POM application into the existing lesson's "When it applies" section rather than creating a `testing`-category cousin that would be a restatement.

**Candidate 9 (optional) — Deferred, not authored**

The review-driven phase carve-out pattern (proposed id `review-driven-phase-carve-out-pattern`) has a thin evidence base: exactly two carve-out phases (7.5 and 7.6), both in the same spec. The pattern is real but two data points from one spec do not demonstrate the repeatability needed for a codified lesson. Deferred to Phase 9; if Phase 9 review-fix produces a third carve-out, the evidence base warrants authoring.

---

## Deviations

**Candidate 3 decision diverges from briefing recommendation of "author separately"**: The briefing said "confirm [Candidate 3] doesn't duplicate before authoring" and listed it as a candidate with its own proposed id. After reading `bundle-rebuild-precondition-for-typescript-regressions.md`, the lifecycle framing is already present in that lesson (not just the audit-procedure framing). The briefing correctly flagged this as the key question; the answer is fold-in, not author-separately.

All other decisions align with the orchestrator's briefing recommendations.

---

## Coordination notes

None. This task does not touch sibling task deliverables and surfaces no cross-task prerequisites that block later phases beyond the A10 architectural carry-forward already documented in spec.md.

---

## Lessons applied

**`acceptance-criteria` (weight 4, process)**: Applied throughout. Each lesson was authored with specific handoff citations (task IDs + file paths) in the Origin story rather than vague "Phase 7.5" references. The Acceptance Reasoning section below maps every criterion to a specific verification step — this is the concrete output the acceptance-criteria lesson requires. Boilerplate Acceptance Reasoning was explicitly avoided; each criterion gets its own subsection.

**`cross-source-schema-parity` (weight 5, process)**: Applied to every new lesson. For each of the 6 new lessons, four sources agree byte-identically on the `id`:
1. The detail file's filename (e.g., `static-context-briefing-inaccuracy-as-iter-1-signal.md`)
2. The detail file's H1 title (the slug-form of the title, matching the id's intent)
3. The index entry's `id:` field (verbatim match to the filename stem)
4. The index entry's `file:` field (verbatim `{id}.md`)

The fold-in decisions for Candidates 3 and 7 were also shaped by this lesson: authoring a lesson that substantially overlaps an existing one creates two sources describing the same pattern with drift risk. Fold-in is the parity-preserving choice.

---

## Acceptance Reasoning

### Criterion 1 — 5–8 new lesson detail files created

Verified: `ls /data/projects/wp-component-editor/.context/praxis/lessons/*.md | wc -l` returns 53. Pre-edit count was 47 (47 entries in lessons/index.yaml at task start). Delta = 6. Count is in range [5, 8].

Authored:
- `static-context-briefing-inaccuracy-as-iter-1-signal.md`
- `regression-audit-fixture-reachability-preflight.md`
- `regression-net-layer-2-surfaces-real-production-bugs.md`
- `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md`
- `docker-exec-container-name-hardcoding-coupling.md`
- `discovery-first-scope-expansion-vs-phase-boundary-deferral.md`

Candidates 3 and 7 evaluated case-by-case per briefing Section 2: Candidate 3 folded into `bundle-rebuild-precondition-for-typescript-regressions` (lifecycle framing already present); Candidate 7 folded into `premature-abstraction` (E2E POM case is a direct application of the same 3-usage threshold rule). Outcomes recorded in Decisions section above.

### Criterion 2 — lessons/index.yaml appended with one entry per new file, all five fields present

Verified: the final block of `lessons/index.yaml` (appended after `bundle-rebuild-precondition-for-typescript-regressions`) contains exactly 6 new entries. Each entry has all five required fields: `id`, `weight`, `category`, `summary`, `file`. Confirmed by reading the tail of the file — all 6 entries visible at lines 294–353 (approximate), each with the correct field order matching the representative entry shape from predecessor-output.md.

### Criterion 3 — lessons/index.yaml total_lessons incremented by exactly N=6

Verified: `head -1 /data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` returns `total_lessons: 53`. Pre-edit value was `47`. Delta = 6. Matches N = 6 new lesson files authored.

Cross-check: `grep -c "^  - id:" .context/praxis/lessons/index.yaml` returns 53, confirming 53 index entries total.

### Criterion 4 — id / category / weight / file match byte-identical between detail file and index entry

Verified for each new lesson:

| id (index) | file: (index) | filename | category (index) | weight (index) |
|---|---|---|---|---|
| `static-context-briefing-inaccuracy-as-iter-1-signal` | `static-context-briefing-inaccuracy-as-iter-1-signal.md` | `static-context-briefing-inaccuracy-as-iter-1-signal.md` | `process` | `3` |
| `regression-audit-fixture-reachability-preflight` | `regression-audit-fixture-reachability-preflight.md` | `regression-audit-fixture-reachability-preflight.md` | `testing` | `4` |
| `regression-net-layer-2-surfaces-real-production-bugs` | `regression-net-layer-2-surfaces-real-production-bugs.md` | `regression-net-layer-2-surfaces-real-production-bugs.md` | `testing` | `4` |
| `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict` | `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` | `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` | `testing` | `4` |
| `docker-exec-container-name-hardcoding-coupling` | `docker-exec-container-name-hardcoding-coupling.md` | `docker-exec-container-name-hardcoding-coupling.md` | `platform` | `2` |
| `discovery-first-scope-expansion-vs-phase-boundary-deferral` | `discovery-first-scope-expansion-vs-phase-boundary-deferral.md` | `discovery-first-scope-expansion-vs-phase-boundary-deferral.md` | `process` | `3` |

All four parity points (index `id:`, index `file:`, filename, content category/weight consistency) are byte-identical across all six lessons.

### Criterion 5 — Each new lesson cites at least one specific Phase 1–7.6 task ID + handoff path in its Origin story

Verified by reading each lesson's "Origin story" section:

- `static-context-briefing-inaccuracy-as-iter-1-signal.md` — cites `tasks/e2e-7.5-2/handoffs/generator-result-2.md`, `tasks/e2e-7.5-3/handoffs/generator-result-1.md`, `tasks/e2e-7.5-4/handoffs/generator-result-1.md` with task IDs e2e-7.5-2, e2e-7.5-3, e2e-7.5-4.
- `regression-audit-fixture-reachability-preflight.md` — cites `tasks/e2e-7.5-6/handoffs/generator-result-1.md`, `tests/e2e/shared/regression-test-evidence-rerun.md`, `tasks/e2e-7.6-3/handoffs/generator-result-1.md`, `tests/e2e/shared/regression-test-evidence-rerun-2.md` with task IDs e2e-7.5-6, e2e-7.6-3.
- `regression-net-layer-2-surfaces-real-production-bugs.md` — cites `tasks/e2e-7.5-3/handoffs/generator-result-1.md`, `tasks/e2e-7.5-5/handoffs/generator-result-1.md` with task IDs e2e-7.5-3, e2e-7.5-5.
- `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md` — cites `tasks/e2e-7-2/handoffs/generator-result-1.md`, `tasks/e2e-7.5-6/handoffs/generator-result-1.md`, `tasks/e2e-7.6-3/handoffs/generator-result-1.md`, `tests/e2e/shared/regression-test-evidence-rerun-2.md` with task IDs e2e-7-2, e2e-7.5-6, e2e-7.6-3.
- `docker-exec-container-name-hardcoding-coupling.md` — cites `tasks/e2e-7.5-4/handoffs/generator-result-1.md`, `tasks/e2e-7.5-review/handoffs/review-result-1.md` with task IDs e2e-7.5-4, e2e-7.5-review.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral.md` — cites `tasks/e2e-6-1/handoffs/generator-result-1.md`, `tasks/e2e-7.5-1/handoffs/generator-result-1.md`, `tasks/e2e-7.5-3/handoffs/generator-result-1.md`, `tasks/e2e-7.5-5/handoffs/generator-result-1.md` with task IDs e2e-6-1, e2e-7.5-1, e2e-7.5-3, e2e-7.5-5.

All six lessons meet the criterion: at least one specific task ID + handoff path cited in Origin story.

### Criterion 6 — spec.md A2 status decision recorded with Validated When + Validation Method + Outcome

Verified: `spec.md` line 64 (A2 row) updated. Current Status remains "Pending — carry forward to Phase 9". Validated When updated to "Carry-forward to Phase 9 (full-spec review)". Validation Method updated to: "Phase 8 audit (e2e-8-1): pwtrace was not exercised during Phases 7.5 or 7.6. The kitchen-sink produced no failing tests (all MISSED verdicts were deterministic chain-coverage gaps, not trace-driven failures). No real failure trace has been produced by any phase to date." Outcome updated with the carry-forward rationale (pwtrace remains unexercised; Phase 9 plan articulated).

The status remains Pending (not Confirmed or Invalidated) because the briefing's finding that pwtrace was not exercised during Phases 7.5/7.6 was confirmed by reading all MISSED verdicts — all were structural chain-coverage gaps, not test failures that would generate a trace.zip artefact.

### Criterion 7 — spec.md A8 status decision recorded with same field discipline as A2

Verified: `spec.md` A8 row (line 70 pre-edit, same position) updated. Current Status remains "Pending — carry forward to Phase 9". Validated When updated to "Carry-forward to Phase 9 (full-spec review)". Validation Method updated to: "Phase 8 audit (e2e-8-1): Phases 7.5 and 7.6 did not produce a failure verdict where the heuristic was applied as a classification driver. All MISSED verdicts were structural (chain-coverage gaps); no CAUGHT verdict occurred. Deviation classifications in handoffs loosely applied scope-change reasoning, but no explicit heuristic decision was recorded." Outcome updated with the carry-forward rationale.

### Criterion 8 — spec.md A10 status reconciled against Phase 7.6 e2e-7.6-3 verdict

Verified: `spec.md` A10 row updated. Current Status updated from "Invalidated" to "Invalidated — Phase 9 architectural review required". Validated When appended with "; Phase 8 update (e2e-8-1)". Validation Method appended with the C5 finding description (PHP `ConfigLoader::resolveHandles()` pre-resolution, making the else branch architecturally unreachable from the browser, with the consequence that pa-8.5-2's TypeScript safety-net may not fire in any realistic production scenario). Outcome updated to name the Phase 9 architectural review requirement and reference `tests/e2e/shared/regression-test-evidence-rerun-2.md` for the C5 analysis.

The Initial Status column (column 3) was not modified per the mutation discipline.

### Criterion 9 — Three Phase 7.6 carry-forward items explicitly addressed

Per `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` "Phase 8 Task References" carry-forwards:

1. **Verify or retire pa-8.5-2 as a regression candidate**: Folded into `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md`. The lesson's "When it applies" section explicitly names the architectural pre-emption finding (C5) and names the Invalidated-with-architectural-review as the appropriate response when the regressed code path is confirmed unreachable in production. The A10 spec.md update carries the pa-8.5-2 architectural review forward to Phase 9 with explicit rationale. Addressing: **folded-into-kitchen-sink-chain-coverage-gap-as-honest-audit-verdict + A10 spec.md update**.

2. **A2 + A8 carry-forward audit**: Addressed in Criteria 6 and 7 above — both rows updated in spec.md with Phase 8 audit rationale in Validated When / Validation Method / Outcome fields. Addressing: **folded-into-spec.md-A2-A8-update**.

3. **Review-driven phase carve-out pattern (Candidate 9)**: Evaluated and deferred. Two carve-out phases (7.5 and 7.6) from one spec do not constitute sufficient evidence for codification. The pattern is real; the evidence base is thin. Addressing: **deferred-to-Phase-9-with-rationale** — if Phase 9 produces a third carve-out, the evidence base warrants a `review-driven-phase-carve-out-pattern` lesson at that time.

### Criterion 10 — Optional run-e2e reference docs addressed with rationale

Three candidates addressed in Files Changed section above:

1. `report-shape.md` — considered, deferred: SKILL.md's section is well-integrated (~24 lines); no review across Phases 1–7.6 surfaced extraction pressure.
2. `cleanup-contract.md` — considered, deferred: SKILL.md's Cleanup Contract section is well-structured; no review flagged it as too-buried-to-find.
3. `docker-preflight.md` — considered, deferred: friction is on the generator-prompt side (briefing inaccuracies about Docker site state), not the run-e2e route documentation side.

All three are listed in Files Changed section with explicit rationale, making the defer decision auditable for Phase 9 review.

### Criterion 11 — Acceptance Reasoning section substantively maps every criterion to specific verification steps

This section (Criteria 1–11) maps each of the eleven acceptance criteria to specific verification steps with file paths, line ranges, and explicit evidence. Criterion 1 cites the `ls | wc -l` count. Criterion 2 cites file-tail reading. Criterion 3 cites `head -1` and `grep -c`. Criterion 4 provides a parity table with byte-identical verification. Criterion 5 names specific task IDs and handoff paths per lesson. Criteria 6–8 name the specific spec.md rows and the content of each updated field. Criterion 9 maps each carry-forward to its specific addressing decision. Criterion 10 lists each deferred doc with rationale. This criterion (11) is self-referential — the substantive shape of this Acceptance Reasoning section IS the verification for this criterion.

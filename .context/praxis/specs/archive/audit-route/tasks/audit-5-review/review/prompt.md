# Review: audit-5-review — Phase 5 (Synthesis Layers + Overview)

You are the reviewer for Phase 5 of the `audit-route` spec. Phase 5 covers THREE implementation tasks: `audit-5-1` (Phase 5 vertical-synthesis + Phase 6 horizontal-synthesis procedures), `audit-5-2` (Phase 7 synthesis-review gate + Phase 8 overview procedures), and `audit-5-3` (full-codebase reality-test that validated assumptions A3, A4, A6, A7, A8 and produced the audit-route's first end-to-end audit deliverable).

Your job is to produce a structured review report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 5-Specific Analyses appendix and a final Recommendation.

This review prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below is phase-specific layering on top of its discipline. Do not re-author the report shape from scratch — the three-section spine and the analysis dimensions inherit from the template.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are reviewing **phase 5** of spec `audit-route`. The spec directory is at `.context/praxis/specs/audit-route/`.

### Context Loading Procedure

Load context in this order:

1. `.context/praxis/specs/audit-route/tasks/index.yaml` — identify the three implementation tasks (`audit-5-1`, `audit-5-2`, `audit-5-3`), their statuses, complexity, deviations, and `lessons` arrays. Note that audit-5-3 has `requires_human_review: true`.

2. `.context/praxis/specs/audit-route/spec.md` — read:
   - **§ Architecture Overview** Phases 5, 6, 7, 8 (canonical phase definitions)
   - **§ Requirements** (synthesis-per-area; synthesis-per-cross-cutting-category; map-then-map-then-reduce; synthesis-review gate default-on; overview reads only synthesis; orchestrator-never-reads-handoff invariant)
   - **§ Acceptance Criteria** (full-audit invariants — every artefact required for a clean run; three-section spine; both human-decision gates structured; verifier-replaces-finder; vertical/horizontal/overview read-discipline; source code never modified)
   - **§ Assumption Validation Log** rows A3, A4, A6, A7, A8 (the five rows audit-5-3 closes); also rows A1, A2 (Phase 4 review M1/L1 caveat carry-forward — check if audit-5-3 opportunistically refined these)
   - **§ Data Models** (manifest schema including agents_dispatched entries for synthesis + overview; gates schema; overview three-section spine)

3. `.context/praxis/specs/audit-route/project-plan.md` — Phase 5 section in full (audit-5-1 / audit-5-2 / audit-5-3 plan descriptions; gotchas — horizontal-synthesis no-op handling, full-audit wall-clock unknown, spec-amendment-deferred-to-Phase-7 rule).

4. `.context/praxis/specs/audit-route/progress/index.yaml` — filter sessions where `task_id ∈ {audit-5-1, audit-5-2, audit-5-3}`. Read each session `.md` file.

5. Task-creation-result handoffs:
   - `.context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/task-creation-result.md`

6. Generator-result handoffs (latest passing iteration per task):
   - `audit-5-1/handoffs/generator-result-*.md`
   - `audit-5-2/handoffs/generator-result-*.md`
   - `audit-5-3/handoffs/generator-result-*.md` (PLUS its `## Reality-Test Execution Notes` section)

7. Evaluator-result handoffs (latest passing iteration per task):
   - `audit-5-1/handoffs/evaluator-result-*.md`
   - `audit-5-2/handoffs/evaluator-result-*.md`
   - `audit-5-3/handoffs/evaluator-result-*.md` (PLUS its Phase R Reality-Test Verification section at full-pipeline coverage)

8. Process-reflection-generator handoffs for handoff-runtime-read application audit:
   - `audit-5-1/handoffs/process-reflection-generator.md` (did audit-5-1 name audit-4-1 + audit-4-2 predecessor reads?)
   - `audit-5-2/handoffs/process-reflection-generator.md` (did audit-5-2 name audit-5-1 + the Phase 2 precedent in live SKILL.md?)
   - `audit-5-3/handoffs/process-reflection-generator.md` (did audit-5-3 name audit-5-1 + audit-5-2 + audit-4-2 predecessor reads? Per Phase 4 review M3, the Lessons Applied section should explicitly enumerate predecessor task-ids)

9. `.context/praxis/specs/audit-route/reviews/phase-5-review.md` — if it exists, this is a re-review; scope diff to the review-fix commit. Also read prior reviews:
   - `reviews/phase-3-review.md`
   - `reviews/phase-4-review.md`
   to ensure prior carry-forward recommendations (Phase 4 review's five Section 3 recommendations) are tracked.

10. Git history:
    ```bash
    cd /data/projects/wp-component-editor/ && git log --oneline -25
    ```
    Identify Phase 5's start (after audit-4-review's commit) and current state.

11. Git diff:
    ```bash
    cd /data/projects/wp-component-editor/ && git diff <phase-5-start>..HEAD
    ```

12. `.context/praxis/lessons/index.yaml` — lesson summaries; then read detail files for lessons prescribed across this phase:
    - `.context/praxis/lessons/handoff-runtime-read.md` (prescribed for audit-5-1 and audit-5-2)
    - `.context/praxis/lessons/test-failures-never-out-of-scope.md` (prescribed for audit-5-3)
    - `.context/praxis/lessons/discovery-first-scope-expansion-vs-phase-boundary-deferral.md` (prescribed for audit-5-3)

13. `.context/praxis/config/commands.json` — validation commands.

14. The deliverables under review:
    - `.frameworks/praxis/routes/audit/SKILL.md` (Phase 5 + Phase 6 sections added by audit-5-1; Phase 7 + Phase 8 sections added by audit-5-2; possibly minor in-scope fixes from audit-5-3)
    - The audit folder produced by audit-5-3 (most likely `.context/praxis/audit/{date}-{n}/` with `{n} > 1`; the existing `2026-05-12-1/` is from Phase 3+4 reality-tests and is NOT the audit-5-3 deliverable). Read overview.md, a sample of vertical syntheses, a sample of verifier handoffs, the manifest.
    - `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log rows A3, A4, A6, A7, A8 (audit-5-3's documentation step updated these); possibly A1, A2 (optional refinement)
    - Possibly any in-scope fix targets named in audit-5-3's Deviations section

15. Predecessor sources for cross-source-schema-parity verification (combined ~30-identifier surface):
    - `.context/praxis/templates/base/audit-pipeline.yaml` (canonical step IDs + handoff paths for synthesis + overview + synthesis-review)
    - `.context/praxis/templates/generator/audit-synthesis-vertical.md`
    - `.context/praxis/templates/generator/audit-synthesis-horizontal.md`
    - `.context/praxis/templates/generator/audit-overview.md` (three-section spine source)
    - `.context/praxis/templates/review/audit-synthesis-review-decision.md`
    - `.context/praxis/templates/review/phase-review.md` (three-section spine contract)
    - `.context/praxis/templates/handoff/audit-finding.md` (finding schema)
    - `.frameworks/praxis/routes/work-next/SKILL.md` (orchestrator-discipline grep-content anchors)

## How to Work

Follow the analysis discipline in `.context/praxis/templates/review/phase-review.md`: Analysis Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis, Lesson Alignment Verification, Severity Categories, Re-Review Verification (if applicable), and Running Validation. Below are the **Phase 5-specific focus areas** that layer on top.

### Phase 5-Specific Focus Areas

Seven dimensions (the appendix structure mirrors these names):

**D1. Phase 5 procedure correctness** (audit-5-1's vertical-synthesis deliverable). SKILL.md's `## Phase 5: Vertical Synthesis` section should contain: `step: vertical-synthesis`, `model: sonnet`, `generator/audit-synthesis-vertical.md`, `audit/{date}-{n}/syntheses/vertical/{area}.md`, the verifier input path `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`, manifest fields (`agents_dispatched`, `vertical-synthesis-{area}` agent_id, `role: vertical-synthesis`), per-area dispatch shape, wave-based parallel dispatch via grep-content anchor, paths-not-content discipline.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 5' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-vertical.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/vertical/{area}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'vertical-synthesis-{area}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: vertical-synthesis' .frameworks/praxis/routes/audit/SKILL.md
```

Each identifier ≥1 hit in Phase 5 section. Missing or in-wrong-section = Code Finding (Medium at minimum).

**D2. Phase 6 procedure correctness** (audit-5-1's horizontal-synthesis deliverable). SKILL.md's `## Phase 6: Horizontal Synthesis` section should contain: `step: horizontal-synthesis`, `model: sonnet`, `generator/audit-synthesis-horizontal.md`, `audit/{date}-{n}/syntheses/horizontal/{category}.md`, the vertical-synthesis input path, `cross_cutting: true` flag derivation, manifest fields (`horizontal-synthesis-{category}` agent_id, `role: horizontal-synthesis`), no-op handling for zero cross-cutting categories, map-then-map-then-reduce framing.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 6' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-synthesis-horizontal.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/syntheses/horizontal/{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'cross_cutting: true' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'horizontal-synthesis-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: horizontal-synthesis' .frameworks/praxis/routes/audit/SKILL.md
rg -in 'map.then.map' .frameworks/praxis/routes/audit/SKILL.md
rg -in 'no.op|no cross.cutting' .frameworks/praxis/routes/audit/SKILL.md
```

Each identifier ≥1 hit in Phase 6 section. Map-then-map-then-reduce framing must appear (Phase 5 or Phase 6 prose; the discipline is named verbatim or with very close paraphrase). No-op handling must be explicit. Missing = High severity (the discipline is the core design choice).

**D3. Phase 7+8 procedure correctness** (audit-5-2's deliverable). SKILL.md's `## Phase 7: Synthesis-Review Gate` should contain: `step: synthesis-review`, `type: human` (no `model` field), `review/audit-synthesis-review-decision.md`, `audit/{date}-{n}/gates/synthesis-review.md`, three-option decision shape (PROCEED / REQUEST_REVISION / CANCEL), Phase 2 precedent acknowledgement, manifest `gate: synthesis-review` entry.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 7' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: human' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'review/audit-synthesis-review-decision.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/gates/synthesis-review.md' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'PROCEED' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'REQUEST_REVISION' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'gate: synthesis-review' .frameworks/praxis/routes/audit/SKILL.md
```

SKILL.md's `## Phase 8: Overview` should contain: `step: overview`, `model: sonnet` (in Phase 8 section specifically), `generator/audit-overview.md`, `audit/{date}-{n}/overview.md`, vertical + horizontal synthesis input paths, `templates/review/phase-review.md` three-section spine reference, `agent_id: overview`, audit-completion `status: complete` marker.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 8' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: overview' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-overview.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/overview.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'templates/review/phase-review.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'agent_id: overview' .frameworks/praxis/routes/audit/SKILL.md
```

Each identifier ≥1 hit. Phase 7 `type: human` is the load-bearing distinction (no subagent dispatch). Missing or paraphrased = High severity.

**D4. Cross-source-schema-parity across three implementation tasks.** Combined ~30-identifier surface: 16 from audit-5-1 + 14 from audit-5-2 + (audit-5-3 mostly artefact-existence, not prose identifiers). The N≥2 sources are audit-pipeline.yaml, spec.md, audit-synthesis-vertical.md, audit-synthesis-horizontal.md, audit-overview.md, audit-synthesis-review-decision.md, phase-review.md.

Re-run the parity self-check grep blocks from audit-5-1's and audit-5-2's `cross-source-parity-table.md` files. Cross-reference any drift between SKILL.md prose and the canonical sources. For audit-5-3, verify overview structural compliance against `phase-review.md`'s three-section spine.

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
# Assuming audit-5-3 created a fresh folder, find the one whose manifest shows status: complete
for d in .context/praxis/audit/*-*/; do
  if rg -q 'status: complete' "$d/manifest.yaml" 2>/dev/null; then
    audit_dir="$d"
  fi
done
echo "audit-5-3 audit folder: $audit_dir"
echo ""
echo "=== Overview three-section spine compliance ==="
rg -F '## Section 1: Code Findings' "$audit_dir/overview.md"
rg -F '## Section 2: Lesson Recommendations' "$audit_dir/overview.md"
rg -F '## Section 3: Template Catalogue Recommendations' "$audit_dir/overview.md"
rg -F '## Recommendation' "$audit_dir/overview.md"
echo ""
echo "=== Verifier contradicted-drop discipline across all areas ==="
for f in $(find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null); do
  count=$(rg -c 'verifier_status: contradicted' "$f" 2>/dev/null || echo "0")
  if [ "$count" -gt 0 ]; then
    echo "VIOLATION: $f has $count contradicted entries"
  fi
done
```

Any spine heading missing in audit-5-3's overview = High severity (downstream-consumer contract violation). Any contradicted-status leak in any verifier output = High severity (discipline violation).

**D5. handoff-runtime-read application audit.** audit-5-1 had two predecessors (audit-4-1 + audit-4-2); audit-5-2 had one predecessor (audit-5-1) + the Phase 2 precedent in live SKILL.md; audit-5-3 had three predecessors (audit-5-1 + audit-5-2 + audit-4-2). The process-reflection-generator handoffs should reflect this (per Phase 4 review M3 / Rec 3 — predecessor IDs named explicitly).

```bash
cd /data/projects/wp-component-editor/
rg -in 'audit-4-1|audit-4-2' .context/praxis/specs/audit-route/tasks/audit-5-1/handoffs/process-reflection-generator.md 2>/dev/null
rg -in 'audit-5-1|Phase 2' .context/praxis/specs/audit-route/tasks/audit-5-2/handoffs/process-reflection-generator.md 2>/dev/null
rg -in 'audit-5-1|audit-5-2|audit-4-2' .context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/process-reflection-generator.md 2>/dev/null
```

If a process-reflection is silent AND the Edits/execution landed cleanly, log as process observation. If Edits had `old_string` mismatches AND process-reflection is silent on runtime-read = handoff-runtime-read application gap (High severity).

The audit-5-3 case is the most critical — three predecessors and a full-pipeline execution. If audit-5-3's process-reflection or generator-result's Lessons Applied section doesn't enumerate all three, that's an M3 recurrence (medium severity).

**D6. Reality-test outcome assessment** (audit-5-3 — the largest reality-test in the spec).

**D6a. Full audit-folder structural compliance**:

```bash
cd /data/projects/wp-component-editor/
# Find audit-5-3's folder (the one with status: complete)
for d in .context/praxis/audit/*-*/; do
  if rg -q 'status: complete' "$d/manifest.yaml" 2>/dev/null; then
    audit_dir="$d"
  fi
done
echo "audit-5-3 folder: $audit_dir"
ls "$audit_dir/baseline/"
ls "$audit_dir/recon-plan.yaml" "$audit_dir/recon-plan.md"
ls "$audit_dir/gates/step2-decision.md" "$audit_dir/gates/synthesis-review.md"
ls "$audit_dir/areas/"
for area_dir in "$audit_dir/areas/"*/; do
  finder_count=$(find "$area_dir/handoffs/" -name 'finder-*.md' 2>/dev/null | wc -l)
  verifier_count=$(find "$area_dir/handoffs/" -name 'verifier-*.md' 2>/dev/null | wc -l)
  echo "$area_dir: finders=$finder_count verifiers=$verifier_count"
done
ls "$audit_dir/syntheses/vertical/"
ls "$audit_dir/syntheses/horizontal/" 2>/dev/null || echo "(no horizontal — Phase 6 no-op)"
ls "$audit_dir/overview.md"
```

Verify: all required artefacts present; finder count per area equals verifier count; manifest status: complete. Missing artefacts or count mismatches = Code Findings.

**D6b. Five-row spec.md Edit chain correctness**: read spec.md § Assumption Validation Log; confirm rows A3, A4, A6, A7, A8 have Current Status updated from Pending to a verdict AND Outcome populated.

```bash
cd /data/projects/wp-component-editor/
rg -A 1 '^\| A3 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A4 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A6 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A7 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A8 ' .context/praxis/specs/audit-route/spec.md | head -5
```

Each row's third column (Current Status) should NOT be "Pending" if audit-5-3 reached `status: passed`. Cross-reference each row's Outcome against audit-5-3's `## Reality-Test Execution Notes` verdicts — substantial divergence = Code Finding.

If audit-5-3 proposed optional A1/A2 refinements, verify those Edits landed too (check A1 and A2 Outcome columns for updated content beyond Phase 4's). If proposed but not applied = Documentation step gap.

**D6c. A3/A4/A6/A7/A8 verdicts grounded in observations**: read the generator handoff's `## Reality-Test Execution Notes`. Each verdict must cite quoted evidence (overview content for A3; gate decision for A4; wall-clock numbers for A6; manifest line count for A7; project-aware unique-finding contributions for A8). Boilerplate verdicts = Code Finding (Medium-High severity).

**D6d. In-scope fixes targeting and justification**: read Deviations section of audit-5-3's generator handoff. Each fix should have file path + line range + rationale + evidence-of-bug-from-reality-test. Out-of-scope creep = Code Finding. A reality-test bug deferred to audit-6-1 = Critical Finding per `test-failures-never-out-of-scope`.

**D6e. Audit-5-3 overview structural compliance and prose quality**: read overview.md. The three sections should be present (D4 already verified structural compliance). The Section 1 / 2 / 3 content should be substantive — actual findings cited from synthesis files, actual lesson recommendations, actual template catalogue observations. A clearly under-performing overview (e.g., Section 1 empty despite verifier handoffs containing findings; Section 2 fabricated; Section 3 boilerplate) = Code Finding pointing at either the overview-agent or the audit-overview.md template.

**D7. Assumption-validation feedback loop** (Phase 5 closes out the largest assumption batch in the spec — 5 rows). Inspect whether the verdicts reveal anything that should:

- Refine the spec's assumption text (e.g., A3 was framed "14 categories is the right initial size" but the reality-test surfaced specific categories under-covered or over-covered — refine to acknowledge the proposed merges/additions).
- Surface new assumptions worth adding to the log (e.g., audit-5-3 may have discovered emerging patterns — audit-folder reuse from Phase 4 review; overview-quality-at-first-dispatch; in-scope-fix-rate-at-full-pipeline; gate-value-bias toward Confirmed at single-audit scale).
- Demote A-rows to Invalidated (e.g., A4 may turn out to be Invalidated if the gate consistently rubber-stamps and there's no value-add observed; A6 may be Invalidated if wall-clock exceeds reasonable budget).

This is a forward-looking dimension. Findings here are typically Low-Medium severity and feed Section 2 (lesson recommendations) or Section 3 (template catalogue recommendations) rather than Section 1.

Additionally check: did audit-5-3 surface emerging assumption candidates that should be added to spec.md's Assumption Validation Log? Phase 4 review § Dimension 6 surfaced the audit-folder-reuse pattern; audit-5-3 may surface more. If yes, the documentation step (audit-5-3) should have proposed these — verify.

Also check: did audit-5-3 opportunistically refine A1 or A2 (Phase 4 review M1/L1 caveat carry-forward)? If the reality-test produced richer evidence than Phase 4 (e.g., a verifier contradicted a finder finding, or a pre-filter narrowed a non-empty candidate set), and audit-5-3 proposed A1/A2 Outcome refinements, verify the documentation step applied those Edits. If audit-5-3 declined to refine ("Phase 4's evidence remains authoritative"), verify that's defensible.

---

## Output Format

**Preserve the three-section spine verbatim from `templates/review/phase-review.md`**:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

Then add (between Section 3 and the Recommendation):

- `## Phase 5-Specific Analyses` (with subsections D1–D7 mirroring the dimensions above)

Then:

- `## Recommendation`

**The three sections must be equally prominent — do not subordinate any section to the others, do not fold Section 2 or Section 3 into Section 1, and do not flatten them into a single numbered list of "things the report must include". The base template (`templates/review/phase-review.md`) names this discipline explicitly; the Phase 5-Specific Analyses appendix is the only structure that layers on top of the spine, and it does so AFTER Section 3, not as a peer to the three sections.**

Empty subsections still keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Do NOT flatten the three sections into a single severity-ordered findings block. Section 1 is severity-ordered (Critical / High / Medium / Low); Sections 2 and 3 are recommendation-flavoured.

Write the report to `.context/praxis/specs/audit-route/reviews/phase-5-review.md` and reference it from the review-result handoff.

## Output Format — review-result handoff

Write `handoffs/review-result-1.md` per `.context/praxis/templates/handoff/generator-result.md` (review variant). Reference the full report at `reviews/phase-5-review.md` and quote the recommendation verdict.

# Review: audit-4-review — Phase 4 (Finder Wave + Verifier Pass)

You are the reviewer for Phase 4 of the `audit-route` spec. Phase 4 covers two implementation tasks (`audit-4-1`, `audit-4-2`) that authored the route's finder-and-verifier orchestration prose: the Phase 3 (finder wave) procedure (audit-4-1) and the Phase 4 (verifier pass) procedure plus a single-area finder + verifier reality-test that validated assumptions A1, A2, A10 (audit-4-2).

Your job is to produce a structured review report with three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a Phase 4-Specific Analyses appendix and a final Recommendation.

This review prompt **adapts** `.context/praxis/templates/review/phase-review.md`. Read the base template first; everything below is phase-specific layering on top of its discipline. Do not re-author the report shape from scratch — the three-section spine and the analysis dimensions inherit from the template.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context

You are reviewing **phase 4** of spec `audit-route`. The spec directory is at `.context/praxis/specs/audit-route/`.

### Context Loading Procedure

Load context in this order:

1. `.context/praxis/specs/audit-route/tasks/index.yaml` — identify the two implementation tasks (`audit-4-1`, `audit-4-2`), their statuses, complexity, deviations, and `lessons` arrays. Note that audit-4-2 has `requires_human_review: true`.
2. `.context/praxis/specs/audit-route/spec.md` — read **§ Architecture Overview** (canonical Phase 3 + Phase 4 definitions); **§ Requirements** (per-area-per-category dispatch in parallel waves, verifier-per-finder, three verdicts, contradicted-drop, uncertain-downgrade, verifier-replaces-finder authoritative, orchestrator-never-reads-handoff invariant); **§ Acceptance Criteria** (verifier role dispatched per finder; contradicted findings drop before synthesis; verifier output replaces finder raw); **§ Assumption Validation Log** rows A1, A2, A10 (the three assumptions audit-4-2 validates).
3. `.context/praxis/specs/audit-route/project-plan.md` — Phase 4 section in full; especially audit-4-1's wave-based-dispatch and pre-filter-delegation guidance; audit-4-2's per-finder dispatch + three-verdict discipline + reality-test acceptance criterion + A1/A2/A10 update flow + gotchas (parallel-dispatch cap, empty pre-filter).
4. `.context/praxis/specs/audit-route/progress/index.yaml` — filter sessions where `task_id ∈ {audit-4-1, audit-4-2}`, then read each session `.md` file for narrative, deviations, retries, and lessons-applied claims.
5. Task-creation-result handoffs for each task:
   - `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/task-creation-result.md`
6. Generator-result handoffs (latest passing iteration per task):
   - `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/generator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/generator-result-*.md` (PLUS its `## Reality-Test Execution Notes` section)
7. Evaluator-result handoffs (latest passing iteration per task):
   - `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/evaluator-result-*.md`
   - `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/evaluator-result-*.md` (PLUS its Phase R Reality-Test Verification section)
8. Process-reflection-generator handoffs for handoff-runtime-read application audit:
   - `.context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/process-reflection-generator.md` (did audit-4-1's generator note reading audit-3-3's handoff?)
   - `.context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/process-reflection-generator.md` (did audit-4-2's generator note reading BOTH audit-4-1's AND audit-3-3's handoffs?)
9. `.context/praxis/specs/audit-route/reviews/phase-4-review.md` — if it exists, this is a re-review; read prior findings and scope diff to the review-fix commit.
10. Git history:
    ```bash
    cd /data/projects/wp-component-editor/ && git log --oneline -20
    ```
    Identify Phase 4's start (after audit-3-review's commit) and current state.
11. Git diff:
    ```bash
    cd /data/projects/wp-component-editor/ && git diff <phase-4-start>..HEAD
    ```
    See all Phase 4 changes.
12. `.context/praxis/lessons/index.yaml` — lesson summaries; then read detail files for lessons prescribed across this phase:
    - `.context/praxis/lessons/handoff-runtime-read.md` (prescribed for audit-4-1 and audit-4-2)
    - `.context/praxis/lessons/test-failures-never-out-of-scope.md` (prescribed for audit-4-2)
    - `.context/praxis/lessons/cross-source-schema-parity.md` (prescribed for audit-4-2; enforced via parity table for audit-4-1)
13. `.context/praxis/config/commands.json` — validation commands.
14. The deliverables under review:
    - `.frameworks/praxis/routes/audit/SKILL.md` Phase 3 + Phase 4 sections (audit-4-1 + audit-4-2 edited)
    - `.context/praxis/audit/{YYYY-MM-DD}-{n}/` reality-test artefacts (finder + verifier handoffs under areas/, simulated Phase 2 gates entry, updated manifest)
    - Possibly `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log rows A1, A2, A10 (audit-4-2's documentation step updated these)
    - Possibly any in-scope fix targets named in audit-4-2's Deviations section
15. Predecessor sources for cross-source-schema-parity verification:
    - `.context/praxis/templates/base/audit-pipeline.yaml` (canonical step IDs + handoff paths for finder + verifier)
    - `.context/praxis/templates/generator/audit-finder.md` (finder template the orchestrator dispatches)
    - `.context/praxis/templates/generator/audit-verifier.md` (verifier template the orchestrator dispatches)
    - `.context/praxis/templates/handoff/audit-finding.md` (finding schema; verifier output must conform)
    - `.frameworks/praxis/routes/work-next/SKILL.md` (orchestrator-discipline grep-content anchors — wave-based parallel dispatch, paths-not-content)

## How to Work

Follow the analysis discipline in `.context/praxis/templates/review/phase-review.md`: Analysis Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis, Lesson Alignment Verification, Severity Categories, Re-Review Verification (if applicable), and Running Validation. Below are the **phase-specific focus areas** that layer on top.

### Phase 4-Specific Focus Areas

Six dimensions (the appendix structure mirrors these names):

**1. Phase 3 procedure correctness** (audit-4-1's deliverable). SKILL.md's `## Phase 3:` section should contain: `step: finder`, `model: sonnet`, `generator/audit-finder.md`, `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`, catalogue entry path `.frameworks/praxis/routes/audit/categories/{category}.md`, manifest fields (`agents_dispatched`, agent_id pattern `finder-{area}-{category}`, `role: finder`), recon-plan loading from `manifest.scope.areas`, per-area batching discipline (sequential-across-areas, parallel-within-area), pre-filter delegation (orchestrator does NOT run pre-filter), paths-not-content discipline citation, empty-pre-filter handling.

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 3' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: finder' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-finder.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'finder-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'role: finder' .frameworks/praxis/routes/audit/SKILL.md
```

Each identifier ≥1 hit in the Phase 3 section. Missing or in-wrong-section = Code Finding (Medium severity at minimum).

**2. Phase 4 procedure correctness** (audit-4-2's deliverable). SKILL.md's `## Phase 4:` section should contain: `step: verifier`, `model: sonnet`, `generator/audit-verifier.md`, `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`, the finder handoff path as the verifier's input, three verdicts (`verified`, `contradicted`, `uncertain`), drop-contradicted discipline, downgrade-uncertain discipline, verifier-replaces-finder-as-authoritative, deterministic-then-source fallback, manifest entries (`verifier-{area}-{category}` agent_id pattern, `role: verifier`).

```bash
cd /data/projects/wp-component-editor/
rg -n '^## Phase 4' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'step: verifier' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'generator/audit-verifier.md' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'verified' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'contradicted' .frameworks/praxis/routes/audit/SKILL.md
rg -wF 'uncertain' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'verifier-{area}-{category}' .frameworks/praxis/routes/audit/SKILL.md
```

Each identifier ≥1 hit. Three-verdict naming gaps = High severity (the verdict shape is the central design choice).

**3. Cross-source-schema-parity across the two implementation tasks.** Combined ~21 identifier surface: 11 from audit-4-1 (finder) + 10 from audit-4-2 (verifier). The N≥2 sources are audit-pipeline.yaml, spec.md, audit-finder.md, audit-verifier.md, audit-finding.md handoff schema, plus the manifest data-model in spec.md § Data Models.

Re-run the parity self-check grep blocks from both tasks' `cross-source-parity-table.md` files. Cross-reference any drift between SKILL.md prose and the canonical sources. Cross-reference handoff schema compliance in the reality-test verifier output files (verifier output should NEVER contain `contradicted` status in its findings list — contradicted findings are dropped).

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
echo "Checking verifier output for contradicted-status leaks..."
for f in $(find "$audit_dir/areas/" -name 'verifier-*.md' 2>/dev/null); do
  count=$(rg -c 'verifier_status: contradicted' "$f" 2>/dev/null)
  if [ "$count" != "" ] && [ "$count" -gt 0 ]; then
    echo "$f has $count contradicted entries (should be 0 — contradicted findings are dropped, not flagged)"
  fi
done
```

Any contradicted-in-findings hit = High severity (discipline violation in the reality-test).

**4. handoff-runtime-read application audit.** audit-4-1 had one predecessor (audit-3-3); audit-4-2 had two (audit-4-1 + audit-3-3). The process-reflection-generator handoffs should reflect this.

```bash
cd /data/projects/wp-component-editor/
rg -in 'audit-3-3' .context/praxis/specs/audit-route/tasks/audit-4-1/handoffs/process-reflection-generator.md 2>/dev/null
rg -in 'audit-4-1\|audit-3-3' .context/praxis/specs/audit-route/tasks/audit-4-2/handoffs/process-reflection-generator.md 2>/dev/null
```

If process-reflection is silent AND the Edits landed cleanly, log as process observation only. If Edits had `old_string` mismatches AND process-reflection is silent on runtime-read = handoff-runtime-read application gap (High severity).

**5. Reality-test outcome assessment** (audit-4-2's reality-test).

5a. Finder + verifier handoff pairs exist:

```bash
cd /data/projects/wp-component-editor/
audit_dir=$(ls -d .context/praxis/audit/*-*/ 2>/dev/null | tail -1)
for area_dir in "$audit_dir/areas/"*/; do
  echo "Area: $area_dir"
  finder_count=$(find "$area_dir/handoffs/" -name 'finder-*.md' 2>/dev/null | wc -l)
  verifier_count=$(find "$area_dir/handoffs/" -name 'verifier-*.md' 2>/dev/null | wc -l)
  echo "  finders: $finder_count, verifiers: $verifier_count"
done
```

Verifier count should equal finder count per area. Mismatch = High Code Finding.

5b. Verifier output schema compliance: per Dimension 3, no `verifier_status: contradicted` in findings lists.

5c. A1/A2/A10 verdicts grounded in observations. Read the generator handoff's Reality-Test Execution Notes. Each verdict must cite quoted evidence (counts, finding-id examples, pre-filter-vs-no-pre-filter numbers). Boilerplate verdicts ("verifier worked", "pre-filter was helpful") = Code Finding (Medium-High severity).

5d. spec.md A1/A2/A10 row Edits correct: read spec.md § Assumption Validation Log; confirm three rows have Current Status updated from Pending to a verdict + Outcome populated. Drift = Code Finding (the documentation step missed an update). Cross-reference against the generator handoff verdicts — if documentation Edits don't match handoff verdicts = inconsistency Finding.

```bash
cd /data/projects/wp-component-editor/
rg -A 1 '^\| A1 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A2 ' .context/praxis/specs/audit-route/spec.md | head -5
rg -A 1 '^\| A10 ' .context/praxis/specs/audit-route/spec.md | head -5
```

Each row's third column (Current Status) should NOT be "Pending" if audit-4-2 reached `status: passed`. If still Pending → finding.

5e. In-scope fixes (if any) targeted and justified: read Deviations section of generator handoff. Each fix should have file path + line range + rationale. Refactor-creep or out-of-scope fixes = Code Finding.

**6. Phase 4 review's assumption-validation feedback loop** (NEW dimension, unique to Phase 4). Phase 4 is the first phase to validate three assumptions simultaneously. Inspect whether the A1/A2/A10 verdicts reveal anything that should:

- Refine the spec's assumption text (e.g., A2 was framed "delivers signal-to-noise gains" but the reality-test surfaced that gains vary widely between pre-filter categories — refine to acknowledge the variance)
- Surface new assumptions worth adding to the log (e.g., audit-4-2 may have discovered that the audit-folder reuse pattern works cleanly — worth recording as an emerging assumption for Phase 5)
- Demote A-rows to Invalidated (e.g., A10 may turn out to be wrong if the per-area dispatch was awkward at scale)

This is a forward-looking dimension. Findings here are typically Low-Medium severity and feed Section 2 (lesson recommendations) or Section 3 (template recommendations) rather than Section 1 (immediate code fixes).

---

## Output Format

**Preserve the three-section spine verbatim from `templates/review/phase-review.md`**:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

Then add (between Section 3 and the Recommendation):

- `## Phase 4-Specific Analyses` (with subsections 1–6 mirroring the dimensions above)

Then:

- `## Recommendation`

Empty subsections still keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Do NOT flatten the three sections into a single severity-ordered findings block. Section 1 is severity-ordered (Critical / High / Medium / Low); Sections 2 and 3 are recommendation-flavored.

Write the report to `.context/praxis/specs/audit-route/reviews/phase-4-review.md` and reference it from the review-result handoff.

## Output Format — review-result handoff

Write `handoffs/review-result-1.md` per `.context/praxis/templates/handoff/generator-result.md` (review variant). Reference the full report at `reviews/phase-4-review.md` and quote the recommendation verdict.

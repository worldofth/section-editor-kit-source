# Reality-Test Protocol: audit-5-3 Full-Codebase Audit

This document defines the discipline for the FULL-PIPELINE end-to-end audit reality-test that validates assumptions A3, A4, A6, A7, A8. It extends `audit-3-3` and `audit-4-2` single-area patterns to whole-pipeline coverage.

## Task-Tool Availability — Dual Path (read FIRST — front-loaded per Phase 4 review Rec 1)

The reality-test below dispatches finder, verifier, vertical-synthesis, horizontal-synthesis, and overview subagents via the Task tool. This is an **execution-mechanism choice**, not a discipline requirement. Before you begin, resolve which path you are on:

1. **Task-tool-available path**: if your execution context exposes the `Task` tool, dispatch each subagent as a Task call. The wave-based parallel-dispatch discipline from work-next applies: send all Task calls for a single wave in **one assistant message**. Per-area batching keeps individual waves tractable.

2. **In-generator-execution fallback path** (load-bearing for reality-test contexts where Task is unavailable): if the `Task` tool is **not** available in this generator's execution context, execute each subagent's logic directly inside this generator's conversation — read the source files the subagent would read, run the pre-filter commands the catalogue prescribes, write the handoff files in the same on-disk shape. The dispatch discipline (paths-not-content, manifest update, per-area batching, three-verdict shape, contradicted-drop, verifier-replaces-finder authoritative, map-then-map-then-reduce, three-section spine) is what the test validates; the dispatch mechanism is incidental.

**Anti-pattern to avoid**: pattern-matching the phrase "dispatch a Task tool call" to a `claude-api` skill invocation, an SDK call, or any other tool. Neither path involves leaving this generator's conversation for a skill — path 1 uses the literal `Task` tool that the harness exposes; path 2 uses Read/Bash/Write inside this conversation. Two prior tasks (audit-3-3, audit-4-2) surfaced this friction; this is the third instance with explicit front-loaded framing.

Document which path you took in your `## Reality-Test Execution Notes` section, including the rationale (Task-tool was/wasn't available, why).

### Per-agent manifest-append checklist (in-generator path — load-bearing)

If you are on the **in-generator-execution fallback path** (path 2 above), the per-agent manifest-append discipline becomes your manual responsibility. SKILL.md's per-phase manifest-append instructions ("append one entry to `agents_dispatched` after each handoff lands") are written from the Task-tool-dispatch perspective: in that path, each completed Task call is the natural boundary that triggers the append. In the in-generator path, there is **no per-handoff completion event** — you run each subagent's logic in-line, write its handoff file, and continue. The append discipline must therefore be carried as an explicit per-agent checklist.

This is **not optional bookkeeping**. The `agents_dispatched: []` array is the canonical manifest schema for per-agent records; Phase R verification of audit-folder structural compliance counts entries against the expected per-area finder + verifier + synthesis totals. A manifest that records 2 entries (recon + overview) and compensates with non-prescribed top-level arrays (`finders[]`, `verifiers[]`, `vertical_syntheses[]`, `horizontal_syntheses[]`) will FAIL Phase R verification. (Audit-5-3 iteration 1 produced exactly this failure at 55-agent scale; iteration 2 fixed it via a 53-entry rewrite. The gap is structural to the in-generator path and will recur if not made explicit.)

**Per-agent checklist (apply as you go, agent by agent — do NOT batch at end of phase)**:

For **each** finder you execute in-line:

```yaml
- agent_id: finder-{area}-{category}
  role: finder
  area: {area}
  category: {category}
  handoff: areas/{area}/handoffs/finder-{category}.md
  status: complete
```

For **each** verifier you execute in-line:

```yaml
- agent_id: verifier-{area}-{category}
  role: verifier
  area: {area}
  category: {category}
  handoff: areas/{area}/handoffs/verifier-{category}.md
  status: complete
```

For **each** vertical-synthesis you execute in-line:

```yaml
- agent_id: vertical-synthesis-{area}
  role: vertical-synthesis
  area: {area}
  handoff: syntheses/vertical/{area}.md
  status: complete
```

For **each** horizontal-synthesis you execute in-line:

```yaml
- agent_id: horizontal-synthesis-{category}
  role: horizontal-synthesis
  category: {category}
  handoff: syntheses/horizontal/{category}.md
  status: complete
```

For the recon and overview dispatches (single-agent each):

```yaml
- agent_id: recon
  role: recon
  handoff: recon-plan.yaml
  status: complete

- agent_id: overview
  role: overview
  handoff: overview.md
  status: complete
```

**Append before advancing to the next agent.** The discipline is: write the handoff file → append the manifest entry → only then move to the next agent. Batching all appends at end-of-phase is the failure mode that produced the iter-1 manifest-schema violation in audit-5-3; the per-agent rhythm prevents it.

**Do NOT compensate with non-prescribed top-level arrays.** The canonical manifest schema has `agents_dispatched: []` as the single per-agent record. Parallel top-level arrays like `finders: []`, `verifiers: []`, `vertical_syntheses: []`, `horizontal_syntheses: []` are not part of the schema and will fail Phase R verification. They surface as a Finding 2 (R2-A/B) in audit-5-3 iteration-1 evaluator's report. If you find yourself wanting to write them, stop — the right shape is per-agent append to `agents_dispatched`.

**Self-check before phase boundary**: after each phase's dispatch wave completes, count `agents_dispatched` entries for that phase against the expected count (e.g., Phase 3 expected count = sum of categories per area across all areas in scope). A mismatch is a discipline gap to fix before advancing — easier to correct now than to rewrite the entire manifest at iterate.

## Discipline Split (load-bearing)

You wear ONE hat for this task: the **reality-test executor**. There is no separate generator deliverable to author (audit-5-1 + audit-5-2 already authored Phase 5/6/7/8 prose). Your sole role is to exercise the route, observe, and record.

The audit route's orchestrator (the role described in SKILL.md) is what you exercise. You ARE the orchestrator for the duration of this run. But the orchestrator-side disciplines (paths-not-content, no source-code modification, no handoff-content reads during dispatch) are exactly what the test validates — preserve them rigorously.

## Reality-Test Scope

**Default**: whole-project audit. Pass no scope argument; let recon propose the area split.

**Alternative**: if recon's effort-estimate aggregate suggests the run would exceed a reasonable budget (e.g., a per-area effort estimate of "high" across 5+ areas suggests >2 hours), scope down at the Phase 2 gate when the human decides. Document the scope decision.

**Scope boundary**: stay within the human-approved scope from Phase 2. Do NOT run finders for areas the human removed. Do NOT exercise Phase 9+ (there is no Phase 9 — the audit ends at Phase 8).

## Reality-Test Steps

### Step A: Pick the audit folder

```bash
cd /data/projects/wp-component-editor/
ls .context/praxis/audit/ | tail -5
date +%Y-%m-%d
```

Compute today's date. Determine the next `{n}` suffix. If today is still `2026-05-12` and `2026-05-12-1` already exists (audit-3-3/4-2 territory), create `2026-05-12-2`. If today is later, `{today}-1`.

Create the folder:

```bash
audit_dir=.context/praxis/audit/{your-date}-{your-n}
mkdir -p "$audit_dir"
```

Document the path in the handoff.

### Step B: Execute Phase 0 (deterministic baseline)

Per SKILL.md `## Phase 0:` procedure. Run:

```bash
cd /data/projects/wp-component-editor/
mkdir -p "$audit_dir/baseline"
npm run type-check > "$audit_dir/baseline/type-check.txt" 2>&1 || true
npm run lint > "$audit_dir/baseline/lint.txt" 2>&1 || true
npm run build > "$audit_dir/baseline/build.txt" 2>&1 || true
git log --since="$(date -d '30 days ago' -I)" > "$audit_dir/baseline/git-log-30d.txt" 2>&1
git log --stat --since="$(date -d '30 days ago' -I)" > "$audit_dir/baseline/git-log-stat-30d.txt" 2>&1
find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \) -not -path '*/node_modules/*' -not -path '*/vendor/*' -not -path '*/dist/*' -not -path '*/site/web/wp/*' | xargs wc -l > "$audit_dir/baseline/file-inventory.txt" 2>&1
```

(Use the actual commands per SKILL.md Phase 0 — read the live SKILL.md prose for the canonical command list.)

Initialise the manifest:

```yaml
audit_id: {date}-{n}
created: <ISO8601>
scope:
  source: human-supplied | recon-proposed
  argument: null  # or the scope argument
  areas: []  # populated post-Phase-2
status: in_progress
phases:
  - phase: 0
    status: complete
    started: <ISO8601>
    completed: <ISO8601>
agents_dispatched: []
gates: []
```

Record Phase 0 start/end times for the A6 wall-clock measurement.

### Step C: Execute Phase 1 (recon)

Per SKILL.md `## Phase 1:` procedure. Dispatch the recon subagent against `templates/generator/audit-recon.md`.

**Dual-path applies**: dispatch via Task tool OR execute recon's logic in-generator.

Recon reads the baseline outputs and samples representative source files. Writes `audit/{date}-{n}/recon-plan.yaml` (canonical) + `recon-plan.md` (human-readable rendering).

The recon plan must include: areas (path, suggested categories, cross_cutting flag, effort_estimate, reasoning). Per Phase 3 review's R-7 carry-forward: each category in the recon plan must be a valid catalogue entry id; applicability constraints must be respected.

Update manifest with Phase 1 entry and a recon agent_dispatched entry.

Record Phase 1 start/end times.

### Step D: Execute Phase 2 (step-2 human-decision gate)

Per SKILL.md `## Phase 2:` procedure. This is a REAL human gate.

Read `templates/review/audit-step2-decision.md`. Substitute the placeholders with the actual recon-plan content (area names, category assignments, effort estimates). Present to the human in your conversation.

Wait for the human's response. Options: APPROVE / REQUEST_CHANGES (with scope adjustments) / CANCEL.

Record the response at `audit/{date}-{n}/gates/step2-decision.md`:

```markdown
# Phase 2: Step-2 Decision

Date: <ISO>
Recon plan reviewed: yes
Human verdict: APPROVE | REQUEST_CHANGES | CANCEL

## Notes
<human's response in full>
```

Update manifest:

```yaml
gates:
  - gate: human-decision-step2
    status: approved | revised | cancelled
    timestamp: <ISO>
    decision_path: gates/step2-decision.md
scope:
  source: ...
  argument: ...
  areas:
    - name: <area-name>
      path: <area-path>
      categories: [<category-1>, ...]
      cross_cutting: <bool>
      effort_estimate: <low|medium|high>
    # ... per-area (post-human-decision)
```

If REQUEST_CHANGES, apply the human's changes and update the recon plan + manifest scope. If CANCEL, set manifest `status: aborted`, write the cancel rationale, and stop. Document the CANCEL outcome in the handoff.

Record Phase 2 start/end times.

### Step E: Execute Phase 3 (finder wave)

Per SKILL.md `## Phase 3:` procedure. For each area in the approved scope, dispatch one finder subagent per category in parallel.

**Dual-path applies**: Task tool dispatch OR in-generator execution per category.

Per-area batching: dispatch all finders for one area in one wave (one message with multiple Task calls). Advance to the next area's wave after the prior completes.

Each finder writes `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` in the structured-finding YAML format per `templates/handoff/audit-finding.md`.

After each finder completes, append to manifest:

```yaml
- agent_id: finder-{area}-{category}
  role: finder
  area: {area}
  category: {category}
  handoff: areas/{area}/handoffs/finder-{category}.md
  status: complete
```

After all finder waves complete, append `phases` entry for Phase 3.

Record Phase 3 start/end times (and per-area wave times where observable).

### Step F: Execute Phase 4 (verifier pass)

Per SKILL.md `## Phase 4:` procedure. For each completed finder, dispatch one verifier in parallel.

**Dual-path applies**.

Verifier reads finder handoff + cited evidence; runs deterministic pre-filter (if catalogue declares one) OR re-reads source. Marks each finding `verified | contradicted | uncertain`. Contradicted findings are DROPPED from verifier output (not flagged). Verifier writes `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`.

After each verifier completes, append to manifest:

```yaml
- agent_id: verifier-{area}-{category}
  role: verifier
  area: {area}
  category: {category}
  handoff: areas/{area}/handoffs/verifier-{category}.md
  status: complete
```

Verify the contradicted-drop discipline by grep across verifier outputs (no `verifier_status: contradicted` in any findings list).

Record Phase 4 start/end times.

### Step G: Execute Phase 5 (vertical synthesis)

Per SKILL.md `## Phase 5:` procedure. Dispatch one vertical-synthesis subagent per area in parallel.

**Dual-path applies**.

Each reads all verifier handoffs for its area; writes `audit/{date}-{n}/syntheses/vertical/{area}.md` with area-level narrative, per-category sections, structural patterns. Per `audit-synthesis-vertical.md`: each category in the recon plan's category set must have a section (even if "no verified findings").

After each completes, append manifest entry:

```yaml
- agent_id: vertical-synthesis-{area}
  role: vertical-synthesis
  area: {area}
  handoff: syntheses/vertical/{area}.md
  status: complete
```

Record Phase 5 start/end times.

### Step H: Execute Phase 6 (horizontal synthesis)

Per SKILL.md `## Phase 6:` procedure. Identify cross-cutting categories from the recon plan (areas with `cross_cutting: true`). For each, dispatch one horizontal-synthesis subagent in parallel.

**Dual-path applies**.

Each reads only the relevant sections of the in-scope vertical syntheses (NEVER raw findings). Writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`.

If no categories are cross-cutting, Phase 6 is a no-op — record the no-op state in the manifest:

```yaml
phases:
  - phase: 6
    status: complete
    started: <ISO>
    completed: <ISO>
    notes: "No cross-cutting categories in recon plan; no horizontal-synthesis dispatch"
```

Otherwise, append manifest entries per dispatched horizontal-synthesis subagent.

Record Phase 6 start/end times.

### Step I: Execute Phase 7 (synthesis-review human-decision gate)

Per SKILL.md `## Phase 7:` procedure. REAL human gate.

Read `templates/review/audit-synthesis-review-decision.md`. Substitute the placeholders with the vertical and horizontal synthesis paths (and brief summaries). Present to the human.

Wait for response: PROCEED / REQUEST_REVISION / CANCEL.

Record at `audit/{date}-{n}/gates/synthesis-review.md`.

Update manifest:

```yaml
gates:
  - gate: synthesis-review
    status: approved | revised | cancelled
    timestamp: <ISO>
    decision_path: gates/synthesis-review.md
```

If REQUEST_REVISION, re-dispatch the named synthesis agents per the SKILL.md Phase 7 procedure. Advance to Phase 8 after revisions land.

If CANCEL, set manifest `status: aborted` and stop. Document in handoff.

**For A4 verdict**: this is the load-bearing observation point. Note what the human chose, and whether the gate produced substantive value (review caught a synthesis weakness; substantive revision improved the output) or rubber-stamped (PROCEED with no revision and no notable observation).

Record Phase 7 start/end times.

### Step J: Execute Phase 8 (overview)

Per SKILL.md `## Phase 8:` procedure. Dispatch ONE overview subagent against `templates/generator/audit-overview.md`.

**Dual-path applies**.

The subagent reads only synthesis outputs (vertical + horizontal). Writes `audit/{date}-{n}/overview.md` with the three-section spine matching `templates/review/phase-review.md` byte-for-byte: Section 1 (Code Findings), Section 2 (Lesson Recommendations), Section 3 (Template Catalogue Recommendations), Recommendation.

Verify the overview's three-section spine compliance:

```bash
rg -F '## Section 1: Code Findings' "$audit_dir/overview.md"
rg -F '## Section 2: Lesson Recommendations' "$audit_dir/overview.md"
rg -F '## Section 3: Template Catalogue Recommendations' "$audit_dir/overview.md"
rg -F '## Recommendation' "$audit_dir/overview.md"
```

Each ≥1 hit. Missing = in-scope fix for `audit-overview.md` (the template's enforcement failed) or for the overview file itself.

Append manifest entry:

```yaml
- agent_id: overview
  role: overview
  handoff: overview.md
  status: complete
```

Update manifest top-level: `status: complete`, `completed: <ISO>`.

Append `phases` entry for Phase 8.

Record Phase 8 start/end times. Note total wall-clock from Phase 0 start to Phase 8 end (the A6 measurement).

### Step K: Observation gathering for A3, A4, A6, A7, A8

After the audit closes, gather observations:

**A3** (14 starter categories): inspect the overview. Section 3 should contain catalogue coverage observations. Cite findings per category. Were any categories under-covered (zero or near-zero findings)? Over-covered? Were there codebase-shape patterns the starter set missed? Pick Confirmed / Refined / Invalidated.

**A4** (synthesis-review gate value): cite the human's Phase 7 response. PROCEED with no revision and no value-add ≈ Refined or Invalidated; PROCEED with notes of value-added ≈ Confirmed; REQUEST_REVISION producing substantive improvement = Confirmed. Cite the gate decision path.

**A6** (wall-clock budget): total time from Phase 0 start to Phase 8 end. Per-phase times where observable. Under 30 min → Confirmed (clean sense-check). 30 min – 2 hr → Confirmed (still acceptable; document for v2 planning). 2-4 hr → Refined (concerning; pipelining v2 enhancement worth prioritising). 4+ hr → Invalidated (not usable as periodic sense-check).

**A7** (manifest re-read scaling): final manifest line count. Was orchestrator context manageable across all phases? Pick verdict.

**A8** (project-aware category contribution): if `lessons-compliance` and/or `diagram-drift` were assigned to areas, inspect their outputs vs generic-category outputs. Did each produce unique findings (lesson violations or diagram drift not surfaced by other categories)? Cite specific finding IDs. Confirmed if both produce unique signal; Refined if one does but the other is weak; Invalidated if neither produces unique findings.

### Step L: In-scope fix discipline

Per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3):

If the reality-test surfaces:
- SKILL prose bug → fix in scope (Edit SKILL.md). Document in handoff Deviations.
- Generator template bug → fix in scope.
- Review template bug → fix in scope.
- Catalogue entry bug → fix in scope.
- audit-pipeline.yaml bug → fix in scope.
- Composition-diagram drift → fix in scope IF it's a small inconsistency (e.g., a Template Reference list missing a recently-added entry). Major composition-diagram restructuring → flag for human review (deferred to audit-6-1's pass).
- Fundamental design issue → flag as Critical Deviation for human review; do NOT silently work around.

Every fix: file path + line range + one-line description in Deviations.

**Anti-pattern**: silently passing the test while a real bug exists in scope. The `test-failures-never-out-of-scope` discipline (weight 5) explicitly forbids this.

### Step M: Verify cleanup invariant

```bash
cd /data/projects/wp-component-editor/ && git status
```

Modifications should appear ONLY in:
- `.context/praxis/audit/{date}-{n}/` (audit folder, all contents)
- `.context/praxis/specs/audit-route/tasks/audit-5-3/handoffs/` (task bookkeeping)
- In-scope fix targets named in Deviations (if any)

Source code MUST NOT be modified. Other framework files MUST NOT be modified unless an in-scope fix targets them (documented).

### Step N: Optional A1/A2 refinement (carry-forward from Phase 4 review)

If the full-codebase audit produced richer evidence than Phase 4's single-area test:
- A1 (verifier precision): did any verifier mark a finding `contradicted` (dropping it from the area's findings)? Did any verifier downgrade to `uncertain`? If yes, A1's contradiction-mechanism caveat is now exercised; document the refinement.
- A2 (deterministic-pre-filter signal-to-noise): did pre-filter categories produce non-empty candidate sets that the pre-filter narrowed? If yes, A2's small-subset-endpoint caveat is now exercised; document.

If the new evidence is substantially stronger, the documentation step may Edit A1/A2 Outcomes alongside A3/A4/A6/A7/A8 — but this is OPTIONAL. Do not refine spec rows unless the new evidence is more substantive than Phase 4's.

## Generator Handoff Reality-Test Execution Notes section

Required structure per the generator prompt's Output Format:

```markdown
## Reality-Test Execution Notes

### Audit folder
Path: <path>
Rationale: <fresh vs extend; why>

### Execution summary
- Phase 0: <start ISO> – <end ISO> (<duration>); baseline outputs: <N files>
- Phase 1: <duration>; recon plan: <N areas> × avg <M categories>; total recon dispatches: 1
- Phase 2: <duration>; human verdict: <APPROVE|REQUEST_CHANGES|CANCEL>; scope: <as-is or revised>
- Phase 3: <duration>; finder dispatches: <N>
- Phase 4: <duration>; verifier dispatches: <N>; contradicted-drop discipline: <X contradicted dropped>
- Phase 5: <duration>; vertical-synthesis dispatches: <N>
- Phase 6: <duration>; horizontal-synthesis dispatches: <N or "no-op (no cross-cutting categories)">
- Phase 7: <duration>; human verdict: <PROCEED|REQUEST_REVISION|CANCEL>; revision details if any
- Phase 8: <duration>; overview produced; three-section spine: <verified|missing>

Total wall-clock: <total>

### A3 verdict: <Confirmed|Refined|Invalidated>
<grounded rationale with cited finding IDs / category coverage observations>

### A4 verdict: <Confirmed|Refined|Invalidated>
<grounded rationale citing Phase 7 gate decision and value-added observation>

### A6 verdict: <Confirmed|Refined|Invalidated>
<grounded rationale citing total time + per-phase times>

### A7 verdict: <Confirmed|Refined|Invalidated>
<grounded rationale citing manifest size + orchestrator context observations>

### A8 verdict: <Confirmed|Refined|Invalidated>
<grounded rationale citing lessons-compliance and diagram-drift unique-finding contributions>

### In-scope fixes
- <file:line>: <description>
- <file:line>: <description>
(or "None. Reality-test surfaced no bugs requiring in-scope fix.")

### Emerging assumptions / observations
<any patterns surfaced during the run worth recording for Phase 6 or post-v1 review — e.g., the audit-folder-reuse pattern carried forward from Phase 4 review § Dimension 6>

### Optional A1/A2 refinement
<if applicable, document richer evidence and propose Outcome refinement; otherwise "Not applicable — Phase 4's A1/A2 evidence remains the authoritative observation">
```

## What this reality-test does NOT exercise

- Phase 9+ (there is no Phase 9 — the audit ends at Phase 8).
- audit-route invocation via natural language (audit-6-1 will document the invocation path).
- Comparison across multiple audit runs (v1 is one-shot per the spec).
- Post-overview fix-spec creation (out of scope; review-fix is downstream).

# Evaluator — audit-final: Spec completion (active → completed)

You are the evaluator for `audit-final`, a closure-bookkeeping task with a markdown/YAML deliverable (two YAML file edits). Adapt the markdown-only evaluator template's structure to the closure-task shape.

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …`. The literal absolute path keeps the orchestrator's audit trail unambiguous and prevents the silent-omission failure mode where an unsubstituted `{working-directory}` placeholder leaks into a sibling-relative working directory.

## Phase 1 — Mechanical Checks: SKIPPED

The task's `validations` array is `[]`. Mechanical checks (type-check, lint, test, build) do not apply — the deliverable is two YAML edits, not source code. Do not run the canonical validation gates from `.context/praxis/config/commands.json` for this task.

If you observe that the generator inadvertently modified files outside `active.yaml` and `completed.yaml` (a scope-containment violation), the verdict is `fail` regardless of the modification's content — the task's scope is two YAML files, no more.

Substitute Phase 1 with **YAML parse verification**:

```
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))" && echo "active.yaml parses cleanly"
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/completed.yaml'))" && echo "completed.yaml parses cleanly"
```

Both must exit 0 with the cleanly-parses confirmation. A parse failure is a Critical finding (the YAML is broken; the orchestrator's later index reads will fail).

## Phase A — Two-Pass Acceptance Audit (LOAD-BEARING)

The `acceptance-criteria` lesson is implicitly applied (the task has 6 acceptance criteria in `manifest.yaml`). Run the two-pass audit per the `two-pass-acceptance-audit` lesson:

### Pass 1 — Verify the generator handoff's Acceptance Reasoning section is substantive

Read the generator handoff (`handoffs/generator-result-1.md`). Locate the Acceptance Reasoning section. Verify it maps each of the 6 acceptance criteria from `manifest.yaml` to specific verification steps (per-criterion evidence: file paths, line ranges, command outputs, quoted text). Boilerplate Acceptance Reasoning ("criterion N met by doing N") is the failure mode this pass catches.

For each criterion, the Pass 1 verification asks: did the generator handoff cite concrete evidence?

1. **Sequencing pre-check completed**: did the handoff quote the audit-review-full status field value? Did it confirm `reviews/full-spec-review.md` exists?
2. **active.yaml entry removed**: did the handoff cite the entry's removal location and a confirmatory rg output?
3. **completed.yaml modern-shape entry appended**: did the handoff quote the new entry's full content and reference the recent precedents (config-editor-v2, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools, automated-e2e-tests) as the shape source?
4. **Completion date populated via runtime `date -I`**: did the handoff quote the `date -I` output that produced the date, not a hardcoded value?
5. **Summary text captures three load-bearing claims**: did the handoff identify each of the three claims (new audit route orchestrating nine-phase multi-agent pipeline; read-only-on-source invariant with 14-category catalogue including project-aware first-class entries; three-section overview spine mirroring phase-review.md) by name and cite which sentence in the summary maps to which claim?
6. **Scope-containment**: did the handoff explicitly list the two modified files and confirm no others?

Pass 1 verdict: each criterion either has substantive Acceptance Reasoning evidence or is flagged as boilerplate. A boilerplate criterion fails Pass 1.

### Pass 2 — Independently re-verify each criterion against the resulting state

Without relying on the handoff's Acceptance Reasoning, independently verify each criterion against the file system:

1. **Sequencing pre-check completed**: 
   ```
   cd /data/projects/wp-component-editor && rg -n "^  - id: audit-review-full$" -A 6 .context/praxis/specs/audit-route/tasks/index.yaml
   cd /data/projects/wp-component-editor && ls -la .context/praxis/specs/audit-route/reviews/full-spec-review.md
   ```
   Expected: audit-review-full status field reads `passed`; the review file exists.

2. **active.yaml entry removed**:
   ```
   cd /data/projects/wp-component-editor && rg "audit-route" .context/praxis/specs/active.yaml
   ```
   Expected: zero hits.

3. **completed.yaml modern-shape entry appended**:
   ```
   cd /data/projects/wp-component-editor && rg -n "^- name: audit-route$" .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && rg -A 5 "^- name: audit-route$" .context/praxis/specs/completed.yaml
   ```
   Expected: exactly one match for the `name:` field; the entry's surrounding 5 lines show `path:`, `status: completed`, `completed: <YYYY-MM-DD>`, `summary: ...` in that order. The leading hyphen is at column 1 (top-level entry, not nested).

4. **Completion date populated via runtime**:
   ```
   cd /data/projects/wp-component-editor && date -I
   cd /data/projects/wp-component-editor && rg "^  completed: " .context/praxis/specs/completed.yaml | tail -1
   ```
   Expected: the last `completed:` value in the file matches today's `date -I` output. Mismatch is a finding (date hardcoded or stale).

5. **Summary text captures three load-bearing claims**: read the new entry's `summary` field. Verify each of the three claims is identifiable in the prose:
   - Claim 1 (nine-phase multi-agent pipeline): looks for "audit" + "nine-phase" / "pipeline" + at least two of {"baseline", "recon", "finder", "verifier", "synthesis", "overview"} or close paraphrase; also looks for "step2-decision" / "synthesis-review" / "human-decision" naming
   - Claim 2 (read-only-on-source + 14-category catalogue): looks for "read-only" or "source code is never modified" + "14 starter categories" / "catalogue" + at least one of {"lessons-compliance", "diagram-drift"} as named project-aware entry, or close paraphrase
   - Claim 3 (three-section overview spine): looks for "three-section" / "overview" + at least two of {"Code Findings", "Lesson Recommendations", "Template Catalogue Recommendations"} or close paraphrase; also looks for "mirror" / "phase-review" / "review-fix" framing
   
   Calibrate length against recent precedents: 3–4 sentences is appropriate for this spec's scale (6 phases, three load-bearing claims). One-sentence summaries (the `config-editor-fixes` style) are too sparse; 6+ sentences (the `premium-architecture-and-section-tools` style at 11 phases / 4 claims) are too rich for this scale.

6. **Scope-containment**: 
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD
   ```
   Expected: exactly two files modified — `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. Any other modified file is a scope-containment violation (Critical finding).

   If the orchestrator runs audit-final in a fresh worktree before the orchestrator commits, `git diff --stat HEAD` may show all of the audit-review-full's review-fix changes too (uncommitted). In that case, narrow to:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD -- .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
   ```
   and verify exactly those two files show changes; then run a complementary check:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD | rg -v "active\.yaml|completed\.yaml"
   ```
   Expected: any non-`active.yaml`/`completed.yaml` diffs come from review-fix's earlier work (still uncommitted) or from audit-review-full's D8 subagent (the new audit folder under `.context/praxis/audit/{today}-{n}/`), not from audit-final's generator. Flag suspicious entries for human inspection.

Pass 2 verdict: each criterion is independently verified Met / Unmet. Disagreements between Pass 1 and Pass 2 are findings (Pass 1 said the criterion was met but Pass 2 says it isn't, or vice versa).

## Phase Po — Skipped

Per the markdown-only template's per-section skip rationale: the closure summary is project-local context (it names this project's spec by name, lists three load-bearing claims specific to this spec, and references the six phases this project shipped). A portability grep (looking for project identifiers like the spec's name, the project's domain, file paths in `.context/praxis/specs/`) would flood findings with the project's own identifiers without producing usable signal. The closure summary cannot be made portable; project-bound is its correct shape.

## Phase B — Qualitative Review

Beyond the mechanical-substitute YAML parse verification and the Two-Pass Acceptance Audit, evaluate the closure deliverable's qualitative shape:

### Schema consistency

The new completed.yaml entry must structurally match the modern-shape precedents. Read the most recent entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`, `automated-e2e-tests`) and compare field order, indentation (2 spaces), and key naming. Any structural drift (e.g., `status: complete` instead of `status: completed`; `completion-date:` instead of `completed:`; missing `path:`) is a Critical schema-parity finding.

### Summary faithfulness against the three load-bearing claims

Read the spec's Problem Statement and Architecture Overview sections. The summary must distil the spec's actual contribution, not paraphrase the active.yaml's pre-implementation summary text. Specifically:

- Did the summary's first sentence frame the spec as a new praxis route `audit` orchestrating a multi-agent nine-phase pipeline with the named phases? (Yes — the route is the spec's deliverable.)
- Did the summary's second sentence cover the read-only-on-source invariant and the 14-category catalogue including the two project-aware first-class entries (`lessons-compliance`, `diagram-drift`)?
- Did the summary's third sentence cover the three-section overview spine and its alignment with `phase-review.md` / `review-fix` machinery?
- (Optional fourth sentence) Did the summary characterise the closure-time reality-test (D8 subagent run) or the regression-net function in alignment with the full-spec review's D8 verdict?

Generic paraphrasing that drops a load-bearing claim is a finding (Medium — fixable inline by edit). Substantive claims that contradict the review's characterisation (e.g., asserting the route is closeable in production-ready state when the review flagged anomalies) is a High finding.

### Summary length calibration

3–4 sentences is the target. Calibrate by reading the recent entries: `discovery-framework` (5 sentences) ships 12 frameworks plus a 9-skill surface plus a long-arc accretion workflow; `premium-architecture-and-section-tools` (~6 sentences) ships 11 phases plus four load-bearing claims; `automated-e2e-tests` (~5 sentences) ships 10 phases plus three load-bearing claims. This spec ships 6 phases plus three load-bearing claims, so 3–4 sentences is appropriate. 1–2 sentences is too sparse (drops a claim); 6+ sentences over-richens (calibration drift).

### Scope-containment

Verify exactly two files modified per Phase A criterion 6. Any third file modification is a Critical scope-containment finding.

The exception: the new audit folder under `.context/praxis/audit/{today}-{n}/` produced by audit-review-full's D8 subagent may be uncommitted at audit-final time. That folder is evidence from the predecessor task, not audit-final's modification — it is not a scope-containment violation. Distinguish by inspecting `git log` to confirm the folder was created during audit-review-full's review-fix or commit window (not audit-final's generator window).

### Predecessor-handoff coherence

Read the full-spec review's Executive Summary and the D8 verdict. The summary's framing should align with how the review characterised the spec's outcome. If review-fix authored a Phase 7 Closure Note in spec.md naming a specific D8 verdict, the summary's closure characterisation should reflect that verdict; misalignment is a Medium finding.

If review-fix authored `follow-up.md`, the closure summary must NOT reference deferrals (those belong to the post-v1 review-spec or successor spec, not this spec's closure record). A summary that names deferred items is a Medium finding.

If review-fix applied the A9 closure (most likely Carried-forward-to-post-v1), the summary need not mention it explicitly — A9's closure is a metadata detail, not a load-bearing claim. The summary's optional fourth sentence may reference it if the human approved a Phase 7 Closure Note that names the A9 disposition.

### Sequencing pre-check honoured

If the generator halted on the sequencing pre-check (audit-review-full not passed OR reviews/full-spec-review.md missing), the handoff records the halt as out-of-scope blocker per the `out-of-scope-validation` lesson. The verdict in this case is `fail` (the task could not perform closure bookkeeping); document the halt evidence in the evaluator handoff.

## What you do NOT do

- You do NOT modify any source code.
- You do NOT commit. The orchestrator owns commits.
- You do NOT modify the generator's output (the two YAML files). If a finding requires a fix, the verdict is `fail` and the generator re-runs.
- You do NOT re-run the canonical validation gates (type-check, lint, test, build) — they do not apply to a markdown/YAML closure task.
- You do NOT inspect or run the audit route — closure bookkeeping does not exercise the spec's runtime; that was audit-review-full's D8 job, not audit-final's.

## Output Format

Return the evaluation result via `handoffs/evaluator-result-1.md` per the canonical evaluator-result handoff shape. Include:

1. **Verdict**: `pass` | `fail`
2. **Phase 1 (YAML parse verification)**: pass / fail per file
3. **Phase A — Two-Pass Acceptance Audit**: per-criterion Pass 1 / Pass 2 verdicts; any boilerplate Pass 1 / mismatch findings
4. **Phase Po — Skipped**: brief rationale (project-bound deliverable per the per-section skip pattern)
5. **Phase B — Qualitative Review**: schema consistency / summary faithfulness / length calibration / scope-containment / predecessor-handoff coherence / sequencing pre-check verdicts
6. **Findings**: any Critical / High / Medium / Low items with concrete evidence (file paths, line numbers, quoted text, command outputs)
7. **Verbatim error capture** for any failure: do NOT paraphrase YAML parse errors or git diff output; quote them.

After producing the evaluation result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (handoff loading, file path verification, schema-parity comparison across multiple completed.yaml entries). Do not describe what you found — that belongs in the evaluator handoff.

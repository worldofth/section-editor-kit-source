# Evaluator — ifm-final-2: Spec re-completion (active → completed, post-reopen)

You are the evaluator for `ifm-final-2`, a re-closure-bookkeeping task with a markdown/YAML deliverable (two YAML file edits across three logical changes: active.yaml entry removal; completed.yaml NOTE removal; completed.yaml new entry append). Adapt the markdown-only evaluator template's structure to the re-closure-task shape.

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …`. The literal absolute path keeps the orchestrator's audit trail unambiguous and prevents the silent-omission failure mode where an unsubstituted `{working-directory}` placeholder leaks into a sibling-relative working directory.

## Phase 1 — Mechanical Checks: SKIPPED

The task's `validations` array is `[]`. Mechanical checks (type-check, lint, test, build) do not apply — the deliverable is two YAML files (three logical edits), not source code. Do not run the canonical validation gates from `.context/praxis/config/commands.json` for this task.

If you observe that the generator inadvertently modified files outside `active.yaml` and `completed.yaml` (a scope-containment violation), the verdict is `fail` regardless of the modification's content — the task's scope is two YAML files, no more.

Substitute Phase 1 with **YAML parse verification**:

```
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))" && echo "active.yaml parses cleanly"
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/completed.yaml'))" && echo "completed.yaml parses cleanly"
```

Both must exit 0 with the cleanly-parses confirmation. A parse failure is a Critical finding (the YAML is broken; the orchestrator's later index reads will fail). Quote the verbatim error output if either parse fails.

## Phase A — Two-Pass Acceptance Audit (LOAD-BEARING)

The `acceptance-criteria` lesson is implicitly applied (the task has 7 acceptance criteria in `manifest.yaml` — one more than ifm-final to cover the NOTE comment removal). Run the two-pass audit per the `two-pass-acceptance-audit` lesson:

### Pass 1 — Verify the generator handoff's Acceptance Reasoning section is substantive

Read the generator handoff (`handoffs/generator-result-1.md`). Locate the Acceptance Reasoning section. Verify it maps each of the 7 acceptance criteria from `manifest.yaml` to specific verification steps (per-criterion evidence: file paths, line ranges, command outputs, quoted text). Boilerplate Acceptance Reasoning ("criterion N met by doing N") is the failure mode this pass catches.

For each criterion, the Pass 1 verification asks: did the generator handoff cite concrete evidence?

1. **Sequencing pre-check completed**: did the handoff quote the ifm-7.7-review status field value? Did it confirm `reviews/phase-7.7-review.md` exists? Did it confirm the completed.yaml NOTE comment was present at task start (quoted rg hit)?
2. **active.yaml entry removed**: did the handoff cite the entry's removal location and a confirmatory rg output?
3. **completed.yaml NOTE comment removed**: did the handoff cite the NOTE block's removal location and a confirmatory rg output (zero hits for the NOTE marker text)?
4. **completed.yaml modern-shape entry appended**: did the handoff quote the new entry's full content and reference the recent precedents (config-editor-v2, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools, automated-e2e-tests, audit-route, manual-worktrees-and-parallel-mode-removal) as the shape source?
5. **Completion date populated via runtime `date -I`**: did the handoff quote the `date -I` output that produced the date, not a hardcoded value?
6. **Summary text captures three load-bearing claims plus Phase 7.6/7.7 carve-outs**: did the handoff identify each of the three claims (Inactive Fields surface + foundation schema; per-page auto-migrations + config-editor migrations UI; premium mass-migration admin + per-row interactive surface + recursive-descent architectural anchor) by name AND identify each of the two post-reopen carve-outs (Phase 7.6 cross-shape e2e coverage matrix + preview layout parity; Phase 7.7 UI parity refactor + content-type preview gap closure)? Did it cite which sentence in the summary maps to which claim/carve-out?
7. **Scope-containment**: did the handoff explicitly list the two modified files and confirm no others?

Pass 1 verdict: each criterion either has substantive Acceptance Reasoning evidence or is flagged as boilerplate. A boilerplate criterion fails Pass 1.

### Pass 2 — Independently re-verify each criterion against the resulting state

Without relying on the handoff's Acceptance Reasoning, independently verify each criterion against the file system:

1. **Sequencing pre-check completed**:
   ```
   cd /data/projects/wp-component-editor && rg -n "^  - id: ifm-7.7-review$" -A 6 .context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml
   cd /data/projects/wp-component-editor && ls -la .context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7.7-review.md
   ```
   Expected: ifm-7.7-review status field reads `passed`; the review file exists.

   The third pre-check item (NOTE comment present at task start) cannot be independently re-verified post-edit because the NOTE is removed by Edit 2. Rely on the generator handoff's quoted rg-hit evidence for this sub-criterion (Pass 1 catches handoff omissions).

2. **active.yaml entry removed**:
   ```
   cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/active.yaml
   ```
   Expected: zero hits.

3. **completed.yaml NOTE comment removed**:
   ```
   cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations entry removed 2026-05-19" .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && rg "Will return here when" .context/praxis/specs/completed.yaml
   ```
   Expected: zero hits for both.

4. **completed.yaml modern-shape entry appended**:
   ```
   cd /data/projects/wp-component-editor && rg -n "^- name: inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && rg -A 6 "^- name: inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
   ```
   Expected: exactly one match for the `name:` field; the entry's surrounding 6 lines show `path:`, `status: completed`, `completed: <YYYY-MM-DD>`, `summary: …` in that order. The leading hyphen is at column 1 (top-level entry, not nested).

5. **Completion date populated via runtime**:
   ```
   cd /data/projects/wp-component-editor && date -I
   cd /data/projects/wp-component-editor && rg "^  completed: " .context/praxis/specs/completed.yaml | tail -1
   ```
   Expected: the last `completed:` value in the file matches today's `date -I` output. Mismatch is a finding (date hardcoded or stale).

6. **Summary text captures three load-bearing claims plus Phase 7.6/7.7 carve-outs**: read the new entry's `summary` field. Verify each of the three claims is identifiable in the prose:
   - Claim 1 (Inactive Fields surface + foundation schema): looks for "Inactive Fields" / "lostValues" / "InactiveFieldsPanel" + "copy" + "delete" + "handle pattern" / "dotted-path migration" / "migrations:" or close paraphrase
   - Claim 2 (per-page auto-migrations + config-editor migrations UI): looks for "migrateAfterReconcile" / "post-mount" / "toast" / "drain" + "config-editor" / "migrations editor" / "PathPickerDropdown" or close paraphrase
   - Claim 3 (premium mass-migration admin + recursive-descent anchor): looks for "mass migration" / "REST endpoints" / "preview" / "apply" / "save_post bypass" / "revision" + "per-row" / "Accept" / "Delete Value" / "Manually Edit" / "Preview popup" + "recursive descent" / "section-callsites" or close paraphrase

   Verify each of the two carve-outs is identifiable:
   - Carve-out 1 (Phase 7.6): looks for "cross-shape" / "e2e coverage" / "coverage matrix" / "7.6" / "preview layout parity" or close paraphrase
   - Carve-out 2 (Phase 7.7): looks for "ScopeHandleSelect" / "SectionHandleSelect" / "handle dropdown" / "content-type preview" / "post-enumeration" / "7.7" / "UI parity" or close paraphrase

   Calibrate length against recent precedents: 4–5 sentences is appropriate for this spec's scale (ten implementation phases, three load-bearing capability claims plus the architectural-anchor lesson plus two post-reopen carve-outs). One-sentence summaries (the `config-editor-fixes` style) are too sparse; 7+ sentences are too rich.

7. **Scope-containment**:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD
   ```
   Expected: exactly two files modified — `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. Any other modified file is a scope-containment violation (Critical finding).

   If the orchestrator runs ifm-final-2 in a fresh worktree before the orchestrator commits, or if review-fix from ifm-7.7-review left uncommitted changes, `git diff --stat HEAD` may show those too. In that case, narrow to:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD -- .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
   ```
   and verify exactly those two files show changes; then run a complementary check:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD | rg -v "active\.yaml|completed\.yaml"
   ```
   Expected: any non-`active.yaml`/`completed.yaml` diffs come from earlier uncommitted work, not from ifm-final-2's generator. Flag suspicious entries for human inspection.

Pass 2 verdict: each criterion is independently verified Met / Unmet. Disagreements between Pass 1 and Pass 2 are findings (Pass 1 said the criterion was met but Pass 2 says it isn't, or vice versa).

## Phase Po — Skipped

Per the markdown-only template's per-section skip rationale: the re-closure summary is project-local context (it names this project's spec by name, lists three load-bearing claims specific to this spec, references the ten implementation phases this spec shipped, and references the post-reopen Phase 7.6/7.7 carve-outs). A portability grep (looking for project identifiers like the spec's name, the project's domain, file paths in `.context/praxis/specs/`) would flood findings with the project's own identifiers without producing usable signal. The re-closure summary cannot be made portable; project-bound is its correct shape.

## Phase B — Qualitative Review

Beyond the mechanical-substitute YAML parse verification and the Two-Pass Acceptance Audit, evaluate the re-closure deliverable's qualitative shape:

### Schema consistency

The new completed.yaml entry must structurally match the modern-shape precedents. Read the recent entries (`config-editor-v2`, `config-editor-fixes`, `frameworks-and-routes`, `discovery-framework`, `premium-architecture-and-section-tools`, `automated-e2e-tests`, `audit-route`, `manual-worktrees-and-parallel-mode-removal`) and compare field order, indentation (2 spaces), and key naming. Any structural drift (e.g., `status: complete` instead of `status: completed`; `completion-date:` instead of `completed:`; missing `path:`) is a Critical schema-parity finding.

### Summary faithfulness against the three load-bearing claims plus post-reopen carve-outs

Read the spec's Problem Statement and Architecture Overview sections. Read the active.yaml summary text (lines 28–43 pre-edit). The new entry's summary must distil the spec's actual contribution, not paraphrase the active.yaml summary verbatim. Specifically:

- Did the summary's first sentence frame the spec as a multi-tier (free + premium) feature for visibility + control over orphaned data plus declarative migrations? (Acknowledging the ten-phase or "eight-phase plus post-reopen" shape.)
- Did the summary's second sentence cover the per-page automatic migration runner (migrateAfterReconcile + post-mount drain) AND the config-editor migrations UI (PathPickerDropdown + ConfigTransformer round-trip)?
- Did the summary's third sentence cover the premium mass-migration admin including the four per-row actions (Accept / Delete Value / Manually Edit / Preview) AND the write strategy (save_post bypass + revision)?
- Did the summary name the architectural-anchor lesson (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) as the spec's epistemic peak? (Optional fourth sentence or trailing clause.)
- Did the summary fold in the Phase 7.6 carve-outs (cross-shape × cross-runner e2e coverage matrix; mass-migration preview layout parity regression fix)?
- Did the summary fold in the Phase 7.7 carve-outs (SectionHandleSelect → ScopeHandleSelect generalisation; content-type mass-migration preview zero-results fix)?

Generic paraphrasing that drops a load-bearing claim or carve-out is a finding (Medium — fixable inline by edit). Substantive claims that contradict the original full-spec review's characterisation OR the Phase 7.7 review's characterisation is a High finding.

### Summary length calibration

4–5 sentences is the target. Calibrate by reading the recent entries: `premium-architecture-and-section-tools` (~6 sentences) ships 11 phases plus four load-bearing claims; `automated-e2e-tests` (~5 sentences) ships 10 phases plus three load-bearing claims plus complex test-infrastructure framing; `audit-route` (~6 sentences) ships six phases plus a nine-phase pipeline architecture; `manual-worktrees-and-parallel-mode-removal` (~5 sentences) ships five phases plus phase-by-phase breakdown. This spec ships ten implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 7.7) plus three load-bearing claims plus one architectural-anchor lesson plus two post-reopen carve-outs, so 4–5 sentences is appropriate. 1–3 sentences is too sparse (drops a claim or both carve-outs); 7+ sentences over-richens (calibration drift).

### Scope-containment

Verify exactly two files modified per Phase A criterion 7. Any third file modification is a Critical scope-containment finding.

### Predecessor-handoff coherence

Read the Phase 7.7 review's Executive Summary and the Recommendation. The summary's framing of the Phase 7.7 carve-outs should align with how the Phase 7.7 review characterised those carve-outs (UI parity refactor; content-type preview gap closure; no-op regression triage for accordion border-b-0).

Read the original full-spec review's Executive Summary and the Recommendation. The summary's framing of the eight original phases (1, 2, 3, 4, 5, 6, 7, 7.5) should align with how the full-spec review characterised the spec's outcome. Misalignment is a Medium finding.

If `follow-up.md` exists, the re-closure summary must NOT reference deferrals (those belong to the successor spec, not this spec's re-closure record). A summary that names deferred items is a Medium finding.

### Sequencing pre-check honoured

If the generator halted on the sequencing pre-check (ifm-7.7-review not passed OR reviews/phase-7.7-review.md missing OR the completed.yaml NOTE comment already absent), the handoff records the halt as out-of-scope blocker per the `out-of-scope-validation` lesson. The verdict in this case is `fail` (the task could not perform re-closure bookkeeping); document the halt evidence in the evaluator handoff.

## What you do NOT do

- You do NOT modify any source code.
- You do NOT commit. The orchestrator owns commits.
- You do NOT modify the generator's output (the two YAML files). If a finding requires a fix, the verdict is `fail` and the generator re-runs.
- You do NOT re-run the canonical validation gates (type-check, lint, test, build) — they do not apply to a markdown/YAML re-closure task.
- You do NOT dispatch Playwright suites — re-closure bookkeeping does not exercise the spec's runtime.
- You do NOT re-dispatch the full-spec review or audit the spec's Assumption Validation Log. Those were completed once at the original closure time and are preserved.

## Output Format

Return the evaluation result via `handoffs/evaluator-result-1.md` per the canonical evaluator-result handoff shape. Include:

1. **Verdict**: `pass` | `fail`
2. **Phase 1 (YAML parse verification)**: pass / fail per file
3. **Phase A — Two-Pass Acceptance Audit**: per-criterion Pass 1 / Pass 2 verdicts; any boilerplate Pass 1 / mismatch findings
4. **Phase Po — Skipped**: brief rationale (project-bound deliverable per the per-section skip pattern)
5. **Phase B — Qualitative Review**: schema consistency / summary faithfulness / length calibration / scope-containment / predecessor-handoff coherence / sequencing pre-check verdicts
6. **Findings**: any Critical / High / Medium / Low items with concrete evidence (file paths, line numbers, quoted text, command outputs)
7. **Verbatim error capture** for any failure: do NOT paraphrase YAML parse errors or git diff output; quote them.

After producing the evaluation result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (multi-handoff loading; NOTE comment removal verification via post-edit rg; schema-parity comparison across multiple completed.yaml entries; carve-out coverage verification in summary prose). Do not describe what you found — that belongs in the evaluator handoff.

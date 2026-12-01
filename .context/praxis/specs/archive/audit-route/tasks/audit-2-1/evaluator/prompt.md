# Evaluator: audit-2-1 — Base Audit-Pipeline YAML + Composition-Diagram First Update

You are the evaluator for `audit-2-1`. The generator authored `.context/praxis/templates/base/audit-pipeline.yaml` (new file) and appended a fourth entry to the Pipeline Types section of `.context/praxis/templates/composition-diagram.md`. Your role is to confirm the pipeline YAML's step set matches the spec's nine-phase semantics, the field shape matches the three existing base pipelines, and the composition-diagram edit landed in the right place without touching other sections.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The phase set, search-tool discipline, fast-path, keyword-grep semantics rubric, verdict rules, and process-reflection requirements from the base template apply verbatim.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Validations and Phase Set

`validations: [lint]`. Phase set:

- **Phase 1 (Mechanical Checks)** — partial: `npm run lint` only
- **Phase S** — Structural Verification (always ON)
- **Phase P** — Pattern-Parity (always ON; the load-bearing phase for the YAML field shape)
- **Phase Po** — Portability Grep (SKIPPED with documented rationale below)
- **Phase Q** — Qualitative Review (always ON; includes the composition-diagram coherence sub-step)
- **Phase A** — Two-Pass Acceptance Audit (ON — `cross-source-schema-parity` is prescribed and the deliverable has an enumerable contract: 9 step IDs, 2 `type: human` steps, 1 orchestrator-only step, 1 composition-diagram entry)
- **Phase C** — Source-Citation Spot-Check (OFF — no `spec-assumption-verification` prescribed)

## Phase 1 — Mechanical Checks (Lint Only)

Run `npm run lint`, capture output verbatim. Lint failures are never out-of-scope: per `test-failures-never-out-of-scope`, either the generator broke lint (fix in scope) or the baseline was already broken (escalate as blocker). Do not pass with a "baseline failing but not our diff" caveat.

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Note: YAML files under `.context/praxis/templates/base/` are typically not under the project's eslint scope, so lint will pass even if the YAML has issues. The structural and pattern-parity phases below are the actual gates for YAML correctness.

## Phase S — Structural Verification

1. Confirm both deliverable paths exist:

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/audit-pipeline.yaml .context/praxis/templates/composition-diagram.md
   ```

   Both files must exist. Missing audit-pipeline.yaml = structural failure.

2. Count the pipeline steps in audit-pipeline.yaml:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Expected: `9`. A different integer is a structural failure.

3. List the step IDs in order:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Expected order (verbatim grep — absence or reorder is a finding): `baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`. Different ordering or different IDs = structural failure (this is the cross-source-schema-parity grep — see Phase P for the deeper check).

4. Confirm the `type: human` count:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -nF 'type: human' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Expected: 2 matches, one within the `step2-decision` block and one within the `synthesis-review` block. A different count is a finding.

5. Confirm the orchestrator-only baseline step has no `model:` field:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n -A 8 '^  - step: baseline' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   The matched block must NOT contain a `model:` line. (Whatever marker the generator chose — `type: orchestrator`, a comment, or absence-of-model — should make the no-subagent-dispatch shape obvious to a reader.) `model: sonnet` or `model: haiku` on the baseline step = structural failure.

6. Confirm the composition-diagram.md edit landed in the Pipeline Types section:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -nF '**Audit pipeline**' .context/praxis/templates/composition-diagram.md
   ```

   Expected: 1 match. Capture the line number. Then:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/composition-diagram.md | head -10
   ```

   Confirm the `**Audit pipeline**` line falls between `## Pipeline Types` and `## Generator Templates`. If it falls outside the Pipeline Types section = structural failure.

7. Run `git status` and `git diff --stat`:

   ```bash
   cd /data/projects/wp-component-editor/ && git status
   cd /data/projects/wp-component-editor/ && git diff --stat
   ```

   Modified/new files should be limited to: `.context/praxis/templates/base/audit-pipeline.yaml` (new), `.context/praxis/templates/composition-diagram.md` (edited), plus task-folder handoff/process-reflection bookkeeping. Source code files (`.ts`, `.tsx`, `.php`) MUST NOT appear. Any other markdown/YAML changes outside the deliverables = scope creep.

## Phase P — Pattern-Parity (Load-Bearing)

The pattern sources are the three existing base pipeline YAMLs.

1. **Agent-step field shape parity**: every agent step (recon, finder, verifier, vertical-synthesis, horizontal-synthesis, overview) must declare the same field set as standard-pipeline.yaml's generator step: `step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`.

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n -A 8 '^  - step: recon' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Confirm the recon block declares all seven fields. Repeat for finder, verifier, vertical-synthesis, horizontal-synthesis, overview. Missing fields = pattern-parity failure.

2. **`type: human` step shape parity**: the two human-decision steps (step2-decision, synthesis-review) must NOT declare `model:` (it would contradict review-pipeline.yaml's convention). They MUST declare `type: human` and a `prompt:` path.

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n -A 6 '^  - step: step2-decision' .context/praxis/templates/base/audit-pipeline.yaml
   cd /data/projects/wp-component-editor/ && rg -n -A 6 '^  - step: synthesis-review' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Each block must contain `type: human` and `prompt:`; neither block may contain `model:`. Violation = pattern-parity failure.

3. **`step:` key convention parity**: audit-pipeline.yaml uses the `step:` key (matching standard-pipeline.yaml and evaluator-first-pipeline.yaml), not review-pipeline.yaml's `id:`/`name:` keys. Confirm via the Phase S step 2 grep — if any step entry uses `id:` instead of `step:`, that is a parity failure.

4. **Composition-diagram entry shape parity**: the new `**Audit pipeline**` entry mirrors the three existing entries in the Pipeline Types section.

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n -B 1 -A 4 '\*\*(Standard|Review|Evaluator-first|Audit) pipeline\*\*' .context/praxis/templates/composition-diagram.md
   ```

   Each entry should match the bold-and-parens opening shape: `**<Name>** (`base/<filename>.yaml`) — <first sentence>`. Word counts should be comparable (the audit-pipeline entry's word count within 30–80, matching the existing entries' density). Significant divergence = pattern-parity finding.

5. **Pipeline Types section opening sentence count**: the section opening previously said "Three pipeline types cover the range of tasks in this system". After this task's edit, it should say "Four pipeline types cover the range of tasks in this system" (or the generator's chosen rewording that updates the count).

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n 'pipeline types cover' .context/praxis/templates/composition-diagram.md
   ```

   If the opening still says "Three pipeline types", that's a content-drift finding — the count is reader-facing and silently wrong.

## Phase Po — Skipped

**What the deliverable is**: `.context/praxis/templates/base/audit-pipeline.yaml` (new pipeline-shape definition) and the appended Pipeline Types entry in `.context/praxis/templates/composition-diagram.md`. Both files live under `.context/praxis/templates/` — praxis-framework infrastructure authored AT this project FOR this project's audit workflow.

**Why project-bound is the correct framing**: The audit-pipeline YAML's identifiers (step IDs, handoff path patterns, `{date}-{n}` placeholders) are praxis-framework vocabulary used by this project's `audit` route. They do not need to remain project-agnostic — the same audit route, run against another project that adopted praxis, would use the same template content unchanged. The composition-diagram.md entry is a peer of three existing project-bound entries.

**What the standard grep would surface**: References to `npm run`, project-relative paths under `.context/praxis/`, and the `wp-component-editor` working-directory path (if mentioned in YAML comments). These are praxis-framework identifiers (not portability leakage) or this project's identifiers in their natural authoring location.

**Why running the phase anyway would be worse than skipping**: The deliverable's identifiers are praxis-framework vocabulary; running a portability grep would surface dozens of expected hits and either flood the findings list or require an inverted-grep allowlist that effectively re-implements the grep in inverted form.

**Exemption claim**: This task is exempt from the `three-layered-portability-discipline` lesson per the project-bound framing established at e2e-4-1 and reapplied across audit-route Phase 1.

## Phase Q — Qualitative Review

1. Run `git diff` against composition-diagram.md to see the full edit:

   ```bash
   cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/composition-diagram.md
   ```

2. Read audit-pipeline.yaml in full and check:
   - **Top-of-file comment block**: an explanatory comment (under 30 lines) precedes the `pipeline:` key, naming what the pipeline does and the `{date}-{n}` placeholder convention. Missing or excessively long comment block = finding.
   - **Step ordering**: the nine steps appear in spec-prescribed order (baseline → recon → step2-decision → finder → verifier → vertical-synthesis → horizontal-synthesis → synthesis-review → overview). Any out-of-order placement = finding.
   - **Handoff path coherence**: handoff paths for fan-out steps use `{area}` and `{category}` placeholders consistently; the human-decision gates use `{date}-{n}/gates/{step-id}.md` shape; the baseline step's handoff is a directory (`baseline/`), not a single file. Inconsistent placeholders = finding.
   - **No fan-out encoding**: the YAML does NOT contain `parallel:`, `fan_out:`, `for_each:` or similar fields that would encode the per-area-per-category dispatch in YAML. Fan-out is SKILL prose's job. If fan-out is encoded structurally = finding.

3. Read the composition-diagram.md edit and check:
   - **Insertion point**: the new entry appears immediately after the evaluator-first-pipeline entry, before the `## Generator Templates` heading.
   - **Tone parity**: the new entry's prose density matches the existing three entries (technical, dense, single-paragraph, ~50–80 words).
   - **Distinguishing trait**: the new entry names what makes audit-pipeline distinct from the other three (the nine-step shape, the two human-decision gates, the parallel fan-out at finder/verifier/synthesis steps).
   - **No spillover**: the diff touches only the Pipeline Types section (and the opening sentence's count update). No Generator Templates entries, no Evaluator Templates entries, no Template Reference list edits. Any spillover = scope-creep finding.

4. Style adherence (from the base template's Phase Q checklist):
   - Project communication style: the new composition-diagram entry follows the catalogue's existing prose-density convention. The audit-pipeline.yaml's top-of-file comment uses the same dense, technical style as the existing base pipelines' comments.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `handoffs/generator-result-N.md` (latest iteration). Find the Acceptance Reasoning section. Confirm it contains both sub-blocks named in the generator prompt:

- **Sub-block 1**: audit-pipeline.yaml — line count, step count, `type: human` count, orchestrator-only step count, field set per step, step ID list verbatim
- **Sub-block 2**: composition-diagram.md edit — file path, edit shape, new entry line range, new entry word count, other sections untouched confirmation

A handoff missing either sub-block or summarising rather than enumerating = Pass 1 finding (handoff is boilerplate; the discipline failed at the generator side).

### Pass 2 — Independent verification

For each claim in the Acceptance Reasoning, independently verify against the file:

- **Line count of audit-pipeline.yaml**: `cd /data/projects/wp-component-editor/ && wc -l .context/praxis/templates/base/audit-pipeline.yaml` matches the handoff's claim.
- **Step count = 9**: confirmed in Phase S step 2.
- **`type: human` count = 2**: confirmed in Phase S step 4.
- **Orchestrator-only step (baseline) has no `model`**: confirmed in Phase S step 5.
- **Step ID list verbatim**: confirmed in Phase S step 3.
- **Field set per agent step**: confirmed in Phase P step 1.
- **Composition-diagram entry word count**: count the words in the new entry; compare against the handoff's claim. If different by more than ±5 = finding.
- **Other sections untouched**: `git diff --stat` confirms only `composition-diagram.md` and the new YAML file were touched.

Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

### Schema-Parity Claim Verification

Run the cross-source grep prescribed in the generator prompt:

```bash
cd /data/projects/wp-component-editor/ && rg -nF -e 'step: baseline' -e 'step: recon' -e 'step: step2-decision' -e 'step: finder' -e 'step: verifier' -e 'step: vertical-synthesis' -e 'step: horizontal-synthesis' -e 'step: synthesis-review' -e 'step: overview' .context/praxis/templates/base/audit-pipeline.yaml
```

Each of the nine step IDs must return ≥1 match. A missing match = schema-parity failure.

Then cross-check each step ID appears in `spec.md` § Architecture Overview's phase definitions (as a phase name; the spec uses the prose form "Phase 1 — Recon" rather than the kebab-case ID, so check that the kebab-case derivation is consistent with the prose):

| YAML step ID | Spec phase name (prose) |
|---|---|
| `baseline` | "Phase 0 — Deterministic baseline" |
| `recon` | "Phase 1 — Recon" |
| `step2-decision` | "Phase 2 — Step-2 human-decision gate" |
| `finder` | "Phase 3 — Finder wave" |
| `verifier` | "Phase 4 — Verifier pass" |
| `vertical-synthesis` | "Phase 5 — Vertical synthesis" |
| `horizontal-synthesis` | "Phase 6 — Horizontal synthesis" |
| `synthesis-review` | "Phase 7 — Synthesis-review human-decision gate" |
| `overview` | "Phase 8 — Overview" |

Any kebab-case ID that does not derive consistently from the prose phase name = schema-parity failure.

## Verdict Rules

Follow the base template's verdict rules:

| Condition | Verdict |
|---|---|
| All run phases pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Output Format

Write the evaluator result to `handoffs/evaluator-result-N.md` using `.context/praxis/templates/handoff/evaluator-result.md`. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per the base template.

# Evaluator: audit-2-2 — Five Agent-Prompt Generator Templates

You are the evaluator for `audit-2-2`. The generator authored five markdown files under `.context/praxis/templates/generator/` (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`). Your role is to verify cross-template schema parity (eight H2 set, verbatim inheritance sentence, verbatim Working Directory section, verbatim opening sentence of No-Fix Discipline, verbatim Process Reflection section), confirm each template names the correct step ID from audit-pipeline.yaml, and confirm the four research-04 anti-patterns appear in each `## Do NOT` section.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The phase set, search-tool discipline, fast-path, keyword-grep semantics rubric, verdict rules, and process-reflection requirements from the base template apply verbatim.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Validations and Phase Set

`validations: [lint]`. Phase set:

- **Phase 1 (Mechanical Checks)** — partial: `npm run lint` only
- **Phase S** — Structural Verification (always ON)
- **Phase P** — Pattern-Parity (always ON; the load-bearing phase for cross-template schema parity)
- **Phase Po** — Portability Grep (SKIPPED with documented rationale)
- **Phase Q** — Qualitative Review (always ON; agent-specific content quality check)
- **Phase A** — Two-Pass Acceptance Audit (ON — `cross-source-schema-parity` prescribed; enumerable contract is 5 files × 8 H2s × inheritance sentence × step ID × handoff path × 4 anti-patterns)
- **Phase C** — Source-Citation Spot-Check (OFF — no `spec-assumption-verification` prescribed)

## Phase 1 — Mechanical Checks (Lint Only)

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Lint failures are never out-of-scope. Files under `.context/praxis/templates/generator/` may or may not be in eslint scope, but run regardless.

## Phase S — Structural Verification

1. Confirm the five new files exist:

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   All five must exist. Missing any = structural failure.

2. Confirm NO extra audit-* files were created beyond these five (audit-overview.md is audit-2-3's deliverable):

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-*.md
   ```

   Expected: the five new files plus pre-existing `audit.md`, `audit-driven-coordinated-fix.md`, `audit-procedure-template.md`. If `audit-overview.md` appears, audit-2-2 went out of scope; that's a finding.

3. Confirm the eight H2 sections are present in each file (Pattern-Parity Phase P does the ordering check; here we just count):

   ```bash
   cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal; do echo "=== $f ==="; rg -c '^## ' .context/praxis/templates/generator/$f.md; done
   ```

   Expected: `8` for each of the five files. A different count is a structural failure.

4. Confirm the inheritance sentence appears in each file:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -cF 'inherits from' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each file must have ≥1 hit. Zero hits = structural failure.

5. Confirm each template references its step ID from audit-pipeline.yaml:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -lF 'recon' .context/praxis/templates/generator/audit-recon.md
   cd /data/projects/wp-component-editor/ && rg -lF 'finder' .context/praxis/templates/generator/audit-finder.md
   cd /data/projects/wp-component-editor/ && rg -lF 'verifier' .context/praxis/templates/generator/audit-verifier.md
   cd /data/projects/wp-component-editor/ && rg -lF 'vertical-synthesis' .context/praxis/templates/generator/audit-synthesis-vertical.md
   cd /data/projects/wp-component-editor/ && rg -lF 'horizontal-synthesis' .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each must return the file path (meaning ≥1 match). Zero matches = step ID mismatch finding.

6. Run `git status`. Modified/new files should be limited to the five deliverables + handoff artefacts. Source code files MUST NOT appear.

## Phase P — Pattern-Parity (Load-Bearing)

The pattern source is shared across the five templates — they're meant to be byte-identical on the cross-template-parity surface (eight H2s, verbatim Working Directory, etc.).

1. **H2 ordering parity** (verbatim grep — absence or reorder is a finding): for each new file, the H2 ordering must be `## Your Task` / `## Inputs You Read` / `## Working Directory` / `## How to Work` / `## The No-Fix Discipline` / `## Output Format` / `## Do NOT` / `## Process Reflection`.

   ```bash
   cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal; do echo "=== $f ==="; rg -n '^## ' .context/praxis/templates/generator/$f.md | awk -F: '{print $NF}'; done
   ```

   The H2 listing must be identical across all five files, in this exact order. Different ordering between files = parity failure.

2. **Verbatim Working Directory section**: each template's `## Working Directory` section body should contain the verbatim sentence "All file operations are relative to the audit's working directory: `audit/{date}-{n}/`":

   ```bash
   cd /data/projects/wp-component-editor/ && rg -cF 'All file operations are relative to the audit' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each file: ≥1 hit. Zero hits in any file = parity failure.

3. **Verbatim opening sentence of No-Fix Discipline**: each template should contain `**You MUST NOT fix anything you find during this audit.**`:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -cF 'You MUST NOT fix anything you find during this audit' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each file: ≥1 hit.

4. **Verbatim Process Reflection section**: each template should reference `handoffs/process-reflection-generator.md`:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -cF 'handoffs/process-reflection-generator.md' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each file: ≥1 hit.

5. **Step ID confirmation against audit-pipeline.yaml**:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -nF -e 'step: recon' -e 'step: finder' -e 'step: verifier' -e 'step: vertical-synthesis' -e 'step: horizontal-synthesis' .context/praxis/templates/base/audit-pipeline.yaml
   ```

   Each step ID must return ≥1 match in audit-pipeline.yaml. If any are missing, audit-2-1's deliverable is incomplete (escalate as blocker — audit-2-2 cannot be approved against an incomplete predecessor).

6. **Handoff path pattern parity**: each fan-out template (finder, verifier, synthesis-vertical, synthesis-horizontal) references the canonical handoff path pattern in its `## Output Format` section. Confirm the patterns appear:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -F 'areas/{area}/handoffs/finder-{category}.md' .context/praxis/templates/generator/audit-finder.md
   cd /data/projects/wp-component-editor/ && rg -F 'areas/{area}/handoffs/verifier-{category}.md' .context/praxis/templates/generator/audit-verifier.md
   cd /data/projects/wp-component-editor/ && rg -F 'syntheses/vertical/{area}.md' .context/praxis/templates/generator/audit-synthesis-vertical.md
   cd /data/projects/wp-component-editor/ && rg -F 'syntheses/horizontal/{category}.md' .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   Each must return ≥1 hit. If the live audit-pipeline.yaml uses different path patterns (the generator should have noted this in the handoff per the live-files-win override), confirm against the live YAML's `handoff:` fields.

## Phase Po — Skipped

**What the deliverable is**: Five new generator-template files under `.context/praxis/templates/generator/` — praxis-framework infrastructure authored AT this project FOR this project's audit route.

**Why project-bound is the correct framing**: The five templates are praxis-framework generator prompts; their identifiers (step IDs, handoff path patterns, references to catalogue files) are framework vocabulary. Another project that adopted praxis would use these templates unchanged.

**What the standard grep would surface**: References to `npm run`, project paths under `.context/praxis/`, and possibly the `wp-component-editor` working-directory path in the templates' Working Directory examples. These are framework identifiers or this project's authoring-context identifiers, not portability leakage.

**Why running the phase anyway would be worse than skipping**: Floods findings with expected hits.

**Exemption claim**: This task is exempt from `three-layered-portability-discipline` per the project-bound framing established at e2e-4-1 and reapplied across audit-route Phase 1.

## Phase Q — Qualitative Review

1. Run `git diff` and read each template in full:

   ```bash
   cd /data/projects/wp-component-editor/ && git status
   cd /data/projects/wp-component-editor/ && wc -l .context/praxis/templates/generator/audit-*.md
   ```

2. For each of the five templates, check agent-specific content quality:

   **audit-recon.md**:
   - Names "recon" step verbatim in opening paragraph
   - `## Inputs You Read` names baseline outputs + source sample (the agent's discretion on sample size)
   - `## Output Format` names two files: `audit/{date}-{n}/recon-plan.yaml` AND `audit/{date}-{n}/recon-plan.md`
   - `## Do NOT` includes "don't read the entire codebase" or similar guardrail

   **audit-finder.md**:
   - Names "finder" step verbatim
   - `## Inputs You Read` names the catalogue entry's four required sections by name (`## Deterministic pre-filter`, `## Prompt fragment`, `## Do NOT flag`, `## Exemplar findings`)
   - `## Output Format` references `templates/handoff/audit-finding.md` (forward dependency — audit-2-3) OR summarises the finding format inline; either is acceptable
   - `## Do NOT` includes the four research-04 anti-patterns: null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps. Confirm:

     ```bash
     cd /data/projects/wp-component-editor/ && rg -iF -e 'null-finding' -e 'speculative' -e 'mandate' -e 'whole-area' .context/praxis/templates/generator/audit-finder.md
     ```

     The four anti-patterns may be paraphrased (the bullets describe the discipline; the labels are search-aids). If fewer than four anti-patterns are addressed, that's a finding.

   **audit-verifier.md**:
   - Names "verifier" step verbatim
   - `## Inputs You Read` names ONE finder's findings file + cited evidence; not multiple files
   - Names the three verdict values: `verified`, `contradicted`, `uncertain`
   - `## Do NOT` includes "don't add new findings (verification only)" or similar

   **audit-synthesis-vertical.md**:
   - Names "vertical-synthesis" step verbatim
   - `## Inputs You Read` names the area's verifier outputs across all categories (NOT raw findings)
   - `## Do NOT` includes "don't read raw findings" or "don't read other areas' verifier output"

   **audit-synthesis-horizontal.md**:
   - Names "horizontal-synthesis" step verbatim
   - `## Inputs You Read` names ONLY the relevant sections of vertical syntheses (NOT raw findings, NOT verifier output, NOT other categories' horizontal syntheses)
   - `## Do NOT` includes "don't read raw findings or verifier output" — the map-then-map-then-reduce discipline

3. Check the templates' line counts are within budget (100–220 lines):

   ```bash
   cd /data/projects/wp-component-editor/ && wc -l .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   - 100–180 lines: in budget
   - 181–220 lines: soft warning, not a finding
   - 221+ lines: structural finding — the template is over-budget and should be split or trimmed

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `handoffs/generator-result-N.md` (latest iteration). Find the Acceptance Reasoning section. Confirm it contains:

- **Five per-file sub-blocks**, one for each template (audit-recon.md / audit-finder.md / audit-verifier.md / audit-synthesis-vertical.md / audit-synthesis-horizontal.md). Each sub-block names: file path, line count, eight H2s with line numbers, inheritance sentence presence, step ID match, handoff path pattern match (for fan-out templates), `## Do NOT` bullet count with the four research-04 anti-patterns named.
- **Schema Parity Claim sub-block** — explicit statement that all five templates carry byte-identical eight-H2 ordering, verbatim inheritance sentence, verbatim Working Directory, verbatim opening sentence of No-Fix Discipline, verbatim Process Reflection. Cite the grep commands prescribed in the generator prompt.

A handoff missing the per-file sub-blocks or summarising instead of enumerating = Pass 1 finding (handoff is boilerplate).

### Pass 2 — Independent verification

For each claim in the Acceptance Reasoning, independently verify against the files:

- **Line counts**: `wc -l` each file; match against the handoff's claim.
- **H2 ordering**: confirmed in Phase P step 1.
- **Inheritance sentence**: confirmed in Phase S step 4.
- **Step IDs**: confirmed in Phase S step 5.
- **Handoff path patterns**: confirmed in Phase P step 6.
- **Four anti-patterns per file**: confirmed in Phase Q step 2's audit-finder grep. Spot-check the other four templates' `## Do NOT` sections by reading them.

Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

## Verdict Rules

Per the base template:

| Condition | Verdict |
|---|---|
| All run phases pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Output Format

Write `handoffs/evaluator-result-N.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Write `handoffs/process-reflection-evaluator.md` per the base template.

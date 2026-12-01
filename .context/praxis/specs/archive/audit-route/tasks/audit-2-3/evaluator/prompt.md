# Evaluator: audit-2-3 — Overview Template + Handoff Template + Two Decision Templates + Composition-Diagram Second Edit

You are the evaluator for `audit-2-3`. The generator authored four new template files across three template categories (generator, handoff, review) and performed the second composition-diagram.md edit of Phase 2. Your role is to verify the audit-overview.md mirrors audit-2-2's eight-H2 schema AND the phase-review three-section spine byte-for-byte; verify audit-finding.md follows generator-result.md's YAML+frontmatter shape; verify the two human-decision templates follow human-decision.md's three-gate structure (three-gate for step2-decision; single-decision for synthesis-review); verify the composition-diagram edit landed in the right places without touching other sections.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The phase set, search-tool discipline, fast-path, keyword-grep semantics rubric, verdict rules, and process-reflection requirements from the base template apply verbatim.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Validations and Phase Set

`validations: [lint]`. Phase set:

- **Phase 1 (Mechanical Checks)** — partial: `npm run lint` only
- **Phase S** — Structural Verification (always ON)
- **Phase P** — Pattern-Parity (always ON; load-bearing for the four template shapes)
- **Phase Po** — Portability Grep (SKIPPED with documented rationale)
- **Phase Q** — Qualitative Review (always ON; verifies three-section spine byte-identity and composition-diagram coherence)
- **Phase A** — Two-Pass Acceptance Audit (ON — `handoff-runtime-read` and `cross-source-schema-parity` are both prescribed; enumerable contract is 4 files + 1 multi-surface edit + N composition-diagram entries)
- **Phase C** — Source-Citation Spot-Check (OFF)

## Phase 1 — Mechanical Checks (Lint Only)

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Lint failures are never out-of-scope.

## Phase S — Structural Verification

1. Confirm the four new files exist:

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/handoff/audit-finding.md .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md
   ```

   All four must exist. Missing any = structural failure.

2. Confirm the six audit-* generator templates are now present (audit-2-2's five plus this task's audit-overview):

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md .context/praxis/templates/generator/audit-overview.md
   ```

   All six must exist.

3. audit-overview.md H2 count and ordering (audit-2-2 cross-template parity):

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^## ' .context/praxis/templates/generator/audit-overview.md
   ```

   Expected: `8` (matching audit-2-2's five templates).

   ```bash
   cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/generator/audit-overview.md
   ```

   Expected order: `## Your Task` / `## Inputs You Read` / `## Working Directory` / `## How to Work` / `## The No-Fix Discipline` / `## Output Format` / `## Do NOT` / `## Process Reflection`. Different ordering = structural failure.

4. audit-step2-decision.md decision count:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^## Decision' .context/praxis/templates/review/audit-step2-decision.md
   ```

   Expected: `3`. A different count is a structural failure.

5. audit-synthesis-review-decision.md decision count:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^## Decision' .context/praxis/templates/review/audit-synthesis-review-decision.md
   ```

   Expected: `1` (single-decision gate). If the generator chose a different heading style (e.g., no `## Decision N:` heading), confirm via direct read that there's one decision point and only one.

6. composition-diagram.md new subsection counts:

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^### generator/audit-' .context/praxis/templates/composition-diagram.md
   ```

   Expected: `6` (audit-recon + audit-finder + audit-verifier + audit-synthesis-vertical + audit-synthesis-horizontal + audit-overview).

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^### review/audit-' .context/praxis/templates/composition-diagram.md
   ```

   Expected: `2` (audit-step2-decision + audit-synthesis-review-decision).

   ```bash
   cd /data/projects/wp-component-editor/ && rg -c '^### handoff/audit-finding' .context/praxis/templates/composition-diagram.md
   ```

   Expected: `1`.

7. Run `git status` and `git diff --stat`:

   ```bash
   cd /data/projects/wp-component-editor/ && git status
   cd /data/projects/wp-component-editor/ && git diff --stat
   ```

   Modified/new files should be: the four new template files, composition-diagram.md (modified), plus task-folder handoffs. Source code files MUST NOT appear.

## Phase P — Pattern-Parity (Load-Bearing)

Four distinct pattern sources for the four new files; each has its own parity check.

### audit-overview.md against audit-2-2's eight-H2 schema

```bash
cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal audit-overview; do echo "=== $f ==="; rg -n '^## ' .context/praxis/templates/generator/$f.md | awk -F: '{print $NF}'; done
```

All six should list the same eight H2s in the same order. audit-overview.md's H2 list must match the other five exactly.

```bash
cd /data/projects/wp-component-editor/ && rg -cF 'inherits from' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -cF 'You MUST NOT fix anything you find during this audit' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -cF 'handoffs/process-reflection-generator.md' .context/praxis/templates/generator/audit-overview.md
```

Each must return `1` (one hit). Missing any = parity failure.

### audit-overview.md against phase-review.md three-section spine (verbatim grep)

```bash
cd /data/projects/wp-component-editor/ && rg -F '## Section 1: Code Findings' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 2: Lesson Recommendations' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Section 3: Template Catalogue Recommendations' .context/praxis/templates/generator/audit-overview.md
cd /data/projects/wp-component-editor/ && rg -F '## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK' .context/praxis/templates/generator/audit-overview.md
```

Each must return ≥1 hit. The four headings appear verbatim (likely in the template's `## Output Format` section as the deliverable's prescribed shape). Drift in any of the four = parity failure (breaks the downstream review-fix section parser contract).

### audit-finding.md against generator-result.md shape

Read both files. audit-finding.md should:
- Have YAML frontmatter delimiters (`---`)
- Have a body containing a `findings:` YAML list (or equivalent structure)
- Have explanatory prose around the YAML naming what each finding field means
- Reference the spec's finding format field set: `finding_id`, `file`, `line` (optional), `category`, `severity`, `confidence`, `evidence`, `what`, `why`, `suggested_direction`, `tags`, `verifier_status`, `verifier_notes`

```bash
cd /data/projects/wp-component-editor/ && rg -c '^---$' .context/praxis/templates/handoff/audit-finding.md
cd /data/projects/wp-component-editor/ && rg -F -e 'finding_id' -e 'category' -e 'severity' -e 'confidence' -e 'verifier_status' .context/praxis/templates/handoff/audit-finding.md
```

Frontmatter delimiter count ≥ 2 (at least one frontmatter pair). All five field names from the grep must appear; missing any is a parity failure.

### audit-step2-decision.md against human-decision.md three-gate shape

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/review/audit-step2-decision.md
cd /data/projects/wp-component-editor/ && rg -n '^### Options' .context/praxis/templates/review/audit-step2-decision.md
cd /data/projects/wp-component-editor/ && rg -n '^### Response Format' .context/praxis/templates/review/audit-step2-decision.md
```

Expected: three `## Decision <N>: <Title>` H2s (Areas / Categories / Effort estimates); three `### Options` H3s (one per decision); three `### Response Format` H3s. The structure mirrors human-decision.md's per-decision section verbatim (Options + Response Format clause).

### audit-synthesis-review-decision.md against human-decision.md single-decision shape

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## ' .context/praxis/templates/review/audit-synthesis-review-decision.md
```

Expected: one `## Decision <N>: <Title>` H2 (or analogous heading). One `### Options` H3. One `### Response Format` H3.

## Phase Po — Skipped

**What the deliverable is**: four new template files under `.context/praxis/templates/` (generator + handoff + review) plus an edit to `.context/praxis/templates/composition-diagram.md`. All under praxis-framework infrastructure.

**Why project-bound is the correct framing**: praxis-framework content authored AT this project FOR this project's audit-route workflow. Identifiers, path references, and CLI examples are framework vocabulary.

**What the standard grep would surface**: `.context/praxis/`, project paths, framework identifiers — expected, not portability leakage.

**Why running the phase anyway would be worse than skipping**: Floods findings.

**Exemption claim**: This task is exempt from `three-layered-portability-discipline` per the project-bound framing established at e2e-4-1 and reapplied across audit-route Phase 1 and Phase 2.

## Phase Q — Qualitative Review

1. **Composition-diagram edit coherence**: read `git diff .context/praxis/templates/composition-diagram.md` in full.

   ```bash
   cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/composition-diagram.md
   ```

   Check:
   - **Six generator subsections** land after `### generator/playwright-deliberate-regression-audit.md` (read the diff context to confirm placement).
   - **Handoff Templates section** exists with `### handoff/audit-finding.md` as a subsection — either the section was created (paired with a brief preamble paragraph) or appended to an existing section.
   - **Review Templates section** exists with `### review/audit-step2-decision.md` and `### review/audit-synthesis-review-decision.md` as subsections.
   - **Template Reference list** at the bottom (if present): contains entries for the 10 new templates listed in the generator prompt. If the list is absent, confirm in the handoff's deviation note.
   - **No spillover edits** — only Generator/Handoff/Review/Template-Reference sections touched. Pipeline Types, Evaluator Templates, and the catalogue's opening philosophy preamble are untouched. (audit-2-1 already touched Pipeline Types; this task does not touch it again.)
   - **Prose density parity** — the six new generator subsections match the surrounding entries' density (the existing ones average ~30–50 lines per subsection); the two new review subsections match the surrounding density.

2. **audit-overview.md qualitative**: read the file. Check:
   - Opening paragraph names the `overview` step and the Phase 8 mapping.
   - `## Inputs You Read` names ONLY synthesis files (vertical + horizontal); does NOT name raw findings or verifier output.
   - `## Output Format` quotes the three-section spine byte-for-byte (verified via Phase P grep above) and adds the four severity H3s under Section 1.
   - `## Do NOT` includes the four research-04 anti-patterns + overview-specific additions (don't enumerate every finding in Section 1; don't read raw findings).

3. **audit-finding.md qualitative**: read the file. Check:
   - Frontmatter declares dispatch metadata (agent_id, role, area, category, status, timestamp) — or close approximations.
   - Body shows the finding schema with explanatory prose around each field.
   - Empty-result case documented (when pre-filter returns zero candidates: `findings: []` with a notes entry).
   - The template is read by both the finder (writes this format) and the verifier (annotates this format with `verifier_status` / `verifier_notes`).

4. **audit-step2-decision.md qualitative**: read the file. Check:
   - Opening preamble names the orchestrator's main-thread dialogue framing.
   - Decision 1: Areas — APPROVE / MODIFY (with sub-options for split/merge/rescope) / CANCEL.
   - Decision 2: Categories — APPROVE / MODIFY (add/remove) / CANCEL.
   - Decision 3: Effort estimates — APPROVE / ADJUST / CANCEL.
   - References the canonical handoff path `audit/{date}-{n}/gates/step2-decision.md`.

5. **audit-synthesis-review-decision.md qualitative**: read the file. Check:
   - Opening preamble names the Phase 7 gate's default-on-for-v1 framing.
   - One decision: PROCEED / REQUEST_REVISION / CANCEL.
   - References the canonical handoff path `audit/{date}-{n}/gates/synthesis-review.md`.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's handoff at `handoffs/generator-result-N.md` (latest iteration). Find the Acceptance Reasoning section. Confirm it contains the five sub-blocks:

- audit-overview.md (line count, inheritance sentence, eight H2 list, three-section-spine grep results, step ID match)
- audit-finding.md (line count, frontmatter delimiter count, finding format field set)
- audit-step2-decision.md (line count, three-gate structure, step ID match, handoff path match)
- audit-synthesis-review-decision.md (line count, single-decision structure, step ID match, handoff path match)
- composition-diagram.md second edit (six generator subsections location; handoff/review section coverage; Template Reference list updates or no-op note; other-sections-untouched confirmation; handoff-runtime-read application)

A handoff missing any sub-block or summarising = Pass 1 finding.

### Pass 2 — Independent verification

For each claim, verify against the files:

- **Line counts**: `wc -l` each file
- **H2 ordering of audit-overview.md**: Phase P step "audit-overview against audit-2-2"
- **Three-section spine grep results**: Phase P step "audit-overview against phase-review.md"
- **Frontmatter delimiters in audit-finding.md**: Phase P step "audit-finding"
- **Three-gate structure of audit-step2-decision.md**: Phase P step
- **Single-decision structure of audit-synthesis-review-decision.md**: Phase P step
- **Six generator subsections in composition-diagram.md**: Phase S step 6
- **Two review subsections**: Phase S step 6
- **One handoff subsection**: Phase S step 6
- **Template Reference list state**: confirm via direct read of the live file's bottom section

### handoff-runtime-read application verification

Spot-check whether the generator actually re-read composition-diagram.md before each Edit. Read the generator's process-reflection at `handoffs/process-reflection-generator.md` — the generator should have flagged that line numbers shifted between authoring of the six generator subsections (Surface A) and the handoff/review subsections (Surfaces B/C). If the process reflection is silent on this, the discipline may have been skipped (still acceptable if the edits landed correctly, but the lesson application is process-shallow).

## Verdict Rules

Per the base template:

| Condition | Verdict |
|---|---|
| All run phases pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Output Format

Write `handoffs/evaluator-result-N.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Write `handoffs/process-reflection-evaluator.md` per the base template.

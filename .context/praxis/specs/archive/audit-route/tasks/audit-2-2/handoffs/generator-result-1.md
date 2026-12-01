# Generator Result — audit-2-2

## What was implemented

Created five new agent-prompt generator template files under `.context/praxis/templates/generator/`: `audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, and `audit-synthesis-horizontal.md`. Each file carries an identical eight-H2 schema (`## Your Task` / `## Inputs You Read` / `## Working Directory` / `## How to Work` / `## The No-Fix Discipline` / `## Output Format` / `## Do NOT` / `## Process Reflection`) constituting the cross-template schema-parity surface, with verbatim-identical `## Working Directory` bodies, verbatim-identical opening lines for `## The No-Fix Discipline`, and verbatim-identical `## Process Reflection` bodies. Each template inherits from `templates/generator/audit.md`, names its canonical step ID in the opening paragraph, and references the correct handoff path pattern from audit-pipeline.yaml in `## Output Format`.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-recon.md` — New file. Prompt for the `recon` step (Phase 1). Reads the deterministic baseline plus a representative source sample; produces `audit/{date}-{n}/recon-plan.yaml` and `audit/{date}-{n}/recon-plan.md`. 100 lines.
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-finder.md` — New file. Prompt for the `finder` step (Phase 3). Per-(area, category) dispatch; reads catalogue entry's four named sections (`## Deterministic pre-filter`, `## Prompt fragment`, `## Do NOT flag`, `## Exemplar findings`); writes `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`. 100 lines.
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-verifier.md` — New file. Prompt for the `verifier` step (Phase 4). Per-finder dispatch; re-runs pre-filter where available; marks each finding verified / contradicted / uncertain; writes `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`. 101 lines.
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-synthesis-vertical.md` — New file. Prompt for the `vertical-synthesis` step (Phase 5). Per-area dispatch; reads area's verifier outputs only (NOT raw finder output); writes `audit/{date}-{n}/syntheses/vertical/{area}.md`. 100 lines.
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-synthesis-horizontal.md` — New file. Prompt for the `horizontal-synthesis` step (Phase 6). Per-cross-cutting-category dispatch; reads relevant sections of vertical syntheses only (NEVER raw findings or verifier output); writes `audit/{date}-{n}/syntheses/horizontal/{category}.md`. 100 lines.

## Deviations

**audit-*.md glob count (pre-publish verification)**: The prompt states the `ls .context/praxis/templates/generator/audit-*.md` glob should list exactly five files. However, the live filesystem also contains `audit-driven-coordinated-fix.md` and `audit-procedure-template.md`, which match the `audit-*.md` pattern. The glob returns 7 files total (5 new + 2 pre-existing). The live-files-win override applies: the pre-existing files are correctly present and are not modified by this task. The file-count claim in the prompt reflects an authoring-time assumption that those two files would not match the glob; the live filesystem is the authoritative source. Noted here per the pre-publish verification discipline.

**`## Boundaries` as H3, not H2**: Added a `### Boundaries` subsection inside `## Process Reflection`'s predecessor section (`## Do NOT`) in each template to document each agent's operational limits (no sub-agent spawning; read-only inputs; no findings discovery; etc.). This content was placed as an H3 subsection, not an H2, to preserve the eight-H2 schema parity. Had it been authored as H2, it would have broken the parity contract.

**Forward reference for `templates/handoff/audit-finding.md`**: The `audit-finder.md` and `audit-verifier.md` templates reference `templates/handoff/audit-finding.md` by path in their `## Output Format` sections. This file does not yet exist (it is audit-2-3's deliverable). The inline finding-format YAML block in each template is the interim shape reference until audit-2-3 ships. Both templates include the sentence "See `templates/handoff/audit-finding.md` for the full finding schema (authored alongside this template by audit-2-3; the path is a forward reference that resolves when audit-2-3 ships)."

**Line count below nominal target for two files**: The target is 100-180 lines. Four files are at exactly 100 lines; one (audit-verifier.md) is at 101 lines. These are at the lower bound of the target range. Content is dense (all lines carry substantive prose; blank lines are used only for section separation and code block wrapping). No trimming was needed; files were expanded to reach the target.

## Coordination notes

The five new template files are referenced by `audit-pipeline.yaml` (audit-2-1's deliverable) as `generator/audit-recon.md`, `generator/audit-finder.md`, `generator/audit-verifier.md`, `generator/audit-synthesis-vertical.md`, `generator/audit-synthesis-horizontal.md`. All five files now exist at those paths; the pipeline YAML's `prompt:` fields resolve.

The `templates/handoff/audit-finding.md` path referenced in `audit-finder.md` and `audit-verifier.md` is a forward dependency on audit-2-3. Until that file lands, the inline YAML shape in those templates is the interim schema reference.

The `composition-diagram.md` audit-* entries for the five new templates are NOT written by this task — audit-2-3 inserts all six new audit-* generator entries (these five plus audit-overview.md) in one coordinated edit after the per-template files exist.

## Lessons applied

**cross-source-schema-parity** (weight 5, fundamental) — Applied as the primary design discipline across three layers:

1. **Schema-parity surface identification**: Enumerated the five schema-parity surfaces before authoring any file: the eight H2 section names (and canonical order), the inheritance sentence wording, the five step IDs from audit-pipeline.yaml, the four catalogue section names the finder reads by name, and the four handoff path patterns from audit-pipeline.yaml. Each surface was grepped against the live canonical source (audit-pipeline.yaml, predecessor handoffs, catalogue files) before writing.

2. **Canonical-source pinning**: Used audit-pipeline.yaml as the canonical source for step IDs and handoff paths. Verified against the live YAML, not only the predecessor-briefing's quoted text. Confirmed that the predecessor-briefing's quoted step IDs and handoff paths match the live file exactly (no live-files-win override was needed).

3. **Post-authoring confirmatory greps**: Ran `rg -c '^## '` per template (all returned 8); `rg -n '^## '` per template (confirmed canonical order in all five); `rg -cF 'inherits from'` across all five (all returned 1); `rg -nF 'areas/{area}/handoffs/finder-{category}.md'` in audit-finder.md (confirmed); `rg -nF 'areas/{area}/handoffs/verifier-{category}.md'` in audit-verifier.md (confirmed); `rg -nF 'syntheses/vertical/{area}.md'` in audit-synthesis-vertical.md (confirmed); `rg -nF 'syntheses/horizontal/{category}.md'` in audit-synthesis-horizontal.md (confirmed). All confirmatory greps passed.

## Acceptance Reasoning

### Sub-block 1 — `audit-recon.md`

- **File path**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-recon.md`
- **Line count**: 100 lines. Within the 100–180 target range.
- **Eight H2 sections in canonical order**:
  - `## Your Task` — line 5
  - `## Inputs You Read` — line 13
  - `## Working Directory` — line 22
  - `## How to Work` — line 26
  - `## The No-Fix Discipline` — line 42
  - `## Output Format` — line 46
  - `## Do NOT` — line 72
  - `## Process Reflection` — line 98
- **Inheritance sentence**: Present at line 3 — "This template **inherits from** `templates/generator/audit.md`." Verbatim wording confirmed.
- **Step ID reference**: `recon` appears in the opening paragraph at line 3: "powering the audit-pipeline's `recon` step (Phase 1 of `spec.md` § Architecture Overview)." Matches `step: recon` in audit-pipeline.yaml.
- **Handoff path**: `audit-recon.md` produces two named files (`recon-plan.yaml` and `recon-plan.md`), not a path pattern. Both are named in `## Your Task` and detailed in `## Output Format`. Matches audit-pipeline.yaml's `handoff: audit/{date}-{n}/recon-plan.yaml`.
- **`## Do NOT` bullet count**: 10 bullets. Includes the four research-04 anti-patterns: null-finding anxiety (bullet 5 — "Null-finding anxiety — proposing spurious areas to justify the audit"); speculative findings (bullet 6 — "do not record speculative areas whose only evidence is the agent's reasoning"); mandate-a-fix (bullet 7 — "do not include a `suggested_direction` or fix recipe in the reasoning field"); whole-area dumps (bullet 8 — "An area entry must name a specific path (directory or file glob)"). Plus 6 agent-specific additions.

### Sub-block 2 — `audit-finder.md`

- **File path**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-finder.md`
- **Line count**: 100 lines. Within the 100–180 target range.
- **Eight H2 sections in canonical order**:
  - `## Your Task` — line 5
  - `## Inputs You Read` — line 9
  - `## Working Directory` — line 20
  - `## How to Work` — line 24
  - `## The No-Fix Discipline` — line 34
  - `## Output Format` — line 38
  - `## Do NOT` — line 76
  - `## Process Reflection` — line 98
- **Inheritance sentence**: Present at line 3 — "This template **inherits from** `templates/generator/audit.md`." Verbatim wording confirmed.
- **Step ID reference**: `finder` appears in the opening paragraph at line 3: "powering the audit-pipeline's `finder` step (Phase 3 of `spec.md` § Architecture Overview)." Matches `step: finder` in audit-pipeline.yaml.
- **Handoff path**: `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` — in `## Your Task` (line 7), `## The No-Fix Discipline` (line 36), and `## Output Format` (line 40). Matches audit-pipeline.yaml's `handoff: audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`.
- **`## Do NOT` bullet count**: 7 bullets. Includes the four research-04 anti-patterns: null-finding anxiety (bullet 2 — "Null-finding anxiety — flagging something on a subjective basis rather than returning zero"); speculative findings (bullet 3 — "every finding must cite specific code... Reasoning-only findings without cited evidence are speculative"); mandate-a-fix (bullet 4 — "The `suggested_direction` field is a one-sentence hint, not a runbook. Mandate-a-fix over-commits the downstream fix phase"); whole-area dumps (bullet 5 — "Each finding has a specific file and line (or line range or cross-file reference). Whole-area observations... belong in the vertical synthesis layer"). Plus 3 agent-specific additions (Do NOT flag cases, read outside area, re-run baseline tools).

### Sub-block 3 — `audit-verifier.md`

- **File path**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-verifier.md`
- **Line count**: 101 lines. Within the 100–180 target range.
- **Eight H2 sections in canonical order**:
  - `## Your Task` — line 5
  - `## Inputs You Read` — line 11
  - `## Working Directory` — line 18
  - `## How to Work` — line 22
  - `## The No-Fix Discipline` — line 39
  - `## Output Format` — line 43
  - `## Do NOT` — line 76
  - `## Process Reflection` — line 99
- **Inheritance sentence**: Present at line 3 — "This template **inherits from** `templates/generator/audit.md`." Verbatim wording confirmed.
- **Step ID reference**: `verifier` appears in the opening paragraph at line 3: "powering the audit-pipeline's `verifier` step (Phase 4 of `spec.md` § Architecture Overview)." Matches `step: verifier` in audit-pipeline.yaml.
- **Handoff path**: `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — in `## Your Task` (line 7), `## The No-Fix Discipline` (line 41), and `## Output Format` (line 45). Matches audit-pipeline.yaml's `handoff: audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`.
- **`## Do NOT` bullet count**: 8 bullets. Includes the four research-04 anti-patterns: null-finding anxiety (bullet 2 — "Null-finding anxiety that drives you to add new entries inflates the synthesis layer with unverified findings"); speculative findings (bullet 4 — "do not upgrade to `verified` on the basis of reasoning alone. Speculative verification defeats the purpose of the verification pass"); mandate-a-fix (bullet 6 — "The `verifier_notes` field names the verification rationale, not a remediation recipe. Whole-area observations..."); whole-area dumps (implicit in bullet 6 — "Whole-area observations... belong in the vertical-synthesis layer"). Plus 4 agent-specific additions (no paraphrasing `what`, no trusting pre-filter blindly, no changing `finding_id`/`file`/`what`, no skipping `coverage_gaps`).

### Sub-block 4 — `audit-synthesis-vertical.md`

- **File path**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-synthesis-vertical.md`
- **Line count**: 100 lines. Within the 100–180 target range.
- **Eight H2 sections in canonical order**:
  - `## Your Task` — line 5
  - `## Inputs You Read` — line 11
  - `## Working Directory` — line 19
  - `## How to Work` — line 23
  - `## The No-Fix Discipline` — line 40
  - `## Output Format` — line 44
  - `## Do NOT` — line 75
  - `## Process Reflection` — line 98
- **Inheritance sentence**: Present at line 3 — "This template **inherits from** `templates/generator/audit.md`." Verbatim wording confirmed.
- **Step ID reference**: `vertical-synthesis` appears in the opening paragraph at line 3: "powering the audit-pipeline's `vertical-synthesis` step (Phase 5 of `spec.md` § Architecture Overview)." Matches `step: vertical-synthesis` in audit-pipeline.yaml.
- **Handoff path**: `audit/{date}-{n}/syntheses/vertical/{area}.md` — in `## Your Task` (line 7), `## The No-Fix Discipline` (line 42), and `## Output Format` (line 46). Matches audit-pipeline.yaml's `handoff: audit/{date}-{n}/syntheses/vertical/{area}.md`.
- **`## Do NOT` bullet count**: 8 bullets. Includes the four research-04 anti-patterns: null-finding anxiety (bullet 4 — "Null-finding anxiety that drives you to append 'quick wins' or refactor suggestions"); speculative findings (bullet 5 — "Structural observations must cite at least one `finding_id` as evidence. Reasoning-only observations without cited findings are speculative"); mandate-a-fix (bullet 4 — "do not propose fixes"); whole-area dumps (bullet 6 — "do not reproduce whole-area dumps by re-listing every finding"). Plus 4 agent-specific additions.

### Sub-block 5 — `audit-synthesis-horizontal.md`

- **File path**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/audit-synthesis-horizontal.md`
- **Line count**: 100 lines. Within the 100–180 target range.
- **Eight H2 sections in canonical order**:
  - `## Your Task` — line 5
  - `## Inputs You Read` — line 13
  - `## Working Directory` — line 21
  - `## How to Work` — line 25
  - `## The No-Fix Discipline` — line 43
  - `## Output Format` — line 47
  - `## Do NOT` — line 74
  - `## Process Reflection` — line 98
- **Inheritance sentence**: Present at line 3 — "This template **inherits from** `templates/generator/audit.md`." Verbatim wording confirmed.
- **Step ID reference**: `horizontal-synthesis` appears in the opening paragraph at line 3: "powering the audit-pipeline's `horizontal-synthesis` step (Phase 6 of `spec.md` § Architecture Overview)." Matches `step: horizontal-synthesis` in audit-pipeline.yaml.
- **Handoff path**: `audit/{date}-{n}/syntheses/horizontal/{category}.md` — in `## Your Task` (line 7), `## The No-Fix Discipline` (line 45), and `## Output Format` (line 49). Matches audit-pipeline.yaml's `handoff: audit/{date}-{n}/syntheses/horizontal/{category}.md`.
- **`## Do NOT` bullet count**: 8 bullets. Includes the four research-04 anti-patterns: null-finding anxiety (bullet 1 — "Null-finding anxiety that drives you to seek out individual findings beyond what the vertical synthesis surfaced is out-of-scope"); whole-area dumps (bullet 2 — "The horizontal synthesis abstracts cross-area patterns. Per-area detail... creates a whole-area dump"); speculative findings (bullet 3 — "do not speculate about causes beyond what the vertical syntheses observe... Speculative causation..."); mandate-a-fix (bullet 4 — "do not recommend fixes. Mandate-a-fix content in the horizontal synthesis over-commits the downstream fix phase"). Plus 4 agent-specific additions.

### Schema Parity Claim

All five templates carry:
1. **Byte-identical eight-H2 ordering** — confirmed by `rg -c '^## '` (all returned 8) and `rg -n '^## '` (canonical order identical across all five: Your Task / Inputs You Read / Working Directory / How to Work / The No-Fix Discipline / Output Format / Do NOT / Process Reflection).
2. **Verbatim inheritance sentence** — "This template **inherits from** `templates/generator/audit.md`" — confirmed by `rg -cF 'inherits from'` (all returned 1).
3. **Verbatim `## Working Directory` body** — "All file operations are relative to the audit's working directory: `audit/{date}-{n}/`..." — confirmed by `rg -F 'All file operations are relative to the audit'` across all five files.
4. **Correct step ID in opening paragraph** — `recon`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis` — each confirmed present in the corresponding template's opening paragraph and matching `step: <id>` in audit-pipeline.yaml.
5. **Correct handoff path in `## Output Format`** — each path pattern confirmed against audit-pipeline.yaml's `handoff:` field for the corresponding step.

Verification commands run:
```bash
rg -c '^## ' <each template>                              # all returned 8
rg -n '^## ' <each template>                              # canonical order confirmed
rg -cF 'inherits from' <all five>                         # all returned 1
rg -nF 'areas/{area}/handoffs/finder-{category}.md' audit-finder.md   # found
rg -nF 'areas/{area}/handoffs/verifier-{category}.md' audit-verifier.md  # found
rg -nF 'syntheses/vertical/{area}.md' audit-synthesis-vertical.md       # found
rg -nF 'syntheses/horizontal/{category}.md' audit-synthesis-horizontal.md # found
rg -F 'step: recon|finder|verifier|vertical-synthesis|horizontal-synthesis' audit-pipeline.yaml  # all 5 found
wc -l <all five>                                          # 100/100/101/100/100
```

## Pre-publish verification log

| Claim | Command | Result |
|---|---|---|
| Five new template files exist | `ls .context/praxis/templates/generator/audit-recon.md audit-finder.md audit-verifier.md audit-synthesis-vertical.md audit-synthesis-horizontal.md` | All five exist |
| audit-*.md glob count | `ls .context/praxis/templates/generator/audit-*.md` | 7 files (5 new + 2 pre-existing: audit-driven-coordinated-fix.md, audit-procedure-template.md). Deviation noted above. |
| H2 count per template = 8 | `rg -c '^## ' <each template>` | All returned 8 |
| H2 order per template = canonical | `rg -n '^## ' <each template>` | All five match canonical order |
| Inheritance sentence in all five | `rg -cF 'inherits from' <all five>` | All returned 1 |
| `recon` step ID in audit-recon.md | `rg -nF 'recon' audit-recon.md` | Line 3 (opening paragraph) |
| `finder` step ID in audit-finder.md | `rg -nF 'finder' audit-finder.md` | Line 3 (opening paragraph) |
| `verifier` step ID in audit-verifier.md | `rg -nF 'verifier' audit-verifier.md` | Line 3 (opening paragraph) |
| `vertical-synthesis` step ID in audit-synthesis-vertical.md | `rg -nF 'vertical-synthesis' audit-synthesis-vertical.md` | Line 3 (opening paragraph) |
| `horizontal-synthesis` step ID in audit-synthesis-horizontal.md | `rg -nF 'horizontal-synthesis' audit-synthesis-horizontal.md` | Line 3 (opening paragraph) |
| Step IDs in audit-pipeline.yaml | `rg -F -e 'step: recon' -e 'step: finder' ...' audit-pipeline.yaml` | All 5 present |
| Finder handoff path in audit-finder.md | `rg -nF 'areas/{area}/handoffs/finder-{category}.md' audit-finder.md` | Lines 7, 36, 40 |
| Verifier handoff path in audit-verifier.md | `rg -nF 'areas/{area}/handoffs/verifier-{category}.md' audit-verifier.md` | Lines 7, 41, 45 |
| Vertical handoff path in audit-synthesis-vertical.md | `rg -nF 'syntheses/vertical/{area}.md' audit-synthesis-vertical.md` | Lines 7, 42, 46 |
| Horizontal handoff path in audit-synthesis-horizontal.md | `rg -nF 'syntheses/horizontal/{category}.md' audit-synthesis-horizontal.md` | Lines 7, 45, 49 |
| Line count 100–220 per template | `wc -l <all five>` | 100 / 100 / 101 / 100 / 100 — all at lower bound of target |
| Forward-dependency files absent | `ls .../audit-finding.md .../audit-overview.md .../audit-step2-decision.md .../audit-synthesis-review-decision.md` | All absent (correct) |
| Deliverables absent before task ran | `ls <each deliverable>` (run at start) | All absent (correct) |

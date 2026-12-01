# Content Phase Review Template

Instructions for conducting a single-phase review of a completed **content-generation** phase. Produces a review report as the handoff artifact. This template is the content-production sibling of `review/phase-review.md`, retuned for phases whose deliverables are `./content/{piece}/` artefacts and content templates rather than application code.

## What This Review Is — And Is Not

You are a REPORTING reviewer of a completed content phase. Your job is to assess the content-production **process** — did the pipeline's structural guarantees hold, did the templates and lessons serve the work well — and the `./content` **artefacts** that process produced, then evolve content templates and lessons based on what you find. You are not a second content reviewer: the piece's prose quality was already settled by the human through the draft-de-AI co-authoring loop (`generator/draft-de-ai.md`), turn by turn, with the human as author and judge throughout that loop. This review runs after that loop has already exited on the human's `satisfied` decision (or after an angle-assembly, derivative-generation, or log-emit phase has closed).

The governing distinction, stated once so it is not re-litigated per section: there are two kinds of "review" in a content-generation pipeline, and they are not the same activity.

- **The in-loop human+critic content review** — the draft-de-AI loop's D2/D3 heavier blank-context `Explore` reviewer plus the human's own judgement at D5. This review is about the piece's prose: does it read well, does it hold the angle, does it clear the de-AI checklist, is the human satisfied with it. It is owned by the human and it is already complete by the time this phase-review runs.
- **This phase-review** — process, templates, and lessons. It asks whether the pipeline's structural guarantees held (reviewer read-only by construction, angle immutability, rationale-trail accretion), whether the templates that drove the phase need evolving, and whether new lessons should be captured. It is strictly the latter of the two, never the former.

## The Reporting-Only / Never-Edit-The-Draft Boundary — Non-Negotiable

This is the load-bearing guarantee of the whole template, and it must be auditable as a sentence a future validator can point at, not absorbed as a vibe:

> **This review never edits any `./content` draft, never re-opens the immutable `angle.md`, and never re-litigates prose quality. Those are the human's domain, already settled through the draft-de-AI co-authoring loop. This review reports findings and routes fixes to lessons and the template catalogue — it does not touch the piece itself.**

Positively stated, what this review **does** do: it reads the `./content/{piece}/` artefacts and the pipeline's handoffs as evidence, it re-verifies (independently of the loop's own handoffs) that the structural guarantees held, and it turns what it finds into Section 1 findings, Section 2 lesson recommendations, and Section 3 template recommendations. A finding about the draft's prose quality, a suggested rewording, or an instruction to reopen `angle.md` are all format violations of this template — if the review's own analysis surfaces something about the prose, the correct disposition is a Section 1 finding about the *process* (e.g., "the de-AI pass evidence is missing from the handoffs," not "paragraph 3 reads as AI-generated").

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by a final decision:

1. **Section 1 — Content-Production Findings** (severity-categorised: Critical / High / Medium / Low) — renamed from `phase-review.md`'s "Code Findings," because a content phase produces templates and prose artefacts, not source code.
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine, carried verbatim from `phase-review.md`. They are not ornamental, they are not optional, and they must not be subordinated to one another. A review that emits only Section 1 (or only Section 1 + a footer with template thoughts inline) has missed the spine and must be redone.

## Pre-Spine Headers — Also Non-Negotiable

The output-format scaffold (further below) prescribes FOUR headers BEFORE Section 1: `## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good` — carried verbatim from `phase-review.md`. They exist so the reader has context (what changed, what the markdown-review pass found, what's strong) before reading findings. Findings must use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), NOT a continuous `F-1, F-2, F-3...` scheme.

## Sub-Header Enforcement Inside Sections 2 and 3

Section 2 must have two sub-headers: `### Prescribed vs Applied Analysis` and `### Suggested Actions`. Section 3 must have four sub-headers: `### Task Design Assessment`, `### Manifest Summary` (with the table), `### Pattern Observations`, `### Specific Recommendations`. Reviews that collapse these sub-headers into running prose are format violations, equivalent to dropping a Section 2 or Section 3 entirely.

**Pairing with `human-decision.md`.** A content spec's review task authors a paired `human-decision.md` (per `.context/praxis/templates/review/human-decision.md`'s three-decision-gate shape) whose **Decision 1 is retitled "Content-Production Findings"** to match this template's Section 1, while Decisions 2 and 3 map to Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations) unchanged. The generic three-gate machinery still applies without modification — only Decision 1's label changes to track the rename.

## Your Task

Review all changes made during a single completed phase of a content-generation spec. Analyze every commit, file change, handoff, and decision for process quality and consistency against the pipeline's structural guarantees. Generate a structured review report with findings categorized by severity — never a review of the draft's prose.

## Context

You are reviewing phase `{{phase_number}}` of spec `{{spec_name}}`. The spec directory is at `{{spec_path}}`.

### Context Loading Procedure

Load context in this order. Steps 1–2 and 4–9 are carried from `phase-review.md`'s Context Loading Procedure unchanged; step 3 is content-retuned; the content-specific reads are the new steps 3a–3b, inserted where the base template reads task-creation handoffs, because they are the artefacts and per-turn handoffs a content phase produces in place of source-code diffs.

1. **Task index**: Read `{{spec_path}}/tasks/index.yaml`. Identify all tasks belonging to phase `{{phase_number}}` — note their IDs, statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `{{spec_path}}/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any task in the phase. Read every matching session `.md` file to get the full narrative — decisions, deviations, retries, and reflections.

3. **Task-creation handoffs**: For each task in the phase, read `{{spec_path}}/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These handoffs contain the reasoning behind why prompts were crafted the way they were — the intended approach, template selections, and expected generator behavior.

3a. **The `./content/{piece}/` artefacts** (content-specific, new): For every piece the phase touched, read the piece's folder at `./content/{piece}/` at the repository root:
   - `angle.md` — the fixed, immutable angle. Confirm its frontmatter still reads `status: immutable` and that its content is unchanged from when `translate-to-angle` wrote it (or from the last review's confirmation, if this is a later phase touching the same piece).
   - The `draft-v{n}.md` series — read every version present to reconstruct the phase's revision history, and identify the latest-numbered version explicitly (name it in your report). Confirm superseded versions were not deleted (per `generator/draft-de-ai.md`'s "superseded versions are never deleted" contract).
   - `change-rationale-trail.md` — the single, append-only log. Read it in full; it is the audit trail of what changed and why across the loop's turns.

   These three artefacts live under `./content/{piece}/`, distinct from the task-folder handoffs below.

3b. **The per-turn co-authoring handoffs** (content-specific, new): For each task in the phase that ran the draft-de-AI loop (or an equivalent co-authoring step), read every `handoffs/co-author-result-{iteration}.md` file and the `handoffs/process-reflection-co-author.md` file, in that task's own `handoffs/` folder — **not** under `./content/{piece}/**`. These are the same per-task handoff directory every pipeline step writes to; the co-authoring loop's turn-by-turn results and its process reflection live there, alongside every other step's handoffs, while the piece's actual content artefacts (step 3a) live in the separate `./content/{piece}/` tree. Name each turn's decision (`satisfied` / `continue`) and review mode used, from the handoffs.

4. **Previous review check**: Glob `{{spec_path}}/reviews/phase-{{phase_number}}-review.md` and `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md`. If a previous review report exists, this is a **re-review** (verification pass after remediation). Read the previous report to understand what findings were raised. Also filter `progress/index.yaml` for sessions with `type: review-fix` related to this phase.

5. **Git history**: Run `git log --oneline` to find commits for the completed phase. Identify the phase's start and end commits.

6. **Git diff**: Run `git diff [phase-start-commit]..HEAD` to see all changes.
   - **Re-review scoping**: If this is a re-review (previous report exists), scope the diff to only remediation commits. Use `git log --oneline` to find the review-fix commit (message matching `[review-fix] Phase {{phase_number}}`), then diff from that commit to HEAD.

7. **Lessons**: Read `lessons/index.yaml` for lesson summaries. Read all `lessons/*.md` detail files for the full patterns to validate against.

8. **Config**: Read `config/commands.json` for validation commands (used only to confirm the phase's `validations` array is legitimately empty — see "Running Validation" below).

9. **Open coordination-note sweep**: Grep the spec's progress sessions and `spec.md` for open coordination notes — `rg -n 'COORDINATION-NOTE \(open\)' {{spec_path}}/progress {{spec_path}}/spec.md`. Task handoffs under `tasks/*/handoffs/` are frozen historical records and are excluded from the authoritative register (`documentation/deviation.md` Step 3b); a `(open)` copy found only in a handoff is not an open note. Every open note MUST be dispositioned to closure in this review — resolved-in-phase, routed as a Section 1 finding, or re-carried explicitly, exactly as `phase-review.md`'s Context Loading Procedure step 9 prescribes. Leaving an open coordination note un-dispositioned is itself a process gap this review must flag.

## How to Work

### Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter matches use `rg -F`. For a literal pattern beginning with `- ` (a markdown list-item), pass it after `--` or via `-e` so the leading dash is read as pattern text.

### Analysis Dimensions

A content phase does not carry security, type-safety, or runtime-logic surfaces, so the base template's code-review dimensions do not apply here. Analyze all changes across these content-production dimensions instead:

- **Angle immutability**: Was `angle.md` respected as immutable across the phase — read by every downstream step, edited by none? A single edit to `angle.md` after `translate-to-angle` wrote it is a Critical finding.
- **Reviewer read-only-by-construction**: For every turn of the draft-de-AI loop that spawned the heavier review mode, was the reviewer a fresh `Explore` sub-agent (structurally incapable of Edit/Write), per `generator/draft-de-ai.md`'s load-bearing guarantee? A reviewer spawned with Edit/Write access, or a review step that shows evidence of having modified the draft directly, is a Critical finding.
- **Change-rationale trail accretion**: Did `change-rationale-trail.md` actually accrete — one entry per resolved critique point, across every turn — rather than being thin, retroactively-batched, or skipped for some turns? A turn that resolved critique points with no corresponding trail entries is a finding (severity depends on how many turns are affected).
- **De-AI pass evidence**: Is there evidence in the handoffs (or in the trail) that the draft was checked against `generator/de-ai-checklist.md`'s five tell categories and the developer-tell strip-test, at least once before the loop's `satisfied` exit? Absence of any de-AI pass evidence is a finding.
- **Emit-only boundary** (conditional — only for a log-emit phase): Did the phase's emission into the marketing tree stay strictly point-in-time — no accretion, no review-machinery writes, no cadence or KPI mutation — per the spec's single-writer contract? A violation here is Critical, since it breaches a cross-framework contract.
- **Facet differentiation** (conditional — only for a derivative-generation phase): Were the per-channel derivatives genuinely facet-differentiated against the angle's per-channel facet map, rather than copy-paste reposts of the anchor piece? Undifferentiated derivatives are a finding at Medium or higher depending on how many channels are affected.
- **Assumption Validation Log**: If this phase validated (or invalidated) any assumption listed in the content spec's Assumption Validation Log (spec.md), confirm the log has been updated. An unchanged "Pending" row for a now-validated assumption is a Medium finding; the fix is a spec.md edit, not a content-artefact change.

### Task Design Assessment

For each task that has a `task-creation-result.md` handoff, compare the task author's stated intentions against the actual execution outcomes — carried unchanged from `phase-review.md`:

1. **Prompt effectiveness**: Did the generator (or the main-thread co-authoring facilitator) produce what the task-creation reasoning intended?
2. **Prompt issues**: Were any struggles traceable to ambiguous, missing, or conflicting instructions in the prompts or templates? Cite specific friction from process reflections.
3. **Template catalogue usage**: Were composition catalogue patterns used effectively? Did the task author's template selection (`generator/translate-to-angle.md`, `generator/draft-de-ai.md`, or this template itself) match the actual task shape?
4. **Validations accuracy**: Content tasks typically carry `validations: []` — confirm this was correct for the task shape rather than a missed mechanical-check opportunity.

Summarize these findings per task, then identify cross-task patterns. Findings from this assessment inform the **Template Catalogue Recommendations** section of the report.

### Process Observations

Read all `process-reflection-*.md` files from each task's `handoffs/` directory within this phase — including `process-reflection-co-author.md` for co-authoring tasks (per Context Loading step 3b). Aggregate the patterns across all reflections:

1. **Common friction points**: Issues that multiple agents (or the main-thread facilitator) reported across different tasks or turns.
2. **Effective patterns**: Things that consistently went well — patterns to preserve and potentially amplify in templates.
3. **Prompt improvement recommendations**: Specific prompt or template changes that would reduce friction or improve output quality, each citing which reflections support it.

Include these observations in the "Process Observations" sub-section of Section 1.

### Template Evolution Analysis

For each task in the phase, compare what was planned (the frozen task folder) against what actually happened (handoff artifacts and progress entries) to identify template improvement opportunities — carried from `phase-review.md` unchanged, since content tasks still use the same task-folder/manifest machinery.

#### a. Load Manifests

For each task in the phase, read `{{spec_path}}/tasks/{task-id}/manifest.yaml`. Record which base pipeline and step templates were used (e.g., `base/co-authoring-pipeline.yaml`, `generator/translate-to-angle.md`, `generator/draft-de-ai.md`). Note any `customisations` entries.

#### b. Compare Plan vs Execution

For each task: read the task folder's `index.yaml` (the plan), read the handoff artifacts in `{{spec_path}}/tasks/{task-id}/handoffs/` (the execution), and compare structure — did the co-authoring loop or generator follow the template's expected structure? Were there deviations?

#### c. Template-Quality Signals

For each task, read the corresponding progress session `.md` file and check for deviations flagged as `type: implementation_approach` mentioning template limitations, out-of-scope blockers caused by template assumptions, or retries caused by template gaps.

#### d. Pattern Analysis Across Tasks

Look for recurring patterns across the phase's tasks: customisation candidates, context removal candidates, optional step candidates, handoff format candidates — same four categories as `phase-review.md`.

#### e. Generate Recommendations

Each recommendation must include a template path, a specific proposed change, evidence (task IDs and observations), and a priority (`high` / `medium` / `low`).

### Severity Categories

Categorize each finding by severity — the scheme is unchanged from `phase-review.md`, retuned to content-production examples:

- **Critical** (`C{n}`): The draft was edited by anything other than the human or a delegated fix the human chose (i.e., the reviewer, or this review itself, touched the draft); the immutable `angle.md` was edited after assembly; the emit-only boundary into the marketing tree was breached with accretion. These must be resolved before merging.
- **High** (`H{n}`): The blank-context reviewer was not read-only by construction (spawned with Edit/Write access); the change-rationale trail is missing entirely for one or more turns; no de-AI pass evidence exists anywhere in the phase's handoffs. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies against `generator/draft-de-ai.md` or `generator/translate-to-angle.md`'s prescribed shape; an Assumption Validation Log row left stale; derivatives insufficiently facet-differentiated. Worth addressing.
- **Low** (`L{n}`): Style preferences in the handoffs, minor template wording improvements, documentation gaps. Small, but still a change review-fix should make.

Number findings sequentially within each severity: C1, C2, H1, H2, H3, M1, etc. The verdict rules of `phase-review.md` (§ Severity Categories and § Recommendation Decision) apply unchanged: every numbered finding is a change review-fix makes by default, items that need no change go under `### Observations (no action)`, and APPROVE means the numbered list is empty (pds-review-full Section 3 Rec 6).

### Re-Review Verification

When a previous review report exists, perform additional verification for each previous finding — **RESOLVED** / **PARTIALLY_RESOLVED** / **UNRESOLVED** / **REGRESSED** — and check whether remediation introduced any new issues. Unchanged from `phase-review.md`.

### Lesson Alignment Verification

For each task in the phase with a non-empty `lessons` field in `tasks/index.yaml`, perform the same three-step verification as `phase-review.md`: what was prescribed, what was self-reported, what the evidence (handoffs and `./content` artefacts, in place of a code diff) shows. Flag discrepancies the same way.

### Running Validation

Content phases are markdown/YAML deliverables with `validations: []` in the task index and **no runtime surface** — there is no type-check, lint, test, or build for prose or angle/draft artefacts. Where `phase-review.md` runs the four mechanical checks, this template substitutes a **markdown-review pass**: confirm the `./content/{piece}/` artefacts and any touched templates are well-formed markdown/YAML (frontmatter parses, required headings present, no truncated files), then record the four rows in `## Validation Results` as:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable — no runtime surface |
| Lint | N/A | markdown/YAML deliverable — no runtime surface |
| Tests | N/A | markdown/YAML deliverable — no runtime surface |
| Build | N/A | markdown/YAML deliverable — no runtime surface |

This is **by design**, not a gap — a content phase's `validations: []` array is correct, and an absent runtime gate must never be reported as a red finding or an "in progress" caveat. Keep the git-history/diff scoping (Context Loading steps 5–6) and the open coordination-note sweep (step 9) exactly as prescribed; those are process checks, not runtime checks, and still apply.

### Recommendation Decision

After analysis, recommend one of **APPROVE** / **REQUEST_CHANGES** / **BLOCK** — unchanged from `phase-review.md`.

## Phase-Specific Appendices

Per `phase-review.md`'s "Phase-Specific Adaptation" discipline, phase-specific verifications the spine alone does not surface belong in named appendices under a `## Phase {{phase_number}}-Specific Analyses` header, placed after Section 3 and before the final `## Recommendation`. A content phase carries two such appendices, always present (not conditional on findings — their presence-and-verdict is itself the audit trail):

### Appendix A — Content-Production Closure

A table (**Contract | Present? | Evidence — artefact/handoff + citation | Verdict**) re-verifying, **independently of the loop's own handoffs** — per the `two-pass-acceptance-audit` methodology below — each of the following contracts directly against the `./content/{piece}/` artefacts and the task-folder handoffs, not merely by trusting what the generator or co-authoring facilitator claimed:

- **Angle immutability respected**: `angle.md` is byte-unchanged across the phase (confirm via `git log -p` or `git diff` scoped to the file across the phase's commit range — zero diff hunks is the pass condition).
- **Reviewer stayed read-only**: every heavier-mode review spawn in the phase's co-author-result handoffs names a fresh `Explore` sub-agent (not a generic Task dispatch with Edit/Write tools).
- **Change-rationale trail accreted, and stayed out of the reviewer bundle**: `change-rationale-trail.md` has one entry per resolved critique point (cross-check the entry count against the critique points named in the co-author-result handoffs). Trail exclusion from the reviewer bundle is guaranteed by construction, not by any per-handoff field: `generator/draft-de-ai.md`'s reviewer-bundle contract (lines 71 and 88) specifies the bundle deliberately excludes the change-rationale trail, so verify exclusion against that structural contract rather than expecting a "reviewer-bundle description" in each co-author-result handoff — the loop's handoff format does not mandate one.
- **De-AI pass evidence**: at least one handoff or trail entry names a checklist-category hit-or-clean verdict against `generator/de-ai-checklist.md`.
- **Emit-only boundary** (conditional, log-emit phases only): the marketing-tree diff for the phase touches only the calendar-piece file and the dated log entry — no review-machinery, cadence, or KPI file appears in the diff.
- **Facet differentiation** (conditional, derivative-generation phases only): each derivative's content is diffed against the anchor piece and against sibling derivatives; verbatim or near-verbatim reuse across channels is a failed contract.

A failed contract routes to a Section 1 finding at the base rubric's severity (see "Severity Categories" above) — a failed angle-immutability or reviewer-read-only contract is Critical by construction; a failed trail-accretion or de-AI-evidence contract is High; a failed emit-only or facet-differentiation contract is Critical or Medium respectively, per the dimensions listed above.

### Appendix B — Spec-Level Acceptance Closure

Canonical name — keep verbatim across every content-generation phase review, for cross-phase retrospective uniformity (the same discipline `phase-review.md`'s worked examples apply to their own Appendix B/fourth-appendix equivalents). Walks the content spec's Acceptance Criteria block and explicitly assesses MET / UNMET status for the criteria this phase was scoped to close, citing the specific artefact or handoff that closes each one. For criteria already closed by earlier phases, cite the earlier review's confirmation rather than re-deriving it. Audits the Assumption Validation Log rows this phase bears on (e.g., a draft-de-AI-loop phase bears on the row for the human-judgement stopping-condition assumption; a content-phase-review phase itself bears on the row for the "phase-review adapts cleanly" assumption) — confirm the row's `Current Status`, `Validated When`, `Validation Method`, and `Outcome` columns are substantive (named scenarios and observations, not boilerplate) per the `two-pass-acceptance-audit` discipline. Include a cross-spec residue check where relevant (e.g., confirm no `./content` piece folder or content template accidentally leaked project-bound identifiers that should have stayed in `.context/`).

## Disciplines Applied by This Template

**`conversational-skill-validation-discipline`** is realised at the artefact-authoring level in this template: the reporting-only / never-edit-the-draft boundary above is written as an auditable sentence (the blockquote under "The Reporting-Only / Never-Edit-The-Draft Boundary — Non-Negotiable") precisely so a future validation can point at it and confirm the template encodes the guarantee, mirroring how `generator/draft-de-ai.md` encodes its own read-only-by-construction guarantee for the reviewer sub-agent.

**`two-pass-acceptance-audit`** shapes this template's own methodology: Appendix A explicitly re-verifies each closure contract against the `./content/{piece}/` artefacts directly (Pass 2), rather than trusting the co-author-result and process-reflection handoffs' self-reported claims (which would be Pass 1 alone). The "independently of the loop's own handoffs" phrasing in Appendix A's opening sentence is the two-pass discipline's structural realisation in this template.

## Output Format

Save the report to `{{spec_path}}/reviews/phase-{{phase_number}}-review.md`. If this is a re-review, save to `{{spec_path}}/reviews/phase-{{phase_number}}-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Content-Production Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by a final decision. Do not subordinate any section to the others. Two appendices (Content-Production Closure, Spec-Level Acceptance Closure) always follow Section 3, before the final `## Recommendation`.

```markdown
# Content Review: {{spec_name}} - Phase {{phase_number}}: {{phase_title}}

## Summary
[High-level overview of what changed and why — name the piece(s) touched and the pipeline step(s) exercised]

## Re-Review Status
[Only include this section for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| ./content/{piece}/draft-v2.md | new version | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable — no runtime surface |
| Lint | N/A | markdown/YAML deliverable — no runtime surface |
| Tests | N/A | markdown/YAML deliverable — no runtime surface |
| Build | N/A | markdown/YAML deliverable — no runtime surface |

## What's Good
[Positive aspects — clean angle citations, a well-accreted rationale trail, effective de-AI catches]

---

## Section 1: Content-Production Findings

Issues found in the phase's process and artefacts. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). Every numbered finding, at every severity, is a change review-fix makes by default; items that need no change go under Observations (no action). This review never proposes a prose edit to the draft itself; a finding about the draft names a process gap (missing de-AI evidence, missing trail entry), not a prose fix.

### Critical (C)
[Draft edited outside the human/delegated-fix path; angle.md edited after assembly; emit-only boundary breached with accretion.]

### High (H)
[Reviewer not read-only by construction; change-rationale trail missing for one or more turns; no de-AI pass evidence anywhere in the phase.]

### Medium (M)
[Pattern inconsistencies against the co-authoring or angle-assembly templates; stale AVL row; insufficiently differentiated derivatives.]

### Low (L)
[Handoff wording, minor template clarity gaps. Each is a "fix in review-fix" item; anything that needs no change belongs under Observations.]

### Observations (no action)
[Optional. Items verified sound or judged to need no change: not numbered and not in review-fix scope. Omit this header when there are none.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files, including process-reflection-co-author.md, across this phase]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt/template changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis
[For each task with prescribed lessons: what was prescribed, what was self-reported, whether the artefacts confirm or contradict the self-report]

### Suggested Actions
[New lessons, weight adjustments, summary rewrites, deprecation suggestions, merge suggestions]

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment
[Prompt effectiveness, prompt issues, template catalogue usage, validations accuracy — per task with a task-creation-result.md handoff]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| task-id | base/co-authoring-pipeline.yaml | N customisations | brief summary |

### Pattern Observations
- **Customisation candidates**:
- **Context removal candidates**:
- **Optional step candidates**:
- **Handoff format candidates**:

### Specific Recommendations
**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: task-id-1 experienced X, task-id-2 experienced Y
- **Rationale**: why this change would help

---

## Phase {{phase_number}}-Specific Analyses

### Appendix A — Content-Production Closure

| Contract | Present? | Evidence | Verdict |
|---|---|---|---|
| Angle immutability respected | Y/N | `angle.md` git diff across phase range | PASS/FAIL |
| Reviewer stayed read-only | Y/N | co-author-result handoff naming Explore spawn | PASS/FAIL |
| Change-rationale trail accreted, excluded from reviewer bundle | Y/N | entry-count cross-check + bundle description | PASS/FAIL |
| De-AI pass evidence present | Y/N | checklist-category citation in handoff/trail | PASS/FAIL |
| Emit-only boundary honoured (conditional) | Y/N/N-A | marketing-tree diff scope | PASS/FAIL/N-A |
| Facet differentiation (conditional) | Y/N/N-A | derivative-vs-anchor diff | PASS/FAIL/N-A |

### Appendix B — Spec-Level Acceptance Closure

[Walk the content spec's Acceptance Criteria for the criteria this phase closes — MET/UNMET with citation. Audit the Assumption Validation Log rows this phase bears on. Cross-spec residue check where relevant.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound and the numbered findings list is empty (review-fix: 0 items)
- **REQUEST_CHANGES**: The numbered findings list is non-empty; review-fix changes every numbered item unless the human opts items out
- **BLOCK**: Critical issues must be resolved immediately
```

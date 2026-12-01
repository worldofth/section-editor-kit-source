# Review Prompt: disc-4-review — Phase 4 of discovery-framework

Instructions for conducting the Phase 4 code review of the discovery-framework spec. Produces a review report as the handoff artifact.

## Your Task

Review all changes made during Phase 4 (Category session skill prototype) of the discovery-framework spec. Phase 4 comprises two standard tasks (disc-4-1, disc-4-2). disc-4-1 authored the first category session skill (`.frameworks/discovery/routes/discovery-identity/SKILL.md`); disc-4-2 audited it end-to-end. Analyse every commit, file change, deviation, and task-creation decision against the review dimensions below. Produce a structured review report with findings categorised by severity, plus lesson and template-catalogue recommendations.

This review gates whether Phase 5 replicates disc-4-1's pattern three times (to positioning, audience, messaging category skills). A load-bearing flaw here would propagate; Phase 5 replication readiness is an explicit review dimension.

## Context

You are reviewing Phase 4 of the discovery-framework spec. The spec directory is at `.context/praxis/specs/discovery-framework/`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

### Context Loading Procedure

Load context in this order:

1. **Task index** — Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify the two Phase 4 standard tasks (disc-4-1, disc-4-2) — their IDs, statuses, complexity, deviations, and `lessons` fields. Note: you are disc-4-review and your own entry is not in scope.

2. **Spec** — Read `.context/praxis/specs/discovery-framework/spec.md`. Pay specific attention to: the Data Models section (the session-artefact schema authority), the Architecture Overview (the session-loop pattern and re-entry semantics), the Acceptance Criteria section (a full session produces a readable artefact with prose reasoning trail and structured YAML appendix; re-entry picks up prior state; skip-with-reason is logged), and the Assumption Validation Log (A1 about the nine-skill surface is directly in play because discovery-identity is the first of the four category skills).

3. **Plan** — Read `.context/praxis/specs/discovery-framework/project-plan.md` Phase 4 section. This is the authoring intent against which implementation outcomes are compared. The plan names the pattern sources (praxis create-spec, pause) and the four required elements (re-entry, skip-with-reason, coverage-tracking, artefact-format).

4. **Progress sessions** — Read `.context/praxis/specs/discovery-framework/progress/index.yaml` and filter for sessions whose `task_id` starts with `disc-4-`. Read every matching session `.md` file for decisions, deviations, retries, and reflections.

5. **Task-creation handoffs** — For each Phase 4 task, read:
   - `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/task-creation-result.md`
   - `.context/praxis/specs/discovery-framework/tasks/disc-4-2/handoffs/task-creation-result.md`

   These describe why each prompt was crafted the way it was. Compare intent against execution.

6. **Generator and evaluator handoffs** — For each Phase 4 task, read the latest (highest-numbered iteration) of:
   - `{task-folder}/handoffs/generator-result-*.md` — what the generator actually produced
   - `{task-folder}/handoffs/evaluator-result-*.md` — per-phase verdicts and any findings

   For disc-4-2 specifically, also read `tasks/disc-4-2/generator/findings.md` — the audit deliverable. The findings are the primary signal for the review; they may surface discovery-identity issues that disc-4-review should route to remediation.

7. **Previous review check** — Glob `reviews/phase-4-review.md` and `reviews/phase-4-re-review.md`. If a previous review exists, this is a re-review; load the previous report and filter progress/index.yaml for sessions with `type: review-fix` related to Phase 4.

8. **Git history** — Run `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 4's start and end commits. Phase 4 commits will have prefixes like `[disc-4-1]` and `[disc-4-2]`.

9. **Git diff** — Run `cd /data/projects/wp-component-editor/ && git diff <phase-3-end-commit>..HEAD` (or equivalent) to see all Phase 4 changes.
   - **Re-review scoping**: if this is a re-review, scope the diff to review-fix commits only.

10. **Pattern sources** — Read `.frameworks/praxis/routes/create-spec/SKILL.md` (at least Phase 1 paragraph and one inter-phase gate) and `.frameworks/praxis/routes/pause/SKILL.md` (at least the Context Loading section) for the patterns the plan named as shape sources. Your F1 fidelity check compares the discovery-identity SKILL.md against these shapes.

11. **Lessons** — Read `.context/praxis/lessons/index.yaml` for summaries. Read detail files for any lessons prescribed in Phase 4's tasks: `acceptance-criteria.md`, `conversational-vs-autonomous.md`, `three-layered-portability-discipline.md`.

12. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Phase 4–Specific Focus Areas

Beyond the standard review dimensions, these Phase 4-specific areas demand explicit verdicts:

**F1 — Conversational-skill fidelity and phase-gate preservation.** The prescribed lesson `conversational-vs-autonomous` requires the skill to run in the main conversation thread with explicit "wait for user approval" gates between phases. Verify:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md` has four distinct phase sections.
- Each of the four phase transitions has an explicit gate with "wait for user approval" (or structurally equivalent) language. Run:
  ```
  cd /data/projects/wp-component-editor/ && rg -in "wait for user|user approval|before moving|before proceeding|confirm before|ready to proceed" .frameworks/discovery/routes/discovery-identity/SKILL.md
  ```
  Expect at least four matches corresponding to the four transitions. Fewer matches is a HIGH finding.
- The Boundaries section explicitly names main-thread operation (runs in the main conversation thread) and no sub-agent spawning. Run:
  ```
  cd /data/projects/wp-component-editor/ && rg -in "main conversation|main-thread|does not spawn|no sub-agent|no subagent" .frameworks/discovery/routes/discovery-identity/SKILL.md
  ```
  Absence of the main-thread / no-sub-agent language is a HIGH finding — the lesson is prescribed and the statement is load-bearing for future maintainers.
- No accidental autonomous-pipeline phrasing in phase descriptions. Run:
  ```
  cd /data/projects/wp-component-editor/ && rg -in "dispatch|spawn.*agent|subagent|sub-agent" .frameworks/discovery/routes/discovery-identity/SKILL.md
  ```
  Any hit in a phase description (as opposed to in Boundaries when negating sub-agent spawning) is a HIGH finding.

**F2 — Three-layered portability enforcement.** Run the confirmatory grep against discovery-identity's SKILL.md and the disc-4-2 findings deliverable:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/discovery-identity/SKILL.md
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md
```

Expected for the SKILL.md: zero matches. Expected for findings.md: zero or informational only (e.g., working-directory citation in header). Any hit in the SKILL.md is a HIGH finding — layer 3 caught a leak. Any substantive hit in a finding's body or recommendation in findings.md is also a finding.

Note: "Peter Docker" as an author surname is an observation-only false positive.

**F3 — Four-element contract completeness.** The discovery-identity SKILL.md must implement each of the four contract elements as a distinct structural section, not as hand-waved prose:

- **Re-entry detection** — section describes probing `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`, reading the latest version, presenting a summary, routing the user's continue/fresh/switch choice. Missing routing decision is a partial finding.
- **Skip-with-reason logging** — section describes the skip-log entry shape (subject, timestamp, reason, session-phase) landing in the framework's registry entry at `.context/discovery/frameworks/index.yaml`, plus the mirror entry in the artefact's `skipped-frameworks` appendix.
- **Coverage-map tracking** — section describes manual coverage-vector maintenance and break-point gap surfacing. MUST explicitly name v1 scope AND MUST explicitly defer CAT-style algorithmic selection as future direction. Both statements required; a section that says "manual tracking" without the future-direction marker is a partial finding.
- **Session-artefact format** — section describes the H1 title shape, prose section (with per-framework H2 sub-headings when the session spans multiple frameworks), the `---` separator, and the YAML appendix with all five keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`). Filename convention `{framework-id}-v{n}.md` cited. Each appendix-array entry's field shape named.

A missing element or an element present only as a passing mention rather than a structural section is a HIGH finding. Partial elements (schema stubs but no schemas documented) are MEDIUM.

**F4 — Audit no-fix discipline (disc-4-2).** Examine disc-4-2's work:

- Read `tasks/disc-4-2/generator/findings.md` and confirm it is structurally sound (Header with autonomous-scope assertion, Summary, 11-row Per-unit verdict table covering 4 phase gates + 4 elements + pre-init refusal + Boundaries + portability re-grep, Findings, Recommendations with explicit BLOCK/REQUEST_CHANGES/APPROVE recommendation, Out-of-scope with the named "Live facilitation not exercisable autonomously" observation, Git status).
- Run `cd /data/projects/wp-component-editor/ && git log --name-only --format= disc-4-2 | sort -u` (or equivalent) to list files the disc-4-2 commit touched. The only expected changes are the findings deliverable, the task-folder handoffs/, and possibly the tasks-index.yaml entry update. Anything under `.frameworks/discovery/routes/discovery-identity/`, `.frameworks/discovery/routes/init/`, `.frameworks/discovery/templates/`, or `.context/discovery/` in disc-4-2's commit is a CRITICAL no-fix-discipline violation.
- Confirm `.context/discovery/` does NOT exist on disk at the current HEAD — if it does, disc-4-2 failed to restore and the tree polluted subsequent commits.
- Confirm init findings (from disc-3-review's unfixed H1/H2 or any friction disc-4-2 encountered) were routed to out-of-scope in findings.md, NOT catalogued as new findings in Step 4. Scope-containment: disc-3-review owns init; disc-4-review owns discovery-identity.

**F5 — Two-pass acceptance audit quality (disc-4-1).** disc-4-1 prescribed `acceptance-criteria`. Read the latest `tasks/disc-4-1/handoffs/generator-result-*.md` Acceptance Reasoning section. Confirm it is enumerable (maps the contract to specific structural elements with headings, counts, field names) rather than boilerplate prose. Then independently re-read discovery-identity's SKILL.md and spot-check a few claims against the actual file. Specifically:

- The handoff claims four phase gates exist; spot-check by searching for gate language (F1's grep) and confirming the count.
- The handoff claims each contract element has its own structural section; spot-check one element (e.g., Element 4 artefact-format) and confirm the section exists with the schema documented.
- The handoff claims the Boundaries section names main-thread operation and no sub-agent spawning; spot-check by re-reading the Boundaries section.

A divergence (handoff claims X, file contains Y) is a MEDIUM-to-HIGH finding regardless of whether disc-4-1's evaluator caught it — this is the review-level re-verification the two-pass audit discipline prescribes.

**F6 — Phase 5 replication readiness (pattern-validity gate).** The whole point of Phase 4 as a single-skill prototype is to validate the pattern before Phase 5 copies it to positioning, audience, and messaging category skills. Assess:

- Is the discovery-identity SKILL.md a shape another generator could replicate to produce discovery-positioning, discovery-audience, discovery-messaging without baking in flaws?
- Do disc-4-2's findings surface load-bearing issues (missing Boundaries statement, unparseable Element 4 appendix, phase-gate collapse, schema inconsistency with init output) that would become three issues in Phase 5?
- Are the per-framework facilitator notes differentiated enough per framework that Phase 5's replication will naturally produce differentiated notes for positioning, audience, messaging frameworks (rather than generic boilerplate)?
- Are the Boundaries section's category-scope statements clean enough that substituting "identity" → "positioning" in Phase 5 would produce correct semantics?

If YES to all, the Phase 5 replication is green-lit; record as a strong approve signal. If NO to any, the specific issue must be remediated before Phase 5 starts. Phase 5 replication readiness is the load-bearing question this review answers; make it explicit in your verdict.

### Standard Analysis Dimensions

Also analyse across these dimensions:

- **Security** — discovery-identity scaffolds session artefacts and skip-log entries; verify none expose secrets or write outside `.context/discovery/subjects/{subject-id}/` and the registry's skip-log area
- **Type safety** — not applicable (no TypeScript)
- **Logic correctness** — the artefact filename convention (`{framework-id}-v{n}.md`) is internally consistent; the re-entry logic's v{n}/v{n+1} routing is unambiguous; the skip-log's registry-entry shape is YAML-compatible
- **Pattern consistency** — adherence to praxis conversational-skill conventions (from create-spec); read-accumulated-state shape (from pause); SKILL.md frontmatter conventions
- **Assumption validation log** — Phase 4 is the first category skill; A1 (nine-skill surface) should be updated in `spec.md`'s Assumption Validation Log based on whether the session-loop pattern survived authoring cleanly. If the pattern needed heavy adaptation from create-spec/pause, A1 may be Challenged; if it landed cleanly, A1 may be Refined (partially supported). Surface as a MEDIUM finding directing a spec update if the log does not reflect Phase 4's evidence.

  **Scope of Assumption Validation Log updates.** Small updates to `spec.md`'s Assumption Validation Log (status transitions on A1–A6, the "Current Status" and "Validated When"/"Validation Method"/"Outcome" cells for an assumption Phase 4 has evidence on) are in-scope for this review's review-fix step when the review surfaces concrete evidence for a status transition. The review-fix agent reads the review's MEDIUM finding, edits the relevant row in `spec.md`'s Assumption Validation Log table, and records the edit in its handoff's "Lesson Changes Applied" or a new "Spec Updates" section. **Larger spec revisions** — re-authoring the Problem Statement, Architecture Overview, Requirements, or Data Models sections because Phase 4 revealed the spec is substantively wrong — are NOT in-scope for review-fix; those escalate to a separate `/review-spec` invocation flagged as a follow-on task in the review's Recommendations. Err on the side of in-scope when the change is a single-row log transition; escalate when multiple sections or whole paragraphs would need rewriting.

### Task Design Assessment

For each Phase 4 task, compare intent (from `task-creation-result.md`) against execution (handoff artefacts, progress sessions, evaluator verdicts):

1. **Prompt effectiveness** — did the generator produce what the task-creation reasoning intended? Were there structural drifts?
2. **Prompt issues** — were generator struggles traceable to ambiguous, missing, or conflicting instructions? Cite specific friction from process-reflection-*.md files if present.
3. **Template catalogue usage** — did the task-author's template selection match the actual task shape?
4. **Validations accuracy** — were the validations arrays correct for what the task actually touched?

Summarise per task, then identify cross-task patterns. Findings inform the **Template Catalogue Recommendations** section.

### Process Observations

Read all `process-reflection-*.md` files from each Phase 4 task's `handoffs/` directory. Aggregate:

1. Common friction points across agents (systemic prompt problems)
2. Effective patterns (things that consistently went well)
3. Prompt improvement recommendations with specific cited friction and target template/prompt files

### Template Evolution Analysis

For each Phase 4 task, read the manifest.yaml. Compare planned templates against what actually happened:

- Which customisations were applied, and do they recur across tasks? (Customisations in 2+ tasks are candidates for template modification.)
- The disc-4-1 manifest customises skill-implementation by combining create-spec and pause pattern sources. Is that a candidate for a new template (e.g., `generator/session-skill.md`) that Phase 5 could use directly rather than re-combining?
- The disc-4-2 manifest customises the audit template with the autonomous-vs-live boundary. Is that a candidate for either a new template variant or a section added to `generator/audit.md`?
- Were any static context files unused by the generator?
- Were any pipeline steps skipped?

### Lesson Alignment Verification

For each Phase 4 task with a non-empty `lessons` array, three-step verification:

1. **Prescribed** — the task's `lessons` array
2. **Self-reported** — the progress session's `lessons_applied` and `### Lessons Applied` narrative
3. **Code evidence** — the git diff confirms or contradicts the claimed application

Specifically, for disc-4-1:
- `three-layered-portability-discipline` — is the SKILL.md free of authoring-project identifiers? (Confirmed by F2.)
- `conversational-vs-autonomous` — are the phase gates preserved and the Boundaries section naming main-thread operation? (Confirmed by F1.)
- `acceptance-criteria` — does the Acceptance Reasoning section survive a review-level re-read? (Confirmed by F5.)

Flag discrepancies.

### Severity Categories

- **Critical** (`C{n}`): discovery-identity produces a broken session artefact that cascades; no-fix discipline violation; portability leak that breaches the contract; audit fabricated live-facilitation coverage
- **High** (`H{n}`): phase-gate collapse, missing main-thread / no-sub-agent Boundaries statement, contract-element missing as structural section, unparseable Element 4 appendix shape, schema inconsistency between SKILL.md and init output that blocks runtime loading, Acceptance Reasoning that doesn't survive re-read
- **Medium** (`M{n}`): facilitator-notes contradiction with framework-detail files, v1-coverage-rule missing explicit future-direction marker, prose drift from pattern sources, missing per-unit verdict table row in disc-4-2 findings, style mismatches against communication-style.md
- **Low** (`L{n}`): typos, minor wording nitpicks, cosmetic inconsistencies

Number findings sequentially within each severity.

### Re-Review Verification

If a previous review exists, verify each previous finding:

- **RESOLVED** — fix confirmed in review-fix commits
- **PARTIALLY_RESOLVED** — attempted but incomplete
- **UNRESOLVED** — not addressed
- **REGRESSED** — fix introduced new problems

Also check for new issues introduced by remediation.

### Running Validation

Phase 4 has `validations: []` for every task. There are no mechanical checks to re-run. Record in the Validation Results table:

- Type-check: N/A (no TypeScript modified)
- Lint: N/A (no lint target)
- Tests: N/A (no tests)
- Build: N/A (no build target)

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE** — changes are sound; Phase 5 may proceed to replicate; minor issues can be addressed later
- **REQUEST_CHANGES** — issues need fixing before Phase 5 begins; specifically, any HIGH finding that would propagate into Phase 5 replication
- **BLOCK** — critical issues must be resolved immediately; mark the most relevant task as `status: failed` in `tasks/index.yaml`

Make the Phase 5 replication-readiness verdict explicit in the overall recommendation.

## Output Format

Save the report to `.context/praxis/specs/discovery-framework/reviews/phase-4-review.md`. If this is a re-review, save to `phase-4-re-review.md`.

Follow the phase-review template's structure: Summary / Re-Review Status (if applicable) / Changes Overview / Validation Results / What's Good / Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations / Recommendation.

Keep the three sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) equally prominent. Do not subordinate any section to the others.

Use the authoring-project identifier set (`wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app`) for the portability grep in F2; this list matches the Phase 3 precedent and the evaluator's layer-3 set.

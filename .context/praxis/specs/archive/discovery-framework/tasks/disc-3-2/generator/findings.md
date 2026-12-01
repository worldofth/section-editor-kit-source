# Audit Findings: disc-3-2 — Init Route End-to-End Validation

## Header

- **Audit date**: 2026-04-24
- **Task ID**: disc-3-2
- **Auditor**: generator agent (Claude Sonnet 4.6)
- **Working-tree-at-start assertion**: Clean — `git status` showed "nothing to commit, working tree clean" before any simulation steps.
- **Target audited**: `.frameworks/discovery/routes/init/SKILL.md` (disc-3-1's deliverable)
- **Copy-source surface assertion**: Confirmed 13 subdirectories under `.frameworks/discovery/templates/questions/` and 13 markdown files under `.frameworks/discovery/templates/frameworks/` — both surfaces match the expected 13-framework count.
- **Simulation-isolation assertion**: `.context/discovery/` did not exist at audit start (confirmed `ls .context/discovery/` returned "No such file or directory"). Created during simulation; deleted via `rm -rf .context/discovery/` before handoff. Post-cleanup `git status` shows clean tree.

---

## Summary

**Counts by severity**: 0 critical, 2 high, 1 medium, 0 low (cosmetic sweep returned clean).

**Overall verdict**: Init produces a functionally correct `.context/discovery/` tree with all required files, correctly structured YAML, and accurate registry counts. A fresh agent following the route *can* produce a usable scaffold. However, two high-severity findings introduce meaningful execution risk: (1) the nested fenced-code-block structure in File 2 of 9 (session.md template) creates a parsing ambiguity that may cause an agent to omit the YAML appendix block from the written file; and (2) the copy step prose description omits a concrete shell-command form, creating risk that an agent issues `cp -r source/ dest/` instead of `cp -r source/* dest/`, producing a nested directory rather than a flat copy. Both findings affect the runnable-procedure correctness that the evaluator's document-level check did not surface.

---

## Per-Step Verdict Table

| Step | Verdict | Notes |
|---|---|---|
| Step 1 — Pre-flight idempotence / refusal | pass | Decision logic is correct (two-branch); refusal message has `<entries>` placeholder, two recovery paths, and "No files were written or modified." assertion. Simulation confirmed a dummy `.probe` entry triggers refusal correctly. |
| Step 2 — Directory creation | pass | Lists exactly 6 directories in parent-before-child order. All 6 created successfully in simulation. `subjects/` note and `questions/`/`frameworks/` destination note are present. |
| Step 3 — Inline scaffold files (9) | partial | All 9 files write correctly to the stated paths. YAML files parse without errors. However, File 2 (session.md) contains a nested fenced block structure (outer ```markdown, inner ```yaml) that creates a parsing ambiguity — see Finding H-1 for detail. |
| Step 3 — Copy steps (2) | partial | Post-condition is correctly stated (13 subdirs in questions/, 13 md files in frameworks/). Both copies produce correct results when executed with `cp -r source/* dest/`. However, no concrete shell command is provided — prose only — creating execution risk if an agent uses `cp -r source/ dest/` instead. See Finding H-2. |
| Step 4 — Verification (4a, 4b, 4c, 4d) | pass | All sub-steps are executable. 4a lists the correct 6 directories. 4b table has 11 rows covering all 9 inline files plus 2 copy destinations with non-empty assertions. 4c instructs parsing all YAML files and confirms registry counts. 4d has the correct on-failure stop-and-fix instruction. |
| Step 5 — Success report | pass | Counts are accurate: 6 directories, 9 inline scaffolds, 13 framework-definition files, 13 framework question corpora. All four category skills named. Directory line correctly notes 5 named subdirs plus the parent. |

---

## Findings

### High Severity

#### H-1: Nested Fenced Code Blocks in File 2 of 9 (session.md) Create Parsing Ambiguity

- **Category**: inline-scaffold
- **Severity**: high
- **Symptom**: The SKILL.md's File 2 block (lines 183–233) wraps the session.md content in an outer ` ```markdown ` fence. Within that outer fence, the `## Structured appendix` section contains an inner ` ```yaml ` block (line 207), which closes with ` ``` ` at line 232. The outer markdown fence closes with a second ` ``` ` at line 233 — two consecutive back-tick fences appear at lines 232–233. Markdown parsers and LLM agents parsing the raw SKILL.md may interpret the line-232 ` ``` ` as closing the outer fence (not the inner yaml block), treating the inner YAML block as residing outside the outer fence. The result is an agent that writes `session.md` without the `## Structured appendix` yaml block, producing a session template that lacks the machine-readable metadata structure the `category-retrospective` route depends on.
- **Expected**: An agent reading File 2 of 9 and writing `.context/discovery/templates/session.md` produces a file whose `## Structured appendix` section contains a complete `yaml` code block with the five fields (`questions_deployed`, `lenses_touched`, `skipped_frameworks`, `session_retrospective`, `re_entry`).
- **Observed in simulation**: The simulation (this auditor) correctly interpreted both fences and wrote the full content because it read the raw SKILL.md text carefully. An agent relying on rendered markdown parsing may not — the double ` ``` ` at lines 232–233 is the ambiguity source.
- **Suspected fix location**: `.frameworks/discovery/routes/init/SKILL.md`, `### File 2 of 9 — .context/discovery/templates/session.md` section, lines 183–233.
- **Proposed fix shape**: Wrap the outer fence using indented code blocks (4-space indent) rather than triple-backtick ` ```markdown ` delimiters, so the inner ` ```yaml ` block is unambiguously content rather than a SKILL.md-level fence. Alternatively, use a longer fence delimiter (e.g., four backticks) for the outer fence to prevent collision with the inner three-backtick delimiter. The evaluator's Phase Q observation on disc-3-1 iteration 1 noted this pattern; it is elevated here to a high finding based on runnable-procedure testing.

---

#### H-2: Copy Step Omits Concrete Shell Command, Creating Nested-Directory Risk

- **Category**: copy-step
- **Severity**: high
- **Symptom**: The copy sub-steps in `### Copy seed content from the framework-layer templates` (lines 553–578) describe the copy operations in prose with Source/Destination/Mode triplets but provide no actual shell command. An agent executing this route must infer the correct shell invocation. The two common forms of `cp -r` have different semantics: `cp -r source/* dest/` copies the *contents* of source into dest (correct), while `cp -r source/ dest/` copies source *as a subdirectory* of dest (incorrect, producing `.context/discovery/questions/questions/` and `.context/discovery/frameworks/frameworks/`). The route's post-condition statement ("`.context/discovery/questions/` contains exactly 13 framework-id subdirectories") allows an agent to self-correct at Step 4 if the wrong form is used — but only if the agent re-checks before claiming success. The ambiguity lives in Step 3.
- **Expected**: The copy step provides a concrete executable command or clarifies the shell form explicitly (e.g., "Use `cp -r source/* dest/` — note the trailing `/*` to copy contents, not the source directory itself").
- **Observed**: Prose-only description with Source/Destination/Mode triplets (lines 561–565 and 569–573). The simulation used `cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/` (correct form) and produced 13 subdirectories correctly. The wrong form would produce a nested directory tree that Step 4's directory check would catch, but only after the copy had already run incorrectly.
- **Suspected fix location**: `.frameworks/discovery/routes/init/SKILL.md`, `### Copy seed content from the framework-layer templates` section, lines 561–573 (the two indented code blocks showing Source/Destination/Mode triplets).
- **Proposed fix shape**: Supplement each Source/Destination/Mode triplet with an actual shell-command example, specifying the `/*` glob form and a parenthetical note explaining why the `/*` form is required. Example addition:
  ```
  cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/
  # Trailing /* copies directory contents, not the directory itself
  ```

---

### Medium Severity

#### M-1: Copy Step 1 Description Understates Question-File Count per Framework

- **Category**: copy-step
- **Severity**: medium
- **Symptom**: The copy step description for the questions corpus (line 559) states each framework subdirectory contains "an `index.yaml` plus one markdown file per question in that framework's corpus." The phrase "one markdown file per question" is technically accurate (one file per each question entity) but is ambiguous — an agent might read "one markdown file" as a count of one total markdown file rather than one file per question item. The actual corpora each have between 5 and 8 question markdown files.
- **Expected**: The description should unambiguously convey that each subdirectory contains multiple markdown files — one per question — not just a single file total.
- **Observed**: Simulation confirmed 5–8 question files per framework: archetypes (6), cx-journey (7), dharma (6), dunford-positioning (7), empathy-map (7), golden-circle (7), ideal-client (6), ikigai (7), jobs-to-be-done (7), storybrand (8), three-word-brief (5), three-word-brief-voice (5), value-proposition (7).
- **Suspected fix location**: `.frameworks/discovery/routes/init/SKILL.md`, `### Copy seed content from the framework-layer templates`, line 559.
- **Proposed fix shape**: Reword to "each containing an `index.yaml` and one markdown file per question in that framework's corpus (typically 5–8 question files per corpus in the Phase 2 seed set)."

---

## Recommendations for Successors

The two high-severity findings (H-1, H-2) and one medium finding (M-1) together represent a moderate remediation effort. Aggregate estimate: 1–2 hours for a focused remediation task.

**H-1 (nested fence)** is the highest-priority fix. It affects the session artefact template, which is the most frequently written artefact in the workshop workflow. If an agent omits the YAML appendix from session.md, every downstream `category-retrospective` invocation that reads the session appendix will fail or produce empty signal. The fix is local (one section in SKILL.md, lines 183–233) and well-defined.

**H-2 (copy step)** is second priority. The fix is additive — insert a concrete shell command example into the two copy-step code blocks. The post-condition statement at lines 575–578 already provides recovery signal at Step 4. H-2 reduces the risk of the self-correction loop occurring.

**M-1 (file count phrasing)** is low effort (one sentence reword) and can be bundled with H-2 into a single remediation pass on the copy-step section.

**Decomposition recommendation**: A single remediation task can close all three substantive findings (H-1, H-2, M-1) in one pass. All changes are isolated to Step 3 of the SKILL.md and do not touch each other's locations.

---

## Out-of-Scope Observations

These items were noticed during the audit but are not within the init-route validation scope. Code was left untouched.

1. **`routes.md` status paragraph is stale**: `.frameworks/discovery/routes.md` states "No routes are currently authored. ... their `SKILL.md` files do not yet exist on disk." This is now incorrect — `init/SKILL.md` exists as of disc-3-1. The Status paragraph needs updating. This is disc-3-3's scope.

2. **`routes.md` positioning category description is incomplete**: The `discovery-positioning` route description lists "the positioning-category frameworks (April Dunford positioning, jobs-to-be-done)" but the positioning category has three frameworks (`dunford-positioning`, `three-word-brief`, `jobs-to-be-done`). The `three-word-brief` framework is absent from the description. Out of scope for init audit; relevant to disc-3-3 or workshop-route authoring phase.

3. **Discovery init Step 4d is a superset of praxis init Step 4d**: Discovery init's Step 4d condition list ("If any directory is missing, any file is missing, any file fails to parse, or the registry's counts do not match the enumerable on-disk reality") is more complete than praxis init's version. This is an improvement, not a deficiency. Recorded for completeness.

---

## Git Status Confirmation

After simulation cleanup (`rm -rf .context/discovery/`) and before handoff, `git status` showed:

```
On branch main
nothing to commit, working tree clean
```

The only files created during this task are within the task folder:

- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/generator/findings.md` — this deliverable (new file)
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/generator-result-1.md` — generator-result handoff (new file)
- `.context/praxis/specs/discovery-framework/tasks/disc-3-2/handoffs/process-reflection-generator.md` — process reflection (new file)

No files under `.context/discovery/` or `.frameworks/discovery/routes/init/` are modified, staged, or present.

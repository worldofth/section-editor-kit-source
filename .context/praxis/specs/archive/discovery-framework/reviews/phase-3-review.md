# Phase 3 Review — discovery-framework

- **Spec**: discovery-framework
- **Phase**: 3 — Init route and context scaffold
- **Reviewer**: disc-3-review (Opus 4.7, 1M context)
- **Date**: 2026-04-24
- **Previous review**: none (first Phase 3 review)
- **Tasks reviewed**: disc-3-1, disc-3-2, disc-3-3
- **Commits reviewed**: `fa583284` (disc-3-1), `7295cfc1` (disc-3-2), `4629a848` (disc-3-3)

---

## Summary

Phase 3 delivers a structurally-sound, portability-clean, pattern-conformant discovery init route. The SKILL.md mirrors praxis init's five-step shape, hardcodes the 13-framework Option A registry with the correct 4/3/3/3 distribution including the deliberately-preserved `three-word-brief-voice` entry, enforces idempotence with a two-recovery-path refusal, and enumerates an 11-row verification table for both inline files and copy destinations. The disc-3-2 audit held no-fix discipline perfectly (`.context/discovery/` does not exist at HEAD; no edits to the target SKILL.md) and surfaced three substantive findings via end-to-end simulation. The disc-3-3 routes.md update is maximally minimal — a single paragraph replacement, trigger phrases already matched.

Two high-severity audit findings from disc-3-2 (H-1 nested fence in session.md template, H-2 copy-step missing concrete shell command) and one medium (M-1 ambiguous file-count phrasing) remain unremediated. These are execution-risk items that materially affect init's runnable-procedure reliability and must be addressed before Phase 4's category skills consume the session-artefact template. The disc-3-2 audit explicitly deferred remediation to this phase-review gate, which is the correct routing.

No portability leaks. No framework-count errors. No no-fix-discipline violations. No scope-containment drift. All three tasks passed their evaluator verdicts cleanly.

**Recommendation: REQUEST_CHANGES** — the three audit findings (H-1, H-2, M-1) are in-scope for Phase 3 and must be fixed before Phase 3 is marked complete. A single review-fix remediation task on `.frameworks/discovery/routes/init/SKILL.md` closes all three.

---

## Changes Overview

| Task | Commit | Files changed | Net effect |
|------|--------|---------------|-----------|
| disc-3-1 | `fa583284` | New: `.frameworks/discovery/routes/init/SKILL.md` (667 lines) + task-folder handoffs | Authored discovery init route mirroring praxis init shape |
| disc-3-2 | `7295cfc1` | New: `tasks/disc-3-2/generator/findings.md` + task-folder handoffs | End-to-end audit deliverable; no code changed |
| disc-3-3 | `4629a848` | Modified: `.frameworks/discovery/routes.md` (1 paragraph) + task-folder handoffs | Status paragraph reflects init authored/usable; init entry unchanged (already matched) |

**Outside-scope modifications**: none. Every commit touched only the files its task owned plus task-folder bookkeeping (`handoffs/`, `progress/`, `tasks/index.yaml`).

**Working-tree state at review**: clean. `.context/discovery/` does not exist on disk (confirmed via `ls`). No residual simulation artefacts from disc-3-2.

---

## Validation Results

Phase 3 has `validations: []` on every task. No mechanical checks were runnable.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript modified |
| Lint | N/A | No lint target for markdown content |
| Tests | N/A | No test suite for framework content |
| Build | N/A | No build target |
| Portability grep (F2) | passed | Zero matches against `.frameworks/discovery/routes/init/SKILL.md` and `.frameworks/discovery/routes.md` on the full authoring-project prohibit list |
| Framework-count integrity (F3) | passed | `total_frameworks: 13`, 13 entries in `frameworks:` array, 4/3/3/3 distribution, all 13 authoritative IDs present including `three-word-brief-voice` |
| Idempotence of .context/discovery/ on disk (F4) | passed | Directory does not exist at HEAD — disc-3-2 restored cleanly |

---

## What's Good

- **Praxis-init pattern fidelity (F1)**: Five `## Step` headings in order, exactly 9 `### File N of 9` inline headings, four Step 4 sub-steps (4a directory check, 4b file check, 4c format validity, 4d on failure), and a closing "What This Route Does NOT Do" section. The only step-title drift is Step 3's "Write Scaffold Files and Copy Seed Content" (praxis is "Write Scaffold Files"), and that drift is justified and recorded in the generator handoff — discovery init genuinely has a dual inline-plus-copy shape that the title should name.
- **Two-recovery-path refusal**: Step 1's refusal message includes the `<entries>` placeholder, both recovery paths (`rm -rf .context/discovery` regenerate; hand-write from Step 3's code blocks), and the "No files were written or modified." closing assertion.
- **Success-report count coherence**: Step 5 asserts "6 directories and wrote 9 scaffold files inline plus copied 13 framework-definition files and 13 framework question corpora" — every count matches Step 2 (6 dirs), Step 3 (9 inline + 2 copy steps), and the framework registry's `total_frameworks: 13`.
- **Framework-count correctness (F3)**: The registry preserves the deliberate-contrast split between `three-word-brief` (positioning) and `three-word-brief-voice` (messaging) per the disc-2-review Option A human decision. Every one of the 13 authoritative IDs is present; no silent merge to 12.
- **Portability (F2)**: Zero authoring-project identifiers in the init SKILL.md, routes.md, or any inline scaffold body. The `preferences.yaml` stub invents generic field names (`facilitator_tone`, `question_weight_bump_increment`, etc.) rather than leaking project config shape.
- **No-fix discipline (F4)**: disc-3-2's commit `7295cfc1` touched only `tasks/disc-3-2/generator/findings.md`, the task handoffs, progress/session files, and the tasks index. No modifications to `.frameworks/discovery/routes/init/SKILL.md`, `.frameworks/discovery/routes.md`, `.frameworks/discovery/templates/`, or `.context/discovery/`. The generator's post-simulation `rm -rf .context/discovery/` was complete — no residue at HEAD.
- **Acceptance-reasoning quality (F5)**: disc-3-1's generator-result-1.md Acceptance Reasoning section is enumerable rather than prose-summary. It names frontmatter field counts, directory-list length and order, 9 file paths in order, 11-row verification-table shape, 4/3/3/3 distribution by explicit ID, and binds each claim to a structural location. Spot-checked against the SKILL.md: every structural claim verified — no divergence.
- **Routes.md scope containment (F6)**: disc-3-3's diff is exactly one hunk (1 paragraph replaced) against the Status section. The init entry's trigger phrases were already a byte-for-byte match with the SKILL.md frontmatter — no reconciliation edits needed. Routes.md headings, neighbour entries, and link paths are byte-identical to pre-edit.
- **Audit specificity (disc-3-2)**: All three findings name file, section heading, line range, symptom, observed-in-simulation, proposed-fix shape. Severity calibration is defensible (H-1 and H-2 both propagate downstream failure modes beyond init itself).
- **Out-of-scope discipline (disc-3-2)**: Three items noticed during simulation (stale routes.md status, positioning-entry framework list incompleteness, Step 4d superset observation) were recorded and left untouched. Two of them (status, positioning list) are `routes.md` edits that belong to downstream tasks; the third is a positive observation.

---

## Section 1 — Code Findings

### Critical

None.

### High

**H1 — Unremediated audit finding H-1 (nested fence in session.md template)**

- **Source**: disc-3-2 findings.md H-1
- **File**: `.frameworks/discovery/routes/init/SKILL.md`, lines 183–233 (`### File 2 of 9 — .context/discovery/templates/session.md`)
- **Symptom**: The File 2 code block uses a ` ```markdown ` outer fence. Inside it, the session template's `## Structured appendix` section contains a ` ```yaml ` inner fence (line 207) closing with ` ``` ` at line 232, followed by the outer fence's closing ` ``` ` at line 233. Two consecutive triple-backtick delimiters. An LLM agent parsing the raw SKILL.md may close the outer fence at line 232 and read line 233's ` ``` ` as an orphan, writing `session.md` without the structured-appendix YAML block.
- **Downstream impact**: Every `category-retrospective` invocation reads the session's structured appendix to extract `questions_deployed`, `lenses_touched`, `skipped_frameworks`, `session_retrospective`, and `re_entry`. A session template missing that block propagates empty or missing signal into the evolution loop — this finding is not init-local, it is workshop-wide.
- **Verified independently**: confirmed the fence pattern at lines 207 (` ```yaml ` inner open), 232 (` ``` ` inner close), 233 (` ``` ` outer close) via direct SKILL.md read. The ambiguity is real; the evaluator of disc-3-1 also noted this as an "observation" in Phase Q, which disc-3-2's simulation elevated to High on runnable-procedure grounds.
- **Fix shape (from audit)**: either wrap the outer template as a 4-space-indented code block (no outer fence collision) or use a four-backtick outer fence so the inner three-backtick YAML block is unambiguously content.

**H2 — Unremediated audit finding H-2 (copy step omits concrete shell command)**

- **Source**: disc-3-2 findings.md H-2
- **File**: `.frameworks/discovery/routes/init/SKILL.md`, lines 553–578 and specifically lines 561–573 (the two Source/Destination/Mode triplet blocks in `### Copy seed content from the framework-layer templates`)
- **Symptom**: Both copy directives are prose-only. An agent must infer the shell invocation. `cp -r source/ dest/` copies `source` as a subdirectory of `dest`, producing `.context/discovery/questions/questions/` and `.context/discovery/frameworks/frameworks/`. Only `cp -r source/* dest/` produces the intended flat copy.
- **Downstream impact**: Step 4's directory check would detect the wrong structure, but only after the copy has already run. The self-correction loop adds friction and carries the risk that an agent miscounts nested directories and reports success incorrectly. The prose post-condition at lines 575–578 does state the flat-structure outcome, but the gap between directive and post-condition is where the failure mode lives.
- **Verified independently**: confirmed lines 561–565 and 569–573 contain Source/Destination/Mode triplets with no concrete command. The simulation (disc-3-2) produced correct output only because the auditor used the `/*` glob form; an uninstructed agent has no such bias.
- **Fix shape (from audit)**: supplement each Source/Destination/Mode triplet with an explicit shell command line, e.g. `cp -r .frameworks/discovery/templates/questions/* .context/discovery/questions/`, and a single-line explanation of why the `/*` glob is required.

### Medium

**M1 — Unremediated audit finding M-1 (file-count phrasing ambiguity in copy-step description)**

- **Source**: disc-3-2 findings.md M-1
- **File**: `.frameworks/discovery/routes/init/SKILL.md`, line 559
- **Symptom**: The questions-corpus copy-step description says each framework subdirectory contains "an `index.yaml` plus one markdown file per question in that framework's corpus." The phrase "one markdown file per question" is technically correct (one file per question entity) but parseable as "exactly one markdown file total per subdirectory." The actual corpora hold 5–8 question markdown files each.
- **Downstream impact**: Prose-level; unlikely to cause execution failure. Could mislead an agent's post-condition mental model, weakening the Step 4b "Non-empty?" assertion ("contains 13 framework-id subdirectories, each with an `index.yaml` and one or more question detail markdown files") relative to the Step 3 prose.
- **Fix shape (from audit)**: reword to "each containing an `index.yaml` and one markdown file per question in that framework's corpus (typically 5–8 question files per corpus in the Phase 2 seed set)."

**M2 — routes.md discovery-positioning framework list remains incomplete (pre-existing, noted)**

- **Source**: disc-3-2 findings.md out-of-scope observation 2
- **File**: `.frameworks/discovery/routes.md`, line 25 (`discovery-positioning` entry)
- **Symptom**: The description lists "April Dunford positioning, jobs-to-be-done" — two of the three positioning-category frameworks. The registry in `init/SKILL.md` File 1 enumerates three: `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`.
- **Scope decision**: disc-3-3's prompt scoped permitted regions to the Status paragraph and the init entry. This entry is the `discovery-positioning` route's description, which is not init. disc-3-3 correctly left it alone; it is not a Phase 3 regression, it is pre-existing Phase 1 content that missed the Option A resolution.
- **Action**: no Phase 3 remediation required. Record as a to-fix for disc-5-1 (authors discovery-positioning SKILL.md) or disc-5-4 (routes.md update to mark category skills authored). The Phase 5 tasks' `lessons` arrays already include `three-layered-portability-discipline` and `acceptance-criteria` — they need to add a pointer to the positioning-list fix when touched.
- **Severity note**: Medium because the registry is authoritative and the route description diverges from it; an agent reading routes.md to decide whether to load `discovery-positioning` sees an incomplete picture. But the divergence does not produce incorrect behaviour at init time, only at workshop-skill dispatch time — hence not a Phase 3 blocker.

### Low

None.

---

## Section 2 — Lesson Recommendations

### Prescribed-vs-applied verification

Three lessons were prescribed in disc-3-1 (`three-layered-portability-discipline`, `acceptance-criteria`, `two-pass-acceptance-audit`); one in disc-3-2 (`out-of-scope-validation`); none in disc-3-3 (though disc-3-3's generator-result self-reported `three-layered-portability-discipline`).

| Task | Prescribed | Self-reported | Code evidence |
|------|-----------|--------------|--------------|
| disc-3-1 | 3LP, acceptance-criteria, two-pass-audit | all 3 | 3LP: F2 grep zero matches, preferences.yaml stub uses invented generic field names — confirmed. acceptance-criteria: Acceptance Reasoning is enumerable with file/line/field specificity — confirmed via spot-check (F5). two-pass-audit: evaluator result has explicit `### Pass 1 / ### Pass 2` subsections with independent verification — confirmed. |
| disc-3-2 | out-of-scope-validation | out-of-scope-validation | Three out-of-scope items (stale status, positioning list, Step 4d superset) were recorded in findings.md's "Out-of-Scope Observations" section and left untouched in the commit — confirmed. |
| disc-3-3 | (none) | 3LP | F2 grep on routes.md zero matches; revised Status paragraph uses generic phrasing ("a fresh `.context/discovery/` tree", "all 13 frameworks") — confirmed. Tasks-index entry should be updated to record this lesson application. |

All lesson applications verified against code. No discrepancies.

### New lesson candidates

**Candidate L1 — `nested-fence-in-template-scaffolds`** (new, Weight 3, Category `architecture`)

- **Observation**: disc-3-1's evaluator noted the nested-fence ambiguity as a "Phase Q observation, not a finding" on document-level review. disc-3-2's runnable-procedure simulation elevated it to a High finding. The gap between document-level pattern-parity and runnable-procedure correctness is a signal worth capturing: fenced code blocks that contain templates with their own fenced blocks need a disambiguation strategy (indented outer, longer outer delimiter, or explicit out-of-band language hint), and reviewers should look for this pattern specifically in any skill that scaffolds template files.
- **Evidence**: disc-3-2 findings H-1; disc-3-1 evaluator Phase Q observation.
- **Application tier**: full-detail for `create-spec`, `create-plan`, `create-tasks` authoring future skill-scaffolding tasks; index-only elsewhere.
- **Summary one-liner**: "Template scaffolds with inner fenced blocks need fence-disambiguation (indented outer or longer-delimiter outer) to avoid double-` ``` ` collisions that LLM parsers mis-close."

**Candidate L2 — `prose-only-copy-step-risk`** (new, Weight 3, Category `process`)

- **Observation**: disc-3-1 described copy operations in prose with Source/Destination/Mode triplets. This passed document-level review but failed runnable-procedure review (H-2). Copy semantics depend on trailing slash and glob form; prose alone cannot disambiguate. Lesson: when a skill prescribes a shell operation where the concrete form materially changes the outcome (cp, rsync, mv, etc.), the skill should include an explicit command line, not prose triplets — otherwise an audit-stage finding is nearly guaranteed.
- **Evidence**: disc-3-2 findings H-2.
- **Application tier**: full-detail for any skill-authoring task with copy/move operations; index-only elsewhere.
- **Summary one-liner**: "Skill routes that issue copy/move/sync operations must include explicit command lines, not prose triplets — semantic differences between e.g. `cp -r source/ dest/` and `cp -r source/* dest/` are invisible to prose-level review."

**Candidate L3 — `runnable-procedure-audit-vs-document-review` reinforcement** (existing or new, Weight 3, Category `testing`)

- **Observation**: disc-3-1's evaluator ran document-level checks (grep, structure, counts, acceptance-reasoning pass-2) and passed the SKILL.md. disc-3-2 ran an end-to-end simulation and surfaced three substantive findings the evaluator's document-level review could not reach. This validates the audit task as a distinct verification layer and suggests the template should explicitly name the runnable-procedure dimension that document-level review cannot cover.
- **Evidence**: compare disc-3-1 evaluator-result-1.md (document-level, zero findings) with disc-3-2 findings.md (runnable-procedure, three findings). The evaluator's Phase Q observation on nested fences was correctly characterised as "not a finding" at document level — the finding only exists when an agent's parsing is simulated.
- **Application tier**: full-detail for `create-tasks` and any phase-review.
- **Summary one-liner**: "Document-level pattern-parity review and end-to-end simulation review are complementary, not redundant — runnable-procedure findings surface only under simulation and should not be expected from document-level evaluators."
- **If this already exists in a form**: consolidate rather than duplicate. Check `lessons/index.yaml` under process/testing categories for `audit-vs-review` or similar entries.

### Existing lessons reinforcement

- `three-layered-portability-discipline` continues to work — layer 1 (authoring) caught every Phase 3 write attempt; layer 3 (confirmatory grep) passed zero matches on both files. No leak pattern detected.
- `acceptance-criteria` + `two-pass-acceptance-audit` worked as designed on disc-3-1. Note: their document-level success against disc-3-1 and subsequent audit-level finding of issues in the same file is not a failure of these lessons — it is evidence that they operate at document level and need `runnable-procedure-audit-vs-document-review` (L3 above) as a complement.

---

## Section 3 — Template Catalogue Recommendations

### Usage pattern across Phase 3

- disc-3-1: `advisory_template: generator/skill-implementation.md`. Used as-is.
- disc-3-2: `advisory_template: generator/audit.md`. Used as-is; the audit-procedure.md context file was extensive and well-scoped.
- disc-3-3: `advisory_template: generator/skill-implementation.md`. Reused for a minimal routes.md edit — the template is broader than needed but didn't introduce friction.

### Recommendations

**T1 — Add a runnable-procedure dimension to the generator/audit.md template**

The disc-3-2 audit produced three findings that are precisely the kind of issue document-level review misses. The audit template should explicitly name a "runnable-procedure simulation" step distinct from "document-level pattern-parity" and prompt the auditor to list findings that require simulation to surface. The disc-3-2 findings.md is a reasonable example-shape; promoting its per-step-verdict-table and simulation-isolation-assertion header fields into the template would help future audit tasks be equally structured.

**T2 — Add a fence-disambiguation checklist to the generator/skill-implementation.md template's review section**

If lesson L1 (`nested-fence-in-template-scaffolds`) lands, the skill-implementation.md template should include a pre-commit check: "If this skill scaffolds template files that themselves contain fenced code blocks, verify the outer fence uses a disambiguation strategy (4-space indent, longer delimiter)." This would have prevented H-1 at authoring time.

**T3 — generator/skill-implementation.md for minimal-edit tasks (disc-3-3-class)**

disc-3-3 was a 15-minute, 1-paragraph-edit task using the skill-implementation template. The template fits, but a "minimal-scope-edit" variant that emphasises scope-containment, explicit permitted-region identification, and minimal-diff verification would reduce the prompt overhead for disc-5-4, disc-7-2, and similar small routes.md updates later in the plan. Not a Phase 3 blocker — a template-catalogue evolution to consider before Phase 5.

**T4 — Customisations applied across multiple Phase 3 tasks (candidates for template modification)**

- All three Phase 3 tasks had `validations: []`. The Phase 3 prompt explicitly noted this; it is a design fact (framework content has no mechanical checks). The phase-review template should continue to handle `validations: []` gracefully, and future phases with `validations: []` should pre-emptively skip the mechanical-checks validation table build rather than populating it with N/A rows. Not a blocking issue.
- All three tasks had `diagrams: []`. The template gracefully handled this. No change needed.
- All three tasks' prompts included an explicit list of `context-references.md` files; process reflections across all three tasks report the parallel multi-read pattern as friction-free. This is a generator-prompt effectiveness signal — the well-specified static-context list eliminates discovery loops. Worth capturing as a template convention.

### Static context files

All static context files (audit-procedure.md for disc-3-2, context-references.md for each) were used. None were unused. No orphan files detected.

### Pipeline step coverage

All four pipeline steps (task-creation, generator, evaluator, documentation) ran for every task. No skips.

---

## Process Observations

### Common friction (across multiple Phase 3 tasks)

- **Write tool blocked for findings deliverable (disc-3-2 only)**: the subagent-level "Subagents should return findings as text, not write report files" error blocked Write on `generator/findings.md`, requiring a Bash heredoc workaround. This is infrastructure-level, not task-level. The audit-procedure.md could note this as a known constraint and name the heredoc pattern. No other Phase 3 task hit this.
- **Simulation note-taking before cleanup (disc-3-2 only)**: the audit procedure's Step 4 (restore) before Step 5 (write findings) means observations must be complete before `rm -rf`. The generator navigated this correctly but flagged it as a checkpoint-needing pattern. Adding an "observation checkpoint" note between the simulation and cleanup steps in audit-procedure.md would reduce risk.

### Effective patterns

- Parallel multi-file reads at task start (all three tasks' generators did this successfully, no retries, no missed files). The 1M context window absorbed the full working set without rereads.
- Explicit context-reference listing in each task prompt (eliminated CLI discovery loops entirely).
- Generator-result Acceptance Reasoning as enumerable structural claims (disc-3-1) — enables mechanical Pass-2 verification.
- Per-step verdict tables in audit deliverables (disc-3-2) — makes auditor claims directly checkable against evaluator expectations.

### Task-creation intent vs. execution

- disc-3-1: task-creation intent (praxis-init shape, 13-framework registry, Option A preservation) executed exactly. Zero deviations in the generator-result.
- disc-3-2: audit-procedure.md was comprehensive. Generator followed it Step 0 through Step 5 without skipping any sub-step. Zero deviations.
- disc-3-3: task-creation intent (status paragraph revision + trigger-phrase reconciliation) executed exactly. The trigger-phrase reconciliation collapsed to a no-op because the SKILL.md and routes.md already matched — this is an outcome, not a deviation. The commit's diff is minimal (1 paragraph), honouring the scope-containment rule.

---

## Recommendation

**REQUEST_CHANGES**

Three audit findings (H1 nested fence, H2 copy-step command gap, M1 file-count phrasing) remain unremediated. All three are in `.frameworks/discovery/routes/init/SKILL.md`, all three were surfaced by the in-phase audit (disc-3-2), all three affect init's runnable-procedure reliability, and all three were deferred to this review gate by design. The disc-3-2 audit explicitly routed them here for a human-decision remediation gate.

A single review-fix task can close all three (estimated 30min–1hr):

1. H-1: fix the File 2 nested fence in `.frameworks/discovery/routes/init/SKILL.md` lines 183–233 (4-space-indent outer wrap or 4-backtick outer delimiter).
2. H-2: add concrete `cp -r source/* dest/` command lines to the two copy-step code blocks at lines 561–573, with a brief note on why the `/*` glob is required.
3. M-1: reword line 559 to clarify "one markdown file per question" as a per-question count, not a per-subdirectory total.

M-2 (routes.md positioning-list incompleteness) does not block Phase 3 and should be deferred to Phase 5 (disc-5-1 or disc-5-4).

Phase 3 is otherwise structurally complete, portability-clean, and pattern-conformant. Once H-1, H-2, and M-1 are remediated and re-verified (a Phase 3 re-review), Phase 3 can proceed to Phase 4.

**No tasks marked `failed`** — the work is correct; the three findings are remediation scope, not verdict-inverting errors. A review-fix task and re-review cycle is the appropriate routing per the disc-3-2 handoff's explicit recommendation.

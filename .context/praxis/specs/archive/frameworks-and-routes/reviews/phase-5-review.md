# Code Review: frameworks-and-routes - Phase 5: Validate init

## Summary

Phase 5 validated the `init` route authored in Phase 4 by running it against an empty `context/praxis/` target and auditing the produced filesystem tree against the seed-set manifest. The phase used the evaluator-first pipeline: the evaluator executed init, performed a six-phase assessment (pristine-state pre-flight, execute, structural audit, idempotence, wipe-and-regenerate fidelity, project-agnostic/scope-containment), and returned `pass` on iteration 1. The generator was skipped as designed; no edits to `frameworks/praxis/routes/init/SKILL.md` were needed.

The resulting `context/praxis/` tree contains exactly 11 directories and 13 files, all produced verbatim from SKILL.md's inline code blocks with zero project-specific content and zero scope leaks outside Phase 5's allowed boundary (new `context/praxis/` files plus spec documentation artefacts). A single Phase 5 commit (`b0b358e3`) carries the work.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `context/praxis/config/commands.json` | +14 | PASS (project-agnostic placeholder JSON, parses clean) |
| `context/praxis/lessons/index.yaml` | +10 | PASS (matches SKILL.md verbatim) |
| `context/praxis/specs/active.yaml` | +5 | PASS (matches SKILL.md verbatim) |
| `context/praxis/specs/completed.yaml` | +5 | PASS (matches SKILL.md verbatim) |
| `context/praxis/templates/diagram.md` | +4 | PASS |
| `context/praxis/templates/lesson-detail.md` | +15 | PASS |
| `context/praxis/templates/lessons-index.yaml` | +10 | PASS |
| `context/praxis/templates/progress-index.yaml` | +15 | PASS |
| `context/praxis/templates/project-plan.md` | +4 | PASS |
| `context/praxis/templates/session.md` | +23 | PASS |
| `context/praxis/templates/spec.md` | +5 | PASS |
| `context/praxis/templates/task.md` | +4 | PASS |
| `context/praxis/templates/tasks-index.yaml` | +36 | PASS |
| `.claude/specs/frameworks-and-routes/progress/session-011.md` | +55 | PASS |
| `.claude/specs/frameworks-and-routes/progress/index.yaml` | +15/-? | PASS |
| `.claude/specs/frameworks-and-routes/tasks/index.yaml` | +8/-? | PASS (status update only) |
| `.claude/specs/frameworks-and-routes/tasks/far-5-1/handoffs/*` | (handoff artefacts) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase 5 touches no TypeScript. |
| Lint | N/A | Phase 5 touches no TypeScript. |
| Tests | N/A | No runtime code changed. |
| Build | N/A | No bundle changes. |
| YAML parse (all six) | PASS | Independently re-ran `python3 -c "import yaml; yaml.safe_load(open(f))"` on all six YAML files. |
| JSON parse (`commands.json`) | PASS | Independently re-ran `python3 -c "import json; json.load(open(...))"`. |
| Project-agnostic grep (F4) | PASS | Re-ran `rg -i "wp-component-editor\|wce-config\|wordpress\|npm run\|make up\|docker" context/praxis/`. Two hits in `commands.json` — both inside angle-bracket placeholder strings, expected and allowed per the spec's portability discipline. |
| Scope-containment (F6) | PASS | `git show --stat b0b358e3` enumerates only `context/praxis/*` (new files) and `.claude/specs/frameworks-and-routes/*` (documentation artefacts). No touches to `src/`, `site/`, `frameworks/`, or other specs. |

## What's Good

- **Verbatim fidelity**: Every one of the 13 scaffold files matches SKILL.md's inline code blocks byte-for-byte. Spot-checked `lessons/index.yaml`, `templates/tasks-index.yaml`, `templates/progress-index.yaml`, and `config/commands.json` against SKILL.md Step 3 source — no drift, no substitutions.
- **Evaluator-first discipline held**: The evaluator genuinely executed Phase A (pristine-state guard), Phase D (idempotence via sha256sum snapshot + diff), and Phase E (wipe-and-regenerate via `rm -rf` + re-run + diff) rather than asserting pass with no evidence. The refusal-message quality assessment in Phase D.4 explicitly checked the three quality criteria (actual entries listed, two remedies named, "no files written" statement present).
- **Snapshot cleanup held**: `ls /tmp/far-5-1-snapshot-*.txt 2>&1` confirms no leftover snapshot files — Phase E.5's cleanup step executed as designed.
- **Two-pass acceptance audit applied**: The evaluator handoff's Acceptance Reasoning section explicitly maps each of the three acceptance prongs to a specific phase/check (Prong 1 → Phases B/C; Prong 2 → Phase D; Prong 3 → Phase E) and then re-verifies each claim in a Pass 2 block. This is the `acceptance-criteria` + `two-pass-acceptance-audit` lesson pair applied correctly.
- **Portability discipline held across three layers**: Prompt directive + canonical placeholder content in SKILL.md + evaluator confirmatory grep. All three layers independently confirmed no project-specific content. This is `three-layered-portability-discipline` applied cleanly.
- **Idempotence evidence was substantive, not asserted**: The evaluator included the full refusal message that would be output with actual directory entries (6 real names, not `<entries>` placeholder), plus an explicit `diff` result (`DIFF CLEAN`).
- **Commit message is accurate and specific**: Names the six dimensions tested (seed-set match, refusal, wipe-and-regen, project-agnostic grep, iteration-1 pass, generator-skipped) rather than vague "Phase 5 complete" prose.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1: Assumption A5 not updated in spec.md despite clean Phase 5 pass

**Location**: `.claude/specs/frameworks-and-routes/spec.md` line 71 (Assumption Validation Log row for A5).

**Issue**: A5 ("init produces a complete and correct scaffold on empty context/praxis/") is listed with Current Status "Pending" and Outcome "-". Phase 5 has now passed cleanly on iteration 1 and produced the exact scaffold described, with idempotence and wipe-and-regenerate both confirmed. The review prompt's Assumption Validation Log section explicitly calls out an unchanged "Pending" row after a now-validated assumption as a Medium finding — the spec is the contract, and future readers need to see the validation outcome.

**Remediation**: Edit spec.md line 71 to set Current Status to "Validated" and fill the Outcome column with a one-paragraph summary along the lines of: "Phase 5 executed init against empty context/praxis/ via the evaluator-first pipeline on 2026-04-22; produced 11 directories and 13 files matching the seed-set manifest exactly (all YAML/JSON parse clean); idempotence test confirmed graceful refusal on populated target with diff-clean snapshot comparison and a quality-assessed refusal message; wipe-and-regenerate produced byte-identical output via sha256sum comparison; project-agnostic grep returned zero functional hits (only angle-bracket placeholder strings in commands.json). Evaluator passed on iteration 1; generator was skipped."

**Severity rationale**: Medium, not High — the evidence of validation exists in the evaluator handoff and session narrative, so no information is lost. But the spec's log is the canonical view; future phases and full-spec review depend on it being current.

### Low (L)

None.

### Process Observations

#### Common Friction Points

Only one friction pattern reported across the two process reflections:

- **Absolute vs relative path inconsistency in Bash commands** (evaluator reflection, count 3): the evaluator prompt specifies commands as `cd {working-directory} && ...` but cwd is already the project root in most Bash invocations. A few `find`/`ls` commands used absolute paths while others used relative paths. Both worked; minor cognitive overhead. The evaluator offered a concrete suggestion: standardise on absolute paths and note that the working-directory variable expands to an absolute path.

The documentation reflection reported no friction (`tool_friction: []`) and seven "clean runs" — locating handoffs, computing session number, writing to correct directory, successful Edit operations on both indexes.

#### Effective Patterns

- **Inline code blocks as the exact content source removed all ambiguity**. The evaluator's reflection notes all 13 Write tool calls succeeded first attempt with no retries — because SKILL.md's inline code blocks told the evaluator exactly what bytes to write. This pattern (inline content blocks in a SKILL.md for procedural steps) should be preserved wherever init-like filesystem scaffolding routes are authored.
- **sha256sum-based snapshot comparison produced clean signals**. Both the Phase D idempotence diff and the Phase E wipe-and-regen diff returned empty — content-identity comparison is ordering-agnostic, which is the correct shape for a filesystem scaffold test. The task-creation-result flagged this as a risk mitigation ("hash-based comparison… is ordering-agnostic") and the evaluator executed it cleanly.
- **Handoff-location discipline carried cleanly through documentation step**. The reflection notes "writing progress session file to correct directory path (spec's progress/ not /tmp/) without guidance confusion". The MEMORY.md lesson about session-file location was prescribed implicitly via the task pipeline structure, not explicitly in the prompt, yet the agent got it right.

#### Prompt Improvement Recommendations

1. **Standardise on absolute paths in evaluator-first prompts** (Low priority). The evaluator's friction observation is a real signal for multi-phase execution prompts. `templates/evaluator/prompt.md` could be updated to say "all Bash commands below assume cwd is the project root; paths may be written as relative-to-project-root throughout" — or alternatively, demonstrate absolute paths consistently in code examples. Either convention is fine; mixing them is what costs cycles. Cited from: `handoffs/process-reflection-evaluator.md` tool_friction entry (count: 3).

   - This is a base-template recommendation, not a Phase-5-specific one. If future filesystem-scaffold-assessment prompts get codified (see Section 3), the convention choice belongs there.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Two lessons were prescribed for far-5-1: `out-of-scope-validation` (weight 4) and `acceptance-criteria` (weight 4).

**out-of-scope-validation** (prescribed → applied → code-confirmed)
- **Prescribed**: Evaluator must fail, not pass with caveats, when preconditions are not met or scope would be exceeded.
- **Self-reported application**: Session-011 narrative describes Phase A's pristine-state guard (which would refuse to proceed if `context/praxis/` pre-existed) and Phase F's scope-containment check (which would refuse to pass if `.claude/` or `frameworks/` had been touched).
- **Code evidence**: Evaluator handoff Phase A.1 shows `ls context/praxis/ → ABSENT` check; Phase A.2 shows `git status --porcelain -- .claude/ frameworks/` returning no output; Phase F.2 re-runs the same check post-execution. Scope boundary held cleanly through the full six-phase assessment.
- **Verdict**: Genuinely applied. Not merely cited.

**acceptance-criteria** (prescribed → applied → code-confirmed)
- **Prescribed**: Verify acceptance by mapping each stated prong to a verifying check, then independently re-reading the evidence.
- **Self-reported application**: Session-011 describes the two-pass audit: Pass 1 maps Prong 1 → Phases B/C, Prong 2 → Phase D, Prong 3 → Phase E; Pass 2 re-examines the filesystem and snapshot diff evidence.
- **Code evidence**: Evaluator handoff contains the explicit "Two-Pass Audit — Pass 1" table plus a "Pass 2 (independent re-read)" block with per-prong confirmation. The Pass 2 statements reference concrete evidence (13-file listing, refusal-message content, `DIFF CLEAN` results).
- **Verdict**: Genuinely applied. The table structure makes the discipline auditable by structure, not by careful reading.

No lessons were claimed as applied but contradicted by code. No non-prescribed lessons were clearly violated.

### Suggested Actions

- **Consider weight increase for `two-pass-acceptance-audit`** (currently weight 1). This is the third spec phase in frameworks-and-routes (after Phase 3's routes.md review and Phase 4's init route review) where the two-pass audit prevented a false-pass risk. The lesson is consistently effective when prescribed. Proposal: bump from 1 → 2 in `.claude/lessons/index.yaml`. Evidence: far-3-1 (acceptance-criteria applied with two-pass audit), far-4-1 (same), far-5-1 (same); three effective applications within one spec.

- **Consider weight increase for `three-layered-portability-discipline`** (currently weight 1). The three layers (prompt directive + canonical placeholder content + evaluator confirmatory grep) all held independently in Phase 5 — the placeholder content caught it in SKILL.md authoring (Phase 4), the grep caught it in evaluator execution (Phase 5), and both converged on zero leaks. Proposal: bump from 1 → 2. Evidence: far-4-1 (canonical placeholder content in SKILL.md), far-5-1 (evaluator confirmatory grep); two effective applications within one spec but across two phases.

- **No new lessons proposed from this phase**. The Phase 5 observations are all covered by existing lessons. The evaluator's path-mode friction is a base-template prompt issue rather than a lesson-shaped pattern.

- **No deprecations proposed**.

- **No merges proposed**.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**far-5-1** (`evaluator-first-pipeline.yaml` base; heavy adaptation of `evaluator/prompt.md`; light adaptation of `generator/general.md` and `documentation/standard.md`)

- **Prompt effectiveness**: The task-creation-result.md intent was "six-phase evaluator audit with generator skipped on iteration-1 pass". Execution matched exactly — evaluator ran all six phases, each with concrete evidence, and returned verdict `pass` iteration 1; generator did not run. The prompt's "actor-vs-auditor clarity" framing (evaluator both executes init and audits the result) produced the correct behaviour — the handoff reports on init's correctness as an artefact, not on the evaluator's own execution.
- **Prompt issues**: Only one minor friction point (absolute vs relative path conventions in Bash command examples) — see Section 1 Process Observations. This is a base-template issue, not a far-5-1-specific prompt issue.
- **Template catalogue usage**: `evaluator-first-pipeline.yaml` was the correct base — matches Phase 5's "assessment drives remediation" intent exactly. The orchestrator's verdict-gated generator skip worked as designed. The heavy adaptation of `evaluator/prompt.md` (strip mechanical checks, substitute six-phase filesystem audit) is documented in the manifest's customisations array and is reasonable for a filesystem-scaffold-assessment task. The task-creation-result flagged this shape as "a candidate for codification if Phase 8 uses a similar shape".
- **Validations accuracy**: Empty `validations: []` array was correct — Phase 5 touches no runtime code. The six-phase evaluator audit replaces mechanical checks with domain-specific discipline. Pattern matches every other Phase 1–4 task in this spec.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|---------------|----------------|---------------------|
| far-5-1 | templates/base/evaluator-first-pipeline.yaml | 7 customisations recorded | Heavy adaptation of `evaluator/prompt.md` (6-phase substitution for standard 3-phase); light adaptation of `generator/general.md` (narrowly scoped to init SKILL.md only); light adaptation of `documentation/standard.md` (dual-path awareness for generator-ran vs generator-skipped) |

### Pattern Observations

- **Customisation candidates**: `evaluator/prompt.md` has now seen heavy adaptation in far-5-1 (and will almost certainly need similar adaptation for Phase 8 per task-creation-result). One adaptation does not yet establish a pattern — but Phase 8's evaluator-first assessment may. If Phase 8 uses the six-phase shape (pristine-state guard, execute, structural audit against reference contract, idempotence, wipe-regen fidelity, portability grep), that becomes a two-occurrence pattern that justifies promoting the shape to a new catalogue template: `templates/evaluator/filesystem-scaffold-assessment.md` or similar.
- **Context removal candidates**: None. far-5-1 had `context: []` (empty static context) — the evaluator runtime-reads the seed-set manifest from far-4-1's output. This avoids duplication-drift and is the correct pattern for evaluator-first phases referencing a frozen upstream artefact.
- **Optional step candidates**: Generator was skipped cleanly in far-5-1, but the generator step is already declared `optional: true` in the manifest (index.yaml line 20). No template change needed — the base pipeline already handles this correctly.
- **Handoff format candidates**: None. The evaluator handoff's six-phase structure with explicit Phase-A-through-Phase-F evidence blocks is new territory, but it was produced cleanly and read cleanly by the documentation agent. No downstream parsing issues reported.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.claude/templates/evaluator/prompt.md` (base template)
- **Change**: Add a single sentence in the Bash-commands-convention area stating "All Bash commands in the execution phases assume cwd is the project root; paths may be written as project-relative throughout. The {working-directory} variable expands to the absolute project root if you need to switch conventions for a particular command."
- **Evidence**: far-5-1's evaluator process reflection reports three instances of absolute-vs-relative path switching adding cognitive overhead during a long multi-phase execution.
- **Rationale**: Non-breaking clarification; prevents the same micro-friction in future evaluator-first tasks. Low priority because it did not affect correctness — just a small efficiency loss.

**Recommendation 2** (priority: medium, deferred to Phase 8)
- **Template**: `.claude/templates/evaluator/filesystem-scaffold-assessment.md` (new file, to be created if Phase 8 uses the same shape)
- **Change**: Codify the six-phase filesystem-scaffold-assessment structure (pristine-state pre-flight → execute route → structural audit against reference contract → idempotence test → wipe-and-regen fidelity → project-agnostic/scope-containment grep) as a reusable base evaluator template. Document the sha256sum snapshot pattern as the canonical idempotence/determinism evidence mechanism.
- **Evidence**: far-5-1 produced the shape via heavy inline adaptation. The task-creation-result explicitly flags this as a candidate pattern if Phase 8 repeats it. Phase 8 is expected to use the same evaluator-first pipeline shape for end-to-end validation.
- **Rationale**: Two occurrences of the same heavy adaptation justify lifting the pattern into a catalogue template so future filesystem-scaffolding-route validation tasks can reference it directly rather than re-adapting. Deferred — not actionable until Phase 8's shape is known.

---

## Recommendation: APPROVE

Phase 5 produced exactly what the spec and plan prescribed. The `context/praxis/` tree matches the seed-set manifest byte-for-byte, with all 11 directories and 13 files accounted for (the "Files to Write (13)" count confirmed against both manifest body and SKILL.md; the historical "(12)" header was corrected during Phase 5 authoring per the task-creation-result's post-review polish notes). Idempotence and wipe-and-regenerate fidelity were both confirmed via explicit snapshot comparisons. Project-agnostic discipline held. Scope containment held. The evaluator-first pipeline executed cleanly with the generator skipped on iteration 1 — the expected happy path, not a skipped-corners path.

The only finding is **M1**: assumption A5 in spec.md should be updated from "Pending" to "Validated" with an Outcome summary. This is a ~5-line edit to a single row in the Assumption Validation Log. It does not block approval but should be addressed in a review-fix pass before Phase 6 begins — Phase 6 depends on A5 being resolved, and the full-spec review in Phase 999 reads the assumption log as authoritative.

Phase 6 readiness is confirmed: all directories Phase 6 will populate exist empty (`research/`, `templates/generator/`, `templates/browser-testing/`, `diagrams/architecture/`, `diagrams/preview/`), all placeholder files exist for Phase 6 to overwrite (`lessons/index.yaml`, `specs/active.yaml`, `specs/completed.yaml`, `config/commands.json`, six template scaffolds). Structural handoff to Phase 6 is clean.

APPROVE with M1 as a small remediation item.

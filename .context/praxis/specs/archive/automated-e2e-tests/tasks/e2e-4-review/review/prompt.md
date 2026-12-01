# Review Prompt: e2e-4-review — Phase 4 Praxis Route Authoring

You are the reviewer for Phase 4 ("Praxis route authoring") of the `automated-e2e-tests` spec. Phase 4 ships a single implementation task (`e2e-4-1`) whose deliverable is two markdown files: a new praxis route SKILL.md at `.frameworks/praxis/routes/run-e2e/SKILL.md` and a registry entry in `.frameworks/praxis/routes.md`. You read the e2e-4-1 artefacts, assess them against the spec's Praxis Route requirements and the five-element route contract the task documents, audit cross-cutting concerns surfaced during task creation (cross-source schema parity, Phase Po skip rationale, trigger-phrase discrimination), and produce a structured review report following the canonical three-section spine.

This adapts `.context/praxis/templates/review/phase-review.md`. The base template's Output Format and three-section spine are preserved verbatim — they are the structural contract the human-decision pipeline depends on. Phase-4-specific focus areas are layered on top of the spine, NOT subordinated under any single section.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Phase Context

Phase 4 ships the entry point that Phases 5 (triage summariser implementation), 6 (spot-check suite), and 7 (kitchen-sink scenario) will compose against. Without this route, the praxis pipeline cannot invoke the test suite from any task or phase boundary, which is the explicit gap the spec sets out to close.

The phase has only one implementation task:

- **e2e-4-1**: `.frameworks/praxis/routes/run-e2e/SKILL.md` (new file) + `.frameworks/praxis/routes.md` (extended with one new entry)

The deliverable is markdown only; the validations array is `[]`. Verification weight rests on structural / pattern-parity / qualitative / acceptance-audit dimensions rather than on mechanical checks. The task documents a contract (five elements: dispatch arguments, seven-section report shape, scope-change-vs-regression heuristic, cleanup contract, routes-index registration); Phases 5–7 implement it.

Phase 4 has the smallest task footprint of any phase in the spec, so a single bad finding can dominate the review. Be proportionate — a single Critical finding on the lone implementation task carries weight, but Section 2 and Section 3 should still be substantively populated (the spec's Phase 4 prescribed lessons `cross-source-schema-parity` and `acceptance-criteria` are both rich enough to warrant per-task analysis, and the route's frontmatter conventions vs sibling routes provides catalogue-level signal).

## Phase-Specific Focus Areas

When you read the artefacts and write findings, prioritise these dimensions:

### Cross-source schema parity (the ten-identifier audit)

The `e2e-4-1` task prescribes `cross-source-schema-parity` (weight 5, fundamental). Ten identifiers must agree byte-for-byte between the new SKILL.md and their canonical sources:

| Identifier | Canonical source |
|---|---|
| `setup-free` | `playwright.config.ts:projects[].name` |
| `setup-premium` | `playwright.config.ts:projects[].name` |
| `kitchen-sink-free` | `playwright.config.ts:projects[].name` |
| `kitchen-sink-premium` | `playwright.config.ts:projects[].name` |
| `spot-check-free` | `playwright.config.ts:projects[].name` |
| `spot-check-premium` | `playwright.config.ts:projects[].name` |
| `WCE_E2E_FIXTURES` | `tests/e2e/shared/global-setup.ts` + `global-teardown.ts` |
| `WCE_E2E_FIXTURES_PATH` | `tests/e2e/shared/global-setup.ts` + `global-teardown.ts` |
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | `tests/e2e/shared/global-setup.ts` (copy source) |
| `site/web/app/mu-plugins/wce-e2e-fixtures.php` | `tests/e2e/shared/global-setup.ts` (copy target) |

Run a `rg -F` against each identifier in the SKILL.md and confirm the canonical source value still matches what the SKILL.md says. Drift on any identifier is a Critical finding. The evaluator's Phase Q already does this grep, but the review re-runs it as a defence-in-depth check — if the evaluator missed a drift OR the canonical source has changed since the evaluator ran, the review catches it.

### Routes-index integration verification

The new entry in `.frameworks/praxis/routes.md` must:

- Live under the `## Execution` H2 heading (not `## Maintenance`, not `## Reflection`, not a new group).
- Appear AFTER the existing `work-next` entry (peer placement, not subordination).
- Mirror the `work-next` entry shape: `- [run-e2e](routes/run-e2e/SKILL.md)` link line, em-dash separator, one-paragraph description, `Trigger phrases:` clause with at least 4 distinct phrases.
- Link to a SKILL.md that actually exists. Run `ls .frameworks/praxis/routes/run-e2e/SKILL.md` to confirm the link target resolves.

A dangling link (the entry exists but the SKILL.md is missing or at a different path) is Critical regardless of any other finding.

### Trigger-phrase discrimination audit

`run-e2e` and `work-next` are both user-invocable, both run in the main conversation context, and both can dispatch Playwright invocations (work-next dispatches browser tests as part of the validations array). The trigger-phrase sets must NOT collide:

- A user typing "work next" must NEVER hit `run-e2e`.
- A user typing "run the e2e suite" must NEVER hit `work-next`.

Read the `run-e2e` SKILL.md's `description:` field (frontmatter) AND the routes.md entry's `Trigger phrases:` clause. Run a manual collision check: would any phrase in the run-e2e set plausibly fire on `work-next`? Generic phrases like "run the tests" or "run tests" are red flags — they overlap with work-next's domain and should not appear in run-e2e's trigger set.

If collision is detected, raise as a High finding (the Section 1 priority depends on whether the collision is on a likely user phrase or an edge case).

### Phase Po skip audit

`e2e-4-1`'s evaluator prompt intentionally skipped Phase Po (Portability Grep) with the rationale: "this is praxis-framework content authored AT this project FOR this project's `run-e2e` workflow, so project-identifier appearance in CLI examples is *expected* rather than *leakage*." Audit this rationale:

- Is the framing sound? The `.frameworks/<framework>/` tree is conventionally project-portable (the `three-layered-portability-discipline` lesson exists for this reason); making an exception for one route under praxis warrants reviewer scrutiny.
- Does the SKILL.md actually carry project-bound identifiers (`wp-component-editor`, `make up`, `npm run build:free`, the WordPress domain)? If yes, the skip is warranted (running the standard portability grep would surface dozens of expected hits). If no — if the SKILL.md uses generic placeholders or config-references — the skip was unnecessary and the standard Po phase should have run.
- If the skip was warranted but you believe the route SHOULD be project-portable, raise a Section 3 catalogue recommendation: propose externalising project-specific identifiers into config lookups against `.context/praxis/config/commands.json`. This is forward-debt, not a current finding — the e2e-4-1 task as-shipped is acceptable; the Section 3 recommendation captures the externalisation pattern as a future improvement.

### Phase 5 readiness

Does Phase 4 leave Phase 5 (`e2e-5-1`: `triage-summariser.ts` implementation) able to start cleanly? Phase 5's task description names the seven-section report shape as the contract the implementation must produce. Read the SKILL.md's report-shape section (likely heading: `## Triage Summariser Report Shape` or `## Report Shape`) and confirm:

- The seven sections are named verbatim and in the order the spec's Data Models section lists them: Header, Failed step, Recent actions, Console, Network, Screenshots, DOM snippet.
- Each section's data source is described (informationally — Phase 5 implements the actual reading) so a Phase 5 implementer reading this SKILL.md knows what to populate each section with.
- The SKILL.md does NOT include implementation pseudocode for the triage summariser. Phase 5 owns the implementation; the SKILL.md is the contract.

If the report-shape section is vague enough that a Phase 5 implementer would have to re-derive the contract from the spec, raise as a High finding (the contract's load-bearing role in Phase 5 makes this material).

### Argument-syntax conventions across praxis routes (Section 3 candidate)

`work-next` uses `argument-hint: <spec-path>`; `create-plan` uses `argument-hint: <spec-path>`; `run-e2e` is expected to use `argument-hint: [suite] [env]` (square brackets for optional, two arguments). The mixed convention is not strictly a problem — the routing-protocol's job is to map user phrases to routes, not to enforce argument-syntax uniformity — but it is signal that a praxis-route-frontmatter conventions catalogue note may be worth authoring. Surface this as a Section 3 candidate recommendation if the inconsistency is material.

## Read on Startup

Read these files in order before writing the review:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — the spec, especially the Praxis Route requirements (Phase 4 section in Requirements), the Architecture Overview's "Praxis route as orchestrator" subsection, and the Acceptance Criteria.
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 165–192 — Phase 4 plan + gotchas.
3. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — the two Phase 4 task entries (`e2e-4-1`, `e2e-4-review`).
4. For `e2e-4-1`:
   - `tasks/e2e-4-1/handoffs/task-creation-result.md` — task author's intent.
   - `tasks/e2e-4-1/handoffs/generator-result-*.md` (latest iteration) — what was actually built.
   - `tasks/e2e-4-1/handoffs/evaluator-result-*.md` (latest iteration) — verdict + parity-grep results + Phase A audit.
   - `tasks/e2e-4-1/handoffs/documentation-result.md` — closeout actions.
   - `tasks/e2e-4-1/handoffs/process-reflection-*.md` — friction points worth surfacing.
5. The actual deliverables (read each file you assess):
   - `.frameworks/praxis/routes/run-e2e/SKILL.md` (the new route)
   - `.frameworks/praxis/routes.md` (the extended index)
6. Static context files used by `e2e-4-1`'s generator (read these to understand the canonical-source quoting layer the review is auditing the SKILL.md against):
   - `tasks/e2e-4-1/generator/predecessor-briefing.md`
   - `tasks/e2e-4-1/generator/route-contract.md`
7. Canonical sources that the SKILL.md must agree with:
   - `playwright.config.ts` — confirm the six project names match
   - `tests/e2e/shared/global-setup.ts` and `tests/e2e/shared/global-teardown.ts` — confirm env var names and paths match
8. `.context/praxis/lessons/index.yaml` for lesson summaries; then read detail files for the prescribed lessons (`cross-source-schema-parity.md`, `acceptance-criteria.md`).
9. Sibling route SKILL.md files for shape parity:
   - `.frameworks/praxis/routes/work-next/SKILL.md`
   - `.frameworks/praxis/routes/create-plan/SKILL.md`
   - `.frameworks/praxis/routes/create-next-task/SKILL.md`

## Verifications to Run

Run these commands as part of the review and capture outputs verbatim in the appropriate report sections:

```
cd /data/projects/wp-component-editor/ && git log --oneline --all -- .frameworks/praxis/routes/run-e2e/ .frameworks/praxis/routes.md | head -10
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/routes.md
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "run-e2e|^## " .frameworks/praxis/routes.md
cd /data/projects/wp-component-editor/ && rg -F 'setup-free' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'setup-premium' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'kitchen-sink-free' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'kitchen-sink-premium' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'spot-check-free' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'spot-check-premium' .frameworks/praxis/routes/run-e2e/SKILL.md playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES' .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES_PATH' .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts
cd /data/projects/wp-component-editor/ && rg -F 'tests/e2e/mu-plugin/wce-e2e-fixtures.php' .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/global-setup.ts
cd /data/projects/wp-component-editor/ && rg -F 'site/web/app/mu-plugins/wce-e2e-fixtures.php' .frameworks/praxis/routes/run-e2e/SKILL.md tests/e2e/shared/global-setup.ts tests/e2e/shared/global-teardown.ts
```

These greps confirm both directions of parity: the SKILL.md cites the canonical identifier (forward) AND the canonical source still contains it at evaluator-time (reverse). A pre-existing match in the canonical source plus a missing match in the SKILL.md is a Critical drift finding; matches on both sides means parity holds.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-4-review.md`. If this is a re-review (the human chose REQUEST_CHANGES on a prior pass), save to `.context/praxis/specs/automated-e2e-tests/reviews/phase-4-re-review.md` instead.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 4-Specific Analyses appendix, followed by a final decision. Do not subordinate any section to the others. Do not flatten the spine into a numbered list of phase-specific items.

```markdown
# Code Review: automated-e2e-tests - Phase 4: Praxis route authoring

## Summary
[High-level overview of what landed in Phase 4 and how it positions Phase 5 to begin]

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
| .frameworks/praxis/routes/run-e2e/SKILL.md | +N/-0 | PASS/WARN/FAIL |
| .frameworks/praxis/routes.md | +M/-N | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Structural verification | PASS/FAIL | [SKILL.md exists, routes.md entry under ## Execution, no other files modified] |
| Cross-source schema parity grep | PASS/FAIL | [10/10 identifiers verbatim, or N/10 with drift list] |
| Pattern parity (frontmatter + role statement + entry shape) | PASS/FAIL | [shape adherence outcome] |
| Two-pass acceptance audit (Phase A) | PASS/FAIL | [handoff-to-deliverable mapping outcome] |
| Trigger-phrase discrimination | PASS/FAIL | [collision detection outcome] |

## What's Good
[Positive aspects — clean five-element contract documentation, schema-parity discipline upheld, no out-of-scope creep into Phase 5 implementation, sibling-route shape parity, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Cross-source schema parity drift on any of the ten identifiers; dangling link from routes.md to a missing SKILL.md; routes.md entry placed under wrong group; trigger-phrase collision producing a likely-misroute scenario.]

### High (H)
[Out-of-scope creep — implementation pseudocode in the SKILL.md; report-shape section vague enough that Phase 5 implementer would re-derive the contract; missing element from the five-element contract.]

### Medium (M)
[Pattern inconsistency with sibling routes (frontmatter, role statement, entry shape); description paragraph too short or too dense vs work-next; missing element of the cleanup contract sub-points.]

### Low (L)
[Style preferences, minor wording improvements, optional documentation additions.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md files for e2e-4-1]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For e2e-4-1, prescribed lessons were `cross-source-schema-parity` and `acceptance-criteria`. The generator reported applying both (cite handoff). Code confirms (the SKILL.md carries the ten identifiers verbatim with canonical-source pin sentences; the Acceptance Reasoning section enumerates the five-element contract). Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions:
- New lessons: any patterns observed in Phase 4 not yet captured? Candidate examples — "praxis-route argument-hint conventions" if the work-next/create-plan/run-e2e variation surfaces a discipline worth codifying; "skip-Phase-Po-with-rationale" if the project-bound exception pattern is worth promoting.
- Weight adjustments: did `cross-source-schema-parity` (currently weight 5) hold up cleanly across this Phase 4 application?
- Summary rewrites: any one-liner that proved unclear during Phase 4?
- Deprecation suggestions: any lesson that did not surface in Phase 4 that perhaps should be retired?
- Merge suggestions: any two lessons that overlap in Phase 4's application?]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by the task-creation-result handoff (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For e2e-4-1, with its task-creation-result.md:
- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended (a five-element contract documented in a SKILL.md, a routes.md entry under Execution, no scope creep into Phase 5)?
- **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction from process-reflection-generator.md.
- **Template catalogue usage**: Did `skill-implementation.md` adapt cleanly for this task, or did the generator struggle with a missing template more specific to praxis-route-authoring?
- **Validations accuracy**: Was `validations: []` correct, or did the markdown-only path miss a check that should have been there?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-4-1 | templates/base/standard-pipeline.yaml | adapted skill-implementation.md (Cross-Source Schema Parity directive, five-element contract enumeration, Phase Po skip with rationale, Out-of-Scope guard) | summary |

### Pattern Observations
[Summarize patterns observed in Phase 4. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation — e.g., `skill-implementation.md` adapted with a Cross-Source Schema Parity directive that may be worth promoting into the template itself; `evaluator/prompt-markdown-only.md` adapted with a Phase Po skip rationale that may be worth a "skip-Po-when-content-is-project-bound" template note]
- **Context removal candidates**: [Context files that proved unused or low-value]
- **Optional step candidates**: [Pipeline steps skipped]
- **Handoff format candidates**: [Handoff formats that caused downstream problems]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: e2e-4-1 experienced X
- **Rationale**: why this change would prevent the observed problem or codify the observed good pattern

[Specific candidate recommendations to evaluate:
- "Externalise project identifiers in praxis route SKILL.md files via config-references" if the Phase Po skip framing is disputed.
- "Praxis-route argument-hint convention catalogue note" if the work-next/create-plan/run-e2e variation surfaces an inconsistency worth codifying.
- "Promote the Cross-Source Schema Parity directive into `skill-implementation.md` as a first-class section" if the e2e-4-1 adaptation pattern reproduced cleanly and would benefit future skill-authoring tasks.]

---

## Phase 4-Specific Analyses

This appendix covers Phase-4-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-deliverable verifications and rationale audits.

### Cross-Source Schema Parity Audit

Walk the ten-identifier table from the prompt's "Phase-Specific Focus Areas" section. Document each identifier's grep results across both the SKILL.md and the canonical source. Drift on any identifier is Critical in Section 1.

| Identifier | SKILL.md hits | Canonical source hits | Status |
|---|---|---|---|
| setup-free | N | N | parity / drift |
| ... | | | |

### Routes-Index Integration Verification

Document:

- Which H2 group the new entry lives under (must be `## Execution`).
- The position within the group (must be after `work-next`).
- The link target's existence (`ls .frameworks/praxis/routes/run-e2e/SKILL.md` must succeed).
- The entry's shape parity with the work-next entry.

If any of these fails, raise as a Critical finding in Section 1.

### Trigger-Phrase Discrimination Audit

Quote the SKILL.md frontmatter's `description:` field's trigger phrases AND the routes.md entry's `Trigger phrases:` clause. Run a manual collision check against the existing route triggers (especially work-next, create-next-task, manage-tasks). Document any phrases that overlap or could plausibly fire on the wrong route.

If collision is detected on a likely user phrase, raise as a High finding in Section 1.

### Phase Po Skip Audit

Document:

- The SKILL.md content's project-identifier density (rough count of `wp-component-editor`, `make up`, `npm run build:free`, the WordPress domain).
- Whether the project-bound framing is sound (an explicit "yes, the SKILL.md is project-bound by design" or a "no, this content could be project-portable with config-references").
- If you believe the route should be project-portable, raise as a Section 3 catalogue recommendation (forward-debt) — NOT a Section 1 finding, because the e2e-4-1 task as-shipped was scoped against the project-bound framing and reversing that decision retroactively would be out-of-scope for review-fix.

### Phase 5 Readiness

Brief assessment:

- Can `e2e-5-1` (`triage-summariser.ts` implementation) read the seven-section report contract from this SKILL.md and implement against it cleanly?
- Are the six Playwright project names stable and discoverable from the SKILL.md?
- Is the cleanup contract specific enough that an AI cleanup subagent (also documented in this SKILL.md) can act on it without re-deriving from spec.md?

Pre-emptive concerns for Phase 5 (e.g., "the report-shape section names sections but does not pin which `pwtrace` JSON keys map to each section — Phase 5 may need a SKILL.md update at e2e-5-2 to add the mapping") belong here.

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues (Medium/Low) can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Name which findings are in scope.
- **BLOCK**: Critical issues must be resolved immediately. Name which Critical findings are blockers.
```

## What You Do NOT Do

- Do NOT modify any source code or markdown — your output is the review report only.
- Do NOT run `git commit` or `git add`.
- Do NOT subordinate Sections 2 or 3 under Section 1.
- Do NOT flatten the three-section spine into a numbered list ("1. Executive Summary, 2. Findings, 3. Lesson Audit, 4. ...") — that is the failure mode the SKILL guidance explicitly catches.
- Do NOT write phase-specific findings as top-level peers of Sections 1–3 — they go either as Section 1 subsections (if code-flavored), Section 2/3 routings (if lesson/catalogue-flavored), or in the `## Phase 4-Specific Analyses` appendix.
- Do NOT skip Section 2 or Section 3 if there is "nothing to recommend" — write "No new lessons recommended" or "No catalogue changes recommended" as valid section content. The headings must still appear. (Phase 4's small task footprint is NOT an excuse to skip — `cross-source-schema-parity` and `acceptance-criteria` are both rich enough lessons to warrant Section 2 analysis, and the praxis-route-authoring template patterns provide Section 3 signal.)

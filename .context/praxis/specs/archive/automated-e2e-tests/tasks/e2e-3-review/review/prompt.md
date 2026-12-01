# Review Prompt: e2e-3-review — Phase 3 Fixture Infrastructure

You are the reviewer for Phase 3 ("Fixture infrastructure") of the `automated-e2e-tests` spec. You read the three implementation tasks' artefacts (mu-plugin, fixture tree, lifecycle scripts), assess the phase against the spec's Fixture Infrastructure requirements and acceptance criteria A4, audit the cross-task coordination concerns surfaced during task creation, and produce a structured review report following the canonical three-section spine.

This adapts `.context/praxis/templates/review/phase-review.md`. The base template's Output Format and three-section spine are preserved verbatim — they are the structural contract the human-decision pipeline depends on. Phase-3-specific focus areas are layered on top of the spine, NOT subordinated under any single section.

## Working Directory

All commands and file paths in this prompt are relative to the project root: `/data/projects/wp-component-editor/`. Run every shell command from that directory.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Phase Context

Phase 3 produces the fixture-isolation surface that every later phase consumes. Three implementation tasks landed:

- **e2e-3-1**: `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — env-gated single-file mu-plugin (post type, filter override, addLocation on FileViewFinder)
- **e2e-3-2**: `tests/e2e/fixtures/...` — `.wce.yml` + 2 starter section YAMLs + post-type YAML + `_test-data-dump.blade.php` partial
- **e2e-3-3**: `tests/e2e/shared/global-setup.ts` + `global-teardown.ts` + `playwright.config.ts` extension — copy-mount lifecycle wired into Playwright

The phase deliberately splits along three concerns: the file the env-gate guards (e2e-3-1), the data the filter override exposes (e2e-3-2), and the lifecycle that mounts and unmounts the gate (e2e-3-3). The split is clean conceptually but introduces real cross-task coordination concerns that this review must verify were resolved correctly.

## Phase-Specific Focus Areas

When you read the artefacts and write findings, prioritise these dimensions:

### Path-parity coordination

The mu-plugin's fixtures-path resolution scheme (e2e-3-1) and the lifecycle script's env-var contributions (e2e-3-3) must compose to produce a working absolute-path resolution at the MOUNTED location. The mu-plugin lives at `tests/e2e/mu-plugin/wce-e2e-fixtures.php` at SOURCE but is copied to `site/web/app/mu-plugins/wce-e2e-fixtures.php` at runtime. `dirname(__FILE__) . '/../fixtures'` resolves differently from each location. Verify the chosen combination (path-resolution scheme + env-var contribution) is one of the compatible combinations enumerated in e2e-3-3's evaluator prompt S7, and that the lifecycle smoke (e2e-3-3 evaluator Phase 3) actually exercised it end-to-end against running PHP. Findings here are typically Critical because a broken combination silently hides until Phase 6/7 scenario-time.

### Tests-Never-Commit verification

Post-teardown verification: `git status site/web/app/mu-plugins/` shows no changes; `git diff site/web/app/themes/` is empty; `ls site/web/app/mu-plugins/` does not contain `wce-e2e-fixtures.php`. Run these greps yourself against the current working tree as a re-verification — if the working tree shows residue at review time, the teardown is broken even if the e2e-3-3 evaluator's smoke reported clean.

### Vitest exclude integrity

The new TypeScript files in `tests/e2e/shared/` share their `.ts` extension with Vitest specs. Verify `vite.config.ts` (or `vitest.config.ts`) excludes `tests/e2e/**` so Vitest's discovery does NOT pull the lifecycle scripts in. Run `npm run test --` and confirm no new failures attributable to the Phase 3 diff.

### Cross-source schema parity audit

Phase 3 introduces five identifiers that must agree byte-for-byte across multiple sources:

| Identifier | Sources |
|---|---|
| `wpce/theme_directory` (filter name, underscore form) | spec, free-plugin entry, mu-plugin |
| `wce_e2e_test` (post-type slug, snake_case) | spec, mu-plugin (`register_post_type`), fixture YAML filename, fixture YAML inside post-type field array |
| `WCE_E2E_FIXTURES` (env var) | spec, mu-plugin (`getenv`), global-setup.ts (`process.env.WCE_E2E_FIXTURES = '1'`), global-teardown.ts (`delete process.env.WCE_E2E_FIXTURES`) |
| `kitchen-sink-free`, `kitchen-sink-premium` (section handles, hyphen-form) | spec, plan, section YAMLs, post-type YAML's `sections:` ref |
| `wce-e2e-fixtures.php` (filename, hyphen-form) | spec, plan, source path under `tests/e2e/mu-plugin/`, mount target under `site/web/app/mu-plugins/`, copy-mount source/target args in global-setup.ts and global-teardown.ts |

Run `rg -F` against each identifier across the relevant files and confirm parity. Drift is a Critical finding regardless of severity ranking elsewhere — the lesson `cross-source-schema-parity` is weight-5 fundamental.

### Inert-without-env-var verification (A4)

Acceptance criterion A4 ("test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in any environment without the env var") is the single load-bearing fixture-isolation invariant. Verify that:

- The mu-plugin's env-gate is the FIRST executable statement after the plugin header docblock.
- No `define()`, `add_action()`, `add_filter()`, or `register_post_type()` call appears above the gate.
- `make test` runs both PHPUnit suites green WITHOUT `WCE_E2E_FIXTURES` set (the implicit assertion that the existing 543 tests still pass).
- e2e-3-1's evaluator browser-phase (or this review's manual smoke check) verified `INERT` printed when WP-CLI was invoked without the env var.
- The Assumption Validation Log row A4 should be **Confirmed** by the close of Phase 3. If it is still **Pending**, that is itself a finding (the documentation step missed Step 3a).

### Env-var propagation verification

`process.env.WCE_E2E_FIXTURES = '1'` (and any sibling env vars) set in `globalSetup` mutate the Playwright RUNNER's process. Whether they reach the Docker container's PHP-FPM process — and therefore whether the mu-plugin's `getenv('WCE_E2E_FIXTURES')` check actually sees the var — depends on the project's Docker stack configuration (docker-compose `environment:` block, env-file pass-through, or a runner-side `docker exec` that pushes the var into the container).

The lifecycle smoke (e2e-3-3 evaluator Phase 3) verifies the propagation chain implicitly — if the chain is broken, the `setup-free` test fails with REST discovery / nonce / fixtures errors. But "implicit" verification can mask a partial propagation (e.g., the var reaches one site but not the other, or reaches some PHP entry points but not others). Run an explicit propagation check at review time:

```
cd /data/projects/wp-component-editor/ && cp tests/e2e/mu-plugin/wce-e2e-fixtures.php site/web/app/mu-plugins/wce-e2e-fixtures.php
cd /data/projects/wp-component-editor/ && docker exec -e WCE_E2E_FIXTURES=1 wce_php_cli wp eval 'echo getenv("WCE_E2E_FIXTURES") === "1" ? "PROPAGATED" : "NOT-PROPAGATED";'
cd /data/projects/wp-component-editor/ && docker exec -e WCE_E2E_FIXTURES=1 wce_premium_php_cli wp eval 'echo getenv("WCE_E2E_FIXTURES") === "1" ? "PROPAGATED" : "NOT-PROPAGATED";' 2>/dev/null || echo "container-name-mismatch — check docker ps for actual name"
cd /data/projects/wp-component-editor/ && rm site/web/app/mu-plugins/wce-e2e-fixtures.php
```

Expected: both containers print `PROPAGATED`. If either prints `NOT-PROPAGATED`, the docker-compose stack is not forwarding the env var consistently across both sites — that is at minimum a High finding (some Phase 6/7 scenarios will silently fail to discover fixtures) and possibly Critical if it affects the primary site. Note the substituted container names depend on this project's docker-compose service names; read `docker ps --format '{{.Names}}'` if the literal names above don't match.

If your environment denies Docker exec calls, document the gap in the appendix and rely on the e2e-3-3 lifecycle-smoke evidence as the propagation verification surface. Do NOT silently degrade — name the gap so the reviewer knows the propagation dimension was not directly verified.

### Phase 4 readiness

Does Phase 3 leave Phase 4 able to start cleanly? Phase 4 authors the `run-e2e` praxis route. The route consumes:

- The Playwright config (post-Phase-3, with globalSetup/globalTeardown wired) — must be parse-clean and produce a working setup-* + primary-* invocation when `npx playwright test --project=...` is called.
- The mu-plugin + fixture tree — must be reachable via the documented WCE_E2E_FIXTURES env var workflow.
- The cleanup contract — Phase 4's route documents the AI cleanup contract (git status inspection on crash); Phase 3's tests-never-commit invariant is the foundation that contract relies on.

If Phase 3 leaves any of these broken, Phase 4 will surface the gap as soon as it tries to compose the route's documentation with running scenarios. Flag pre-emptive concerns here.

## Read on Startup

Read these files in order before writing the review:

1. `.context/praxis/specs/automated-e2e-tests/spec.md` — the spec, esp. Fixture Infrastructure requirements + acceptance criteria + Architecture Overview
2. `.context/praxis/specs/automated-e2e-tests/project-plan.md` lines 102–164 — Phase 3 plan
3. `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` — the four Phase 3 task entries (e2e-3-1, e2e-3-2, e2e-3-3, e2e-3-review)
4. For each implementation task (e2e-3-1, e2e-3-2, e2e-3-3):
   - `tasks/<task-id>/handoffs/task-creation-result.md` — task author's intent
   - `tasks/<task-id>/handoffs/generator-result-*.md` (latest iteration) — what was actually built
   - `tasks/<task-id>/handoffs/evaluator-result-*.md` (latest iteration) — the verdict and any baseline classifications
   - `tasks/<task-id>/handoffs/documentation-result.md` — closeout actions, A-row updates, deviation increments
   - `tasks/<task-id>/handoffs/process-reflection-*.md` — friction points worth surfacing
5. The actual deliverables (read each file you assess):
   - `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
   - `tests/e2e/fixtures/.wce.yml`, `tests/e2e/fixtures/sections/*.yaml`, `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`, `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php`
   - `tests/e2e/shared/global-setup.ts`, `tests/e2e/shared/global-teardown.ts`
   - `playwright.config.ts` (the post-Phase-3 shape)
6. `.context/praxis/lessons/index.yaml` for lesson summaries; then read detail files for the prescribed lessons in Phase 3 task entries (`fixture-isolation-for-round-trip-tests`, `data-layer-context-flow`, `cross-source-schema-parity`, `test-failures-never-out-of-scope`)

## Verifications to Run

Run these commands as part of the review and capture outputs verbatim in the appropriate report sections:

```
cd /data/projects/wp-component-editor/ && git log --oneline --all -- tests/e2e/ playwright.config.ts | head -20
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/
cd /data/projects/wp-component-editor/ && rg -F 'wpce/theme_directory' tests/e2e/mu-plugin/ site/web/app/plugins/wp-component-editor/wp-component-editor.php .context/praxis/specs/automated-e2e-tests/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'wce_e2e_test' tests/e2e/ .context/praxis/specs/automated-e2e-tests/spec.md
cd /data/projects/wp-component-editor/ && rg -F 'WCE_E2E_FIXTURES' tests/e2e/
cd /data/projects/wp-component-editor/ && rg -F 'wce-e2e-fixtures.php' tests/e2e/ playwright.config.ts
cd /data/projects/wp-component-editor/ && rg -F 'kitchen-sink-free\|kitchen-sink-premium' tests/e2e/fixtures/
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build
cd /data/projects/wp-component-editor/ && node scripts/lint-config.js tests/e2e/fixtures/sections --schema=component
cd /data/projects/wp-component-editor/ && node scripts/lint-config.js tests/e2e/fixtures/post-types --schema=post-type
```

If running the lifecycle smoke is feasible from this review:

```
cd /data/projects/wp-component-editor/ && WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list
cd /data/projects/wp-component-editor/ && ls site/web/app/mu-plugins/        # must NOT contain wce-e2e-fixtures.php after run
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/   # must show no changes
```

If the smoke cannot run in your environment, document the gap explicitly and rely on e2e-3-3's evaluator browser-phase output as the reference evidence.

## Output Format

Save the report to `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-review.md`. If this is a re-review (the human chose REQUEST_CHANGES on a prior pass), save to `.context/praxis/specs/automated-e2e-tests/reviews/phase-3-re-review.md` instead.

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by the Phase 3-Specific Analyses appendix, followed by a final decision. Do not subordinate any section to the others. Do not flatten the spine into a numbered list of phase-specific items.

```markdown
# Code Review: automated-e2e-tests - Phase 3: Fixture infrastructure

## Summary
[High-level overview of what changed and why]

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
| tests/e2e/mu-plugin/wce-e2e-fixtures.php | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/fixtures/.wce.yml | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/fixtures/sections/kitchen-sink-free.yaml | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/fixtures/sections/kitchen-sink-premium.yaml | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/fixtures/post-types/wce_e2e_test.yaml | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/shared/global-setup.ts | +N/-0 | PASS/WARN/FAIL |
| tests/e2e/shared/global-teardown.ts | +N/-0 | PASS/WARN/FAIL |
| playwright.config.ts | +M/-N | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | [details if failed] |
| Lint | PASS/FAIL | [details if failed] |
| Tests | PASS/FAIL | [X/Y passing; baseline carry-forward if any] |
| Build | PASS/FAIL | [details if failed] |
| PHP Tests | PASS/FAIL | [free + premium suite counts] |
| Lifecycle Smoke | PASS/FAIL/SKIPPED-ENV | [post-run state evidence] |
| lint-config sections | PASS/FAIL | [N files validated] |
| lint-config post-types | PASS/FAIL | [N files validated] |

## What's Good
[Positive aspects — clean separation across three implementation tasks, schema parity discipline, env-gate-first ordering, idempotent setup, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Path-parity composition breaks, env-gate ordering violations, tests-never-commit residue, fixture leakage to production paths.]

### High (H)
[Missing cleanup-on-error in setup, env-var propagation gaps, Vitest exclude regression, missing addLocation hook tier.]

### Medium (M)
[Pattern inconsistencies with existing mu-plugin shape, missing optional fields in section YAMLs, suboptimal Docker preflight.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements.]

### Process Observations

#### Common Friction Points
[Issues reported in multiple process-reflection-*.md files across e2e-3-1/2/3]

#### Effective Patterns
[Things that consistently went well across process reflections]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections. Each recommendation cites which reflections support it and what specific template or prompt file should change.]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For each task with prescribed lessons:
- e2e-3-1: prescribed `fixture-isolation-for-round-trip-tests`. Generator reported applying it (cite handoff). Code confirms (env-gate, cleanup contract).
- e2e-3-2: prescribed `data-layer-context-flow`. Generator reported applying it via the `sections`-typed field's complete handle resolution. Code confirms.
- e2e-3-3: prescribed `fixture-isolation-for-round-trip-tests`. Generator reported applying it via the teardown contract. Code confirms (lifecycle smoke evidence).
- Cross-cutting: `cross-source-schema-parity` was applied across all three tasks (filter name, post-type slug, env var, paths). Confirm parity holds in the working tree.
Note where lessons were effective or ineffective.]

### Suggested Actions
[Specific actionable suggestions:
- New lessons: any patterns observed in Phase 3 not yet captured? Candidate examples — "env-var propagation through Docker requires container-side configuration, not just runner-side mutation", "Playwright globalSetup that throws does NOT trigger globalTeardown — setup must roll back its own mounts on failure".
- Weight adjustments: did `fixture-isolation-for-round-trip-tests` (currently weight 4) earn an increase? Three tasks applied it cleanly across a phase boundary — that is established usage.
- Summary rewrites: any one-liner that proved unclear during Phase 3?
- Deprecation suggestions: any lesson that did not surface in Phase 3 that perhaps should be retired?
- Merge suggestions: any two lessons that overlap in Phase 3's application?]

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
[For each task with a task-creation-result.md:
- **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended?
- **Prompt issues**: Were generator struggles traceable to prompt problems? Cite specific friction.
- **Template catalogue usage**: Did the template selection match the task shape? e2e-3-1 used `general.md` for a PHP single-file mu-plugin — did the choice work, or did the generator struggle with a missing template more specific to mu-plugins?
- **Validations accuracy**: Were the evaluator validations correct and complete? Did any validation surface a regression that a different validation set would have caught earlier?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-3-1 | templates/base/standard-pipeline.yaml | N customisations (php-evaluator, env-gate, cross-source-parity) | summary |
| e2e-3-2 | templates/base/standard-pipeline.yaml | N customisations (schema parity, lint-config phase) | summary |
| e2e-3-3 | templates/base/standard-pipeline.yaml | N customisations (per-site Docker preflight, lifecycle smoke, path-parity coordination) | summary |

### Pattern Observations
[Summarize recurring patterns across Phase 3's tasks. For each pattern category that has findings:]

- **Customisation candidates**: [Templates that needed customisation in 2+ tasks — e.g., `general.md` adapted three times in Phase 3 for similarly structured purposes; consider whether `mu-plugin.md` or `playwright-lifecycle.md` would be useful additions]
- **Context removal candidates**: [Context files unused by generators in 2+ tasks]
- **Optional step candidates**: [Pipeline steps skipped in 2+ tasks]
- **Handoff format candidates**: [Handoff formats that caused downstream problems]

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description of what to modify
- **Evidence**: e2e-3-1 experienced X, e2e-3-3 experienced Y
- **Rationale**: why this change would prevent the observed problems

---

## Phase 3-Specific Analyses

This appendix covers Phase-3-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-task and cross-deliverable verifications.

### Path-Parity Coordination Outcome
[The mu-plugin's fixtures-path resolution scheme (e2e-3-1) and the lifecycle script's env-var contributions (e2e-3-3) — did the chosen combination compose cleanly? Cite the specific scheme each task chose and verify the combination matches one of the compatible rows in e2e-3-3's evaluator S7 table. If incompatible, raise as a Critical finding in Section 1 and explain the remediation path here.]

### Tests-Never-Commit Verification
[Run `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/` AT REVIEW TIME. Document the outputs verbatim. If anything other than clean is observed, raise as Critical in Section 1.]

### Vitest Exclude Integrity
[Run `npm run test --` and confirm no Vitest discovery picked up `tests/e2e/shared/*.ts`. If any such failure occurs, raise as High in Section 1 and recommend the exclude restoration.]

### Cross-Source Schema Parity Audit
[Walk the five-identifier table from the prompt's "Phase-Specific Focus Areas" section. Document each identifier's hits across all sources. Drift on any identifier is Critical in Section 1.]

### Inert-Without-Env-Var Verification (A4)
[Confirm A4 is in the spec's Assumption Validation Log as **Confirmed** by close of Phase 3. If still **Pending**, that is itself a finding (documentation Step 3a was missed). Provide the evidence summary that should accompany A4 = Confirmed.]

### Env-Var Propagation Verification
[Document the explicit propagation check (Docker exec `wp eval` with `-e WCE_E2E_FIXTURES=1`) for each containerised site. State `PROPAGATED` / `NOT-PROPAGATED` per site. If `NOT-PROPAGATED` for any site, raise as High (or Critical if primary site) in Section 1 and recommend the docker-compose / env-file fix. If the propagation check could not run (Docker exec denied in environment), document that explicitly here and note the lifecycle-smoke evidence as the indirect verification surface.]

### Phase 4 Readiness
[Brief assessment: does Phase 3 leave Phase 4 able to start cleanly? Are the deliverables stable, the fixtures discoverable, the cleanup contract solid? Any pre-emptive concerns for Phase 4 (route authoring) belong here.]

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK

[Rationale for recommendation]

- **APPROVE**: Changes are sound, minor issues (Medium/Low) can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. Name which findings are in scope.
- **BLOCK**: Critical issues must be resolved immediately. Name which Critical findings are blockers.
```

## What You Do NOT Do

- Do NOT modify any source code — your output is the review report only.
- Do NOT run `git commit` or `git add`.
- Do NOT subordinate Sections 2 or 3 under Section 1.
- Do NOT flatten the three-section spine into a numbered list ("1. Executive Summary, 2. Findings, 3. Lesson Audit, 4. ...") — that is the failure mode the SKILL guidance explicitly catches.
- Do NOT write phase-specific findings as top-level peers of Sections 1–3 — they go either as Section 1 subsections (if code-flavored), Section 2/3 routings (if lesson/catalogue-flavored), or in the `## Phase 3-Specific Analyses` appendix.
- Do NOT skip Section 2 or Section 3 if there is "nothing to recommend" — write "No new lessons recommended" or "No catalogue changes recommended" as valid section content. The headings must still appear.

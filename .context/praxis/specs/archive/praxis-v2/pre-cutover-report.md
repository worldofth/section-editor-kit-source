# Pre-Cutover Verification Report

**Date**: 2026-03-19
**Task**: pv2-8-1
**Scope**: Verify `.claude/` is complete and ready for rename ceremony

---

## 1. Skills Verification

**Status: PASS**

All 14 skills in `.claude/skills/` have valid `SKILL.md` files with correct YAML frontmatter (opening and closing `---` delimiters with required fields).

| Skill | Frontmatter | Fields |
|-------|------------|--------|
| agent-browser | PASS | name, description, allowed-tools |
| compact-lessons | PASS | name, description |
| create-plan | PASS | name, description, argument-hint, user-invocable |
| create-spec | PASS | name, description |
| create-tasks | PASS | name, description, user-invocable, argument-hint |
| generate-diagram | PASS | name, description |
| manage-progress | PASS | name, description, argument-hint |
| manage-tasks | PASS | name, description, argument-hint |
| mermaid-diagram | PASS | name, description, argument-hint |
| pause | PASS | name, description, argument-hint |
| review | PASS | name, description, argument-hint |
| review-progress | PASS | name, description, argument-hint |
| review-spec | PASS | name, description, argument-hint |
| work-next | PASS | name, description, user-invocable, argument-hint |

### Skills Not Carried Over (by design)

The following skills exist in `.claude/` but NOT in `.claude/`. These are intentional omissions -- they are either third-party skills not part of the praxis framework, or skills whose functionality was absorbed into other skills:

- **composition-patterns**: Third-party rules-based skill (eslint-style rules), not a praxis skill
- **react-best-practices**: Third-party rules-based skill, not a praxis skill
- **skill-creator**: Third-party tooling for skill evaluation/benchmarking
- **e2e-test**: Legacy skill, superseded by browser-testing validation template
- **frontend-design**: Legacy skill, not part of the v2 pipeline
- **review-fix**: Functionality absorbed into `review/review-fix.md` template in the review pipeline

---

## 2. Templates Verification

**Status: PASS**

All templates referenced in the composition diagram (`templates/composition-diagram.md`) exist and are accounted for.

### Composition Diagram References (23 templates -- all present)

| Template | Status |
|----------|--------|
| base/standard-pipeline.yaml | PASS |
| base/review-pipeline.yaml | PASS |
| scout/default.md | PASS |
| coding/general.md | PASS |
| coding/react-component.md | PASS |
| coding/refactor.md | PASS |
| coding/skill-implementation.md | PASS |
| validation/full-suite.md | PASS |
| validation/lightweight.md | PASS |
| validation/browser.md | PASS |
| documentation/standard.md | PASS |
| documentation/deviation.md | PASS |
| review/phase-review.md | PASS |
| review/full-spec-review.md | PASS |
| review/review-fix.md | PASS |
| review/human-decision.md | PASS |
| handoff/scout-result.md | PASS |
| handoff/coding-result.md | PASS |
| handoff/validation-result.md | PASS |
| handoff/browser-result.md | PASS |
| handoff/documentation-result.md | PASS |
| browser-testing/form-interaction.md | PASS |
| browser-testing/navigation.md | PASS |
| browser-testing/visual-validation.md | PASS |

### Carried-Over Templates (9 templates -- all present)

| Template | Status | Notes |
|----------|--------|-------|
| composition-diagram.md | PASS | New in v2 |
| diagram.md | PASS | Identical to .claude/ |
| lesson-detail.md | PASS | Identical to .claude/ |
| lessons-index.yaml | PASS | Identical to .claude/ |
| progress-index.yaml | PASS | Identical to .claude/ |
| project-plan.md | PASS | Updated in v2 (added template selection, context files, scout config, diagram impact, and lesson suggestions sections) |
| session.md | PASS | Identical to .claude/ |
| spec.md | PASS | Identical to .claude/ |
| task.md | PASS | Identical to .claude/ |
| tasks-index.yaml | PASS | Updated in v2 (added `folder:` field for task entries) |

### Template Not Carried Over

- **progress.md**: Exists in `.claude/templates/` but not in `.claude/templates/`. This is a legacy template that served as a reference for the old monolithic progress format. The v2 system uses `session.md` for individual sessions and `progress-index.yaml` for the index -- both are present. No action needed.

---

## 3. Carried-Over Files Verification

### 3a. Config Files

**Status: PASS (after fix)**

| File | Status | Notes |
|------|--------|-------|
| config/commands.json | PASS | Identical between .claude/ and .claude/ |
| lessons/index.yaml | PASS | **Fixed in-task**: Two lesson weights were stale (refactors-replace: 2 -> 3, review-fix-all-scope: 4 -> 5). Corrected to match .claude/ source of truth. Now identical. |

### 3b. Lesson Detail Files (17 files)

**Status: PASS**

All 17 lesson detail files are present and identical to their `.claude/` counterparts:

yaml-frontmatter.md, meta-application.md, directory-structure.md, conversational-vs-autonomous.md, barrel-files.md, premature-abstraction.md, acceptance-criteria.md, compound-field-storage.md, strict-mode-mounted-ref.md, test-helper-duplication.md, mock-referential-stability.md, refactors-replace.md, fix-all-errors.md, config-enablement.md, diagrams-during-planning.md, review-fix-all-scope.md, out-of-scope-validation.md

### 3c. Worktree Scripts (9 files)

**Status: PASS**

All 9 worktree scripts are present and identical to their `.claude/` counterparts:

worktree-cleanup-all.sh, worktree-cleanup.sh, worktree-db.sh, worktree-hosts.sh, worktree-merge.sh, worktree-nginx.sh, worktree-registry.sh, worktree-setup.sh, worktree-wp-setup.sh

### 3d. Reference Documents

**Status: PASS**

| File | Status |
|------|--------|
| references/task-folder-schema.md | PASS |
| references/manifest-schema.md | PASS |
| references/handoff-index-schema.md | PASS |
| references/communication-style.md | PASS (identical to .claude/) |

---

## 4. Diagrams Verification

**Status: PASS**

### Praxis Diagrams (new in v2, 5 files)

| Diagram | Status |
|---------|--------|
| diagrams/praxis/task-execution-pipeline.md | PASS |
| diagrams/praxis/template-composition-flow.md | PASS |
| diagrams/praxis/scout-agent-flow.md | PASS |
| diagrams/praxis/feedback-loop.md | PASS |
| diagrams/praxis/orchestrator-control-flow.md | PASS |

### Application Diagrams (from .claude/)

The following application architecture diagrams exist in `.claude/diagrams/` but are NOT carried over to `.claude/diagrams/`:

- `architecture/crud-operations.md`
- `architecture/overall-architecture.md`
- `architecture/reconciliation-flow.md`
- `architecture/recursive-nesting.md`
- `architecture/validation-flow.md`
- `preview/initial-load-sequence.md`
- `preview/live-update-cycle.md`
- `README.md`

**Assessment**: These are application-domain diagrams (React component architecture, data flow, preview system). They describe the WordPress component editor's internals, not the praxis framework. The praxis-v2 spec scope was restructuring the AI harness, not the application. These diagrams should be carried over during the rename ceremony (pv2-8-2 or pv2-8-3) since `.claude/` will be replaced by `.claude/`, and losing these application diagrams would be a regression.

**Resolution**: GAP -- application diagrams must be copied to `.claude/diagrams/` before or during the rename. Flagged for pv2-8-2 (the rename task itself) to handle as part of the migration. Severity: MEDIUM -- these are documentation assets, not functional, but losing them would lose architectural knowledge.

---

## 5. Reference Documents

**Status: PASS**

All three schema reference documents are present and complete:

- `references/task-folder-schema.md` -- Task folder structure schema
- `references/manifest-schema.md` -- Manifest file schema
- `references/handoff-index-schema.md` -- Handoff index schema
- `references/communication-style.md` -- Communication style guide (carried over from .claude/)

---

## 6. Unaccounted Files from .claude/

### Files NOT in .claude/ -- Assessment

| Category | Files | Decision |
|----------|-------|----------|
| **agents/** | 6 agent .md files (browser-testing, coding, diagrams, documentation, review, validation) | **NOT NEEDED** -- v2 replaced agents/ with template-based pipelines. Agent prompts are now in templates/. |
| **context/code/** | 2 files (sectionsDataLayer.ts, sectionsDataLayer.test.ts) | **NOT NEEDED** -- These are historical code snapshots, not active context. Will exist in the application source if still needed. |
| **context/research/** | 12 research doc files | **NOT NEEDED** -- External docs (React, shadcn, dnd-kit, etc.) are not part of the praxis framework. They served as one-time research context. |
| **docs/** | 4 doc files (getting-started.md, philosophy-guide.md, skills-reference.md, troubleshooting.md) | **GAP** -- See below. |
| **settings.local.json** | 1 file | **NOT NEEDED in .claude/** -- This is a Claude Code configuration file that lives at the `.claude/` level. It will persist as-is since it's not part of the praxis content structure. The rename ceremony will need to preserve it. |
| **templates/progress.md** | 1 file | **NOT NEEDED** -- Legacy template, superseded by session.md + progress-index.yaml pattern. |
| **Skills not migrated** | composition-patterns, react-best-practices, skill-creator, e2e-test, frontend-design, review-fix | **NOT NEEDED** -- Third-party skills, legacy skills, or functionality absorbed into v2 templates (see Section 1). |
| **Diagrams (application)** | 7 architecture/preview diagrams + README | **GAP** -- Must be carried over. See Section 4. |

### GAP: docs/ directory

The `.claude/docs/` directory contains 4 files:
- `getting-started.md` -- Onboarding guide for the praxis system
- `philosophy-guide.md` -- Design philosophy and principles
- `skills-reference.md` -- Reference for all skills
- `troubleshooting.md` -- Common issues and solutions

**Assessment**: These are praxis documentation files that could be useful. However, the v2 system has a different documentation approach -- skills are self-documenting via SKILL.md frontmatter and the composition diagram serves as the architectural reference. The `getting-started.md` and `troubleshooting.md` may have stale content that references v1 concepts (agents/, progress-manager.js scripts, etc.).

**Resolution**: LOW severity. These docs are nice-to-have but not operationally needed. The rename task (pv2-8-2) should either carry them over with a note to update, or omit them if the README.md in .claude/ covers the essential orientation information. Flagged for human decision.

---

## 7. Specs Directory Structure

**Status: PASS**

| Item | Status |
|------|--------|
| specs/active.yaml | PASS (contains section-selector-enhancement) |
| specs/completed.yaml | PASS (empty array, ready for entries) |
| specs/archive/ | PASS (empty directory, ready for archival) |
| specs/praxis-v2-test/ | PASS (example spec with full task folder structure) |
| specs/section-selector-enhancement/ | PASS (first real v2 spec with proper structure) |

The old `.claude/specs/` contains 12+ completed spec folders from v1. These are historical data. During the rename, the completed specs from `.claude/specs/` should be preserved (either in `archive/` or kept as-is) since they contain valuable progress history.

---

## Summary of Gaps

| # | Gap | Severity | Resolution |
|---|-----|----------|------------|
| 1 | Lesson weights stale in index.yaml | LOW | **Fixed in-task** -- Corrected refactors-replace (2->3) and review-fix-all-scope (4->5) to match .claude/ |
| 2 | Application diagrams not in .claude/ | MEDIUM | Flag for pv2-8-2 rename task -- must copy architecture/ and preview/ diagrams during migration |
| 3 | docs/ directory not carried over | LOW | Flag for human decision during pv2-8-2 -- either carry over and update, or confirm README.md suffices |
| 4 | settings.local.json not in .claude/ | LOW | Not a praxis content file -- handled automatically by the rename ceremony since .claude/ -> .claude/ swap preserves it at .claude/ level |
| 5 | Historical spec folders from .claude/specs/ | LOW | Flag for pv2-8-2 rename task -- preserve in specs/ or archive/ |

---

## Cutover Readiness Verdict

**CONDITIONALLY READY**

The `.claude/` directory is structurally complete for the praxis v2 framework. All skills, templates, configuration files, lessons, scripts, references, and praxis diagrams are present and verified. The one fix applied in-task (lesson weight sync) was minor.

The two gaps that must be addressed before or during cutover:

1. **Application diagrams** (7 files) need to be copied into `.claude/diagrams/` with their subdirectory structure preserved. This is a straightforward file copy that should be part of the pv2-8-2 rename ceremony.

2. **Historical spec data** from `.claude/specs/` must be preserved during the rename. The rename task needs to account for these folders (either copy to `.claude/specs/` or handle in the rename script).

Neither gap blocks the rename ceremony itself -- they are items the rename task must handle as part of its execution. The praxis framework infrastructure is fully in place.

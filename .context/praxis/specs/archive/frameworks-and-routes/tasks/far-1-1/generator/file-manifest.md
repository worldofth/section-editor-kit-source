# File Manifest — far-1-1

Authoritative inventory for Phase 1 migration. The generator copies each listed source file to its destination, applies path-family rewrites to the copy, and leaves the source untouched.

## Section A — Framework templates from `.claude/templates/`

### Base pipelines (3)

| Source | Destination |
|---|---|
| `.claude/templates/base/standard-pipeline.yaml` | `frameworks/praxis/templates/base/standard-pipeline.yaml` |
| `.claude/templates/base/review-pipeline.yaml` | `frameworks/praxis/templates/base/review-pipeline.yaml` |
| `.claude/templates/base/evaluator-first-pipeline.yaml` | `frameworks/praxis/templates/base/evaluator-first-pipeline.yaml` |

### Generator templates (9 — excludes the three project-bleed ones)

| Source | Destination |
|---|---|
| `.claude/templates/generator/general.md` | `frameworks/praxis/templates/generator/general.md` |
| `.claude/templates/generator/react-component.md` | `frameworks/praxis/templates/generator/react-component.md` |
| `.claude/templates/generator/refactor.md` | `frameworks/praxis/templates/generator/refactor.md` |
| `.claude/templates/generator/coordinated-fix.md` | `frameworks/praxis/templates/generator/coordinated-fix.md` |
| `.claude/templates/generator/audit-driven-coordinated-fix.md` | `frameworks/praxis/templates/generator/audit-driven-coordinated-fix.md` |
| `.claude/templates/generator/audit.md` | `frameworks/praxis/templates/generator/audit.md` |
| `.claude/templates/generator/audit-procedure-template.md` | `frameworks/praxis/templates/generator/audit-procedure-template.md` |
| `.claude/templates/generator/skill-implementation.md` | `frameworks/praxis/templates/generator/skill-implementation.md` |
| `.claude/templates/generator/ui-authoring-audit.md` | `frameworks/praxis/templates/generator/ui-authoring-audit.md` |

**Excluded (these go to `context/praxis/` in Phase 6, not in this task):**

- `.claude/templates/generator/add-field-type-yaml.md`
- `.claude/templates/generator/test-values.md`
- `.claude/templates/generator/browser-procedure.md`

### Evaluator templates (2)

| Source | Destination |
|---|---|
| `.claude/templates/evaluator/prompt.md` | `frameworks/praxis/templates/evaluator/prompt.md` |
| `.claude/templates/evaluator/php-evaluator.md` | `frameworks/praxis/templates/evaluator/php-evaluator.md` |

### Documentation templates (3)

| Source | Destination |
|---|---|
| `.claude/templates/documentation/standard.md` | `frameworks/praxis/templates/documentation/standard.md` |
| `.claude/templates/documentation/deviation.md` | `frameworks/praxis/templates/documentation/deviation.md` |
| `.claude/templates/documentation/review.md` | `frameworks/praxis/templates/documentation/review.md` |

### Handoff templates (5)

| Source | Destination |
|---|---|
| `.claude/templates/handoff/generator-result.md` | `frameworks/praxis/templates/handoff/generator-result.md` |
| `.claude/templates/handoff/evaluator-result.md` | `frameworks/praxis/templates/handoff/evaluator-result.md` |
| `.claude/templates/handoff/documentation-result.md` | `frameworks/praxis/templates/handoff/documentation-result.md` |
| `.claude/templates/handoff/task-creation-result.md` | `frameworks/praxis/templates/handoff/task-creation-result.md` |
| `.claude/templates/handoff/process-reflection.md` | `frameworks/praxis/templates/handoff/process-reflection.md` |

### Review templates (4)

| Source | Destination |
|---|---|
| `.claude/templates/review/phase-review.md` | `frameworks/praxis/templates/review/phase-review.md` |
| `.claude/templates/review/full-spec-review.md` | `frameworks/praxis/templates/review/full-spec-review.md` |
| `.claude/templates/review/review-fix.md` | `frameworks/praxis/templates/review/review-fix.md` |
| `.claude/templates/review/human-decision.md` | `frameworks/praxis/templates/review/human-decision.md` |

### Top-level framework catalogue (1)

| Source | Destination |
|---|---|
| `.claude/templates/composition-diagram.md` | `frameworks/praxis/templates/composition-diagram.md` |

## Section B — References (4)

| Source | Destination |
|---|---|
| `.claude/references/communication-style.md` | `frameworks/praxis/references/communication-style.md` |
| `.claude/references/manifest-schema.md` | `frameworks/praxis/references/manifest-schema.md` |
| `.claude/references/handoff-index-schema.md` | `frameworks/praxis/references/handoff-index-schema.md` |
| `.claude/references/task-folder-schema.md` | `frameworks/praxis/references/task-folder-schema.md` |

## Section C — Docs (4)

| Source | Destination |
|---|---|
| `.claude/docs/philosophy-guide.md` | `frameworks/praxis/docs/philosophy-guide.md` |
| `.claude/docs/getting-started.md` | `frameworks/praxis/docs/getting-started.md` |
| `.claude/docs/troubleshooting.md` | `frameworks/praxis/docs/troubleshooting.md` |
| `.claude/docs/skills-reference.md` | `frameworks/praxis/docs/skills-reference.md` |

## Section D — Praxis pipeline diagrams (4)

| Source | Destination |
|---|---|
| `.claude/diagrams/praxis/task-execution-pipeline.md` | `frameworks/praxis/diagrams/task-execution-pipeline.md` |
| `.claude/diagrams/praxis/orchestrator-control-flow.md` | `frameworks/praxis/diagrams/orchestrator-control-flow.md` |
| `.claude/diagrams/praxis/feedback-loop.md` | `frameworks/praxis/diagrams/feedback-loop.md` |
| `.claude/diagrams/praxis/template-composition-flow.md` | `frameworks/praxis/diagrams/template-composition-flow.md` |

Do not copy `.claude/diagrams/README.md`, `.claude/diagrams/architecture/`, or `.claude/diagrams/preview/`. Those are project/context diagrams and belong to Phase 6.

## Section E — Worktree scripts (9)

| Source | Destination |
|---|---|
| `.claude/scripts/worktree-setup.sh` | `frameworks/praxis/scripts/worktree-setup.sh` |
| `.claude/scripts/worktree-cleanup.sh` | `frameworks/praxis/scripts/worktree-cleanup.sh` |
| `.claude/scripts/worktree-cleanup-all.sh` | `frameworks/praxis/scripts/worktree-cleanup-all.sh` |
| `.claude/scripts/worktree-merge.sh` | `frameworks/praxis/scripts/worktree-merge.sh` |
| `.claude/scripts/worktree-registry.sh` | `frameworks/praxis/scripts/worktree-registry.sh` |
| `.claude/scripts/worktree-db.sh` | `frameworks/praxis/scripts/worktree-db.sh` |
| `.claude/scripts/worktree-nginx.sh` | `frameworks/praxis/scripts/worktree-nginx.sh` |
| `.claude/scripts/worktree-hosts.sh` | `frameworks/praxis/scripts/worktree-hosts.sh` |
| `.claude/scripts/worktree-wp-setup.sh` | `frameworks/praxis/scripts/worktree-wp-setup.sh` |

The WP-specific scripts (`worktree-wp-setup.sh`, `worktree-nginx.sh`, `worktree-hosts.sh`) bleed project detail into framework territory. The spec accepts this as a known imperfection for v1 (see spec.md "What We're Assuming" A3).

## Section F — Total tally and empty-directory creation

**Files copied**: 48 (27 templates + 4 references + 4 docs + 4 praxis diagrams + 9 scripts, plus the single composition-diagram.md counted in templates).

**Empty directory to create**: `frameworks/praxis/routes/` (Phase 2 populates).

After you finish, `find frameworks/praxis -type f | wc -l` should report `48`. `find frameworks/praxis -type d | sort` should include all 10 subdirectories listed in the generator prompt's step 1.

## Path-rewrite families (quick reference)

The generator prompt lists all families. The high-level shape, worked against a concrete source:

`.claude/templates/review/review-fix.md` (second-highest ref density) rewrites like:

| Pattern found | Rewrite |
|---|---|
| `.claude/templates/composition-diagram.md` | `frameworks/praxis/templates/composition-diagram.md` |
| `.claude/templates/base/standard-pipeline.yaml` | `frameworks/praxis/templates/base/standard-pipeline.yaml` |
| `.claude/templates/generator/general.md` | `frameworks/praxis/templates/generator/general.md` |
| `.claude/templates/review/review-fix.md` (self-ref) | `frameworks/praxis/templates/review/review-fix.md` |
| `.claude/references/task-folder-schema.md` | `frameworks/praxis/references/task-folder-schema.md` |
| `lessons/index.yaml` (if used as a bare/relative path) | `context/praxis/lessons/index.yaml` (clarify if needed) |
| `config/commands.json` (bare or with leading slash) | `context/praxis/config/commands.json` |

`.claude/templates/composition-diagram.md` (highest density — 30+ refs) rewrites similarly and also needs the line-5 wording fix documented in `generator/gotchas.md`.

Many files also embed non-path references like the string "`.claude/skills/` convention" as prose. Those are **not** path references in the rewrite sense — they are documentation about Claude Code's host layer — and they stay as-is. Rewrite only when the `.claude/...` token is used as a file path pointing at content that has moved to a new location.

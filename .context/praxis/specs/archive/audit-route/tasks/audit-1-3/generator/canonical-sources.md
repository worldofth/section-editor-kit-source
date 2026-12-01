# Canonical Sources Inventory — audit-1-3

## Predecessor deliverables (canonical schema reference)

The eight files audit-1-1 and audit-1-2 authored. Your seven new files mirror these:

```
.frameworks/praxis/routes/audit/categories/index.md
.frameworks/praxis/routes/audit/categories/lessons-compliance.md
.frameworks/praxis/routes/audit/categories/diagram-drift.md
.frameworks/praxis/routes/audit/categories/subprocess-injection.md
.frameworks/praxis/routes/audit/categories/barrel-files.md
.frameworks/praxis/routes/audit/categories/dead-code.md
.frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md
.frameworks/praxis/routes/audit/categories/inconsistent-patterns.md
```

Verify all eight present:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
```

Expected: 8 files. After audit-1-3 lands the directory will have 15 files.

## Predecessor handoffs (latest passed iterations)

```
.context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md
.context/praxis/specs/audit-route/tasks/audit-1-2/handoffs/generator-result-*.md
```

Find the highest-N iteration in each directory. Read both.

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/ .context/praxis/specs/audit-route/tasks/audit-1-2/handoffs/
```

## Lesson files referenced (direct citations)

```
.context/praxis/lessons/spec-assumption-verification.md                       → documentation-code-mismatch.md
.context/praxis/lessons/wp-cross-plugin-hook-contract.md                     → boundary-contract-drift.md
.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md → config-and-environment.md (optional; may render (none) instead)
```

Verify:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{spec-assumption-verification,wp-cross-plugin-hook-contract,docker-runner-env-var-propagation-is-three-layers}.md
```

Three matches expected. If any path is missing, render `(none)` with rationale for that category's `## Lesson references` and flag in handoff.

## Spec and plan files (upstream canonical sources)

```
.context/praxis/specs/audit-route/spec.md           § Data Models > Starter category set (rows 8–14)
.context/praxis/specs/audit-route/project-plan.md   § Phase 1 > audit-1-3
.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md
```

## Output target files

```
.frameworks/praxis/routes/audit/categories/comments.md
.frameworks/praxis/routes/audit/categories/error-handling-theater.md
.frameworks/praxis/routes/audit/categories/test-quality.md
.frameworks/praxis/routes/audit/categories/documentation-code-mismatch.md
.frameworks/praxis/routes/audit/categories/entry-point-audit.md
.frameworks/praxis/routes/audit/categories/boundary-contract-drift.md
.frameworks/praxis/routes/audit/categories/config-and-environment.md
```

Verify after write:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
```

Expected: 15 files. Extras are scope-creep findings.

## Verification snippets for the `test-quality.md` pre-filter (partial pre-filter)

The one category with a partial pre-filter (a scope filter, not a finding filter):

```
cd /data/projects/wp-component-editor/ && rg --files -g '**/*.test.{ts,tsx}' .
```

This is illustrative; you do not run it during authoring. The finder agent at audit time runs it to enumerate test files for the candidate set.

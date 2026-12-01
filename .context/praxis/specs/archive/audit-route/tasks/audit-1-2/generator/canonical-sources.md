# Canonical Sources Inventory — audit-1-2

This file lists external files your deliverable references or claims about. `ls` each path to confirm it resolves before authoring; flag a missing path in your handoff rather than silently substituting an alternate.

## Predecessor deliverables (canonical schema reference)

The three files audit-1-1 authored. Your five new files mirror the schema established by the two detail files:

```
.frameworks/praxis/routes/audit/categories/index.md
.frameworks/praxis/routes/audit/categories/lessons-compliance.md
.frameworks/praxis/routes/audit/categories/diagram-drift.md
```

Verify:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
```

Expected output: three filenames (index.md, lessons-compliance.md, diagram-drift.md). After audit-1-2 lands, the directory will contain eight files.

## Predecessor handoff (latest passed iteration)

```
.context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md
```

Find the highest-N iteration and Read it. The path probe:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/
```

Look for `generator-result-1.md` (or `generator-result-2.md` if audit-1-1 retried). Read the highest-N file. If no `generator-result-*.md` exists, audit-1-1 has not run — stop and flag.

## Lesson files referenced

Four of the five new categories reference an existing lesson file:

```
.context/praxis/lessons/subprocess-injection-via-args-array.md   → cited by subprocess-injection.md
.context/praxis/lessons/barrel-files.md                          → cited by barrel-files.md
.context/praxis/lessons/premature-abstraction.md                 → cited by premature-abstraction-and-overengineering.md
.context/praxis/lessons/refactors-replace.md                     → cited by dead-code.md (rationale: dead exports are a refactor-replace pattern)
```

(`inconsistent-patterns.md` may have no direct lesson reference — render `## Lesson references` as `(none — multi-file structural audit, no single-discipline lesson source)` with a one-line rationale.)

Verify all four:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{subprocess-injection-via-args-array,barrel-files,premature-abstraction,refactors-replace}.md
```

## Spec and plan files (upstream canonical sources)

```
.context/praxis/specs/audit-route/spec.md           § Data Models, § Architecture Overview, § Acceptance Criteria
.context/praxis/specs/audit-route/project-plan.md   § Phase 1 > audit-1-2
.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md
```

## Output target files

```
.frameworks/praxis/routes/audit/categories/subprocess-injection.md
.frameworks/praxis/routes/audit/categories/barrel-files.md
.frameworks/praxis/routes/audit/categories/dead-code.md
.frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md
.frameworks/praxis/routes/audit/categories/inconsistent-patterns.md
```

Verify after write:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
```

Expected output after audit-1-2 lands: eight files (audit-1-1's three + audit-1-2's five). Extra files are a scope-creep finding.

## Pre-filter syntax-check command (manual run during authoring)

Run this once to confirm executable syntax. Report the candidate count in your handoff:

```
cd /data/projects/wp-component-editor/ && rg -F 'exec(' src/ tests/ vite-plugins/
```

The output (zero or non-zero candidates) is fine; the point is that the command parses. A non-zero exit indicates a syntax error you must fix before publishing the entry.

Do NOT run the other four pre-filters as part of authoring — declare them in the entries, and let the finder agent run them at audit time (it's the finder's job, not yours).

## Approved-exception path for barrel-files category

The category's `## Do NOT flag` list must name this path verbatim:

```
src/lib/iconRegistry.ts
```

Verify it exists (sanity check):

```
cd /data/projects/wp-component-editor/ && ls src/lib/iconRegistry.ts
```

If missing, the project's barrel-files lesson has drifted; flag in your handoff. Do not invent an alternate path.

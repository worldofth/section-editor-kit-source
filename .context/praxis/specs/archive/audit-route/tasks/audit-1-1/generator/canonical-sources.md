# Canonical Sources Inventory — audit-1-1

This file lists external files your deliverable references or claims about. Before writing the deliverables, `ls` each of these paths to confirm it resolves on disk. If any path is missing, stop and flag in your handoff — do not silently substitute an alternate path.

## Lesson files referenced by `lessons-compliance.md`

The 11 unique lesson IDs in the v1 checkable subset must each resolve to a real `.md` file under `.context/praxis/lessons/`:

```
.context/praxis/lessons/barrel-files.md
.context/praxis/lessons/subprocess-injection-via-args-array.md
.context/praxis/lessons/wp-apifetch-parse-false-rejects.md
.context/praxis/lessons/strict-mode-mounted-ref.md
.context/praxis/lessons/portal-container-radix.md
.context/praxis/lessons/schema-generation-invariant.md
.context/praxis/lessons/wp-cross-plugin-hook-contract.md
.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md
.context/praxis/lessons/mock-referential-stability.md
.context/praxis/lessons/refactors-replace.md
.context/praxis/lessons/out-of-scope-validation.md
```

Verify with a single Bash batch (the SKILL allows batched Bash probes when success is guaranteed for tracked files):

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{barrel-files,subprocess-injection-via-args-array,wp-apifetch-parse-false-rejects,strict-mode-mounted-ref,portal-container-radix,schema-generation-invariant,wp-cross-plugin-hook-contract,fixture-isolation-for-round-trip-tests,mock-referential-stability,refactors-replace,out-of-scope-validation}.md
```

All 11 files must list cleanly. A missing file is a fatal authoring problem — flag it; do not invent an alternate ID.

## Diagram files referenced by `diagram-drift.md`

The 5 `status: implemented` diagram paths must each resolve and carry `status: implemented` in their frontmatter:

```
.context/praxis/diagrams/architecture/overall-architecture.md
.context/praxis/diagrams/architecture/validation-flow.md
.context/praxis/diagrams/architecture/crud-operations.md
.context/praxis/diagrams/architecture/reconciliation-flow.md
.context/praxis/diagrams/architecture/recursive-nesting.md
```

Verify path existence:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/{overall-architecture,validation-flow,crud-operations,reconciliation-flow,recursive-nesting}.md
```

Verify each carries `status: implemented` in frontmatter:

```
cd /data/projects/wp-component-editor/ && rg -n '^status: implemented$' .context/praxis/diagrams/architecture/
```

Expected: five matches, one per file. A diagram listed in the subset that does not carry `status: implemented` is a divergence between this briefing and the live source — flag in your handoff and use the live `status:` value.

The two out-of-scope `planned` diagrams (for the "Diagrams NOT in scope" subsection):

```
.context/praxis/diagrams/preview/initial-load-sequence.md
.context/praxis/diagrams/preview/live-update-cycle.md
```

Verify these exist and carry `status: planned`:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/preview/{initial-load-sequence,live-update-cycle}.md
cd /data/projects/wp-component-editor/ && rg -n '^status: planned$' .context/praxis/diagrams/preview/
```

Expected: two matches.

## Spec and research files (your Layer 2 quoted sources)

These are the canonical-text origins for `generator/predecessor-briefing.md`. The briefing is the operational reference; these are the live sources to consult if the briefing disagrees with reality:

```
.context/praxis/specs/audit-route/spec.md
.context/praxis/specs/audit-route/project-plan.md
.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md
.context/praxis/research/audit-route/03-diagram-drift-feasibility.md
.context/praxis/research/audit-route/05-composition-diagram-precedent.md
.context/praxis/templates/composition-diagram.md
```

## Output target directory

The three deliverable files live at:

```
.frameworks/praxis/routes/audit/categories/index.md
.frameworks/praxis/routes/audit/categories/lessons-compliance.md
.frameworks/praxis/routes/audit/categories/diagram-drift.md
```

The directory does not exist yet; create it as part of authoring. Verify after write:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
```

Expected output: three filenames, exactly. Extra files in the directory are a scope-creep finding.

## What this file is NOT

It is not a duplicate of `generator/predecessor-briefing.md`. The briefing carries the verbatim quoted text you draft against; this file is the path inventory you verify against the filesystem. Both are needed: text drift is caught by re-reading the live sources, path drift is caught by `ls`.

# Decision Rubric — Classifying Divergences

This rubric tells you how to classify each row in `divergence-manifest.md` and what action to take for each classification. Read it before you start walking through the manifest rows.

## The three classifications

### Path-rewrite-only

**Definition**: every line diff between source and target is a rewrite of a `.claude/...` path reference to its new-tree equivalent (e.g., `.claude/config/commands.json` → `context/praxis/config/commands.json`, `.claude/templates/` → `frameworks/praxis/templates/`).

**How to verify**: run `diff <source> <target>` and inspect each line. If the only difference on each side is the path prefix (the rest of the line is textually identical), the classification is path-rewrite-only. Compound-line changes — a path rewrite bundled with other prose edits on the same line — are content-divergent, not path-rewrite-only.

**Action**: **No action**. The rewrite was applied during Phase 1 (routes + templates copy) or Phase 6 (context-tree population) and is correct by design. Do not undo the target-side rewrite. Record in the Sweep Table as "no action — path-rewrite-only diff is correct".

### Content-divergent

**Definition**: one or both sides contain prose, structure, or code additions the other side lacks, beyond simple path-reference rewrites.

**Sub-classifications**:
- **Source ahead of target**: source has additions target lacks. Forward-port the additions from source to target. If the addition contains any `.claude/...` path reference, rewrite it using the conventions below during the port.
- **Target ahead of source**: target has additions source lacks. **No backport action** — the spec scope is "backport into the new trees", not "keep source in sync". Record in the Sweep Table with the classification reason; do not silently sync backward.
- **Bidirectional divergence**: both sides have unique content. **Merge**: the target receives the source-side additions via forward-port (with path rewrites), and the target's own additions stay in place. The result is a superset.

**Action**: apply the sub-classification action above. For every content port, decide placement explicitly (which existing section to insert into, and where within that section) and state the placement reasoning in the Sweep Table's "reason" column.

### New-only (source)

**Definition**: the file exists in `.claude/...` but not in the target tree (`frameworks/praxis/templates/...` or `context/praxis/templates/...`).

**Action**: copy from source to target with a path-rewrite pass (see the rewrite family below). Before copying, scan the source file for `.claude/...` path references and apply the rewrites. Copy the rewritten content to the target path. Do not drop content during the copy.

### New-only (target)

**Definition**: the file exists in the target tree but not in `.claude/...`.

**Action**: no backport action in this direction (spec scope excludes source-sync). Record as no action.

## The rewrite family

Apply the rewrites below to any content being ported from `.claude/` into a new-tree target. Match the conventions used in Phase 1 and Phase 6 exactly — these are the same families the prior sweeps validated.

| Source prefix | Target prefix | Tree |
|---------------|---------------|------|
| `.claude/lessons/` | `context/praxis/lessons/` | context |
| `.claude/templates/` (framework-classified content: `base/`, `generator/` (except project-bleed), `evaluator/`, `documentation/`, `review/`, `handoff/`, `composition-diagram.md`) | `frameworks/praxis/templates/` | framework |
| `.claude/templates/` (scaffold content: `spec.md`, `session.md`, `project-plan.md`, `task.md`, `diagram.md`, `lesson-detail.md`, `*-index.yaml`, `browser-testing/`, and project-bleed generators `add-field-type-yaml.md`/`test-values.md`/`browser-procedure.md`) | `context/praxis/templates/` | context |
| `.claude/config/commands.json` | `context/praxis/config/commands.json` | context |
| `.claude/references/` | `frameworks/praxis/references/` | framework |
| `.claude/specs/` (live/active specs; NOT `archive/`) | `context/praxis/specs/` | context |
| `.claude/specs/archive/` | `.claude/specs/archive/` (preserved unchanged) | archive |
| `.claude/diagrams/praxis/` | `frameworks/praxis/diagrams/` | framework |
| `.claude/diagrams/architecture/` or `.claude/diagrams/preview/` | `context/praxis/diagrams/` | context |
| `.claude/scripts/` | `frameworks/praxis/scripts/` | framework |
| `.claude/context/research/` | `context/praxis/research/` | context |
| `.claude/parallel-worktrees/` | `.claude/parallel-worktrees/` (preserved — host-layer content, stays in `.claude/`) | host |
| `.claude/CLAUDE.md` | `.claude/CLAUDE.md` (preserved — Claude Code auto-load path) | host |
| `.claude/settings.local.json` | `.claude/settings.local.json` (preserved — Claude Code configuration) | host |

When ported content references a host-layer path or an archive path, **do NOT rewrite** — those targets remain in `.claude/` by design.

## Ambiguous cases

If a ported line contains both a framework-side path and a context-side path (rare but possible), apply each rewrite in isolation. If a ported line contains a path that does not match any family in the table, treat it as a literal and do not rewrite — surface the unexpected path in your Deviations section as a "new rewrite family candidate".

If the source file contains `.claude/...` references that are *intentionally preserved* (e.g., prose that literally describes the old location for historical reasons), do not rewrite them. The source file's `<!-- preserve -->` comments or the Phase 1/2 precedent (`generator/skill-implementation.md:33` in the framework tree) mark these cases. If there is no explicit preservation marker, the default is to rewrite.

## Acceptable residual diffs after backport

After all backport actions apply, the authoritative post-check is:

```
diff -qr .claude/lessons/ context/praxis/lessons/
diff -qr .claude/templates/ frameworks/praxis/templates/
```

Residuals that are expected and acceptable:

- Every `diff .../file.md ...` line whose diff body is 100% path-rewrite-only per the definition above.
- Every `Only in .claude/templates/` line for scaffold content or project-bleed generators — those live in `context/praxis/templates/` by design.
- Every `Only in context/praxis/templates/` line that reflects a target-owned addition (e.g., `index.yaml` or other generated content).
- Every `Only in frameworks/praxis/templates/` line that reflects a target-owned addition (rare; surface if found).

Unacceptable residuals (findings for the evaluator to catch):
- Any source file marked as New-only that was not copied to the target.
- Any content-divergent row (source-ahead) where the source addition is missing from the target after the backport.
- Any bidirectional-divergence row where the merge did not produce a superset.
- Any rewrite family mismatch (e.g., a ported `.claude/lessons/` reference left as-is instead of becoming `context/praxis/lessons/`).

## The sweep table is mandatory

Every row in `divergence-manifest.md` must appear in your Sweep Table in the handoff, with classification, decision, and reason columns filled. No row may be silently skipped. A row marked "no action" still appears — that is the auditable signal that you considered it.

Rows you discover during execution that are not in the manifest also go into the Sweep Table, marked as discovered-during-execution in the reason column, and also go into your handoff's Deviations section so the evaluator can assess whether scope was expanded appropriately.

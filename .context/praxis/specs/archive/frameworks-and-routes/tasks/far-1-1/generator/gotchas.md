# Gotchas — far-1-1

Three specific rewrite rules the generator must handle correctly. Missing any of these causes downstream failures that are hard to diagnose.

## 1. Shell script internal paths use `$(dirname "$0")` — do not rewrite them

The worktree scripts under `.claude/scripts/` resolve their own siblings via shell expansion, for example:

```bash
REGISTRY_PATH="$(dirname "$0")/../parallel-worktrees/registry.json"
bash "$(dirname "$0")/worktree-nginx.sh"
```

These patterns are **runtime path resolution**, not static path references. They work by finding the script's own location at execution time and walking relative to it. After the move to `frameworks/praxis/scripts/`, the script's own location at runtime *is* `frameworks/praxis/scripts/...`, so `$(dirname "$0")/../parallel-worktrees/` resolves to `frameworks/praxis/parallel-worktrees/` — which does not exist.

The correct handling: because `.claude/parallel-worktrees/` stays in `.claude/` (it is harness-level state, not framework content — see spec.md "Architecture Overview"), the shell scripts will need to reach into `.claude/parallel-worktrees/` from their new location. That's a Phase 2 / operational concern — the runtime wiring changes separately. For **this task**, you are copying the scripts verbatim and applying path-family rewrites to any string-literal `.claude/...` paths that appear in the script text.

Rules for this task:

- **Preserve `$(dirname "$0")/...` expressions verbatim.** These are not in a rewrite family; they are shell-internal.
- **Preserve references to `.claude/parallel-worktrees/`** inside the scripts. That directory stays in `.claude/` by design. If a script has a literal `.claude/parallel-worktrees/registry.json` string, leave it as-is.
- **Preserve references to `.claude/settings.local.json`** if any appear. Also harness-layer, stays put.
- **Rewrite any other `.claude/...` string** (e.g., a script that references `.claude/scripts/worktree-db.sh` as a sibling script by explicit path) according to its family.

In your sweep-table `Refs remaining after rewrite` column, note each `$(dirname "$0")` site and each preserved `.claude/parallel-worktrees/` site so the evaluator can distinguish "intentionally preserved" from "missed rewrite".

## 2. `composition-diagram.md` line 5 wording

The source file `.claude/templates/composition-diagram.md` line 5 literally reads:

> All template paths are relative to `.claude/templates/`.

This wording documents the file-relative convention. Because the copy sits at `frameworks/praxis/templates/composition-diagram.md`, the wording must update to match its new location. In the copy, rewrite line 5 to:

> All template paths are relative to `frameworks/praxis/templates/`.

This is a prose rewrite, not a path-family rewrite — it falls outside the mechanical `.claude/templates/` → `frameworks/praxis/templates/` rule because the token sits inside a sentence, not in an inline code reference pointing at a specific file. Handle it as an explicit Edit call, separate from the bulk path-family sweep.

Your sweep table's row for `composition-diagram.md` should mention this wording change in the `Notes` column.

## 3. Diagram frontmatter `spec:` fields reference archived specs

The praxis pipeline diagrams at `.claude/diagrams/praxis/*.md` have YAML frontmatter like:

```yaml
---
spec: .claude/specs/praxis-v3.1
...
---
```

These references point at **archived** specs. The spec `praxis-v3.1` is no longer active — it lives under `.claude/specs/archive/praxis-v3.1/` (or will, after any prior archive reorganisation). The generic rewrite family `.claude/specs/` → `context/praxis/specs/` does **not** apply here, because the target spec is archived and archived specs stay in `.claude/specs/archive/`.

Correct handling: rewrite frontmatter references like `spec: .claude/specs/praxis-v3.1` to `spec: .claude/specs/archive/praxis-v3.1`. The destination path stays in `.claude/` (archives don't move), but gains the `archive/` segment so the reference resolves to the correct archived location.

Before rewriting, run `ls .claude/specs/archive/` and confirm the referenced spec directory actually exists there. If it doesn't — for example, if the diagram references a spec that was never archived — flag it in your handoff and leave the reference unchanged rather than guessing.

Your sweep table should have one `Notes` entry per praxis diagram describing which archived spec(s) it references and that the `.claude/specs/...` → `.claude/specs/archive/...` rewrite was applied.

## Summary of preserved `.claude/...` references

After the rewrite sweep, these `.claude/...` patterns are **expected and intentional** in the copies:

- `.claude/parallel-worktrees/...` — harness state, stays in `.claude/` by design
- `.claude/settings.local.json` — harness config, stays in `.claude/`
- `.claude/CLAUDE.md` — auto-load path, stays in `.claude/` (rewritten in Phase 7)
- `.claude/skills/agent-browser/...` — third-party skill, stays in `.claude/`
- `.claude/specs/archive/...` — archived spec references (including the diagram frontmatter rewrites above)
- `$(dirname "$0")/...` in shell scripts — runtime resolution, not a path reference

Any other `.claude/...` reference remaining in a copied file is a rewrite miss and must be flagged by the evaluator.

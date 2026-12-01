# Gotchas — far-2-1

These are the non-mechanical rules for Phase 2's route migration. Read this file before starting; each rule carries a specific failure mode that has either burned a past migration or is flagged by the spec/plan as a likely trap.

---

## Gotcha 1: Slash-syntax prose is NOT a path reference

Several route files contain prose like "run `/work-next` to continue" or "use `/manage-progress` to record sessions". These are slash-command invocations in narrative text, not file-system path references. Do NOT rewrite them as part of the mechanical path sweep.

The spec (project-plan.md Phase 2 Gotchas) explicitly states: *"If a route's description field contains the phrase 'Use this skill...' or '/skill-name' slash-syntax references, those are prose, not path references — do not rewrite them as part of the mechanical path sweep. They can be rewritten separately in Phase 7 or left as decaying references; document the decision in the sweep handoff."*

**Action**: leave every slash-syntax prose reference byte-identical to source. Log each one you encounter in a dedicated appendix section of your handoff — an inventory with columns `route | line | text` — so Phase 7 (CLAUDE.md and frameworks/README.md) has the complete list for disposition.

**How to distinguish a slash-syntax prose reference from a path reference**:

- Slash-syntax prose: the token is the name of a skill/route preceded by `/`, not preceded by a directory path. Examples: `` `/work-next` ``, `/manage-progress`, "the `/review-spec` skill". These never resolve to a filesystem location.
- Path reference: the token starts with `.claude/...` or `frameworks/...` or `context/...` and describes a file or directory. Example: `.claude/skills/work-next/SKILL.md`. These must be rewritten per the rules in `route-manifest.md` Section B.

When in doubt, check whether the token would resolve on disk today as-is. `/work-next` does not resolve; `.claude/skills/work-next/SKILL.md` does.

---

## Gotcha 2: work-next preserves `.claude/parallel-worktrees/` references

The `work-next` route (18 total `.claude/` refs) contains 4 references to `.claude/parallel-worktrees/` that must remain byte-identical after the rewrite. The parallel-worktrees directory is Claude Code harness state and stays in `.claude/` by design.

**Affected lines** (in `.claude/skills/work-next/SKILL.md` as of task-creation-time; re-verify at runtime):

- Line 209 — `Worktree paths follow the pattern: .claude/parallel-worktrees/wt-<task-id>`
- Line 245 — `The worktree-index is the 1-based position of the task within the batch. The worktree-path is the worktree path under .claude/parallel-worktrees/.`
- Line 261 — `Each task has a pre-created worktree at .claude/parallel-worktrees/wt-<task-id> on branch praxis/task-<task-id>...`
- Line 317 — `Where <worktree-path> is .claude/parallel-worktrees/wt-<task-id> (absolute path).`

Line numbers may have drifted; use `rg -n "\.claude/parallel-worktrees" .claude/skills/work-next/SKILL.md` at runtime to get the current sites.

**Separately**, work-next also references `.claude/scripts/worktree-*.sh` (bash script invocations) at roughly 14 sites. Those DO get rewritten, to `frameworks/praxis/scripts/worktree-*.sh`, per the mechanical rule in route-manifest.md Section B.

Your sweep table's `work-next` row (or rows — one per occurrence is fine) must show the 4 preserved `.claude/parallel-worktrees/` refs separately from the 14 rewritten `.claude/scripts/` refs. The evaluator will run `rg "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/` and expect exactly 4 hits.

---

## Gotcha 3: mermaid-diagram and generate-diagram self-references rewrite

`.claude/skills/mermaid-diagram/SKILL.md` line 11 reads:
```
Read the Mermaid syntax reference files in `.claude/skills/mermaid-diagram/reference/` for the diagram type being worked with:
```

This is a **self-reference** from a route to content within its own route directory. It IS a path reference (the path points at a file that moves to `frameworks/praxis/routes/mermaid-diagram/reference/`). Rewrite it:

- Before: `` `.claude/skills/mermaid-diagram/reference/` ``
- After: `` `frameworks/praxis/routes/mermaid-diagram/reference/` ``

Apply the same rule to `generate-diagram` if it references `.claude/skills/mermaid-diagram/` or `.claude/skills/generate-diagram/` (at task-creation time, generate-diagram has 3 `.claude/` refs; check what they are and rewrite any that point at skill self-locations per the `.claude/skills/<name>/` → `frameworks/praxis/routes/<name>/` family in route-manifest.md Section B).

Note the asymmetry with work-next's `.claude/parallel-worktrees/`: parallel-worktrees is out-of-scope harness state (stays unchanged); skill self-references point at content that is moving (gets rewritten).

**Additional copy step**: mermaid-diagram's `reference/` subdirectory contains 5 files — `classDiagram.md`, `flowchart.md`, `requirementDiagram.md`, `sequenceDiagram.md`, `userJourney.md`. These must be copied to `frameworks/praxis/routes/mermaid-diagram/reference/` and each must have its internal path references swept through the same rewrite rules (they may contain `.claude/` references; inspect each one).

---

## Gotcha 4: Frontmatter is preserved byte-identically

Every SKILL.md starts with a YAML frontmatter block. Fields include `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. Do NOT modify any of these fields during the rewrite. The frontmatter becomes inert once the file sits outside `.claude/skills/` (Claude Code's auto-discovery only scans `.claude/skills/`), but it serves as documentation of the route's authorial intent and is the seed material for Phase 3's `routes.md` authoring.

The only exception: if the `description` field text itself contains a `.claude/...` path reference (not a slash-syntax prose reference — an actual path), that specific path inside the description value should be rewritten per the mechanical rules. Grep the frontmatter at the start of each file to confirm whether this applies.

---

## Gotcha 5: Phase 1 review M1 — per-file enumeration is authoritative

Phase 1 review Medium finding M1 established that when a manifest has both per-file enumeration and aggregate counts, and they disagree, the per-file enumeration is authoritative. Apply this rule to Phase 2:

- `route-manifest.md` Section A enumerates 13 routes and 18 destination files. Trust that row-level enumeration.
- Your sweep table must have one row per destination file — 18 rows minimum — plus any additional rows for per-occurrence detail (e.g., splitting work-next's preserved refs from rewritten refs).
- Do not anchor validation on aggregate counts like "13 routes × ~8 refs = ~104 total". Real ref counts drift; the enumeration is the truth.

---

## Gotcha 6: Do NOT delete or modify `.claude/skills/` sources

This spec is an additive migration. The source `.claude/skills/` directory remains byte-identical to its pre-task state. Your copy+rewrite work produces new files under `frameworks/praxis/routes/`; the originals are never touched.

The evaluator will verify this with:
```
git diff HEAD -- .claude/skills/
```

Expected: no output (except for allowed task-folder artefacts under `.claude/specs/frameworks-and-routes/tasks/far-2-1/`).

The `refactors-replace` lesson does NOT apply to this spec (see `tasks/index.yaml` meta.rules). Additive migration is the explicit design.

---

## Gotcha 7: The `frameworks/praxis/templates/` and `frameworks/praxis/references/` targets already exist

far-1-1 (Phase 1) created the framework tree. Your rewrites point at these locations:

- `frameworks/praxis/templates/generator/*.md`
- `frameworks/praxis/templates/evaluator/prompt.md`
- `frameworks/praxis/templates/handoff/*.md`
- `frameworks/praxis/references/*.md`
- etc.

These targets EXIST on disk at runtime (48 files, per far-1-1's handoff). If your rewrite points at a path that doesn't exist in the `frameworks/praxis/` tree, either the rewrite is wrong or far-1-1 missed something — flag it in the handoff, don't silently invent a path.

Cross-tree references to `context/praxis/` (e.g., `context/praxis/config/commands.json`, `context/praxis/lessons/index.yaml`) point at paths that do NOT yet exist. Phase 5 creates `context/praxis/` via the init route, and Phase 6 populates it. Your rewrites here are forward-looking path references — they will resolve correctly once Phase 6 completes. Do not be tempted to "skip" cross-tree refs just because the target is not yet on disk; the rewrite is a textual transformation, not a resolved link.

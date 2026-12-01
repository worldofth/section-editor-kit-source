# Phase 8 Expected Surface

This file names the artefacts Phase 8 exercises and encodes the grep sweep pattern the spec requires. Read it before running any mechanical check so the runbook is grounded in the authoritative surface rather than re-derived from prose.

## Anchor files (seven)

These are the load-bearing files the end-to-end routing chain touches. They must exist, be non-empty, and contain no stale `.claude/...` references that the spec's acceptance criteria rule out.

- `.claude/CLAUDE.md` — auto-loaded by Claude Code; must point at `frameworks/README.md` and retain project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`, harness-content note for `agent-browser` and `parallel-worktrees`).
- `frameworks/README.md` — framework registry + routing protocol; must list praxis as a registered framework and describe the four-case routing protocol.
- `frameworks/praxis/routes.md` — grouped route index; must list all 13 live routes plus init under six group headings (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap).
- `frameworks/praxis/routes/init/SKILL.md` — the bootstrap route; must describe the seed-set (11 directories, 13 files) and refuse gracefully on a populated target.
- `frameworks/praxis/routes/create-spec/SKILL.md` — the richest migrated route; used as the exemplar in the routing exercise.
- `context/praxis/config/commands.json` — project-specific validation commands; pointed at from the rewritten CLAUDE.md.
- `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` — user-scoped memory; the slash-command decay audit reads this file alongside any archived progress sessions.

## 13 live route surface (plus init)

All route files live under `frameworks/praxis/routes/<name>/SKILL.md`:

`create-spec`, `create-plan`, `create-tasks`, `create-next-task`, `work-next`, `review-spec`, `review-progress`, `manage-progress`, `manage-tasks`, `compact-lessons`, `mermaid-diagram`, `generate-diagram`, `pause` — plus `init` authored in Phase 4.

`mermaid-diagram` has an additional `reference/` subdirectory with five files (`classDiagram.md`, `flowchart.md`, `requirementDiagram.md`, `sequenceDiagram.md`, `userJourney.md`).

## Authoritative grep sweep pattern

The spec's acceptance criterion is that a grep for residual `.claude/...` paths under `frameworks/` and `context/` returns zero hits, with two legitimate carve-outs: `.claude/specs/archive/...` (archived specs stay in `.claude/`) and `.claude/skills/agent-browser/` (agent-browser is a third-party skill that remains host-layer content). `.claude/parallel-worktrees/` and `.claude/settings.local.json` are *not* carve-outs in the destination trees — they should not appear in `frameworks/` or `context/` at all, but work-next specifically references `.claude/parallel-worktrees/` as a deliberate preserved reference and those hits are expected in `frameworks/praxis/routes/work-next/SKILL.md`.

Use this command verbatim (the `--pcre2` flag is required for the negative look-ahead):

```bash
rg --pcre2 '\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))' frameworks/ context/
```

Expected result: zero hits outside of the four intentional `.claude/parallel-worktrees/` references in `frameworks/praxis/routes/work-next/SKILL.md`. Those four hits are documented in Phase 2's generator-result handoff as deliberate preserves per the spec's Architecture Overview — the `parallel-worktrees/` directory stays in `.claude/` by design.

If the sweep reports any hit *not* on the documented preserve list, capture the file path, line number, and surrounding line verbatim as a finding.

## Slash-command decay audit pattern

Scan MEMORY.md and any archived progress session files for slash-command syntax that would mislead future Claude sessions about how to invoke praxis operations (routes are invoked by natural-language intent now, not slash commands):

```bash
rg -n '/\b(create-spec|create-plan|create-tasks|create-next-task|work-next|review-spec|review-progress|manage-progress|manage-tasks|compact-lessons|mermaid-diagram|generate-diagram|pause|init)\b' \
  /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md \
  .claude/specs/*/progress/*.md \
  .claude/specs/archive/*/progress/*.md 2>/dev/null
```

For each hit, classify:

- **rewrite** — an actionable instruction that, read literally, would send a future Claude down the wrong invocation path (e.g., "use /create-spec to author a spec"). These become findings the generator must address.
- **decay** — historical prose that describes what happened in a past session (e.g., "ran /work-next on task sse-2-1"). These are allowed to decay; they are a record of what was done, not an instruction for what to do.
- **n/a** — the match is a false positive (a filename, a code block showing old syntax for reference, a quoted example).

Record the full classification table in the handoff with file:line references. Do not summarise — the table is the audit record.

## Bootstrap cycle expectations

The bootstrap cycle exercises:

1. Wipe `context/praxis/` (use `rm -rf context/praxis` from the project root).
2. Execute the init route's instructions from `frameworks/praxis/routes/init/SKILL.md`. Compare the produced tree against the seed-set manifest embedded in `init/SKILL.md`. Expected shape: 11 directories, 13 files.
3. Re-run init against the now-populated target. Expected behaviour: graceful refusal with a message listing what was found and the remedies available. No files should be modified on this second invocation.
4. Re-populate `context/praxis/` with the Phase 6 content by restoring from git HEAD (`git checkout HEAD -- context/praxis`). Run `git status -- context/praxis` afterwards and confirm the tree matches HEAD exactly — no modified files, no untracked files, no missing files.

**Restoration is mandatory before handoff.** If any step above leaves `context/praxis/` in a drifted state (modified, untracked, or partially populated), run `git checkout HEAD -- context/praxis && git clean -fd context/praxis` before writing the evaluator result. An unrestored working tree is a hard scope-containment failure under the `out-of-scope-validation` lesson.

## Phase 7 surface notes (for routing-prose review)

The `frameworks/README.md` routing protocol has four documented cases:

- framework signal + operation signal → traverse the chain
- framework signal + no operation signal → read `routes.md` and ask which operation
- operation signal + no framework signal → ask a clarifying question using the template prose
- no framework signal + no operation signal → operate in no-framework mode

Reading `frameworks/README.md` should make each case recognisable. If the prose is ambiguous on any case, or if `routes.md`'s route descriptions fail to disambiguate adjacent routes (e.g., `manage-progress` vs `review-progress`), flag it as a Medium finding in Phase 3 qualitative review.

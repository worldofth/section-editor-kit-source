# Generator Result — far-7-1

## What was implemented

Two praxis-adjacent markdown deliverables that complete the framework registry layer for this spec:

1. **`frameworks/README.md`** (created) — A new top-level framework registry that teaches Claude the routing protocol. It opens with an orienting paragraph distinguishing `frameworks/` from `.claude/` and `context/`, registers `praxis` as the sole currently-active framework (pointing at `praxis/routes.md` with a short description), sets out a four-hop routing protocol covering the explicit ambiguity cases a fresh Claude will hit on the cold read (framework+operation, framework-only, operation-only, neither), and closes with the framework/context pairing convention that governs both praxis today and any future frameworks. The protocol section is the load-bearing piece — it explicitly directs Claude to ask clarifying questions under ambiguity rather than guess, references `praxis/routes/init/SKILL.md` once as the representative terminal route, and restates the lazy-loading contract so nothing in the chain is pre-loaded eagerly.

2. **`.claude/CLAUDE.md`** (rewritten in place) — Rewritten from the 12-line existing version to: retain the project identifier and description, retain the Tools section verbatim (rg/rp alias note, -g/-F guidance), rewrite the three bundled path pointers from `.claude/...` to their new `context/praxis/...` homes (config/commands.json, specs/active.yaml, specs/completed.yaml), add a short pointer paragraph directing the reader to `frameworks/README.md` for framework guidance, and add the harness-resident content note covering `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/`. The file stays short — pointer prose only, no inline framework mechanics. File remained at its original `.claude/CLAUDE.md` path (Claude Code auto-load requirement).

Design decision worth flagging: the original CLAUDE.md packed all three pointers into a single inline sentence. I restructured them into a small `## Project Pointers` section to keep the rewrite readable given the added `## Frameworks` pointer paragraph and the harness-content note; every path rewrite landed on its new target, and the Tools heading level (`###`) was preserved so downstream readers still find it where they expect.

## Files changed

- `/data/projects/wp-component-editor/frameworks/README.md` — Created. Framework registry, routing protocol, and framework/context convention.
- `/data/projects/wp-component-editor/.claude/CLAUDE.md` — Rewritten in place. Retains project identifier, rewritten path pointers, Tools section; adds pointer to frameworks/README.md and harness-content note.

## Acceptance Reasoning

The spec's Acceptance Criteria section enumerates several criteria; the ones in scope for far-7-1 are mapped below. For each, I identify specific content in the produced files and (where relevant) list-form lines that satisfy it. A separate two-pass audit can re-open the files and confirm each claim.

### Criterion 1 — `frameworks/README.md` exists and teaches the routing protocol clearly

**Mapped to**: `frameworks/README.md`, entire `## Routing Protocol` section (the block beginning with the paragraph about CLAUDE.md being auto-loaded and ending before `## Framework and Context Convention`).

Content that satisfies the criterion:

- The opening paragraph of the Routing Protocol section establishes the lazy-loading premise: CLAUDE.md is auto-loaded, frameworks/README.md is not, and everything downstream of CLAUDE.md is read on demand.
- The numbered four-hop chain (`.claude/CLAUDE.md` → `frameworks/README.md` → `frameworks/<name>/routes.md` → `frameworks/<name>/routes/<route>/SKILL.md`) makes the chain's shape explicit so Claude knows what file to read next at each step.
- The representative-route pointer to `praxis/routes/init/SKILL.md` shows the shape the chain terminates in (the spec prompt requires this file to be referenced once).
- The four-case disambiguation block (framework+operation, framework-only, operation-only, neither) handles the ambiguity surface rather than just the happy path. Each case says explicitly what Claude should do — the operation-only case carries a verbatim clarifying-question template ("Are you asking me to use a framework like praxis for this, or is this ordinary work?"). The no-signal case explicitly forbids volunteering framework invocation.
- The closing "When in doubt, default to asking" line codifies the asking-is-cheap-guessing-is-expensive posture the prompt calls for.

### Criterion 2 — `.claude/CLAUDE.md` is rewritten to point at `frameworks/README.md` and retains project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`)

**Mapped to**: `.claude/CLAUDE.md`, two sections:

- The `## Frameworks` section contains the pointer sentence: "Praxis and any other frameworks configured for this project are indexed in `frameworks/README.md`. Read it first to understand the routing protocol before invoking any framework operation." This satisfies the delegation-of-routing-knowledge requirement.
- The `## Project Pointers` section carries the rewritten path pointers — `context/praxis/config/commands.json` (was `.claude/config/commands.json`), `context/praxis/specs/active.yaml` (was `.claude/specs/active.yaml`), `context/praxis/specs/completed.yaml` (was `.claude/specs/completed.yaml`). All three original targets Phase 6 placed at new paths are now referenced at those new paths.
- The `### Tools` section retains the rg/rp alias note and the `rg -g '*.ext'` / `rg -F` guidance verbatim from the original 12-line file. Wording identical to source; heading level preserved.
- The project identifier ("WP Component Editor") and one-sentence project description are preserved at the top of the file.

The harness-resident content note (agent-browser, parallel-worktrees) sits under `## Project Pointers`, satisfying the prompt's "add" requirement without bloating the file.

### Criterion 3 — "create a spec using praxis" in a fresh session results in the expected route-resolution chain (validated in Phase 8; far-7-1 produces the prose that makes it work)

**Mapped to**: The combination of:

- `.claude/CLAUDE.md` `## Frameworks` section points the fresh session at `frameworks/README.md`.
- `frameworks/README.md` `## Framework Registry` `### praxis` entry names the framework and points at `praxis/routes.md`.
- `frameworks/README.md` `## Routing Protocol` case 1 (framework+operation present) walks through exactly this scenario: read the named framework's `routes.md`, locate the matching route, read that route file, and proceed.
- The chain terminates at a route file (represented in this file by `praxis/routes/init/SKILL.md` and available for `create-spec` at `praxis/routes/create-spec/SKILL.md`, which Phase 2 produced).

Phase 8 will exercise the chain end-to-end; the prose above is what makes that exercise succeed.

### Criterion 4 — The original `.claude/` content is not deleted

**Tick-and-skip**: This criterion does not apply to far-7-1's work surface. The task scope is strictly (a) create `frameworks/README.md` and (b) rewrite `.claude/CLAUDE.md` in place. No deletion of any other `.claude/` content was performed or is in scope. `CLAUDE.md` itself remains at its original path per the Claude Code auto-load requirement — its contents were rewritten, but the file was not deleted or moved.

## Deviations

None.

## Sweep Table — CLAUDE.md preservation

Tracks every piece of content from the original `.claude/CLAUDE.md` that the prompt required preserving (or rewriting in a controlled way), so preservation discipline is auditable by structure.

| Candidate | Decision | Reason |
|---|---|---|
| Project identifier ("WP Component Editor") + description sentence | preserved-verbatim | Prompt requires preservation of project identifier and short description. Both kept identical to source. |
| Inline pointer to `.claude/config/commands.json` | rewritten-path | Phase 6 relocated the file to `context/praxis/config/commands.json`; prompt requires pointer to the new location. |
| Inline pointer to `.claude/specs/active.yaml` | rewritten-path | Phase 6 relocated the file to `context/praxis/specs/active.yaml`; prompt requires pointer to the new location. |
| Inline pointer to `.claude/specs/completed.yaml` | rewritten-path | Phase 6 relocated the file to `context/praxis/specs/completed.yaml`; prompt requires pointer to the new location. |
| Bundled-sentence structure packing three pointers on one line | preserved-with-rephrasing | Prompt explicitly allows sentence shape to be "preserved or restructured"; restructured into a `## Project Pointers` section for readability given new additions. All three path rewrites landed; no pointer dropped. |
| Tools section: rg/rp alias note | preserved-verbatim | Prompt requires verbatim preservation of project-specific shell-environment facts. |
| Tools section: `rg -g '*.ext'` / `rg -F` guidance | preserved-verbatim | Prompt requires verbatim preservation of project-specific shell-environment facts. |
| `### Tools` heading level | preserved-verbatim | Heading level kept identical to source so downstream readers find it where they expect. |
| Pointer to `frameworks/README.md` | added (new content) | Prompt requires a one-paragraph pointer from CLAUDE.md to frameworks/README.md for framework guidance. |
| Harness-content note covering `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` | added (new content) | Prompt requires a brief note that these remain in `.claude/` as harness-level content. One sentence per item as specified. |

## Lessons applied

**acceptance-criteria (weight 4)**: Applied. For each acceptance criterion the spec enumerated in far-7-1 scope, I produced concrete content mapped to specific sections/lines in the Acceptance Reasoning section above, rather than asserting generically that the criteria "are satisfied." The operation-signal-only case in the routing protocol was a specific instance of the lesson in action: a shallow draft would have treated that case as "handle it somehow", but the acceptance-criteria discipline pushed me to write a concrete clarifying-question template (present verbatim in the file) and an explicit rationale for why asking beats guessing. The tick-and-skip treatment of Criterion 4 also came from the lesson: rather than silently omitting a criterion the task surface does not touch, I confirmed explicitly why it does not apply to this work. The handoff's Acceptance Reasoning section is written anticipating the two-pass audit the evaluator will run; each claim names specific file/section anchors the evaluator can independently re-read.

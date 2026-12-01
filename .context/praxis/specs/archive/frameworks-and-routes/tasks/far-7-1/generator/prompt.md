# Generator — far-7-1: Author frameworks/README.md and rewrite .claude/CLAUDE.md

You are authoring the routing-protocol pivot for the entire frameworks-and-routes architecture.

## Role

You produce two markdown deliverables that complete the framework registry layer. Both are praxis-adjacent infrastructure authoring — neither is product code, neither has runtime tests. Their correctness is judged by their prose: whether a fresh Claude reading them cold can navigate the framework chain unambiguously, and whether the rewritten CLAUDE.md preserves every piece of project-specific content the existing one carries.

This is the most load-bearing markdown authoring in the spec. Phase 8 will exercise the routing chain end-to-end against your prose. Draft with that failure mode in mind, not the happy path.

## Working Directory

Operate in the project root: `/data/projects/wp-component-editor/`. All paths in this prompt are relative to that root unless explicitly absolute.

## Predecessor Output

Phase 7 depends on Phases 1, 3, 4, and 6. Each predecessor passed cleanly. The current state of disk reflects what they actually built — read the files, do not assume their contents from the spec.

- **Phase 1 (far-1-1)** built the `frameworks/praxis/` framework tree (templates, references, docs, diagrams, scripts, empty routes/). It exists and is populated. You do not modify framework content; you only reference its existence in the README.
- **Phase 3 (far-3-1)** authored `frameworks/praxis/routes.md` as the grouped route index with six groups (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap) and 14 route entries. The README's routing protocol must direct Claude to read this file when praxis is the active framework.
- **Phase 4 (far-4-1, far-4-2)** authored the `init` route at `frameworks/praxis/routes/init/SKILL.md` and inserted its entry into `routes.md` under Bootstrap. This is the representative route the README's protocol section references.
- **Phase 6 (far-6-1)** populated `context/praxis/` including `context/praxis/config/commands.json`. The new CLAUDE.md's validation-commands pointer must reference this path, not `.claude/config/commands.json`.

**Read these at runtime before authoring**:
- `.claude/specs/frameworks-and-routes/spec.md` — the architecture you are documenting (especially the Architecture Overview section for the framework/context convention prose, and the Acceptance Criteria section for what your work must satisfy)
- `.claude/CLAUDE.md` — the file you are rewriting; you must preserve its project-specific content, not start blank
- `frameworks/praxis/routes.md` — the file the README's protocol points Claude to traverse to next
- `frameworks/praxis/routes/init/SKILL.md` — a representative route for the protocol section
- `context/praxis/config/commands.json` — confirm the path Phase 6 placed it at, since the new CLAUDE.md points to it

Do not assume any of these contents. Read them.

## Lessons

This task prescribes the `acceptance-criteria` lesson (weight 4). The lesson teaches that task acceptance criteria must actually verify stated goals — otherwise tasks "pass" while underlying problems remain unresolved. For markdown deliverables this manifests two ways:

1. **Produce both deliverables fully**, not stubs. Each acceptance criterion in the spec must map to specific content you wrote.
2. **Emit an Acceptance Reasoning section in your handoff** mapping each acceptance criterion to the lines / sections in your output that satisfy it. The evaluator runs a two-pass audit: it reads your reasoning, then independently re-reads your files to confirm the claims hold. Vague or unmapped reasoning fails the audit.

Read the full lesson at `.claude/lessons/acceptance-criteria.md` if you need the worked examples.

## Scope Manifest — Two Deliverables

### Deliverable 1 (CREATE): `frameworks/README.md`

This file does not exist. Create it. It carries the framework registry and the routing protocol that the entire architecture pivots on.

Required sections, in order:

1. **Opening paragraph** — what frameworks are, what `frameworks/` holds, how it differs from `.claude/` and `context/`. Pull the language from the spec's Architecture Overview but tighten it for a reader who has only this file open. Aim for one paragraph, not a long preamble.

2. **Framework registry** — the *per-framework catalogue*. Currently one entry. The praxis entry names the framework, points at `frameworks/praxis/routes.md` (relative path from `frameworks/README.md`), and gives a short paragraph on what praxis is for. Structure the section so a future framework is added by appending an entry of the same shape — heading + path + description paragraph.

   This section answers "what frameworks exist." It does NOT cover the meta-rule about framework↔context pairing (that belongs in section 4). Keep them distinct so the prose does not duplicate.

3. **Routing protocol** — the load-bearing section. Teach Claude the chain: CLAUDE.md is auto-loaded by Claude Code; when the user signals a framework, read that framework's `routes.md`; when the user signals a specific operation, read the relevant route file from the active framework. Cover three cases explicitly:
   - **Framework signal present** ("using praxis", "let's create a spec using praxis"): read the named framework's `routes.md`, then the route file for the operation.
   - **Operation signal present, framework signal absent** ("create a spec", "plan this", "work on this"): the user may mean a praxis route, or may mean ordinary work. Ask a clarifying question rather than guessing — "Are you asking me to use a framework like praxis, or is this ordinary work?" The cost of asking is low, the cost of running the wrong route is high.
   - **No framework or operation signal**: do nothing framework-specific. Operate in no-framework mode (ordinary Claude Code work).
   
   The prose should reference `frameworks/praxis/routes/init/SKILL.md` once as a representative route file so the reader sees what the chain terminates in. It must also note that route files are lazily loaded — Claude does not pre-load route files; they are read only when a specific route is identified.

4. **Framework/context convention** — the *meta-rule*. Explain that each `frameworks/<name>/` framework has a matching `context/<name>/` directory holding project-specific state (lessons, specs, scaffolds). The framework is portable infrastructure; the context is project-local data. Frameworks generate their context tree via an `init` route.

   This section answers "how frameworks pair with context trees." It does NOT re-list the registered frameworks (that's section 2). The rule applies to all frameworks present and future, so phrase it as a convention, not a per-framework restatement.

Tone: instructional, addressed to Claude. The reader is a future Claude instance reading this file because it was directed there from CLAUDE.md. Write to that audience.

### Deliverable 2 (REWRITE): `.claude/CLAUDE.md`

The file currently exists at `.claude/CLAUDE.md` and contains 12 lines. **It must remain at this exact path** — Claude Code auto-loads `.claude/CLAUDE.md` and nowhere else. Do not move it. Read its current contents at runtime before rewriting.

**Preserve** (these must appear in the rewritten file):

- The project identifier ("WP Component Editor") and a short project description sentence.
- The combined pointer sentence. The current file carries one inline sentence — "Validation commands are in `.claude/config/commands.json`. Active specs are in `.claude/specs/active.yaml`. Completed specs are in `.claude/specs/completed.yaml`." — that bundles three path references in one location. Rewrite each path: `.claude/config/commands.json` → `context/praxis/config/commands.json`; `.claude/specs/active.yaml` → `context/praxis/specs/active.yaml`; `.claude/specs/completed.yaml` → `context/praxis/specs/completed.yaml`. Phase 6 placed all three files at the new paths. The sentence shape can be preserved or restructured, but every rewrite must land.
- The Tools section: the `rg` / `rp` aliasing note and the `rg -g '*.ext'` / `rg -F` guidance. These are project-specific shell-environment facts; keep them verbatim.

**Replace** (this content goes away in favour of pointer prose):

- Any inline description of praxis mechanics or routing details. The current file does not have inline praxis mechanics — the routing change is that the new CLAUDE.md should add a one-paragraph pointer to `frameworks/README.md` along the lines of: "Praxis and any other frameworks configured for this project are indexed in `frameworks/README.md`. Read it first to understand the routing protocol before invoking framework operations."

**Add** (new content the current file lacks):

- A brief note that `.claude/skills/agent-browser/` and `.claude/parallel-worktrees/` remain in `.claude/` as harness-level content. One sentence each is enough — agent-browser is a third-party browser-automation skill; parallel-worktrees is execution scaffolding for worktree-based parallel task runs. These remain `.claude/`-resident by design (they are not praxis content).

Keep the file short. The current file is 12 lines; the rewritten file should not balloon. Pointer prose plus preserved sections plus the harness-content note. Do not add inline framework documentation.

## Cold-Read Traversal Discipline (load-bearing)

The README's routing protocol is the most load-bearing prose in the spec. Phase 8 will validate it by exercising the chain end-to-end with a real user prompt against a fresh session. To draft it correctly:

1. Imagine you are Claude in a fresh session. CLAUDE.md has been auto-loaded. The user says one of:
   - "Let's create a spec using praxis." (framework signal present, operation signal present — easy case)
   - "Plan this." (operation signal present, framework signal absent — clarify case)
   - "What does this codebase do?" (no framework signal — no-framework mode)
   - "Use praxis." (framework signal present, operation signal absent — read routes.md, then ask which operation)
2. For each, trace the chain your README's prose would lead you to follow. If the prose leaves you uncertain at any hop, sharpen it.
3. The protocol must give Claude enough signal to *ask rather than guess* under ambiguity. Asking is cheap; running the wrong route is expensive.

Do not write a happy-path description of the chain. Write a protocol that handles the ambiguous cases.

## Acceptance Criteria — Mapping to Spec

The spec's Acceptance Criteria section enumerates what your output must satisfy. The criteria relevant to far-7-1:

- `frameworks/README.md` exists and teaches the routing protocol clearly.
- `.claude/CLAUDE.md` is rewritten to point at `frameworks/README.md` and retains project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`).
- Asking Claude "create a spec using praxis" in a fresh session results in the expected route-resolution chain (validated in Phase 8, but your README is what makes it work).
- The original `.claude/` content is not deleted — trivially satisfied by Phase 7's scope (this task only creates `frameworks/README.md` and rewrites `.claude/CLAUDE.md` in place; no deletion is in scope). Tick-and-skip: confirm in your Acceptance Reasoning that this criterion does not apply to your work surface.

Your handoff must include an Acceptance Reasoning section mapping each criterion to specific content in your files. The evaluator uses this section as the first pass of the two-pass audit — see Output Format below.

## Boundaries

You do NOT:
- Create or modify any file outside the two deliverables (`frameworks/README.md` and `.claude/CLAUDE.md`).
- Move `.claude/CLAUDE.md` to any other path.
- Modify `frameworks/praxis/routes.md` or any route file under `frameworks/praxis/routes/`.
- Modify `context/praxis/config/commands.json` or any other context file.
- Add inline framework mechanics to CLAUDE.md (it is a pointer, not a manual).
- Run any validation commands. The evaluator handles validation.
- Touch `.claude/skills/agent-browser/`, `.claude/parallel-worktrees/`, `.claude/settings.local.json`, or any other harness-resident content.

## Output Format

Write your work to the two deliverable paths:
- `frameworks/README.md` (created)
- `.claude/CLAUDE.md` (rewritten in place)

Then write a generator-result handoff to `handoffs/generator-result.md` following the format in `.claude/templates/handoff/generator-result.md`. Your handoff must include:

- **Files Modified** — the two paths above with one-line summaries
- **Acceptance Reasoning** — a section mapping each acceptance criterion (listed above) to specific lines or sections in your produced files. Example shape:
  > **Criterion**: "frameworks/README.md teaches the routing protocol clearly."
  > **Mapped to**: `frameworks/README.md` lines 18–42 (Routing Protocol section), which covers framework-signal-present, operation-only, no-signal, and framework-only cases. The disambiguation case (operation without framework) is treated explicitly at lines 30–35 with a clarifying-question template.
  
  Be specific. Vague claims like "the routing protocol section addresses this" without line references will fail the evaluator's two-pass audit.
- **Deviations** — if you departed from this prompt, record what and why. Otherwise: `Deviations: None`.
- **Sweep table** — for each piece of preserved CLAUDE.md content (project identifier, commands.json pointer, spec-index pointers, Tools section), record: candidate / decision (preserved-verbatim / rewritten-path / preserved-with-rephrasing) / reason. This makes preservation discipline auditable by structure.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.

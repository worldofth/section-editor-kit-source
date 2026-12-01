## Session 001 - 2026-05-20T16:30:00Z

### Task: scd-1-1 - Author .claude/skills/praxis.md
**Status**: passed
**Complexity**: 30min

### What was done
- Generator authored `.claude/skills/praxis.md` as a thin dispatch skill for the praxis framework
- The new file implements the dispatch contract with three behavioural branches:
  - **Dispatch branch**: reads the first positional argument as a route name, constructs the path `.frameworks/praxis/routes/<arg1>/SKILL.md`, reads that file, relays remaining arguments verbatim, and executes the route's instructions in full
  - **Empty Arg branch**: reads `.frameworks/praxis/routes.md` and asks the user which route to invoke
  - **Unknown Route branch**: reads `.frameworks/praxis/routes.md`, reports that the named route does not exist, and stops without autocomplete or silent fallback
- The skill contains three anti-inference directives embedded as a contiguous bold block at the end of the Dispatch branch:
  - "Do not preload additional context"
  - "Do not summarise the route file"
  - "Do not insert clarifying questions between dispatch and route execution"
- File `.claude/skills/praxis.md` is now untracked and ready for commit; task-folder artefacts (handoff files and modified index.yaml) are also ready

### Decisions Made
- Chose conversational-in-shape (direct prompt instructions in the skill body) over subagent-spawning approach because the dispatch skill is pure name-resolution and arg-relay. The route file owns all conversational-or-autonomous decisions for its own execution context. This operationalises the `conversational-vs-autonomous` lesson: dispatch embeds instructions directly and the route decides its own execution model.
- Embedded the three anti-inference directives verbatim as a bold block rather than distributing them throughout the prose. This makes them salient as a contiguous constraint on the dispatch layer's harness-interaction surface.
- Used British spelling "summarise" throughout to match the project's established style convention (seen in existing prose).

### Validations
- Type-check: not-applicable (markdown skill, not code)
- Lint: not-applicable (markdown skill)
- Tests: not-applicable (markdown skill)
- Build: not-applicable (markdown skill)

### Structural Verification (from evaluator)
- **S1**: File exists at `.claude/skills/praxis.md` — confirmed
- **S2**: Git status shows untracked new file and expected task-folder artefacts — confirmed
- **S3**: Frontmatter present with `name: praxis` and non-empty description — confirmed
- **P (Pattern-Parity)**: Shape matches canonical `.claude/skills/agent-browser/SKILL.md` — confirmed
- **Q (Qualitative Review)**: All six quality gates passed — confirmed
  - Q1: Three behavioural branches present and clearly headed
  - Q2: All three anti-inference directives present verbatim and contiguous
  - Q3: Arg-relay-verbatim discipline enforced (no parsing or validation in dispatch layer)
  - Q4: Empty-arg branch asks without inference fallback
  - Q5: Unknown-route branch fails fast without autocompletion
  - Q6: Path references are correct (both `.frameworks/praxis/routes/<arg1>/SKILL.md` and `.frameworks/praxis/routes.md`)
  - Q7: Internal coherence confirmed; no dangling references or TODO markers

### Issues encountered and fixed
None. The generator authored the skill correctly on the first iteration; the evaluator found no defects.

### Learnings
- The dispatch skill's thinness is operationalised: the skill reads the route file and executes its instructions without any intermediate inference, context loading, or summarisation. The harness's skill-invocation layer is where path resolution happens; the skill's prompt is pure instruction.
- The three-branch structure (Dispatch / Empty Arg / Unknown Route) cleanly separates the three invocation patterns: normal dispatch, usage help, and error fallback.
- Relaying args verbatim at the dispatch layer keeps the skill argument-shape-agnostic. Each route owns its own argument parsing and semantics.

### Lessons Applied
`conversational-vs-autonomous` — The dispatch skill is conversational in shape (direct prompt content executed in the main thread) rather than autonomous (subagent-spawning). The skill embeds the dispatch instructions directly and lets the route file own the conversational-vs-autonomous decision for its own execution. This operationalises the lesson's core distinction: the dispatch layer is a pure name-resolver and arg-relay conduit, with no orchestration logic or inference steps between dispatch and route execution. No `Task` tool call appears anywhere in the skill body.

### Next action
- Task scd-1-2 (Author .claude/skills/discovery.md) depends on this passing and is now eligible to run
- Phase 1 review (scd-1-review) depends on both scd-1-1 and scd-1-2 passing

---

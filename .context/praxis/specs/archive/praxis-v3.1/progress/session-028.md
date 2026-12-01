## Session 28 - 2026-04-07T19:30:00Z

### Task: pv31-8-3 - Update troubleshooting.md and create-spec context loading
**Status**: passed
**Complexity**: 1hr

### What was done

Two infrastructure documentation changes were completed for the v3.1 documentation restoration phase.

The troubleshooting.md file was rewritten to reflect the current v3.1 pipeline architecture. The old document contained deprecation notices, references to outdated named agents (coding-agent, validation-agent, etc.) that no longer exist in the v3.1 model, and guidance specific to earlier pipeline versions. The new content comprehensively covers the retry cycle mechanics (how failures accumulate across generator and evaluator iterations), the three-failures guardrail and its resolution paths, phase boundary behaviour (clarifying that review tasks are part of the phase, not a stop signal before implementation continues), deviation management with expected rates and recovery strategies, and a utility skills reference section that maps each skill to its troubleshooting context. All references to v1 agents were removed.

The create-spec/SKILL.md file was enhanced with improved context loading for the specification creation process. Two startup steps were prepended to the existing sequence: step 1 reads the repo-root README.md to provide domain context before the dialogue begins, and step 2 globs and reads architecture and preview diagrams from `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` directories to load existing architectural and UI flow information into context. The implementation explicitly excludes `.claude/diagrams/praxis/` since those diagrams describe the pipeline itself rather than the project. The existing context loading steps were renumbered accordingly.

Files modified:
- `.claude/docs/troubleshooting.md` — Comprehensive rewrite removing all v1 references and restructuring for v3.1 guidance
- `.claude/skills/create-spec/SKILL.md` — Added repository README and diagram context loading at process start

### Decisions Made

The troubleshooting rewrite was approached as a full replacement rather than a patch because mixing v1 concepts with v3.1 guidance in a single document would create ambiguity. A complete rewrite ensured clarity and prevented readers from accidentally following outdated patterns. The new structure prioritizes the most common troubleshooting scenarios (retry loop mechanics and three-failures guardrail) in leading sections before moving to specialized recovery strategies.

For create-spec, the context loading additions were placed at the start of the process because initial domain understanding shapes the entire specification dialogue. Loading the README first establishes project scope and purpose, then loading diagrams establishes existing architectural constraints and design patterns already in place. The explicit exclusion of praxis diagrams prevents mixing project diagrams with meta-pipeline documentation.

### Validations

- Type-check: PASS
- Lint: PASS (2 pre-existing warnings in src/hooks/usePreview.ts, unrelated to changes)
- Tests: PASS (89 files, 1473 tests all passing)
- Build: PASS

### Issues encountered and fixed

No blockers during documentation work. The generator created the handoffs directory before writing the generator result, and all evaluations confirmed the implementation matched task requirements exactly.

### Learnings

Pattern observed: Documentation changes affecting only `.claude/` files produce clean mechanical validation passes because the source code tests and build system operate on `src/` and are unaffected. This allowed evaluation to focus entirely on requirement match rather than breaking any functional code.

The distinction between praxis diagrams (which describe the task pipeline and skill infrastructure) and project diagrams (architecture, preview, etc.) is an important mental model boundary when loading context. Accidentally including praxis diagrams in create-spec context would create circular reasoning about how to design features based on how tasks are managed.

### Lessons Applied

No specific lessons were prescribed for this task. The general practice of reading files before modifying them and keeping changes minimal and scoped was applied throughout. The `refactors-replace` pattern informed the troubleshooting rewrite, where complete replacement proved clearer than incremental patching.

### Next action

Task is complete. Phase 8 continues with pv31-8-2 (Update skills-reference.md) as the next pending task.

---

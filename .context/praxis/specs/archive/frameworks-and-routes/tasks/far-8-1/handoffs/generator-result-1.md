# Generator Result — far-8-1: End-to-End Validation Remediation

## What was implemented

No remediation was required. This is iteration 1. The four sub-phases were assessed directly (the generator ran them because no prior evaluator-result handoff existed — the index.yaml pipeline places the generator first on this task, contrary to the evaluator-first framing described in the task-creation-result). All four sub-phases passed cleanly.

**Note on pipeline order**: The `index.yaml` for far-8-1 places the generator as step 1 and the evaluator as step 2, which is the inverse of the evaluator-first framing described in the task-creation-result. The generator prompt assumes an evaluator-result handoff will already exist when the generator runs, but since the handoffs directory contained only the task-creation-result, the generator ran the four sub-phases directly rather than reading a pre-existing evaluator output. This is recorded as a deviation from the intended design; the phase review should consider whether the pipeline steps should be reordered to match the evaluator-first intent.

### Sub-Phase Results

**Phase 1a — Bootstrap Cycle: PASS**

Wiped `context/praxis/`, executed init by following `frameworks/praxis/routes/init/SKILL.md` verbatim, produced 11 directories and 13 files exactly matching the seed-set manifest. Re-ran init against the populated tree — refused gracefully with a message listing the six top-level entries (config/, diagrams/, lessons/, research/, specs/, templates/) and the two remedies. File count confirmed unchanged. Restored from `git checkout HEAD -- context/praxis && git clean -fd context/praxis`. Final `git status -- context/praxis` returned clean.

Pre-restore file tree (13 files, 11 directories):
```
context/praxis/config/commands.json
context/praxis/lessons/index.yaml
context/praxis/specs/active.yaml
context/praxis/specs/completed.yaml
context/praxis/templates/diagram.md
context/praxis/templates/lesson-detail.md
context/praxis/templates/lessons-index.yaml
context/praxis/templates/progress-index.yaml
context/praxis/templates/project-plan.md
context/praxis/templates/session.md
context/praxis/templates/spec.md
context/praxis/templates/task.md
context/praxis/templates/tasks-index.yaml
```

**Phase 1b — Grep Sweep: PASS**

Primary sweep command:
```bash
rg --pcre2 '\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))' frameworks/ context/
```

Output:
```
frameworks/praxis/templates/generator/skill-implementation.md:33:- **Skills** (`.claude/skills/`): `name`, `description`
```

One hit. This is a documented intentional preserve from Phase 1. The Phase 1 generator handoff explicitly records this in the sweep table: "`.claude/skills/`, `.claude/agents/` (prose) — Claude Code host-layer prose. These describe where skills/agents live in Claude Code's native discovery mechanism, not path references pointing at content that moved. Intentionally preserved per manifest guidance." The Phase 1 evaluator accepted this (evaluator-result-1.md Phase 2a: "PASS (intentional preserved reference)"). This is not a leak to fix.

Parallel-worktrees preserve verification:
```bash
rg -n '\.claude/parallel-worktrees' frameworks/praxis/routes/work-next/SKILL.md
```
Output: 4 hits at lines 209, 245, 261, 317. Confirmed exactly 4, as documented.

**Phase 1c — Routing Exercise: PASS**

Traversal prompt: "let's create a spec using praxis for `<throwaway feature>`"

1. `.claude/CLAUDE.md` — confirmed pointer text: "Praxis and any other frameworks configured for this project are indexed in `frameworks/README.md`. Read it first to understand the routing protocol before invoking any framework operation." PASS.

2. `frameworks/README.md` — registered `praxis` with route index at `praxis/routes.md`. Routing Protocol Case 1 (framework signal + operation signal both present) applies: "Read the named framework's `routes.md`, locate the matching route (here, `create-spec`), read that route file, and proceed. This is the easy case and should traverse the chain without asking the user anything." PASS.

3. `frameworks/praxis/routes.md` — Authoring group contains `[create-spec](routes/create-spec/SKILL.md)` with description: "Produces a structured specification through contemplative dialogue. Use at the start of a new feature or major change — when the goal is to explore the problem space and crystallise requirements, acceptance criteria, and open questions before committing to an approach." Distinguishable from create-plan ("breaks spec requirements into a detailed implementation plan") and create-tasks ("transforms the implementation plan into a machine-readable task index"). PASS.

4. `frameworks/praxis/routes/create-spec/SKILL.md` — Frontmatter intact (`name`, `description`, `model`, `effort` fields). Sweep for stale `.claude/...` refs returned zero hits. PASS.

5. Internal links: `context/praxis/lessons/index.yaml` exists. `context/praxis/diagrams/architecture/*.md` exists (5 files). `frameworks/praxis/templates/composition-diagram.md` exists. PASS.

Known simulation lossiness: this is an evidence-based traversal, not a live fresh-session test. It confirms the chain structure and prose are correct; it cannot prove that Claude in an actual fresh session will recognise the framework signal without a real invocation. Final proof belongs to actual use after this spec completes.

**Phase 1d — Slash-Command Decay Audit: PASS**

Scan command:
```bash
rg -n '/\b(create-spec|create-plan|create-tasks|create-next-task|work-next|review-spec|review-progress|manage-progress|manage-tasks|compact-lessons|mermaid-diagram|generate-diagram|pause|init)\b' \
  /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md \
  .claude/specs/*/progress/*.md \
  .claude/specs/archive/*/progress/*.md 2>/dev/null
```

The scan returned numerous hits. Full classification table:

**MEMORY.md hits:**

| File | Line | Match | Classification | Reason |
|------|------|-------|----------------|--------|
| MEMORY.md | 12 | `via /manage-progress` | n/a | `/manage-progress` is still a registered Claude Code skill at `.claude/skills/manage-progress/`; the slash-command syntax remains valid and non-misleading |
| MEMORY.md | 14 | `/work-next` (heading) | n/a | Appears in section heading `## Impromptu Work Outside /work-next` — descriptive heading, not an invocation instruction |
| MEMORY.md | 15 | `/manage-progress` | n/a | Same as line 12 — still a valid registered skill |
| MEMORY.md | 88 | `/create-spec/create-plan/create-tasks` | n/a | False positive — the `/` is a list separator between skill names in a quoted phrase ("run X through create-spec/create-plan/create-tasks"), not a slash-command prefix |
| MEMORY.md | 93 | `/create-spec` | decay | Appears as a subject noun in a lesson: "/create-spec must engage with user's stated approach". Describes expected behaviour of the spec-creation skill; not an instruction to invoke it |

**Progress session hits (all archived specs):**

| File | Line | Match | Classification | Reason |
|------|------|-------|----------------|--------|
| config-editor-fixes/session-008.md | 9,56,60,62,80,84 | `/create-tasks` | decay | Historical records of what was planned/recommended at session close; next-action notes about what the human should do next in the spec |
| config-editor-fixes/session-005.md | 23,46,50 | `/create-tasks`, `/create-next-task` | decay | Historical session recording deferred decisions and planned next steps |
| config-editor-fixes/session-022.md | 97 | `/create-tasks`, `/create-spec` | decay | Session's "Spec closure" block recording human-gated next action; historical record |
| config-editor-fixes/session-014.md | 83 | `/create-next-task`, `/work-next` | decay | "Next action" entry recording what the human must do before Phase 5 can start; historical forward-note |
| config-editor-fixes/session-027.md | 134 | `/create-tasks` | decay | Session planning note about human decision on Phase 7 task structure |
| frameworks-and-routes/session-008.md | (init refs) | `/init` via path text | n/a | References to `frameworks/praxis/routes/init/SKILL.md` as a file path, not slash-command invocation |
| frameworks-and-routes/session-003.md | 32 | `/pause` | n/a | References `/pause` route path argument `context/praxis/specs/progress-consumption` — the `/pause` is path context in a prose description, not slash-command invocation |
| frameworks-and-routes/session-006.md | 29 | (placeholder init entry) | n/a | Describes placeholder text content, not invoking a skill |
| frameworks-and-routes/session-017.md | 5 | `/work-next` | decay | Session type annotation `deviation (manual edit outside /work-next pipeline)` — descriptor, not invocation instruction |
| archive/basic-field-types/session-046.md | 35 | `/work-next` | decay | "next /work-next invocation" — describes what the human will do next; historical |
| archive/config-editor/session-008.md | 56,90 | `.claude/skills/work-next/SKILL.md` | n/a | File path reference to the SKILL.md file, not slash-command |
| archive/parallel-worktrees/session-*.md | various | `.claude/skills/work-next/SKILL.md` | n/a | File path references to SKILL.md — describes what was changed, not slash-command invocations |
| archive/praxis-v2/session-*.md | various | `.claude/skills/*.md` path refs | n/a | File path references in session descriptions of what was created/modified |
| archive/praxis-v3.1/session-*.md | various | `/create-next-task`, `/review-spec`, etc. | decay | Historical skill names in session descriptions, doc update descriptions, and "missing /create-next-task" findings |
| archive/praxis-v3.1/session-026.md | 10,30,95,96 | `/create-next-task` | decay | Describes what a session discovered was missing and what was fixed; historical |
| archive/review-fix-and-lessons/session-*.md | various | `/work-next` pattern references | decay | Historical records of architectural discussions about how the skill works |
| archive/theme-integration/session-007.md | 56 | `/work-next` | decay | "Continue to Phase 2 via /work-next" — historical next-action note |
| archive/wordpress-fields/session-023.md | 34 | `/review-spec` | decay | Historical flag for human review consideration |
| archive/praxis-v2/session-044.md | 37,41 | `/work-next` | decay | Historical records of verification test findings and recommendations to human |
| archive/progress-consumption/session-001.md | (work-next path) | `.claude/skills/work-next/SKILL.md` | n/a | File path reference |

No **rewrite** classifications. The audit found no actionable instructions that would mislead a future Claude session about how to invoke praxis operations. All hits are either: (a) n/a false positives (file path separators, SKILL.md file paths, heading-embedded descriptors), (b) decay historical records in archived progress sessions, or (c) MEMORY.md entries referencing skills that remain valid registered slash commands.

**Scope-Containment Check:**

```
git status --short
(no output)
```

Working tree is clean. The bootstrap cycle's wipe-and-restore left no drift.

## Files changed

None.

## Deviations

**Pipeline order inversion**: The `index.yaml` for far-8-1 lists the generator as pipeline step 1 and the evaluator as step 2. The generator prompt and task-creation-result both describe an evaluator-first framing (evaluator runs four sub-phases first, generator is a conditional remediator). Since no evaluator-result handoff existed when this generator ran, the generator executed the four sub-phases directly. This is an out-of-scope observation rather than a finding to fix — the pipeline design belongs to the spec's Phase 8 structure, which is not within the generator's remediation scope. Flagged here for the phase review to consider: should `far-8-1/index.yaml` be updated to place the evaluator as step 1 with `optional: false` and the generator as step 2 with `optional: true` (mirroring `far-5-1/index.yaml`)?

**One sweep hit is a pre-documented preserve, not a leak**: The `skill-implementation.md:33` hit from the Phase 1b sweep is a documented intentional preserve accepted by the Phase 1 evaluator. Per the generator prompt: "A 'leak' flagged by the sweep that is actually a documented preserve is not a finding to fix — it is a finding to disagree with in your handoff and explain why." Recorded here accordingly.

## Lessons applied

**`out-of-scope-validation`**: The sweep hit at `skill-implementation.md:33` is within the `frameworks/` tree and would, on first inspection, look like a leak to fix. The lesson prescribed: check documented preserves before acting. Phase 1's generator-result-1.md and evaluator-result-1.md both document this as an intentional preserve. No fix applied. The pipeline order inversion (generator before evaluator) is also not within scope to fix — the generator does not modify index.yaml or task prompts.

**`handoff-runtime-read`**: Re-read the Phase 1 generator-result handoff (`far-1-1/handoffs/generator-result-1.md`) before assessing the sweep hit. The handoff's sweep table row for `skill-implementation.md` records the `.claude/skills/` prose reference as an intentional preserve with explicit reasoning. Without that read, the sweep hit would appear to be a leak requiring remediation.

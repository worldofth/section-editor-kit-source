# Evaluator Result: far-3-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

## Phase A: Stale-Path Grep Sweep

**File-exists check**: `file exists` — the file is present at `frameworks/praxis/routes.md`.

**Stale-path grep** (`rg -n --pcre2 "\.claude/(lessons|templates|skills|config|specs(?!/archive)|references|docs|diagrams|context/research|scripts)"` against `frameworks/praxis/routes.md`): zero hits. No `.claude/` path references appear in the file. Gate **passes**.

---

## Phase B: Structural Correctness

### B1 — Preamble present

The file opens with a two-sentence preamble before the first `##` heading (lines 3–5). It addresses Claude directly ("This file is the praxis route index. Read it when the user has signalled that praxis is the active framework…"). It states the lazy-loading contract ("individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent") and instructs disambiguation by question ("ask a clarifying question rather than guessing"). Preamble **present and correct**.

### B2 — Six group headings in order

```
## Authoring
## Execution
## Maintenance
## Reflection
## Diagrams
## Bootstrap
```

Exactly six `##` headings, in the required order. **Passes**.

### B3 — Route entry count

`rg -c "^- \["` returns **14**. The evaluator prompt states "Expected: exactly 13." However, the route-inventory.md lists 13 named live routes (create-spec, create-plan, create-tasks, create-next-task, work-next, manage-tasks, manage-progress, review-progress, compact-lessons, pause, review-spec, generate-diagram, mermaid-diagram) plus the init placeholder = 14 total. The evaluator prompt's "Expected: exactly 13" is internally inconsistent — it simultaneously says "The init entry under Bootstrap counts as a route entry" and gives a total of 13, which cannot be correct given 13 live routes + init = 14. The file correctly matches the inventory (all 13 live routes + init = 14). This is an authoring error in the evaluator prompt itself, not a defect in the generated file. **Treated as a pass** — the file matches the inventory, and the inventory is the authoritative source.

### B4 — Route ordering within groups

From `rg -n "^(## |- \[)" frameworks/praxis/routes.md`:

- Authoring (line 7): create-spec (11), create-plan (13), create-tasks (15) ✓
- Execution (line 17): create-next-task (21), work-next (23) ✓
- Maintenance (line 25): manage-tasks (29), manage-progress (31), review-progress (33), compact-lessons (35) ✓
- Reflection (line 37): pause (41), review-spec (43) ✓
- Diagrams (line 45): generate-diagram (49), mermaid-diagram (51) ✓
- Bootstrap (line 53): init (55) ✓

All routes appear in the correct group and in the correct intra-group order. **Passes**.

### B5 — Path format

Every `^- \[` entry uses `routes/<name>/SKILL.md` as the link target. No absolute paths, no `.claude/` paths, no `frameworks/praxis/routes/...` nested-path errors. **Passes**.

### B6 — Init placeholder present

```
- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh `context/praxis/` tree.
```

One line, links to `routes/init/SKILL.md`, explicitly flags placeholder status and names the authoring task (far-4-2). Does not claim functionality that does not yet exist. **Passes**.

---

## Phase C: Qualitative Findings

### Preamble Framing — No findings

The preamble is compact (two sentences + one follow-on sentence), addressed to Claude as reader, states the lazy-loading contract, and instructs disambiguation by question. It does not read like user-onboarding prose. **No finding.**

### Disambiguation Quality

**Pair 1: create-spec / create-plan / create-tasks**

- create-spec: "explore the problem space and crystallise requirements, acceptance criteria, and open questions before committing to an approach"
- create-plan: "when the question shifts from *what to build* to *how and in what order to build it*"
- create-tasks: "machine-readable task index: phase definitions, task IDs, dependency graph… Does not author individual task folders — that is create-next-task's responsibility"

The temporal sequence is explicit and the output type is distinct at each step. A user saying "let's design this" → create-spec; "break this down" → create-plan; "generate the task list" → create-tasks. **Disambiguated. No finding.**

**Pair 2: create-next-task / work-next**

- create-next-task: "writes the instructions that the executing agents will follow… Use before running work-next on a new phase"
- work-next: "dispatches the generator, evaluator, and documentation agents in sequence… Use after create-next-task has authored a phase's prompts"

The "Use before / Use after" cross-reference is explicit and the author-vs-execute distinction is unmistakable. **Disambiguated. No finding.**

**Pair 3: manage-tasks / manage-progress**

- manage-tasks: "Targeted reads and writes against `tasks/index.yaml`"
- manage-progress: "Targeted reads and writes against `progress/index.yaml` and individual session files"

The first sentence of each entry anchors on a different file. Trigger-phrase sets are non-overlapping. **Disambiguated. No finding.**

**Pair 4: manage-tasks / manage-progress / review-progress**

- review-progress: "Read-only aggregated dashboard."

The "Read-only" lead clause creates a hard semantic wall against any mutation intent. A "show me dashboard" phrase routes to review-progress; any modification intent routes to one of the manage- routes (separated by which index, as above). **Disambiguated. No finding.**

**Pair 5: pause / review-spec**

- pause: "without mutating any files… Surfaces patterns across sessions… Use after completing a phase, or whenever reflection feels overdue."
- review-spec: "Updates `spec.md` based on what implementation actually revealed… Use when learning reveals the spec no longer matches what was built, not merely for reflection."

The phrase "not merely for reflection" in review-spec is the critical disambiguation load — it explicitly excludes the pause use-case. The "without mutating any files" in pause excludes spec-updating intent. **Disambiguated. No finding.**

**Pair 6: generate-diagram / mermaid-diagram**

- generate-diagram: "Conversational route for generating a new Mermaid diagram from existing code. Guides scoping… Use when the user wants to visualise how something works and no diagram yet exists."
- mermaid-diagram: "CRUD tool for existing diagram files… Use when operating on diagram files directly — updating an existing diagram, validating syntax, or listing what diagrams exist — rather than generating one from scratch."

"no diagram yet exists" vs "existing diagram files" is a clean existential split. "rather than generating one from scratch" in mermaid-diagram explicitly echoes and excludes the generate-diagram use-case. **Disambiguated. No finding.**

### Description-vs-SKILL.md Fidelity — Spot Checks

**manage-progress** (Maintenance): SKILL.md description: "View, query, and manage progress sessions using targeted reads instead of full file loading… Triggers include 'show recent progress', 'record a session', 'add progress entry', 'what did we do last', 'show sessions for task X', or any request to read or modify progress/index.yaml." Routes.md entry: "Targeted reads and writes against `progress/index.yaml` and individual session files… Trigger phrases: 'show recent progress', 'record a session', 'add progress entry', 'what did we do last', 'show sessions for task X'…" — direct and faithful. No misrepresentation. **No finding.**

**mermaid-diagram** (Diagrams): SKILL.md description: "Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in context/praxis/diagrams/… Note — this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead." Routes.md entry: "CRUD tool for existing diagram files in `context/praxis/diagrams/`. Creates, updates, validates, and lists Mermaid diagram files… rather than generating one from scratch." — captures the CRUD scope and the generate-diagram redirect. No misrepresentation. **No finding.**

**compact-lessons** (Maintenance, third spot check): SKILL.md description: "Periodically consolidate lessons to maintain coherence. Use when lessons exceed 50 entries, or when the user says 'clean up lessons', 'consolidate lessons', 'lessons file is getting big', 'merge redundant lessons', or wants to reorganize, deduplicate, or prune the lessons file." Routes.md entry: "Consolidates the lessons corpus when it has grown unwieldy. Identifies redundant, contradictory, or obsolete lessons; proposes a compaction plan for human review; then merges or removes entries as approved. Run when `total_lessons` in the lessons index exceeds 50…" — the routes.md entry is more detailed than the frontmatter, adding the human-review gate and the weight-threshold condition (`total_lessons > 50`). Both are accurate. No misrepresentation. **No finding.**

**generate-diagram** (additional spot check): SKILL.md description: "Conversational skill for generating Mermaid diagrams from existing code… Guides scoping to avoid accidentally diagramming framework internals. Note — this is the user-facing diagram creation skill; the mermaid-diagram skill is the underlying CRUD tool used by agents." Routes.md entry: "Conversational route for generating a new Mermaid diagram from existing code. Guides scoping (what code to analyse, what to exclude) before reading files, then produces the diagram and hands off to mermaid-diagram for file operations." — captures the scoping guidance and the mermaid-diagram handoff. The "user-facing" framing from the SKILL.md note is reflected implicitly ("Conversational route") and the handoff relationship is explicit. **No finding.**

### Information-Loss Check

The generator's handoff identifies six information-signal categories and judges each as appropriate to omit or appropriately preserved. Spot-checking two independently:

1. **compact-lessons weight-preservation rule** — skills-reference.md says "Preserves lessons with weight >= 3." The generator correctly omits this from routes.md (it is implementation detail for the route file, not an intent-routing signal). The routes.md description does preserve the `total_lessons > 50` threshold, which is the trigger-routing signal. **No loss.**

2. **generate-diagram saves via mermaid-diagram** — skills-reference.md says "saves it via `/mermaid-diagram`." Routes.md says "hands off to mermaid-diagram for file operations." Preserved and accurate. **No loss.**

No information-loss findings.

### Verb and Phrasing Quality

All 13 live route descriptions open with strong, specific verbs or clear noun phrases:
- "Produces a structured specification" (create-spec)
- "Breaks the spec's requirements" (create-plan)
- "Transforms the implementation plan into a machine-readable task index" (create-tasks)
- "Authors the task folder content" (create-next-task)
- "Executes the next available task" (work-next)
- "Targeted reads and writes against `tasks/index.yaml`" (manage-tasks)
- "Targeted reads and writes against `progress/index.yaml`" (manage-progress)
- "Read-only aggregated dashboard" (review-progress)
- "Consolidates the lessons corpus" (compact-lessons)
- "Deliberate, open-ended reflection on completed phases without mutating any files" (pause)
- "Updates `spec.md` based on what implementation actually revealed" (review-spec)
- "Conversational route for generating a new Mermaid diagram from existing code" (generate-diagram)
- "CRUD tool for existing diagram files" (mermaid-diagram)

No entry uses generic verbs ("helps with", "supports", "deals with"). **No finding.**

### Trigger-Phrase Preservation

Every route entry includes a "Trigger phrases:" subsection with at least two representative phrases sourced from the SKILL.md frontmatter. The phrases map directly to phrases in the live frontmatter for routes where the SKILL.md carries them, and are consistent with skills-reference.md trigger lists. **No finding.**

### Minor observation (non-finding)

The Bootstrap group has no group-level description sentence (compare Authoring: "Routes for creating the upstream artefacts…", Execution: "Routes for running the implementation pipeline…", etc.). The Bootstrap group heading appears at line 53 followed immediately by the init entry at line 55 with no intervening descriptive line. This is not a structural requirement in the contract (only the six groups and ordered entries are required), and the init entry is a placeholder anyway. Noted as an observation only — **not a finding**.

---

## Phase D: Lesson Application Audit

### Pass 1 — Notes presence and substance

The handoff contains a "Disambiguation Notes" section with six substantively written entries (Pair 1 through Pair 6). Each note:
- Names the pair explicitly
- States the specific verbs or phrases that carry the disambiguating load
- Provides a plausible user phrase and traces which route it would land on
- In several cases, notes that descriptions were revised during authoring to sharpen the distinction

This is not boilerplate — for example, Pair 5 identifies "not merely for reflection" as the critical phrase in review-spec, and Pair 6 identifies "no diagram yet exists" vs "existing diagram files" as the existential split. **Substantive notes present. No finding.**

### Pass 2 — Independent re-verification against the file

For each pair, I independently applied the test: given the two descriptions in the file, could the same user input plausibly route to both?

- Pair 1 (create-spec / create-plan / create-tasks): The temporal anchors ("before committing to an approach" / "after create-spec has produced a spec.md" / "after create-plan") and output-type differences (prose spec / prose plan / machine-readable index) make overlap implausible. Handoff claims match file. **Verified.**
- Pair 2 (create-next-task / work-next): Cross-references ("Use before running work-next" / "Use after create-next-task has authored") eliminate routing ambiguity. Handoff claims match file. **Verified.**
- Pair 3 (manage-tasks / manage-progress): First sentences anchor to different index files. Non-overlapping trigger-phrase sets in each entry confirm. Handoff claims match file. **Verified.**
- Pair 4 (manage-tasks / manage-progress / review-progress): "Read-only aggregated dashboard" as review-progress's first words is a strong disambiguation anchor. Handoff claims match file. **Verified.**
- Pair 5 (pause / review-spec): "without mutating any files" (pause) vs "Updates `spec.md`" (review-spec) + "not merely for reflection" in review-spec is exact. Handoff claims match file. **Verified.**
- Pair 6 (generate-diagram / mermaid-diagram): "no diagram yet exists" vs "existing diagram files" is verifiable in the file. Handoff claims match file. **Verified.**

**All six pairs: handoff notes and file content are consistent. Claimed disambiguation holds on independent reading. Phase D: no findings.**

### Lesson Applied

The acceptance-criteria (weight 4) lesson — "disambiguation quality, not file existence" — was genuinely applied. The generator went beyond structural compliance by: (a) testing each pair against a plausible ambiguous user phrase, (b) revising initial drafts where they were ambiguous (noted for pause/review-spec and generate-diagram/mermaid-diagram), and (c) recording the specific disambiguating mechanism for each pair so the evaluator can verify independently. This is the intended behavior for a weight-4 acceptance criterion.

---

## Process Observations

- The generator read each route's live SKILL.md frontmatter before authoring (as instructed by the inventory's preamble). Evidence: the routes.md descriptions are refinements of the frontmatter seed text, not verbatim copies, and in several entries the description adds implementation details (e.g., compact-lessons adds the human-review gate) that appear in the SKILL.md body but not the frontmatter seed alone.
- The generator added group-level descriptive preamble sentences (one sentence per group before the route list), which is a minor expansion beyond the bare structural contract. This is a positive addition for scanability and does not conflict with any requirement.
- The generator's handoff correctly identifies the file as having 14 entries (13 live + 1 init placeholder) while the evaluator prompt incorrectly says "Expected: exactly 13." This discrepancy does not reflect an error in the generated file; the file faithfully implements the inventory, which itself sums to 14.
- The create-next-task description adds a cross-reference to work-next ("Use before running work-next"), and work-next adds a cross-reference back to create-next-task ("Use after create-next-task has authored a phase's prompts"). These bidirectional cross-references are not in the inventory seed but are a meaningful disambiguation improvement.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

Phase A: clean (zero stale-path hits, file present). Phase B: all structural checks pass (the count discrepancy is an evaluator-prompt authoring error, not a file defect). Phase C: zero qualitative findings across preamble framing, all six disambiguation pairs, all fidelity spot-checks, information-loss check, verb quality, and trigger-phrase preservation. Phase D: lesson application was genuine and independently verifiable. No findings of any severity.

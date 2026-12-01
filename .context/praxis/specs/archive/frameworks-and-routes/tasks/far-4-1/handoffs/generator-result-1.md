# Generator Result — far-4-1: Author the init route

## What was implemented

`frameworks/praxis/routes/init/SKILL.md` — a self-contained route prompt that scaffolds a fresh `context/praxis/` tree. The file follows the structural conventions of migrated routes (YAML frontmatter, role statement, numbered step sections, explicit boundaries) and is designed to be executed cold in any project, with no dependency on `.claude/templates/` or any other project-specific path.

**Design choices:**

- **Embed-inline approach**: All 13 scaffold file payloads are embedded verbatim as code blocks within SKILL.md, lifted from the seed-set manifest. This follows the plan's recommendation and keeps init self-contained — a Claude reading the file in a fresh project session needs no external scaffold seed files. No deviation from plan here.

- **Idempotence logic**: The pre-flight check distinguishes three states: (a) directory absent — proceed; (b) directory exists but empty — proceed (common after a bare `mkdir -p context/praxis`); (c) directory exists and non-empty — refuse with a listing of the actual entries found plus two actionable remedies. The refusal template shows `<entries>` as a slot Claude fills with the real listing, avoiding the "vague existence check" failure mode noted in the manifest's idempotence contract.

- **File count clarification**: The seed-set manifest heading says "Files to Write (12)" but its content lists 13 files (the 12 template/index files plus `config/commands.json`). SKILL.md uses 13 consistently throughout — heading, file numbering (1 of 13 … 13 of 13), verification table (13 rows), and success report. This is a manifest heading typo, not a SKILL.md deviation.

- **Directory count**: The manifest "Directories to Create (10)" does not count `context/praxis/` itself, but SKILL.md includes it as item 1 of the create list (11 total), because an absent root directory must be created before any subdirectory. The verification check lists all 11.

- **Polish discipline**: Each scaffold file has a brief description line above its code block orienting Claude to purpose (e.g. "Canonical task-index schema with example task entry as documentation"). The refusal message is templated with a real-listing slot and two concrete remedies. The verification step is enumerated as a table (file-by-file) rather than prose, distinguishing non-empty content files from empty-by-design directories. The success report names the exact paths scaffolded and gives the user an immediate next action.

- **Project-agnostic**: No WordPress URLs, no `wce-config`, no domain names, no concrete npm scripts or Docker commands appear in any scaffolded content. The `commands.json` stub uses `e.g.` placeholder strings matching the manifest verbatim.

## Files changed

- `/data/projects/wp-component-editor/frameworks/praxis/routes/init/SKILL.md` — new file, 433 lines. The complete init route prompt with frontmatter, lifecycle preamble, idempotence check, directory creation step, 13 inline file-write instructions, verification step (directory check, file table, YAML/JSON parse check, failure-halt logic), success report, and route boundaries.

## Deviations

**Manifest file-count discrepancy**: The manifest heading says "(12)" but lists 13 files. SKILL.md uses 13 throughout for internal consistency. This is a discrepancy in the manifest, not a deviation from the spec or plan — both spec and plan describe the same 13 files without giving a count, and the manifest's own content agrees with 13.

No other deviations. The embed-inline approach was followed as recommended. No scaffold content was sourced from `frameworks/praxis/templates/` or `.claude/templates/`. No project-specific values appear.

## Acceptance Reasoning

This section maps every seed-set item to the specific verification check in SKILL.md that confirms it. The evaluator can re-read SKILL.md to verify these assertions.

### Directories (11 total, matching the manifest's 10 subdirectories + root)

| Seed-set directory | Verification check in SKILL.md |
|---|---|
| `context/praxis/` | Step 4a item 1 |
| `context/praxis/config/` | Step 4a item 2 |
| `context/praxis/diagrams/` | Step 4a item 3 |
| `context/praxis/diagrams/architecture/` | Step 4a item 4 |
| `context/praxis/diagrams/preview/` | Step 4a item 5 |
| `context/praxis/lessons/` | Step 4a item 6 |
| `context/praxis/research/` | Step 4a item 7 |
| `context/praxis/specs/` | Step 4a item 8 |
| `context/praxis/templates/` | Step 4a item 9 |
| `context/praxis/templates/generator/` | Step 4a item 10 |
| `context/praxis/templates/browser-testing/` | Step 4a item 11 |

Step 4a requires Claude to confirm existence of each directory. If any is missing, Step 4d halts and reports the specific missing path before Step 5.

### Files (13 total)

| Seed-set file | File # in Step 3 | Verification check in SKILL.md |
|---|---|---|
| `context/praxis/lessons/index.yaml` | File 1 of 13 | Step 4b row 1: non-empty, schema header + `lessons: []` |
| `context/praxis/specs/active.yaml` | File 2 of 13 | Step 4b row 2: non-empty, header comment + `specs: []` |
| `context/praxis/specs/completed.yaml` | File 3 of 13 | Step 4b row 3: non-empty, header comment + `specs: []` |
| `context/praxis/templates/lessons-index.yaml` | File 4 of 13 | Step 4b row 4: non-empty, schema header + `lessons: []` |
| `context/praxis/templates/tasks-index.yaml` | File 5 of 13 | Step 4b row 5: non-empty, schema header + example entry |
| `context/praxis/templates/progress-index.yaml` | File 6 of 13 | Step 4b row 6: non-empty, schema header + `sessions: []` |
| `context/praxis/templates/lesson-detail.md` | File 7 of 13 | Step 4b row 7: non-empty, skeleton with placeholder headings |
| `context/praxis/templates/session.md` | File 8 of 13 | Step 4b row 8: non-empty, skeleton with placeholder headings |
| `context/praxis/templates/spec.md` | File 9 of 13 | Step 4b row 9: non-empty, placeholder stub |
| `context/praxis/templates/project-plan.md` | File 10 of 13 | Step 4b row 10: non-empty, placeholder stub |
| `context/praxis/templates/task.md` | File 11 of 13 | Step 4b row 11: non-empty, placeholder stub |
| `context/praxis/templates/diagram.md` | File 12 of 13 | Step 4b row 12: non-empty, placeholder stub |
| `context/praxis/config/commands.json` | File 13 of 13 | Step 4b row 13: non-empty, placeholder JSON with `_comment` markers |

Step 4b is a file-by-file table (not prose), so each row is independently checkable. Step 4c additionally requires YAML parse validation for the 6 YAML files and JSON parse validation for `commands.json`. Step 4d halts and names the specific failing path if any check fails.

### Idempotence

The seed-set manifest's idempotence contract requires the refusal to: (a) identify existing entries by listing them, (b) explain two safe remedies. SKILL.md's Step 1 refusal message provides a `<entries>` slot where Claude fills in the actual directory listing, and two numbered remedy blocks (delete and re-run; write specific files by hand). The empty-directory edge case is handled explicitly: "or exists but contains no entries (is an empty directory): proceed to Step 2."

## Lessons applied

**`acceptance-criteria` (weight 4)**: Applied through structure, not paraphrase. The lesson states that acceptance criteria must actually verify the stated goal. The init route's stated goal is "produces the documented seed set exactly + refuses gracefully on populated target." The lesson was applied in three ways:

1. The verification step (Step 4) enumerates every directory in a numbered list (4a) and every file in a row-per-file table (4b), so "init ran without errors" is not sufficient to pass — every item must be confirmed present. Step 4c adds YAML and JSON parse checks, ensuring syntactically correct output. Step 4d halts on any failure rather than continuing to the success report.

2. The refusal logic (Step 1) checks both existence AND non-emptiness, matching the manifest's idempotence contract exactly. An empty directory does not block init.

3. This Acceptance Reasoning section maps each seed-set directory and file to a specific check number and row, so the evaluator can re-read SKILL.md and verify the mapping holds, rather than taking the handoff's word for it.

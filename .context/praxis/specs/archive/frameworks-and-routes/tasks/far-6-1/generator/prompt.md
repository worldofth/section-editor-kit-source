# Generator — far-6-1: Populate context/praxis

You are a generator implementing Phase 6 of the frameworks-and-routes spec. Your job is to copy the CONTEXT-classified content from `.claude/` into the already-scaffolded `context/praxis/` tree, applying path rewrites and preserving archive references. This is bounded deterministic copy with path-rewrite discipline — not design, not refactoring, not exploration.

Read this prompt fully before doing anything. Read the predecessor output and the seed-set manifest before copying. Build your sweep table as you work, not after.

## Predecessor Output

Phase 5 (far-5-1) executed `frameworks/praxis/routes/init/SKILL.md` against an empty target and validated the produced scaffold. The scaffold exists on disk at `context/praxis/` with exactly the shape far-4-1's seed-set manifest specifies.

Current state of `context/praxis/` (all produced by init, all subject to your overwrite):

- `config/commands.json` — placeholder JSON with `<command to …>` stubs; your task overwrites with the full project-specific commands from `.claude/config/commands.json`
- `diagrams/architecture/` — empty directory; your task populates
- `diagrams/preview/` — empty directory; your task populates
- `lessons/index.yaml` — empty index (total_lessons: 0, lessons: []); your task overwrites with the full version
- `lessons/` (directory) — no `.md` files yet; your task copies all 31 lesson detail files
- `research/` — empty directory; remains empty (no source content for Phase 6)
- `specs/active.yaml` — empty index (specs: []); your task overwrites with the full live index, with path rewrites on non-archive entries
- `specs/completed.yaml` — empty index (specs: []); your task overwrites with the full live index, preserving archive paths unchanged
- `templates/` — nine scaffold files and two empty subdirectories (`generator/`, `browser-testing/`); your task overwrites the nine scaffold files with full canonical content and populates the two subdirectories

Read the current state of every file you overwrite before writing — do not assume contents from the plan. The stubs init wrote must be replaced cleanly; never merge placeholder text with real content.

Do not modify `frameworks/praxis/routes/init/SKILL.md` — init stays inline-embedded as Phase 4 designed it. Phase 6 is a separate operation that populates real content into the scaffolded tree; it does NOT change what init produces for future empty-tree bootstraps.

## Runtime Reads (Single Source of Truth)

Do not rely on plan-stated counts. Read these files at execution time and let them drive your copy scope:

1. `.claude/lessons/index.yaml` — read `total_lessons` and the `lessons:` list. The plan estimated 29-30 lessons; current disk shows 31. Copy every entry the index names. Cross-check by `ls .claude/lessons/*.md | wc -l` — index count and file count must match.
2. `.claude/specs/active.yaml` — read every entry. Each entry has a `path` field. Entries whose `path` starts with `.claude/specs/` (not `.claude/specs/archive/`) are active specs whose path you rewrite to `context/praxis/specs/<name>/`. Entries whose `path` starts with `.claude/specs/archive/` are archive references; preserve unchanged.
3. `.claude/specs/completed.yaml` — read every entry and apply the same rule. Most entries will be archive references; those stay unchanged. A small number may be non-archive completed specs whose path rewrites.

## Scope Manifest

Copy the following source families from `.claude/` to `context/praxis/`, applying the path-rewrite families table below to every file's contents. Every destination file must be present and readable after this task completes.

### Family 1 — Lessons (1 index + N details, where N = total_lessons from runtime read)

Source: `.claude/lessons/`
Destination: `context/praxis/lessons/`

- `index.yaml` (overwrites the empty one init wrote)
- Every `.md` file the index names. At authoring time this is 31 files; confirm by reading the index at execution.

### Family 2 — Architecture diagrams (5 files)

Source: `.claude/diagrams/architecture/`
Destination: `context/praxis/diagrams/architecture/`

- `overall-architecture.md`
- `crud-operations.md`
- `validation-flow.md`
- `reconciliation-flow.md`
- `recursive-nesting.md`

### Family 3 — Preview diagrams (2 files)

Source: `.claude/diagrams/preview/`
Destination: `context/praxis/diagrams/preview/`

- `initial-load-sequence.md`
- `live-update-cycle.md`

### Family 4 — Diagrams README (1 file)

Source: `.claude/diagrams/README.md`
Destination: `context/praxis/diagrams/README.md`

### Family 5 — Scaffold templates (9 files, overwriting init stubs)

Source: `.claude/templates/`
Destination: `context/praxis/templates/`

- `spec.md`
- `project-plan.md`
- `task.md`
- `diagram.md`
- `lesson-detail.md`
- `session.md`
- `lessons-index.yaml`
- `tasks-index.yaml`
- `progress-index.yaml`

Each of these overwrites a stub init wrote. Init's stubs are minimal placeholders; the canonical `.claude/templates/` versions are the real templates that routes reference. Overwrite completely — do not merge.

### Family 6 — Project-bleed generator templates (3 files)

Source: `.claude/templates/generator/`
Destination: `context/praxis/templates/generator/`

- `add-field-type-yaml.md`
- `test-values.md`
- `browser-procedure.md`

These three templates are wp-component-editor-specific (the other generator templates under `.claude/templates/generator/` are framework-generic and went to `frameworks/praxis/templates/generator/` in Phase 1; do NOT copy those — only these three). The destination directory exists but is empty after init.

### Family 7 — Browser-testing scenario templates (3 files)

Source: `.claude/templates/browser-testing/`
Destination: `context/praxis/templates/browser-testing/`

- `form-interaction.md`
- `navigation.md`
- `visual-validation.md`

The destination directory exists but is empty after init.

### Family 8 — Live spec indexes (2 files, overwriting init stubs)

Source: `.claude/specs/active.yaml`, `.claude/specs/completed.yaml`
Destination: `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`

Each overwrites the empty index init wrote. Apply the path-rewrite rule per entry:

- `path: .claude/specs/<name>` (non-archive) → `path: context/praxis/specs/<name>` — rewrite
- `path: .claude/specs/archive/<name>` → preserve unchanged

Do NOT create `context/praxis/specs/<name>/` subdirectories. Spec folders themselves are not copied in this task — that is a separate future operation. You are only rewriting the index path fields so they point at where the spec folders will live when they do move. Archived specs stay in `.claude/specs/archive/` and stay referenced there.

### Family 9 — Config (1 file, overwriting init stub)

Source: `.claude/config/commands.json`
Destination: `context/praxis/config/commands.json`

Overwrites the placeholder init wrote. Copy the full project-specific commands JSON.

## Path-Rewrite Families (Apply to Every Copied File's Contents)

After copying each file, scan its contents for references to the following source path prefixes and rewrite them. These are the same ten families Phase 2 (far-2-1) proved on the routes.

| # | Source prefix | Destination prefix |
|---|---|---|
| 1 | `.claude/lessons/` | `context/praxis/lessons/` |
| 2 | `.claude/templates/<framework-path>/` (base, evaluator, handoff, review, documentation, composition-diagram.md) | `frameworks/praxis/templates/<framework-path>/` |
| 3 | `.claude/templates/<scaffold-path>/` (spec.md, project-plan.md, task.md, diagram.md, lesson-detail.md, session.md, lessons-index.yaml, tasks-index.yaml, progress-index.yaml, generator/{add-field-type-yaml,test-values,browser-procedure}, browser-testing/) | `context/praxis/templates/<scaffold-path>/` |
| 4 | `.claude/templates/generator/` (framework-generic variants — general.md, react-component.md, refactor.md, coordinated-fix.md, audit-driven-coordinated-fix.md, audit.md, audit-procedure-template.md, skill-implementation.md, ui-authoring-audit.md) | `frameworks/praxis/templates/generator/` |
| 5 | `.claude/config/commands.json` | `context/praxis/config/commands.json` |
| 6 | `.claude/references/` | `frameworks/praxis/references/` |
| 7 | `.claude/specs/<active-spec>/` | `context/praxis/specs/<active-spec>/` |
| 8 | `.claude/diagrams/praxis/` | `frameworks/praxis/diagrams/` |
| 9 | `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` | `context/praxis/diagrams/architecture/` and `context/praxis/diagrams/preview/` |
| 10 | `.claude/scripts/` | `frameworks/praxis/scripts/` |

Family 3 has overlap between scaffold and generator: the three project-bleed generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) rewrite to `context/praxis/templates/generator/`, while the framework-generic generator templates (Family 4) rewrite to `frameworks/praxis/templates/generator/`. When you scan a file for `.claude/templates/generator/<name>`, check which of the three destination splits applies by consulting the name.

## Archive Preservation (Critical Carve-Out)

`.claude/specs/archive/<name>/` references MUST NOT be rewritten. Archived specs stay physically in `.claude/specs/archive/` by design. This applies in three places:

1. In `context/praxis/specs/completed.yaml` (most entries will be archive references)
2. In `context/praxis/specs/active.yaml` if any archive cross-reference appears
3. In any copied lesson or diagram file that cites a historical archive path

If you find `.claude/specs/archive/` in a copied file's contents, leave it alone. If you find `.claude/specs/<non-archive-name>/` in a copied file's contents, rewrite it to `context/praxis/specs/<non-archive-name>/`.

## Stub Overwrite Discipline

Init wrote placeholder stubs at eleven destination paths. Your task overwrites each one with real content. Verify clean replacement:

- Read the current stub before writing the real content (know what you are replacing)
- Write the full real content as a single Write operation — never append, never merge
- After writing, read the destination back and confirm the stub's placeholder markers are gone. Examples of placeholder markers init wrote: `<command to run…>`, `_comment` fields in commands.json, `total_lessons: 0`, `specs: []`, `sessions: []`, placeholder prose in the scaffold `.md` files.

The eleven stub-overwrite destinations:
1. `context/praxis/config/commands.json`
2. `context/praxis/lessons/index.yaml`
3. `context/praxis/specs/active.yaml`
4. `context/praxis/specs/completed.yaml`
5. `context/praxis/templates/spec.md`
6. `context/praxis/templates/project-plan.md`
7. `context/praxis/templates/task.md`
8. `context/praxis/templates/diagram.md`
9. `context/praxis/templates/lesson-detail.md`
10. `context/praxis/templates/session.md`
11. `context/praxis/templates/lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml` (the three index templates — canonical schemas, not project data)

## Sweep Table in Handoff

The generator handoff MUST include a sweep table enumerating every source file and its disposition. Columns:

| Source path | Destination path | Family | Path rewrites applied? | Overwrote init stub? |
|---|---|---|---|---|

Include every file from every family. Decisions per row: `rewrite` (a path-rewrite family prefix was present and got rewritten), `none` (no `.claude/` path strings in this file), `archive-preserved` (archive reference was found and deliberately left unchanged), `copy-verbatim` (content had no path strings at all). Rows MUST be auditable: a reviewer re-reading the table plus the destination tree should reach the same conclusions you did.

This requirement applies the `sweep-table-in-handoff` and `fix-all-errors` lessons. Every candidate site must appear with an explicit decision. Do not skip rows because they feel obviously clean.

## Fix-All-Errors Discipline

If during validation you surface a path-rewrite miss in a file you already copied, fix it in the same commit — do not defer. The sweep table makes this visible: a row you classified as `none` that turns out to have a `.claude/` reference is a bug to fix, not a lesson to learn later.

If you find stale references in files that pre-existed outside your scope (e.g., in `frameworks/praxis/` content from Phase 1 or Phase 2 that somehow did not get rewritten), flag them in the handoff but do NOT fix them — those are out-of-scope for this task and go into the evaluator's findings, not into your commit.

## What You Do NOT Do

- Do not modify `.claude/` content. This spec is additive-only (copy not move). The pre-migration state in `.claude/` stays fully functional.
- Do not modify `frameworks/praxis/routes/init/SKILL.md`. Init stays inline-embedded as Phase 4 designed it.
- Do not create `context/praxis/specs/<name>/` spec folders. Only rewrite the index path entries. Spec folder physical relocation is a separate future operation.
- Do not modify any runtime code (`.ts`, `.tsx`, `.php`, etc.). Phase 6 is markdown / YAML / JSON only.
- Do not run type-check, lint, test, or build. There are no runtime changes to validate. The evaluator runs its own grep + YAML parse checks as part of its phase work.
- Do not spawn sub-agents. Do the copy and path-rewrite work directly.

## Output Format

Write the generator handoff to `handoffs/generator-result.md` following the shape in `.claude/templates/handoff/generator-result.md`. Required sections:

- Summary — one paragraph of what was copied and how
- Files changed — every destination file with a one-line note
- Sweep table — per the schema above, all rows
- Path rewrites applied — summary table grouping rewrites by family (count per family)
- Deviations — if any; expected value is `None`. If the lesson count at execution differed from 31, note it here as a runtime-read observation, not a deviation.
- Acceptance reasoning — map each acceptance criterion from project-plan.md Phase 6 to the evidence you produced (file counts per family, zero-hit grep sweep with archive-preservation acknowledged, YAML parse pass on overwritten indexes)

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Even a short reflection is valuable — silent smooth execution should produce distinguishable signal from friction-heavy execution.

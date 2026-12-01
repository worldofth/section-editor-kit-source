# Context References — df2-5-1

This file carries the reading list, the predecessor anchor facts, and the four Verbatim-Anchor blocks the surgical Edits will target. Read this file in full before beginning any Edit work.

## Reading List (runtime reads, in order)

1. **Spec and plan**
   - `.context/praxis/specs/discovery-framework-v2/spec.md` — Requirements / Acceptance Criteria for Phase 5 (init clause)
   - `.context/praxis/specs/discovery-framework-v2/project-plan.md` — Phase 5 task description (df2-5-1)

2. **The target file**
   - `.frameworks/discovery/routes/init/SKILL.md` — the in-place edit target (651 lines post-sweep)

3. **The predecessor template source (df2-3-1's output)**
   - `.frameworks/discovery/templates/categories/identity.md`
   - `.frameworks/discovery/templates/categories/positioning.md`
   - `.frameworks/discovery/templates/categories/audience.md`
   - `.frameworks/discovery/templates/categories/messaging.md`
   Read at least one of these to confirm the file shape (H1 + ## Character + ## Default ordering) and verify the four files exist at the expected paths.

4. **The predecessor sweep state (df2-4-1's output)**
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/generator-result-1.md` — the sweep's post-edit state of init/SKILL.md (Step 3 prose "eight inline files", File-N-of-M headings, count arithmetic)
   - `.context/praxis/specs/discovery-framework-v2/tasks/df2-3-1/handoffs/generator-result-1.md` — the four template files' content shape

5. **Handoff schemas (always required)**
   - `.context/praxis/templates/handoff/generator-result.md` — your output schema
   - `.context/praxis/templates/handoff/process-reflection.md` — your process-reflection schema

## Predecessor Anchor Facts

The post-sweep state of `init/SKILL.md` is the source of truth — read the live file, not these notes, when issuing Edits. These facts are anchor reminders, not authoritative claims about line numbers.

- **Line 10 (Lifecycle Role paragraph)**: already cleaned by df2-4-1's sweep. Reads "... so the workshop skills (`discovery` and `discovery-framework`) have somewhere to read from and write to." No category-SKILL names present. **Do not touch this paragraph.**
- **Line 79 (Step 3 prose count)**: post-sweep reads "write the **eight** inline files". Your edit will extend the surrounding prose to mention the third copy operation, but the "eight" count stays — the eight inline files are unchanged; you are adding a copy operation, not adding a ninth inline file.
- **File-N-of-M headings**: post-sweep all read "### File N of 8" (N = 1..8). **Do not renumber.** The eight inline files are unchanged.
- **Step 4b verification table (lines 583-598)**: post-sweep has 10 rows (8 inline files + questions/ + frameworks/ directory). Your edit adds an 11th row for the categories/ directory.
- **Step 5 success report (lines 619-632)**: post-sweep says "Created 6 directories and wrote 8 scaffold files inline plus copied 13 framework-definition files and 13 framework question corpora from .frameworks/discovery/templates/." The `Copied:` block currently lists two entries (frameworks/ + questions/); your edit adds a third entry for categories/. Your edit also updates the directory count from "6 directories" to "7 directories" and the prose to reflect the categories copy.
- **Step 5 final paragraph (lines 637-640)**: already cleaned by df2-4-1's sweep. Reads workshop skills as `discovery` and `discovery-framework`. **Do not touch this paragraph.**
- **Step 2 directory list (lines 66-71)**: lists six directories in numbered order (1. `.context/discovery/`, 2. `config/`, 3. `frameworks/`, 4. `questions/`, 5. `subjects/`, 6. `templates/`). Your edit adds a seventh entry: `categories/`.

## Discipline: Verbatim-Anchor Pattern

This task is a **surgical Edit** task. Each of the four Edits below targets a named region with byte-exact `old_string` matching. Before issuing each Edit:

1. Read the live file's region to confirm the anchor is still present byte-for-byte.
2. If the anchor has drifted from the block below (whitespace, list markers, trailing newlines), **read the live file and re-derive the anchor from it** — do not improvise. The live file always wins over this static context.
3. Issue the Edit.
4. Re-Read the touched region and confirm the replacement landed.

The four anchor blocks below preserve the post-sweep init/SKILL.md text byte-for-byte at the time of task creation. If a sweep iteration or other intervening edit shifts the file, the live file is authoritative.

---

## Edit 1 of 4 — Step 2 Directory List

**Location**: Step 2 — Create Directories. The numbered list of six directories the init route creates.

**Anchor (old_string)** — six numbered directories (preserve byte-exact whitespace and trailing newline):

```
1. `.context/discovery/`
2. `.context/discovery/config/`
3. `.context/discovery/frameworks/`
4. `.context/discovery/questions/`
5. `.context/discovery/subjects/`
6. `.context/discovery/templates/`
```

**Replacement (new_string)** — seven numbered directories with `categories/` inserted as item #2 (alphabetical insertion order after `config/` is also acceptable — choose whichever sits more naturally with the surrounding prose; the canonical choice is appending as item #7 to minimise diff churn):

```
1. `.context/discovery/`
2. `.context/discovery/categories/`
3. `.context/discovery/config/`
4. `.context/discovery/frameworks/`
5. `.context/discovery/questions/`
6. `.context/discovery/subjects/`
7. `.context/discovery/templates/`
```

Insertion-order rationale: alphabetical placement after `config/` keeps the list scannable (the existing list is alphabetical from item 2 onward). If the live file's list ordering differs, mirror the live ordering and insert `categories/` in the alphabetically correct position.

**Post-edit verification**: `rg -n "categories/" .frameworks/discovery/routes/init/SKILL.md | head -5` should return at least one hit in the Step 2 region.

---

## Edit 2 of 4 — Step 3 Prose and Third Copy Operation

**Location**: Step 3 — Write Scaffold Files and Copy Seed Content. Two sub-edits: (a) the prose intro paragraph naming "two copy operations", and (b) the `### Copy seed content from the framework-layer templates` section's `Two copy operations` heading and the addition of a third numbered copy block.

**Anchor (old_string) for sub-edit 2a** — Step 3 intro prose (the paragraph preceding `### File 1 of 8`):

```
Step 3 has two parts. First, write the **eight** inline files with the exact content shown in the code block beneath each heading; each file lives at the stated path, relative to the project root. Second, copy the Phase 2 seed corpora from `.frameworks/discovery/templates/` into `.context/discovery/` recursively.
```

**Replacement (new_string) for sub-edit 2a**:

```
Step 3 has two parts. First, write the **eight** inline files with the exact content shown in the code block beneath each heading; each file lives at the stated path, relative to the project root. Second, copy the Phase 2 seed corpora plus the per-category guidance files from `.frameworks/discovery/templates/` into `.context/discovery/` recursively.
```

**Anchor (old_string) for sub-edit 2b** — the `### Copy seed content from the framework-layer templates` subsection. The full anchor spans the heading through the close of the second numbered copy block. Read the live file lines (approximately lines 523-559 post-sweep, before this edit lands) and use the byte-exact text. The anchor includes:

```
### Copy seed content from the framework-layer templates

After writing the eight inline files above, copy the Phase 2 seed content from `.frameworks/discovery/templates/` into the context layer so the workshop skills can read a populated corpus and registry.

Two copy operations, each recursive and preserving all subdirectory names and contents:
```

(plus the two existing numbered blocks for Questions corpus and Framework definitions through their closing fenced shell commands).

**Replacement (new_string) for sub-edit 2b** — update the heading-level prose to name three copy operations, then append a third numbered block AFTER the existing two for the per-category guidance files. The third block follows the same shape as the existing two:

```
### Copy seed content from the framework-layer templates

After writing the eight inline files above, copy the Phase 2 seed content from `.frameworks/discovery/templates/` into the context layer so the workshop skills can read a populated corpus, registry, and per-category guidance set.

Three copy operations, each recursive and preserving all subdirectory names and contents:
```

(then the two existing numbered blocks for Questions corpus and Framework definitions UNCHANGED, then append the new third block):

```
3. **Per-category guidance files** — copy the entire contents of `.frameworks/discovery/templates/categories/` into `.context/discovery/categories/`. This copies four markdown files (one per category), each carrying an H1 with the category name plus `## Character` and `## Default ordering` sections. The discovery orchestrator reads these files when surfacing the first framework of a category as a suggestion.

   ```
   Source:      .frameworks/discovery/templates/categories/
   Destination: .context/discovery/categories/
   Mode:        recursive; copy all markdown files into the destination
   ```

   Run:

   ```sh
   cp -r .frameworks/discovery/templates/categories/* .context/discovery/categories/
   ```

   The trailing `/*` is required for the same reason as the prior two copies — it copies the directory's contents into `dest/` rather than placing `categories/` as a child of `.context/discovery/categories/`.
```

Also update the post-copy summary paragraph (the paragraph beginning "After both copies complete:") to read "After all three copies complete:" and add a third bullet for `.context/discovery/categories/` containing exactly four markdown files.

**Anchor (old_string) for the post-copy summary**:

```
After both copies complete:

- `.context/discovery/questions/` contains exactly 13 framework-id subdirectories. Each subdirectory contains its own `index.yaml` and one or more question detail markdown files.
- `.context/discovery/frameworks/` contains exactly 13 framework-definition markdown files alongside the `index.yaml` registry written inline in File 1 above.
```

**Replacement (new_string) for the post-copy summary**:

```
After all three copies complete:

- `.context/discovery/questions/` contains exactly 13 framework-id subdirectories. Each subdirectory contains its own `index.yaml` and one or more question detail markdown files.
- `.context/discovery/frameworks/` contains exactly 13 framework-definition markdown files alongside the `index.yaml` registry written inline in File 1 above.
- `.context/discovery/categories/` contains exactly 4 markdown files (one per category: identity, positioning, audience, messaging), each carrying H1 + `## Character` + `## Default ordering`.
```

**Post-edit verification**: `rg -n "Three copy operations" .frameworks/discovery/routes/init/SKILL.md` returns one hit; `rg -n "cp -r .frameworks/discovery/templates/categories" .frameworks/discovery/routes/init/SKILL.md` returns one hit.

---

## Edit 3 of 4 — Step 4b Verification Table

**Location**: Step 4 — Verification, sub-step 4b's verification table (lines 583-598 approximately). Add an 11th row for `.context/discovery/categories/`.

**Anchor (old_string)** — the closing rows of the existing 10-row table:

```
| 9 | `.context/discovery/questions/` | yes — contains 13 framework-id subdirectories, each with an `index.yaml` and one or more question detail markdown files |
| 10 | `.context/discovery/frameworks/` | yes — contains 13 framework-definition markdown files alongside `index.yaml` (14 entries total at the directory root) |
```

**Replacement (new_string)** — append an 11th row:

```
| 9 | `.context/discovery/questions/` | yes — contains 13 framework-id subdirectories, each with an `index.yaml` and one or more question detail markdown files |
| 10 | `.context/discovery/frameworks/` | yes — contains 13 framework-definition markdown files alongside `index.yaml` (14 entries total at the directory root) |
| 11 | `.context/discovery/categories/` | yes — contains 4 markdown files (identity.md, positioning.md, audience.md, messaging.md), each with H1 + `## Character` + `## Default ordering` |
```

**Post-edit verification**: `rg -n "categories/.*identity.md, positioning.md" .frameworks/discovery/routes/init/SKILL.md` returns one hit.

Also update Step 4c (the format-validity sub-step) to include a reference to the four categories markdown files among the files re-read for "non-emptiness and basic structural integrity." Read the live file's 4c prose and apply the surgical insertion where natural — the canonical insertion point is in the sentence enumerating the inline markdown files re-read for structural integrity. If the live 4c prose does not enumerate files by name (just says "each inline markdown file and each copied-in framework-definition and question-detail markdown file"), extend it to "... and each copied-in framework-definition, question-detail, and per-category guidance markdown file."

---

## Edit 4 of 4 — Step 5 Success Report

**Location**: Step 5 — Success Report, the code block showing the success-report output (lines 619-632 approximately).

**Anchor (old_string)** — the success-report code block (preserve the opening triple-backtick fence and the closing fence):

```
.context/discovery/ scaffolded successfully.

Created 6 directories and wrote 8 scaffold files inline plus copied
13 framework-definition files and 13 framework question corpora from
.frameworks/discovery/templates/.

  Directories: config/, frameworks/, questions/, subjects/, templates/
               (plus the parent .context/discovery/)

  Inline scaffolds: frameworks/index.yaml, templates/session.md,
                    templates/category-synthesis.md,
                    templates/brand-foundation.md,
                    templates/questions-index.yaml,
                    templates/question-detail.md,
                    templates/framework-detail.md,
                    config/preferences.yaml

  Copied:           frameworks/ (13 framework-definition files)
                    questions/ (13 framework question corpora)
```

**Replacement (new_string)** — update the directory count from 6 to 7, the inline-prose to mention the categories copy, the Directories list to include categories/, and the Copied block to include a third entry:

```
.context/discovery/ scaffolded successfully.

Created 7 directories and wrote 8 scaffold files inline plus copied
13 framework-definition files, 13 framework question corpora, and
4 per-category guidance files from .frameworks/discovery/templates/.

  Directories: categories/, config/, frameworks/, questions/, subjects/,
               templates/ (plus the parent .context/discovery/)

  Inline scaffolds: frameworks/index.yaml, templates/session.md,
                    templates/category-synthesis.md,
                    templates/brand-foundation.md,
                    templates/questions-index.yaml,
                    templates/question-detail.md,
                    templates/framework-detail.md,
                    config/preferences.yaml

  Copied:           frameworks/ (13 framework-definition files)
                    questions/ (13 framework question corpora)
                    categories/ (4 per-category guidance files)
```

**Post-edit verification**: `rg -n "Created 7 directories" .frameworks/discovery/routes/init/SKILL.md` returns one hit; `rg -n "categories/ \(4 per-category guidance files\)" .frameworks/discovery/routes/init/SKILL.md` returns one hit.

---

## Pre-Handoff Verification Checklist

After all four Edits land, run these `rg` and `Read` verifications in sequence. Any failure means the discipline broke; diagnose before writing the handoff.

1. **Step 2 directory list**: `rg -n "\.context/discovery/categories/" .frameworks/discovery/routes/init/SKILL.md | head -3` returns at least one hit in the Step 2 region (lines 60-75 approximately).

2. **Step 3 third copy operation**: `rg -n "Three copy operations" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit. `rg -n "cp -r .frameworks/discovery/templates/categories" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit.

3. **Step 3 post-copy summary**: `rg -n "After all three copies complete" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit.

4. **Step 4b table 11th row**: `rg -n "categories/.*identity.md, positioning.md" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit.

5. **Step 5 success report**: `rg -n "Created 7 directories" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit. `rg -n "4 per-category guidance files" .frameworks/discovery/routes/init/SKILL.md` returns exactly two hits (one in the inline prose, one in the `Copied:` list).

6. **No regression on the sweep-cleaned surfaces**: `rg -n "discovery-identity|discovery-positioning|discovery-audience|discovery-messaging" .frameworks/discovery/routes/init/SKILL.md` returns zero hits (the sweep's gains are preserved). `rg -n "question-ledger" .frameworks/discovery/routes/init/SKILL.md` returns zero hits.

7. **File-N-of-M headings unchanged**: `rg -n "^### File . of ." .frameworks/discovery/routes/init/SKILL.md` returns exactly 8 lines, all reading "of 8". No "File N of 9" or "File N of 11" entries.

8. **Step 3 prose count unchanged**: `rg -n "write the \*\*eight\*\* inline files" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit. The eight count is preserved; only the third copy operation is new.

9. **Templates exist as the seed source**: `ls .frameworks/discovery/templates/categories/` returns exactly four entries (identity.md, positioning.md, audience.md, messaging.md).

10. **Self-containment**: re-Read `.frameworks/discovery/routes/init/SKILL.md` end-to-end. The narrative must flow naturally — Step 2's directory list, Step 3's prose intro, Step 3's three copy operations, Step 4b's table, Step 4c's format-validity prose, and Step 5's success report must all agree on the new shape (7 directories, 8 inline files, 3 copy operations, 4 category guidance files).

## Out-of-Scope

These surfaces are explicitly NOT in scope for this task:

- **The Lifecycle Role paragraph (line 10)** — already cleaned by df2-4-1's sweep. Do not touch.
- **The Step 5 final paragraph (lines 637-640)** — already cleaned by df2-4-1's sweep. Do not touch.
- **The What This Route Does NOT Do section** — already cleaned by df2-4-1's sweep. Do not touch.
- **The eight inline file contents** — File 1 through File 8 are unchanged from the sweep's output. Do not touch.
- **The four soon-to-be-deleted category SKILLs** — Phase 5 task df2-5-2 deletes them. Do not touch.
- **The existing session artefacts under `.context/discovery/subjects/`** — historical record. Do not touch.

If a surface looks like it needs touching but is not named in the Edit blocks above, surface it as a deviation in the handoff rather than acting unilaterally.

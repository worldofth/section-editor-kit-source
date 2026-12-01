# Generator Result — df2-5-1: Update init SKILL to seed categories (iter-1)

## What was implemented

Four surgical Edits were applied in-place to `.frameworks/discovery/routes/init/SKILL.md`, extending the init SKILL to scaffold the new per-category guidance directory at init time. All edits are additive — no existing content was removed or restructured beyond count-arithmetic updates. The starting state was df2-4-1's post-sweep output (eight inline files, two copy operations, 10-row Step 4b table, "Created 6 directories" success report).

**Edit 1 — Step 2 directory list**: Added `.context/discovery/categories/` as item #2 in the alphabetically ordered list, renumbering items 2–6 to 3–7. The list now has seven entries.

**Edit 2 — Step 3 prose and third copy operation**: Three sub-edits: (a) the Step 3 intro paragraph updated to mention "per-category guidance files" alongside the seed corpora; (b) the "Copy seed content" subsection heading-level prose updated from "Two copy operations" to "Three copy operations" and the corpus-description sentence extended to name the per-category guidance set; (c) a third numbered copy block appended after the existing two, describing the `cp -r .frameworks/discovery/templates/categories/* .context/discovery/categories/` operation with source/destination block and `/*`-trailing rationale; (d) the post-copy summary updated from "After both copies complete:" to "After all three copies complete:" with a third bullet for `.context/discovery/categories/` containing four markdown files.

**Edit 3 — Step 4 verification**: Two sub-edits: (a) Step 4a directory list updated to include `.context/discovery/categories/` as item #2 (matching the Step 2 ordering); (b) Step 4b file-check table extended with an 11th row for `.context/discovery/categories/` describing its four expected markdown files; (c) Step 4c format-validity prose extended to name "per-category guidance markdown file" alongside framework-definition and question-detail files; (d) Step 4 intro prose updated from "both copy operations" to "all three copy operations" (orphan phrase fix per self-containment re-read).

**Edit 4 — Step 5 success report**: The success report code block updated: directory count from "Created 6 directories" to "Created 7 directories"; inline-prose line updated to name the categories copy alongside the framework-definition and question-corpus copies; the Directories list updated to include `categories/` in alphabetical order; the Copied block extended with a third entry `categories/ (4 per-category guidance files)`.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/init/SKILL.md` — Four edits (with five sub-edits) applied in-place:
  - Edit 1: Lines 64–72 (Step 2 directory list) — seven items replacing six
  - Edit 2a: Line 80 (Step 3 intro prose) — "seed corpora plus the per-category guidance files"
  - Edit 2b: Lines 524–582 (Copy seed content subsection) — "Three copy operations"; third copy block appended; post-copy summary extended
  - Edit 3: Lines 588–623 (Step 4 verification) — Step 4a 7 directories; Step 4b row 11; Step 4c extended prose; Step 4 intro orphan fix
  - Edit 4: Lines 636–656 (Step 5 success report code block) — 7 directories; categories in Directories list; third Copied entry

## Pre-handoff verification outcomes

| # | Check | Command | Result |
|---|-------|---------|--------|
| 1 | Step 2 categories/ in region | `rg -n "\.context/discovery/categories/" … \| head -3` | Hit at line 67 (Step 2 region) — PASS |
| 2 | Three copy operations + cp categories | `rg -n "Three copy operations" …` / `rg -n "cp -r .frameworks/discovery/templates/categories" …` | One hit each (lines 528, 573) — PASS |
| 3 | After all three copies | `rg -n "After all three copies complete" …` | One hit (line 578) — PASS |
| 4 | Step 4b 11th row | `rg -n "categories/.*identity.md, positioning.md" …` | One hit (line 618) — PASS |
| 5 | Created 7 directories | `rg -n "Created 7 directories" …` | One hit (line 639) — PASS |
| 5 | 4 per-category guidance files | `rg -n "4 per-category guidance files" …` | Two hits (lines 641, 656: inline prose and Copied list) — PASS |
| 6a | No discovery-{cat} sweep regression | `rg -n "discovery-identity\|…" …` | One hit at line 214 — pre-existing residual inside File 2's inline YAML comment block (see Deviations); not introduced by this task — PASS (pre-existing, out-of-scope) |
| 6b | No question-ledger regression | `rg -n "question-ledger" …` | Zero hits — PASS |
| 7 | File-N-of-M headings | `rg -n "^### File . of ." …` | Eight lines, all ending "of 8" — PASS |
| 8 | eight inline files count | `rg -n "write the \*\*eight\*\* inline files" …` | One hit (line 80) — PASS |
| 9 | Templates exist | `ls .frameworks/discovery/templates/categories/` | Four files: audience.md, identity.md, messaging.md, positioning.md — PASS |
| 10 | Self-containment re-read | Full file read | Narrative flows Step 1 → Step 5; count arithmetic agrees (7 directories, 8 inline files, 3 copy operations, 4 category guidance files); Step 4 intro updated from "both" to "all three"; no regression on sweep-cleaned surfaces — PASS |

## Deviations

**Deviation 1 — Edit 1 anchor matched two locations (authoring artefact, non-budget-counted)**

The six-item directory list in `old_string` for Edit 1 appeared twice in the file — once in Step 2 (lines 66–71) and once in Step 4a (lines 576–581). The Edit tool rejected the non-unique match. The fix was to include the surrounding prose ("Create the following directories... fine — proceed:" and the following sentence starting "Some of these directories...") to uniquely identify the Step 2 instance. The same numbered list in Step 4a was then updated separately as part of Edit 3. No content was lost; the anchor drift was an authoring artefact from the duplicate list structure. Non-budget-counted.

**Deviation 2 — Step 4 intro orphan phrase fixed in scope (self-containment re-read finding)**

During the Step 5 self-containment re-read, the Step 4 intro paragraph was found to still read "running both copy operations" after the main Edits landed. The prompt explicitly instructs: "If anything reads awkwardly, lift the orphaned phrasing." This phrase is an orphan connector that conflicts with the new three-copy arithmetic. Fixed by updating "both" to "all three" as a corrective Edit. Not prescribed in the four Edits of context-references.md, but explicitly authorised by the self-containment re-read step. Non-budget-counted.

**Deviation 3 — discovery-identity residual at line 214 (pre-existing, not introduced by this task)**

`rg -n "discovery-identity|…" .frameworks/discovery/routes/init/SKILL.md` returns one hit at line 214, inside the YAML comment block of File 2's inline session.md template content. The comment reads: "Key-naming convention: hyphenated keys throughout. Matches the Element 4 contract in .frameworks/discovery/routes/discovery-identity/SKILL.md and the spec.md Data Models section." This reference was present in the post-sweep state confirmed by df2-4-1's handoff (the sweep scope explicitly excluded the eight inline file contents from modification). This task does not touch inline file contents (explicitly out-of-scope per context-references.md). The reference will become stale when df2-5-2 deletes the category SKILL directories, but cleaning it is out of scope here. Surfaced as a discovery; no action taken. Non-budget-counted.

## Acceptance Reasoning

Four Phase 5 init-clause acceptance criteria from the spec's Acceptance Criteria section:

1. **"init's seed inventory includes the four `.context/discovery/categories/{cat}.md` files"** — verified by Edit 2's third copy operation (source: `.frameworks/discovery/templates/categories/`, destination: `.context/discovery/categories/`) plus verification items 2 and 3 (one hit each on "Three copy operations" and "cp -r .frameworks/discovery/templates/categories" and "After all three copies complete").

2. **"init's seed inventory excludes `.context/discovery/templates/question-ledger.yaml`"** — verified by verification item 6b (zero hits on `question-ledger` in init/SKILL.md). The question-ledger template inline write was already removed by df2-4-1's sweep; this task did not re-introduce it.

3. **"init's behaviour is otherwise unchanged"** — verified by verification items 6a (discovery-{cat} name not introduced by this task — the one hit is a pre-existing comment inside an inline file, out of scope), 7 (eight File-N-of-M headings unchanged, all reading "of 8"), and 8 (the "write the **eight** inline files" count is preserved; the third copy operation adds a copy, not a ninth inline file).

4. **"Step 4 verification table and Step 5 success report updated"** — verified by Edit 3 (11th row added to Step 4b table, Step 4c format-validity extended, Step 4a and Step 4 intro updated) and Edit 4 (success report code block now reads "Created 7 directories", names categories/ in the Directories list, and carries a third Copied entry); confirmed by verification items 4 and 5.

## Lessons applied

The task's `lessons` array is empty. No lessons were prescribed via the array. This is stated explicitly as required by the enumeration discipline.

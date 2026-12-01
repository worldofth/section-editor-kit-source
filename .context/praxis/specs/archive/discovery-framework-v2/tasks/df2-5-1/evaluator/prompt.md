# Evaluator Prompt — df2-5-1

You are evaluating df2-5-1's deliverable: four surgical Edits to `.frameworks/discovery/routes/init/SKILL.md` that add the per-category guidance scaffolding to the init route's scaffold inventory. The task's `validations` array is empty (`[]`) — this is a markdown/YAML-only deliverable, so Phase 1 (Mechanical Checks) is dropped entirely per `templates/evaluator/prompt-markdown-only.md`.

Working directory: `/data/projects/wp-component-editor/`.

Run the always-on phases (Structural Verification, Pattern-Parity, Qualitative Review) plus a documented Phase Po skip. The task's `lessons` array is empty — Phase C and Phase A do not run. The task carries no `reality_test: true` flag — Phase R does not run.

## Context

You are given:

- Working directory: `/data/projects/wp-component-editor/`
- Task folder: `.context/praxis/specs/discovery-framework-v2/tasks/df2-5-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `<task-folder>/handoffs/generator-result-{N}.md`

Read the task's `validations` array from `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`. Confirm it is empty. If it is not empty, stop and flag — this variant does not handle tasks with mechanical validations.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — use the Grep tool, or `rg` directly.
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd /data/projects/wp-component-editor/ && `. Do not silently omit the prefix.

---

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes beyond the named anchor regions), verify only the named fixes plus re-run the Phase S sub-checks below. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S: Structural Verification

Run these seven sub-checks in order. Any failure → verdict `iterate` (or `fail` on iteration 3).

### S1 — Scope containment

Run `cd /data/projects/wp-component-editor/ && git status --short`. The only modified file (under `M ` or `??`) outside the task folder must be `.frameworks/discovery/routes/init/SKILL.md`. The task folder may show new handoff/reflection files; those are expected. No `.ts`, `.tsx`, `.php`, no other markdown/YAML files outside the task folder should appear.

If any other file is modified, the scope drifted — capture the `git status` output and set verdict to `iterate`.

### S2 — Step 2 directory list extended

Run `cd /data/projects/wp-component-editor/ && rg -n "\.context/discovery/categories/" .frameworks/discovery/routes/init/SKILL.md | head -3`. The first hit should be in the Step 2 region (typically line range 65-75). The Step 2 list should now contain seven numbered directories (was six pre-task).

Independently count the numbered directory entries in Step 2 by Reading lines 60-80. The list should be exactly seven items. If the count is six (no addition) or eight or more (over-edit), set verdict to `iterate`.

### S3 — Step 3 prose count preserved at "eight"

Run `cd /data/projects/wp-component-editor/ && rg -n "write the \*\*eight\*\* inline files" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit. The "eight" inline-files count is unchanged (the task adds a copy operation, not a ninth inline file). If the count is "seven" or "nine" or absent, set verdict to `iterate`.

### S4 — Step 3 third copy operation present

Run `cd /data/projects/wp-component-editor/ && rg -n "Three copy operations" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit.

Run `cd /data/projects/wp-component-editor/ && rg -n "cp -r .frameworks/discovery/templates/categories" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit (the third copy operation's shell command).

Run `cd /data/projects/wp-component-editor/ && rg -n "After all three copies complete" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit (the post-copy summary).

If any expected hit returns zero or more than one, the Step 3 expansion is incomplete or duplicated — set verdict to `iterate`.

### S5 — Step 4b verification table has 11 rows

Read the Step 4b table region (lines 583-605 approximately, post-edit). Count the row entries — the table should have exactly 11 data rows (was 10 pre-task). The new row references `.context/discovery/categories/` and names the four expected files (identity.md, positioning.md, audience.md, messaging.md).

Run `cd /data/projects/wp-component-editor/ && rg -n "categories/.*identity.md, positioning.md" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit.

If the row is absent or the file enumeration is incorrect (e.g., names only three of four categories), set verdict to `iterate`.

### S6 — Step 5 success report updated

Run `cd /data/projects/wp-component-editor/ && rg -n "Created 7 directories" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly one hit (the directory count moved from 6 to 7).

Run `cd /data/projects/wp-component-editor/ && rg -n "4 per-category guidance files" .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly two hits — one in the inline prose ("plus copied ... and 4 per-category guidance files"), one in the `Copied:` list block.

Read the success-report region to confirm: the `Directories:` list includes `categories/`; the `Copied:` list has three entries (frameworks/, questions/, categories/).

If any of these checks fails, set verdict to `iterate`.

### S7 — No regression on sweep-cleaned surfaces

The Phase 4 sweep cleaned the init SKILL of four category-SKILL names and the `question-ledger` term. This task must not regress those gains.

Run `cd /data/projects/wp-component-editor/ && rg -F "discovery-identity" .frameworks/discovery/routes/init/SKILL.md`. Expected: zero hits.

Run `cd /data/projects/wp-component-editor/ && rg -F "discovery-positioning" .frameworks/discovery/routes/init/SKILL.md`. Expected: zero hits.

Run `cd /data/projects/wp-component-editor/ && rg -F "discovery-audience" .frameworks/discovery/routes/init/SKILL.md`. Expected: zero hits.

Run `cd /data/projects/wp-component-editor/ && rg -F "discovery-messaging" .frameworks/discovery/routes/init/SKILL.md`. Expected: zero hits.

Run `cd /data/projects/wp-component-editor/ && rg -F "question-ledger" .frameworks/discovery/routes/init/SKILL.md`. Expected: zero hits.

Run `cd /data/projects/wp-component-editor/ && rg -n "^### File . of ." .frameworks/discovery/routes/init/SKILL.md`. Expected: exactly 8 lines, all matching `### File N of 8` for N in 1..8. File-N-of-M numbering must be preserved exactly.

Any non-zero hit on the four `discovery-{cat}` greps OR the `question-ledger` grep OR a File-N-of-M heading reading anything other than "of 8" is a regression — set verdict to `iterate` and capture the offending line(s).

---

## Phase P: Pattern-Parity

The deliverable is an in-place edit of an existing file. Pattern-parity checks the new additions follow the existing file's conventions.

### P1 — Step 2 list ordering

The pre-task Step 2 list was alphabetical from item 2 onward (config/, frameworks/, questions/, subjects/, templates/). The new `categories/` entry should preserve alphabetical ordering — its natural slot is item 2 (between `.context/discovery/` and `config/`), or appended as item 7 if the canonical-prepend choice was made.

Read the Step 2 list and confirm the ordering is internally consistent (either fully alphabetical with `categories/` at item 2, or alphabetical-from-item-2 with `categories/` at item 7). A mixed ordering (e.g., `categories/` inserted at item 4 between `config/` and `frameworks/`) breaks the convention.

If the ordering is mixed, flag as a Pattern-Parity finding and set verdict to `iterate`.

### P2 — Third copy operation shape parity with existing two

Read the third copy operation block (the new numbered #3 block following Questions corpus and Framework definitions). The block should mirror the existing two:

- Opens with `**N. Name** — <one-line description>.` style heading
- Includes the `Source / Destination / Mode` summary block
- Includes the `Run:` line followed by a fenced `sh` block with the `cp -r .../* .../` command
- Includes the trailing-`/*` rationale paragraph

If the third block omits any of these structural elements or restructures the content, flag as Pattern-Parity and set verdict to `iterate`.

### P3 — Success report shape parity

The pre-task success-report code block followed a specific shape: opening sentence, two-blank-line, prose summary paragraph, two-blank-line, three labeled lists (`Directories:`, `Inline scaffolds:`, `Copied:`).

Read the post-edit success report. Confirm the three labeled lists are still present, the `Copied:` list now has three entries (instead of two), the `Directories:` list still wraps appropriately, and the leading prose paragraph reflects the updated directory count and the categories copy.

If the shape has drifted (e.g., the labeled-list style was replaced with bullet points), flag and set verdict to `iterate`.

---

## Phase Po — Skipped

**Skip rationale (per codified nine-recurrence default-skip for praxis-framework markdown tasks)**:

1. **What the deliverable is** — surgical edits to `.frameworks/discovery/routes/init/SKILL.md`, the discovery framework's init/bootstrap SKILL.

2. **Why project-bound is the correct framing** — praxis-framework content authored AT this project FOR this project's discovery init workflow. The SKILL's CLI examples (`cp -r .frameworks/discovery/templates/categories/* .context/discovery/categories/`) reference paths in this project's own discovery framework tree; the working-directory anchors reference this project's layout.

3. **What the standard grep would surface and why those are not findings** — the deliverable contains zero project-bound identifiers (no `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `docker`, `site/web/app`). The SKILL's CLI examples reference only `.frameworks/discovery/` and `.context/discovery/` paths, which are the discovery framework's own canonical locations and are portable across projects that adopt the framework.

4. **Why running the phase anyway would be worse than skipping** — running would flood the findings list with `cp -r` and shell-command false-positives (the codified default-skip pattern across audit-route Phases 1–5 established that praxis-framework markdown tasks are project-bound by design). Alternative: implement an allowlist that effectively re-inverts the grep.

5. **Exemption claim** — this task is exempt from the `three-layered-portability-discipline` lesson per the codified default-skip precedent.

---

## Phase Q: Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes/init/SKILL.md` to see the four Edits' diffs.

2. Re-Read `.frameworks/discovery/routes/init/SKILL.md` end-to-end. Confirm:

   - **Scope containment** — Phase S1 already confirmed; if anything drifted between phases, re-flag.
   - **Internal coherence** — Step 2's directory list, Step 3's prose intro, Step 3's third copy operation, Step 4b's table, Step 4c's format-validity prose, and Step 5's success report all agree on the new shape (7 directories, 8 inline files unchanged, 3 copy operations, 4 category guidance files). If any surface disagrees, flag as a finding.
   - **Count-arithmetic consistency** — the four surfaces that count things (Step 3 prose "eight inline files", File-N-of-M headings 1..8, Step 5 success-report prose "8 scaffold files inline" and "7 directories") all agree. A drift on any of these is a High-severity finding.
   - **Step 4c format-validity prose updated** — confirm the format-validity sub-step includes a reference to the per-category guidance markdown files. If df2-5-1's generator extended the 4c prose, verify the extension reads naturally; if df2-5-1 left 4c unchanged, verify the existing prose is general enough to cover the new files implicitly (e.g., "each inline markdown file and each copied-in framework-definition and question-detail markdown file" — does "copied-in" implicitly cover categories/, or did it explicitly enumerate only frameworks and questions?). If the implicit coverage is weak, flag as a Medium-severity finding.
   - **Status-paragraph accuracy** — the success-report's leading sentence ("Created 7 directories and wrote 8 scaffold files inline plus copied 13 framework-definition files, 13 framework question corpora, and 4 per-category guidance files") must match the actual scaffolded reality. A drift is a documentation bug.
   - **Style adherence** — the prose follows the discovery framework's communication-style convention (read `.frameworks/discovery/references/communication-style.md` if you have not — prose-over-lists, sentence-level prose, no jargon).

3. **Acceptance Reasoning audit** — Read the generator handoff's Acceptance Reasoning section. Confirm each of the four acceptance criteria has a verifiable claim, the claim cites a specific Edit + a specific verification command, and the cited command's expected result matches the actual file state (re-run any command you're uncertain about). A boilerplate Acceptance Reasoning section ("all criteria met") is a finding regardless of whether the underlying file is correct.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass with no issues; Phase Po skip documented above | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Output Format

Write your verdict and findings to `handoffs/evaluator-result-{iteration}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Capture verbatim grep outputs for any failing sub-check; do not summarise error output.

After writing the result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction; do not describe what you checked or found.

## What You Do NOT Do

- Do not modify source code, the deliverable, or any project files.
- Do not interpret whether findings are important or ignorable.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output — paste it verbatim.

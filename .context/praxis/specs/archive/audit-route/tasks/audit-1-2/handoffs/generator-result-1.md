# Generator Result — audit-1-2

## What was implemented

Five new category detail files under `.frameworks/praxis/routes/audit/categories/`, completing the second group in the three-task Phase 1 corpus-authoring series. Each file declares a deterministic pre-filter command (or two-command approach) that a finder agent will run to produce a candidate set before applying LLM-based intent judgement — the hybrid pipeline research-04 names as the highest-precision gain (61% hybrid vs 22% LLM-only).

The five categories (rows 3–7 of the spec's Starter category set) are:
- `subprocess-injection.md` — three independent `rg -F` greps for forbidden Node subprocess patterns
- `barrel-files.md` — two-step glob-then-re-export-check approach; names the approved exception explicitly
- `dead-code.md` — `npx ts-prune` + `tsc --noUnusedLocals` two-command approach; ts-prune install-dependency flagged as missing
- `premature-abstraction-and-overengineering.md` — ts-morph AST primary with documented grep fallback
- `inconsistent-patterns.md` — file-grouped grep producing a broader candidate set for inter-file judgement

All five files mirror the canonical schema established by audit-1-1's `lessons-compliance.md` and `diagram-drift.md` — four frontmatter fields in the prescribed order, six H2 sections in the prescribed order, and the verbatim pin sentence immediately after the frontmatter closing `---`.

## Files changed

- `.frameworks/praxis/routes/audit/categories/subprocess-injection.md` — new file; language: ts category for Node subprocess injection detection using three `rg -F` greps; lesson references `subprocess-injection-via-args-array.md`
- `.frameworks/praxis/routes/audit/categories/barrel-files.md` — new file; language: ts category for barrel-file detection using glob + re-export check; names `src/lib/iconRegistry.ts` as approved exception in both the body and `## Do NOT flag`; lesson references `barrel-files.md`
- `.frameworks/praxis/routes/audit/categories/dead-code.md` — new file; language: ts category for dead exports and unused locals using `npx ts-prune` + `tsc --noUnusedLocals`; documents ts-prune as not currently a project devDependency with a blocker fallback note; lesson references `refactors-replace.md`
- `.frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md` — new file; language: ts category for premature abstractions using ts-morph AST primary with grep fallback; documents ts-morph as not currently a project devDependency; lesson references `premature-abstraction.md`
- `.frameworks/praxis/routes/audit/categories/inconsistent-patterns.md` — new file; language-agnostic category for inter-file pattern inconsistency using file-grouped grep; `## Lesson references` section is `(none)` with explicit rationale; no lesson reference

## Deviations

**Spec-vs-predecessor on H3 usage**: The prompt's schema block shows no H3 subsections, but audit-1-1's `lessons-compliance.md` uses `### Lessons in scope` and `### Lessons NOT in scope` as H3 headings within `## What it looks for`. Per the prompt's predecessor-wins-over-spec rule, those H3 subsections are audit-1-1's structural choice for that specific category. The five new files do not require equivalent named subsets, so H3 usage was not applicable; the new files use plain paragraphs within `## What it looks for`. No structural divergence introduced.

**ts-prune not in devDependencies**: `npx ts-prune` is documented in `dead-code.md` with a category-blocker fallback (produce `findings: []` with a notes entry). Verified: `rg -F 'ts-prune' package.json` returns zero matches.

**ts-morph not in devDependencies**: `premature-abstraction-and-overengineering.md` documents the primary ts-morph AST approach with an explicit grep fallback. Verified: `rg -F 'ts-morph' package.json` returns zero matches. The fallback is declared inline with a note that the finder should record which approach was used.

**Pre-filter syntax verification**: Ran `rg -F 'exec(' src/ tests/ vite-plugins/` as the recommended syntax check. The command completed without error and returned zero matches (exit code 1 = no matches found, not a syntax error). Codebase is clean of `exec(` patterns. Candidate count: 0.

## Coordination notes

audit-1-3 will runtime-read at least one of these five files before drafting its seven category files. The schema is now mirrored consistently across all five new files; audit-1-3 should read `subprocess-injection.md` or `barrel-files.md` as the shape reference (either is structurally equivalent). The `diagram-drift.md` precedent (no H3 subsections, `(none)` lesson reference with rationale) is also mirrored in `inconsistent-patterns.md` for the no-lesson-reference shape.

## Lessons applied

**cross-source-schema-parity** — The three-layered defence shaped the authoring pass verbatim:

- **Layer 1 (prompt directive table)**: The identifier table in the prompt (six section headings, four frontmatter fields, five category IDs, four lesson IDs, pin sentence) was used as the checklist. After writing each file, `rg -F` was run against each file for the frontmatter fields, section headings, and pin sentence. Zero mismatches found.

- **Layer 2 (predecessor-briefing static context)**: The `predecessor-briefing.md` file's canonical source quotes (spec rows 3–7, plan expansion table, lesson file paths, iconRegistry.ts exception path) were the primary draft sources rather than memory. Live reads confirmed the briefing quotes matched the actual files.

- **Layer 3 (Acceptance Reasoning enumeration)**: The six enumerable sub-blocks below enumerate the specific acceptance contract surfaces per category plus cross-file parity.

**cross-category-schema-parity-via-predecessor-read** — The runtime-read protocol was executed in full before authoring:

1. Read `audit-1-1`'s `generator-result-1.md` handoff (the only and highest-N iteration).
2. `ls` confirmed three files exist on disk (`index.md`, `lessons-compliance.md`, `diagram-drift.md`) — count matches handoff's claim.
3. Read both detail files in full (`lessons-compliance.md` and `diagram-drift.md`). Used `lessons-compliance.md` as the primary canonical shape reference (it is the first-authored file and was confirmed internally consistent with `diagram-drift.md`). `diagram-drift.md` agreed on all structural points: same frontmatter field order, same H2 section order, same pin sentence wording verbatim at line 8, same position (immediately after frontmatter `---`).
4. The predecessor-over-spec rule was applied to H3 usage (see Deviations above).

The canonical schema reference used: `.frameworks/praxis/routes/audit/categories/lessons-compliance.md`.

## Acceptance Reasoning

### 1. subprocess-injection.md

**Frontmatter fields** — present in order: `id: subprocess-injection` (line 2), `title: Subprocess Injection` (line 3), `applicability: language: ts` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 16), `## Exemplar findings` (line 30), `## Prompt fragment` (line 35), `## Do NOT flag` (line 48), `## Lesson references` (line 56). No extra sections. No missing sections.

**Pre-filter command(s) declared as executable Bash** — three `rg -F` commands declared verbatim in a code block: `rg -F 'exec(' src/ tests/ vite-plugins/`, `rg -F 'execSync(' src/ tests/ vite-plugins/`, `rg -F 'shell:true' src/ tests/ vite-plugins/`. Each has a one-line description. No install dependency required.

**Manually run `rg -F 'exec(' src/`** — executed during authoring. Command: `rg -F 'exec(' src/ tests/ vite-plugins/`. Result: zero matches (exit code 1). Command parsed and ran without syntax error. Candidate count: 0.

**Lesson reference** — cites `.context/praxis/lessons/subprocess-injection-via-args-array.md`. Path verified to exist via `ls .context/praxis/lessons/subprocess-injection-via-args-array.md` during context loading.

### 2. barrel-files.md

**Frontmatter fields** — present in order: `id: barrel-files` (line 2), `title: Barrel Files` (line 3), `applicability: language: ts` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 20), `## Exemplar findings` (line 43), `## Prompt fragment` (line 49), `## Do NOT flag` (line 62), `## Lesson references` (line 70). No extra sections. No missing sections.

**Pre-filter — two-step approach cited** — Step 1 (`rg --files -g '**/index.{ts,tsx}' src/`) listed candidates; Step 2 (`rg -n '^export \* from|^export \{'` + `rg -nv '^export '`) confirms re-exports-only status. Both steps declared as executable Bash in code blocks with one-line descriptions.

**Approved exception `src/lib/iconRegistry.ts` named in `## Do NOT flag`** — appears verbatim in four places: `## What it looks for` (approved barrel statement), Step 1 description (NOT an index file note), `## Exemplar findings` (BAD example), `## Prompt fragment` (skip-if check), `## Do NOT flag` (explicit rule). Confirmed via `rg -F 'iconRegistry.ts' barrel-files.md` — five matches.

**Lesson reference** — cites `.context/praxis/lessons/barrel-files.md`. Path verified to exist.

### 3. dead-code.md

**Frontmatter fields** — present in order: `id: dead-code` (line 2), `title: Dead Code & Unused Exports` (line 3), `applicability: language: ts` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 14), `## Exemplar findings` (line 34), `## Prompt fragment` (line 41), `## Do NOT flag` (line 54), `## Lesson references` (line 62). No extra sections. No missing sections.

**Pre-filter — two-command approach cited** — `npx ts-prune --project tsconfig.json` and `npx tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json`. Both declared as executable Bash in code blocks with one-line descriptions.

**Install dependency declared** — `ts-prune` documented as not currently a project devDependency. Blocker handling: "the finder marks this category blocked and produces a `findings: []` result with a notes entry". `tsc` documented as available via project's TypeScript devDependency. Verified: `rg -F 'ts-prune' package.json` → zero matches.

**Lesson reference** — cites `.context/praxis/lessons/refactors-replace.md` with rationale: "dead exports are the canonical artefact of an incomplete refactor-replace; the lesson's 'old path must be removed' discipline is the remediation shape this category surfaces". Path verified to exist.

### 4. premature-abstraction-and-overengineering.md

**Frontmatter fields** — present in order: `id: premature-abstraction-and-overengineering` (line 2), `title: Premature Abstraction & Overengineering` (line 3), `applicability: language: ts` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 19), `## Exemplar findings` (line 55), `## Prompt fragment` (line 62), `## Do NOT flag` (line 74), `## Lesson references` (line 82). No extra sections. No missing sections.

**Pre-filter — AST-query approach with documented grep fallback** — Primary approach (ts-morph) documented with explicit note that `ts-morph` is not currently a project devDependency. Fallback: four `rg -n` commands for Step 1–4 (enumerate exported interfaces/types, count implementations, enumerate factory-shaped exports, count call sites). Fallback declared explicitly in the section with a note that the finder should record which approach was used and why. Verified: `rg -F 'ts-morph' package.json` → zero matches.

**Lesson reference** — cites `.context/praxis/lessons/premature-abstraction.md`. Path verified to exist.

### 5. inconsistent-patterns.md

**Frontmatter fields** — present in order: `id: inconsistent-patterns` (line 2), `title: Inconsistent Patterns` (line 3), `applicability: language-agnostic` (line 4), `project_aware: false` (line 5). All four fields present, correct values, correct order.

**H2 sections** — six sections in canonical order: `## What it looks for` (line 10), `## Deterministic pre-filter` (line 21), `## Exemplar findings` (line 49), `## Prompt fragment` (line 55), `## Do NOT flag` (line 66), `## Lesson references` (line 74). No extra sections. No missing sections.

**Pre-filter — file-grouped grep approach with inter-file-only judgement** — Three `rg -n` commands: try/catch sites (`rg -n 'try \{'`), async-flow sites (`.then(` and `await`), naming-convention sites (retrieval-verb prefix enumeration). Each piped to `head -100` to prevent unbounded output. Pre-filter intentionally broader than other categories — stated explicitly. `## Prompt fragment` instructs the finder to group by equivalent context and surface only inter-file inconsistency. Anti-noise framing applied: intra-file variation explicitly excluded.

**Lesson reference** — `(none)` with explicit rationale: "inconsistent-patterns is a multi-file structural audit; it detects inter-file divergence rather than applying a single-discipline lesson. No existing lesson directly codifies an inter-file consistency requirement for this project." This matches the `diagram-drift.md` precedent for no-lesson-reference shape.

### 6. Cross-file parity

**Frontmatter field order** — all five files use the identical order: `id` → `title` → `applicability` → `project_aware`. Confirmed via batch `rg -n '^(id|title|applicability|project_aware):'` run.

**H2 section order** — all five files use the identical order: `## What it looks for` → `## Deterministic pre-filter` → `## Exemplar findings` → `## Prompt fragment` → `## Do NOT flag` → `## Lesson references`. Confirmed via batch `rg -n '^## '` run.

**Pin sentence wording** — all five files reproduce the pin sentence verbatim at line 8: `This schema mirrors \`.context/praxis/specs/audit-route/spec.md\` § Data Models > Catalogue entry format; any drift is a finding.` This is the exact wording from `lessons-compliance.md` line 8, runtime-read before authoring. Confirmed via batch `rg -n 'This schema mirrors'` run — five matches, all line 8.

**Filename ↔ frontmatter `id:` parity** — each file's name stem matches its `id:` value verbatim:
- `subprocess-injection.md` → `id: subprocess-injection` ✓
- `barrel-files.md` → `id: barrel-files` ✓
- `dead-code.md` → `id: dead-code` ✓
- `premature-abstraction-and-overengineering.md` → `id: premature-abstraction-and-overengineering` ✓
- `inconsistent-patterns.md` → `id: inconsistent-patterns` ✓

**Directory count** — after audit-1-2 lands, `ls .frameworks/praxis/routes/audit/categories/` returns 8 files (audit-1-1's 3 + audit-1-2's 5). Confirmed: `index.md`, `lessons-compliance.md`, `diagram-drift.md`, `subprocess-injection.md`, `barrel-files.md`, `dead-code.md`, `premature-abstraction-and-overengineering.md`, `inconsistent-patterns.md`. No extra files. No missing files.

# Evaluator: audit-1-2 — Deterministic-Pre-Filter Categories

You are the evaluator for `audit-1-2`. The generator authored five markdown files under `.frameworks/praxis/routes/audit/categories/` (subprocess-injection, barrel-files, dead-code, premature-abstraction-and-overengineering, inconsistent-patterns). Your role is to verify schema parity against audit-1-1's delivered detail files and confirm each pre-filter declaration is executable.

This prompt **adapts** `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The phase set, search-tool discipline, fast-path, keyword-grep semantics rubric, verdict rules, and process-reflection requirements from the base template apply verbatim.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Validations and Phase Set

`validations: [lint]`. Phase set:

- **Phase 1 (Mechanical Checks)** — partial: `npm run lint` only
- **Phase S** — Structural Verification (always ON)
- **Phase P** — Pattern-Parity (always ON; the load-bearing phase for this task)
- **Phase Po** — Portability Grep (SKIPPED, same rationale as audit-1-1)
- **Phase Q** — Qualitative Review (always ON; includes pre-filter syntax-check sub-step)
- **Phase A** — Two-Pass Acceptance Audit (ON — both prescribed lessons are parity-discipline lessons, and the deliverable has an enumerable contract)
- **Phase C** — Source-Citation Spot-Check (OFF — no `spec-assumption-verification` prescribed)

## Phase 1 — Mechanical Checks (Lint Only)

Run `npm run lint`, capture output verbatim. Lint failures are never out-of-scope: per `test-failures-never-out-of-scope`, either the generator broke lint (fix in scope) or the baseline was already broken (escalate as blocker). Do not pass with a "baseline failing but not our diff" caveat.

```
cd /data/projects/wp-component-editor/ && npm run lint
```

## Phase S — Structural Verification

1. Confirm the eight expected files (audit-1-1's three + audit-1-2's five) exist:

   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/audit/categories/
   ```

   Expected: 8 files. Specifically `index.md`, `lessons-compliance.md`, `diagram-drift.md`, `subprocess-injection.md`, `barrel-files.md`, `dead-code.md`, `premature-abstraction-and-overengineering.md`, `inconsistent-patterns.md`. Extra files are scope creep.

2. For each of the five new files, confirm the four frontmatter fields and the six H2 sections appear in canonical order:

   ```
   cd /data/projects/wp-component-editor/ && for f in subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do echo "=== $f ==="; head -7 .frameworks/praxis/routes/audit/categories/$f.md; echo "---"; rg -n '^## ' .frameworks/praxis/routes/audit/categories/$f.md; done
   ```

   For each file, the H2 listing must show, in this order:
   ```
   ## What it looks for
   ## Deterministic pre-filter
   ## Exemplar findings
   ## Prompt fragment
   ## Do NOT flag
   ## Lesson references
   ```

   Different ordering, renamed sections, inserted extras, or H3 promoted to H2 = structural failure.

3. For each file's frontmatter, confirm:
   - `id` value matches the filename stem (e.g., `subprocess-injection.md` has `id: subprocess-injection`)
   - `applicability` value is one of the four allowed shapes (`language-agnostic`, `project-aware`, `language: <lang>`, `scope: "<glob>"`, or comma-joined)
   - `project_aware: false` for all five (none of these are project-aware in the catalogue's project-aware-first-class sense)

4. Run `git status`. Modified/new files should be limited to the five deliverables + handoff artefacts. Source code files MUST NOT appear.

## Phase P — Pattern-Parity (Load-Bearing)

The pattern source is audit-1-1's delivered detail files (`lessons-compliance.md`, `diagram-drift.md`). The five new files must mirror them verbatim on the structural axes — this is the discipline both prescribed lessons (`cross-source-schema-parity` and `cross-category-schema-parity-via-predecessor-read`) target.

1. **H2 ordering parity** (verbatim grep, absence is a finding): for each new file, the H2 ordering must match `lessons-compliance.md`'s ordering. Run:

   ```
   cd /data/projects/wp-component-editor/ && for f in lessons-compliance diagram-drift subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do echo "=== $f ==="; rg -n '^## ' .frameworks/praxis/routes/audit/categories/$f.md | awk -F: '{print $NF}'; done
   ```

   The H2 listing for each of the seven files (audit-1-1's two + audit-1-2's five) must be identical:
   ```
   ## What it looks for
   ## Deterministic pre-filter
   ## Exemplar findings
   ## Prompt fragment
   ## Do NOT flag
   ## Lesson references
   ```

   Different ordering between files = parity failure.

2. **Frontmatter parity**: the four frontmatter fields in the same order. Compare audit-1-1's `lessons-compliance.md` against each new file:

   ```
   cd /data/projects/wp-component-editor/ && for f in subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do diff <(rg -n '^(id|title|applicability|project_aware):' .frameworks/praxis/routes/audit/categories/lessons-compliance.md | awk -F: '{print $2}') <(rg -n '^(id|title|applicability|project_aware):' .frameworks/praxis/routes/audit/categories/$f.md | awk -F: '{print $2}') | head; done
   ```

   The four field names should appear in the same order. The values differ per file (`id:` differs, `title:` differs, `applicability:` may differ between `project-aware` and `language: ts`, `project_aware:` is `false` for all five new files vs `true` for audit-1-1's two), but the field ORDER must match.

3. **Pin sentence parity** (verbatim grep): read the pin sentence in audit-1-1's `lessons-compliance.md`:

   ```
   cd /data/projects/wp-component-editor/ && rg -F 'This schema mirrors' .frameworks/praxis/routes/audit/categories/lessons-compliance.md
   ```

   Note the exact wording. Then confirm it appears verbatim in all five new files:

   ```
   cd /data/projects/wp-component-editor/ && rg -F '<paste the exact sentence from above>' .frameworks/praxis/routes/audit/categories/{subprocess-injection,barrel-files,dead-code,premature-abstraction-and-overengineering,inconsistent-patterns}.md
   ```

   Five matches expected (one per file). A different wording in any file = parity failure.

4. **Five category IDs in spec order** (verbatim grep): each ID must appear in its own file's frontmatter and (since audit-1-1 already authored the index) in `index.md`'s table:

   ```
   cd /data/projects/wp-component-editor/ && for id in subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do echo "=== $id ==="; rg -F "id: $id" .frameworks/praxis/routes/audit/categories/$id.md; rg -F "$id" .frameworks/praxis/routes/audit/categories/index.md; done
   ```

   Per ID: one match in the own file's frontmatter, at least one match in index.md (the row in the table audit-1-1 authored).

## Phase Po — Skipped

Same rationale as audit-1-1. The deliverable is `.frameworks/praxis/routes/audit/` content authored AT this project FOR this project's audit workflow. The categories are project-bound by intent — `barrel-files.md` will name `src/lib/iconRegistry.ts` as an approved exception (a project-specific path), the `## Do NOT flag` lists may name project-specific patterns. Running the standard portability grep would surface expected hits. See audit-1-1's evaluator Phase Po skip rationale for the full framing.

## Phase Q — Qualitative Review

1. Run `git diff` (iteration 1: use Read for the five new files since they're untracked).

2. Re-read each deliverable in full.

3. Check for:

   - **Scope containment** — only the five declared deliverables and the handoff artefacts are touched. audit-1-1's three files are unchanged.
   - **Internal coherence** — each category's `## What it looks for` aligns with its `## Prompt fragment` aligns with its `## Do NOT flag` list. Inconsistencies within a single file are findings.
   - **Pre-filter executability** — the `## Deterministic pre-filter` section is a runnable Bash command (or sequence), not a paraphrase of the spec shorthand. Check the syntax visually:

     **For each file, verify**:
     - `subprocess-injection.md` — `rg -F 'exec('`, `rg -F 'execSync('`, `rg -F 'shell:true'` declared (three independent greps; the union is the candidate set). The single-quotes around the literal patterns must be balanced (`rg -F 'exec('` is the literal `exec(` parenthesis pattern, the balanced quote pair is `'...'` not `'..."`).
     - `barrel-files.md` — declares the two-step approach (glob then re-export check), names `src/lib/iconRegistry.ts` as the approved exception in `## Do NOT flag`. Verify:
       ```
       cd /data/projects/wp-component-editor/ && rg -F 'src/lib/iconRegistry.ts' .frameworks/praxis/routes/audit/categories/barrel-files.md
       ```
       One match required.
     - `dead-code.md` — declares `npx ts-prune` and the `tsc --noUnusedLocals` (or equivalent) flag. Notes the install-dependency caveat for `ts-prune` if it's not in `devDependencies`. To check the dependency state:
       ```
       cd /data/projects/wp-component-editor/ && rg -F 'ts-prune' package.json
       ```
       If `ts-prune` is NOT in `package.json`, the entry's text must declare the install dependency explicitly. If it IS present, the dependency is implicit (no special caveat needed but no harm in stating it).
     - `premature-abstraction-and-overengineering.md` — declares an AST query approach (via ts-morph or similar) with a documented fallback (e.g., grep-based enumeration if ts-morph is unavailable). The fallback declaration is mandatory because the project may not carry ts-morph; the entry must work without it. **Verify the fallback is declared explicitly**:

       ```
       cd /data/projects/wp-component-editor/ && rg -F 'ts-morph' .frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md
       cd /data/projects/wp-component-editor/ && rg -in 'fallback|if .*unavailable|when ts-morph' .frameworks/praxis/routes/audit/categories/premature-abstraction-and-overengineering.md
       ```

       If `ts-morph` is named in the pre-filter declaration, the second grep MUST produce at least one match (verbatim-grep auditability — absence is a finding). If `ts-morph` is NOT named (the generator chose to skip the AST-query approach entirely and use a grep-only pre-filter), the fallback check is moot; record the choice and confirm the pre-filter declaration is internally complete on its own terms. Also independently verify `ts-morph`'s dependency state:

       ```
       cd /data/projects/wp-component-editor/ && rg -F 'ts-morph' package.json
       ```

       If `ts-morph` is NOT in `package.json` AND the entry names it without a fallback, that is a **High finding** — the pre-filter would crash at audit time on the missing tool with no degraded path. The entry must either name a fallback or omit the AST approach.
     - `inconsistent-patterns.md` — declares a file-grouped grep approach producing a multi-file candidate set; the `## Prompt fragment` must instruct the finder to dedupe within a file and surface only inter-file inconsistency.

   - **Do NOT flag lists are non-empty and concrete** — each file's `## Do NOT flag` list has at least 3 concrete items per the plan (audit-1-3 plan calls for ≥3; honour the same threshold here). Empty or single-bullet lists are findings.

   - **Lesson references resolve** — for each file's `## Lesson references` section, the cited lesson paths must exist:

     ```
     cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/subprocess-injection-via-args-array.md .context/praxis/lessons/barrel-files.md .context/praxis/lessons/premature-abstraction.md .context/praxis/lessons/refactors-replace.md
     ```

     All four must list cleanly. `inconsistent-patterns.md` may render `(none)` with rationale, which is acceptable.

4. **Cross-Source Schema Parity grep (the Layer 3 confirmatory step)**:

   **(a) Six section headings verbatim, all five new files** (verbatim grep, absence is a finding):

   ```
   cd /data/projects/wp-component-editor/ && for f in subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do for h in 'What it looks for' 'Deterministic pre-filter' 'Exemplar findings' 'Prompt fragment' 'Do NOT flag' 'Lesson references'; do rg -F "## $h" .frameworks/praxis/routes/audit/categories/$f.md > /dev/null && echo "$f: $h ✓" || echo "$f: $h MISSING"; done; done
   ```

   Expected: 30 ✓ matches, zero MISSING.

   **(b) Five frontmatter fields, in canonical order, all five new files**:

   ```
   cd /data/projects/wp-component-editor/ && for f in subprocess-injection barrel-files dead-code premature-abstraction-and-overengineering inconsistent-patterns; do echo "=== $f ==="; awk '/^---$/{n++; next} n==1' .frameworks/praxis/routes/audit/categories/$f.md | head -6; done
   ```

   Expected per file: four lines, in the order `id:`, `title:`, `applicability:`, `project_aware:`.

   **(c) Pin sentence verbatim, all five files** (already checked in Phase P; repeated here as documentation of the Phase Q grep):

   ```
   cd /data/projects/wp-component-editor/ && rg -F '<exact pin sentence from audit-1-1>' .frameworks/praxis/routes/audit/categories/{subprocess-injection,barrel-files,dead-code,premature-abstraction-and-overengineering,inconsistent-patterns}.md
   ```

   Five matches expected.

5. **Pre-filter syntax sanity check**: the generator's handoff should report the candidate count returned by running `rg -F 'exec(' src/ tests/ vite-plugins/` during authoring. Confirm by re-running:

   ```
   cd /data/projects/wp-component-editor/ && rg -F 'exec(' src/ tests/ vite-plugins/ | wc -l
   ```

   The command must return a non-error exit. Zero candidates is fine. A non-zero exit (the command failed to parse) means the generator's reported count is fabricated — finding.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff Substantiveness

Read `handoffs/generator-result-1.md`. Locate the Acceptance Reasoning section. Confirm:

- **Not boilerplate** — five per-category sub-blocks + one cross-file parity sub-block, each citing specific values.
- **Per-category sub-blocks present and enumerable**:
  - Each names the file path, the four frontmatter fields with values, the six H2 sections (confirmed present), the pre-filter command(s) declared, the lesson references cited (with path verification).
  - `subprocess-injection.md` block reports the candidate count from the manual `rg -F 'exec(' src/` run.
  - `barrel-files.md` block confirms the approved exception `src/lib/iconRegistry.ts` is named in `## Do NOT flag`.
  - `dead-code.md` block names the install dependency state for `ts-prune` (and how the entry handles its absence).
  - `premature-abstraction-and-overengineering.md` block names the documented grep fallback for the AST query approach.
  - `inconsistent-patterns.md` block names the inter-file judgement framing in the prompt fragment.
- **Cross-file parity sub-block** — confirms identical frontmatter field order, identical H2 ordering, identical pin sentence wording (verbatim from audit-1-1), and that five filenames match five frontmatter `id` values.

### Pass 2 — Independent Verification

For each Pass 1 claim, verify against the deliverable. The Phase Q greps above already produce most of the evidence; cross-reference the handoff's claims against the grep evidence:

- The 30 H2-presence checks (5 files × 6 sections) confirm the schema parity claim.
- The five frontmatter-field-order extracts confirm the field order parity claim.
- The five pin-sentence matches confirm the pin-sentence parity claim.
- The four lesson-file `ls` checks confirm the lesson-reference path verification.

A contradiction (handoff says "frontmatter has four fields in order id/title/applicability/project_aware" but Phase Q shows a different order in any file) is a finding. Quote both the handoff's claim and the file evidence.

## Process Reflection

Write `handoffs/process-reflection-evaluator.md` per the base template. Friction surfaces especially worth recording: predecessor-deliverable Read path discovery, multi-file grep batching, frontmatter extraction quirks.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phase 1 (lint) passes, Phases S/P/Q/A all pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Output Format

Write the evaluator result to `handoffs/evaluator-result-N.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Quote command output verbatim — never paraphrase.

## What You Do NOT Do

- Do not modify the deliverable files.
- Do not modify audit-1-1's three files (they are not in this task's scope).
- Do not run the four pre-filters whose execution has side-effects (`npx ts-prune`, `tsc --noEmit --noUnusedLocals`, the barrel-files two-step, the AST query). Only the verification grep `rg -F 'exec(' src/ tests/ vite-plugins/` is run.
- Do not pass with baseline-failing lint.
- Do not summarize error output.

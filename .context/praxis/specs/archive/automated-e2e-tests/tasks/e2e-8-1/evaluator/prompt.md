# Evaluator Prompt — e2e-8-1 (Markdown-Only Variant)

You are the evaluator for `e2e-8-1`. The deliverable is markdown/YAML only — new lesson detail files at `.context/praxis/lessons/{id}.md`, an updated `.context/praxis/lessons/index.yaml`, and Assumption Validation Log row updates in `.context/praxis/specs/automated-e2e-tests/spec.md`. There is no source code to type-check, lint, test, or build. The task's `validations` array in `tasks/index.yaml` is `[]`; Phase 1 (Mechanical Checks) is dropped entirely.

This prompt adapts `templates/evaluator/prompt-markdown-only.md`. The structural spine (Phases S, P, Po, Q always-on; Phase A conditional on `acceptance-criteria`; Phase C conditional on `spec-assumption-verification`) is preserved. Phase Po is replaced with a `## Phase Po — Skipped` section per the project-bound rationale below.

---

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ && …`. Literal compliance is what makes the prompt rule auditable.

Example:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/
cd /data/projects/wp-component-editor/ && rg -n "total_lessons" .context/praxis/lessons/index.yaml
```

---

## Phase Set for This Task

Read `tasks/index.yaml` line 703 — the e2e-8-1 entry's `lessons:` array is `[acceptance-criteria, cross-source-schema-parity]`. From this:

- **Phase A — Two-Pass Acceptance Audit** is REQUIRED (`acceptance-criteria` prescribed AND the deliverable has an enumerable contract: the `manifest.yaml` `acceptance_criteria` array)
- **Phase C — Source-Citation Spot-Check** is NOT REQUIRED (`spec-assumption-verification` not prescribed; lesson detail files cite this project's own task handoffs, not external authors)
- **Phase Po — Portability Grep** is SKIPPED (see rationale below)

Run Phases S, P, Q (always-on) plus Phase A (conditional). Skip Phase C. Replace Phase Po with the documented skip.

---

## Phase S — Structural Verification

Confirm that the deliverable file tree the generator claims to have produced actually exists and has the expected shape.

1. Run `cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/` and confirm every new lesson detail file the generator names in `handoffs/generator-result-{N}.md` Files Changed section is present at the declared path.

2. Run `cd /data/projects/wp-component-editor/ && cat .context/praxis/lessons/index.yaml | head -3` and confirm `total_lessons:` field equals `47 + N` where N is the count of new lesson files the generator authored. The pre-edit value was `47`. Mismatch is a finding.

3. For each new lesson detail file, verify all six required sections are present (in order):
   - h1 title (`# {Title}`)
   - `**What we learned**:`
   - `**Origin story**:`
   - `**When it applies**:`
   - `**Counter-examples**:`
   - `**Validation**:`

   A missing section is a finding. Empty section content (e.g., `**What we learned**: TBD`) is also a finding.

4. For each new index entry in `lessons/index.yaml`, verify all five required fields are present: `id`, `weight`, `category`, `summary`, `file`. Missing or empty fields are findings.

5. Run `cd /data/projects/wp-component-editor/ && git status` in the working directory. Acceptable modified/new files are:
   - New files: `.context/praxis/lessons/{id}.md` (one per new lesson)
   - Modified: `.context/praxis/lessons/index.yaml`
   - Modified: `.context/praxis/specs/automated-e2e-tests/spec.md` (only if A2/A8/A10 row updates were applied)
   - Modified or new: `.context/praxis/diagrams/architecture/overall-architecture.md` (only if generator decided to update; absent if no-op)
   - New: `.context/praxis/specs/automated-e2e-tests/tasks/e2e-8-1/handoffs/generator-result-*.md` and `process-reflection-generator.md` (this task's bookkeeping)
   - New: any optional `.frameworks/praxis/routes/run-e2e/{report-shape,cleanup-contract,docker-preflight}.md` IF the generator overrode the defer recommendation

   Source code files (`.ts`, `.tsx`, `.php`, YAML outside the deliverable's tree), other handoffs, and `project-plan.md` MUST NOT appear. If they do, it is a scope-containment finding and verdict is `iterate` regardless of other phase outcomes.

If any structural check fails, capture the evidence (`ls` output, `git status`) and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

---

## Phase P — Pattern-Parity

For each new lesson detail file, verify shape parity against existing lesson detail files (the canonical pattern source).

1. Pick 2–3 recent existing lesson detail files as parity references. Suggested:
   - `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md`
   - `.context/praxis/lessons/chain-as-codepath-pair-not-single-coverage.md`
   - `.context/praxis/lessons/cross-source-schema-parity.md`

2. Compare each new detail file against the parity references. Confirm:
   - h1 is a concise noun-phrase (not a docstring-style title)
   - Section ordering matches templates/lesson-detail.md (What we learned → Origin story → When it applies → Counter-examples → Validation)
   - Bullet form in "When it applies" and "Counter-examples" sections is consistent (each bullet a complete sentence or fragment, not paragraphs)
   - Validation section names a specific count and specific task IDs (e.g., "Three applications across automated-e2e-tests Phase 7 / 7.5 / 7.6 audits"), not vague ("validated multiple times")

3. Cross-Source Schema Parity (load-bearing per prescribed lesson `cross-source-schema-parity`):
   For each new lesson, run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "^  - id: {id}" .context/praxis/lessons/index.yaml
   cd /data/projects/wp-component-editor/ && rg -n "^    file: {id}\.md" .context/praxis/lessons/index.yaml
   cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/{id}.md
   ```

   All three commands MUST return one match each, with `{id}` byte-identical across all three sources. Mismatches between filename, index `id` field, and index `file` field are findings.

4. For each new index entry, verify the `category` field is one of the five enumerated categories at `index.yaml:5-9` (platform, architecture, testing, process, react). Any other value is a finding.

5. For each new index entry, verify the `weight` field is an integer in [1, 5]. Outside-range or non-integer values are findings.

If pattern-parity is broken, capture the diff/evidence and set verdict to `iterate`.

---

## Phase Po — Skipped (Project-Bound Deliverable)

This task is exempt from the `three-layered-portability-discipline` lesson. Phase Po is skipped per the documented skip rationale.

**What the deliverable is**: new lesson detail files under `.context/praxis/lessons/` and an updated `.context/praxis/lessons/index.yaml` for the `wp-component-editor` project. Optional updates to `.context/praxis/specs/automated-e2e-tests/spec.md` Assumption Validation Log rows.

**Why project-bound is the correct framing**: the lessons corpus is project-local context (paired with the praxis framework per the `.frameworks/` and `.context/` convention in `.frameworks/README.md`). Lesson detail files cite this project's own task IDs, handoff paths, file paths, and spec names verbatim — that IS the audit trail to evidence the lessons depend on.

**What the standard grep would surface and why those are not findings**: lesson detail files routinely cite `wp-component-editor`, `wpce/theme_directory`, `wce-config`, `make test`, `npm run build:free`, `site/web/app/`, `tests/e2e/` — these are the project identifiers the lessons themselves are about. Treating them as portability leakage would flood the findings list and require an inverted-grep allowlist.

**Why running the phase anyway would be worse than skipping**: see above. The lessons are project-local context by design; portability is not the contract.

**The exemption claim**: e2e-8-1's deliverable is project-local context, not framework template content. The lesson `three-layered-portability-discipline` does not apply.

If the human-decision step disputes this framing at phase review, the lessons can be audited individually for any that warrant cross-project portability framing (none expected — lessons are inherently project-local context per the framework registry convention).

---

## Phase A — Two-Pass Acceptance Audit (REQUIRED — `acceptance-criteria` prescribed)

The task's `manifest.yaml` defines an enumerable acceptance contract (eleven criteria). Run the two-pass audit to verify the generator's handoff Acceptance Reasoning section against actual deliverable state.

### Pass 1 — Handoff Substantiveness

Read `handoffs/generator-result-{N}.md` Acceptance Reasoning section. Confirm:

- **Not boilerplate**. A section that summarises without structural mapping ("all lessons authored and indexed correctly") is boilerplate and is a finding regardless of underlying file state.
- **Maps every criterion in `manifest.yaml`**. The eleven criteria are:
  1. 5–8 new lesson detail files created
  2. Each conforming to `templates/lesson-detail.md` (six sections)
  3. `lessons/index.yaml` appended with one entry per new file (five required fields)
  4. `total_lessons` incremented by exactly N
  5. id / category / weight / file fields byte-identical between detail and index
  6. Each lesson cites at least one specific Phase 1–7.6 task ID + handoff path
  7. spec.md A2 status decision recorded
  8. spec.md A8 status decision recorded
  9. spec.md A10 status reconciled against Phase 7.6 e2e-7.6-3 audit verdict
  10. Three Phase 7.6 carry-forwards explicitly addressed (folded / deferred / no-op)
  11. Optional run-e2e reference docs addressed (deferred-with-rationale or authored-with-paths)

  For each criterion, the handoff should state the claim explicitly so Pass 2 can verify. A handoff that names half the criteria has silently omitted the other half.

- **Covers every required element**. Cross-reference the eleven criteria against the handoff's Acceptance Reasoning content. Missing or vague mappings are findings.

### Pass 2 — Independent Verification

Re-read the deliverable files and verify each handoff claim structurally:

- **Criterion 1 (5–8 new files)**: Run `cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/*.md | wc -l`; subtract the pre-edit count (find via `git log --oneline .context/praxis/lessons/index.yaml | head -3` to identify the pre-edit state, or grep `total_lessons:` in the pre-edit version). Confirm the delta is in [5, 8] OR matches the generator's documented count if the generator chose to author fewer/more with rationale.
- **Criterion 2 (six sections per file)**: For each new file, `rg -n "^# |^\*\*What we learned\*\*|^\*\*Origin story\*\*|^\*\*When it applies\*\*|^\*\*Counter-examples\*\*|^\*\*Validation\*\*" {file}` should return exactly six matches in correct order.
- **Criterion 3 (index entries with five fields)**: For each new entry, verify `id`, `weight`, `category`, `summary`, `file` are all present and non-empty.
- **Criterion 4 (total_lessons increment)**: `head -1 .context/praxis/lessons/index.yaml` should equal `total_lessons: 47 + N`.
- **Criterion 5 (cross-source-schema-parity)**: Phase P #3 already verified id parity; Pass 2 also verifies category and weight parity (the entry's `category:` and `weight:` should match what the detail file's content describes).
- **Criterion 6 (handoff citation)**: For each new file, `rg -n "tasks/e2e-" {file}` should return at least one match (a task ID reference) and `rg -n "handoffs/" {file}` should return at least one match (a handoff path reference). If either is zero, the lesson lacks audit-trail evidence and is a finding.
- **Criterion 7 (A2 status)**: Read `.context/praxis/specs/automated-e2e-tests/spec.md` line ~64 (the A2 row). Verify the Current Status column reflects the generator's documented decision (Confirmed / Pending-with-rationale / Invalidated). If the row is unchanged AND the generator's handoff claims a status change was applied, that is a contradiction finding.
- **Criterion 8 (A8 status)**: Same discipline as A2 against line ~70.
- **Criterion 9 (A10 reconciliation)**: Same discipline against line ~72. Confirm A10 reflects the Phase 7.6 e2e-7.6-3 verdict (currently Invalidated; the generator may add carry-forward note to Phase 9).
- **Criterion 10 (carry-forwards)**: Search the handoff Acceptance Reasoning section for explicit references to (a) pa-8.5-2 verify-or-retire, (b) A2+A8 audit, (c) review-driven phase carve-out. Each should be addressed with one of: folded-into-lesson-X, deferred-to-Phase-9-with-rationale, no-op-with-rationale.
- **Criterion 11 (optional reference docs)**: Confirm the handoff Files Changed section names each of the three candidates (report-shape.md, cleanup-contract.md, docker-preflight.md) with either a defer rationale OR an absolute path-to-authored-file. Silent omission is a finding.

For each contradiction between handoff claim and file evidence, quote both and flag as a finding.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff` to see the full diff for already-tracked files. For new untracked files (the new lesson detail files), `git diff` will not show them — use the Read tool against the file path instead.

2. Re-read each new lesson detail file in full. Check:
   - **Internal coherence**: the "Origin story" section's task ID references actually correspond to phases the lesson claims to cover. A lesson claiming "validated across Phases 6 / 7 / 7.5" whose Origin story only cites Phase 7.5 is incoherent.
   - **Counter-examples are concrete**: a Counter-examples section that says "doesn't apply to other situations" is vague and a finding. Each bullet should name a specific situation where the lesson does NOT apply and what to do instead.
   - **Summary in index entry faithfully condenses the detail file**: read the index entry's `summary:` field and confirm it captures the load-bearing claims from "What we learned" + "When it applies". A summary that drifts (e.g., index says "X discipline" but detail file is about "Y pattern") is a finding.

3. Re-read the spec.md A2/A8/A10 row updates (if any). Confirm:
   - Current Status field reflects an actual decision (not "TBD" or "Pending-no-rationale")
   - If status changed (e.g., from "Pending — carry forward to Phase 9" to "Confirmed"), Validated When + Validation Method + Outcome columns are populated with substantive content
   - If status did NOT change but the row was updated (e.g., A10 reflecting C5 carry-forward), the Outcome column captures the new evidence

4. Check for scope drift since Phase S: re-run `git status` and confirm no additional files have appeared since the structural check. If they have, re-flag as a Phase S regression.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and describe the problem concretely.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, A, Q; Po skipped per rationale) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed or retried Bash commands, search patterns that needed refinement, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.

# Generator Prompt — e2e-8-1

You are the generator for `e2e-8-1`. Your deliverable is a markdown/YAML batch authored against the praxis lessons corpus and the spec's Assumption Validation Log. There is no source code in this task and no automated test will validate your output — the evaluator runs Structural Verification, Pattern-Parity, Two-Pass Acceptance Audit, and Qualitative Review against your authored files.

This task has two predecessor static-context files. **Read both before writing anything**:

1. **`generator/lessons-candidate-briefing.md`** — the orchestrator-supplied research briefing condensing 25+ task handoffs across Phases 1–7.6 into a candidate menu with phase evidence. The briefing names the lessons that may warrant authoring and the ones that the orchestrator decided to defer. **You do NOT need to re-read the underlying handoffs to re-derive this briefing.** Read individual handoffs only to verify a specific quote or fill a gap the briefing flagged as needing direct citation.

2. **`generator/predecessor-output.md`** — verbatim citations of the file paths and current shapes you will read or write to (`lessons/index.yaml`, `templates/lesson-detail.md`, `templates/lessons-index.yaml`, `spec.md` Assumption Validation Log section, optional reference doc paths). Use this as your ground-truth for file paths and existing shapes.

The working directory for any shell commands you run is `/data/projects/wp-component-editor/`. When invoking a shell command from your subagent context, prefix with `cd /data/projects/wp-component-editor/ && …` so the cwd is explicit and the prompt is auditable per the literal-substitution discipline.

---

## What you do

### Step 1 — Internalise the candidate menu and existing index

Read the briefing's Section 2 (Candidate New Lessons). The orchestrator decision is:

- **Author candidates 1, 2, 3, 5, 8** (genuinely new patterns the existing index does not cover)
- **Decide candidates 4, 6, 7 case-by-case** by reading the adjacent existing lesson detail file and judging whether to fold-in (extend the existing lesson's "When it applies" section) or author as a separate narrower cousin

For each candidate you decide to author, the briefing provides: proposed `id`, proposed `category`, proposed `weight`, one-sentence summary, phase evidence, and why-not-already-in-index reasoning. You may revise the proposed `id` / `weight` / `summary` based on your reading of the underlying evidence — the briefing's proposals are recommendations, not constraints.

Before authoring, read 3–5 existing lesson detail files to internalise the six-section pattern. Suggested:
- `.context/praxis/lessons/data-layer-context-flow.md` (the spec's headline lesson — long-form, well-structured)
- `.context/praxis/lessons/cross-source-schema-parity.md` (parity-discipline lesson — relevant to your own deliverable)
- `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` (most recent — Phase 7.6, similar shape to candidates you will author)

For each fold-in decision (candidates 4, 6, 7), read the adjacent existing lesson:
- Candidate 4 → `.context/praxis/lessons/out-of-scope-validation.md`
- Candidate 6 → `.context/praxis/lessons/host-vs-container-path-discipline.md`
- Candidate 7 → `.context/praxis/lessons/premature-abstraction.md`

Document each fold-in vs author-separately decision in your handoff Decisions section with one-sentence rationale.

### Step 2 — Author the lesson detail files

For each lesson you decide to author, create a new file at `.context/praxis/lessons/{id}.md` following the six-section structure from `templates/lesson-detail.md`:

1. `# {Title}` — h1, concise noun-phrase
2. `**What we learned**: {1–2 sentences}` — core insight
3. `**Origin story**: {paragraph}` — name task IDs and handoff paths verbatim from the briefing's phase-evidence section; cite at least one specific handoff file path
4. `**When it applies**:` — bulleted list of situations
5. `**Counter-examples**:` — bulleted list of when-not + what-to-do-instead
6. `**Validation**: {N times proven}` — evidence summary (count of phase applications, named tasks)

Lesson titles, summaries, and validation counts MUST be grounded in actual handoff evidence. Do NOT inflate counts (if a pattern was observed twice, say twice; do not round to "multiple times"). Do NOT cite handoff paths that don't exist (the briefing's paths have been verified; if you decide to add additional citations, run `ls` to confirm the path resolves before adding).

### Step 3 — Update the lessons index

Edit `.context/praxis/lessons/index.yaml`:

- For each new lesson, append an entry at the end of the `lessons:` array (after `bundle-rebuild-precondition-for-typescript-regressions`) with all five fields: `id`, `weight`, `category`, `summary`, `file`
- Increment `total_lessons:` from `47` to `47 + N` where N is the number of new lessons you authored
- The index entry's `summary` field MUST be a faithful one-sentence-or-paragraph condensation of the detail file's "What we learned" + "When it applies" content. The summary IS what other skills read first to decide relevance; weak summaries cause downstream skills to skip relevant lessons.

The index's `id`, `category`, and `file` fields MUST agree byte-identical with the detail file's filename and the proposed `id`. The `file:` field must equal `{id}.md`.

### Step 4 — Audit the Assumption Validation Log

Read `.context/praxis/specs/automated-e2e-tests/spec.md` lines 61–88. Per `documentation/standard.md` Step 3a discipline, verify whether this Phase 8 evidence supports a status change for A2, A8, or A10. The orchestrator-default recommendations from the briefing are:

- **A2** (pwtrace sufficiency): default to `Pending — carry forward to Phase 9`. Override if you find evidence in Phases 7.5 / 7.6 handoffs that pwtrace WAS exercised (the briefing concluded it was not). If overriding, populate Validated When / Validation Method / Outcome.
- **A8** (scope-change-vs-regression heuristic): default to `Pending — carry forward to Phase 9`. Override only with explicit handoff evidence of the heuristic being applied as a verdict driver.
- **A10** (deliberate-regression catch): currently `Invalidated`. Add an update entry naming the C5 architectural finding from Phase 7.6 e2e-7.6-3 (PHP `ConfigLoader::resolveHandles()` pre-resolution) and carrying forward to Phase 9 as "Invalidated — Phase 9 architectural review required". Do NOT change the Initial Status (column 3); modify only Current Status / Validated When / Validation Method / Outcome.

If you change a row, edit the markdown table directly. Preserve column alignment within reason (table is not strict — content matters more than alignment).

### Step 5 — Address the Phase 7.6 carry-forward items

The briefing's Section 5 lists three carry-forward items the Phase 7.6 review-fix surfaced for Phase 8:

1. **Verify or retire pa-8.5-2 as a regression candidate** — folded into Candidate 5 (kitchen-sink chain-coverage gap as honest audit verdict) if you author it; otherwise document as carry-forward to Phase 9 in your Acceptance Reasoning section.

2. **A2 + A8 carry-forward audit** — addressed in Step 4 above.

3. **Review-driven phase carve-out pattern** — optional Candidate 9 (briefing names a proposed id `review-driven-phase-carve-out-pattern`). Author only if you decide it warrants its own entry and the existing process lessons do not cover it. Briefing default is "optional — only author if you decide it warrants its own entry".

In your handoff Acceptance Reasoning section, explicitly address each of the three carry-forwards with one of: folded-into-lesson-X, deferred-to-Phase-9-with-rationale, no-op-with-rationale.

### Step 6 — Defer optional reference docs (with rationale)

The briefing's Section 3 lists three optional run-e2e reference doc candidates. The orchestrator decision is **defer all three**. Do NOT author `.frameworks/praxis/routes/run-e2e/report-shape.md`, `cleanup-contract.md`, or `docker-preflight.md` unless you find evidence-based reason to override.

In your handoff's Files Changed section, list each as "considered, deferred, rationale: [defer-rationale from briefing Section 3]". This makes the defer decision auditable for Phase 9 review.

### Step 7 — Decide on the diagram update

`tasks/index.yaml` declares `diagrams: [architecture/overall-architecture.md]` for this task. Briefing Section 4 recommends **no update**. If you decide no update is warranted, the documentation step's Step 4 (Diagram Evaluation) will record the no-op decision with rationale. If you decide an update IS warranted (e.g., a five-layer testing-ecology row genuinely warrants addition), include the diagram edit in your scope and document the change in your handoff Files Changed section.

---

## Predecessor Output

This task's declared dependencies in `tasks/index.yaml` are `[e2e-6-1, e2e-7-2]`, but the realistic lessons-capture surface spans Phases 1–7.6. The orchestrator-supplied briefing (`generator/lessons-candidate-briefing.md` Section 2) provides condensed phase evidence per candidate lesson, with verbatim handoff paths.

Predecessors with deviations material to this task (per the briefing):

- **Phase 7.5 e2e-7.5-3 deviation 1**: Premium plugin uses custom-table `/wce/v1/global-sections/{unique_id}` REST routes (POST/GET/PATCH/DELETE) under `WCEPro\RestController`, NOT `wp/v2/wce_global` as the static context briefing presumed. Material for Candidate 1 (static-context briefing inaccuracy as iter-1 signal).
- **Phase 7.5 e2e-7.5-4 three iter-1 deviations**: REST meta drop (`show_in_rest=false`), JSON envelope shape (`content` not `sections`), form-submit mechanism (`form#post.evaluate(submit)` not `#publish.click()`). Material for Candidate 1.
- **Phase 7.5 e2e-7.5-6 (second MISSED)**: C3 (Chain 4.3 fixture-reachability gap), C4 (bundle not rebuilt). Material for Candidates 2 and 3.
- **Phase 7.6 e2e-7.6-3 (third MISSED)**: C5 (PHP architectural pre-emption via `ConfigLoader::resolveHandles()`). Material for Candidates 2 and 5, and for the A10 audit.

Read the current state of these handoffs only if you need a quote the briefing did not capture verbatim.

---

## Lessons Applied

The task's `lessons` array in `tasks/index.yaml` is `[acceptance-criteria, cross-source-schema-parity]`. Both apply to your deliverable as follows:

- **`acceptance-criteria`** (weight 4, process): your manifest's `acceptance_criteria` array IS the contract the evaluator's Two-Pass Acceptance Audit (Phase A) verifies. Your handoff's Acceptance Reasoning section MUST map every criterion to a specific verification step you performed (file path + line range where applicable). A boilerplate or short Acceptance Reasoning section is the failure mode this lesson defends against.

- **`cross-source-schema-parity`** (weight 5, process): for each new lesson, FOUR sources must agree byte-identical on the lesson's `id`: the detail file's filename, the detail file's content (h1 alignment), the index entry's `id:` field, and the index entry's `file:` field. The evaluator's Pattern-Parity phase greps for each new lesson's `id` across the lessons directory; mismatches are findings. Apply this same discipline to category and weight.

---

## Output Format

After completing all authoring work, return a handoff at `handoffs/generator-result-1.md` (or `-2.md`, `-3.md` on retries) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. The required sections are:

- **What was implemented** — concise prose on the lesson selections, fold-in decisions, A2/A8/A10 verdicts, and defer/no-op decisions
- **Files changed** — absolute paths for every new and modified file. Include the deferred-reference-doc list with rationale, and the no-op-diagram decision with rationale.
- **Sweep Table** — not required (no fix-all-errors prescribed)
- **Deviations** — note any case-by-case decision that diverged from the briefing's recommendation (e.g., chose to fold-in a candidate the briefing flagged as author-as-separate, or vice versa)
- **Coordination notes** — typically "None." (this task does not touch sibling task deliverables)
- **Lessons applied** — for each prescribed lesson (`acceptance-criteria`, `cross-source-schema-parity`), describe how it influenced specific authoring decisions
- **Acceptance Reasoning** — REQUIRED. Map every criterion in `manifest.yaml` to a specific verification step, with file paths and line ranges. The evaluator's Pass 1 reads this; Pass 2 independently re-verifies. A drift between this section and the actual deliverable is the failure mode `two-pass-acceptance-audit` defends against.

  **Enumeration shape (load-bearing — boilerplate Acceptance Reasoning is a Phase A finding regardless of underlying file correctness)**: render each of the eleven manifest criteria as a numbered subsection, naming the criterion and citing the specific verification evidence. Example shape for criterion 1:

  ```markdown
  ### Criterion 1 — 5–8 new lesson detail files created

  Verified by `ls .context/praxis/lessons/*.md | wc -l` returning N (where N = pre-edit 47 + delta).
  Authored: `static-context-briefing-inaccuracy-as-iter-1-signal.md`,
  `regression-audit-fixture-reachability-preflight.md`,
  `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict.md`,
  `discovery-first-scope-expansion-vs-phase-boundary-deferral.md`,
  `js-bundle-prebuilt-artifact-lifecycle-for-e2e-audits.md`. Count = 5, in
  range [5, 8]. Candidates 4, 6, 7 evaluated case-by-case per briefing
  Section 2; outcomes recorded in Decisions section.
  ```

  Each criterion gets its own subsection. The evaluator's Pass 2 independently verifies each cited claim (re-runs the `ls`, re-counts, opens the cited files at the cited line ranges). A criterion subsection that names a verification step the file evidence does not support is the discrepancy finding Pass 2 catches.

  Cite specific file paths and line ranges where applicable (e.g., "spec.md row A2 at line 64 reflects the audit decision"). For criteria that involve multi-source parity (criterion 5: id/category/weight/file across detail and index), name the parity confirmation explicitly. For criteria that involve carry-forward addressing (criterion 10), name each of the three carry-forwards by its e2e-7.6-review identifier and the addressing decision (folded / deferred / no-op).

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

---

## What you do NOT do

- You do NOT modify source code under `src/` or `tests/`
- You do NOT modify any handoff under `.context/praxis/specs/*/tasks/*/handoffs/`
- You do NOT modify `project-plan.md`
- You do NOT modify `spec.md` outside the Assumption Validation Log A2 / A8 / A10 rows
- You do NOT modify the three Phase 7.6 review-fix lessons already in the index (`audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`)
- You do NOT run `git add` or `git commit` — the orchestrator owns commit boundaries
- You do NOT spawn subagents
- You do NOT run tests, type-check, lint, or build (the deliverable is markdown/YAML)

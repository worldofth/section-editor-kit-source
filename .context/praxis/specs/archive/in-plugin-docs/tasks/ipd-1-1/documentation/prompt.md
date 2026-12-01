# Documentation: Doc-Link Substrate (ipd-1-1)

You are the documentation step for `ipd-1-1` in the `in-plugin-docs` spec. The generator has implemented the doc-link substrate and the evaluator has assessed it. You record what happened; you do not modify source, run tests, or run git commands (the orchestrator commits after you return).

Follow `.context/praxis/templates/documentation/deviation.md` as your governing template. This task was authored with the deviation variant because a verification-driven divergence is expected — the `fieldTypeAnchor` `#{type}` anchor scheme is provisional and the generator was asked to record its disposition. Treat the generator's handoff as authoritative on what deviated.

Spec path: `.context/praxis/specs/in-plugin-docs`. Task id: `ipd-1-1`. Working directory: `/data/projects/wp-component-editor/`.

## What to do

1. **Write the progress session** `.md` to `.context/praxis/specs/in-plugin-docs/progress/session-{NNN}.md` (next number = `last_session + 1`, zero-padded to 3 digits). Read `progress/index.yaml` for `last_session`. Ground the entry in `git status` and `git diff --stat`. Use the deviation session format: a `### Deviations from Plan` section and a `### Disposition Shifts` section. Write as flowing prose (see `.frameworks/praxis/references/communication-style.md`).

   The likely deviation to record: the `fieldTypeAnchor` anchor-scheme disposition (whether the built catalogue exposes per-type `#{type}` anchors or only category headings, what the generator decided, and that the spec's review trigger re-verifies post docs-voice-rewrite). Also record any slug the generator corrected against the live `astro.config.mjs`, and any `DocsLinks` method added beyond the authored set. If the generator reports no deviation, record "no deviation" and proceed.

2. **Include a `### Lessons Applied` section.** Name every load-bearing lesson the code actually applied, with a one-line evidence pointer each — the prescribed ones (`wp-cross-plugin-hook-contract`: duplicate `version_compare` left intact, both version constants bumped in lockstep; `verify-framework-specifics-against-installed-source` + `spec-assumption-verification`: slugs/anchor verified against live `astro.config.mjs`) AND the universals that were load-bearing (`premium-suite-default-test`, `test-failures-never-out-of-scope`, `agent-git-discipline`). Do not omit a universal on the assumption it is implied.

3. **Update the progress index** (`progress/index.yaml`): increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` (or the plain implementation type if the generator reported no deviation) and `lessons_applied`. Write the `.md` first, then edit the index.

4. **Update the task index** (`tasks/index.yaml`): set `ipd-1-1` `status` from `overall_status`; on failure increment `failure_count` and set `last_failure_reason`, on pass clear it. Update top-level `current_phase` (only raise it, never lower) and recompute `next_task` per the priority order (retry candidates with `failure_count < 3` → next pending task whose dependencies are all passed/superseded → `null`). After this task passes, the next pending task by phase-then-position is the phase-1 review `ipd-1-review` (its dependency `ipd-1-1` is now satisfied). Note phase-1 completion in your output if all phase-1 non-review tasks are done.

5. **Assumption Validation Log audit** — read `spec.md` and confirm the `Assumption Validation Log` section (plain substring `rg -n 'Assumption Validation Log' spec.md`; the heading is level-3 `###`). It carries rows A1–A5. Walk them: this substrate task produces partial grounding for A1 ("docs-site slugs provisional; renames absorbed by the `DocsLinks` registry in one place") — the registry now exists and centralises every slug, and the slugs were verified against the live source. Record the honest disposition: if the evidence is partial (the registry centralises renames but the docs-voice rewrite has already landed so slugs are settled), edit the `Validated When` / `Validation Method` / `Outcome` cells to record the grounded evidence and decide whether A1 flips to `Confirmed` or stays `Pending` with partial evidence — do not overclaim. A4 (premium version-gate sufficiency) is exercised by the bump but its self-deactivation proof is a manual reality-test, not this task's automated gate; note it as reviewed, likely staying `Pending`. State the per-row disposition in your documentation-result handoff even where no row's status changes.

6. **Record the deviation** in both the task entry's `deviations` array and `meta.deviation_tracking` in `tasks/index.yaml`, per the deviation template's canonical entry shape and field semantics (`pre_approved`, `budget_counted`). The `fieldTypeAnchor` disposition, if the generator handled it as a verification-driven divergence rather than a plan departure, is most naturally a `pre_approved: true, budget_counted: false` entry (the plan named it as an expected verify-at-authoring gotcha, not a runtime scope change). Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check afterwards and confirm `ipd-1-1` is not in the output if you recorded any deviation.

7. **Diagrams**: `ipd-1-1`'s `diagrams` array is empty — skip the diagram step. (The plan floats an optional `architecture/doc-link-substrate.md` flowchart but marks it likely over-documentation and leaves it to your discretion; a one-file PHP substrate does not warrant a new diagram, so do not create one unless the generator's handoff argues otherwise.)

8. **Commit message**: craft a `[ipd-1-1]: feat - ...` message (flowing-prose body noting the substrate pieces and the anchor-scheme disposition). Leave the `Co-Authored-By:` line as the literal placeholder `{orchestrator will substitute}`.

9. **Process reflection**: write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output

Return your results using the documentation result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, including the session path, final task status, top-level index fields updated, the commit message, and the Assumption Log audit disposition.

# Task Creation Result — far-5-1

## Task overview

far-5-1 ("Validate init against empty context/praxis target (evaluator-first pipeline)") is the sole implementation task in Phase 5 of the `frameworks-and-routes` spec. It validates the init route authored in Phase 4 by running it against an empty `context/praxis/` target and auditing the produced filesystem tree against the seed-set manifest. Dependencies are far-4-1 (the init SKILL.md) and far-4-2 (the routes.md entry — exercised indirectly, since this task does not execute routing).

The task exists because init is the first piece of framework infrastructure that produces real filesystem output. Phase 4 reviewed SKILL.md as prose; Phase 5 executes it and confirms the prose translates to correct reality. The spec explicitly names three acceptance prongs: the scaffold is complete and correct (all 11 directories, all 13 files with canonical content), re-invocation refuses gracefully, and wipe-and-regenerate produces byte-identical output. If any prong fails, the generator fixes init — not the output. If all three pass on iteration 1, the generator is skipped entirely and the evaluator's produced `context/praxis/` tree is the Phase 5 artefact, persisting for Phase 6 to populate.

The evaluator-first pipeline is the plan's explicit prescription here. The plan reads: "Evaluator-first pipeline — the assessment drives any remediation rather than starting from a code-change intention. If init works correctly, the generator step is a no-op." This shape is unusual in the spec (far-1-1, far-2-1, far-3-1, far-4-1 all used the standard pipeline) but matches Phase 8 (end-to-end validation), which will also be evaluator-first.

## Template catalogue patterns referenced

Base pipeline: `templates/base/evaluator-first-pipeline.yaml`. The three-step shape (evaluator → conditional generator → documentation) matches Phase 5's intent exactly. The orchestrator's verdict-gated generator skip is the mechanism that makes "clean init → generator no-op" work.

The three step prompts each involve substantial adaptation from their catalogue sources:

- **evaluator/prompt.md** is the load-bearing prompt and the heaviest adaptation in this folder. The base template's three-phase structure (mechanical checks → browser testing → qualitative review) does not fit — this task has no mechanical checks to run (no type-check, lint, test, or build), no browser scenarios, and the "qualitative review" layer is replaced by a six-phase domain-specific audit. The adaptation preserves the base template's verdict rules, out-of-scope-validation discipline, error-capture verbatim rule, and process reflection instructions, but substitutes the execution body entirely. The six phases are: Phase A pristine-state pre-flight (refuse if `context/praxis/` pre-exists, scope-contain `.claude/` and `frameworks/`), Phase B execute init (read SKILL.md end-to-end, perform the 11 creates and 13 writes per SKILL.md's Steps 1–4), Phase C structural audit (directory listing, file listing against the expected 13, inline-content spot-check, YAML/JSON parse validity), Phase D idempotence test (snapshot + re-invoke Step 1 + diff), Phase E wipe-and-regen fidelity (wipe, re-run B, diff), and Phase F project-agnostic grep plus scope containment. The two-pass acceptance-criteria audit from `composition-diagram.md`'s guidance is embedded explicitly, mapping each acceptance prong to its verifying phase.

- **generator/prompt.md** is a lighter adaptation of `generator/general.md`. The base template's general coding guidance is preserved, but the scope is aggressively narrowed: the generator fixes ONLY `frameworks/praxis/routes/init/SKILL.md` based on evaluator findings, never patches the produced `context/praxis/` output by hand (plan's Phase 5 Gotcha: "keep generator scope here strictly to init itself, not to adjusting the produced scaffold by hand — that would mask init bugs"), and wipes `context/praxis/` before handing off so the evaluator's next iteration starts clean. The "read evaluator findings → diagnose root cause → targeted edit → sweep for related defects → wipe → validate → handoff" shape is specific to this task's evaluator-first remediation loop.

- **documentation/prompt.md** adapts `documentation/standard.md` with a note about the evaluator-first shape: the session narrative distinguishes "evaluator passed on iteration 1, generator skipped, scaffold is evaluator's Phase B output" from "generator ran for N iterations, final scaffold is from the iteration-N evaluator Phase B". Everything else (index updates, commit message, process reflection) follows the standard template closely. The deviation variant was considered but rejected — a clean evaluator-first run is the expected happy path, not a deviation.

The evaluator's embedded reference to the seed-set manifest at `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md` is a runtime-read pointer rather than a duplicated static-context file. Duplication would risk drift; the manifest is already the canonical contract and is in-spec. The evaluator prompt directs the evaluator to read it at runtime.

No new catalogue pattern is proposed from this task alone, but the six-phase evaluator-first assessment shape (pristine guard → execute → structural audit against a reference contract → idempotence → wipe-regen fidelity → portability grep) is a candidate for codification if Phase 8 uses a similar shape. If it does, the phase-review for Phase 8 may propose a `generator/filesystem-scaffold-assessment.md` catalogue entry capturing the pattern.

## Validations rationale

The `validations` array is empty (`[]`).

- `type-check`: no TypeScript files touched. Empty array is correct.
- `lint`: no TypeScript files touched. Empty array is correct.
- `test`: no React/unit tests affected. Empty array is correct.
- `build`: no bundle changes. Empty array is correct.
- `php-test`: no PHP files. Empty array is correct.
- `browser`: init produces filesystem scaffolding, not UI. Empty array is correct. The plan explicitly states "No browser testing (init is filesystem scaffolding, not UI)".

The evaluator's structural / idempotence / fidelity / portability audit replaces the mechanical-checks phase. These are not named validation commands in `.claude/config/commands.json` — they are intrinsic to this task's domain. An empty validations array here matches the pattern of every other Phase 1–4 task (far-1-1 through far-4-2 all have `validations: []`).

## Prompt design choices

The evaluator prompt is optimised for disciplined execution of a unusual role — executing init while also assessing it. The key tensions the prompt addresses:

**Actor-vs-auditor clarity**. The evaluator both executes init (Phase B) and audits the result (Phases C–F). Without explicit framing, the agent might conflate "I wrote the files successfully" with "init produced correct output". The prompt makes the distinction load-bearing: Phase B is the execution step that produces the test input for Phases C–F, and the audit phases treat the produced tree as an independent artefact, not as "my work". This shapes how the evaluator writes the handoff — it reports on init's correctness, not on its own correctness as an executor.

**Side-effect management**. Because the evaluator writes real files to `context/praxis/`, it risks leaving the working tree in a polluted state across iterations. The prompt addresses this through: Phase A's pristine-state guard that refuses to run if the directory pre-exists; snapshot hashes stored under `/tmp/` (explicitly outside the repository) for wipe-and-regen comparison; Phase E.5's cleanup of those snapshots; explicit no-git-add / no-git-commit discipline throughout; and iteration-2+ defensive wipe at the start of each evaluator run (the generator's prompt also wipes, belt-and-braces).

**Known manifest discrepancy (now corrected)**. The seed-set manifest's header originally read "Files to Write (12)" but the canonical file count is 13 (`commands.json` is file 13). During Phase 5 authoring the manifest header was corrected to "Files to Write (13)" so the typo no longer persists. The evaluator prompt still calls out the historical discrepancy in its Predecessor Output section for two reasons: (1) prior generator handoffs and evaluator output for far-4-1 still reference the original "(12)" wording, and (2) the defensive note makes the 13-count authoritative regardless of whether a future manifest revision re-introduces drift.

**Out-of-scope-validation discipline**. Phase 5 is a validation gate; the temptation to pass with caveats ("couldn't fully test wipe-and-regen due to filesystem permissions") is exactly the failure mode the lesson exists to prevent. The prompt makes this prominent: any block, any environment issue, any partial state is a FAIL, not a conditional pass. This is reinforced in the Verdict Rules table.

**Two-pass acceptance-criteria audit**. The evaluator is applying a lesson on itself. Pass 1 requires the handoff's Acceptance Reasoning section to map each of three prongs to the phase/check that verified it. Pass 2 requires the evaluator to re-read the filesystem after drafting the handoff and confirm the cited evidence actually exists. This is the same lesson `composition-diagram.md` prescribes for markdown/YAML deliverables, adapted for a filesystem deliverable.

The generator prompt is optimised for narrow, surgical remediation. It deliberately forbids wide sweeps: the scope is "fix SKILL.md to pass the evaluator's findings, plus a targeted sweep for related defects in the same SKILL.md", not "audit SKILL.md broadly". The wipe-before-handoff step ensures the next evaluator iteration is meaningful — without the wipe, the evaluator would re-execute init over a stale produced tree and would conflate new init output with leftover files.

The documentation prompt is lightweight — the evaluator and generator handoffs contain the actual narrative. The documentation step's job is mechanical: session file, index updates, commit message, process reflection. The prompt's main complexity is the dual-path awareness (generator ran vs generator skipped) and the two commit-message shapes. Everything else follows `documentation/standard.md` closely.

No static context files are placed in the evaluator/, generator/, or documentation/ folders. The seed-set manifest is already in the spec folder (it lives under far-4-1/'s generator/); duplicating it here would risk drift. The evaluator prompt instructs runtime-read.

## Concerns and risks

The primary risk is that the evaluator's Phase B execution of init introduces non-determinism the evaluator does not notice. For example, if the evaluator happens to create files in a different alphabetical order on iteration 1 vs iteration 2 (after wipe-and-regen), the `diff` in Phase E.4 would be empty (both contain the same content), but a poorly-written prompt could mis-diagnose ordering as non-determinism. The prompt addresses this by specifying hash-based comparison (sha256sum of file contents, sorted), which is ordering-agnostic — content identity is all that matters. If the evaluator misinterprets this, the generator would be invoked to fix a non-bug.

A secondary risk is the evaluator treating the placeholder strings in `commands.json` (`<command to run static type checking, e.g. 'npm run type-check'>`) as a project-specific bleed hit in Phase F.1. The prompt calls this out explicitly: `npm run` inside placeholder strings is expected and allowed; `npm run` as a bare value is a finding. The phrasing guides the evaluator's grep interpretation but does not mechanise it — the agent must read the matched line in context.

A tertiary risk is scope creep by the generator on iteration 2. A well-meaning generator may read the evaluator's findings and decide "while I'm in SKILL.md I should also improve X and Y". The prompt forbids this explicitly: minimum edits, targeted sweep for related defects, no "while I'm here" improvements. Out-of-scope-validation reinforces the boundary: if a finding cannot be addressed without touching something outside SKILL.md, flag it rather than silently expand.

A less likely but consequential risk: if Phase A detects a pre-existing `context/praxis/` (e.g., from a previous aborted Phase 5 run that did not clean up), the evaluator correctly fails the iteration, but the human would need to clean up before retrying. The prompt's Iteration 2+ discipline handles this by performing a defensive `rm -rf` at the start of non-first iterations. Iteration 1 does not perform the defensive wipe — if `context/praxis/` pre-exists on iteration 1, that IS a meaningful signal (something went wrong between phase transitions) and the evaluator should surface it rather than silently cleaning it up.

The 1-hour complexity estimate matches the plan. The evaluator's work is well-bounded (13 files, 11 directories, six defined phases) and the generator is conditional — if init was well-authored in Phase 4, the generator never runs and this task collapses to evaluator + documentation.

Phase 5's pass is prerequisite for Phase 6 (populate context/praxis), where the same `context/praxis/` tree is populated with real project content. A false pass here would mask init bugs that Phase 6 would then build on top of, making the eventual fix more expensive. The two-pass acceptance audit is specifically designed to prevent that failure mode.

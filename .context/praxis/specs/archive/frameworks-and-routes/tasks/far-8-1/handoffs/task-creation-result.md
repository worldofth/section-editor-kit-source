# Task Creation Result: far-8-1

## Task overview

far-8-1 is the end-to-end validation task for Phase 8 of the frameworks-and-routes spec. It exercises the combined output of Phases 1 through 7 — the `frameworks/praxis/` tree, the 13 migrated routes plus init, the authored `routes.md` and `frameworks/README.md`, the populated `context/praxis/` tree, and the rewritten `.claude/CLAUDE.md` — as a reality test of the migration. The task has four concrete sub-exercises: run the bootstrap cycle (wipe `context/praxis/`, re-run init, verify idempotence, restore from HEAD), run the authoritative grep sweep for residual `.claude/...` paths, trace the routing chain end-to-end by evidence, and audit MEMORY.md plus archived progress sessions for slash-command decay syntax. This is the reality-test phase that either certifies the migration holds together or surfaces specific gaps for Phase 9 / the full-spec review to address. Its dependency chain names `far-7-1` but the task actually operates on the full output of Phases 1–7 (documented in the generator prompt's Predecessor Output section).

## Template catalogue patterns referenced

The advisory template in the global tasks index is `generator/general.md` and the pipeline base is the standard three-step pipeline. The composition drew from three places:

- **Structural backbone from `generator/general.md`** — kept the "default to action / read before writing / keep minimal" core, the process-reflection instruction, and the search-tool discipline. Stripped ESLint-directive verification, build-step-before-browser, round-trip-verification-checklist, fixture-isolation, synthetic-regression-tests, and cross-cutting-capability sections — none apply to a markdown/YAML surface with no runtime code.

- **Evaluator-first framing borrowed from Phase 5's far-5-1** — the plan for Phase 8 says "if all checks pass, generator is a no-op" and Phase 5 used the same pattern successfully. Rather than switching to `base/evaluator-first-pipeline.yaml`, the standard pipeline was kept and the evaluator-first semantics were expressed inside the prompts: the evaluator runs its four-sub-phase assessment first, the generator's prompt frames it as a conditional remediator, and iteration-1 with a clean evaluator output produces a no-op generator handoff. This keeps the standard-pipeline orchestrator's retry loop doing what it always does while the prompts encode the semantic inversion.

- **Departure from `evaluator/prompt.md` for the mechanical-check phase** — the standard evaluator template organises Phase 1 around type-check / lint / test / build. Phase 8 has none of those, so Phase 1 was rewritten as four task-specific sub-phases (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit). The structural scaffolding (working-directory discipline, PCRE look-around note, scope-containment check, verdict rules, process-reflection instruction) is preserved from the template; Phase 2 browser testing is stripped entirely rather than left with a "skip if not applicable" conditional because no configuration could activate it for this task.

The documentation template is `documentation/standard.md` by default; the documentation agent autonomously switches to `deviation.md` if the generator's handoff reports remediation that deviated from the evaluator's suggested scope.

## Validations rationale

The `validations` array is `[]` (empty) — the same pattern established across Phases 1–7 for migration work that touches only markdown, YAML, and configuration surfaces. Each standard validation was considered:

- `type-check` — omitted. No `.ts` or `.tsx` files are touched. `npm run type-check` exists in `.claude/config/commands.json` but is not applicable.
- `lint` — omitted. Same reason. `npm run lint` exists but is not applicable.
- `test` — omitted. No unit tests exist for markdown/YAML content. `npm run test --` exists but has no targets in this surface.
- `build` — omitted. `npm run build` exists but is irrelevant to migration validation.
- `php-test` — omitted. No PHP code is touched. `make test` exists but does not apply.
- `browser` — omitted. Phase 8 has no UI surface; the routing exercise is an evidence-based trace, not a live browser run.

Phase 8's actual checks are expressed as four sub-phases inside the evaluator prompt. Expressing them as a `validations` array is not possible because they are bespoke to this task — the commands don't live in `config/commands.json` and shouldn't (they are not reusable beyond this migration spec). The empty array is correct and honest.

## Prompt design choices

The prompt set is optimised for a conditional remediator model: the evaluator is the primary actor; the generator either does nothing or applies a tightly scoped fix. Key design choices:

- **The generator prompt embeds an explicit no-op path as the expected outcome.** Phase 8's plan frames a clean pass as the success case. The generator prompt names this first, before describing any remediation behaviour, so the implementing agent understands that "no files changed" is a correct and complete outcome — not a signal that something was missed.

- **Predecessor Output quotes the documented deviations verbatim.** The briefing surfaced four load-bearing deviations from Phase 2, 6, and 7 that would otherwise be mistaken for sweep leaks (the four `.claude/parallel-worktrees/` references in work-next, the archive preservation in completed.yaml, Phase 2's host-layer-prose preserves, Phase 7's `## Project Pointers` section). These are quoted in the generator's Predecessor Output section and referenced in the static context file's carve-out explanation, so neither the generator nor the evaluator mistakes an intentional preserve for a finding.

- **The evaluator's four sub-phases are each given a specific runbook and findings format.** Phase 1a (bootstrap) includes the mandatory restore step with exact git commands — this prevents the working-tree pollution failure mode that the scope-containment check would otherwise catch only after the fact. Phase 1b uses the authoritative `--pcre2` sweep pattern verbatim with the rationale for each exclusion family. Phase 1c documents the simulation lossiness in the output rather than hand-waving it. Phase 1d requires a classification table rather than a summary paragraph — this makes the "decay is fine for most" policy auditable rather than implicit.

- **The static context file (`generator/phase-8-expected-surface.md`) codifies the grep pattern and the seed-set shape.** Both are copy-paste-critical: a mistyped negative look-ahead silently fails on PCRE; a mistyped seed-set entry miscounts the Phase 1a diff. Embedding them in prompt prose would invite transcription errors. The file carries signal the prompt prose alone cannot.

- **`out-of-scope-validation` is applied structurally.** The generator prompt names three specific temptations (adjacent typos, sub-optimal prose in frameworks/README.md, missing cross-references) and instructs the generator either to flag them in Deviations or stay silent — not to fix them. The evaluator prompt backs this up with a scope-containment check that treats any source-file drift outside the task folder as a High finding.

- **`handoff-runtime-read` is applied to both the predecessor chain and the iteration chain.** On iteration 1 the generator re-reads far-7-1's handoff before editing shared files. On iteration 2+ the generator re-reads the prior generator-result handoffs because the previous fix may have shifted line numbers.

Context files considered and included:

- `generator/phase-8-expected-surface.md` — included. Anchor files, grep pattern, decay audit pattern, bootstrap procedure, Phase 7 surface notes. Copy-paste signal the prompt cannot carry.

Context files considered and excluded:

- `.claude/specs/frameworks-and-routes/spec.md` — excluded. The spec is accessible at a stable path and the prompt references specific sections (acceptance criteria, Phase 8 gotchas). Embedding it as static context would duplicate content and invite drift.
- `frameworks/README.md`, `frameworks/praxis/routes.md`, `frameworks/praxis/routes/init/SKILL.md`, `frameworks/praxis/routes/create-spec/SKILL.md` — excluded. These are the files the evaluator traverses; embedding them as static context would prejudice the traversal by making the evaluator read them before running the traversal exercise. The evaluator reads them during Phase 1c as part of the check itself.
- `config/commands.json` — excluded. The task's validations array is empty, so no command strings are consulted.

## Concerns and risks

The task has four risk surfaces worth surfacing:

1. **Simulation lossiness in Phase 1c.** The routing exercise is an evidence-based trace — read the chain, verify files, check the prose against the four-case protocol. This cannot prove that Claude in a fresh session will actually recognise the framework signal and traverse without asking. That proof requires real use after this spec completes. The evaluator prompt names this explicitly and requires the handoff to record the limitation. If the phase review surfaces this as a gap, the remedy is to run an actual fresh-session test in Phase 9 or as part of the full-spec review — not to inflate Phase 1c into a live exercise it cannot support.

2. **Bootstrap cycle working-tree pollution.** Phase 1a deliberately wipes `context/praxis/` and restores it from git HEAD. If the evaluator errors out mid-cycle or the restore step is incomplete, the working tree shows drift and downstream handoff commits could capture the drifted state. The evaluator prompt mandates the restore command (`git checkout HEAD -- context/praxis && git clean -fd context/praxis`) and the scope-containment check treats source drift as a hard failure. Still, a crashed subagent can leave the tree dirty between iterations — the generator prompt opens with a `git status` check and repeats the restore if drift is found before making any other change. This is defence-in-depth; if it still fails, it is a High finding the phase review will surface.

3. **Slash-command decay audit scope.** The audit scans MEMORY.md and archived progress sessions but does not scan every file that might contain prose slash-command references (CLAUDE.md was already addressed in Phase 7; active progress sessions typically do not have this pattern). If new venues for slash-command prose exist that the audit misses, the phase review will surface them. The task prompt names MEMORY.md as the primary concern because it is loaded into every session and any *rewrite* hit there is High severity.

4. **Generator template mismatch on remediation iterations.** `generator/general.md` is the advisory template but Phase 8 remediation is heterogeneous — a routing-prose refinement, a sweep-leak rewrite, an init-scaffold bug, and a decay-audit rewrite are four different fix shapes. The generator prompt handles this by categorising remediation paths explicitly and instructing the agent to apply the minimum change per finding. If the evaluator surfaces a finding that spans multiple categories (e.g., an init bug that also leaves a sweep leak), the generator applies both fixes in the same iteration — this is the same pattern `coordinated-fix.md` uses, but the task does not warrant a full coordinated-fix template because most iterations will be either no-op or a single targeted change.

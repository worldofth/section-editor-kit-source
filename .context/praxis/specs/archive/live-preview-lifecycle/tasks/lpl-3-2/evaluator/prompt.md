# Evaluator — lpl-3-2: A8 global-wrapper diagnostic (markdown-only deliverable)

You are an evaluator for a task whose deliverable is a markdown findings document plus one
Assumption Validation Log row edit. There is no source code to type-check, lint, test, or build —
the task's `validations` array in `tasks/index.yaml` is empty (`[]`); confirm this and flag if it
is not. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases
S, P, and Q run always; a task-specific Outcome-Decision Verification and a scoped
Evidence-Reproducibility check are layered in; Phase Po is skipped with the codified rationale
below; Phases C, A, E, and R are not prescribed for this task.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL commands with
`cd /data/projects/wp-component-editor/ &&` — every Bash invocation, not just the first. Once
rooted, use project-relative paths in-tree.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh config — never invoke
> `grep`/`grep -E` from Bash on the host; use the Grep tool or `rg` directly (`-F` for literal
> metacharacters; single-quote patterns containing `{`/`}`/`[`/`]`). Inside
> `docker exec … sh -c '…'` probes use the container's own `grep` — the Alpine containers have no
> `rg`.

## Phase S: Structural Verification

1. The deliverable exists at
   `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md`.
2. `git status`: the ONLY modified/new files are the deliverable, `spec.md` (the A8 row), and
   task-folder bookkeeping (handoffs, process reflections, screenshots under
   `tasks/lpl-3-2/handoffs/screenshots/`). ANY other modified or staged file — PHP, TypeScript,
   Blade, YAML, tests — is a no-fix-discipline breach and an automatic `iterate` (or `fail` on
   iteration 3), regardless of how reasonable the change looks.
3. The spec.md A8 edit is real: `git diff -- .context/praxis/specs/live-preview-lifecycle/spec.md`
   shows a non-empty hunk touching the A8 row and nothing else in the file.
4. Throwaway-fixture cleanup: the handoff names the throwaway page id (and any created
   global-section row). Verify deletion:
   `docker exec <premium-cli> wp post get <id> --url=<premium-url>` must return an error
   ("Could not find the post"). Resolve the container name via `make ps SITE=premium` first. A
   surviving throwaway page is a Critical finding (fixture-restore discipline).

## Outcome-Decision Verification (task-specific structural contract)

Read the generator's handoff at `tasks/lpl-3-2/handoffs/generator-result-{N}.md`:

1. `rg -Fn '## Outcome decision:' <handoff>` — the heading literal must be present, naming
   exactly one of A / B / C. Absence or a renamed heading ("Diagnostic outcome", "Architectural
   decision") is a finding: the dual-recording convention's structural anchor is broken.
2. Both rejected outcomes carry a one-sentence rationale each. A missing rejection is a finding.
3. The handoff's `deviations` array carries the outcome as `deviations[0]` with
   `pre_approved: true` and `budget_counted: false`. Missing flags are a finding (they corrupt
   the phase's deviation-budget signal downstream).
4. The deliverable's outcome block, the handoff heading, and the spec.md A8 row all name the SAME
   outcome, and the A8 status matches the mapping (A → `Confirmed`, B → `Refined`,
   C → `Challenged`/`Invalidated`). Any mismatch is a finding.
5. If the outcome is C: the deliverable's Recommendations section must explicitly state that the
   spec Review Trigger fires and a human scope decision is required — and the handoff must NOT
   contain a fix. Verify no fix exists via the Phase S git-status check.

## Phase P: Pattern-Parity

The deliverable follows `generator/audit.md`'s Default Deliverable Structure as adapted by the
task prompt: Header (with working-tree-at-start and fixture-isolation assertions) → Summary →
Outcome decision block (in place of the per-unit table) → Findings/evidence → Recommendations for
successor(s) → Out-of-scope observations → Git status confirmation. Missing sections (an empty
section with its heading present is fine; an absent heading is not) are findings.

## Evidence-Reproducibility Check (scoped re-execution)

The recorded outcome must be reproducible, not just plausible. Re-execute the SINGLE decisive
probe — do not re-run the whole procedure, and do not create new fixtures:

1. The throwaway page is gone (cleanup verified in Phase S), so reproduce on a minimal
   re-creation ONLY IF the deliverable's evidence is insufficient to adjudicate; prefer the
   cheaper document-grounded checks first:
   - The deliverable quotes the fragments POST request body and raw response text VERBATIM (real
     JSON, not paraphrase). A findings document whose "evidence" is narrative description without
     payloads is a finding.
   - The quoted request body's `sections[]` entry for the wrapper is consistent with the payload
     producer (`usePreview.ts` builds `templatePath: section.templatePath ?? ''`) — read the
     cited code to confirm the quoted shape is possible.
   - Screenshots exist at the cited paths under `tasks/lpl-3-2/handoffs/screenshots/`.
2. If (and only if) the documentary evidence is ambiguous or internally inconsistent: re-create
   the minimal fixture (throwaway page + global reference, per the generator prompt's setup),
   re-run the one decisive probe with the `sek-preview-payload-capture` snippet, compare against
   the recorded evidence, then DELETE your fixture and verify deletion. Your reproduction must
   match the recorded outcome letter; a divergence is a finding (quote both).

You never modify project files; a reproduction fixture on the premium site is permitted only
under step 2 and must be torn down before you finish.

## Phase Po — Skipped

Praxis-spec diagnostic deliverable authored AT this project FOR this project's spec workflow;
skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The
standard grep would surface the project's own identifiers (site domains, `make` targets, WP-CLI
container names) — expected content for a site-diagnostic findings document, not portability
leakage. Task exempt from `three-layered-portability-discipline`.

## Phase Q: Qualitative Review

1. Read the deliverable in full. Check:
   - **Categorisation integrity**: the evidence actually supports the chosen outcome's empirical
     signature as defined in `tasks/lpl-3-2/generator/architectural-question.md` (read it). An
     Outcome A claim whose own payload quote shows a `sek-preview-error` div is the failure mode
     this review exists for. The repeat-edit check (the B-vs-C discriminator) must be present in
     the evidence.
   - **Observation-before-source discipline**: the deliverable's narrative shows probes ran
     before the mechanism explanation was written (the verification-discipline contract). A
     findings document that opens with "renderFragments renders by templatePath, therefore…" and
     thin empirical evidence is a finding.
   - **Honest uncertainty**: unknown mechanics are marked as unknown, not fabricated; suspected
     source locations cite stable identifiers.
   - **No-fix language**: the Recommendations section proposes downstream action, never claims a
     fix was applied.
2. The usual dimensions: internal coherence, no dangling references, communication-style
   adherence (flowing prose, minimal lists where prose serves).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no findings | `pass` |
| Findings, iteration < 3 | `iterate` |
| Findings, iteration = 3 | `fail` |

A no-fix-discipline breach (Phase S extra files) or a fabricated/unsupported outcome
categorisation is a finding at any iteration. On iteration 3 with findings remaining, the verdict
MUST be `fail`.

Note: the outcome LETTER itself is never a finding. Outcome C with clean evidence and correct
recording is a PASSING task — the diagnostic did its job; the scope decision belongs to the human
at the phase gate. Do not iterate a task because its news is bad.

## What You Do NOT Do

Do not modify source code, project files, or the deliverable. Do not fix anything. Do not
re-litigate the outcome from source-reading alone — adjudicate on evidence. Do not run
state-changing git commands. Report observations verbatim, never summarized. Tear down any step-2
reproduction fixture before finishing.

## Process Reflection

Write
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/process-reflection-evaluator.md`
per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, per
`.context/praxis/templates/handoff/evaluator-result.md`. All mechanical-check statuses are
`not-applicable` (empty validations array). Record explicitly: the outcome letter, whether the
dual-recording convention was intact, whether the A8 row matches, and the reproducibility
disposition (document-grounded vs re-executed) — the documentation step and the phase review read
these.

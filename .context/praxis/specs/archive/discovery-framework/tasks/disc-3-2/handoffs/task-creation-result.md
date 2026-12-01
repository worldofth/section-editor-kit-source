# Task Creation Result: disc-3-2

## Task overview

disc-3-2 is the end-to-end validation of `.frameworks/discovery/routes/init/SKILL.md` — the route authored in disc-3-1. It exists because disc-3-1's evaluator assesses the SKILL.md as a document (structure, pattern parity against praxis init, portability grep, acceptance-reasoning two-pass audit) but does not actually execute the route. A SKILL.md that passes its evaluator can still fail at runtime — inline YAML may be malformed, scaffold paths may drift from the Step 4 verification paths, the copy step may target a source that disagrees with the registry. disc-3-2 closes that gap by simulating each step of init step-by-step against an empty `.context/discovery/` state and cataloguing any discrepancy between declared behaviour and observed behaviour.

The deliverable is a single findings markdown at `generator/findings.md`. The task is strictly no-fix: findings surface, the phase review (disc-3-review) routes remediation. Because `.context/discovery/` does not yet exist when this task runs, the audit must simulate init live (writing real scaffold content to real paths) and then restore the tree with `rm -rf .context/discovery/` before handoff — the discipline rhyme is "the working tree must be clean except for the deliverable and task-folder artefacts".

## Template catalogue patterns referenced

The generator uses `generator/audit.md` because the task's deliverable is a single named markdown document and the no-fix discipline applies. The template's default deliverable structure (Header / Summary / Per-unit table / Findings / Recommendations / Out-of-scope / Git status) is used directly — the per-unit table is per-init-step (Step 1 idempotence, Step 2 directories, Step 3 inline scaffolds, Step 3 copy, Step 4 verification, Step 5 success report). The template's mutation-restore discipline applies directly because the audit does create `.context/discovery/` mid-flight — the procedure's Step 4 is explicit about `rm -rf .context/discovery/` before handoff.

A paired runbook `generator/audit-procedure.md` accompanies the audit prompt. This follows the `audit-procedure-template.md` catalogue pattern: the prompt sets the discipline (no fixes, scope containment, restore before handoff); the procedure file gives the step-by-step simulation runbook. Splitting prompt from procedure keeps the prompt at an intent level while the procedure stays at an execution level.

The evaluator uses `evaluator/prompt-markdown-only.md` because the task's `validations` array is empty and the deliverable is markdown. Phases S, P, Po, Q always-on; no Phase A (`acceptance-criteria` not prescribed); no Phase C (`spec-assumption-verification` not prescribed). Phase S is the critical phase — it verifies the no-fix discipline held by checking `git status` for any file outside the allowed set.

The documentation uses `documentation/standard.md`. The commit-message language distinguishes this task's audit role from disc-3-1's authoring role (`chore - Audit init route` rather than `feat - Author init route`).

Template approach: **adapting**. audit.md is the structural spine with a paired procedure file; prompt-markdown-only.md is adapted by adding a CRITICAL S.2 sub-phase dedicated to no-fix discipline verification.

## Validations rationale

`validations: []` — the deliverable is markdown and no automated runtime check applies.

- `type-check` — not applicable (no TypeScript)
- `lint` — no markdown lint configured
- `test` — no test would exercise an audit findings document
- `build` — not applicable
- `browser` — not applicable

The evaluator's Phase S (with its S.2 no-fix discipline sub-phase), Phase P (audit-structure parity), Phase Po (portability grep with relaxed policy for header citations), and Phase Q (finding specificity, severity calibration, actionability of recommendations) collectively provide the assurance that a mechanical-check array would provide for a code task.

## Prompt design choices

The generator prompt is optimised for an auditor who will simulate a praxis-shaped init route step-by-step and produce a findings document. Key design decisions:

- **Paired prompt and procedure.** The prompt names the discipline (no-fix, restore-before-handoff, specificity in findings) and directs the auditor to `generator/audit-procedure.md` for the runbook. This split is deliberate — a prompt that conflates intent with runbook becomes unreadable at the prompt level and unnavigable at the runbook level. audit-procedure-template.md is the catalogue pattern this borrows from.

- **No-fix discipline stated three times.** The prompt's opening paragraph names it. The "No-Fix Discipline" section names it again with a specific file-allowlist. The `out-of-scope-validation` lesson is called out by name in the Boundaries section. Triple-stated because the failure mode (silent patching mid-audit) is exactly what the procedure must resist, and a single mention is easy to forget once the auditor has hands-on a broken scaffold file.

- **Simulation against the live project** rather than against a tmp path. The procedure simulates init by actually creating `.context/discovery/` in the authoring project. The alternative (a tmp-path simulation) was considered; the trade-off is that tmp-path simulation would fully isolate the audit but wouldn't exercise the copy step's real paths (`.frameworks/discovery/templates/`). The procedure's Step 4 restore step (`rm -rf .context/discovery/`) closes the cleanup risk. If future audits encounter fixture-isolation concerns, this choice could be revisited.

- **Runtime-read of disc-3-1's handoffs** is explicit in the context-references file. The auditor should open disc-3-1's `generator-result-*.md` before simulating, so the Acceptance Reasoning claims can be cross-referenced against the simulation observations. A finding of the form "the handoff claims 9 inline files but the SKILL.md labels them 1-8" is high-value and requires both sources.

- **Explicit path-list** for the 6 directories, 9 inline files, 13 framework IDs. These are load-bearing invariants copied from disc-3-1's specification. If disc-3-1 produced a SKILL.md that disagrees with these invariants, the audit should flag — not the audit-procedure's invariants are wrong, but that disc-3-1's SKILL.md disagrees with the spec.

The evaluator prompt is tuned for audit-deliverable quality:

- **S.2 no-fix discipline check** is elevated to a first-class sub-phase. Missed S.2 (persistent `.context/discovery/`, modified SKILL.md) is a CRITICAL finding that forces iterate regardless of how well-formed the deliverable looks. This is the evaluator's most important job here — the audit's value is clean signal; polluted signal fails downstream.

- **Phase Po relaxed for audit deliverables.** The deliverable legitimately cites `/data/projects/wp-component-editor/` in its Header (simulation-isolation provenance). The grep runs but matches inside the header's citation are informational, not findings. Matches inside finding bodies or recommendations are findings.

- **Phase Q finding-specificity** gate. A finding like "YAML issue" is a finding about the audit's quality; a finding like "Step 3 File 6 of 9, line 12, `weight_scale` value missing outer quotes" is actionable. The evaluator enforces the specificity expectation.

Context file rationale: two static context files are provided. `context-references.md` carries the runtime-read pointers (disc-3-1 SKILL.md, disc-3-1 handoffs, Phase 2 template trees, praxis init baseline). `audit-procedure.md` carries the step-by-step runbook with exact Bash commands. Both are referenced from the prompt via the pipeline's `context:` array.

## Concerns and risks

The procedure's simulation model creates `.context/discovery/` in the authoring project's working directory. If the auditor does not run `rm -rf .context/discovery/` at the end, the tree persists and pollutes subsequent tasks (disc-3-3 reading a "post-init" state when it should be pre-init, for example). The evaluator's S.2 catches this, but the cost is an iterate-round — one class of cleanup mistake that is easy to make under deadline pressure. Future iteration of the audit-procedure template could consider a tmp-path simulation pattern that never touches the authoring project's tree, but that would complicate the copy-step simulation.

The audit's findings against disc-3-1's SKILL.md may be extensive. If disc-3-1's first iteration has a malformed inline YAML block or a wrong file count, the audit will surface it — but the audit's own deliverable quality is what this task's evaluator grades. A deep bug surfaced with thin writing ("YAML is malformed somewhere") fails here; the same bug surfaced with precise writing ("File 5, line 12, weight_scale value missing outer quotes") passes. The prompt and runbook both emphasise specificity; the evaluator's Phase Q enforces it. Risk is moderate — first-iteration audit writeups can be terse.

The copy-source surface is a transitive dependency. If `.frameworks/discovery/templates/questions/` or `.frameworks/discovery/templates/frameworks/` has fewer than 13 entries at runtime (unlikely but possible if an in-flight change broke Phase 2's seed content), the audit's Step 0 pre-flight will catch it and report a precondition finding. The audit cannot proceed with a disagreeable surface; the procedure is explicit about this.

The "restore the working tree" step relies on `rm -rf` targeting exactly `.context/discovery/`. A typo in that path (e.g., `rm -rf .context/praxis/` or `rm -rf .`) would be catastrophic. The procedure states the path explicitly and the evaluator's S.2 checks the outcome (`.context/discovery/` gone; no other unintended changes), so a typo in the cleanup command would surface as a different problem — but the risk is real and bears mentioning. Future iteration could add a pre-cleanup `git status` snapshot to the procedure for extra defense.

Generator model choice: `sonnet` rather than `opus` because the task is procedural simulation plus finding-documentation, not architectural reasoning. The procedure is explicit; sonnet should produce a well-formed deliverable on the first iteration given the prompt structure.

No blocking concerns. The task's scope is narrow, the procedure is explicit, and the evaluator's S.2 is the backstop for the one discipline failure mode that matters most.

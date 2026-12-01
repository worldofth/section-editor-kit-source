# Task Creation Result — ar-5-1

## Task overview

`ar-5-1` ("Dual-build findReferences sweep — per-finding export verdict table (audit, no edits)") is the
first task of Phase 5 (export-visibility narrowing, the scope-optional lowest-priority phase) in the
`audit-remediation` spec. Its deliverable is a single markdown verdict table classifying every export
finding the 2026-06-12-1 audit surfaced into the spec's seven-bucket taxonomy (false-reading /
tree-shaken-costless / over-scoped-type-only / value-dead / test-only-consumer / runtime-intentional-dynamic
/ vendored-keep), each row backed by dual-build evidence. No code is edited — the narrowing is a separate
downstream task (`ar-5-2`) gated behind a human review of this table, which is the spec's explicit review
trigger ("reality-test the actionable-vs-intentional split before edits land"). The task resolves
assumptions A1 (the full sweep matches the sample's ~half-actionable split) and A2 (no feature-flag
false-reading cluster beyond the flagged lazy exports) with evidence. It has no dependencies — Phase 5 is
independent of the other phases — so there is no Predecessor Output section.

## Template catalogue patterns referenced

The generator prompt adapts `generator/audit.md` (the task's advisory template and the pure-audit shape:
the deliverable IS the work product, the no-fix discipline reinforcing `out-of-scope-validation`, the
defensive-citation rule, the group-cosmetics guidance). It is paired with a task-specific
`generator/audit-procedure.md` derived from `generator/audit-procedure-template.md` with the
snapshot/mutate/restore spine **stripped** — this audit mutates nothing (it reads TS source, build-profile
YAML, feature-flag definitions, and PHP; runs LSP findReferences and rg; writes only the deliverable), so
the runbook reduces to the read → classify → record spine. The procedure file carries the multi-method
verification discipline the audit needs (the single reason the task exists as its own step): LSP
`findReferences` classified against both build profiles for TS, manual string-key grep for the dynamic
registries `findReferences` is blind to, and manual reasoning for PHP (the LSP does not cover PHP in this
project). This multi-method framing is a candidate for a future `generator/dual-build-export-audit`
catalogue pattern if a similar sweep recurs — noted here as a one-instance observation, not authored.

The evaluator adapts `evaluator/prompt-markdown-only.md` (validations `[]`): Phases S / P / Q always-on;
Phase Po skipped with documented rationale (project-internal audit findings doc, not portable framework
content); Phase A and Phase C not run (neither prescribing lesson is in the `lessons` array). It ADDS a
task-specific **Phase T — Verdict-Table Completeness & Evidence Audit** (the load-bearing phase): coverage
(every source finding has exactly one row), evidence-method-matches-artefact-class, the four Props
candidates recorded-with-evidence not skipped, no non-goal in the actionable set, and grounded A1/A2
assumption notes. The documentation step uses `documentation/deviation.md`.

## Validations rationale

The `validations` array is `[]` — correct for a read-only audit whose deliverable is a markdown table and
whose gate is the human review of that table (no code change to type-check, lint, test, or build). This
matches the spec's Testing Strategy for Phase 5 ("this is a read-only audit; the gate is review of the
table"). Because validations are empty, the markdown-only evaluator variant is used rather than the
standard `evaluator/prompt.md`. All of `type-check`, `lint`, `test`, `build`, `php-test` exist in
`config/commands.json`, but none applies to a no-edit audit — the deliverable produces no runtime artefact.

## Prompt design choices

The generator prompt is optimised against the two failure modes of a verify-then-act audit. First,
**silently patching a finding** — the prompt front-loads the no-fix discipline (`out-of-scope-validation`,
`review-fix-all-scope`) as "the point of this task," names the review gate the patch would bypass, and the
evaluator's Phase S makes any source file in `git status` a hard fail. Second, **an incomplete or
evidence-free sweep** — the prompt fixes the candidate list to the 2026-06-12-1 audit's dead-code
syntheses (a real, path-verified finding source, so the generator does not re-run a whole-codebase
discovery), requires a verdict for every finding, and demands the correct evidence method per artefact
class. The four Props candidates are called out explicitly with "record a verdict, do not assume" to stop
the generator from copying the spec's pre-classification without its own evidence line. The read-only
inputs are an annotated runtime-read list (empty `context` beyond the procedure file); all ten input paths
(`build-profiles/{free,premium}.yaml`, the three feature-flag files, `FieldRenderer.tsx`, the four ui
Props files) were path-reference-verified at task-creation time, and the finding source
(`syntheses/horizontal/dead-code.md` + per-area `verifier-dead-code.md`) was confirmed to exist. The one
static context file (`generator/audit-procedure.md`) carries genuine signal the prompt cannot: the
step-by-step multi-method runbook and the deliverable's exact section/column contract that `ar-5-2` and
`ar-5-review` depend on.

The generator is `model: opus` (ar-5-1's global `default_model`) because the classification is
reasoning-heavy — deciding false-reading vs tree-shaken vs over-scoped vs dynamic-registry across two
build profiles resolves A1/A2 and mirrors `ar-3-1`'s opus choice for the phase's hard task, not the
mechanical-removal sonnet of `ar-4-1`. The evaluator is `sonnet` (verifying table completeness and
evidence-method presence is structural, not classification reasoning); documentation is `haiku`. The
documentation step uses the deviation variant because ar-5-1 is the AVL-advancing task for A1/A2 and the
plan's Deviation Budget names the verdict table (split may diverge from the sample) as the likely
deviation source — the variant carries both the AVL-advance mechanics and the deviation-recording shape,
with a planner-anticipated `pre_approved: true, budget_counted: false` framing for the split-divergence
case.

## Concerns and risks

The principal risk is a **generator that treats findReferences as sufficient for the dynamic-registry
findings** — a symbol reached only through `LAZY_FIELD_COMPONENTS`' string keys shows zero static
references and looks `value-dead`, when it is `runtime-intentional-dynamic`. This is mitigated by the
procedure's explicit manual-string-key-grep step and the evaluator's Phase T2 (a `runtime-intentional-dynamic`
verdict must cite a grep hit, not findReferences), but it is the thing to watch: a false `value-dead`
verdict here would license `ar-5-2` to narrow a live symbol. A secondary risk is **coverage drift** — the
finding source spans a horizontal synthesis plus many per-area verifier files, so a whole area's findings
could be missed; the evaluator's Phase T1 independently re-enumerates the source to catch this. The A1/A2
outcome is genuinely unknown until the sweep runs (that is the point of the phase), so a `Refined` /
`Invalidated` verdict with a materially different split is a legitimate, expected outcome, not a defect —
the documentation and review steps are set up to record it as a planner-anticipated deviation rather than
a budget-counted one.

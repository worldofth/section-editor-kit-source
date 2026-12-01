# Task Creation Result — ffr-9-2

## Task overview

ffr-9-2 (Phase 9) is the cross-spec reconciliation and closure-disposition task. The restructure's code
shipped across Phases 1–8; ffr-9-2 closes the spec's own record. It edits four surfaces:
(1) `frontend-quality-floor-and-budgets/spec.md` — restate the Problem-Statement relationship note that
still flatly asserts "does not reopen that spec"; (2) `frontend-framework/spec.md` — reconcile the stale
non-Data-Models prose (Testing Strategy "four sources", Problem Statement/Requirements raw-Tailwind/Vite,
Review Triggers) that ffr-3-1 flagged open, plus the closure note; (3) `frontend-flow-restructure/spec.md`
— author a new `## Closure Disposition` section recording the reopen-both-closed-specs trajectory
decision, its reconciliation, and a criterion-by-criterion acceptance walk; (4) `.frameworks/frontend/routes.md`
— repoint the stale `init` catalogue entry ("the per-target directories (sitemap, wireframes, library)")
to the shipped altitude collection folders, closing the open `[ffr-8-2]` coordination note. It carries
`requires_human_review: true` and `default_model: opus` (substantive spec-prose judgement).

## Template catalogue patterns referenced

The generator adapts `generator/skill-implementation.md` (praxis spec/markdown authoring) sharpened with
the surgical Sections-to-TOUCH / Sections-NOT-to-TOUCH discipline borrowed from
`praxis-reference-or-template-authoring.md`, because the task edits four separate files each with a hard
NOT-touch region. The empty-`context[]` + annotated-runtime-read shape (the live-drifting-source variant
of skill-implementation.md) is used: the four surfaces plus `composition-model.md` are read live, with an
explicit live-files-win instruction, because a frozen snapshot of specs that other Phase-9 work touches
would drift. The evaluator adapts `evaluator/prompt-markdown-only.md` (validations `[]`); the documentation
step adapts `documentation/deviation.md`.

## Validations rationale

`validations: []`. The deliverable is four Markdown files (three spec.md + one route catalogue) with no
automated runtime check. The load-bearing evaluator phases are Phase S (Closure Disposition section
exists; the spec is still ACTIVE — a premature `active→completed` migration is a finding), Phase P (the
cross-source reconciliation: zero live stale-model residue, the "four→six sources"/"eight keys" count
reconciled consistently across all three specs, the Data Models eight-key anchor blocks byte-unchanged,
the routes.md init entry reconciled), a trajectory-audit phase (the reopen/reconciliation arc is recorded
in spec.md durable records per the prescribed lesson), and the open-coordination-note sweep. Phase Po is
skipped (project-bound spec/route content).

## Prompt design choices

The prompt is optimised for documentation honesty under a hard parity boundary. The single greatest risk
is an over-broad edit into either governing spec's Data Models eight-key anchor block (parity-locked at
ffr-3-review under `cross-source-schema-parity`, weight 5); the prompt draws the distinction repeatedly —
reconcile the prose ABOUT the schema (the "four sources" count references), never the key definitions —
and the evaluator's Phase P.4 diffs the Data Models region expecting zero hunks against the eight keys.
The Closure Disposition (3c) is the core deliverable and is shaped directly by the prescribed
`spec-trajectory-decisions-in-spec-durable-records` lesson: the reopen-both-closed-specs decision and the
quality-floor "does not reopen" promise reconciliation MUST land in the durable spec record (a Closure
Disposition subsection + the relationship restatement), not only in handoffs — the prompt names the
required contents (the trajectory decision, the reconciliation, the criterion-by-criterion acceptance
walk citing closing phases/tasks, the AVL cross-reference, the session cross-reference, the
`active→completed` deferral to ffr-final). The `cross-source-schema-parity` lesson is applied as prose-count
reconciliation discipline plus the underscored-variant anti-grep, and the count reconciliation is scoped to
**both** governing specs, not just the framework spec: a dedicated Step 3a-bis directs a full-file sweep of
the quality-floor spec's stale "four-source" assertions (~7 places at spec.md:20/42/63/72/117/121/126),
which today contradict that spec's own already-reconciled "six-source" Data Models statement (spec.md:111).
Step 3b's count-parity bullet is written so the generator does NOT treat the quality-floor spec as an
already-clean reference (it is the more-broken of the two); the authoritative anchor for the count is each
spec's own Data Models statement. Step 3b also dispositions the framework spec's history surfaces (the AVL
rows and the already-reconciled Architecture-Overview "Reopened by" region) as history-permitted, NOT
reconcile-targets, so the generator reconciles only the narrative subsections that assert the retired model
as current. Two boundaries are stated hard: the
`active→completed` migration is ffr-final's after the full-spec review (the disposition records readiness,
it does not close), and the two flow diagrams belong to ffr-9-1. No static context files were staged
because the four surfaces are read live and the one canonical shape source (`composition-model.md`) is
authoritative at run time.

## routes.md bundling decision

The `routes.md` init-entry fix was folded into ffr-9-2 (human-confirmed at task creation) rather than
ffr-9-1 or a standalone task. The open `[ffr-8-2]` coordination note explicitly deferred it "to Phase 9's
cross-spec/diagram reconciliation," and it is the same class of stale-altitude-vocabulary prose
reconciliation as the spec edits (`wireframes`/`library` → the altitude collection folders). The
documentation step flips the coordination note's token to `(closed: ffr-9-2)` after confirming the fix
landed, running the carry-forward integrity check first.

## Concerns and risks

The chief risk is the parity boundary being read as "do not touch the Data Models section at all," leaving
a stale "four sources" count in the framework spec's own Data Models prose surface — but that specific
prose is IN scope (the count reconciliation), while the eight-key definition block is not; the prompt and
the evaluator's P.2/P.4 split thread this. A second risk is a Closure Disposition that reads as a summary
rather than a durable trajectory record — the prompt enumerates the required contents and the evaluator's
trajectory-audit phase checks for the reopen/reconciliation arc specifically, flagging a summary-only
disposition as a High finding. A third is scope creep: the framework spec's stale prose spans five
subsections, and a from-scratch rewrite would be over-reach; the prompt directs targeted edits plus short
bolded "Reconciled by" notes (mirroring the existing "Reopened by" note shape) rather than wholesale
rewrites. A fourth is a premature `active→completed` migration; the boundary is stated in the prompt and
the evaluator's Phase S.3 confirms the spec is still active.

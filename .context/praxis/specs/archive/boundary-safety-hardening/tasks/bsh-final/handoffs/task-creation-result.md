# Task Creation Result — bsh-final

## Task overview

`bsh-final` is the spec-closure bookkeeping task (phase 999), the last task in
`boundary-safety-hardening`. It runs after the full-spec review (`bsh-review-full`) passes and performs two
surgical YAML edits: removing the `boundary-safety-hardening` entry from `.context/praxis/specs/active.yaml`
and appending a `completed`-shaped entry to `.context/praxis/specs/completed.yaml`. It changes no source
code and ships no production behaviour — it is the index housekeeping that marks the spec done.

## Template catalogue patterns referenced

Standard pipeline (`templates/base/standard-pipeline.yaml`): generator → evaluator → documentation. The
generator adapts `templates/generator/general.md` (the default backbone, well-suited to one-off
configuration-file edits); the evaluator adapts `templates/evaluator/prompt-markdown-only.md` (the
deliverable is YAML-only with `validations: []`); documentation adapts `templates/documentation/standard.md`
(no deviation expected for a mechanical edit).

The generator prompt follows general.md's "Static context declined for canonical project files" guidance:
`active.yaml` and `completed.yaml` are canonical, versioned, short index files, so the generator reads them
at runtime rather than from a static snapshot — a snapshot would go stale if anything else touched
`active.yaml` (notably `audit-remediation` shares the file). No static context files are staged.

## Validations rationale

The validations array is `[]`. The deliverable is two YAML index edits with no automated test, type-check,
lint, or build coverage — there is nothing mechanical to run. This drives the choice of the markdown-only
evaluator variant, whose verification burden shifts to Phase S (the active entry is gone and the
`audit-remediation` entry remains; the completed entry is well-formed valid YAML), Phase P (the completed
entry mirrors its sibling entries' shape), and Phase Q (the summary is factually grounded against
`spec.md`/`full-spec-review.md`, the path is unchanged, the YAML parses). Phase Po is skipped with a
project-bound rationale (these are the project's own praxis state files, not portable content). Phases C,
A, and R are not prescribed — no `spec-assumption-verification`, `acceptance-criteria`,
`two-pass-acceptance-audit`, or `reality_test` applies.

## Prompt design choices

The generator prompt is optimised against the two realistic failure modes of this edit: (1) removing too
much from `active.yaml` — it explicitly instructs leaving `audit-remediation` intact and keeping the
`specs:` list valid and the comment header preserved; and (2) an inaccurate or fabricated completion
summary — it directs the generator to compose the `completed.yaml` summary from the actual spec.md and
full-spec-review content it reads at runtime (the five highs + the medium named correctly, the governing
principle, the over-surfacing guardrail, the carved-out cluster handed to `audit-remediation`, and the
A1/A2/A3 AVL closure), and to keep the path at `.context/praxis/specs/boundary-safety-hardening` rather
than inventing an `archive/` path (recent specs stay in place). The evaluator's Phase Q re-reads the
summary against the source documents to catch any unsupported claim. The documentation prompt sets
`next_task: null` (every task `passed`, spec complete) and treats Step 3a (AVL audit) as a verified-
consistent no-op, since the AVL was already closed upstream by `bsh-review-full`.

## Concerns and risks

Minimal risk: a small, well-specified, mechanical two-file edit with no runtime surface and a clear
predecessor gate (it only runs once `bsh-review-full` passes). The single watch-item is summary fidelity —
a closure summary that overstates scope (e.g. claiming the carved-out `sectionPath`/`PreviewFailure`
cluster was fixed here rather than handed off) would mislead the historical record; the generator prompt
constrains the summary to the spec/review content and the evaluator's Phase Q independently checks it
against those sources.

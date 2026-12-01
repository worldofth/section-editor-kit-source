# Task Creation Result — ds-11-review

## Task overview

ds-11-review is the phase-review task closing Phase 11 ("post-closure content polish") of the
`docs-site` spec. It reviews the two standard tasks of the phase — ds-11-1 (removing the
redundant second frontend-render image on `handles-and-blade.mdx` and reconciling the manifest)
and ds-11-2 (seeded captures of the premium Mass Migration interface embedded into
`mass-migration.mdx`) — against the spec's acceptance criteria, the applied lessons, and the
review methodology. It runs the standard four-step review pipeline: an opus review producing the
three-section report, a main-thread human-decision gate, a conditional opus review-fix, and a
haiku documentation step that is the single writer of the phase's status and progress session.
On a passing outcome it closes Phase 11 and advances `next_task` to the Phase-999 full-spec
review `ds-review-full` (which depends on every phase review, including this one), with `ds-final`
closing the spec afterward.

The task exists because every phase in this spec carries a human-reviewed gate, and Phase 11 is
the last content phase before closure — the point at which the docs' last two polish items
(a redundant visual removed, the last "described but not shown" premium surface captured) are
verified before the holistic full-spec pass.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline templates, with ds-10-review as the immediate
structural precedent. `review/prompt.md` adapts `templates/review/phase-review.md`, preserving
the three-section spine and four pre-spine headers verbatim and layering the Phase-11-specific
checks as a `## Phase 11-Specific Analyses` appendix after Section 3 (the Phase-4 appendix
pattern). `review/human-decision.md` adapts `templates/review/human-decision.md`'s three
sequential decision gates verbatim. `review/review-fix.md` is a thin adapter over
`templates/review/review-fix.md`, scoped to this phase's surfaces. `documentation/prompt.md`
adapts `templates/documentation/review.md` (the review-task documentation contract). The one
substantive departure from ds-10-review is the gate scope: Phase 10 was a MIXED phase whose
review, review-fix, and documentation all listed php-test + cli-test + docs-build; Phase 11 is
DOCS-ONLY, so all three prompts are pinned to docs-build plus recorded agent-browser capture
evidence, with an explicit "there is no php-test/cli-test surface — do not invent one"
instruction to prevent the reviewer/fixer inheriting Phase 10's mixed-gate framing by
pattern-match.

## Validations rationale

`validations: []`. Review tasks carry no automated validation array of their own — the review
verifies the phase's tasks' gates (here docs-build + capture evidence) rather than running a
fresh gate. This matches every prior `ds-*-review` task in the spec and the array already
recorded in `tasks/index.yaml`. The docs-build and agent-browser evidence the review inspects
were already run by ds-11-1 and ds-11-2's own evaluators; the reviewer re-reads and verifies
that evidence per `capture-evidence-verified-not-re-run-for-asset-gates`, and the review-fix step
re-runs docs-build only if it lands a fix.

## Prompt design choices

The prompts are optimised to keep the report structurally sound while adding only the phase's
specific focus areas. `review/prompt.md` deliberately does not re-author the report scaffold —
it defers to the base template for structure (per the create-next-tasks Step-3r guidance about
preserving the three-section spine so the downstream human-decision's three gates all have
content) and confines its additions to the appendix. The Phase-11-specific appendix names four
concrete checks: the ds-11-1 dedupe correctness (embed gone, prose carries the point, PNG
preserved and still consumed by render-pipeline, manifest two-way clean), the ds-11-2 four-state
capture completeness plus non-empty-preview and product-tier discipline, the two-part
fixture-isolation contract (on-disk git-clean AND DB teardown — the part the git-status check
cannot see), and coordination-note closure. The docs-only gate scoping is repeated across all
three active prompts because the strongest failure mode for an adapted review prompt is
inheriting the predecessor's drift, and ds-10-review's mixed-gate language is exactly what a
pattern-matching reviewer would carry forward.

Context files: none. All four prompts use empty `context[]` and rely on the pipeline's `dynamic`
handoff wiring (review reads `handoffs: all` + progress; human-decision and review-fix read
`from:review`; documentation reads `all` + progress) plus the base templates named by "adapts".
The review reads the phase's task handoffs and the live diff at runtime; a static context file
would only risk staleness.

## Concerns and risks

Low risk — this is a standard phase-review over two well-scoped docs tasks, and the pipeline
shape is proven across ten prior phase reviews in this spec. The main thing to watch is the one
noted above: the reviewer or review-fixer inheriting Phase 10's mixed-gate (php-test/cli-test)
framing when Phase 11 is docs-only; all three prompts state the docs-only scope explicitly to
counter it. A second, minor risk is that the ds-11-2 review depends on the generator having
recorded adequate capture evidence (non-empty preview, two-part fixture teardown) for the
reviewer to VERIFY rather than re-run — if that evidence is thin, the reviewer should raise it as
a finding rather than attempt a re-capture, and the appendix's checks 2–3 are written to make
that the expected disposition. There is no predecessor-drift risk in the review prompt itself,
since it reads the phase's handoffs and the live files at runtime.

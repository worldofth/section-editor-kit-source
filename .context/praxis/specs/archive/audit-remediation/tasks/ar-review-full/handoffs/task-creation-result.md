# Task Creation Result — ar-review-full

## Task overview

`ar-review-full` (phase 999, "Full-spec review") is the closure review for the `audit-remediation` spec. It
is a review task using the review-pipeline shape (review → human-decision → review-fix → documentation). All
five implementation phases are complete and each has been individually phase-reviewed; this task assesses the
spec holistically — end-to-end consistency, cross-phase drift, spec fidelity, and whether the spec's central
promises (verify-then-act; every declared non-goal demonstrably untouched) held across the whole arc. Its
dependencies are the five phase-review tasks (`ar-1-review` … `ar-5-review`), all passed. It is the
penultimate task in the spec; passing it makes `ar-final` (the spec-completion admin task) dependency-ready.

## Template catalogue patterns referenced

The four prompts adapt the review-pipeline catalogue. `review/prompt.md` adapts
`templates/review/full-spec-review.md` (the holistic cross-phase variant, not `phase-review.md`) — the base
template supplies the nine holistic analysis dimensions, the severity scheme, and the Output Format scaffold;
the phase prompt injects only audit-remediation's closure focus and layers the spec-specific closure checks
as a `## Phase 999-Specific Analyses` appendix AFTER Section 3, following the structural-integrity discipline
that keeps the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue) intact for
the downstream three-gate human-decision step. The appendix pattern mirrors how `ar-5-review` layered its
`## Phase 5-Specific Analyses` — the canonical worked example in this spec. `review/human-decision.md` adapts
`templates/review/human-decision.md` (three gates intact); `review/review-fix.md` adapts
`templates/review/review-fix.md` with the human-decision-handoff-first scoping directive; `documentation/prompt.md`
adapts `templates/documentation/review.md` with `review_type: full-spec-review`.

The single most load-bearing adaptation is the explicit neutralisation of the base human-decision template's
`## Closure-Phase Sidebar: Live-Regression Closure Verification`. That sidebar fires for closure reviews of
specs containing live-site reproduction work; `audit-remediation` has none (its validation surface is Vitest
+ PHPUnit + the TS gate, no `agent-browser` DO-NOT-REVERT posts). Both `review/prompt.md` and
`review/human-decision.md` state the sidebar does not apply and instruct the reviewer/orchestrator not to
manufacture a live-verification deferral — and to treat any such deferral in the report as itself a finding.

## Validations rationale

`validations: []`. Review tasks produce a review report, not code; the review step internally runs the
project's validation gates against the spec's landed source as part of assessing HEAD (the review prompt
instructs it to run `type-check` / `lint` / `test` / `build` / `make test` where reachable and treat a red
gate at HEAD as a finding), but the review task itself has no mechanical-validation array — that matches how
every phase-review task in this spec (`ar-1-review` … `ar-5-review`) is configured.

## Prompt design choices

`review/prompt.md` is optimised for a closure read that does not re-derive the base methodology: it names the
five phases and their deliverables up front so the reviewer has the spec's shape without re-reading every
plan section, then concentrates signal on the three checks that matter most at closure for THIS spec —
verify-then-act contract fidelity, cross-phase sectionPath/`PreviewFailure` data-shape consistency, and the
two authored lessons' registration — and formalises the closure gates as five appendix items (dual-write
sweep, verify-then-act re-affirmation, non-goal preservation, AVL closure, AC re-walk). The dual-write sweep
carries the concrete expected disposition (all five canonical review docs confirmed present at task-creation
time) plus the exact shell check, so the reviewer re-runs rather than trusts. The non-goal list is
enumerated explicitly (vendored shadcn, the three `permission_callback` idioms, the two accurate comments,
`ConfigFileManager`/H3, test-only/intentional/dynamic exports, the deferred PHP-REST-error lesson) because
"every declared non-goal is demonstrably untouched" is the spec's central acceptance criterion and a bare
"check the non-goals" would under-specify it.

No static context files were staged. A full-spec review reads spec.md, project-plan.md, all task handoffs,
all progress sessions, all five phase reviews, every manifest, the lessons corpus, and the full git diff at
runtime by design — a frozen snapshot would only go stale and duplicate what the review's own context-loading
procedure already prescribes.

## Concerns and risks

The review's scope is genuinely large (thirteen tasks, twelve progress sessions, five phase reviews, a
cross-language type-hygiene surface). That breadth is inherent to a full-spec review, not a prompt weakness;
the base template's context-loading procedure is built for it, and the prompt reinforces reading the phase
reviews first so already-caught findings are not re-litigated. The main residual risk is the reviewer
re-flagging a pre-approved deviation (the A1 67%-actionable refinement in ar-5-1, or the Runner.php
`$sectionPath` parameter in ar-3-1) as a defect; the prompt mitigates this by stating that a
materially-different-from-sample AVL outcome is a correct plan-anticipated result. The PHP suite may be
unreachable in the reviewer's environment (Docker), so the prompt instructs the reviewer to say so
explicitly rather than assert a green PHP gate it did not run.

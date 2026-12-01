# Task Creation Result — ifm-4-review

## Task overview

Task `ifm-4-review` (Phase 4, 1hr) is the phase-review gate for Phase 4 of the inactive-fields-and-migrations spec. It runs after `ifm-4-1` (usePathOptions hook + PathPickerDropdown) and `ifm-4-2` (Migrations editor surface + Playwright round-trip) have both passed, performs a multi-dimensional code review with five Phase-4-specific appendices layered after the canonical three-section spine, presents a three-gate decision to the human, and (if `REQUEST_CHANGES`) executes inline remediation before closing the phase.

The review's central job is to verify that the five-touchpoint discipline (FieldType union → SectionConfigField variant → EAGER_FIELD_COMPONENTS map → ALL_KNOWN_FIELD_TYPES set → regenerated schemas) landed completely; that the AdminPages.php wiring is symmetric across the section and content-type branches (the ifm-1-4 PHP-side failure mode replicated on the React side); that the wrapper component bridging PathPickerDropdown to TextFieldProps follows the contract documented in ifm-4-2's prompt; that the Playwright spec exercises the full multi-layer assertion shape with cloned-fixture discipline; and that the schemas committed actually match what `generate:schema` would produce.

The phase closes AC-5 (the migrations editor round-trips `{from, to}` and `{from, delete}` rules into and out of YAML losslessly) and confirms (or refines) A3 (dropdown path picker UX sufficient for v1). After this review, Phase 5 (PHP runner parity) is unblocked.

## Template catalogue patterns referenced

The review pipeline mirrors the canonical four-step review-task pipeline (review → human-decision → review-fix → documentation). Each prompt adapts its base template:

- `review/prompt.md` adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) is preserved verbatim. Phase 4-specific concerns are layered as **five appendices** after Section 3 and before the final Recommendation: (A) five-touchpoint completeness audit; (B) AdminPages.php two-branch parity audit; (C) wrapper-component correctness audit; (D) Playwright multi-layer-and-fixture-isolation audit; (E) schema freshness audit. The appendix pattern follows Phase 3's four-appendix precedent and matches the canonical worked example documented in `templates/review/phase-review.md`.

- `review/human-decision.md` adapts `.context/praxis/templates/review/human-decision.md` with Phase 4-specific likely-candidate text under each of the three decision gates (e.g., the most-likely-candidate lessons are `schema-generation-invariant` weight promotion, a new "five-touchpoint registration with wrapper-component bridge" lesson, and a "two-branch wiring parity" lesson).

- `review/review-fix.md` adapts `.context/praxis/templates/review/review-fix.md`. The semantic-drift note (review-fix's old assumption that it handles scoping itself is no longer correct now that human-decision is a separate step) is included. The inline-execution-path section enumerates the Phase 4-specific fix shapes: missing touchpoints, asymmetric wiring, wrapper-shape divergences, schema drift, stale-bundle dispatches, missing Layer 2 readback, fixture-isolation violations, dnd-kit locator regressions, Radix Select breakages, AccordionContent expand-before-assert misses.

- `documentation/prompt.md` adapts `.context/praxis/templates/documentation/review.md` (the review-task variant). The Phase 4 appendix-outcomes summary in the session entry is named explicitly to prevent the documentation step from omitting it on APPROVE paths.

## Validations rationale

The task's `validations` array is `[]` (review tasks have no validations of their own — the review step IS the validation surface).

The review step itself runs validation commands (type-check, lint, test, schema freshness, build:free, make test, optionally Playwright re-dispatch) as part of the review report's "Validation Results" table. These are read-only diagnostic runs — they do not gate the task's own pass / fail (which is determined by the human-decision outcome).

If a re-review pass is triggered (the human chose REQUEST_CHANGES and the review-fix step applied changes), the review subagent re-runs the validation commands and re-reports.

## Prompt design choices

The review prompt is optimised for **five-appendix completeness verification**. Each appendix has a structured pass/fail tally that the documentation step reads to populate the session entry. The discipline is: every Phase 4-specific verification has a named appendix; an appendix with all PASS / ✓ items is the success signal; any FAIL / ✗ is a finding routed into Section 1 with explicit severity.

The three-section spine is preserved with strict wording in the prompt: "Section 2 and Section 3 must NOT be subordinated to Section 1 or collapsed into a flat numbered list." This guards against the failure mode codified in `templates/generator/react-component.md` and observed across earlier phase reviews — flattening the spine erases Decisions 2 and 3 in the human-decision step.

The human-decision prompt embeds likely Phase 4 candidates for each gate to guide the human's reasoning. The candidates are surfaced as suggestions, not prescriptions — the human's actual decisions drive the review-fix scoping.

The review-fix prompt enumerates fix shapes per likely finding type, with file-count + targeted-edit guidance, so the inline-fix path is mechanical when the human approves a remediation scope.

The documentation prompt names the appendix-outcomes summary as a non-skippable element so the audit trail captures the five-appendix tally regardless of verdict.

## Concerns and risks

**Five-touchpoint completeness is the highest-stakes verification.** A missing touchpoint produces a runtime error (the `migration-path` literal is unknown at some layer of the FieldRenderer → ConfigTransformer → JSON schema chain). The review's Appendix A is the structural safeguard; if the review reads each touchpoint by file:line and finds all PASS, the discipline held.

**Schema freshness is silent until the next type change.** The Appendix E `generate:schema → git diff` check is the only mechanism that catches a stale-schema commit. If the review skips this check, a future task that touches `SectionConfig` or `PostTypeConfig` will regenerate and produce a diff that includes BOTH that task's intended changes AND Phase 4's accidentally-omitted changes — making the regen look like Phase 4 work was reintroduced. The prompt names this risk explicitly.

**The two-branch wiring parity audit is the canonical Phase 4 regression net.** ifm-1-4 hit the exact failure mode in PHP; ifm-4-2's prompt names "both branches" three times. If the review's Appendix B finds asymmetric wiring, the prompt's redundancy was insufficient and the failure mode propagated despite the warning — the post-mortem belongs in Section 2 (lesson clarification) or Section 3 (template addition).

**Playwright multi-layer assertion shape verification cannot be deferred.** AC-5 explicitly depends on round-trip fidelity, and a Layer 1-only spec silently passes a broken round-trip. The review's Appendix D inspects the spec's source (not just the pass verdict) to confirm the layers are present. If the spec passed but the layers are missing, the verdict is REQUEST_CHANGES (or potentially BLOCK if the missing layer would have caught a real bug).

**Editor-context accessor stability is upstream of Phase 4.** The wrapper component's `useConfig()` / `useEditorState()` accessor returns whatever the editor context exposes. If the context exposes a stable reference that the editor mutates in place, the `usePathOptions([config])` memoisation silently fails — the picker shows stale options after edits. The review's Appendix C reads the context implementation; if a mutability concern surfaces, the fix is upstream (in `EditorStateContext.tsx`) and warrants a deviation rather than a wrapper-component patch. The phase reviewer flags this honestly rather than papering over.

**A3 confirmation requires evidence at scale.** The Playwright spec exercises the picker at whatever scale the test fixture provides — typically 10–40 options for typical section/content-type configs. If the test fixtures happen to be small (only 2–3 options), the spec passes but A3's UX-at-scale claim is unsupported. The review's Assumption Validation Log audit flags this if the test fixtures are too small to be evidence; the documentation step's A3 shift should reflect the actual scale tested.

**Re-review under three-iteration limit.** If REQUEST_CHANGES triggers a review-fix and the fix introduces a regression, the orchestrator's three-iteration limit (per task) may make a clean close hard. The review-fix prompt names re-review as a follow-up; the documentation step records the recommendation.

**Bundle-rebuild precondition is a procedural fix, not a code change.** If the original ifm-4-2 evaluator handoff did not include `npm run build:free` between source Edit and Playwright dispatch, the Playwright pass is unreliable. The fix is to re-run the evaluator iteration with the bundle rebuilt — NOT a code change. The review-fix prompt names this explicitly; the documentation step records it as a procedural fix in the session entry rather than counting it as a deviation.

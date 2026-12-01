# Three-outcome diagnostic framework

**What we learned**: When a bug's root cause is unknown at task-creation time, frame the diagnostic via three mutually-exclusive outcomes (A / B / C) in a static-context file (`generator/architectural-question.md`, copied from `templates/generator/three-outcome-categorisation-context.md`). The generator runs a structured diagnostic, picks one outcome with verbatim evidence, rejects the other two with one-sentence rationales, and records the choice in TWO places: (1) as a named heading `## Outcome decision: A/B/C` in the generator handoff, and (2) as `deviations[0]` with `pre_approved: true, budget_counted: false`. The evaluator reads the heading by name. Pre-approval at task-creation time means scope tradeoffs surfaced during diagnosis do not count against the phase's deviation budget — the framework keeps the budget signal clean while still giving the generator a structured way to navigate root-cause uncertainty.

**Origin story**: Phase 7.6 of inactive-fields-and-migrations introduced the three-outcome-categorisation pattern via `templates/generator/three-outcome-categorisation-context.md` (T-rec-1 promotion from ifm-7.6-review). Three consecutive successful applications followed: ifm-7.6-3 (FR-5 path-traversal verification, Outcome B selected — one runner passed and one failed; cross-source parity helper landed in both), ifm-7.7-1 (catalogue-source decision for content-type handle dropdown, Outcome C selected — new dedicated REST endpoint plus ConfigLoader method), and ifm-7.7-2 (mass-migration content-type preview zero-results diagnostic, Outcome A selected — registry/post-enumeration gap, PHP-only fix). All three honoured the dual-recording (handoff heading + `deviations[0]`) and produced clean iter-1 closures. The evaluator's architectural-decision verification step read the heading by name in each case. Phase 7.7-review's Section 2 recommended promoting the static-context template into a praxis lesson so future tasks can reference it by name rather than re-deriving the pattern from worked examples.

**When it applies**:
- The task's acceptance depends on a contract or root-cause that is unknown at task-creation time — verification or diagnosis is the load-bearing first step.
- Reading source code to derive the test/fix would invert the discipline (the verification pins the contract; the contract is not whatever the code happens to do today).
- The "right" action depends on the diagnostic result — Outcome A might mean "no production change, tests stay as regression coverage"; Outcome B might mean "fix one specific side"; Outcome C might mean "STOP and surface for human review".
- The task carries `requires_human_review: true` and the human's decision is gated on which outcome surfaces.
- The verification-first discipline ("write the assertion / run the diagnostic; observe; THEN act") would be undermined by reading source to predict the result.

**Counter-examples**:
- The task is purely additive and there is no contract to verify or root-cause to diagnose — write a normal task brief instead.
- The root-cause has already been verified in a predecessor task — point at the predecessor's outcome instead of re-running the diagnostic.
- All three outcomes converge on the same action — the categorisation has no informational content; describe the action directly.
- Only two outcomes are meaningful — use a simpler binary verification framing. Three outcomes only earn their structure when each carries a distinct action path.

**Dual-recording convention (load-bearing)**: the architectural decision MUST appear in BOTH places:

1. **As a named handoff heading**: `## Outcome decision: A` (or B / C) in the generator's result handoff. This is the structural-contract anchor that the evaluator reads by name during architectural-decision verification.
2. **As `deviations[0]` with `pre_approved: true, budget_counted: false`**: the outcome selection is a pre-approved deviation at task-creation time — it does not pollute the deviation budget signal but is still recorded for auditability.

Both records cross-reference each other. The heading is the human-readable summary; the deviations entry is the machine-readable audit-trail. Dropping either record breaks one of the two read paths (evaluator's structural verification or budget-reconciliation).

**Operational shape (the discipline)**:

- Generator runs the structured diagnostic steps named in the static-context file (typically 3-4 numbered steps that surface concrete empirical evidence).
- Generator picks one outcome and names it explicitly in the handoff under the `## Outcome decision: A / B / C` heading.
- Generator provides concrete evidence for the choice (verbatim command output, file-line references, screenshot reference).
- Generator names the two rejected outcomes with one-sentence rationale per rejection.
- Generator implements the fix scoped EXACTLY to the chosen outcome — does not opportunistically fix all three.
- Generator records the architectural decision in `deviations` as `pre_approved: true, budget_counted: false`.
- Evaluator reads the heading by name, confirms the rejected outcomes have rationales, spot-checks that the fix shape matches the chosen outcome.

**Validation**: Three consecutive successful applications across Phase 7.6 and Phase 7.7 of inactive-fields-and-migrations:

- **ifm-7.6-3** (Outcome B): Cross-source runner parity verification. Both TS and PHP runners shared a latent flat-dotted-key lookup bug; the fix landed in both runners with byte-symmetric dual-strategy helpers.
- **ifm-7.7-1** (Outcome C): Catalogue-source decision for content-type handle dropdown. Picked new dedicated `GET /wce/v1/usage/content-types-ranked` endpoint plus `ConfigLoader::getPostTypeHandles()` method.
- **ifm-7.7-2** (Outcome A): Mass-migration content-type preview zero-results. Diagnosed as registry/post-enumeration gap. PHP-only fix in `RestController::resolveWPPostTypesForContentType`.

Three consecutive clean iter-1 closures with zero budget-counted deviations across the framework's outcome decisions. The `pre_approved: true, budget_counted: false` convention is doing exactly what it was designed to do — outcome decisions don't pollute the budget signal. Promoted from static-context template to praxis lesson in ifm-7.7-review (L-rec-1, weight 4, category process).

**Weight bump 4 → 5 (lpl-3-review, human Decision 2 approved)**: live-preview-lifecycle lpl-3-2 is a clean fourth+ consecutive application (Outcome B — `renderFragments` silently drops a `__global_wrapper__` fragment via the `empty($templatePath) → continue` guard; A and C rejected with one-sentence rationales; dual-recording `## Outcome decision: B` heading + `deviations[0]` held verbatim; the B-vs-C repeat-cycle discriminator was the exact discriminating mechanism the framework prescribes). It added a genuinely new stress that scaled the framework beyond the happy path: a severe *out-of-scope* adjacent finding (the `__global_wrapper__` section-add editor-unmount crash) was correctly kept OUT of the outcome decision rather than folded into the fragment-path verdict — demonstrating the framework's causation-attribution discipline holds even when a louder, unrelated-mechanism crash is present. Weight 5 anchors it as fundamental.

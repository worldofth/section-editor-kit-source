# Three-Outcome Categorisation Context: Static-Context-File Template

This is NOT a generator prompt itself. It is a reusable shape for per-task **static context files** that gate task acceptance on verifying a contract that may or may not hold at runtime. The generator runs a structured verification sequence, categorises the outcome as A/B/C, and acts according to the pre-approved action path for the categorisation.

Copy this file into a task folder as `generator/<contract-name>.md` (or similar — `architectural-question.md` and `robustness-target.md` are the established names for the two canonical archetypes), then customise the placeholders. The file is loaded as static context for the generator step alongside the generator prompt — the prompt sets the discipline; this file pre-shapes the generator's verification path so an iter-1 → iter-2 cycle on source-driven test authoring is avoided.

## When to use this template

Use when:

- The task's acceptance depends on a contract that the codebase MAY or MAY NOT currently honour at runtime — verification is the load-bearing step before any implementation work
- Reading source code to derive the test would invert the discipline (the test pins the contract; the contract is not whatever the code happens to do today)
- The "right" action depends on the verification result — Outcome A might mean "test stays as regression coverage; no production change"; Outcome B might mean "fix the source side that fails; symmetric counterpart stays"; Outcome C might mean "STOP and surface for human review because the fix scope exceeds the task's intended size"
- The task carries `requires_human_review: true` and the human's decision is gated on which outcome surfaced
- The verification-first discipline ("write the assertion against the contract first; observe; THEN act") would be undermined by reading source to predict the result

Do NOT use when:

- The task is purely additive and there is no contract to verify (just write a normal task brief)
- The contract has already been verified in a predecessor task (point at the predecessor's outcome instead)
- All three outcomes converge on the same action (the categorisation has no informational content — just describe the action directly)
- Only two outcomes are meaningful (use a simpler binary verification framing — three outcomes only earn their structure when each carries a distinct action path)

## Composing with general.md

When the three-outcome decision **gates a normal implementation** — i.e. the task ships real production code *and* the code's shape depends on which of three outcomes surfaces — do NOT reach for a bespoke generator template. The canonical composition is:

- **Backbone**: a `generator/general.md` generator prompt (the normal implementation discipline — read the source shape, write the code, run the suite).
- **Static context**: this three-outcome file authored as `generator/<contract-name>.md` and loaded alongside the general.md prompt. It pre-shapes the verification-first path so the generator observes the empirical outcome *before* writing the outcome-scoped code, rather than reading source to predict the answer.
- **Evaluator**: `evaluator/prompt.md` plus an added **architectural-decision-verification phase** that greps the `## Outcome decision` heading by name (per Section 5's dual-recording convention), confirms the two rejected outcomes each carry a one-sentence rationale, and spot-checks that the landed fix shape matches the chosen outcome (e.g. Outcome B changed exactly one side; Outcome A added no production change; the constraint the decision protected — an A5 "no client change" boundary, a scope ceiling — actually held in the diff).

This differs from the pure-analysis-deliverable use (where the deliverable IS the categorisation and there is no implementation to gate). Here the outcome decision is a *gate on* an implementation the general.md backbone carries out. Author the two files as a pair rather than folding the three-outcome framing into the general.md prompt itself — keeping the verification-first context separate from the implementation discipline is what prevents the generator from pattern-matching the test to whatever the code happens to do today.

**Worked example**: rest-security-hardening **rsh-3-2** combined `general.md` (bound two unbatched content-type migration sweeps) with a three-outcome static-context file (paginate with a client-facing cursor = Outcome A, forces a React change → violates A5; bound work internally with an unchanged wire contract = Outcome B; escalate = Outcome C). The generator grepped the React callers live, found them single-shot, selected Outcome B, and the evaluator's architectural-decision phase-2a read the `## Outcome decision: B` heading by name and confirmed zero `.ts`/`.tsx` in the diff. Copy that shape rather than re-deriving the composition per spec.

## Required Sections

A three-outcome-categorisation static context file has FIVE required sections.

### 1. "The question" (or "The scenario")

State up-front:

- The contract whose verification is the load-bearing step ("FR-5 path-traversal contract states that both `from` and `to` paths can address nested values inside a tabs-shaped branch")
- The empirical question this task answers ("Is the FR-5 contract actually exercised end-to-end, or is it aspirational?")
- The scenario shape if it differs from the contract framing ("A real production post has `_wce_data` containing a section instance whose handle is `legacy-banner-removed`...")

This section is the load-bearing one. The generator's first read should leave them with a clear "I will write the assertion AGAINST this contract; the contract's outcome is what I am verifying, not what I am matching tests to."

### 2. The three outcomes

For each of Outcome A, B, and C, name:

- **Title** — a one-line summary ("Outcome A — Both runners pass" / "Outcome A — PHP already matches TS-side")
- **Empirical signature** — what the verification output looks like when this outcome surfaces ("Vitest passes the new cases; PHPUnit also passes them; cross-source assertion succeeds")
- **Interpretation** — what the outcome MEANS about the contract ("The gap was coverage-only; FR-5 is intact")
- **Action** — what the generator does next ("Tests stay as regression coverage; document the contract is verified")

The three outcomes should be MUTUALLY EXCLUSIVE and EXHAUSTIVE. If the outcomes overlap, narrow them; if a fourth case is plausible (e.g., "Outcome D — partial verification succeeds, partial fails"), name it explicitly even if the action collapses to "treat as Outcome B".

The canonical archetypal shapes for the three outcomes:

- **Outcome A**: Best case — the contract holds; no production change needed; tests pin the verified state as regression
- **Outcome B**: Mid case — the contract is broken on one side (one runner, one walker, one source); fix the broken side, keep the working side, keep the test as the regression net
- **Outcome C**: Worst case — the contract is fundamentally aspirational or both sides need substantive work; STOP and surface for human review because the fix scope likely exceeds the task's intended size

Tasks whose "both sides broken" outcome is genuinely within scope can collapse Outcome C into Outcome B (or extend the template to include a fourth outcome named explicitly).

### 3. "Verification discipline"

Pre-shape the generator's verification sequence so they DO NOT read source code before writing the assertion:

- **Numbered steps** — what to write first, what to run second, what to observe third, when to categorise, when to act
- **Anti-instinct callouts** — name the natural-instinct trap ("Reading the source might bias you toward 'it looks like it should work; let me match the test to what the code does' — which would defeat the point")
- **Sequence ordering** — be explicit that source-reading happens AFTER the empirical observation, not before

This section is the discipline-enforcement counterpart of section 1's framing. Section 1 names what is being verified; this section names HOW to verify it without contaminating the verification with source-pattern-matching.

### 4. "Action paths"

For each outcome, name:

- **What stays** — assertions, fixtures, regression nets that remain regardless of which side (if any) needs fixing
- **What changes** — production code edits scoped to the outcome (Outcome A: none; Outcome B: one side; Outcome C: STOP)
- **Documentation requirements** — which outcome triggers which documentation variant (`documentation/standard.md` for clean outcomes A/B vs. `documentation/deviation.md` for Outcome C escalation)
- **Test latitudes** — whether the failing assertion stays in place pre-fix (as a red regression net) or is gated on the fix landing first
- **Acceptance-criteria wording reconciliation** — when the chosen outcome (most often Outcome B) satisfies the spec's acceptance *intent* through a mechanism OTHER than the literal spec verb, the documentation step MUST record the reconciliation: name the literal criterion verb, name the true underlying criterion, and state why the delivered mechanism satisfies it. Otherwise a future auditor reads the literal verb against the diff and scores a criterion miss where none exists. Worked example (rsh-3-2): the acceptance criteria said `migrations/preview` and `apply-all` "paginate", but Outcome B bounds per-request work via *internal* chunking and exposes no client-facing cursor on the wire; the true criterion — "per-request work is bounded" — is met (the unbounded `posts_per_page => -1` fetch is gone), so the documentation recorded that an Outcome-B internal-chunk implementation is not a "paginate" miss on the strength of the literal word. Pin this reconciliation in the instance file's Outcome-B action path so the generator carries it by default rather than needing it injected via post-review.

Forecloses ambiguity at action time. The generator should be able to read the empirical result, look up the outcome, and execute the named action without re-deriving "what should I do now?".

### 5. "Outcome decision: dual-recording convention" (mandatory in every instance)

Every static-context file authored from this template MUST instruct the generator to record the chosen outcome in TWO places — the records are complementary read paths, not duplicates, and dropping either one breaks one of the consumers downstream.

The dual-recording convention:

1. **As a named handoff heading** in the generator's result handoff:

   ```
   ## Outcome decision: A
   ```

   (or `B` / `C` depending on the chosen outcome). The heading is the structural-contract anchor that the evaluator reads by name during the architectural-decision verification step. The evaluator's prompt greps for the heading literal — drop the heading or rename it (e.g., "Architectural decision" / "Diagnostic outcome") and the evaluator's verification step misses the record entirely and fails to confirm the rejected-outcomes-have-rationale check.

2. **As `deviations[0]` in the generator's handoff `deviations` array**, with explicit pre-approval flags:

   ```yaml
   deviations:
     - id: 1
       description: "Outcome A selected: [one-sentence reason]"
       pre_approved: true
       budget_counted: false
   ```

   The `pre_approved: true, budget_counted: false` pair is load-bearing: it tells the deviation-budget reconciliation step at phase-review time that the outcome selection is NOT a scope-creep deviation but a pre-approved choice surfaced by the diagnostic framework. Without the flags, the outcome would inflate the phase's `current_count`; with the flags, it stays cleanly off the budget signal while remaining auditable.

The two records cross-reference each other. The heading is the human-readable summary the reviewer sees first; the deviations entry is the machine-readable audit-trail the budget reconciliation step consumes.

Pin the convention explicitly in the static-context file — do NOT leave the generator to derive it. The instance file should include a "Decision discipline" section that names both record forms verbatim (with the exact YAML keys / heading literal) so the generator follows the canonical shape rather than re-deriving "what does the evaluator expect?". The canonical worked examples in `tasks/ifm-7.6-3/generator/architectural-question.md` and `tasks/ifm-7.7-2/generator/architectural-question.md` both pin the convention this way.

This section's framing was promoted to a lesson (`three-outcome-diagnostic-framework`, weight 4, category process) in ifm-7.7-review after three consecutive successful applications. The lesson and this template share the same dual-recording requirement; reference the lesson by name from the static-context file's Decision Discipline section so future authors see the convention's lineage.

## Optional Sections

### "What 'byte-identical' means here" (or contract-precision section)

When the verification involves cross-source byte-symmetry (e.g., parity fixtures across runners), name the precise comparator semantics:

- Which comparator is the strictest (`assertSame` is order-sensitive; `toEqual` is not)
- Which encoding asymmetries to expect (`json_encode([])` yields `[]` in JSON, not `{}`)
- Which insertion-order conventions hold (spread-then-delete produces specific key orders; assignment-by-value preserves insertion order)

Reference: `cross-source-schema-parity` lesson, "Fixture authoring under N-source strict-comparator parity" sub-discipline.

### "Contract boundaries"

When the contract has explicit edges (what IS in scope vs. what is NOT), enumerate them with ✅ / ❌ markers. Prevents scope creep during Outcome B fixes where the natural-instinct fix would widen the contract beyond what spec.md states.

Example from ifm-7.6-3's architectural-question.md:

```
- ✅ Tabs traversal supported: `tabs.<tab>.<field>` where `field` is a primitive or tabs branch
- ❌ Array-typed field traversal NOT supported: `repeater.subfield` — emit `target-is-array` failures.
  Do NOT extend the runner to descend into array-typed fields; that's outside FR-5.
```

### "Seed data shape"

When the verification requires a specific input fixture (a canonical `_wce_data` shape, a specific YAML config tree), inline the fixture verbatim. The generator writes the assertion against this exact shape; the fixture and the assertion are co-located in the static context so they cannot drift.

### "Why this matters beyond <task-id>"

When the contract's verification has consequences beyond the current task (e.g., "If outcome C surfaces, every config in the project that declares a tabs-dotted migration rule has been silently no-op since spec inception"), name the broader implications. This pre-justifies the human-review pause for Outcome C — the human understands the gravity before reading the verification output.

### "Non-assertions"

When the task's scope is bounded tightly enough that adjacent contracts are out of scope, enumerate them:

- Adjacent contracts that the verification might appear to touch but does NOT cover
- Adjacent walkers / runners / surfaces that the discipline does NOT extend to
- Pre-existing contracts that this task does NOT re-verify

Prevents Outcome B fixes from drifting into the adjacent surface and re-litigating its contract.

## Anti-Patterns

This file is NOT:

- A copy of the task prompt — that goes in the prompt or the task brief
- A generic lesson — generic lessons live in `.context/praxis/lessons/` so they apply to all tasks
- A template for the implementation — templates live in `.context/praxis/templates/generator/`
- A test specification — high-level test guidance is appropriate; full test specs go in the task prompt
- An architectural override — when the natural implementation site is wrong, use `architectural-decision-context.md` (different shape, different question — that template overrides the natural pattern; this template gates acceptance on empirical verification)

This file IS specifically the per-task framing of "the contract's runtime behaviour is the variable; the action depends on which of three outcomes surfaces; verify before acting." Keep it focused, keep it short (typically 2-3 pages), and write it from the perspective of "the generator will, by default, read source to predict the answer; I am explaining why the empirical observation is load-bearing and what to do for each result."

## Canonical Worked Examples

Two canonical examples in `.context/praxis/specs/inactive-fields-and-migrations/`:

- **`tasks/ifm-7.6-3/generator/architectural-question.md`** — Cross-source runner parity verification ("Is FR-5 path-traversal exercised end-to-end?"). Outcomes A/B/C with B selected. Both TS and PHP runners shared a latent flat-dotted-key lookup bug; the fix landed in both runners with byte-symmetric dual-strategy helpers. The fixture cases 13 + 14 (verification-first discipline produced them BEFORE source-reading) are the regression net.
- **`tasks/ifm-7.6-5/generator/robustness-target.md`** — Robustness contract verification ("Does PHP silently skip orphans like TS does?"). Outcomes A/B/C with A selected (PHP already matched TS via `SectionDescent::collectSectionInstances`'s `if ($sectionConfig === null) { continue; }` pattern). No production change; regression-pin PHPUnit + Playwright tests added as the contract anchor.

Both examples were validated in Phase 7.6 of inactive-fields-and-migrations. The phase-review (ifm-7.6-review) confirmed the three-outcome-categorisation pattern's effectiveness: both tasks reached their respective outcomes cleanly on iter-1; neither burned an iteration on source-driven test authoring. Promoting the pattern to a shared composition template (T-rec-1) lets future tasks copy this shape rather than re-deriving it from the two examples each time.

## Validation

This pattern was validated in Phase 7.6 of inactive-fields-and-migrations (two simultaneous applications: ifm-7.6-3 with Outcome B; ifm-7.6-5 with Outcome A). The phase's deviation budget came in UNDER expected (1 vs ~2 expected per 6 tasks) — the three-outcome shape contributed by pre-approving outcome branches and eliminating iter-1 → iter-2 cycles on source-driven test authoring. Promoted to the catalogue via ifm-7.6-review template-recommendation T-rec-1.

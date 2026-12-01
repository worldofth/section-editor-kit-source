# Human Decision — Phase 3 Review

This step pauses the pipeline for human review of the Phase 3 review
report. The orchestrator presents the review report's findings across
three sequential decision points. Complete all three before the
orchestrator proceeds.

The orchestrator runs this step in the main conversation thread (not a
subagent) because it requires live dialogue with the human. The
orchestrator reads the review report at
`.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-3-review.md`,
fills in the placeholder content below from the report's three
sections, and presents the resulting prompt to the human.

---

## Decision 1: Code Findings

The Phase 3 review report contains code findings organised by
severity. Review them below, then respond with one of the three
options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings from Section 1, or "None"]
- **Medium** — [list medium-severity findings from Section 1, or "None"]
- **Low** — [list low-severity findings from Section 1, or "None"]

Additionally, present the Phase 3-specific appendix outcomes:

- **Appendix A (Runner Purity Audit)** — [summarise the eleven
  rule-case rows: all "Y" / mixed / which "N" items and at what
  file:line]
- **Appendix B (Buffer Atomicity Trace)** — [summarise the four
  trace steps: all "Y" / mixed / which "N" items and what they
  imply]
- **Appendix C (Wiring Trace)** — [summarise the five trace items:
  main.tsx call-site, wrapper-shape detection preserved, App.tsx
  hook location, no context mutation from drain, StrictMode shape;
  all "Y" / mixed / which "N" items and the severity classification]
- **Appendix D (Playwright Multi-Layer Audit + Layer 3 invariant)**
  — [summarise Layer 1 happy-path, Layer 1 failure, Layer 2 happy,
  Layer 2 failure, Layer 3 sync invariant, spec independence,
  cleanup, bundle precondition; Y/N per item with severity]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues
past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- All four Phase 3 appendices are all "Y" (especially Appendix B
  atomicity and Appendix C wiring — those are the core invariants)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to
the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Any appendix has an "N" item that is in-scope to fix (the runner
  mutates inputs, the drain is not atomic, the migrate call is in
  the wrong place, the Playwright Layer 3 invariant is violated)
- Pattern inconsistencies need correction before they propagate to
  Phase 5 (which consumes the runner's contracts as a parity
  reference) and Phase 6 (which depends on the migrate semantics
  being byte-identical TS↔PHP)

Note: "Fix all" means every severity level — high, medium, and low.
Do not skip low-severity findings unless the user explicitly scopes
which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most
relevant task is marked as `status: failed` in the task index. Human
intervention is required before the pipeline can continue.

Use when:
- Critical findings undermine the spec's core invariants:
  - The migrate call was folded into `reconcileValues` (couples
    unrelated operations; the Architecture Overview explicitly
    rejected this shape).
  - The `config.migrations ?? []` fallback is missing (production
    load path would crash on the first deployment since every
    existing config lacks the `migrations` key).
  - The main.tsx wrapper-shape detection block was modified (a
    regression on ifm-1-3 that would break top-level lostValues
    persistence).
  - The drain is non-atomic (StrictMode would emit duplicate
    toasts in production — visible UX bug).
- Data loss risks or authentication bypass issues exist (unlikely
  given Phase 3's scope but possible if the runner mutates inputs
  in ways that propagate to React state without explicit
  notification).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to
  address (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums;
  Appendix C item 3")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The Phase 3 review report may contain lesson recommendations in
Section 2.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None — Section 2
  records 'No new lessons recommended' with rationale"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Likely candidates for Phase 3:
- New lesson on "atomic single-shot buffer drain for pre-mount →
  post-mount data flow" (generalised from `drainFailures` +
  `useMigrationFailureDrain`). Decide whether this is a new
  lesson or a clarification to `post-mount-async-reconciliation`.
- Weight adjustment for `strict-mode-mounted-ref` (cited in
  three places now; promotion from 2 → 3?).
- Clarification to `post-mount-async-reconciliation` if the
  drain-effect shape differs meaningfully from the orphan-
  reconciliation shape (e.g., synchronous drain vs async resolve).

### Response Format (Decision 2)

List each recommendation by its identifier or short description and
your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson
recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The Phase 3 review report may contain template catalogue
recommendations in Section 3.

**Present template catalogue recommendations from the review report
here:**

- [list each recommendation from Section 3, or "None — Section 3
  records 'No template catalogue changes recommended'"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Likely candidates for Phase 3:
- Promoting `generator/predecessor-output.md` static-context shape
  from "pattern observation" to "standard recommendation" in the
  composition diagram (now used across ifm-2-1, ifm-3-1, ifm-3-2).
- The Layer 3 invariant framing as an extension to the
  `playwright-spec-multi-layer-assertion-shape` lesson (if the
  pattern hits a third concrete instance; currently only
  ifm-3-2).
- Catalogue note on "type-slot-reserved-for-future-version"
  pre-empting over-eager generator coverage (the `source-missing`
  case in ifm-3-1).

### Response Format (Decision 3)

List each recommendation by its identifier or short description and
your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No
template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the
orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step
  for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson
  index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template
  catalogue updates

All three decisions feed into a single review-fix step. The combined
human-decision handoff is written to `handoffs/human-decision-result.md`
and consumed by `review-fix.md`.

If Decision 1 is `APPROVE` AND Decisions 2 and 3 have no
Approve/Modify entries, the review-fix step is skipped and the
documentation step runs immediately to close the review.

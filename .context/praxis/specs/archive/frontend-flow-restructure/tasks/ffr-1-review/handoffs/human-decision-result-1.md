# Human Decision Result — ffr-1-review: Phase 1 go/no-go

Recorded by the orchestrator from the main-thread decision gate (transcript-authoritative).

## Decision 1: Code Findings + Astro Go/No-Go

**Verdict: REQUEST_CHANGES — fix all.**

The Astro Playground Go/No-Go verdict is **GO** (the migration is viable — determinism byte-identity, live floor + motion runs, and all four motion risk surfaces were independently reproduced by the reviewer). REQUEST_CHANGES here means the go/no-go is affirmed but every code finding is to be fixed before Phase 2 begins — "fix all" = every severity, Low included.

Findings routed to the review-fix step:

- **M1 (Medium)** — Close `spec.md` Assumption Validation Log row **A1** to `Confirmed`. The GO verdict is the aggregate closure evidence. Flip `Current Status` → `Confirmed` and record the go/no-go closure in the `Outcome`/`Validated When` cells.
- **L1 (Low)** — Normalize the non-canonical inline coordination marker in `scripts/generate-playground-nav.mjs:8` from `COORDINATION-NOTE (open, ffr-1-2):` to the canonical greppable form `COORDINATION-NOTE (open): [ffr-1-2] …` so a source-tree `rg 'COORDINATION-NOTE \(open\)'` sweep matches it. Preserve the deferred-to-Phase-7 routing.
- **L2 (Low)** — Unstyled generated `dist/index.html` nav shell. "Fix all" applies: give the human-browseable nav index a stable minimal styled shell via a committed static stylesheet the generator can link (outside Astro's content-hashed pipeline), OR — if that proves to overstep the review-fix boundary — assign explicit ownership to a named later phase (7 init-scaffold or 8 support-routes) rather than leaving it unowned. Report which path was taken.

No Critical or High findings.

## Decision 2: Lessons

**Approve — both Section 2 recommendations.**

1. **Approve (new lesson)** — "migration-deletes-a-fixture creates an implicit ordering edge among sibling tasks sharing a full-suite validation gate." Category: process. Weight: 2. Preventive complement to the detective weight-5 lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`) that caught the ffr-1-2 ↔ ffr-1-4 coupling this phase. Evidence: ffr-1-1's migration deleted `playground/website/home/variant-a.html`, reddening `design-motion.test.ts` (ffr-1-4's file); ffr-1-2's full-suite gate could not pass until ffr-1-4 landed, despite the DAG showing them parallel-eligible.
2. **Approve (optional summary enrichment)** — extend `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) summary with a one-clause note that the recursive-descent discipline generalizes to any config-/structure-driven tree consumer (e.g. a filesystem-tree scanner), not only React/PHP section-instance descents. No weight change.

## Decision 3: Template Catalogue

**Approve — both Section 3 recommendations.**

1. **Approve (Rec 1, medium)** — Codify the recurring 4/4 customisation cluster as a named generator profile: add a `## Variant: canonical-file rework against an emergent predecessor handoff` block to `.context/praxis/templates/generator/general.md` (or a sibling `templates/generator/canonical-file-rework-against-predecessor.md`). Profile = empty `context[]`; annotated runtime-read list; a "Predecessor Output" section pointing at the immediate predecessor's `generator-result` handoff; `documentation/deviation.md`; validations widened to `[type-check, lint, test]`.
2. **Approve (Rec 2, medium)** — Add a named optional evaluator step `## Bespoke runtime-integration check` to `.context/praxis/templates/evaluator/prompt.md`, with a documented Read-verify fallback for when the live environment is unavailable. For tasks whose real risk is a live browser/served-output integration the unit suite cannot reach.

## Routing

All three decisions feed one review-fix step (Decision 1 REQUEST_CHANGES routes into it; Decision 2 + Decision 3 Approve entries are applied inline by the same step). After review-fix, the documentation step records the settled state and A1 closure durably, then the orchestrator commits and Phase 2 may begin.

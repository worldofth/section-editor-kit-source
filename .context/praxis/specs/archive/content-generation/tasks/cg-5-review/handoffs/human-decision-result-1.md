# Human Decision Result — cg-5-review (Phase 5 review, Derivative generation)

Recorded by the orchestrator from the main-thread human-decision gate.

## Decision 1: Code Findings — REQUEST_CHANGES (fix all)

The human directed **REQUEST_CHANGES: fix all** — every severity, including Low.

- **M1 (Medium)** — Internal contradiction in `.context/praxis/templates/generator/derivative-generation.md`: line 38 forbids adding `post_class:`/`derivative-of:` fields to "anything you write here," but the prescribed `./content/{piece}/derivatives/{channel}.md` frontmatter schema (lines 70, 78–79) requires exactly those two fields. **Fix:** one-sentence rescope of line 38 to the marketing-emission surface it means; keep the frontmatter schema as-is; make the two-surface distinction explicit and note the intentional `derivative-of` (hyphen, marketing key) vs `derivative_of` (underscore, frontmatter) spelling if it is deliberate.
- **L1 (Low)** — Generator-handoff narrative overclaim ("neither marketing session uses 'probe'" — one unrelated "fit-probe" compound exists). The reviewer marked this as no-deliverable-defect / no-action-required and it was already dispositioned by the evaluator and accurately recorded in session-014. Under "fix all," review-fix should confirm the deliverable itself carries no such claim (it does not) and record that L1 needs no source/deliverable edit — the overclaim lives only in an already-committed handoff narrative, not in the template.

**Verdict: REQUEST_CHANGES (fix all) → review-fix runs.**

## Decision 2: Lessons — Approve (no recommendations)

The review recommended no new lessons, no weight adjustments, no deprecations/merges. Human responded "approve." There is nothing to add or modify in `.context/praxis/lessons/index.yaml`. No lessons action for review-fix.

## Decision 3: Template Catalogue — Approve (T1 + T2)

- **T1 (medium) — Approved.** Add a cross-element self-consistency check to `.context/praxis/templates/evaluator/prompt-markdown-only.md` (Phase Q): when a template both states a field/emission prohibition and prescribes an artefact schema (frontmatter, YAML block, file shape), read the two against each other and flag any field the prohibition forbids that the schema then requires (or vice-versa).
- **T2 (low) — Approved.** In `.context/praxis/templates/generator/skill-implementation.md` (the "Large-Catalogue Single-Section Reads — Pre-Cite an Anchor" guidance), direct that when a task authors a new generator-template registration, the runtime-read list pre-cites the `rg -n` anchor for the two `composition-diagram.md` registration surfaces (`## Generator Templates` H3 block and the `## Template Reference` list).

## A3 disposition

Human did not override — A3 stays **Pending** (behavioural assumption, not evidenced by structural authoring). A5 stays Pending; A1/A2/A4 stay Confirmed.

## Routing

review-fix must:
1. Apply the M1 fix to `derivative-generation.md` (one-sentence rescope of line 38 + explicit two-surface distinction; keep frontmatter schema).
2. Honour "fix all": record L1's disposition (no deliverable edit needed; claim not present in the template).
3. Apply T1 to `templates/evaluator/prompt-markdown-only.md`.
4. Apply T2 to `templates/generator/skill-implementation.md`.
5. No lessons-index edits (Decision 2 had no recommendations).

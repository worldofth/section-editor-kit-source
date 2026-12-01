# Generator Result — df2-2-1: Rewrite discovery orchestrator SKILL (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with a single finding under Phase Q item 1. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Q1 — Per-category guidance file read absent from Element 1 step 3 and Lazy-Walk Suggestion Flow

The spec's Requirements section states: "The orchestrator reads the relevant file when surfacing the first framework of a category as a suggestion and surfaces a sentence excerpt as part of the suggestion text." Neither Element 1 step 3 nor the Lazy-Walk Suggestion Flow's Single-response surfacing paragraph contained any instruction to read `.context/discovery/categories/{category}.md` or surface a sentence excerpt from it when transitioning into a new category.

Fixed by making three targeted edits to `.frameworks/discovery/routes/discovery/SKILL.md`:

**Element 1 step 3** — Extended the step to instruct the runtime to read `.context/discovery/categories/{category}.md` and extract one sentence from the `## Character` section's prose paragraph when this step fires, surfacing the excerpt alongside the suggestion text. The instruction names the read as conditional on this step firing, not a startup preload for all four category files.

**Lazy-Walk Suggestion Flow, Single-response surfacing paragraph** — Added a sentence stating that when the lazy-walk's suggestion is the first framework of a new category (Element 1 step 3), the suggestion text includes a one-sentence excerpt from that category's `## Character` paragraph, read from `.context/discovery/categories/{category}.md`, to orient the user before the session begins.

**Boundaries section, Read-scope paragraph** — Updated the read-scope description to name the conditional category guidance file read alongside the registry, per-subject state surface, content-surface read, and preferences. Updated the "does not pre-load" assertion to clarify it covers all four category files at startup, not the conditional step-3 read.

**What This Route Does NOT Do** — Updated the ledger-and-annotation paragraph to include the conditional per-category guidance file read in the bounded read-scope description, and to explicitly state the orchestrator does not pre-load all four category guidance files at startup.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.frameworks/discovery/routes/discovery/SKILL.md` | Four targeted edits: Element 1 step 3 (conditional category guidance read + excerpt surface), Lazy-Walk Suggestion Flow Single-response surfacing paragraph (category excerpt when step 3 fires), Boundaries Read-scope paragraph (bounded read-scope updated), What This Route Does NOT Do ledger paragraph (updated bounded read-scope). |

## No Changes to Other Files

The remaining deliverable content from `generator-result-1.md` is unchanged. The frontmatter, Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Lazy-Walk Suggestion Flow (other than the Single-response surfacing paragraph updated above), The Three-Element Contract Elements 2 and 3, Boundaries (other than the Read-scope paragraph), and What This Route Does NOT Do (other than the ledger paragraph) are all unchanged from iter-1.

## Deviations

None. The fix follows the evaluator's suggestion exactly — a conditional read in Element 1 step 3 plus a mention in the Lazy-Walk Suggestion Flow paragraph, with Boundaries and What This Route Does NOT Do updated for consistency.

## Coordination notes

None. This task modifies only `.frameworks/discovery/routes/discovery/SKILL.md`. The per-category guidance files at `.context/discovery/categories/{cat}.md` are authored in Phase 3 of the spec; they are referenced by the new Element 1 step 3 read but are not created or modified by this task.

## Lessons applied

Carry-forward unchanged from `generator-result-1.md` lines 27–31.

## Acceptance Reasoning

Carry-forward unchanged from `generator-result-1.md` lines 33–57, with the following additions addressing the criterion that was absent in iter-1:

**Reads the per-category guidance file when surfacing the first framework of a new category, surfaces a sentence excerpt.** The spec's Requirements section states: "The orchestrator reads the relevant file when surfacing the first framework of a category as a suggestion and surfaces a sentence excerpt as part of the suggestion text." This criterion is now satisfied at three locations:

- Element 1 step 3 instructs the runtime to read `.context/discovery/categories/{category}.md` and extract one sentence from the `## Character` section when the step-3 branch fires (first framework of a new category). The instruction includes the constraint that this is a conditional read, not a startup preload.

- The Lazy-Walk Suggestion Flow's Single-response surfacing paragraph states that when the lazy-walk's suggestion is the first framework of a new category, the suggestion text includes a one-sentence excerpt from that category's `## Character` paragraph.

- The Boundaries section's Read-scope paragraph names the conditional category guidance file read as part of the bounded read scope, making clear it is a lazy load (on step-3 branch) rather than a startup preload.

Numeric verification: `rg -n '^## '` returns 7 H2 sections in the required order (Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Lazy-Walk Suggestion Flow / The Three-Element Contract / Boundaries / What This Route Does NOT Do). `rg -n '^### '` returns exactly 3 H3 sections (Element 1 / Element 2 / Element 3) with zero Phase N labels. All deliberate-deletion grep checks from Step 6 return zero hits. The required-reference greps (`discovery-framework`, `work-next`, `.claude/skills/discovery.md`) all return one or more hits. `rg -n 'categories'` returns hits at Element 1 step 3, the Lazy-Walk Suggestion Flow surfacing paragraph, and the Boundaries Read-scope paragraph — confirming the fix is present at the required locations.

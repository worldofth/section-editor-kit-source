# Generator Result

## What was implemented

Rewrote `.claude/templates/composition-diagram.md` from a prescriptive decision algorithm into a descriptive pattern catalogue. The opening paragraph was replaced to frame the document as reference material and inspiration rather than a checklist. A new "Catalogue Philosophy" section was added near the top explaining that templates are advisory, that `create-next-task` has full freedom to adapt or combine patterns, and that the catalogue evolves through review-driven feedback.

The Pipeline section was updated to describe three pipeline types (Standard, Review, Evaluator-first) instead of the previous step-ordering description. The Evaluator-first pipeline is included as a placeholder noting it will be defined in phase 6. No scout references were found in the existing file (none needed removing).

Each generator template section was rewritten to lead with "This template is useful when..." followed by "What it contains" and "Suited for" descriptions, replacing the old "Matching criteria" heading and prescriptive "select exactly one / check from top to bottom" framing. The concrete examples were preserved — they remain useful as illustrations. The evaluator and documentation sections were updated with the same advisory tone, removing "exactly one" language. The Template Reference section was updated to add an evaluator-first pipeline placeholder entry.

## Files changed

- `/data/projects/wp-component-editor/.claude/templates/composition-diagram.md` — Full rewrite from decision algorithm to pattern catalogue; added Catalogue Philosophy section; updated Pipeline section with three pipeline types; reframed all generator template sections as descriptive; updated evaluator and documentation sections; added evaluator-first placeholder to Template Reference

## Deviations

None. The task was followed as described. The one minor observation is that the existing file had no scout references to remove — those had apparently been cleaned up already or were never present in this version. No action was needed on that front.

## Lessons applied

**conversational-vs-autonomous**: This lesson was prescribed for the task. It informed the Catalogue Philosophy section and the Pipeline Types framing. Understanding that conversational workflows embed instructions directly (rather than delegating through intermediaries) helped position the catalogue's role correctly — it serves `create-next-task` as it reasons through composition, not as a decision tree an agent mechanically traverses. The lesson's emphasis on considered judgement over procedural compliance maps directly to the catalogue-vs-algorithm distinction the task was asking for.

```yaml
context_stats:
  tokens_used: 12000
```

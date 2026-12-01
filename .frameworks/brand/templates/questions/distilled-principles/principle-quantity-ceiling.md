# You've named a set of candidate principles. Count them — if there are more than five, which ones are consolidation candidates? Which two or three, if rewritten at a slightly higher level of abstraction, could subsume the others without losing testability?

## Purpose

This question completes the cross-framework-provenance lens by enforcing the principle-set ceiling. The distilled-principles framework targets three to five principles per the framework definition; more than five principles almost always indicates that the principle-writing discipline allowed the principle set to become a values list rather than a rule set. Values lists ("we value clarity, warmth, precision, boldness, and accessibility") are not principles — they are aspiration inventories. Principles are rules with pass/fail tests, and a set of more than five testable principles is typically over-specified at the wrong level of abstraction. The consolidation question asks the subject to work at a slightly higher level of abstraction — to find the two or three meta-principles that the over-specified set was actually encoding.

## Expectation

A good answer either confirms that the current count is within the three-to-five range and explains why each principle is distinct enough to deserve its own slot, or identifies two or three consolidation candidates and proposes the higher-abstraction principle that subsumes them. The consolidation proposal must preserve testability — the subsuming principle must still produce a binary verdict on a specific design decision. "Spatial discipline subsumes both the whitespace floor rule and the element-density ceiling rule, because both are expressions of the same commitment to controlled visual weight" is a valid consolidation; "overall design quality subsumes all five principles" is not.

## Deployment hints

If the principle set is already within the three-to-five range, the facilitator can use this question as a check that the principles are genuinely distinct — two principles that frequently produce the same verdict on the same design decision may be redundant rather than complementary.

## History

- created: 2026-06-05
- source: Massimo Vignelli — *The Vignelli Canon* (2010, Lars Müller Publishers); Paula Scher (Pentagram) principle-writing practice as documented in design press interviews; the three-to-five ceiling is Vignelli's practitioner constraint on the manageable number of rules a practitioner can apply consistently — adapted from the Canon's insistence on disciplined brevity over comprehensive coverage
- weight history: [initial: 2 at 2026-06-05; no prior changes]

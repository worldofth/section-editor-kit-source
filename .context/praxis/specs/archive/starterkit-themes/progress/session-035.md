# Session 35 — skt-6.5-1 Documentation

**Task:** Tighten the commented-template convention — add an explicit no-build/decision-narration rule + the current callout comment as the anti-example

**Delivered:** Extended `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` with two new rule sections and one anti-example section. Generator produced 2 iterations; evaluator confirmed pass on iteration 2 (verdict: passed).

## Overview

This task served as the gate-setter for Phase 6.5 (teaching-voice header comments). Phase 6 had established the terse three-part comment convention and confirmed its accuracy under dual-engine live conditions (A6 Confirmed at skt-6-review). Phase 6.5 extends that convention with an explicit rule forbidding build/decision narration — the convention now guards *voice* as well as *accuracy*, catching comments that are terse yet still read as build artifacts rather than teaching text for a developer copying the template.

The generator extended `commented-template-convention.md` with:
1. A "No build/decision narration" section enumerating eight forbidden forms, each exemplified from the live callout comment
2. A "The keep-vs-cut razor" section stating the operational test ("does a developer who has never seen how this kit was built need this line?") with KEEP and CUT lists
3. A "Contrast against an over-narrated comment" section quoting the live callout comment verbatim, then providing a teaching-voice rewrite

### Iteration History

**Iteration 1:** Generator produced the three new sections as planned. Evaluator found two defects:
- Finding 1 (High): A misattribution in the design-source-cross-references bullet — the example phrase was claimed as quoted from the live callout comment and as the convention doc's prior Hero example history, but is actually from the live hero.blade.php/hero.php files (Phase 5, skt-5-2), never from the convention doc's history.
- Finding 2 (Medium): The forbidden-forms list omitted cross-template precedent citations (citing another live template's rendering as justification), a pattern recurring at least five times in the live callout comments.

**Iteration 2:** Generator fixed both findings:
- Corrected the design-source-cross-references bullet's attribution to the real source (hero.blade.php/hero.php, line 4/5) and factually stated what the convention doc's own prior Hero example carried (matches ksIcon).
- Added a new ninth bullet, "Cross-template precedent citations," with all five verbatim instances from the live callout files, placed adjacent to the source-of-truth-citations bullet as its conceptual neighbor.
- Reworded the section's lead-in sentence to carve out the one design-source exception as attributed to its own real source.
- Added "cross-template precedent citations" by name to the keep-vs-cut razor's CUT list.

Evaluator confirmed both fixes on iteration 2 pass run (verdict: passed).

## Deviations from Plan

### Deviation 1 — Wording latitude on razor and rule statements

**Description:** The prompt grants phrasing latitude for "how sharply the keep/cut razor is drawn, which callout lines were quoted as the anti-example." Generator used the prompt's own enumerated example phrases directly with minimal connective prose, rather than rewording them fresh. This is authoring latitude the prompt explicitly granted.

**Pre-approved:** true  
**Budget-counted:** false  
**Rationale:** The prompt's notes section (line 16) explicitly states "Record any wording departure from the prompt as a deviation (`pre_approved: true`, `budget_counted: false` — this is authoring latitude the prompt explicitly granted, not a runtime scope expansion)." No rewording of substance occurred — every forbidden form, KEEP item, and CUT item uses the prompt's own enumerated language with directly-corresponding phrasing.

### Deviation 2 — Placement of the over-narrated contrast section

**Description:** The new anti-example section was placed before the pre-existing `cta-1.blade.php` contrast section (immediately after the razor section), rather than after it. The prompt did not specify ordering between the two contrast sections. Generator placed over-narrated first and undercommented second so the document's narrative reads as one continuous argument: three-part definition → Hero → terseness → no-narration → razor → over-narrated example → undercommented example.

**Pre-approved:** true  
**Budget-counted:** false  
**Rationale:** The prompt's notes section grants ordering latitude by not mandating specific placement. Section ordering affects readability (the new rule followed immediately by a live demonstration of that rule is clearer than jumping back to it from a later section). This is expected phrasing/ordering latitude, not a substantive deviation.

### Deviation 3 — Design-source-cross-references bullet placement (iteration 2)

**Description:** The new "Cross-template precedent citations" bullet was placed immediately after the "Source-of-truth build-verification citations" bullet (as its closest conceptual neighbor), not appended at the end of the nine-item list. The evaluator's suggestion did not specify position.

**Pre-approved:** true  
**Budget-counted:** false  
**Rationale:** Placing related bullets adjacent makes the bullet-3-vs-bullet-4 distinction (Field.tsx file vs. another live template) legible by proximity. This is the same "expected latitude" the prompt names for phrasing, applied to logical ordering of the enumeration. The nine-item list remains complete; only placement among those nine varies.

### Deviation 4 — Lead-in sentence rewrite scope (iteration 2)

**Description:** The evaluator's suggestion focused on correcting the design-source bullet's attribution alone. Generator widened the fix to reword the entire section's lead-in sentence so the section's claim ("Every forbidden form below is quoted verbatim from the live `callout` comment") stays true after the correction. The evaluator did not explicitly ask for the lead-in fix.

**Pre-approved:** true  
**Budget-counted:** false  
**Rationale:** Fixing only the bullet would have left a blanket lead-in claim false given the fix. Widening the scope to the lead-in is a mechanical consequence of fixing Finding 1 correctly and is internal to iteration 2's required corrections — not a new scope expansion.

## Assumption Validation Log Disposition

**A6 ("Terse header comments stay accurate without an automated check")** remains **Confirmed**, as established at skt-6-review. This phase (6.5) is a voice-quality refinement layered on the already-confirmed accuracy; the convention now guards *voice* as well as *accuracy*, but A6's core validation (accuracy under dual-engine conditions) is not retested or regressed. No new row closes; A6 disposition stays unchanged.

## Coordination Notes

No open coordination notes to carry forward from Phase 6 / 6.5 progress sessions.

## Lessons Applied

**Handoff-runtime-read (weight 5, universal):** The generator runtime-read the live callout templates directly (`callout.blade.php` and `callout.php`) as the primary source for enumerated forbidden-form examples and anti-example quoting, rather than trusting any paraphrase. Iteration 2 re-applied this discipline more strictly: rather than accepting the evaluator's characterization of where the misattributed phrase lived, the generator independently re-read `hero.blade.php`, `hero.php`, both callout files, and `git show HEAD:<doc-path>` before writing the fix, independently verifying each of the evaluator's four sub-claims (phrase absent from callout, phrase present in hero files, phrase absent from doc's pre-edit history, doc's pre-edit history said matches ksIcon). The evaluator then re-verified each claim independently against the live files and git history, confirming all four. This load-bearing discipline ensured both fixes were correct before landing and left an auditable trail of independent verification.

**Test-failures-never-out-of-scope (weight 5, universal):** Not applicable — this task is markdown-only with no build/test/validation surface.

**Agent-git-discipline (weight 3, universal):** Generator and evaluator did not run git commands (`git add`, `git commit`, `git push`); read-only operations only (`git show`, `git diff`, `rg` on-repo).

**Fix-all-errors (weight 4, universal):** Both findings from iteration 1 were fully fixed, not partially addressed or deferred. No residual issues carried forward.

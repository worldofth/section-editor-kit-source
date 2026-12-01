# Process Reflection: Documentation Step for ms-1-5

## What Went Well

The generator and evaluator handoffs were highly structured and self-contained. The generator's banned-term reconcile table provided a complete enumeration of all 19 terms with explicit rationales for each, making the reconciliation audit mechanical rather than contemplative. The evaluator independently reproduced the mutation self-test and spot-checked the reconciliation, confirming completeness with programmatic extraction of actual patterns (not sampling). This created a high-confidence audit trail.

The deviation session format was the right choice because the generator reported a process-level issue (the literal em-dash glyph correction), even though the issue was caught and corrected before handoff. Framing it explicitly as a deviation — with reasoning about why it happened and what it teaches — surfaces the em-dash self-trip hazard for future similar work rather than treating it as a silent internal correction.

The partial-evidence approach for A3 (grounded evidence that the gate is non-vacuous, but deferred over-trigger assessment to Phase 4) honored the task prompt's guidance precisely: record what we can measure now (gate is authored and works), leave Pending for what we cannot measure until more content exists (over-trigger risk).

## Friction Encountered

The Assumption Validation Log's structure required careful framing. A3's "widened banned-word gate does not over-trigger" is a claim about behavior under realistic conditions (Phase 3+ content volume). Phase 1 only authors a placeholder page, so the evidence is necessarily partial. The distinction between "partial evidence, status Pending" vs. "no evidence, skip entirely" is subtle and crucial — recording the partial evidence honestly lets downstream reviewers see that we did exercise the gate (mutation test proves it works) and that a larger content-volume test is the next milestone.

A similar framing question arose for other rows: A1 (Pre-built Sage) and A5 (Cookieless PostHog) remain untouched by this phase. The prompt's instruction to "disposition other rows explicitly" required stating why each was unaffected, rather than silently assuming rows with no change can be omitted from the narrative.

## Suggestions for Improving Documentation Prompts

1. **Partial-evidence framing in task prompts**: When a task is the first to exercise an assumption and can only provide partial evidence, the task prompt could pre-populate the `Outcome` cell shape in the Assumption Log, so the generator and documentation step don't have to re-derive the framing. The current approach (documented in the deviation.md template) is correct, but making it a pre-filled template in the spec rather than a derived interpretation would reduce the cognitive load and standardize the phrasing.

2. **Coordinate the "disposition other rows" guidance with the checklist discipline**: The prompt says to "state per-phase disposition even when no row closes" (step 3a), and separately to "disposition other rows explicitly" (in the task-specific notes). The combined intent is clear, but the two phrasings could be merged into a single "audit all rows; record disposition for each" checklist item, with row-by-row examples showing both "this row is updated / closed" and "this row is deferred / not affected by this phase".

3. **Clarify the pre_approved framing for self-caught corrections**: A deviation that the generator caught and corrected before handoff (not a substantive change to the deliverable, but a load-bearing process discipline) is `pre_approved: false, budget_counted: false`. The template shape is correct, but a worked example in the deviation section (like the phrasings for cross-language or write-strategy shapes) would help documentation steps recognize when a process-level correction warrants a deviation entry with explanatory notes.

## Key Learnings from This Session

- **Non-vacuity testing is the only proof**: A test suite that passes because it has no violations is indistinguishable from a suite that's not running. The mutation self-test (plant a violation, watch it fire red, remove the plant, watch it go green) is the minimal gate-proof. Future brand-conformance gates should include this pattern as a standard verification step.

- **Enumeration via source read, not prompt inference**: The task prompt listed "approximately 19 terms" with a note that the full set lives in voice.yaml. The generator read voice.yaml directly rather than relying on the prompt's summary, and independently corroborated against voice-rulebook.md. This discipline catches cases where the prompt summary is stale or incomplete. Future prompts naming large enumerations should explicitly call out this requirement.

- **Python chr() is the safe em-dash re-write path**: The generator's self-correction using Python's `chr(0x2014)` (never re-pasting through a text editor) is the load-bearing discipline for em-dash content. Edit/Write tool re-types are not safe because the byte-level outcome is context-dependent. Any future work involving em-dashes should hardcode this pattern.

## Downstream Recommendations

- Phase 3 and Phase 4 will exercise A3's over-trigger test. Monitor for false positives on legitimate copy (e.g., WordPress "custom properties" or "block editor" proper nouns) and accumulate allowlist entries. The two high-risk terms (block, custom) are pre-guarded; any other false positives should trigger a review of the regex pattern.

- The banned-term reconcile table should be carried forward to Phase 1 review and Phase 4 editorial pass as a reference artefact. A static table in the spec or a regenerated table in the evaluation phase will make it obvious whether any terms were added, removed, or modified between phases.

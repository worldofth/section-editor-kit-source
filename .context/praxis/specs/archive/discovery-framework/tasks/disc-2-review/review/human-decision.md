# Human Decision Prompt: disc-2-review

This step pauses the review pipeline for human input after the review step completes. The orchestrator reads this file, fills the placeholders with findings from the review report at `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md` and the Framework-Count Recommendation from disc-2-4's generator-result handoff, presents the four decision gates in the main conversation thread, and writes the combined result to `handoffs/human-decision-result.md`.

This step is not an agent step. It runs in the orchestrator's main conversation thread because it requires live dialogue with the human.

Phase 2 has **four decision gates** — three standard review gates (code findings, lessons, template catalogue) plus **a fourth dedicated gate for the 12-vs-13 framework count decision**. The fourth gate is specific to this phase and does not recur in future reviews; the plan deferred the count decision to this boundary because Phase 2 is where the evidence to inform it emerges.

---

## Decision 1: Code Findings

The review report contains findings organised by severity. Phase 2 is a corpus-authoring phase, so "code findings" here means content findings — portability bleed, schema divergence across categories, source-citation discipline gaps, empty-lens coverage, Acceptance Reasoning substantiveness, qualitative question-quality issues, scope containment violations.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No issues need fixing. The pipeline skips review-fix on the findings-remediation branch (the framework-count decision may still route to review-fix via gate 4) and proceeds to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and acceptable as-is
- Portability discipline holds, schema parity is consistent across categories, source-citation discipline held at spot-check scale

**REQUEST_CHANGES** — Issues need fixing. The pipeline proceeds to review-fix for remediation.

Use when:
- Any portability hit exists in the Phase 2 deliverable (even a single identifier leak is significant because it compounds when Phase 3's init copies the tree into downstream projects)
- Schema divergence across categories (would break Phase 3 init's template-copy and Phase 4's session loader)
- Multiple shaky source citations (generic attribution, mismatched authors, implausible citations)
- Empty-lens coverage gaps (a lens with zero questions breaks the session-loop coverage invariant)
- Acceptance Reasoning was boilerplate across multiple tasks (the two-pass-audit lesson's prescription is not enough if this pattern persists)

Note: "Fix all" means every severity level unless the human explicitly scopes which severities to address.

**BLOCK** — Critical issues require human intervention before the pipeline can continue. A Phase-2-scale corpus is hard to repair in-iteration; BLOCK is the right gate if the corpus needs substantial re-authoring rather than targeted edits.

Use when:
- The source-citation discipline failed systematically (multiple fabrication findings across categories suggest the prompt-level discipline is not sufficient)
- The portability grep returned numerous hits suggesting the layer-1 directive was ignored
- The schema drifted significantly enough that Phase 3's init route cannot safely copy the tree without remediation

---

## Decision 2: Lessons

The review report identifies candidate lesson additions or weight changes, plus an assumption-validation-log recommendation for A5 ("Web-researched seed questions usable with light adaptation").

**Present the lessons and assumption-log changes recommended here:**

- **[lesson-id] — [weight change or new lesson]**: [reason]
- **Assumption Validation Log A5 update**: [recommended status — Confirmed / Challenged / Refined / Invalidated — and evidence summary]

### Options

**ACCEPT_ALL** — Apply all recommended lesson changes and the A5 status update during review-fix.

**ACCEPT_SUBSET** — Specify which subset to apply.

**REJECT** — Apply none. Record the recommendations for future review cycles but do not update lessons or the log now.

---

## Decision 3: Template Catalogue

The review report identifies template catalogue updates that would reduce per-task adaptation burden. Phase 2 surfaced three candidates:

- Extending `evaluator/prompt-markdown-only.md` with a first-class Source-Citation Spot-Check phase (four tasks re-adapted this identically)
- Extending `generator/skill-implementation.md` with Acceptance Reasoning enumeration guidance (four tasks added this instruction identically)
- Codifying the Predecessor Output runtime-read pattern in `generator/skill-implementation.md` (three of four tasks extended the phase-1 predecessor-artefact pattern to runtime-read of predecessor handoffs)

**Present template catalogue recommendations:**

- **[recommendation]**: [reason]

### Options

**ACCEPT_ALL** — Apply template updates during review-fix.

**ACCEPT_SUBSET** — Specify which to apply.

**REJECT** — Defer. Phase 5 / 6 / 7 may reveal whether the patterns stabilise further and warrant codification.

---

## Decision 4: Framework Count — the 12-vs-13 Gate

This is Phase 2's distinctive decision gate. disc-2-4's generator-result handoff contains a `## Framework-Count Recommendation` section with research evidence and three options. The review report has summarised and evaluated the recommendation. The decision locks the framework count for the rest of the spec — Phase 3's init route embeds the chosen framework registry inline, so any change after Phase 3 is expensive.

**Present disc-2-4's Framework-Count Recommendation summary here:**

- **Research evidence**: [summary of what primary sources say about three-word-brief vs three-word-brief-voice distinction]
- **Three-word-brief-voice under-delivery signal**: [if disc-2-4 flagged under-delivery due to thin primary-source base, state it here]
- **disc-2-4's recommendation**: [Option A / B / C and reasoning]
- **Review's second-opinion assessment**: [whether the review agrees with the recommendation, and why]

### Options

**OPTION_A — Keep 13 frameworks (three-word-brief and three-word-brief-voice distinct)**

Use when:
- Primary sources treat positioning three-word-brief and voice three-word-brief as distinct practices with distinct authors and distinct applications
- The user wants dedicated brand-voice discovery flows independent of positioning
- Three-word-brief-voice did not under-deliver (had ≥5 well-cited questions)

Remediation in review-fix: Update spec.md's framework count from 12 to 13. Update the implementation-phases narrative to say "13 frameworks". No corpus file changes.

**OPTION_B — Merge into 12 frameworks (three-word-brief with two coverage lenses: brand-filter and voice)**

Use when:
- Primary sources largely treat the practice as one thing applied two ways (Neumeier's positioning-word plus voice implications; voice literature that builds on positioning rather than standing apart)
- three-word-brief-voice's under-delivery signal suggests the distinction is artificial from the source-base perspective
- Simpler surface (one framework name, two lenses) is preferable

Remediation in review-fix: Rename or consolidate `.frameworks/discovery/templates/questions/three-word-brief-voice/` into `three-word-brief/` with voice-scoped lenses (e.g., add `voice-words`, `tone-dimensions`, `application-in-practice` to three-word-brief's coverage_lenses). Migrate question files. Delete three-word-brief-voice's framework-definition file. Update three-word-brief's framework-definition to note the two-lens scope. Do NOT update spec.md's framework count (12 stays).

**OPTION_C — Retire three-word-brief-voice (12 frameworks, voice handled elsewhere)**

Use when:
- three-word-brief-voice's source base is so thin that even Option B's migration would produce low-quality voice-scoped lenses
- Voice discovery is better served implicitly via storybrand's character/problem work and via the subject's initiative
- The framework-surface simplification outweighs the loss of dedicated voice work

Remediation in review-fix: Delete `.frameworks/discovery/templates/questions/three-word-brief-voice/` directory and `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`. Do NOT migrate questions. Do NOT update spec.md's framework count (12 stays).

---

## Final Prompt to Human

Present all four decision gates at once to the human. Then ask for the four-part decision:

```
Four decisions for Phase 2 review:

1. Code findings disposition: APPROVE / REQUEST_CHANGES / BLOCK
   (If REQUEST_CHANGES, specify severity scope or "fix all")

2. Lessons: ACCEPT_ALL / ACCEPT_SUBSET / REJECT
   (If subset, specify which)

3. Template catalogue: ACCEPT_ALL / ACCEPT_SUBSET / REJECT
   (If subset, specify which)

4. Framework count: OPTION_A / OPTION_B / OPTION_C
```

Wait for the human's four-part response. If the human's response is ambiguous on any decision, ask specifically about that gate — do not proceed with a default assumption.

Write the combined result to `handoffs/human-decision-result.md` using the human-decision-result format. The handoff must include all four decisions and scope clarifications; review-fix reads this handoff as its scope authority.

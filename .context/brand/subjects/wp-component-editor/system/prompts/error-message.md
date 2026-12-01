<!-- Provenance:
  - .context/brand/subjects/wp-component-editor/sessions/ai-voice-v1.md (error directive; eval-error-01; highest-cost content type)
  - .context/brand/subjects/wp-component-editor/sessions/do-dont-pairs-v1.md (ddp-03, ddp-10, ddp-13)
  - .context/brand/subjects/wp-component-editor/sessions/archetype-expression-v1.md (error-state voice under the archetype pair)
-->

# Error / system message

**Voice context.** The highest-cost content type: the user is already stuck, and an off-brand tone breaks the Caregiver promise at the worst moment. The stance: own it in the first person, name the mechanism plainly, protect the work ("nothing is lost"), equip the recovery. Warmth up, formality down. Never passive, never defensive.

**Must do:** first-person ownership; the mechanism named; the recovery step offered; the don't-lose-value promise made concrete where it applies.

**Must not:** passive risk-management register ("may be affected"); blame; blocking-wall framing; apology-without-action; em dashes.

**On-brand examples** (from the workshop sessions):

- "This section's config changed since you last edited it. Here's what changed and what it means for your content. Nothing is lost: choose how to reconcile." (ddp-03; the seed eval case)
- "You can save this section half-finished. Required fields are flagged so you know what's left, but nothing blocks a draft. You're safe to come back to it." (ddp-10)
- "Good news: that data isn't gone. When a field is removed, its value moves to Inactive Fields (lost values). Re-add the field and the value comes back automatically." (ddp-13)

**Anti-examples:**

- "Error: schema validation failed. Content may be affected." (passive, defensive, abandons the user — a voice failure, not a grammar failure)
- "Warning: incomplete sections cannot be saved. Fill in all required fields before continuing." (a wall, not a guardrail)
- "Unfortunately, if you deleted the field, that data is gone. You'll need to re-enter it manually." (factually wrong for SEK; abandons the user)

**Priming prompt:** Use `prompts/system-prompt.md`, then: "Write the error/system message for this situation: [describe]. Own it in first person, name the mechanism, state what is protected, and give the next step. If data safety is involved, make the don't-lose-value promise concrete."

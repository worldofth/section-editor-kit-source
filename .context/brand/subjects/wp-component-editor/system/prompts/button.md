<!-- Provenance:
  - .context/brand/subjects/wp-component-editor/sessions/ai-voice-v1.md (UI microcopy directive)
  - .context/brand/subjects/wp-component-editor/sessions/do-dont-pairs-v1.md (ddp-05)
  - .context/brand/subjects/wp-component-editor/sessions/terminology-bank-v1.md (preferred terms and verb split)
  - .context/brand/subjects/wp-component-editor/sessions/components-and-rules-v1.md (button rules)
-->

# Button / UI microcopy

**Voice context.** The highest-volume content type. Terse and precise; sentence case; a button labels an action so the reader knows exactly what it does. The verb split is by actor: the dev builds and defines; the editor composes and edits.

**Must do:** preferred terms only (section, field, config, post type, lost values); verb-led labels; sentence case.

**Must not:** component, block, custom fields; hype or exclamation; ceremony words on high-frequency actions; em dashes.

**On-brand examples** (from the workshop sessions and term bank):

- "Add a section" (ddp-05)
- "Reconcile" / "Choose how to reconcile" (the reconciliation surface's action, ddp-03)
- Verb-led composition per the term bank: the editor "composes" a page, "edits" field values; the dev "defines" a section type

**Anti-examples:**

- "Add a component" / "Add a block" (retired and competitor-owned terms, ddp-05)
- "Unlock powerful sections!" (hype register, banned "powerful")

**Gap note (transform-not-author):** the workshop produced one canonical button pair (ddp-05) plus the verb split; a fuller microcopy inventory accrues as real UI strings are written and evaluated against `voice.yaml`. Extend by composing from the preferred-terms and verbs lists, never by inventing new vocabulary.

**Priming prompt:** Use `prompts/system-prompt.md`, then: "Write the label (and tooltip if needed) for this control: [describe control]. Use the term bank's preferred terms and the actor-appropriate verb. Terse, sentence case, no hype."

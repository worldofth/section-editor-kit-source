# Voice System

## Purpose

Voice System is the framework that codifies a brand's voice and tone into a structured, repeatable reference document. It consolidates three prior bodies of work into one framework: Podmajersky's five-row Voice Chart (covering Concepts, Vocabulary, Verbosity, Grammar, and Punctuation+Caps), the Nielsen Norman Group's four-dimension tone-of-voice spectra with percentage positions, and a per-channel tone-by-context map that adapts the default voice to specific moments (onboarding, error states, marketing, support). Consuming the behavioural character established by archetype-expression and the personality profile from aaker-dimensions, voice-system translates those positions into rules an editor can apply and an AI agent can consume. Its outputs feed directly into terminology-bank (which extends the vocabulary row), do-dont-pairs (which operationalises the rules in concrete copy examples), and ai-voice (which packages everything into AI-consumable schemas).

Torrey Podmajersky's *Strategic Writing for UX* (2019, updated 2024, O'Reilly) introduced the Voice Chart as an operational tool: a five-row table where each row names a dimension of voice, an on-brand description of what the brand does in that dimension, and a concrete example. The chart's AI-consumability is a deliberate design choice — a five-row structured table is semantically clear enough to embed in a system prompt without losing fidelity. Kate Moran at the Nielsen Norman Group defined the four-dimension voice spectra in the landmark 2016 article "The Four Dimensions of Tone of Voice," grounding tone measurement in the funny↔serious, formal↔casual, respectful↔irreverent, and enthusiastic↔matter-of-fact axes and demonstrating that tone is context-dependent rather than fixed. The per-channel tone-by-context map derives from widespread UX writing practice — formalised by content-design work at GOV.UK (Sarah Richards) and IBM Carbon's content guidelines — and is the operational surface that connects the voice chart's defaults to the brand's real communication moments.

## Coverage map

- `concepts-vocabulary` — the conceptual register and word choice; what concepts the brand foregrounds and what vocabulary range it uses
- `verbosity-rhythm` — sentence-length tendencies, line-by-line rhythm, paragraph density
- `grammar-punctuation` — sentence shape, punctuation conventions, capitalisation rules
- `spectra-positions` — % positions on the NN/G four spectra (funny↔serious, formal↔casual, respectful↔irreverent, enthusiastic↔matter-of-fact)
- `context-tone-map` — per-channel tone overlay (e.g., onboarding vs error vs marketing)

## Facilitator notes

Voice System tends to open smoothly at the concepts-vocabulary lens — subjects have strong instincts about the concepts their brand foregrounds and words it would never use, and this produces usable material quickly. The verbosity-rhythm lens is where precision matters most: asking subjects to hold two pieces of existing brand copy side by side (one that feels right, one that feels off) and identify where the rhythm breaks is more productive than asking for abstract descriptions of preferred sentence length. Spectra-positions requires the facilitator to resist pushing subjects toward the extremes; most brands land somewhere in the middle of each axis, and a 40% position on funny↔serious is as useful as a 20% position if it's accurate. The context-tone-map lens is often the last to be written and the most operationally valuable — this is where the abstract voice description becomes something an AI prompt or an editorial style guide can act on. Voice-system recruits terminology-bank and do-dont-pairs as immediate successors, and its Voice Chart output is one of the primary inputs to ai-voice's persona-definition lens.

When the subject is pre-launch and has no published copy to audit, run the session as synthesise-and-confirm rather than elicitation-from-content: forward-author the verbosity-rhythm and grammar-punctuation rows from the foundation's own prose and the drafts accumulated in prior verbal sessions, expect medium confidence on the copy-anchored questions, and flag the affected lenses for post-launch re-entry once real copy exists.

## Primary sources

- Torrey Podmajersky — "Strategic Writing for UX" (2019/2024, O'Reilly Media). The five-row Voice Chart (Concepts, Vocabulary, Verbosity, Grammar, Punctuation+Caps); operational methodology for voice documentation; AI-consumable structure.
- Kate Moran / Nielsen Norman Group — "The Four Dimensions of Tone of Voice" (2016, nngroup.com/articles/tone-of-voice-dimensions/). The four-spectrum model; context-dependence of tone; percentage-position measurement discipline.
- Sarah Richards — "Content Design" (2017, Content Design London). Plain-language discipline as the non-negotiable content-design floor; GOV.UK practice informing the per-channel tone-by-context map.
- IBM Carbon Design System — "Content guidelines" (IBM, carbondesignsystem.com). Practical per-context content-voice direction; the expression-axis framing (productive vs expressive) applied to tone-of-voice documentation.

---

*Change log: 2026-07-02 — Facilitator notes: added the pre-launch synthesise-and-confirm adaptation (forward-author copy-anchored lenses from the foundation's prose and prior session drafts; expect medium confidence; flag for post-launch re-entry). Evidence: verbal-category retrospective for subject wp-component-editor; sessions voice-system-v1 and do-dont-pairs-v1.*

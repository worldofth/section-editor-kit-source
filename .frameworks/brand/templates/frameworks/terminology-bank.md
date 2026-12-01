# Terminology Bank

## Purpose

Terminology Bank is a managed lexical taxonomy for a brand's language: preferred terms, banned terms, synonyms with usage guidance, and disambiguation notes for words the brand uses in a specific sense that differs from common usage or from competitor usage. It consumes the vocabulary row from voice-system and the naming conventions established by brand-architecture and naming, extending both into an operational reference that editors, copywriters, and AI agents can apply without interpretation. Downstream frameworks that depend on terminology-bank include do-dont-pairs (which draws on the preferred/banned inventory for its examples) and ai-voice (which embeds the bank directly in the voice schema). The framework's Colman-style taxonomy structure — four columns per entry: preferred, banned, synonyms, disambiguation — is designed to be machine-readable, enabling AI prompts to enforce preferred usage and flag banned terms without manual oversight.

Jonathon Colman's content design and taxonomy work, documented through his roles at Facebook, National Geographic, and REI, introduced the three-dimensional managed content taxonomy (preferred / banned / synonyms) as a practical content-design discipline for large organisations. Sarah Richards's *Content Design* (2017) extended the plain-language floor into active terminology governance, arguing that a brand's word choices are not stylistic preferences but strategic decisions about how the brand positions itself relative to the audience's existing mental models. The disambiguation row adds a fourth dimension that neither Colman nor Richards formalised but that emerges from practice at scale: brands frequently use common words in specialised ways (a "section" in one software brand vs another, "team" as a plan tier vs a group of people) that AI agents will misread without explicit disambiguation. The managed taxonomy format is AI-consumable by design — a YAML or JSON representation of the bank can be embedded directly in an AI system prompt or in the `voice.yaml` synthesis bundle.

## Coverage map

- `preferred-terms` — the canonical words and phrases the brand uses for its core concepts; each entry is the single correct choice when multiple options exist
- `banned-terms` — words and phrases the brand explicitly avoids, with the reason (competitor-owned, misleading, inconsistent with voice register, legally sensitive)
- `synonyms-guidance` — acceptable synonyms with usage context (e.g., "use 'create' in UI copy; 'build' in marketing context; 'author' only in documentation")
- `disambiguation-notes` — words the brand uses in a brand-specific sense that differs from general usage; the note names the general meaning, the brand-specific meaning, and the context where the distinction matters

## Facilitator notes

Terminology Bank sessions open easily at the preferred-terms lens because subjects almost always have a list of "we say X, not Y" pairs already in their heads — the framework gives that intuition structure. The banned-terms lens produces the most animated discussion, particularly when competitor terminology is at stake (subjects often have strong feelings about words that are "theirs" vs. "the competitor's"). The disambiguation-notes lens is the most underrated: the facilitator should push for at least two or three entries even if the subject feels their language is standard, because brand-specific semantic drift is usually invisible to insiders. A useful prompt: "Is there a word your team uses in a specific way that a new hire would probably misunderstand on their first week?" The managed taxonomy format's AI-consumability should be named explicitly in the session: every entry here becomes a constraint in the voice.yaml bundle and can be injected directly into AI prompts.

## Primary sources

- Jonathon Colman — content taxonomy and content design practice (documented through work at Facebook, National Geographic, REI; referenced in content-strategy and content-design practitioner writing). Three-dimensional managed taxonomy as operational content-design discipline.
- Sarah Richards — "Content Design" (2017, Content Design London). Plain-language discipline; word-choice as strategic positioning; terminology governance as a content-design practice.
- Mailchimp — "Voice and Tone" style guide (Mailchimp, styleguide.mailchimp.com). The preferred/banned term inventory as a practical reference; widely cited as a benchmark for brand voice documentation at operational scale.
- Kinneret Yifrah — "Microcopy: The Complete Guide" (2017, Nemala). Microcopy-level word precision; the disambiguation discipline applied to UI strings where a single word choice carries disproportionate weight.

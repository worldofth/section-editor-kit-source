<!-- Provenance:
  This file is a condensed, checkable digest of `voice.yaml`. Where the two ever diverge,
  `voice.yaml` remains authoritative; this rulebook exists for fast greppable lookup, not
  as a replacement source of truth.

  Direct source:
  - .context/brand/subjects/wp-component-editor/system/voice.yaml (the canonical voice spec this rulebook condenses)

  Sessions voice.yaml cites (carried forward unchanged):
  - .context/brand/subjects/wp-component-editor/sessions/ai-voice-v1.md (primary source: the persona schema voice.yaml mirrors)
  - .context/brand/subjects/wp-component-editor/sessions/voice-system-v1.md (voice chart, spectra, tone map)
  - .context/brand/subjects/wp-component-editor/sessions/terminology-bank-v1.md (terminology bank)
  - .context/brand/subjects/wp-component-editor/sessions/do-dont-pairs-v1.md (the 13 pairs, verbatim)
  - .context/brand/subjects/wp-component-editor/sessions/archetype-expression-v1.md (persona and signature)
  - .context/brand/subjects/wp-component-editor/syntheses/verbal.md (category synthesis)
  - .context/discovery/subjects/wp-component-editor/foundation.md (foundation grounding)
-->

# Voice rulebook

A condensed, checkable digest of `voice.yaml` for SEK (Section Editor Kit). Use this for fast
lookup during content authoring and review; read `voice.yaml` itself for the full spec and for
any nuance this digest compresses away.

## Hard mechanical rules

Greppable. H1-H5 confirmed against `voice.yaml`'s `punctuation`/`grammar` keys; H6-H8 drawn from the typography corpus and the terminology bank.

1. **H1. No em dashes, ever.** The em dash character (Unicode U+2014) is banned outright: it
   reads as an AI-writing tell to this audience. Render the three-beat with colons, full stops,
   and parentheses instead. Also flag ` -- ` used as a sentence break.
2. **H2. Sentence case headings.** Not Title Case. Proper nouns and genuine UI labels are
   excepted (for example `Mass Migration`, `Inactive Fields`).
3. **H3. Serial (Oxford) comma** on every list of three or more items.
4. **H4. Monospace for technical terms.** Identifiers, filenames, and config keys go in
   backticks (for example `voice.yaml`, `section.schema.json`).
5. **H5. Exact proper-noun casing.** `WordPress`, `Roots`, `Sage`, `SEK`. Lowercase `sek` only
   as a code or token-namespace identifier; never in brand prose.
6. **H6. Code-block face discipline.** Code renders in the monospace code face. Never decorate
   code in a prose font.
7. **H7. No italics for emphasis.** Emphasis is a weight shift, not italics.
8. **H8. Banned terms are greppable bans in user-facing copy.** See the terminology bank below
   for the full list.

## Persona and register

SEK writes as a Creator first and a Caregiver second: a maker who takes visible pride in how
things are built and whose care reaches the reader by equipping them toward action, never by
reassuring them. The personality is Competence warmed by down-to-earth Sincerity. The shadow it
never becomes is the self-indulgent clever maker (hence the bans on `clever` and `smart`).
Care-register equips toward action, never saccharine reassurance. Enthusiasm is an undercurrent
only: it is the reader's reaction to comprehension, never brand-manufactured. The audience is
AI-skeptical Roots/Sage WordPress developers (and the editors those developers build for) whose
trust is earned through specificity. Docs specifically use the most precise register, jargon
only where it points more precisely, and defer depth to links.

Tone by context (one line each):

- **Marketing.** Idea-led and grounded. No hype-lift: the hype belongs to the reader and is
  produced by comprehension.
- **Onboarding.** Calm, matter-of-fact, warmth up. Full shape on display so the reader can
  predict the learning cost.
- **Error.** Warmth up, formality down. Own it in first person, name the mechanism, protect the
  work (nothing is lost), equip the recovery. Never passive or defensive.
- **Handover.** The section speaks its meaning forward: legible, self-explaining, equipping.
- **Docs.** The most precise register. Jargon when it points precisely; the three-beat in full;
  depth deferred to links.
- **Support.** Warmth highest, formality lowest. With-you, still equipping toward action.

## Voice signature and structure

The three-beat: here it is, then why it is built that way, then how that creates and protects
meaning. Claim first, reasoning second. Concrete over abstract. Cut throat-clearing, but keep
the why-it-is-built-this-way sentences. Never jargon as decoration.

Error and recovery structure: own it, then name the mechanism, then protect the work ("nothing
is lost"), then equip the recovery.

Constraints are framed as guardrails that catch you, not walls that stop you.

Spectra (0 to 100 scale, with one-line glosses):

| Spectrum | Value | Gloss |
|---|---|---|
| `funny-to-serious` | 80 | Leans serious; grounded over playful. |
| `formal-to-casual` | 55 | Near-neutral, a shade toward casual. |
| `respectful-to-irreverent` | 80 | Leans respectful; earns trust rather than provokes. |
| `enthusiastic-to-matter-of-fact` | 80 | Leans matter-of-fact; enthusiasm stays an undercurrent, never manufactured. |

## Terminology bank

**Preferred terms:**

- `section`: the instance placed on a page; the core primitive.
- `section type`: its kind, defined in a YAML file.
- `field`: the instance of a field type, living inside a section.
- `field type`.
- `config`: the YAML source of truth, co-located with templates.
- `post type`: never `content type`.
- `handle`: the section-type identifier mapping to its Blade template.
- `lost values`: preserved, recoverable orphan data (UI label: `Inactive Fields`).
- `reconciliation`: on-mount re-shaping of stored data to match current config.
- `global section`: reusable named bundle of sections.

**Verbs by role:**

- Dev: `build`, `define`.
- Editor: `compose` (assembling), `edit` (changing values).
- Content-author: `author`.

**Banned terms (19):** `solution` (the never-word: SEK makes systems to empower, not solutions
to pain), `page builder` (activates the permissive/performative category SEK inverts),
`component` (retired in all brand language; the primitive is the section), `block`
(Gutenberg-owned), `custom` (and custom fields: ACF's owned frame), `content type` (say
`post type`), `seamless`, `frictionless`, `effortless`, `easy` (as a claim), `simple` (as a
claim), `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`,
`smart`, `clever`.

**Two load-bearing nuances:**

1. `component` is retired in all brand language, but React code identifiers are exempt: that is
   code surface, not brand surface.
2. `content type` becomes `post type`.

**Synonyms (condensed):** `config` is preferred everywhere; `schema` only in
JSON-Schema-validation contexts; `definition` is acceptable in docs prose. `section` is the
default term for the instance; `section type` only when discussing the kind or definition.
`build`/`define` belong to the dev; `compose` belongs to the editor assembling; `edit` belongs
to the editor changing values; `author` names the content-author role.

**Disambiguation (condensed):**

- `section`: not a vague part of a page. A first-class, articulable unit of composition defined
  by YAML config plus a Blade template.
- `reconciliation`: not accounting. The on-mount re-shaping of stored data to match the current
  config.
- `handle`: not a generic id. The string id for a section type that maps to its Blade template.
- `lost values`: not data loss. The opposite: preserved, recoverable values for removed or
  renamed fields.
- `global section`: not CSS-global. A reusable named bundle of sections referenced across pages.

## The 13 do/don't pairs

Each pair carries its id, its context, and its principle. The `do` exemplar is kept for each;
the verbose `dont` strings are condensed to their construction.

- **`ddp-01`** (marketing). Do: "SEK is a section system for WordPress. Define your sections
  once, in version-controlled config, and the meaning survives every handover." Principle:
  systems-to-empower, not solutions-to-pain.
- **`ddp-02`** (marketing). Do: "SEK gives editors a bounded set of sections the developer
  designed on purpose. Fewer options, chosen with intent, so the page stays coherent."
  Principle: bounded-options over the everything-drawer.
- **`ddp-03`** (error). Do: "This section's config changed since you last edited it. Here's what
  changed and what it means for your content. Nothing is lost: choose how to reconcile."
  Principle: own it, protect the work, equip the recovery.
- **`ddp-04`** (marketing). Do: "Section config lives in version control, next to your code.
  That's how the meaning you built in survives the next handover." Principle: specificity over
  abstraction; the three-beat; no unearned hype.
- **`ddp-05`** (ui). Do: "Add a section." Principle: preferred term `section` (not `component`
  or `block`).
- **`ddp-06`** (onboarding). Do: "Welcome. SEK works in sections: reusable units you define once
  and compose into pages. Here's the full set you'll be working with, so you can see the whole
  shape up front." Principle: warm-as-equipping, all-options-on-display.
- **`ddp-07`** (support). Do: "Thanks for flagging this. Here's what's happening, and one thing
  you can try right now while we look into it: [step]. If that doesn't clear it, reply here and
  we'll dig in together." Principle: support equips toward action, not passive reassurance.
- **`ddp-08`** (docs). Do: "When the editor loads a page, reconciliation re-shapes stored data
  to match the current config: missing fields get defaults, removed fields move to lost values,
  renamed sections run their migration rules. That's why a config change never breaks a saved
  page." Principle: jargon that points precisely; the mechanism stated plainly; not clever.
- **`ddp-09`** (marketing). Do: "SEK makes sections first-class in WordPress. Fields live inside
  sections, so you compose meaningful units instead of wiring up loose fields." Principle:
  section-primitive framing, not the ACF custom-fields frame.
- **`ddp-10`** (ui). Do: "You can save this section half-finished. Required fields are flagged
  so you know what's left, but nothing blocks a draft. You're safe to come back to it."
  Principle: guardrails that catch you, not walls that stop you (safe-to-fail).
- **`ddp-11`** (marketing). Do: "Sections you define once, in config that lives in git:
  reviewable in a pull request, portable across sites, impossible to lose to database drift."
  Principle: hype is the reader's reaction to what's offered, never brand-manufactured.
- **`ddp-12`** (docs). Do: "A section is a YAML file plus a Blade template. Define the fields in
  the YAML, render them in the template. That's the whole model." Principle: claim first, cut
  preamble; concrete over abstract.
- **`ddp-13`** (support). Do: "Good news: that data isn't gone. When a field is removed, its
  value moves to Inactive Fields (lost values). Re-add the field and the value comes back
  automatically. Here's where to find it: [path]." Principle: the don't-lose-value promise made
  concrete; equip the recovery.

## Other load-bearing guidance

- **Anti-clever discipline.** Never write to be clever or smart. It is a hard discipline, not a
  stylistic nicety, and it is why those two words are banned outright.
- **Never assert unearned trust.** Do not claim "trusted," "safe," or "future-proof." Show the
  mechanism that earns the trust instead.
- **Meaning survives the handover.** This is the emotional core of the brand: a section speaking
  its own meaning forward on the maker's behalf, so nothing built is lost across a handover.

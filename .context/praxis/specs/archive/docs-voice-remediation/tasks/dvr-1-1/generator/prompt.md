# Generator: Author the condensed voice-rulebook.md

You are a generator authoring a single compiled reference document into the SEK brand corpus: `voice-rulebook.md`, a condensed, checkable digest of the canonical brand voice spec. The deliverable is markdown prose plus a provenance header. There is no code to change, no SKILL frontmatter, no dispatch mechanics. Author the one file the task names and return a summary of what you wrote.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it. Read and write only within this working directory.

## What you are building

Create exactly one file:

```
.context/brand/subjects/wp-component-editor/system/voice-rulebook.md
```

This is the deliverable for requirement R6 of the spec: a condensed, checkable `voice-rulebook.md` at the `system/` compiled tier, carrying a provenance header that cites `voice.yaml` and its underlying sessions, following the `system/` compiled-tier convention. Its purpose is downstream: content-authoring tasks (this spec's Phase 3 and the blocked `in-plugin-docs` phases) will read it as a fast, greppable register-and-mechanical-rule authority alongside `voice.yaml`. It must be a faithful, lossless-for-the-hard-rules condensation of `voice.yaml` — not a reinterpretation, not an expansion.

## Runtime reads — read all of these at session start

This task ships no staged `context/` snapshots. The sources below are live and canonical; read each at the start of your session and locate content by its structural marker (heading, key name), never by a line number, because line numbers drift. Where any source disagrees with another, the authority order is stated per entry.

- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — **THE canonical source and the highest authority.** The rulebook condenses this file. Every hard mechanical rule, the persona, the voice signature, the spectra, the tone-by-context map, the terminology bank (preferred / verbs / banned / synonyms / disambiguation), and the 13 `do-dont-pairs` (`ddp-01` … `ddp-13`) live here. If the research artefact below and `voice.yaml` disagree on any point, **`voice.yaml` wins** — re-verify each rule against it before writing.
- `.context/praxis/research/docs-voice-remediation-research.md` — §1 ("The verbal voice rulebook") is the pre-distilled rulebook content, already organised into hard mechanical rules (H1–H8), persona/register, voice signature/structure, terminology bank, the 13 do/don't pairs, and other load-bearing guidance. Use it as your compilation scaffold and starting structure, but treat it as a hypothesis subordinate to `voice.yaml`: the H-numbering (H1–H8) is the research artefact's own framing and is a useful greppable spine to carry forward, but confirm each H-rule's content against `voice.yaml`'s `punctuation` / `grammar` / `voice-signature` keys.
- `.context/brand/subjects/wp-component-editor/system/prompts/system-prompt.md` — format exemplar for the condensed-digest spirit of a compiled `system/`-tier consumption document (tone, density, how a compiled digest reads). Read it for shape, not content. (Note: this file lives under `system/prompts/`, not directly under `system/`.)
- `.context/praxis/specs/docs-voice-remediation/spec.md` — R6 defines the deliverable's contract (the sections the rulebook must carry and the provenance-header requirement); the Problem Statement explains *why* the em-dash ban and the `component`/`content type` terminology rules are load-bearing for this audience.

Also open the two handoff templates you will need before writing your output (they are always required for a generator run):

- `.context/praxis/templates/handoff/generator-result.md` — the schema for your `handoffs/generator-result-N.md` output.
- `.context/praxis/templates/handoff/process-reflection.md` — the schema for your `handoffs/process-reflection-generator.md` output.

Batch these reads in your first round so you do not fragment the authoring pass with a late discovery round.

## Provenance header — required, first thing in the file

The `system/` tier convention is a commented provenance header at the very top of the file that cites the canonical source and its underlying sessions. `voice.yaml`'s own header (its first block of `#`-prefixed lines) is the shape to mirror. Since `voice-rulebook.md` is markdown, render the provenance header as an HTML comment block or a fenced/quoted provenance note at the top — read `voice.yaml`'s header block at runtime and reproduce its citation set (the primary source plus each session file it names), adding `voice.yaml` itself as the direct source this rulebook condenses. Do not invent session filenames; copy the exact paths `voice.yaml` cites. State plainly in the header that this file is a condensed digest of `voice.yaml` and that `voice.yaml` remains authoritative where the two ever diverge.

## Required content — the rulebook must carry all of these

The rulebook is complete only when it condenses every one of the following from `voice.yaml`. The evaluator runs an enumerate-then-reconcile completeness pass against `voice.yaml`, so a missing rule or a dropped do/don't pair is a failure, not a stylistic choice.

1. **Hard mechanical rules — greppable.** Carry the full set the research artefact numbers H1–H8, each stated as a checkable rule: no em dashes ever (`—` U+2014 is an AI-writing tell for this audience; the three-beat renders with colons, full stops, and parentheses; also flag ` -- ` as a sentence break); sentence-case headings (proper nouns and genuine UI labels excepted); serial (Oxford) comma on lists of three or more; monospace for technical terms (identifiers, filenames, config keys) in backticks; exact proper-noun casing (`WordPress`, `Roots`, `Sage`, `SEK`; lowercase `sek` only as a code/token-namespace identifier, never in brand prose); code-block face discipline; no italics for emphasis; and banned terms are greppable bans in user-facing copy. Confirm each against `voice.yaml`'s `punctuation` and `grammar` keys before writing.

2. **Persona and register.** Creator-primary, Caregiver-secondary; Competence warmed by down-to-earth Sincerity; the shadow it never becomes is the self-indulgent clever maker; care-register equips toward action, never saccharine reassurance; enthusiasm is an undercurrent only and is the reader's reaction to comprehension, never brand-manufactured; audience is AI-skeptical Roots/Sage WordPress developers (and the editors they build for) whose trust is earned through specificity; the docs register specifically is the most precise, jargon only where it points more precisely, depth deferred to links. Include the `tone-by-context` map (marketing / onboarding / error / handover / docs / support) condensed to one line each.

3. **Voice signature / structure.** The three-beat ("here it is → why it is built that way → how that creates and protects meaning"); claim first, reasoning second; concrete over abstract; cut throat-clearing but keep the why-it-is-built-this-way sentences; never jargon as decoration; the error/recovery structure (own it → name the mechanism → protect the work / "nothing is lost" → equip the recovery); constraints as "guardrails that catch you, not walls that stop you." Carry the spectra values (`funny-to-serious`, `formal-to-casual`, `respectful-to-irreverent`, `enthusiastic-to-matter-of-fact`) with their one-line glosses.

4. **Terminology bank.** The full preferred list (with the short gloss `voice.yaml` gives each: `section`, `section type`, `field`, `field type`, `config`, `post type` (never `content type`), `handle`, `lost values` (UI label: Inactive Fields), `reconciliation`, `global section`); the verbs split by role (dev `build`/`define`; editor `compose`/`edit`; content-author `author`); and the full banned list. Preserve the two nuances that are load-bearing for this spec exactly as `voice.yaml` states them: (a) `component` is retired in all brand language, but React code identifiers are exempt (code surface, not brand surface); (b) `content type` → say `post type`. Also carry the synonyms and disambiguation notes condensed.

5. **The 13 do/don't pairs.** All of `ddp-01` … `ddp-13`, each carrying its id, its context tag, and its principle. You may condense the verbose `dont`/`do` example strings, but keep at least the `do` exemplar and the principle for each, and keep every id present — the evaluator checks all 13 are there.

6. **Other load-bearing guidance.** The anti-clever discipline; "never assert unearned trust — show the mechanism that earns it"; the meaning-survives-the-handover thesis as the emotional core. (Positioning-spine and marketing-facet material is out of scope — this is a voice-mechanics digest, not a positioning brief.)

## How to work

Read all runtime sources first. Draft the rulebook in one pass, organised under clear sentence-case H2 headings that mirror the six content areas above (a greppable structure the downstream evaluator and content tasks can navigate). Keep it condensed — this is a digest, not a copy of `voice.yaml`; the value is fast checkability, so prefer tight checkable statements over prose paragraphs for the hard rules, and reserve short prose for persona/signature where nuance matters.

The rulebook is itself brand prose about the brand voice, so **it must obey its own rules**: write it with no em dashes (use colons, full stops, parentheses), sentence-case headings, serial commas, backticked technical terms, and none of the banned words used as claims. A rulebook that violates the rules it documents is a self-evident failure. Run `rg -n '—' .context/brand/subjects/wp-component-editor/system/voice-rulebook.md` after writing and confirm zero hits before you hand off.

Count from the list, not from any heading: when you state "the 13 do/don't pairs" or "H1–H8", verify the count by counting the items you actually wrote, and confirm each id/rule against `voice.yaml`.

Keep it minimal. Do not add rules `voice.yaml` does not carry, do not editorialise beyond condensation, and do not create sibling files or helper fragments — one file, the rulebook.

## Acceptance reasoning (include in your handoff)

Because the evaluator runs an enumerate-then-reconcile completeness audit, your `handoffs/generator-result-N.md` must include an **Acceptance Reasoning** section that enumerates, not summarises, the contract the rulebook meets. Structure it so the evaluator can spot-check each claim:

- The file exists at `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` and carries a provenance header citing `voice.yaml` plus the exact session files `voice.yaml` cites (name them).
- Every hard mechanical rule H1–H8 is present — name the rulebook heading/line each lands under (draft these citations from an `rg -n` anchor grep run immediately after you write the file, not from memory).
- Persona, register, `tone-by-context` (all six contexts), voice signature, and the four spectra are present.
- The terminology bank is present: preferred list count, verbs by role, banned list count, and the two load-bearing nuances (`component` code-exempt; `content type` → `post type`) stated verbatim-faithful to `voice.yaml`.
- All 13 do/don't pairs (`ddp-01` … `ddp-13`) are present — confirm the count by grepping the ids.
- The self-conformance grep: `rg -c '—'` over the rulebook returns 0.

## Output format

Return your results following the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was authored, files changed (the one rulebook path), deviations (state "no deviations" explicitly if none — a likely deviation shape here is `voice.yaml` diverging from the research artefact's §1, which you resolve in `voice.yaml`'s favour and record), the Acceptance Reasoning section above, and lessons applied (this task's `lessons` array in `tasks/index.yaml` is empty; state that explicitly, and cite any universal lesson that was load-bearing such as `enumerate-then-reconcile-for-completeness-contracts` if you applied it to keep the digest complete).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction only, not on what you authored.

You do not run tests, type-check, or lint (there are none for this deliverable). You do not update task status or write progress entries. You do not run state-changing git commands and you do not commit — the orchestrator owns git. You do not spawn sub-agents.

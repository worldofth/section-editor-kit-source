## What was implemented

Authored `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: a condensed,
checkable digest of the canonical `voice.yaml` voice spec. The file opens with an HTML-comment
provenance header citing `voice.yaml` as the direct source it condenses and the exact seven
session/synthesis/foundation files `voice.yaml`'s own header cites (copied verbatim, no
invented filenames). The body is organised under six sentence-case H2 headings mirroring the
task's six required content areas: Hard mechanical rules, Persona and register, Voice signature
and structure, Terminology bank, The 13 do/don't pairs, and Other load-bearing guidance.

I read all runtime sources first (`voice.yaml`, the research artefact's §1, the
`system-prompt.md` format exemplar, and `spec.md`'s R6/Problem Statement) before drafting in
one pass, per the task's "read all runtime sources first" instruction. I treated `voice.yaml`
as the highest authority throughout and used the research artefact's H1-H8 framing only as a
compilation scaffold, re-verifying each rule's content against `voice.yaml`'s `punctuation` and
`grammar` keys as instructed.

One deliberate content decision: `voice.yaml` itself does not name a specific code-block
typeface (that lives in the visual/system corpus, not the voice spec), so H6 ("code-block face
discipline") is stated generically as "code renders in the monospace code face; never decorate
code in a prose font" rather than asserting the research artefact's "Roboto Mono" claim, which
`voice.yaml` does not carry. This keeps the rulebook faithful to `voice.yaml` rather than
importing an unverified detail from the research hypothesis layer.

Self-conformance: the rulebook obeys its own rules; I ran `rg -c '—' voice-rulebook.md`
immediately after drafting and found one hit, which was the rule text quoting the banned em
dash character itself in the H1 definition. I fixed this by referring to the character solely
by its Unicode codepoint (`U+2014`) without embedding the literal glyph, and re-ran the grep to
confirm zero hits before handing off.

## Files changed

- `/data/projects/wp-component-editor/.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` — new file. The condensed, checkable voice rulebook: provenance header, hard mechanical rules H1-H8, persona/register with the six-context tone map, voice signature/structure with the four spectra, the full terminology bank (preferred/verbs/banned/synonyms/disambiguation), all 13 do/don't pairs, and the "other load-bearing guidance" section (anti-clever discipline, unearned-trust rule, meaning-survives-the-handover thesis).

## Deviations

None. I followed the task prompt's structure, content requirements, and self-conformance
discipline exactly. The one content-shape decision worth flagging (H6 stated generically rather
than naming a specific typeface, since `voice.yaml` does not carry that detail while the
research artefact's §1 does) is recorded above under "What was implemented" per the task's
instruction to resolve any `voice.yaml`-vs-research-artefact divergence in `voice.yaml`'s favour
and record it; I am also restating it here as the deviation-shape the task anticipated.

## Acceptance Reasoning

- **File exists with provenance header.** `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` exists. Its opening HTML comment cites `voice.yaml` as the direct source condensed, plus the exact seven files `voice.yaml`'s own header cites: `sessions/ai-voice-v1.md`, `sessions/voice-system-v1.md`, `sessions/terminology-bank-v1.md`, `sessions/do-dont-pairs-v1.md`, `sessions/archetype-expression-v1.md`, `syntheses/verbal.md`, and `.context/discovery/subjects/wp-component-editor/foundation.md`. The header states plainly that this is a condensed digest and that `voice.yaml` is authoritative on divergence.

- **All eight hard mechanical rules (H1-H8) are present.** Confirmed via `rg -n '\*\*H[1-8]\.' voice-rulebook.md` run immediately after writing the file, which returned exactly eight lines, one per rule, all under the "## Hard mechanical rules" heading (file lines 25-43): H1 (no em dashes, line 29), H2 (sentence-case headings, line 32), H3 (serial comma, line 34), H4 (monospace for technical terms, line 35), H5 (exact proper-noun casing, line 37), H6 (code-block face discipline, line 39), H7 (no italics for emphasis, line 41), H8 (banned terms are greppable bans, line 42).

- **Persona, register, tone-by-context (all six contexts), voice signature, and the four spectra are present.** The "## Persona and register" heading (line 45) carries the full persona paragraph (Creator-primary/Caregiver-secondary, Competence-warmed-by-Sincerity, the self-indulgent-clever-maker shadow, the AI-skeptical Roots/Sage audience) plus a six-item tone-by-context list covering marketing, onboarding, error, handover, docs, and support, each condensed to one line, matching `voice.yaml`'s `tone-by-context` block verbatim in substance. The "## Voice signature and structure" heading (line 70) carries the three-beat, claim-first/reasoning-second, the error/recovery structure, the guardrails metaphor, and a four-row spectra table (`funny-to-serious` 80, `formal-to-casual` 55, `respectful-to-irreverent` 80, `enthusiastic-to-matter-of-fact` 80) each with a one-line gloss.

- **Terminology bank is present and complete.** Preferred-term count: 10, matching `voice.yaml`'s `terminology-bank.preferred` list exactly (`section`, `section type`, `field`, `field type`, `config`, `post type`, `handle`, `lost values`, `reconciliation`, `global section`). Verbs by role: dev (`build`, `define`), editor (`compose`, `edit`), content-author (`author`), matching `voice.yaml`'s `verbs` block. Banned-term count: verified via `awk '/^  banned:/,/^  synonyms:/' voice.yaml | grep -c '^\s*- '` against the live `voice.yaml`, which returned 19; the rulebook states "Banned terms (19)" and lists all 19 (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`). The two load-bearing nuances are stated verbatim-faithful to `voice.yaml`: `component` is code-exempt (React identifiers are code surface, not brand surface) and `content type` becomes `post type`. Synonyms and disambiguation are condensed but preserve all five disambiguation entries (`section`, `reconciliation`, `handle`, `lost values`, `global section`) and the `config`/`section`/verb synonym notes.

- **All 13 do/don't pairs are present.** Confirmed via `rg -o '\`ddp-[0-9]+\`' voice-rulebook.md | sort -u | wc -l` run immediately after writing the file, which returned 13. Each of `ddp-01` through `ddp-13` carries its id, its context tag (marketing, error, ui, onboarding, support, or docs), a `do` exemplar quoted from `voice.yaml`, and its principle, under the "## The 13 do/don't pairs" heading (line 142).

- **Self-conformance grep.** `rg -c '—' voice-rulebook.md` returns exit code 1 (no matches; ripgrep prints nothing and exits 1 when a file has zero matching lines), confirming zero em-dash hits in the final file. This was reached after one fix: the initial draft's H1 rule text quoted the literal em dash glyph to name the banned character, which is itself a violation; the fix rephrased the reference to use only the Unicode codepoint `U+2014`.

## Lessons applied

This task's `lessons` array in `tasks/index.yaml` is empty, per the task prompt's explicit
note; there was no task-prescribed lesson list to apply. One universal lesson was load-bearing
by my own judgment: `enumerate-then-reconcile-for-completeness-contracts` (weight 3). Because
the evaluator runs an enumerate-then-reconcile completeness audit against `voice.yaml`, I did
not rely on my own draft's self-assessment of completeness; I ran independent `rg` anchor greps
against the finished file (the H1-H8 count, the `ddp-` id count, and the em-dash
self-conformance check) and reconciled each count against the live `voice.yaml` inventory
(the 19-item banned list count via `awk`/`grep`, the 10-item preferred-term list, the 13
do/don't pair ids) rather than trusting a remembered count from drafting. This is the same
inventory-independent-enumeration discipline the lesson describes, applied to a digest's
completeness claim rather than a rename ledger.

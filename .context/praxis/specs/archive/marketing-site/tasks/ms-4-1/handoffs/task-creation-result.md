# Task Creation Result — ms-4-1

## Task overview

- **ID**: ms-4-1
- **Title**: Brand-conformance editorial pass across all pages (gate green + lead-message/CTA/voice)
- **Phase**: 4 (copy conformance + editorial), the only implementation task of the phase
- **What it accomplishes**: Drives the ms-1-5 brand-conformance Vitest gate (`marketing-test`) green across every scanned file, then runs the editorial pass against SEK's voice + messaging system so the assembled site's copy conforms: lead with concern-unification (not data-loss), parallel-doors CTAs, sentence-case headings, italics→weight, exact proper-noun casing, category noun "section editor for WordPress", and zero manufactured social proof (pre-launch). Copy-only — no layout, component API, href, or flag changes. Corroborates assumption A3 (gate over-trigger), which is already Confirmed at Phase 3 (ms-3-2) — the full-site sweep adds corroborating evidence without re-closing or rewriting its provenance.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md` via the named `self-contained-astro-subpackage` sub-profile (empty `context[]` + annotated runtime-read list), reshaped as a **content-authoring** brief (the deliverable is copy edits over landed content, not new code). Combines the general.md "Cross-cutting capability/constant changes" / enumerate-then-reconcile discipline for the 19-term banned-word sweep (a completeness contract, reconciled row-by-row into a durable greppable per-page checklist, not a sample).
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile (marketing-type-check + marketing-test + marketing-build, no browser), plus an independent completeness-contract re-enumeration and a two-pass editorial audit (`two-pass-acceptance-audit`, weight 3).
- **Documentation**: `templates/documentation/deviation.md` — editorial latitude (possible structural lead-message reshaping) means deviations are expected.

## Validations rationale

`[marketing-type-check, marketing-test, marketing-build]`. All confirmed in `config/commands.json`. `marketing-test` is the hard automated bar — it is the voice gate this task exists to drive green, so it carries the most weight. `marketing-build` confirms every edited `.astro` still compiles. `marketing-type-check` (`astro check`) is cheap insurance that a copy edit inside a `.astro` did not break an expression/attribute across a many-file text pass. No `browser`: a copy pass introduces no interaction surface; the visual reality-test of the editorialised pages is ms-4-review's job. This converts the create-tasks index default `[test, build]` to the marketing-scoped tokens (the Isolated Sub-Package convention established across Phases 1–3) and adds `marketing-type-check`; human-confirmed at authoring.

## Prompt design choices

- **Primary sweep target is the section components, not the pages.** The Phase-3 execution briefing confirmed copy lives mostly in `src/components/sections/*.astro` (pages compose via slots and mostly do not restate copy); pages carry only specific page-owned inline prose (Home hero, starter-kit connective row, how-it-works prose intro + its only `<h1>`, compare tier chooser, article keep-reading row). The prompt names both surfaces and flags that editing only pages would miss most copy.
- **Completeness over sampling, landed in a greppable artefact.** The banned-word bar is a completeness contract (`enumerate-then-reconcile-for-completeness-contracts`, weight 3): the prompt mandates an inventory-independent per-stem `rg -oi` distinct-token sweep, reconciles every distinct hit to exactly one disposition (reword / allowlist-with-reason / verified-absent), and lands the reconciliation in a per-page editorial checklist IN THE HANDOFF (durable, independently checkable), not loose prose.
- **Allowlist discipline encoded precisely.** `BANNED_TERM_ALLOWLIST` is content-anchor keyed and invites Phase-4 additions; the prompt restricts additions to genuine Tailwind-utility/CSS collisions (the `block` display utility on a class string) with inline reasons, and warns that an anchor must remain a substring of the edited line or it silently stops protecting. The em-dash gate is absolute — no em-dash allowlist.
- **Gate regex nuances stated** so the generator does not break code chasing a false positive: `component` is `\b`-bounded/singular (React import-path plurals are exempt code surface), `block` is hyphen-guarded, `custom` excludes `custom propert(y|ies)`.
- **Hidden article copy is in scope.** `SHOW_ARTICLES=false` only suppresses render; the gate reads files on disk and the copy must be launch-ready, so `article.astro` + article components + the five `MechanismSpine` link labels get the editorial pass.
- **Lead-message reshaping flagged as possibly structural.** Per `messaging-hierarchy-v1.md`, the lead is concern-unification/co-location, not data-loss; the prompt authorises a structural hero reshaping (recorded as a deviation) rather than forcing a word-swap.
- **Boundaries hard-set to copy-only**: no href/API/flag/layout change, `src/config/*.ts` untouched, the four `href="#"` exemptions + URL threading preserved, no manufactured social proof, no single-funnel CTA (a CTA is composite — warm framing + direct accessible action).

## Concerns and risks

- **Editorial judgment is the real work.** The automated gate is mechanical, but the editorial pass (lead message, CTA model, hype removal) is judgment against the brand system. The evaluator's two-pass audit + the meaningful ms-4-review human-decision gate (`requires_human_review: true`) are the safeguards; the plan flagged ms-4-1 as a co-authoring candidate and the human confirmed the autonomous-generator path at authoring with the review kept substantive.
- **Lead-message reshaping may ripple structure.** If the Home hero currently leads with data-loss, the fix is a reshaping, not a swap — expected and recorded as a deviation, but it is the most likely place the copy-only boundary bends. The evaluator confirms any structural change was a sanctioned lead reshape, not silent scope creep.
- **Allowlist anchor orphaning.** A late copy edit can move a line an allowlist `context` anchor matched, silently dropping protection; both the generator's final-sweep self-check and the evaluator's allowlist-integrity check guard this.
- **A3 is already Confirmed — corroborate, do not re-close.** The live `spec.md` AVL records A3 as `Confirmed` at Phase 3 (ms-3-2). The documentation prompt was corrected (authoring-review finding A-1) to treat ms-4-1's full-site sweep as corroborating evidence and to explicitly NOT rewrite A3's `Validated When` to Phase 4 (which would regress the ms-3-2 provenance); ms-4-review's review + doc prompts check for exactly that non-regression.

## Lessons prescribed

`[enumerate-then-reconcile-for-completeness-contracts]` (from the index `lessons` array; weight 3) — the full-site 19-term banned-word sweep is a completeness contract, reconciled row-by-row into the greppable per-page checklist, not sampled. The prompt also embeds `test-failures-never-out-of-scope` (weight 5) discipline throughout (the voice gate is the hard bar; a red gate is never a pass-eligible state) even though it is not in the index `lessons` array, because the gate IS this task's acceptance criterion.

## Authoring-review fixes applied (Phase-4 REQUEST_CHANGES)

- **A-1 (AVL A3 provenance)**: corrected the A3 framing in all four prompts (ms-4-1 documentation, ms-4-review review + documentation, and this handoff's Concerns). A3 is already `Confirmed` at Phase 3 (ms-3-2) in the live spec.md; the prompts now treat the Phase-4 full-site sweep as corroboration and forbid rewriting `Validated When`, with ms-4-review checking the non-regression. Prevented a haiku documentation step from silently regressing an accurate terminal record.
- **P-1 (copy-only boundary tension)**: added an explicit carve-out to the generator's Boundaries section for the sanctioned lead-message/CTA reshaping — prose-beat reorder/rewrite within the existing component only, no API/markup/prop/class/href change, recorded as a deviation and gated at ms-4-review; a reshape that would need component-markup changes is a blocker, not an over-reach. Removes the only internally inconsistent instruction in the set.
- **A-2 (model reconciliation)**: bumped the ms-4-1 generator and evaluator steps from the standard-pipeline sonnet default to `opus`, matching the task's `default_model: opus` and the plan's brand-sensitivity / co-authoring-candidate flag. Documentation stays haiku.

## Catalogue observation (for the phase review)

The content-authoring editorial-pass shape used here — empty `context[]` + a brand-system runtime-read list + a per-page editorial checklist as the documented deliverable + an enumerate-then-reconcile banned-word sweep — will recur in Phase 5 (legal pages) and Phase 6 (kit READMEs), both of which the plan tags "general.md (Content-Authoring Adaptation)". If a third application confirms the shape, ms-4-review (or a later phase review) should consider promoting it to a named `generator/` content-authoring variant and recording it in `composition-diagram.md`. Flagged here for the Phase-4 review to weigh.

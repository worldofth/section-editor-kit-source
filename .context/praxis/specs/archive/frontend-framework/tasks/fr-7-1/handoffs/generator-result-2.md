# Generator Result — fr-7-1: `library` route SKILL (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with two findings, both targeted prose overclaims/portability hits in `.frameworks/frontend/routes/library/SKILL.md`. Everything else the evaluator audited — Phase S (structural), Phase P (archetype pattern-parity against the `brand` orchestrator), Phase Pin-Parity (the load-bearing four-way `cross-source-schema-parity` schema audit), the runtime-re-read embedding check, and the rest of Phase Q — was certified clean and is preserved unchanged in this iteration. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### Finding 1 — `playground` token in a negation sentence with no infra carve-out (Phase Po, line 16)

The evaluator's Phase Po portability grep (`rg -in "...|playground|design:dev|agent-browser|..." .frameworks/frontend/routes/library/SKILL.md`) found one hit on the noun "playground" at line 16, inside a negation sentence disclaiming that the route drives it ("It never fans out a variant, never opens the playground, and never runs the visual gate itself — those stay `design`'s job."). Unlike `design` (fr-6-1), which earns a positive-Boundaries-statement carve-out for `playground`/`agent-browser` references, `library` drives no framework infra at all and the task's portability directive gives it no carve-out — any `playground` token there is an ordinary finding, not permitted infra, regardless of whether the sentence is negation prose.

Fixed by rephrasing the sentence to describe the same boundary without the noun "playground," per the evaluator's suggested direction: "It never fans out a variant, never runs a live design session, and never runs the visual gate itself — those stay `design`'s job." (`.frameworks/frontend/routes/library/SKILL.md` line 16). Re-ran `rg -in "playground" .frameworks/frontend/routes/library/SKILL.md` and `rg -in "design:dev|agent-browser" .frameworks/frontend/routes/library/SKILL.md` — both zero hits.

### Finding 2 — cross-route overclaim of `design`'s re-entry outcome (Suggestion Flow priority step 1, line 70; Element 2, line 105)

Both passages asserted that dispatching to `/frontend design {target} {page}` for a page that already carries the reused pin results in "landing on `design`'s own 'refine an existing pin' re-entry outcome" — an unhedged claim that `design` auto-lands on that specific outcome. Re-read `design`'s live Element 1 (Re-entry Detection) directly (`.frameworks/frontend/routes/design/SKILL.md` line 109): it presents a conversational summary, then "offer[s] three routing outcomes, and wait for the user's choice — no auto-dispatch" (Design another altitude / Refine an existing pin / Start a fresh fan-out). The human must explicitly pick "refine" from that three-option menu; `design` never lands there automatically. The unhedged phrasing ran against the generator prompt's own caution (line 82: "verify the design SKILL's actual re-entry prose before asserting the pairing... do not overclaim a dispatch shape the design SKILL does not implement") — a caution priority step 2's cross-page case had already honoured correctly, but step 1's phrasing (the case where the overclaim risk is actually live) had not.

Fixed both passages to name "refine an existing pin" as one option `design`'s re-entry menu offers, not an automatic landing point:

- Suggestion / Browse-and-Reuse Flow, priority step 1 (`.frameworks/frontend/routes/library/SKILL.md` line 70): now reads "...dispatching to `/frontend design {target} {page}`, where `design`'s own re-entry menu will offer 'refine an existing pin' as one of three routing options for that page, alongside designing another altitude or starting a fresh fan-out — the choice among those three stays the user's, not this route's."
- Element 2 (`.frameworks/frontend/routes/library/SKILL.md` line 105): now reads "...`/frontend design {target} {page}` when the reused pin already belongs to the page being composed (where 'refine an existing pin' is one of three options `design`'s own re-entry menu offers the user for that page, not an outcome this route selects on the user's behalf), and..."

Re-ran `rg -n "landing on \`design\`'s own" .frameworks/frontend/routes/library/SKILL.md` — zero hits (the overclaiming phrase shape is gone). Re-ran `rg -n "refine an existing pin" .frameworks/frontend/routes/library/SKILL.md` — both hits (lines 70, 105) now carry the hedged "one of three options" framing.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.frameworks/frontend/routes/library/SKILL.md` | Finding 1 fix (line 16, `playground` → `a live design session`); Finding 2 fix (lines 70 and 105, re-entry outcome reworded from an automatic landing point to one of three menu options) |
| `/data/projects/wp-component-editor/.context/praxis/specs/frontend-framework/tasks/fr-7-1/handoffs/index.yaml` | Appended the iteration-2 generator row |

## No Changes to Other Files

Every other passage of `.frameworks/frontend/routes/library/SKILL.md` is unchanged from iter-1 — the frontmatter, Philosophy and Lifecycle Role (apart from the one line-16 sentence), Context Loading on Startup, Pre-init Refusal, the rest of the Suggestion / Browse-and-Reuse Flow, Element 1, Element 3 (the pin-schema read contract — the load-bearing parity surface — untouched), Boundaries, and What This Route Does NOT Do all carry forward byte-identical to what the iter-1 evaluator certified clean in Phase S, Phase P, and Phase Pin-Parity. No template, spec Data Models, or `design` SKILL edit was made in this iteration either — consistent with the canonical direction-of-fix (align `library` to the other three sources, never the reverse).

## Deviations

None beyond the four already recorded in `generator-result-1.md` lines 15–25 (suggestion-surface shape re-derivation, element-contract shape, pin-grouping approach, write-scope resolution) — all four carry forward unchanged; this iteration made no new deviations, only the two evaluator-directed prose fixes above.

## Coordination notes

Unchanged from `generator-result-1.md` lines 27–29 — this SKILL remains the fourth and final source in the `cross-source-schema-parity` pin-schema contract; no template, spec, or `design` SKILL edit was made in either iteration.

## Lessons applied

`cross-source-schema-parity` (weight 5) carry-forward unchanged from `generator-result-1.md` lines 31–33 — the four-way parity surface, the anchor sentence, and the runtime re-read discipline were untouched by this iteration's fixes, and Phase Pin-Parity in `evaluator-result-1.md` certified all of it clean independently of the two findings being fixed here.

This iteration additionally reinforces `spec-assumption-verification`'s template-author-embeds-runtime-reverification sub-pattern in spirit: Finding 2's fix required re-reading `design`'s live Element 1 prose directly (`rg -n "Re-entry|refine an existing pin|three routing" .frameworks/frontend/routes/design/SKILL.md`) rather than trusting the iter-1 draft's paraphrase of it, confirming the exact three-option menu shape before rewording — the same "verify against the live source, don't propagate a paraphrase" discipline the lesson prescribes for the pin schema, applied here to a sibling route's dispatch contract instead of a data schema.

## Light behavioural coverage (two-scenario self-walk)

Carry-forward unchanged from `generator-result-1.md` lines 35–43, with one refinement: Scenario A's dispatch sentence ("the route dispatches `/frontend design website pricing` without further ceremony, landing on `design`'s Phase 1 re-entry flow") already described the landing generically as "design's Phase 1 re-entry flow" rather than asserting the specific "refine" outcome, so it required no change — it was already consistent with the hedged framing this iteration applies to the SKILL's own prose. Re-checked against the iter-2 SKILL text: acceptance still fires only on an explicit "yes"/named-pin acceptance (Element 2), dispatch still happens without ceremony once accepted, and no phase gate appears anywhere in either scenario's walk. Both scenarios remain consistent with the corrected SKILL.

## Acceptance Reasoning

The enumerable parity contract (five `meta.yaml` keys, four `rationale.md` sections, four-file set, `pin-id` scheme) and its verification locations carry forward unchanged from `generator-result-1.md` lines 45–61 — none of those passages were touched by this iteration's two fixes, and Phase Pin-Parity in `evaluator-result-1.md` independently re-ran every schema grep against the live file and certified all ten rows clean.

**Self-grep results re-run after this iteration's two fixes:**

- `rg -in "playground" .frameworks/frontend/routes/library/SKILL.md` — **0 hits** (was 1 hit at line 16 before the fix). Clean.
- `rg -in "design:dev|agent-browser" .frameworks/frontend/routes/library/SKILL.md` — 0 hits (unchanged from iter-1).
- `rg -n "landing on \`design\`'s own" .frameworks/frontend/routes/library/SKILL.md` — **0 hits** (the overclaiming phrase shape is gone; both line-70 and line-105 passages now name "refine an existing pin" as one of three menu options).
- `rg -n "refine an existing pin" .frameworks/frontend/routes/library/SKILL.md` — 2 hits (lines 70, 105), both carrying the hedged "one of three routing options" / "not an outcome this route selects on the user's behalf" framing.
- `rg -n 'variant-basis' .frameworks/frontend/routes/library/SKILL.md` — 3 hits, unchanged from iter-1 (Context Loading step 6, Element 3 bullet 3, Element 3 hyphenation paragraph).
- `rg -n 'interactivity-flags' .frameworks/frontend/routes/library/SKILL.md` — 2 hits, unchanged from iter-1.
- `rg -n 'variant_basis|interactivity_flags' .frameworks/frontend/routes/library/SKILL.md` — 0 hits, unchanged.
- `rg -n '## Why this one won|## Tokens and decisions it embodies|## Interactivity carried forward|## Provenance' .frameworks/frontend/routes/library/SKILL.md` — all four present, in order, unchanged.
- `rg -in "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/library/SKILL.md` — 0 hits, unchanged.
- `rg -n '^### Phase [0-9]' .frameworks/frontend/routes/library/SKILL.md` — 0 hits, unchanged.
- `rg -n 'wp-component-editor' .frameworks/frontend/routes/library/SKILL.md` — 0 hits, unchanged.
- Full Phase Po token sweep re-run (`rg -in "wp-component-editor|wce-config|site/web/app|sek\.dev|tom-hopkins|wordpress|wp-admin|npm run|make up|make down|make ps|docker|playground|design:dev|agent-browser|blade|sage|alpine|laravel" .frameworks/frontend/routes/library/SKILL.md`): the `playground` hit is gone; the remaining hits are the same false-positive `sage`-inside-"message" substrings and the one genuine, already-dispositioned `Blade` boundary sentence at line 135 (mirrors `design`'s own boundary sentence verbatim, per the iter-1 evaluator's keep-illustrative disposition) — no new findings introduced by this iteration's edits.

Both findings from `evaluator-result-1.md`'s `feedback:` block are resolved as targeted prose edits with no structural rework, exactly as the verdict anticipated ("Two findings, both fixable as targeted prose edits (no structural rework needed)"). Everything the iter-1 evaluator certified clean — Phase S, Phase P, Phase Pin-Parity, the runtime-re-read embedding, and the remainder of Phase Q — remains unregressed.

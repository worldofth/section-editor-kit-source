# Session 006: dvr-3-1 documentation — construction-aware em-dash conversion validates A1 with partial evidence

**Task:** dvr-3-1 — Remediate index.mdx + getting-started (3 pages)  
**Phase:** 3 (Content voice remediation)  
**Status:** passed  
**Type:** deviation  
**Session number:** 6  
**Timestamp:** 2026-09-18T00:00:00Z

## Summary

Documentation step completed for dvr-3-1 (remediate three docs-site pages: `index.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`). The generator and evaluator have confirmed the task complete: all U+2014 em dashes removed (46 → 0 across the three pages), all 46 conversions construction-aware per the remediation approach, five conversions forced genuine sentence restructures (recorded as deviations), meaning preserved across all five, terminology fixes applied, heading policy applied (`## Step N: ...` format), and `docs-build` passed at exit 0 with all three pages rendered cleanly.

The task is the first content batch exercising assumption A1 (construction-aware conversion preserves meaning with no comma-splices). Both generator and evaluator independently confirmed A1 held cleanly across all 46 conversions on all three pages. Per the partial-evidence disposition, A1's status is updated to `Pending` with grounded partial evidence (one batch of three pages, worst-offender page included) recorded, while staying Pending rather than overclaiming to Confirmed on a single batch. A4 (heading policy) is partially exercised (five `## Step N:` headings converted; label capitalization policy deferred to dvr-3-4 and dvr-3-6 where label-capitalization judgment concentrates). A5 judgment applied: one existing "block editor" term (naming WordPress's Gutenberg product, not SEK's primitive) correctly left as-is per the rulebook's frame-ownership logic.

No coordination notes deferred (no generated fragments imported; generator confirmed via grep).

### Git status

Changes grounded in reality:

```
 M docs-site/src/content/docs/index.mdx (8 changed lines)
 M docs-site/src/content/docs/getting-started/install.mdx (20 changed lines)
 M docs-site/src/content/docs/getting-started/your-first-section.mdx (60 changed lines)
 M .context/praxis/specs/docs-voice-remediation/tasks/dvr-3-1/handoffs/index.yaml (bookkeeping)
```

Per `git diff --stat`: 55 insertions, 45 deletions across the three pages.

## Per-Page Results

### index.mdx: em-dash 3 → 0

| Change | Detail |
|--------|--------|
| Frontmatter `description` | Reworded from "Documentation for the Section Editor Kit (SEK) WordPress component editor." to "Documentation for Section Editor Kit (SEK), a config-driven section editor for WordPress." — removed retired "component editor" phrasing, aligned with page's hero tagline |
| JSX `LinkCard` title attributes | `"3. Defining Sections — for developers"` → `"3. Defining Sections: for developers"` and `"4. Editing — for content editors"` → `"4. Editing: for content editors"` (em-dash to colon, clean punctuation swap) |
| Body prose | One em-dash split into two sentences for clarity (generator deviation 1 rationale applied) |

**Terminology fix (required change):** frontmatter `description` now uses terminology bank's actual primitive (`section`) and modeled on page's own hero tagline, resolving the index.mdx meta-description required fix from task-creation research.

### install.mdx: em-dash 11 → 0

| Conversions | Count | Type |
|---|---|---|
| Explanatory constructions → colons | 5 | Clean punctuation swap |
| Appositive/list constructions → parentheses | 3 | Clean punctuation swap + 1 required comma insertion (deviation 4) |
| Frontmatter `description` | 1 | Em-dash to colon |
| Other conversions | 2 | Clean punctuation swaps |

**Judgment call preserved:** line 31 retains "the block editor" (naming WordPress's Gutenberg product, not SEK's primitive) — per the rulebook's frame-ownership logic, this names an external surface SEK replaces, not SEK's own vocabulary, consistent with A5 disposition.

### your-first-section.mdx: em-dash 32 → 0

| Conversions | Count | Type |
|---|---|---|
| `## Step N —` → `## Step N:` heading policy | 5 | Heading-level format conversion, no capitalization changes needed |
| Explanatory constructions → colons | Multiple | Clean punctuation swaps |
| Appositive constructions → parentheses | Multiple | Clean punctuation swaps |
| Definition-list items | 3 | Construction-specific conversions (parentheses/colon per construction) |
| Image alt text | 1 | Em-dash to colon |
| Embedded YAML `description:` field | 1 | Recast as prepositional phrase (deviation 2) |
| Blade template lead-in | 1 | Recast with connecting verb (deviation 3) |

**Heading policy applied:** All five `## Step N —` headings now read `## Step N: Write the config`, `## Step N: Write the template`, `## Step N: Register the handle`, `## Step N: Add it in the editor`, `## Step N: See it render` (existing sentence-case step text preserved; no capitalization changes needed).

## Deviations from Plan

Five conversions forced genuine sentence restructures rather than clean punctuation swaps. All restructures preserve the exact technical claim or reassurance of the original — no fact, step, path, attribute, or behavior was dropped or altered, only how the clauses are joined.

**Deviation 1 — `your-first-section.mdx:24`: "prerequisites" → two sentences**  
Original: `"These are the only prerequisites — there are no hidden ones:"`  
Restructured to: `"These are the only prerequisites. There are no hidden ones:"`  
Rationale: Two trailing punctuation marks were in play (the em dash, then the list-introducing colon). A colon-for-dash swap would have produced two colons doing different jobs in one sentence. The restructure preserves both original claims (this is the complete list; nothing is held back) as two sentences instead of one dash-joined sentence. The colon before the bullet list below is preserved. Meaning fully preserved; both original claims survive as two sentences instead of one.

**Deviation 2 — `your-first-section.mdx:50` (inside fenced `blocks/promo.yaml` example, `description:` field value):**  
Original: `"A small promo band — headline plus a short intro paragraph."`  
Recast to: `"A small promo band with a headline and a short intro paragraph."`  
Rationale: A colon-for-dash swap risked an ambiguous second colon inside an unquoted YAML plain scalar already introduced by `description:`. Recast as a prepositional phrase instead (wording-level, not mechanical punctuation swap). The fact described (a promo band composed of headline + intro paragraph) is unchanged. The recast now mirrors the identical phrasing used earlier in the page's own prose ("a small \"promo\" band with a headline and an intro paragraph," lines 17-18), which increases internal consistency rather than reducing it. Meaning preserved via phrasing alignment.

**Deviation 3 — `your-first-section.mdx:107` (Blade template lead-in):**  
Original: `"The same template in a Sage theme — Blade's unescaped \`{!! !!}\` because ..."`  
Recast to: `"The same template in a Sage theme, using Blade's unescaped \`{!! !!}\` because ..."`  
Rationale: A second colon would have crowded the one already introducing the fenced code block below. Recast with a connecting verb rather than a bare punctuation swap. Preserves the exact technical claim (the Blade form uses unescaped output because `$sekAttr` and `sek_text()` are pre-escaped) while avoiding colon crowding. The fragment still leads into the code block consistent with the original fragment style. Meaning preserved via connecting verb.

**Deviation 4 — `install.mdx:11-12` (starter-kit-path appositive):**  
Original: `"...already wired — section configs, templates, and post-type configs all present — so you can open..."`  
Restructured to: `"...already wired (section configs, templates, and post-type configs all present), so you can open..."`  
Rationale: The two-dash appositive converted to parentheses required inserting a comma before "so" to keep the resulting sentence grammatical after the parenthetical closes. No fact changed; this is a punctuation-mechanics addition (the comma), not a meaning change. The parenthetical remains a side-note; the main claim (already wired) and the consequence (so you can open) remain intact. Meaning preserved; grammatical structure corrected for parenthetical form.

**Deviation 5 — `install.mdx:31` "the block editor" — judgment call preserved**  
The rulebook bans `block` when it names SEK's own primitive (SEK's primitive is `section`, never `block`). This sentence names WordPress's own real product, the Gutenberg block editor, to say which native WordPress surface SEK replaces: `"SEK only replaces the block editor for a post type when a config resolves for it"`. The rulebook's `component`/`block` bans exist specifically to keep SEK's own vocabulary off the retired/Gutenberg-owned frame, which this sentence does not do. This accurate, necessary reference to WordPress's own product was correctly left as-is. Flagged explicitly because a naive banned-term grep matches the string `block` despite the non-violation rationale.

## Meaning Preservation Evidence (A1)

Both the generator and the evaluator (independent re-read) confirmed all 46 conversions across the three pages preserved meaning.

**Per-deviation meaning check (generator + evaluator independent re-read):**
- Deviation 1 (prerequisites split): both original claims (complete list; nothing held back) survive intact; colon before bullet list preserved. No drift.
- Deviation 2 (promo.yaml description recast): same fact (promo band with headline + intro paragraph) preserved; now mirrors page's own phrasing elsewhere, increasing consistency. No drift.
- Deviation 3 (Blade lead-in recast): exact technical claim (Blade unescaped because of pre-escaping) preserved; remains sentence fragment leading into code block. No drift.
- Deviation 4 (starter-kit appositive parenthetical): grammatical, no fact changed, side-note is side-note, main claim intact. No drift.
- All other 41 conversions (clean punctuation swaps: colon-for-explanatory, parens-for-appositive) read as clean swaps with no comma-splices, no run-ons, no dropped information, no shifted emphasis (independent re-reads confirmed).

**Truthfulness pin:** Every code-adjacent claim verified against the diff: `blocks/<handle>.yaml`/`blocks/<handle>.php` paths, `templatePath` dotted-path rule, `.sek.yml` `postTypes`/`sections` keys, `$data`/`$sekAttr` semantics, `sek_text()`/`sek_image()`/`icon()` helpers, `_sek_data` post-meta, `main.yaml` fallback rule, PHP 8.2+, starter-kit vs plugin-only distinction — all byte-identical pre/post edit modulo punctuation. All code blocks (YAML/PHP/Blade) untouched.

**Evaluation detail:** Both generator and evaluator performed the independent meaning-preservation read per the task's explicit A1 evidence requirement. Neither found meaning drift across the five restructured conversions or any of the 41 clean punctuation swaps.

## Assumption Validation Log Audit

Spec AVL has five rows (A1–A5). This task is the first content batch exercising A1 and partially exercising A4 and A5.

**A1 — Construction-aware `—` conversion preserves meaning with no comma-splices**

**Initial Status:** Assumed (medium confidence) → **Current Status:** Pending (updated with partial evidence)

Updated cells:
- **Validated When:** Phase 3 (dvr-3-1) — partial
- **Validation Method:** Construction-aware line-edit audit across 46 conversions on three pages (index.mdx 3, install.mdx 11, your-first-section.mdx 32); five conversions forced sentence restructures (recorded as deviations), all restructures preserve exact technical claims and reassurances; meaning-preservation read performed independently by both generator and evaluator; no comma-splices, no run-ons, no dropped information detected across all 46 conversions.
- **Outcome:** Construction-aware conversion preserved meaning cleanly on the first three-page batch including the worst-offender page (your-first-section.mdx: 32 em dashes). Five restructured conversions preserved exact claims via different clause-joining strategies; 41 clean punctuation swaps succeeded. Stays Pending — not overclaimed to Confirmed on a single batch's evidence before remaining six content tasks run.

**A2 — A small allowlist keeps the banned-term gate low-false-positive**

**Status:** Pending (no status change — not exercised by this batch)

This batch's three pages carried zero hits for the 19-term banned-term list and zero component uses (per terminology check). Low evidence level for A2 validation; stays Pending.

**A3 — The generated em dashes come only from the two `generate.mjs` format strings**

**Status:** Confirmed (no change — already closed by Phase 2 dvr-2-1)

Generator confirmed via grep: no imported `_generated/*.mdx` fragment in any of the three pages; none of the three pages exercised this assumption. No coordination note deferred.

**A4 — Retaining genuine UI-label heading capitalization is the right policy**

**Initial Status:** Assumed (medium confidence) → **Current Status:** Pending (updated with partial evidence)

Updated cells:
- **Validated When:** Phase 3 (dvr-3-1) — partial
- **Validation Method:** Applied heading policy to five `## Step N —` headings (converted to `## Step N: Write the config`, etc., sentence-case step text preserved); retained capitalization for seven-part-spine LinkCard titles (genuine documentation IA parts: `1. Getting Started`, `2. Core Concepts`, `3. Defining Sections: for developers`, `4. Editing: for content editors`, `5. Schema Evolution`, `6. Reference`, `7. Changelog`) and two track-card labels (`For developers → Defining Sections`, `For content editors → Editing`) — these name the documentation's own top-level IA parts/tracks, the same class of genuine label the rulebook's H2 exception covers.
- **Outcome:** Heading policy partially exercised: five `## Step N:` conversions applied (sentence-case step text, colon format working correctly). The label-capitalization judgment (retaining caps for genuine UI labels) is light in dvr-3-1 — full exercise deferred to dvr-3-4 (Batch B, incl. content type → post type) and dvr-3-6 (schema-evolution, higher label density). Stays Pending.

**A5 — The two genuine-React-reference `component` prose uses may be left to task-level judgment**

**Initial Status:** Assumed (medium confidence) → **Current Status:** Pending (updated with partial evidence)

Updated cells:
- **Validated When:** Phase 3 (dvr-3-1) — partial
- **Validation Method:** One judgment call exercised in install.mdx:31 ("the block editor" — names WordPress's Gutenberg product, not SEK's primitive; per rulebook's frame-ownership logic, this is a non-violation; judgment applied to preserve the necessary reference). No React code references or borderline genuine-reference cases in the three pages.
- **Outcome:** One A5 judgment call confirmed valid (block editor reference preserved as naming external surface, not SEK's vocabulary). No other component-prose judgment cases in this batch. A5 light exercise; stays Pending — full exercise deferred to later batches.

## Terminology Fixes

Per the task's explicit requirement to fix two terminology leaks:

**Fix 1: `index.mdx:3` meta description** ✓ APPLIED  
Before: `"Documentation for the Section Editor Kit (SEK) WordPress component editor."`  
After: `"Documentation for Section Editor Kit (SEK), a config-driven section editor for WordPress."`  
The retired "WordPress component editor" phrasing is gone, replaced by the terminology bank's actual primitive (`section`) and modeled directly on the page's own hero tagline (`"A config-driven section editor for WordPress."`). Description now agrees with page's marketing copy rather than contradicting it.

**Fix 2: `content type` → `post type`** ✓ CONFIRMED ZERO HITS  
Independent `rg -n 'content type'` across all three pages: 0 hits. This batch contained zero `content type` uses; the terminology fix is deferred to dvr-3-4 (Batch B, which specifically targets this conversion).

**Fix 3: `component` in product prose** ✓ CONFIRMED ZERO HITS  
Independent `rg -ni 'component'` across all three pages: 0 hits (the one required fix, `index.mdx:3`, is resolved above). The react-code-identifier borderline cases mentioned in task-creation research (`changelog.mdx:21` and React code identifiers) are in different files, out of this task's three-page scope.

## Heading Policy Summary

Five `## Step N —` headings converted to colon form. All step text was already sentence-case at read time:

```
## Step 1: Write the config
## Step 2: Write the template
## Step 3: Register the handle
## Step 4: Add it in the editor
## Step 5: See it render
```

All seven-part-spine LinkCard titles (`Getting Started`, `Core Concepts`, `Defining Sections: for developers`, `Editing: for content editors`, `Schema Evolution`, `Reference`, `Changelog`) and track-card labels (`For developers → Defining Sections`, `For content editors → Editing`) retained capitalization — these are genuine documentation IA parts/tracks, consistent with the rulebook's H2-class exception for genuine UI/product labels.

All other headings across the three pages were already sentence-case; no change needed.

## Banned-Term Grep (Anti-Pattern Conformance)

Independent `rg -ni` sweep against the terminology bank's 19-term list across all three pages post-edit: one nominal hit, `install.mdx:31`, "the block editor." Reviewed against rulebook nuance (block banned as "Gutenberg-owned" to keep SEK's primitive off that frame; this sentence names WordPress's real Gutenberg product to say which surface SEK replaces, not SEK's own vocabulary) — confirmed non-violation per A5 judgment. No other banned terms found.

## Validation Gate

`docs-build` exit 0. Build log: `[build] 32 page(s) built in 1.30s` / `[build] Complete!`, including `/index.html`, `/getting-started/install/index.html`, and `/getting-started/your-first-section/index.html` all emitted cleanly. Two pre-existing baseline warnings (missing `docs` content-collection 404 entry, missing `site` key in `astro.config.mjs`) confirmed non-blocking and unrelated to the three edited pages.

## Coordination Notes

None. Generator confirmed via grep: no imported `_generated/*.mdx` fragment in any of the three pages. No out-of-scope finding to carry forward.

## Lessons Applied

Five lessons are load-bearing for this task:

1. **`enumerate-then-reconcile-for-completeness-contracts` (prescribed):** The task-creation-time em-dash counts (index.mdx 3, install.mdx 10, your-first-section.mdx 32) were used only to size effort. The actual completeness check was an inventory-independent live sweep run twice per page by the generator (via `rg -o` byte-count and via independent Python `str.count('—')` pass), both landing at exactly 0 for all three pages post-edit. The evaluator independently confirmed via `rg -c '—'` per page: 0 hits on all three. This zero-hit dual/triple evidence (task-creation hypothesis, generator inventory-independent sweep, evaluator independent re-sweep) is the completeness discipline that matters, not the audit's line-based hypothesis. The generator also caught that the task-creation hypothesis for `install.mdx` (10, a line-count) undercounted the true occurrence count (11, since one line carries two em dashes), confirming live per-page sweep is the load-bearing discipline.

2. **`test-failures-never-out-of-scope` (prescribed):** Task ran `docs-build` after all edits and confirmed exit 0 with 32 pages built; the two pre-existing baseline warnings were investigated and confirmed unrelated/non-blocking rather than waved through as "baseline, not our fault."

3. **`handoff-runtime-read` (universal):** Documentation step read all three generator/evaluator handoffs in full, confirmed the five deviations and their meaning-preservation bases, extracted the specific per-page em-dash counts and terminology fixes, and grounded the progress session in the actual `git diff --stat` and git status (55 insertions, 45 deletions across three pages, plus bookkeeping file).

4. **`out-of-scope-validation` (universal):** Generator confirmed via grep that no imported `_generated/*.mdx` fragment was touched (none of the three pages import a generated field-reference fragment). Phase 2's remediation boundary was not in play for this batch; coordination-note carry-forward not required.

5. **`fix-all-errors` (universal):** The evaluator's full build passed at exit 0 with no unresolved issues. The two pre-existing baseline warnings were confirmed orthogonal to the three edited pages.

## Disposition Shifts

**Reinforced patterns:**
- Construction-aware em-dash conversion does preserve meaning cleanly when restructures are applied as needed (A1 partial evidence). The five restructured lines all preserved exact claims via different clause-joining; no fact was lost or altered.
- The voice-rulebook integration (Phase 1) succeeded — the three pages were edited against the voice rulebook's primitives with no blind comma swaps; every conversion was construction-aware per the rulebook's framing.

**No challenged or new patterns this batch.**

---

## Next Phase

dvr-3-2 (remediate core-concepts, 6 pages) unblocked. Phase 3 has seven content tasks plus a review; dvr-3-1 complete enables dvr-3-2 dispatch.

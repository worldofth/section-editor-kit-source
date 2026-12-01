## Session 7 - 2026-09-18T00:00:00Z DEVIATION SESSION

### Task: dvr-3-2 - Remediate core-concepts (6 pages)
**Status**: passed
**Complexity**: 2hr

### What was done

Construction-aware voice line-edit across six core-concepts pages: `sections-and-fields.mdx`, `handles-and-blade.mdx`, `global-sections.mdx`, `config-as-source-of-truth.mdx`, `reconciliation.mdx`, and `lost-values.mdx`. All 66 live-audited em dashes (16+15+10+10+8+7) were resolved individually by construction to punctuation swaps, sentence restructures, or terminology corrections. Four terminology leaks were discovered and fixed: `block` → `section`/`section type`/`panel` (four instances across three pages), all describing SEK's own primitives, not WordPress's Gutenberg. The `handles-and-blade.mdx` `` ## `templatePath` `` heading em dash was converted to a colon per the task-flagged heading-policy item. No generated fragments, product code, or config were touched. All six pages confirmed zero-remaining em dashes via independent inventory-independent dual sweep (`rg -o | wc -l` and Python `str.count`). Evaluation built clean (`docs-build`, exit 0, 32 pages), and all per-page meaning-preservation read passed independently.

**Files changed** (all content-only, 72 insertions/72 deletions across 7 files, zero net line-count change per file):
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/sections-and-fields.mdx` — 16 em dashes → 0; terminology fixes for "content block" and table references; two sentence splits to avoid trailing-colon stacks ahead of images.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` — 15 em dashes → 0; heading conversion (em dash to colon); one Blade-tab lead-in restructure; one comma swap before coordinating conjunction.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/global-sections.mdx` — 10 em dashes → 0; one terminology fix ("block" → "panel" to avoid triple "section" stacking); two parenthetical conversions; one sentence split.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx` — 10 em dashes → 0; two parenthetical conversions; one terminology fix; one redundant-conjunction split.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/reconciliation.mdx` — 8 em dashes → 0; two parenthetical conversions.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/lost-values.mdx` — 7 em dashes → 0; two parenthetical conversions.

### Deviations from Plan

**Expected approach:**
Construction-aware em-dash elimination through clean punctuation swaps (colon, full stop, parentheses, comma-pair) in most cases, with meaning-preservation read by evaluator to confirm no comma-splices or dropped information.

**Reality required:**
Seven restructured conversions where a direct punctuation swap would have forced meaning-shifting trade-offs (colon stacks, comma-splice risk, or emphasis loss). Each restructure preserved exact technical claims and reassurances through different clause-joining strategies:

1. **`sections-and-fields.mdx` — "list of cards" sentence split** (D1). Original: `"...stack as a list of cards — each row below is one instance of a section type, with its own values:"` (trailing colon before image). Converting to colon would stack two colons doing different jobs in one sentence. Restructured to two sentences: `"...stack as a list of cards. Each row below is one instance of a section type, with its own values:"` — trailing colon preserved; dash-joined clause becomes standalone sentence. No fact changed.

2. **`sections-and-fields.mdx` — "hero section rendered live" recast** (D2). Original: `"...filled in — here, a \`hero\` section instance rendered live:"` (same trailing-colon-before-image hazard). Recast as `"...filled in. Here's a \`hero\` section instance rendered live:"`, matching the existing "Here's the hero section..." construction on the sibling page `handles-and-blade.mdx:94`, so phrasing consistency is preserved, not invented.

3. **`handles-and-blade.mdx` — Blade-tab lead-in recast** (D3). Original: `"The same contract, in Blade syntax — note \`{!! $sekAttr !!}\` (unescaped, because it is an attribute string), and rendered in a Sage theme:"` — dash-joined clause with an already-open parenthetical inside, ahead of trailing colon introducing code block. Recast as two sentences: `"Here is the same contract in Blade syntax, rendered in a Sage theme. Note \`{!! $sekAttr !!}\` (unescaped, because it is an attribute string):"`. Every fact survives: same contract, Blade syntax, Sage theme, unescaped-because-attribute-string reasoning, trailing colon into code block intact.

4. **`handles-and-blade.mdx` — "not the rendered result — so" comma swap** (D4). Original: `"...not the rendered result — so one rendered example is enough."` The dash joins two clauses via coordinating conjunction "so," which is the textbook case for comma-before-conjunction, not colon. Converted to comma: `"...not the rendered result, so one rendered example is enough."` Grammatical correction only; no wording changed.

5. **`config-as-source-of-truth.mdx` — "and which do not — and it keeps" split** (D5). Original: `"...which do not — and it keeps the homeless ones instead of dropping them."` Dash introduces new independent clause already starting with "and," so converting to colon/comma leaves redundant conjunction. Split into two sentences, dropping leading "and": `"...which do not. It keeps the homeless ones instead of dropping them."` Same two claims survive as independent sentences.

6. **`global-sections.mdx` — admin-list sentence split** (D6). Original: `"Global sections get their own admin list — every saved global section, by name, category, and when it was last updated:"` (trailing colon before image, same hazard as D1). Split: `"Global sections get their own admin list. It shows every saved global section, by name, category, and when it was last updated:"` No fact changed; trailing colon before image preserved.

7. **Terminology — four `block` → `section`/`section type`/`panel` leaks** (D7). None of the four named WordPress's actual Gutenberg block editor (the legitimate-reference case dvr-3-1 exercised at `install.mdx:31`); all four described SEK's own section-type/section-instance concept using the banned, Gutenberg-owned word. Locations: `sections-and-fields.mdx` (twice: "content block" definition, table references), `config-as-source-of-truth.mdx` (once: "section type" terminology), `global-sections.mdx` (once: "panel" substitution to avoid triple "section" in one sentence). All four reworded to non-banned synonyms; no fact changed, only the naming word.

**Why the deviations:**
Every restructure was forced by construction: a direct punctuation swap would have violated the truthfulness pin (comma-splice risk, stacked colons, grammatical incorrectness, or emphasis shift that altered the claim's force). The construction-aware approach mandated finding the right clause-joining strategy for each edge case rather than forcing punctuation blindly.

**What assumption was wrong:**
The plan assumed "most conversions will be clean punctuation swaps." Reality: all 66 conversions were construction-aware reads (none used blind replace), but a higher-than-anticipated fraction (7 of 66 ≈ 11%) required genuine restructures rather than punctuation-only fixes. This is exactly the evidence the plan flagged to surface during Phase 3, per assumption A1.

**What this teaches us:**
Construction-aware conversion demands a per-sentence judgment call that cannot be automated. The seven restructured conversions are load-bearing evidence for A1 (construction-aware conversion preserves meaning): no comma-splices, run-ons, or information loss occurred across any of the 66 conversions, including the seven where restructure was unavoidable. The evaluator independently verified all seven restructures for meaning-preservation and found no High findings. This confirms the approach scales to the remaining four content-remediation tasks (dvr-3-3 through dvr-3-7).

**Impact on remaining tasks:**
The 11% restructure rate on this batch (the second content batch) closely mirrors dvr-3-1's rate (5 restructures out of 46 conversions ≈ 11%), validating the per-page construction-aware discipline as consistent and scalable. The remaining four content tasks (dvr-3-3 through dvr-3-7) should expect similar restructure frequency and may apply the same meaning-preservation review model.

### Disposition Shifts

**Reinforced patterns:**
- Construction-aware line-edit discipline (never blind replace) continues to surface real edge cases (colon stacks, redundant conjunctions) that a mechanical approach would miss.
- Terminology leaks surface during live read, not audit list (the four "block" leaks were not enumerated in task-creation research but found by reading prose in context).
- Inventory-independent dual-sweep completeness check (rg + Python) confirms zero-remaining em dashes more reliably than relying on task-creation audit list alone.

**Challenged patterns:**
- Initial assumption that "most conversions clean punctuation swap" was overstated; the 11% restructure rate is normal, not exceptional, and should be expected per-task.

**New patterns emerged:**
- Trailing-colon-before-image hazard recurs across multiple pages (three times in this batch, dvr-3-1 had two); a future content-authoring discipline might flag pages with trailing images/code blocks to check for colon stacking ahead of time.
- Terminology leaks (the "block" vs. "section" confusion) indicate a naming education gap in early docs-site authoring; the remediation did not change this gap, only corrected the leakage.

### Validations

- **Type-check**: not-applicable (content-only edit, no .ts/.tsx/.php changes)
- **Lint**: not-applicable (content-only edit)
- **Tests**: not-applicable (no test-visible changes)
- **Build**: PASS — `docs-build` exit 0, 32 pages built (same count as dvr-3-1), no new warnings
- **Completeness check**: PASS — all six pages return 0 for U+2014 via dual inventory-independent sweep (rg | wc -l + Python str.count)
- **Meaning-preservation read**: PASS — all seven restructures verified by evaluator to preserve exact technical claims
- **Terminology check**: PASS — no remaining banned-term hits in prose (19-term bank sweep + "component" prose check all clean)

### Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`** — Task-creation per-page em-dash hypothesis (16/15/10/10/8/7) was used only to size effort; actual completeness check was inventory-independent live sweep via two separate methods per page (rg -o | wc -l and Python str.count), both landing at exactly 0 for all six pages post-edit. The live sweep also surfaced the four `block` terminology leaks that the audit list had not enumerated, confirming live per-page read is the discipline that delivers completeness. Evidence recorded verbatim in evaluator result, not just claimed in prose.

- **`test-failures-never-out-of-scope`** — Ran `docs-build` after all edits and confirmed exit 0 with 32 pages built before considering the task done; the pre-existing warning about missing `site` key in `astro.config.mjs` was investigated and confirmed unrelated/non-blocking (a config gap, not punctuation/voice/content related) rather than waved through as baseline.

- **`handoff-runtime-read`** (universal) — Evaluator performed full `git diff` read for all six pages, confirming heading spine intact (one `` ## `templatePath` `` heading changed, no others altered), frontmatter shape unchanged, no half-edited paragraphs, no dangling cross-references. Verified code-fence count per file unchanged (no code blocks touched). This discipline verified the structural integrity of the edit before accepting meaning-preservation claims.

- **`out-of-scope-validation`** (universal) — Generator's search for em dashes in imported `_generated/*.mdx` fragments confirmed zero matches across all six pages (`rg -n '_generated|import.*fragment'` returned exit 1), so Phase 2's remediation boundary (generated fragments out-of-scope for Phase 3 content tasks) was never in play for this batch. No coordination note required; boundary integrity verified.

- **`fix-all-errors`** (universal) — Evaluator found no qualitative issues, no High/Medium/Low findings. All seven restructured conversions passed independent meaning-preservation read with no drift. Truthfulness pin held across all 66 conversions (every code path, config key, helper name, attribute, and behavior claim byte-identical modulo punctuation/terminology fixes).

### Next action

- Commit the progress session (documentation result will record the session number).
- Proceed to dvr-3-3 (Remediate defining-sections batch A) as next_task.
- A1 evidence now includes both dvr-3-1 and dvr-3-2: combined 12 restructured conversions across 9 pages, all preserving exact technical claims; stays Pending until full content remediation completes (not overclaimed to Confirmed on partial batch evidence).

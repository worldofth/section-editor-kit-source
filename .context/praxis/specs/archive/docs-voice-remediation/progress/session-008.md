## Session 8 - 2026-09-18T00:00:00Z DEVIATION SESSION

### Task: dvr-3-3 - Remediate defining-sections batch A (4 densest pages)
**Status**: passed
**Complexity**: 2hr
**Iterations**: 2 (one iteration cycle: evaluator iter-1 finding corrected in generator iter-2, re-verified in evaluator iter-2)

### What was done

Construction-aware voice line-edit across four defining-sections pages: `render-pipeline.mdx`, `field-types.mdx`, `config-and-yaml.mdx`, and `sek-yml.mdx`. All 85 live-audited em dashes (26+23+19+17) were resolved individually by construction to punctuation swaps, sentence restructures, or terminology corrections. Three terminology leaks were discovered and fixed: `block` → `section`/`entry` (three instances across two pages, all describing SEK's own primitives, not WordPress's Gutenberg). The `config-and-yaml.mdx:140` A5 `component` disposition underwent one iteration cycle: iter-1 reworded "component"/"component registry" to "renderer"/"registry of them", but the evaluator found this sacrificed technical precision (the codebase's own doc comment uses "component"/"component registry" to describe `FieldRenderer`'s vocabulary). Iter-2 reverted the disposition to the original codebase-matching "component"/"component registry", disposed as **kept** (code-surface exemption). No generated fragments, product code, or config were touched. All four pages confirmed zero-remaining em dashes via independent inventory-independent sweep per page (`rg -o '—' <page> | wc -l`). Evaluation built clean (`docs-build`, exit 0, 32 pages), and the single A5 disposition reword was corrected after evaluator finding.

**Files changed** (all content-only, 85 insertions/85 deletions across 4 files, zero net line-count change per file):
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/render-pipeline.mdx` — 26 em dashes → 0; two "block" → "section" terminology fixes (prose + image alt text); one "— so" → comma-before-"so" fix; one sentence split to avoid trailing-colon-before-image hazard.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/field-types.mdx` — 23 em dashes → 0 (includes frontmatter `description` fix); no terminology leaks found; `block-padding` field-type identifier exempt.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` — 19 em dashes → 0; the A5 `component` disposition underwent iter-cycle: iter-1 reworded, iter-2 reverted to original codebase vocabulary ("field component" / "component registry"); one YAML `description:` value em dash converted to colon.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/sek-yml.mdx` — 17 em dashes → 0; one "block" → "entry" terminology fix (generic file-structure sense); two YAML-comment em dashes inside fenced code blocks converted to colons; one sentence split (trailing-colon-before-code-block hazard).

### Deviations from Plan

**Expected approach:**
Construction-aware em-dash elimination through clean punctuation swaps (colon, full stop, parentheses, comma-pair) in most cases, with meaning-preservation read by evaluator to confirm no comma-splices or dropped information. The A5 `component` site was expected to be disposed at task level (reword if clean, otherwise keep); the disposition would land in iter-1.

**Reality required:**

**Iteration-1 deviation (evaluator finding, corrected in iteration-2):**
The A5 `config-and-yaml.mdx:140` `component` disposition reworded "component"/"component registry" to "renderer"/"registry of them" in iter-1, departing from the codebase's own documented vocabulary in `FieldRenderer.tsx`'s doc comment. The evaluator found this sacrificed technical precision: the registry is literally typed `Record<string, ComponentType<TextFieldProps>>` (a registry of React components, not "renderers"), and an `rg -ni "field renderer|FieldRenderers"` sweep of `src/` returned zero hits, meaning no "field renderer" concept exists anywhere in the codebase. The reword also created a naming collision between the new lowercase "field renderer" and the actual `FieldRenderer` function name. Per the task's own A5 instruction ("reword it if the rewording is clean and does not sacrifice technical precision; otherwise keep it"), iter-2 reverted to the original codebase vocabulary, disposed as **kept** (code-surface exemption) rather than reworded.

**Two sentence-restructure deviations (both iter-1, verified iter-2):**

1. **`render-pipeline.mdx` — "produce the same output ... here's a section" split.** Original: `"Both branches produce the same output for the same input — here's a section further down the page (a CTA block) rendered live through the Blade branch on the premium showcase:"` (a trailing colon introduces the image on the next line). Converting the dash to a colon would stack two colons doing different jobs in one sentence, immediately ahead of an image embed — the exact hazard dvr-3-2 flagged and worked around. Restructured to two sentences: `"Both branches produce the same output for the same input. Here's a section further down the page (a CTA section) rendered live through the Blade branch on the premium showcase:"` The trailing colon before the image is preserved; the dash-joined clause becomes its own sentence. No fact changed; the "block" → "section" terminology fix rides along in the same sentence.

2. **`sek-yml.mdx` — "both are equally valid ... doesn't prescribe" split.** Original: `"The two starter-kit themes point these keys at different conventions, and both are equally valid — \`.sek.yml\` doesn't prescribe a directory layout, only that the plugin (and the CLI) can find it from these two keys:"` followed immediately by two YAML code blocks. Converting the dash to a colon would stack against the sentence's own trailing colon introducing the code blocks. Restructured to two sentences: `"...and both are equally valid. \`.sek.yml\` doesn't prescribe a directory layout, only that the plugin (and the CLI) can find it from these two keys:"` Same trailing-colon-before-code-block hazard as item 1, same fix shape. No fact changed.

**Why the deviations:**
The two sentence-restructure deviations were forced by construction (as with dvr-3-1 and dvr-3-2 — trailing-colon-before-image/code-block hazards cannot be resolved by stacking two colons in one sentence without creating ambiguity). The A5 `component` disposition deviation in iter-1 was a precision-sacrificing reword that the evaluator correctly identified as contradicting the task's own A5 instruction and the codebase's own vocabulary; iter-2 corrected it by reverting to the original.

**What this teaches us:**
Construction-aware conversion demands a per-sentence judgment call that cannot be automated. The two restructured conversions add to the evidence corpus for A1 (construction-aware conversion preserves meaning with no comma-splices or information loss): combined with dvr-3-1 (5 restructures) and dvr-3-2 (7 restructures), we now have 14 restructured conversions across 19 pages, all preserving exact technical claims. The A5 `component` iteration cycle demonstrates the evaluator's precision-checking on borderline cases where the task's own A5 instruction ("don't sacrifice precision") can be genuinely exercised; reverting to codebase vocabulary is the correct disposition. Both the iter-1 misstep and iter-2 correction reinforce the need for code-reference verification on A5 borderline cases — the evaluator performed it correctly.

### Disposition Shifts

**Reinforced patterns:**
- Trailing-colon-before-image/code-block hazard recurs (three instances in dvr-3-1, two in dvr-3-2, two in dvr-3-3); these are genuine structural edge cases that construction-aware discipline must surface and resolve via sentence-split rather than colon stacking.
- Terminology leaks surface during live read, not enumerated audit list (the three "block" leaks in this batch were found by reading prose in context, not pre-listed).
- Inventory-independent per-page sweep (`rg -o '—' <page> | wc -l`) confirms zero-remaining em dashes more reliably than audit list alone.
- A5 code-reference judgment calls require validating against actual codebase vocabulary, not assuming "keep" is always correct; precision sacrifice is a legitimate evaluation ground.

**Challenged patterns:**
None; the one iteration cycle (eval finding → generator fix) validated the process, not challenged the plan.

**New patterns emerged:**
The A5 judgment-call pattern: a reword that sounds reasonable ("renderer" is not an unreasonable synonym for "component") can still sacrifice precision if the codebase uses "component" as its own established vocabulary. Code-reference verification (reading the actual doc comments, running identity sweeps) is the discipline that surfaces this, not prose judgment alone.

### Validations

- **Type-check**: not-applicable (content-only edit, no .ts/.tsx/.php changes)
- **Lint**: not-applicable (content-only edit)
- **Tests**: not-applicable (no test-visible changes)
- **Build**: PASS — `docs-build` exit 0, 32 pages built in 1.41s (iter-2), same page count as prior batches
- **Completeness check**: PASS — all four pages return 0 for U+2014 via inventory-independent per-page sweep (`rg -o '—' <page> | wc -l`)
- **Meaning-preservation read**: PASS — both restructured conversions verified by evaluator to preserve exact technical claims
- **Terminology check**: PASS — no remaining banned-term hits in prose (19-term bank sweep clean); sole hit is `` `block-padding` `` field-type identifier, correctly exempt; `component` sweep now shows one hit at `config-and-yaml.mdx:140`, the restored "field component"/"component registry" line, correctly exempt under code-surface exception
- **A5 disposition verification**: Both iter-1 and iter-2 evaluator passes confirmed the final disposition (revert to original codebase vocabulary, kept under code-surface exemption) matches the actual implementation's doc comment vocabulary

### Deviations Recorded

One A5 disposition iteration cycle (deviation):
- Description: The A5 `config-and-yaml.mdx:140` `component` disposition reworded "field component" → "field renderer" in iter-1 but the evaluator found this sacrificed technical precision (the codebase's own `FieldRenderer` doc comment uses "component"/"component registry"; no "renderer" concept exists in src/). Iter-2 reverted to original codebase-matching vocabulary, disposed as **kept** (code-surface exemption).
- Pre-approved: false (discovered by evaluator in iter-1, not planned divergence)
- Budget-counted: true (this is a single deviation: the revert and corrected disposition; counted as one task-level deviation, not multiple)
- Rationale: The iter-1 reword attempted precision but sacrificed it by departing from codebase vocabulary; the evaluator's finding of vocabulary mismatch was correct, and iter-2's revert restored alignment with actual implementation terminology. The iteration cycle validates the A5 judgment-call pattern requiring code-reference verification.

### Coordination Notes

No deferred out-of-scope findings. Generator confirmed no em dashes in `_generated/*.mdx` fragments (`rg -c '—' _generated/` returns 0 hit count); Phase 2's remediation boundary (generated fragments) was already clean before this task and remains clean. No coordination note required.

### Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`** — Task-creation per-page em-dash hypothesis (render-pipeline 26, field-types 23, config-and-yaml 19, sek-yml 17) was used only to size effort; actual completeness check was inventory-independent per-page live sweep via `rg -o '—' <page> | wc -l`, landing at exactly 0 for all four pages post-edit (both iter-1 and iter-2). The live sweep also surfaced the three terminology leaks that the audit list had not enumerated. Evidence recorded verbatim in evaluator results, not just claimed in prose.

- **`test-failures-never-out-of-scope`** — Ran `docs-build` after all edits (iter-1 and iter-2) and confirmed exit 0 with 32 pages built before considering the task done; the pre-existing sitemap warning was investigated and confirmed unrelated/non-blocking (missing `site` key in `astro.config.mjs`, a config gap not related to content edits) rather than waved through as baseline.

- **`handoff-runtime-read`** (universal) — Evaluator performed full `git diff` read for all four pages (iter-1 and iter-2), confirming heading spine intact, frontmatter shape unchanged, no half-edited paragraphs, no dangling cross-references. Verified no imported `_generated/*.mdx` fragments were touched. This discipline verified structural integrity before accepting meaning-preservation claims.

- **`out-of-scope-validation`** (universal) — Generator's search for em dashes in imported `_generated/*.mdx` fragments confirmed zero matches across all four pages (Phase 2's remediation already landed clean). No coordination note required; boundary integrity verified.

- **`fix-all-errors`** (universal) — Evaluator iter-1 found one Medium finding (A5 `component` precision-sacrifice). Iter-2 fixed it. Final evaluator iter-2 found no findings; all restructured conversions passed independent meaning-preservation read. Truthfulness pin held across all 85 conversions (every code path, config key, helper name, behavior claim byte-identical modulo punctuation/terminology fixes).

### Next action

- Commit the progress session (documentation result will record the session number).
- Proceed to dvr-3-4 (Remediate defining-sections batch B) as next_task.
- A1 evidence now includes dvr-3-1, dvr-3-2, and dvr-3-3: combined 14 restructured conversions across 13 pages (3+6+4), all preserving exact technical claims; stays Pending until full content remediation completes (not overclaimed to Confirmed on partial batch evidence).
- A5 disposition pattern validated: code-reference verification on borderline cases correctly surfaces precision-sacrifice issues; revert-to-codebase-vocabulary is the discipline that ensures precision preservation.

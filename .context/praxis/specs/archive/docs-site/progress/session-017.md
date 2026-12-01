# Session 17 - 2026-09-14T00:00:00Z DEVIATION SESSION

## Task: ds-6-1 - Content — Defining Sections (dev track) incl. field-type pages wrapping generated tables, render pipeline, .sek.yml, global-sections authoring (Premium), CLI, Config Editor admin UI

**Status**: passed
**Complexity**: 8hr

## What was done

Authored the full body content for all seven `defining-sections/*.mdx` dev-track pages in place over ds-2-1's stubs, preserving every stub's frontmatter unchanged:

- **`config-and-yaml.mdx`** — section-config file format, the seven top-level keys, shared field-entry shape, built-in validation rules, and nesting structure; grounded in README and real `hero.yaml`.
- **`field-types.mdx`** — dev-track guide (not the 43-type catalogue), field-config shape, schema-derived common base properties, three type-specific config shapes, and three worked examples embedding real generated fragments.
- **`render-pipeline.mdx`** — SectionRenderService entry points, config-driven recursive descent, classic-vs-Blade render modes, plugin-provided helpers, and live-preview fidelity-contract summary.
- **`sek-yml.mdx`** — two-key file format, worked examples (starterkit-classic and Sage conventions), upward-search discovery, and Config Editor bootstrap.
- **`global-sections-authoring.mdx`** — global-section field type, config shape, worked YAML, and Premium tier badge.
- **`cli.mdx`** — three real commands with scaffold output and validation traced from source; documented `add-section` templatePath limitation for classic themes.
- **`config-editor.mdx`** — Sections/Post Types list pages, shared edit page, field-type discovery, empty-state bootstrap, Import/Remove Demo Content, and three premium submenus (Iteration 2: removed `global.yaml` gating-mechanics exposure from Global Sections bullet).

All technical claims verified against live source (README, SectionRenderer.php, SectionRenderService.php, helpers.php, theme-author guide, CLI bin.js/commands/*.js/lib/config.js, AdminPages.php, global-section.yaml, src/types/index.ts, FieldRenderer.tsx, generate.mjs).

## Deviations from Plan

**Expected approach:**
The task prompt and dev-track-sources.md pointed at `COMMON_OPTION_HANDLES` in FieldRenderer.tsx as "the BaseFieldConfig props the generator subtracts from each fragment."

**Reality required:**
Reading the actual generator code (docs-site/src/lib/field-reference/generate.mjs, `deriveBaseProperties()`) revealed the base-property set is computed from the schema itself via a ≥90%-of-arms frequency threshold over `SectionConfigField.oneOf`, yielding `{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type, validation}`. The generator's own doc comment explicitly warns "Do NOT subtract by FieldRenderer.tsx's `COMMON_OPTION_HANDLES` — those are editor-FORM handles, not schema property names."

**Why the deviation:**
The task prompt's pointer drifted from the live source. The generator reads the schema at build time; the correct base-property set is schema-derived, not form-derived. Trusting the prompt's paraphrase would have documented the wrong property names and lost the schema/form distinction.

**What assumption was wrong:**
The static task context's named-source pointer (FieldRenderer.tsx `COMMON_OPTION_HANDLES`) was imprecise. The live generator code is authoritative. Skipping the source-code read to verify the prompt's claim would have baked in the drift.

**What this teaches us:**
- Spec-assumption-verification (weight 3) is load-bearing even when the task prompt itself names specific sources. The prompt may paraphrase imprecisely; the live source is the contract.
- Schema-generation-invariant (weight 3) applies to both reference consumption (reading fragments to verify claims) and authoring (never hand-editing fragments). When a content page embeds a fragment to verify a claim, that's a reference-only read, not editing.

**Impact on remaining tasks:**
None — this is a content-authoring phase. The correction is internal to ds-6-1. ds-8-1 will author the per-type reference pages; the base-property set stands as documented here.

## Disposition Shifts

**Reinforced patterns:**
- Source verification beats prompt-mediated claims, even when the prompt cites specific sources. A read of the live source catches drifts that a paraphrase can miss.
- Generated fragments are load-bearing content that must be read for verification but never edited. Reading a fragment to confirm its shape or check a claim is essential; editing it corrupts the generation contract.

**Challenged patterns:**
- None — the deviation was a finding that corrected upstream context, not a pattern challenge.

**New patterns emerged:**
- When a content page's prose embeds a generated fragment and cites it to make a claim, the author may need to read the fragment to verify the claim is accurate. This is a reference-only read. The distinction (read-for-verification vs. edit) prevents false positives on the schema-generation-invariant lesson.

## Validations

- **Type-check**: not-applicable (no .ts/.tsx source changes)
- **Lint**: not-applicable
- **Test**: not-applicable
- **Build**: PASS — `cd docs-site && npm run build` exit 0, all 35 pages built (including all 7 target pages + 4 embedded fragment imports); only pre-existing diff-unrelated warnings (404 sitemap entry, missing `site` config)
- **Browser**: not-applicable
- **Overall**: PASSED (after iteration 2)

## Iteration Notes

**Iteration 1**: Generator delivered all seven pages with the deviation (schema-derived base properties, not COMMON_OPTION_HANDLES). Evaluator found one High issue: `config-editor.mdx` exposed the internal `global.yaml`-gating mechanism for the Global Sections submenu, violating the Premium tier-label discipline (badge answers only "free or premium", never build-flag/feature-flag/cross-plugin gating mechanics).

**Iteration 2**: Generator fixed the single High finding by removing the gating clause from the Global Sections bullet per the evaluator's suggested replacement text. Also ran the evaluator's suggested grep (`global.yaml`, `feature.flag`, `SEK_PRO`, `isPremiumActive`, `licens`) across all seven pages — confirmed the one instance was the only hit. Docs build re-verified clean (exit 0, 35 pages, same pre-existing warnings).

**Evaluator verdict iter-2**: PASS.

## Lessons Applied

- **`schema-generation-invariant`** (weight 3) — every reference to a `_generated/*.mdx` fragment (select.mdx, text.mdx, children.mdx, global-section.mdx) is a plain ESM component import + JSX render; no fragment was opened for editing. Where a fragment's content mattered for prose accuracy (e.g., confirming global-section has zero type-specific options), read the fragment to verify the claim, never to change it.
- **`spec-assumption-verification`** (weight 3) — read every named live source rather than trusting the task prompt's frozen paraphrase. This caught the COMMON_OPTION_HANDLES drift (Deviations above) and confirmed 43-type count directly against ALL_KNOWN_FIELD_TYPES, confirmed showWhen YAML syntax against actual usage in showcase YAML, and caught + removed a fabricated GitHub URL for the private-repo theme-author guide.
- **`test-failures-never-out-of-scope`** (weight 5) — ran `cd docs-site && npm run build` after authoring all seven pages and after the iteration-2 fix; both completed with exit 0 and built all 35 pages cleanly before considering the iteration complete. Pre-existing warnings (404 entry, missing `site` config) are unrelated to this task's diff; verified via `git status --porcelain -- docs-site/`.

## Assumption Validation Log Audit

**Scope**: ds-6-1 closes no AVL row by design — it is a content phase consuming already-built machinery. However, the clean docs-build provides grounded evidence bearing on **A2** ("Docs build consumes committed generated artifacts; freshness owned upstream").

**A2 supporting evidence (not changing status to Confirmed)**: Both iteration-1 and iteration-2 builds consumed the committed `_generated/` fragments (select.mdx, text.mdx, children.mdx, global-section.mdx) without re-generating them, and produced clean output (exit 0, 35 pages, no diff-introduced errors). The build did not regenerate the schema or re-run the generator; it consumed the pre-existing artifacts. This provides partial supporting evidence for A2's spirit (build consumes committed artifacts, freshness owned upstream), but the full close of A2 belongs to a phase that exercises the build/freshness mechanism directly (ds-8-1 or the full-spec review), not to a content-consumption phase.

**No row status changes this phase.**

## Coordination Notes

> `COORDINATION-NOTE (closed: phase-8-review): [ds-6-1 → ds-8-1] The exhaustive field-type reference is deferred to Phase 8. ds-8-1 MUST deliver a per-type reference page for EVERY field type (a page per type, each including its own `_generated/<type>.mdx` fragment under hand prose — NOT a single consolidated "catalogue" page), to satisfy spec Acceptance Criteria "every field type has a reference page." ds-6-1's `field-types.mdx` is the dev-track guide only. The ds-3-2 `reference/field-types/select.mdx` proof page's disposition (promote / relocate / delete) is owed at ds-8-1 and re-confirmed in the ds-9-1 sweep.`

This coordination note is unconditional (required per documentation prompt) and standing scope (interpretation B: guide/catalogue split is a standing scope decision, not a runtime deferral), so it is emitted even though the generator reported no deviations of runtime deferral or additional out-of-scope findings.

## Next Action

- ds-6-review (Phase 6 review task)
- Plan/spec: no updates needed — the guide/catalogue split was standing scope and the deviation was a finding that corrected upstream context, not a change to task scope.

---

# Generator Prompt — sba-8-1: Live-Render Brand Review

You are an **auditor** producing the Phase 8 live-render brand verification for spec `sek-brand-application`. Read `.context/praxis/templates/generator/audit.md` now, in full — it owns the auditor framing, the no-fix discipline, the default deliverable structure, the browser-crash fallback expectation, and the "restore mutating fixtures before handoff / verify the working tree is clean except the deliverable" contract. This prompt layers the Phase 8 specifics on top.

Working directory: `/data/projects/wp-component-editor/`.

**Deliverable:** `.context/praxis/specs/sek-brand-application/brand-verification.md` (new file — confirmed absent at authoring time).

## The Single Most Important Boundary For This Task

This is an audit that PROPOSES brand-file write-backs but does **NOT** apply them. The brand files (`.context/brand/**`) stay byte-identical to HEAD through your entire run. You write exactly two kinds of file: the deliverable `brand-verification.md`, and screenshots under `handoffs/screenshots/`. A downstream human-decision step shows your report and your proposed write-backs to the maker; a separate write-back step applies only what the maker approves. If you edit any brand file, the evaluator fails this task.

Everything the audit.md no-fix discipline says about not "fixing" what you find applies here to both code AND brand files: you record verdicts and propose edits; you change nothing outside the deliverable and screenshots.

## Context To Read At Session Start

- `.context/praxis/specs/sek-brand-application/spec.md` — the "What We Don't Know" questions (temperature coordinate, amber-by-absence, cream field against non-default admin schemes) and the Assumption Validation Log rows A6 (temperature) and A7 (amber). These are the questions your live render answers.
- `.context/brand/subjects/wp-component-editor/system/index.md` — the four distilled principles under "Visual direction" ("the field is quiet, the moments earn their noise; guide with many hands, whisper with each; warmth is the material, never the coating; leave tolerances — the content moves"), the seven-axis spectra positions including the committed cool→warm 40–45, and the "Held tensions" section (temperature / amber / spacing).
- `.context/brand/subjects/wp-component-editor/syntheses/system.md` — the "Tensions held" section: the temperature coordinate ("committed 40–45 … drifted 55–60 … corrected by the lavender secondary … no one has yet seen the full palette rendered live to confirm the net position landed") and amber ("If any surface ever shows ambient amber, I6 fires and the scoping was wrong"). These two passages are the write-back targets.
- `.context/praxis/config/commands.json` — the docker sites, URLs, and the `wp-login-flow`. The premium site is `sek.dev.tom-hopkins.com`; free is `free.sek.dev.tom-hopkins.com`; credentials admin/admin.
- The Phase 5–7 progress sessions and the predecessor handoffs, to inherit what the earlier phases already learned (see Predecessor Output below).

## Predecessor Output — What The Earlier Phases Already Established

The visual work is complete. Read the current state of the rendered surfaces live; do not assume the values below are still exact — they are the predecessors' recorded results and are your orientation, not your evidence.

- **sba-5-3 (motion)** verified live on the premium site: workhorse ease resolves to `cubic-bezier(0.3, 0.15, 0.18, 1)`, accordion 250ms; reduced-motion collapses non-loop durations to 1ms via CDP emulation while loop surfaces (preview-progress spinner) keep their `infinite` iteration. If you exercise motion, use agent-browser's reduced-motion emulation, not a static read.
- **sba-5-4 (field edge)** touched `src/index.css` only. Metabox arena (`post.php?post=<id>&action=edit`) renders the `.sek-editor` mount with `border: 1px solid` `--color-border`, `border-radius: 4px`, `padding: 24px`, cream `#F4F0E9` background; config-editor arena gets padding only, full-width. The field was verified against the **Midnight** admin colour scheme and restored to Default. The preview iframe interior is unbranded and must stay so — your review stops at the iframe element.
- **sba-6-2 (PHP admin chrome)** put Bitter 500 on SEK admin page titles (`.wrap > h1` → `font-family: "Bitter, Georgia, serif"`, weight 500) and a warm-green body touch on row-action links; the post-edit metabox screen deliberately has fonts but NO chrome stylesheet (WP's own "Edit Page" h1 stays a stock system font — do not read that as a regression).
- **sba-7-2 (voice)** left one behaviour-vs-copy observation explicitly hand-forwarded to you: the blocking `cannotSaveAlert` (the config-editor save validator genuinely blocks via `preventDefault`) — the copy was truthfulness-pinned not to dress it as safe-to-fail. And a maker-call on the `scopeHandleErrorMessage` "Could not load…" idiom. These live in the Phase 7 progress sessions and the sba-7-2 handoffs; surface them in your report's Out-of-scope observations so the maker sees them at the gate, but they are not your findings to resolve.

Read the current state of these surfaces live before asserting anything. Bundle freshness matters: the browser executes the compiled bundle in `dist/assets/`, not the TS source — if any surface looks stale, run `npm run build:free && npm run build:premium` before re-checking (the `bundle-rebuild-precondition-for-typescript-regressions` discipline). Nothing in this task edits source, so a rebuild is only needed if the committed bundles predate the Phase 5–7 edits.

## The Screenshot Pass

Drive agent-browser against the docker sites per the `wp-login-flow` in commands.json. `agent-browser` is the browser-gate for this task (`live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4) — do NOT reach for Playwright. Follow the agent-browser memory disciplines: `agent-browser close` before restarting to avoid stale sessions; `snapshot -i` first, then use `@ref` (never pass label text to click/fill); for wysiwyg/TinyMCE fields scope the snapshot with `-s '#wp-wysiwyg-{editor-id}-wrap'` to keep the tree small. Screenshots land in `/run/user/1000/agent-browser/tmp/screenshots/` — Read them for analysis and copy the load-bearing ones into `handoffs/screenshots/` so they commit with the task and the report can reference them by a stable path.

Capture, at minimum, the field-and-moments surfaces the four principles and the two watched questions are read against (premium site unless a surface is free-only):

- **Page editor field + moments**: the metabox `.sek-editor` field (cream, edge treatment), the add-section modal (ddp-05 "Add a section"), a focused input (lavender ring/selection), the save validator, the lost-values / InactiveFieldsPanel, a reconciliation/migration-failure toast if reachable.
- **Config editor** (hosted arena): the full-content field on a section edit page.
- **The three-plus admin islands**: mass-migration, global-sections list, section-usage list (and the sections-list island).
- **PHP admin chrome**: a SEK admin page with a Bitter 500 title.
- **The cream field against a non-default admin colour scheme** (spec unknown #3): switch the profile's Admin Color Scheme once (e.g. Midnight), capture the field, and restore it to Default (`admin_color=fresh`) — record the switch-and-restore in the deliverable.

If a page crashes mid-pass, apply `browser-crash-fallback-via-analysis`: record the crash with full context, fall back to code analysis + WP-CLI meta + static template analysis for that surface, mark the affected verdict as evidence-fallback (not "pass"), and continue the pass. Do not let one crashed surface stop the audit.

## Deliverable Structure — `brand-verification.md`

Follow audit.md's default deliverable structure (Header with working-tree-at-start assertion and the fixture-isolation / no-brand-write assertion; Summary; Findings; Out-of-scope observations; Git status confirmation) and add these four **verdict sections** as the substance — each grounded in named screenshot paths, each stating whether it is DOM/computed-style evidence or code-analysis fallback:

1. **Temperature-coordinate reading (A6).** The committed cool→warm position is 40–45; the maker named an honest drift toward 55–60 later corrected by the lavender secondary. Read the rendered palette across the captured surfaces and give an app-scoped verdict on where the net position landed, stated with its partiality (this is app-only; marketing surfaces re-verify later). You are not recomputing CAM16 — you are reporting the perceived/rendered temperature against the committed coordinate, citing the cream field, warm neutrals, green primary, and lavender moments as the evidence. Propose the exact write-back to the `syntheses/system.md` "Tensions held" temperature passage and the `system/index.md` "Held tensions" temperature clause (see Proposed Write-Backs below).
2. **Amber-by-absence check (A7).** The tertiary is amber, scoped as a contained reserve; I6 bans ambient amber. Across every captured surface, verify no ambient amber/orange appears (the I6 tripwire). Phase 5–6 accrued zero-amber evidence already; your live render is the confirming instrument. Verdict: resolved-by-absence (expected) or tripwire-fired (a finding). Propose the amber write-back.
3. **Field-edge verdict against the four distilled principles.** For each of the four principles, give a Satisfied / Not-satisfied verdict with the screenshot evidence: quiet field vs earned moments; guide-with-many-hands / whisper-with-each; warmth-as-material-not-coating; leave-tolerances. This re-exercises assumption A2's territory at the brand level.
4. **One-primary-per-surface audit.** Across the editor and island surfaces, confirm each surface carries at most one primary (green pill) action, per the field-and-moments component rules.

Then a fifth section, **Proposed brand-file write-backs** — this is the maker's decision surface at the next step and the write-back step's instruction set. For each proposed edit give: the target file and section, the exact current text (quote it verbatim from the file you read), the exact proposed replacement text, and a one-line rationale tied to your verdict. Keep the edits minimal and surgical — the temperature and amber passages in `syntheses/system.md` "Tensions held" and `system/index.md` "Held tensions" are the only expected targets (tokens.json provenance already landed in sba-4-1). If a verdict is "confirmed as committed / no change needed", say so explicitly and propose no edit for it — a clean confirmation is a valid outcome and must not be dressed up as a change.

## Boundaries (reinforcing audit.md)

You do not run type-check/lint/test/build — the evaluator handles validation. You do not apply any brand-file edit — you propose them. You do not resolve the hand-forwarded Phase 7 observations — you surface them for the maker. You do not commit. You do not spawn sub-agents.

## Output Format

Return the generator-result handoff summary per `.context/praxis/templates/handoff/generator-result.md`: what the audit run produced (headline: the four verdicts + amber/temperature outcomes + count of proposed write-backs), files changed (exactly `brand-verification.md` + `handoffs/screenshots/*`, with a `git status` confirmation that all brand files are byte-identical to HEAD), deviations (`None` if you followed the procedure; otherwise describe — a browser-crash fallback is a deviation to record), and lessons applied (name `browser-crash-fallback-via-analysis` and `live-user-reproductions-belong-to-agent-browser-not-playwright` with how each shaped the run, plus any universal lessons that were load-bearing). After the work, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

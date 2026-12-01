# Code Review: starterkit-themes - Phase 6.5: Teaching-voice header comments

## Summary

Phase 6.5 is a voice-quality refinement layered on top of the already-accurate section
comments Phase 6 shipped. The Phase 6 review confirmed the comments were *accurate* (assumption
A6 → Confirmed) but written in a praxis-build voice — full of task-ids, iteration narration,
`<Name>Field.tsx` verification citations, assumption-letter notes, cross-template precedent
citations, and per-twin `Parity source:` paragraphs. Phase 6.5's contract is to strip that build
archaeology from the theme tree's comment surfaces and rewrite each comment into an end-user
teaching voice, **without regressing a single field/type/stored-shape/threading fact** (A6 must
not regress) and **without touching any rendered output** (a comment phase must not change
behaviour).

The phase ran as six tasks:

- **skt-6.5-1** — tightened `commented-template-convention.md` with an explicit
  no-build/decision-narration rule (enumerated forbidden-forms list), a keep-vs-cut razor
  (KEEP/CUT lists), and the live callout comment as a worked over-narrated anti-example with a
  before/after. `validations: []`.
- **skt-6.5-2** — hero, feature-highlights, showreel (both themes) — the worked exemplar cluster.
- **skt-6.5-3** — testimonial, team, pricing (both themes).
- **skt-6.5-4** — job-listing, event, faq (both themes).
- **skt-6.5-5** — related-articles, find-us, callout, cta (both themes) — the heaviest cluster
  (callout is the anti-example; related-articles carried five `Field.tsx` citations).
- **skt-6.5-6** — the non-section comment sweep (render loop, both `helpers.php`, functions,
  envelope files, config-YAML verify-clean pass), both themes.

The phase met its core contract cleanly. An independent re-run of the residual-narration grep
across all 26 section comments and the enumerated non-section files returns **zero hits**. Every
changed source file is a comment-only diff. A6 accuracy is preserved across a six-section
deep-verification sample (hero, pricing, faq, callout, related-articles, find-us). Blade/classic
content parity holds. The two follow-on items the phase deferred (callout.yaml `description:`
YAML-data narration; archaeology in build-tooling and asset source headers) were correctly
deferred as outside every task's defined comment-surface scope — they are recorded here as
carry-forward findings, not phase failures. No new Assumption Validation Log row closes; A6 stays
Confirmed.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| conventions/commented-template-convention.md | +159 | PASS — gained the three required pieces; iter-2 fixed a High self-misattribution before it propagated |
| fieldwork/resources/views/blocks/*.blade.php (13) | comment-only | PASS — archaeology cut, A6 preserved, parity held |
| fieldwork-classic/blocks/*.php (13) | comment-only | PASS — archaeology cut inc. all `Parity source:` paragraphs; A6 preserved |
| fieldwork-classic/inc/render.php | comment-only (+79/-…) | PASS — recursive-descent + `$sekAttr` + allow-gate contracts preserved as teaching notes |
| fieldwork-classic/inc/helpers.php, fieldwork/app/helpers.php | comment-only | PASS — static-map + icon degradation preserved; incidental `?v={mtime}` accuracy fix |
| fieldwork-classic/{functions,header,footer,page}.php | comment-only | PASS — render-mode flip, full-page buffer, `</body>` anchor, preview-condition all preserved |
| fieldwork/resources/views/layouts/app.blade.php, partials/sek-section.blade.php | comment-only | PASS — `$sekAttr` precedence rule preserved |
| progress/, tasks/, handoffs/ bookkeeping | additive | PASS — sessions 035–040, handoffs, screenshots |

No `.sek.yml`, no `blocks/*.yaml`, no build script, no asset source, no plugin file, no template
body/markup was modified. `git diff --name-only` over the phase confirms the source-file set is
exactly the comment surfaces plus doc/bookkeeping.

## Validation Results

This phase touches only theme comment surfaces (PHP/Blade). There is no TypeScript, JS, config-YAML,
or plugin/bundle surface, so `type-check` / `lint` / `test` / `build` / `lint-config` / `php-test`
are **not-applicable** and none was spuriously added to any task's `validations` array. The
applicable gates are the per-task `[browser]` render-regression guard plus the evaluators'
deterministic residual-narration grep gate and `php -l` parse-safety.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TS/JS surface in phase |
| Lint / lint-config | N/A | No config-YAML edited (verified-clean only) |
| Tests / php-test | N/A | No plugin/bundle surface |
| Build | N/A | No source that feeds a build changed |
| Residual-narration grep | PASS | Re-run independently across all 26 comments + enumerated infra files → zero hits |
| `php -l` parse-safety | PASS | Evaluators ran inside `sek_free_php_cli` on every edited classic `.php`; all clean (php not available in review shell — relied on evaluator handoffs) |
| Browser render-regression | PASS | Each task's evaluator confirmed HTTP 200, no fatal/blank, byte-parity across engines, `</body>` intact |

## What's Good

- **The core contract landed exactly.** The whole point of the phase — removing praxis-build
  archaeology from the theme's teaching surfaces — is verifiably complete. My independent re-run of
  the full archaeology token set (`skt-N-N` / `iteration N` / `discovered live` / `confirmed
  against` / `<Name>Field.tsx` / `assumption AN` / `phase-3-preview-contract` / `weight N` /
  `Parity source` / `.astro` / `ConfigLoader` / `kitchen-sink` / …) across both themes' 26 comment
  files and the enumerated infra files returns zero hits. rg genuinely traverses all 26 files
  (sanity-checked via a `Config:` presence grep) — the clean result is real, not a gitignore
  skip.
- **A6 was not regressed.** On the deep-verification sample (hero, pricing, faq, callout,
  related-articles, find-us in both themes), every field, type, stored shape, and threading fact
  survived the rewrite — only the *how-we-know* citations were cut. Cross-checked field lists
  against the actual `blocks/<handle>.yaml` (hero: 8 fields; callout: 3 fields) — exact match.
- **Load-bearing notes survived as teaching notes.** The KEEP-list facts are all present, rephrased
  out of citation voice: `$instance['values']['<handle>']`-never-`$instance['<handle>']`
  (callout, team); tabs-nesting `$data['detailTabs']['process']['heading']` (faq); the pricing
  boolean read (strict equality, `"false"` is PHP-truthy); repeater flat-access; oembed theme-side
  resolution (showreel); the four relational shapes (related-articles); network-free
  `sek_static_map()` (find-us); the recursive-descent render-loop contract, the
  `$sekAttr`-or-preview-breaks precedence rule, and the footer literal-`</body>` injection anchor
  (with its "do not reformat onto a templating shorthand" warning fully intact).
- **The convention doc and the shipped callout agree.** skt-6.5-1's callout before/after
  "after-target" (doc §"Contrast against an over-narrated comment") matches the shipped
  `callout.blade.php` header comment byte-for-byte — the doc's worked fix and the shipped comment
  are the same three lines.
- **A real defect was caught inside the phase.** skt-6.5-1's evaluator iter-1 flagged a High
  misattribution in the convention doc itself (the design-source bullet cited the wrong source file
  and mis-stated the doc's own prior history) plus a Medium forbidden-forms gap (cross-template
  precedent citations un-enumerated). Both were fixed in iter-2 and independently re-verified
  against the live sources — the doc that governs the whole phase's razor was corrected before it
  propagated into the cluster rewrites.
- **One incidental accuracy improvement.** The pre-edit `fieldwork/app/helpers.php` `icon()`
  comment described the sprite URL without the `?v={mtime}` cache-buster the code has always
  appended; the classic twin was already correct. The rewrite converged both on the accurate
  `?v={mtime}` form — a genuine fix to a pre-existing comment inaccuracy, not fact drift.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Every High-severity risk this phase's focus areas name was checked and held: zero residual
archaeology in the 26 comments and enumerated infra files (focus area 1); A6 non-regression on the
compound/nested sample (focus area 2); load-bearing notes preserved (focus area 3); Blade/classic
parity (focus area 4); comments-only with zero rendered-output change (focus area 6).

### Medium (M)

**M1 — Build narration survives in both themes' `callout.yaml` `description:` data field
(editor-facing, correctly deferred).** `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml`
line 6 and `site/web/app/themes/fieldwork-classic/blocks/callout.yaml` line 6 carry a top-level
`description:` YAML **data** field (the editor-facing section-picker description, consumed by the
plugin UI) reading: *"Block 12 reworked per assumption A8 (global-section dropped, stays
premium)."* This is genuine build archaeology by the convention's own razor, and — unlike the
comment surfaces — it is a **product-facing** surface (it renders in the editor's section picker,
not just to a developer reading source). It surfaced in my independent narration grep and is the
subject of an open coordination note (session-040). skt-6.5-6 **correctly deferred** it: the task's
Boundaries section forbids YAML-**data** edits, and the "commented-template convention" is scoped
to *comments*, not data fields — editing it would have violated the stated boundary. The generator
named it explicitly as a non-silent discrepancy with a concrete fix rather than editing it
(boundary violation) or dropping it silently (undocumented leak) — a correct application of
`discovery-first-scope-expansion-vs-phase-boundary-deferral`. **This is not a defect in the phase's
execution.** It is out-of-scope residue that should be corrected by a small follow-up task or
review-fix (strip the `assumption A8` clause from both `description:` values, keeping the
functional "full-bleed dark closing-CTA band…" copy). Routed to full-spec review / a follow-up;
does not block Phase 6.5 closure. The two open coordination-note tokens remain `(open)` until a
task with YAML-data edit authority lands the fix.

### Low (L)

**L1 — Archaeology survives in build-tooling and asset source headers outside every task's
defined comment-surface scope (correctly deferred).** A broadened narration grep across the
non-`blocks` theme tree surfaces residual archaeology in files no Phase 6.5 task's surface map
enumerated:

- `site/web/app/themes/fieldwork/bin/build-icons.mjs` and
  `site/web/app/themes/fieldwork-classic/bin/build-icons.mjs` — `skt-4-2` task-id references.
- `site/web/app/themes/fieldwork/resources/css/tokens.css` — a `"Discovered missing during
  skt-5-2"` clause plus `.astro` / theme-local-copy precedent narration.
- `site/web/app/themes/fieldwork-classic/resources/css/app.css` — `skt-6-2…skt-6-5` references
  (`spec A5`).
- `site/web/app/themes/fieldwork/resources/js/app.js` — `skt-5-2…skt-5-6` references.
- `site/web/app/themes/fieldwork-classic/public/js/app.js` — `skt-6-2…skt-6-5` references.

These are developer-facing comments in build scripts and compiled-asset source headers. A
developer copying either theme and opening the icon-build script or a CSS/JS source header would
still hit the same class of archaeology the phase exists to remove. This is genuinely **out of
scope**: `manifest.yaml`, the generator prompt, and `comment-surface-map.md` all scope skt-6.5-6's
sweep to a closed, named surface list (render loop, both `helpers.php`, the Blade envelope/section
partial, classic `functions/header/footer/page.php`, plus verify-only config YAML) that never
enumerated `bin/*.mjs` or `resources/css|js` / `public/js` source headers. skt-6.5-6's evaluator
independently surfaced this as a non-blocking observation and it is captured across five open
coordination notes (session-040). Low severity: build/asset headers are not the section-template
teaching surface the phase's contract targets, and the omission is a scope-map gap, not an
execution defect. **Recommended disposition:** a follow-up sweep task (or a surface-map addendum)
covering `bin/*.mjs` and stylesheet/JS source headers with the same razor. Re-carried to full-spec
review; the five tokens remain `(open)`.

### Process Observations

#### Common Friction Points

- **The comment-surface map under-enumerated the theme tree.** The single recurring friction in
  the phase is that skt-6.5-6's pre-computed `comment-surface-map.md` classified only section
  templates and render/helper/envelope infra as HEAVY/MILD/CLEAN — it never listed build-tooling
  scripts, compiled-asset source headers, or YAML data fields at all. As a result, real
  archaeology in those surfaces (M1, L1) was discovered late, at evaluator/grep time, and recorded
  as six open coordination notes rather than being scoped into the sweep. The map correctly drove
  the enumerated surfaces to a clean result; its blind spot was completeness of the *tree*, not
  correctness of the *listed* surfaces.

#### Effective Patterns

- **The deterministic residual-narration grep gate.** Every cluster evaluator ran the same
  anti-pattern grep as a mechanical Phase-1 gate (zero-hit = pass) before any qualitative review.
  This is the right tool for a voice-removal phase: the forbidden forms are greppable by
  construction (skt-6.5-1 quoted them verbatim precisely to make them greppable), so the gate is
  cheap, deterministic, and independently replayable — which is exactly why I could re-verify the
  whole phase's contract in one command.
- **The comment-only validation triad.** `[browser]` scoped as a *narrow render-regression guard*
  (page still renders identically, no fatal/blank, byte-parity across engines) + the grep gate +
  `php -l` parse-safety is a well-matched, lightweight validation set for a comments-only phase —
  it exercises the real risk (a malformed comment delimiter fataling PHP parse or breaking Blade
  compile, `render.php` being the sharpest case) without pretending to be a design A/B.
- **In-phase self-correction on the governing doc.** skt-6.5-1's two-iteration loop caught and
  fixed a High misattribution in the convention doc before the cluster tasks inherited the razor —
  the review-loop discipline worked as designed on the phase's foundational artefact.

#### Prompt Improvement Recommendations

- **Add a tree-completeness step to the surface-map recon.** When a task's static context is a
  pre-computed surface map (skt-6.5-6's `comment-surface-map.md`), the recon that builds it should
  enumerate the **whole** theme tree once (a single `rg -l` for comment-bearing files across
  `bin/`, `resources/`, `public/`, plus a scan of YAML `description:`/data fields) and classify
  *every* comment-bearing file as HEAVY / MILD / CLEAN / OUT-OF-SCOPE — so an out-of-scope file is
  a recorded decision, not an omission discovered downstream. This would have pre-empted M1 and L1
  as scoped deferrals with owners rather than six after-the-fact coordination notes. (Evidence:
  skt-6.5-6 process reflection and evaluator observation; the six session-040 coordination notes.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-6.5-2 … skt-6.5-6 — `cross-source-schema-parity` (prescribed on all five).**
  - *Self-reported*: each progress session lists `cross-source-schema-parity` in `lessons_applied`
    and narrates converging the two engines' rewritten comments on identical field/shape/threading
    content (differing only in comment delimiter), rewriting each file independently against the
    same field vocabulary rather than porting Blade→PHP.
  - *Code evidence*: confirmed. My direct diffs of the callout, faq, pricing, hero,
    related-articles, and find-us pairs show byte-identical field/shape/threading content between
    Blade and classic twins, delimiter aside. Every classic twin's `Parity source: …blade.php
    (skt-N-N)` paragraph is gone (the parity is now a fact of identical vocabulary, not an asserted
    cross-reference). skt-6.5-6's evaluator additionally diffed the two `helpers.php` `icon()` and
    `sek_static_map()` docblocks post-edit → byte-identical. The lesson was applied faithfully and
    was effective: it is the mechanism that kept the two engines from drifting while their
    archaeology was independently stripped.
- **skt-6.5-1 — empty `lessons` array.** Noted per the review prompt; no alignment finding is
  invented for it. (The task is a single markdown convention-doc edit.)
- **skt-6.5-review — empty `lessons` array.** Noted; no alignment finding invented for the review
  task itself.

No discrepancies found: no lesson was claimed-but-contradicted, and no prescribed lesson went
unmentioned.

### Suggested Actions

- **New lesson candidate (priority: low–medium): "surface-map recon must enumerate the whole tree,
  not just the primary surface class."** The phase's only real gap (M1, L1, and the six
  session-040 coordination notes) traces to a surface map that listed section templates and render
  infra but silently omitted build scripts, asset source headers, and YAML data fields. A lesson
  capturing *"when a cleanup/sweep task is driven by a pre-computed surface map, the map must
  classify every comment-bearing (or narration-bearing) file in the tree as in-scope or explicitly
  out-of-scope, so residue in an un-enumerated file is a recorded deferral with an owner, not a
  downstream surprise"* would generalise beyond this spec (any residue-sweep phase). Category:
  process, suggested weight 2. Evidence: skt-6.5-6 evaluator + six open notes. If a close-enough
  existing lesson exists (`discovery-first-scope-expansion-vs-phase-boundary-deferral` covers the
  *deferral* behaviour but not the *map-completeness* precondition), consider sharpening that
  lesson's summary rather than adding a new one.
- No weight adjustments, deprecations, or merges recommended. `cross-source-schema-parity` earned
  its keep — it was prescribed and demonstrably effective across five tasks this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-6.5-1** (generator `general.md`, evaluator `prompt-markdown-only.md`, documentation
  `deviation.md`). *Prompt effectiveness*: high — the generator produced the three required doc
  pieces (no-narration rule with enumerated forbidden forms, keep-vs-cut razor with KEEP/CUT
  lists, callout over-narrated anti-example with before/after) and the shipped callout rewrite
  matches the doc's after-target byte-for-byte. *Prompt issues*: the evaluator's iter-1 caught a
  High self-misattribution and a Medium forbidden-forms gap — not prompt defects but exactly the
  friction a two-pass evaluator should catch; the `deviation.md` documentation template correctly
  anticipated the phrasing latitude (four recorded pre-approved deviations). *Validations*: `[]`
  correct for a markdown doc; `prompt-markdown-only.md` correctly dropped Phase-1 mechanical and
  ran S/P/Q with Po skipped-with-rationale.
- **skt-6.5-2** (generator `general.md`, evaluator `prompt.md`, documentation `deviation.md`).
  *Prompt effectiveness*: high — as the worked-exemplar cluster it landed the concrete teaching
  voice (the `$instance['values'][...]` access-rule phrasing, the compound-shape threading form)
  that skt-6.5-3…6 inherited. `deviation.md` was the right documentation template (five recorded
  voice-decision deviations). *Validations*: `[browser]` scoped as the narrow render-regression
  guard + grep gate + `php -l` — correct.
- **skt-6.5-3 / skt-6.5-4 / skt-6.5-5** (generator `general.md`, evaluator `prompt.md`,
  documentation `standard.md`). *Prompt effectiveness*: high — these apply the settled exemplar
  voice rather than setting it, so `standard.md` (low deviation expected) is the correct
  documentation template; zero deviations recorded, matching the mirror-task shape. skt-6.5-5 (the
  heaviest, 8 files, callout anti-example + related-articles' five `Field.tsx` refs) landed
  cleanly. *Validations*: `[browser]` correct; skt-6.5-5's grep was correctly extended to catch
  `ConfigLoader`/`global-section`/`AddComponentButton` archaeology.
- **skt-6.5-6** (generator `general.md`, evaluator `prompt.md`, documentation `deviation.md`,
  static context `comment-surface-map.md`). *Prompt effectiveness*: high on the enumerated
  surfaces (all load-bearing infra contracts preserved as teaching notes) — but the static surface
  map's tree-completeness gap (see Process Observations) is the one design weakness of the phase.
  `deviation.md` correctly anticipated the keep-vs-cut judgment latitude (two recorded deviations,
  including the correctly-deferred callout.yaml call). *Validations*: `[browser]` scoped as a
  full-page render guard (correct, since `render.php` drives every page) + grep + `php -l`.

Cross-task pattern: the generator template was `general.md` for all six; the differentiation lived
entirely in the manifest customisations and the documentation-template choice (`deviation.md` for
the voice-setting / judgment tasks 1/2/6, `standard.md` for the voice-applying mirror tasks
3/4/5). This is a clean, correct use of the catalogue.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-6.5-1 | templates/base/standard-pipeline.yaml | 4 | eval=`prompt-markdown-only.md`, doc=`deviation.md`; markdown-only convention edit |
| skt-6.5-2 | templates/base/standard-pipeline.yaml | 6 | doc=`deviation.md`; worked-exemplar voice decisions, `[browser]` narrow guard |
| skt-6.5-3 | templates/base/standard-pipeline.yaml | 6 | doc=`standard.md`; mirror-task, applies exemplar voice |
| skt-6.5-4 | templates/base/standard-pipeline.yaml | 6 | doc=`standard.md`; mirror-task |
| skt-6.5-5 | templates/base/standard-pipeline.yaml | 6 | doc=`standard.md`; heaviest cluster (8 files), extended grep |
| skt-6.5-6 | templates/base/standard-pipeline.yaml | 6 | doc=`deviation.md`; static context `comment-surface-map.md`; infra keep-vs-cut |

### Pattern Observations

- **Customisation candidates**: The `[browser]`-as-narrow-render-regression-guard scoping was
  hand-written into all five cluster manifests' customisations (5+ tasks). This is a stable,
  repeatable pattern for comment-only / behaviour-preserving phases and is a candidate to be named
  in the catalogue (see Recommendation 1) rather than re-derived per manifest.
- **Context removal candidates**: None. Static context appeared only where it earned its place
  (skt-6.5-6's `comment-surface-map.md`, consumed).
- **Optional step candidates**: None — every pipeline step ran and produced value; the
  markdown-only evaluator variant's Phase-1 drop is already codified.
- **Handoff format candidates**: None — the generator/evaluator/documentation handoffs were parsed
  cleanly downstream; the coordination-note carry-forward register did its job (six greppable open
  notes surfaced M1/L1 to this review rather than losing them).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/base/standard-pipeline.yaml` § validation-scoping guidance (or a named
  note in `templates/evaluator/prompt.md` § "Phase 1 — Mechanical Checks").
- **Change**: Codify a named "comment-only / behaviour-preserving phase" validation profile: the
  triad of (a) a deterministic residual/anti-pattern grep gate over the edited files, (b) `php -l`
  (or the language's parse check) on every edited file, and (c) a **narrow** render-regression
  guard (`[browser]` = "renders identically post-edit; no fatal/blank; byte-parity across
  engines", explicitly NOT a design A/B). Reference the archaeology grep as the model.
- **Evidence**: skt-6.5-2…6 each hand-wrote this same scoping into their manifest customisations
  (five tasks); the profile is identical each time.
- **Rationale**: A reusable named profile removes the per-manifest re-derivation and makes the
  "narrow guard, not a full A/B" intent unambiguous to future generators, which is the exact place
  a comment-phase validation could otherwise be mis-scoped (too strict = spurious design failures;
  too loose = missed parse breaks).

**Recommendation 2** (priority: medium)
- **Template**: the recon/survey step that produces a static surface map (the step behind
  skt-6.5-6's `generator/comment-surface-map.md`) — codify in `templates/generator/general.md` §
  static-context guidance, or wherever the surface-map recon convention lives.
- **Change**: Require the surface-map recon to enumerate the **entire** target tree once
  (comment-bearing and narration-bearing files across `bin/`, `resources/`, `public/`, plus YAML
  `description:`/data fields) and classify each as HEAVY / MILD / CLEAN / **OUT-OF-SCOPE (owner:
  …)** — so an out-of-scope file is a recorded, owned decision rather than a silent omission.
- **Evidence**: Phase 6.5's M1 and L1, and the six session-040 coordination notes, all trace to
  build/asset/YAML surfaces the map never listed.
- **Rationale**: Prevents residue in un-enumerated surfaces from being discovered downstream as
  after-the-fact coordination notes; makes the sweep's scope boundary auditable at recon time.

---

## Phase 6.5-Specific Analyses

### Teaching-Voice + Accuracy + Parity Audit (thirteen sections)

Columns: **TV-Blade / TV-Classic** = teaching voice clean, no residual narration in that engine's
comment; **A6-Blade / A6-Classic** = field/type/stored-shape/threading accuracy preserved in that
engine; **Parity** = Blade/classic comments carry identical field/shape/threading content
(delimiter aside); **Load-bearing** = the section's KEEP-list fact(s) survived as teaching notes.
✅ = verified. Rows marked (direct) were diffed by me line-by-line; rows marked (eval) rely on the
evaluator's recorded per-section parity/accuracy diffs plus the phase-wide zero-hit grep and
comment-only diffstat that I re-ran independently.

| Section (task) | TV-Blade | TV-Classic | A6-Blade | A6-Classic | Parity | Load-bearing note preserved |
|---|---|---|---|---|---|---|
| hero (6.5-2) | ✅ | ✅ | ✅ | ✅ | ✅ | primaryCta `.url`/`.label`-only; eyebrowIcon degrades (direct) |
| feature-highlights (6.5-2) | ✅ | ✅ | ✅ | ✅ | ✅ | row shape `{icon,title,description}`, flat access (eval) |
| showreel (6.5-2) | ✅ | ✅ | ✅ | ✅ | ✅ | oembed theme-side `wp_oembed_get()`; deckFile label static (eval) |
| testimonial (6.5-3) | ✅ | ✅ | ✅ | ✅ | ✅ | rating scalar-string shape (eval) |
| team (6.5-3) | ✅ | ✅ | ✅ | ✅ | ✅ | `children` at `$member['values']['<handle>']` (eval) |
| pricing (6.5-3) | ✅ | ✅ | ✅ | ✅ | ✅ | strict-equality boolean read; repeater flat access (direct) |
| job-listing (6.5-4) | ✅ | ✅ | ✅ | ✅ | ✅ | repeater/list row shape (eval) |
| event (6.5-4) | ✅ | ✅ | ✅ | ✅ | ✅ | date-range `"start,end"` string shape (eval) |
| faq (6.5-4) | ✅ | ✅ | ✅ | ✅ | ✅ | tabs-nesting `$data['detailTabs']['<tab>']['<h>']` (direct) |
| related-articles (6.5-5) | ✅ | ✅ | ✅ | ✅ | ✅ | four relational shapes; flat row access; `|null` guards (direct) |
| find-us (6.5-5) | ✅ | ✅ | ✅ | ✅ | ✅ | network-free `sek_static_map()`; `.formatted`-only read (direct) |
| callout (6.5-5) | ✅ | ✅ | ✅ | ✅ | ✅ | `$instance['values']['heading']` never `$instance['heading']`; matches doc after-target byte-for-byte (direct) |
| cta (6.5-5, embed-only) | ✅ | ✅ | ✅ | ✅ | ✅ | embed-target field shapes (eval) |

No cell fails. No section dropped a field, changed a type, mis-stated a stored shape, or lost a
threading/trap note. No classic twin retains a `Parity source:` paragraph or divergent
archaeology.

### Non-section surfaces (render loop, helpers, functions, envelope)

Same columns; all verified by direct diff:

| Surface | TV clean | Accuracy/contract preserved | Parity |
|---|---|---|---|
| `fieldwork-classic/inc/render.php` (render loop) | ✅ | recursive-descent-by-`sections` contract, `__global_wrapper__` recursion, allow-gate (`isAllowedPath()` AND `resolveTemplateFile()`), closure `$data`+`$sekAttr`-only include, passed-vs-computed `$sekAttr` precedence, preview-error fallback — all preserved | ✅ mirrors `sek-section.blade.php` `$sekAttr` rule |
| `fieldwork/app/helpers.php` + `fieldwork-classic/inc/helpers.php` | ✅ | icon graceful degradation, network-free `sek_static_map()` — preserved; `?v={mtime}` accuracy fix | ✅ `icon()`/`sek_static_map()` docblocks byte-identical |
| `fieldwork-classic/functions.php` | ✅ | render-mode flip (`sek/render_mode` → `classic`, safe fallback to `sage`) preserved | N/A (classic-only) |
| `fieldwork-classic/header.php` + `footer.php` | ✅ | full-page preview buffer note; literal `</body>` injection anchor + "do not reformat" warning preserved | N/A (classic-only) |
| `fieldwork-classic/page.php` | ✅ | template-hierarchy resolution + preview-condition rationale preserved | N/A |
| `fieldwork/resources/views/{layouts/app,partials/sek-section}.blade.php` | ✅ | `$sekAttr` precedence rule preserved | ✅ mirrors classic render loop |

The CLEAN config-YAML surfaces (`fieldwork/.sek.yml`, `fieldwork-classic/.sek.yml`, all
`blocks/*.yaml`, the clean Blade partials `sek-sections`/`content-page`, Blade `functions.php`,
classic `index.php`) stayed comment-free and untouched — verified in the phase's `git
--name-only` set (none appears) and by the evaluator's re-grep of the CLEAN list.

### Coordination-Note Sweep Disposition

Nine open `COORDINATION-NOTE (open)` markers found across Phase 5/6/6.5 progress sessions:

- **session-021 (skt-5-2) ×2** — `useSvgSprite.tsx` icon-picker sprite fetch + picker/manifest
  mismatch. **(c) Re-carry explicitly**: target is plugin TypeScript, outside all Phase 6.5 scope;
  already re-carried through Phase 5 and Phase 6 reviews. Survives to full-spec review.
- **session-023 (skt-5-4) ×1** — `kitchen-sink.blade.php` `ksSwitch` naive truthy check. **(c)
  Re-carry explicitly**: target is a Sage fixture in a different theme, outside Phase 6.5 scope.
  Survives to full-spec review.
- **session-040 (skt-6.5-6) ×6** — build-icons.mjs ×2, tokens.css, app.css, app.js ×2 (archaeology
  in build/asset headers) and callout.yaml ×1 (YAML-data narration). **(b) Routed as findings**:
  the callout.yaml note → **M1**; the five build/asset notes → **L1**. Both were correctly
  deferred at task time (outside every task's defined comment-surface scope) and are routed forward
  to a follow-up task / full-spec review; the tokens remain `(open)` until a task with the relevant
  edit authority lands the fix. No token is silently carried past.

No coordination note was left un-dispositioned.

---

## Recommendation: APPROVE

Phase 6.5 met its contract fully and cleanly. The core deliverable — removing praxis-build
archaeology from the theme tree's comment surfaces and rewriting each into an end-user teaching
voice — is verifiably complete: an independent re-run of the residual-narration grep across all 26
section comments and the enumerated non-section infra files returns zero hits; every changed
source file is a comment-only diff (no rendered-output change); A6 accuracy is preserved across a
six-section deep-verification sample cross-checked against the actual YAML config; every KEEP-list
load-bearing note survived as a teaching note; Blade/classic content parity holds; and the
convention doc's callout after-target matches the shipped comment byte-for-byte. The phase even
caught and fixed a High misattribution in its own governing convention doc before it propagated.

The two findings (M1, L1) are **out-of-scope residue that the phase correctly deferred**, not
execution defects: the callout.yaml `description:` build narration lives in YAML data (edit
forbidden by task boundary) and the build/asset-header archaeology lives in files no task's surface
map enumerated. Both are recorded as carry-forward items with concrete recommended fixes and routed
to a follow-up task / the full-spec review. Neither blocks Phase 6.5 closure.

Per the review prompt: Phase 6.5 closes **no new Assumption Validation Log row** — A6 was Confirmed
at the Phase 6 review and this phase is a voice-quality refinement layered on the already-confirmed
accuracy; A6 stays Confirmed. The next spec-designated review trigger is the **full-spec review
(`skt-review-full`)** at spec close, which should pick up the two carry-forward findings (M1, M1's
and L1's open coordination-note tokens) and the surface-map-completeness lesson candidate.

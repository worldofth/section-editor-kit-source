# Code Review: docs-site - Phase 5: Getting Started + Core Concepts

## Summary

Phase 5 is a content-authoring phase with one implementation task (ds-5-1) and this
review (ds-5-review). ds-5-1 authored eight Starlight MDX pages in place over ds-2-1's
stubs — `getting-started/{install, your-first-section}.mdx` and six `core-concepts/*.mdx`
— and reproduced the "your first section" walkthrough **live** against the free showcase
(`starterkit-classic`) via agent-browser, authoring a throwaway `docs-demo` section, then
hand-reverting it to a byte-clean fixture. The docs build is green (35 pages, all 8 new
pages emitted), the committed showcase fixture is clean, the walkthrough evidence
(transcript + three non-empty screenshots) is present, and AVL row A4 was moved to
`Confirmed` with grounded evidence.

The work is sound. One Medium content-accuracy finding (a plugin-provided helper,
`sek_text()`, is described as a theme helper on two pages) and one Low finding (carried
from the evaluator: the add-section picker screenshot does not visually depict the card it
is cited for) are the only issues. Neither blocks; both are small prose/asset touch-ups
naturally absorbed by ds-6-1 (the dev-track render-pipeline page) or a review-fix.

## Changes Overview

Scope is contained to the phase surface (`git show --stat ba3a3cd4`): the eight content
pages plus this phase's task-folder handoffs, progress session-015, `spec.md` (the A4 row,
1 line), `tasks/index.yaml`, and `progress/index.yaml`. No edits to `astro.config.mjs`,
the sidebar, other parts' stubs, the field-types reference pages, or any source/PHP.

| File | Changes | Assessment |
|------|---------|------------|
| `getting-started/install.mdx` | +125/-… | PASS |
| `getting-started/your-first-section.mdx` | +182/-… | WARN (M1: `sek_text()` attribution) |
| `core-concepts/sections-and-fields.mdx` | +71 | PASS (43-type count, correctly deferred to catalogue) |
| `core-concepts/config-as-source-of-truth.mdx` | +57 | PASS |
| `core-concepts/handles-and-blade.mdx` | +99 | WARN (M1: `sek_text()` attribution) |
| `core-concepts/reconciliation.mdx` | +60 | PASS (recursive-descent framing matches source contract) |
| `core-concepts/lost-values.mdx` | +49 | PASS |
| `core-concepts/global-sections.mdx` | +53 | PASS (Premium tier-label discipline clean; reuses ds-2-2 component) |
| `spec.md` (AVL A4) | +1/-1 | PASS |
| task-folder handoffs / session-015 / indexes | — | PASS (audit trail) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build | PASS | `cd docs-site && npm run build` re-run independently, exit 0. 35 pages built; all 8 new pages emitted (`/getting-started/{install,your-first-section}/`, six `/core-concepts/*/`). Only warning is the pre-existing, out-of-scope `[@astrojs/sitemap] requires the site option` notice (deliberately unset until Phase 9 per spec §Phase 9 carry-forward). |
| Browser walkthrough (evidence-verified) | PASS | VERIFIED, not re-run (per prompt Appendix A discipline). `validation-evidence.md` records the 13-step live road-test (throwaway section resolved in the picker → added → value saved → rendered on the front end → fixture reverted). Three cited screenshots present and non-empty under `handoffs/screenshots/` (194K / 236K / 1.1M). See Appendix A. |
| Fixture isolation | PASS | `git status --porcelain site/web/app/themes/starterkit-classic/` → empty (run independently). No `docs-demo` residue (`find … -iname '*docs-demo*'` → none; `rg docs-demo main.yaml` → none). |
| Type-check / Lint / Tests / Build (root) | N/A | No `.ts`/`.tsx`/`.php` source touched this phase; MDX content deliverable. Correctly excluded from the task's validations array. |
| docs-test | N/A | No generator unit surface added this phase. |

## What's Good

- **Fixture isolation held under a browser save path.** The weight-5
  `fixture-isolation-for-round-trip-tests` lesson (browser-path clause) was applied
  exactly: throwaway `docs-demo` handle confirmed non-existent before writing, exercised
  end-to-end, then hand-reverted via Edit + `rm` (never `git checkout`), with the seeded
  `_sek_data` also restored so no orphan lingers. Independently confirmed clean.
- **Content is grounded in live source, not memory.** `sections-and-fields.mdx` cites "43
  field types at the time of writing" and defers to the generated catalogue rather than
  freezing a number — correctly avoiding README's stale "32" (still present at
  `README.md:74,144`, out of scope here) and the naive 39-YAML-config count. The
  walkthrough prose matches the real `hero.yaml`/`hero.php`/`main.yaml`/`.sek.yml` shape:
  dotted `templatePath: blocks.hero`, the `page_tabs → content_tab → content` `sections:`
  nesting, and `.sek.yml` (`postTypes: config/post-types`, `sections: blocks`) all verified
  verbatim against the fixture. The Blade `{!! $sekAttr !!}` claim matches
  `starterkit/resources/views/blocks/hero.blade.php:27`.
- **Premium tier-label discipline is clean.** `global-sections.mdx` reuses the established
  ds-2-2 `Premium.astro` / `PremiumAside.astro` components (created 11 Sep in commit
  `98429f51`, not new), and the copy is strictly product-tier ("Global sections ship in the
  premium download") with an explicit closing disclaimer that it "says nothing about how the
  feature is built or enabled." No build-flag, feature-flag-group, `global.yaml` gating,
  cross-plugin, or licensing language anywhere.
- **Reconciliation prose mirrors the real invariant.** `reconciliation.mdx` and
  `lost-values.mdx` correctly describe match-by-handle, preserve-removed-as-lost-values,
  automatic recovery on re-add, template-path updates, and the recursive descent through
  `sections`/`children`/`tabs` wrappers — faithful to
  `section-callsites-must-mirror-reconciliations-recursive-descent` without overclaiming.
- **No MDX-comment hazard.** `rg '\{/\*'` across all eight pages returns nothing; every
  shown example lives inside a fenced code block. Build confirms no `mdx-jsx` regression.
- **Author-in-place discipline preserved.** All eight pages keep ds-2-1's quoted
  `title` + `description` frontmatter, add no `sidebar`/`order`/`template` keys, and are not
  re-slugged.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `sek_text()` is described as a theme helper, but it is a plugin-provided global.**
`core-concepts/handles-and-blade.mdx` (§ "Output helpers", lines 82–92) lists `sek_text()`,
`sek_image()`, and `icon()` together and states "These helpers belong to the theme, not the
plugin." `getting-started/your-first-section.mdx` (Step 2, line 110) similarly calls
`sek_text()` "one of the theme's output helpers." The source contradicts this: the theme's
own `site/web/app/themes/starterkit-classic/inc/helpers.php` header comment (lines 8–10)
states that `sek_text()` (along with `sek_compose_shortcode_value()` and `sek()`) "come from
the PLUGIN (includes/helpers.php) … intentionally NOT redefined here." Only `sek_image()`,
`sek_image_url()`, and `icon()` are actually theme-defined (verified: `rg '^function'
inc/helpers.php`). The misattribution is repeated across two pages and stated emphatically,
so it also mildly undercuts the adjacent (correct) claim that "the invariant the plugin owns
is only the `$data` + `$sekAttr` pair" — `sek_text()` is in fact a second plugin-owned
surface. Impact is bounded (the render examples still work), but a developer on the
plugin-only path copying the pattern into their own theme could wrongly assume `sek_text()`
is theirs to define or omit. **Fix**: a small prose edit distinguishing the plugin-provided
text helper (`sek_text()`) from the theme's own output helpers (`sek_image()`, `icon()`).
This is the exact surface `ds-6-1` documents in depth (the dev-track render pipeline), so the
correction is a natural carry-forward into that page rather than a Phase 5 blocker.

### Low (L)

**L1 — Add-section picker screenshot does not visually depict the card it is cited for.**
`handoffs/screenshots/01-add-section-picker-docs-demo.png` is cited in the walkthrough log
(evidence step 6) as showing the "Docs Demo" card in the picker, but the card sits below the
captured scroll position; the frame shows nine other section cards (Hero … FAQ) but not the
cited one. Screenshots `02` (the section with its saved Headline value in the editor) and
`03` (the heading rendered on the live front end) independently and conclusively corroborate
that the section was added, saved, and rendered, so the overall walkthrough claim stands and
this is non-blocking. Carried verbatim from the ds-5-1 evaluator's sole Low finding.
**Fix (deferred)**: if walkthrough evidence is ever recaptured (e.g. in a later top-up),
scroll the picker to bring the target card into frame, or crop/annotate before the shot.

### Process Observations

#### Common Friction Points

- **Cross-source triangulation to certify a count.** The evaluator's reflection notes the
  "43 field types" claim could not be checked from one source — it required grepping
  `README.md` (stale "32"), the Phase 8 catalogue stub, and prior task handoffs/spec.md to
  confirm 43 is the spec-anchored `FieldType` union count and not the 39-YAML-config count.
  This is inherent to a drift-resistance spec whose numbers deliberately live in generated
  source, not a prompt defect; it is worth noting only because a shallower check would have
  produced a false "39 ≠ 43" flag.
- **Browser-leg ref staleness.** The generator's reflection reports one backgrounded
  `agent-browser click` whose refs rotated mid-navigation, plus a 90s `eval` timeout;
  recovery was clean by reading the edit URL from the DOM and navigating to
  `post.php?post=4&action=edit` directly. Consistent with existing project memory
  (agent-browser patterns: snapshot-then-`@ref`, prefer direct URL navigation).

#### Effective Patterns

- The `generator/walkthrough-environment.md` static context (free-showcase URLs, docker
  bring-up, demo-seed admin button, the worked `hero.yaml`/`hero.php` exemplar, the exact
  `main.yaml` registration site, and the hand-revert procedure) let the walkthrough run with
  zero deferrals. The generator explicitly credits it for the absolute-screenshot-path
  footgun (fr-6-1) not recurring.
- Structural `# MAIN-THREAD EXECUTION` enforcement kept the agent-browser walkthrough in the
  main thread (avoiding the dispatched-subagent auto-deny), while the docs-build gate stayed
  a normal re-runnable Bash command for the evaluator.

#### Prompt Improvement Recommendations

None traceable to prompt defects. The single content-accuracy miss (M1) is a source-fidelity
slip within an otherwise faithful page, not a prompt-instruction gap — the general.md brief
already carries `verify-framework-specifics-against-installed-source`; the fix is a prose
correction, not a template change.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ds-5-1 was prescribed four lessons; all four are confirmed applied by the git diff and the
walkthrough evidence.

- **`fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause)** — Prescribed
  as the load-bearing gate. Self-reported (session-015 §Lessons Applied) as throwaway-handle
  author-then-hand-revert. **Code evidence confirms**: `git status --porcelain
  site/web/app/themes/starterkit-classic/` is empty, no `docs-demo` residue anywhere, and the
  before/after proof is recorded in `validation-evidence.md`. Effective — this is precisely
  the browser-save-path corruption the lesson guards, and it held.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)** —
  Prescribed. Self-reported as an agent-browser walkthrough with no Playwright spec authored.
  **Code evidence confirms**: no `*.spec.ts` added in the diff; the only browser artefacts
  are the agent-browser transcript + screenshots. Effective.
- **`test-failures-never-out-of-scope` (weight 5, universal)** — Applied preventively; the
  docs-build gate was treated as load-bearing and exits green. No red gate passed through.
- **`spec-assumption-verification` (weight 3, universal)** — Applied: the field-type count
  was verified against live source rather than README, and the walkthrough prose was authored
  against the fixture files read at validation time. Effective.

No discrepancies. No lesson was claimed-but-contradicted, and no non-prescribed lesson was
violated.

### Suggested Actions

- **No new lessons recommended.** Phase 5 exercised existing lessons cleanly; nothing
  surfaced a pattern not already captured. The M1 content-accuracy miss is a one-off source
  slip, not a recurring shape warranting a lesson.
- **No weight adjustments.** `fixture-isolation-for-round-trip-tests` (5) and the
  agent-browser lesson (4) both applied successfully again, but neither crosses a threshold
  that a ±1 change would improve; they are already correctly weighted.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-5-1** (the phase's only implementation task):

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation
  reasoning intended — eight in-place pages with the two-key frontmatter preserved, a live
  walkthrough with a clean fixture revert, and AVL A4 closed. Passed on iteration 1 with zero
  deviations.
- **Prompt issues**: None. The only friction (browser ref staleness, cross-source count
  triangulation) was environmental/inherent, not prompt-traceable.
- **Template catalogue usage**: The combining/adapting approach fit the task shape well —
  `generator/general.md` adapted as a content-with-live-validation brief (deliberately over
  `markdown-content-authoring.md`, whose "no build step / portability" premises do not hold),
  the evaluator combining `evaluator/prompt.md` (docs-build re-run backbone) with the
  roadtest variant's "VERIFY, do not re-run" Phase Br, plus a load-bearing independent
  fixture-reversion phase, and `documentation/deviation.md` for the AVL-closing flow. Each
  selection matched the actual task shape.
- **Validations accuracy**: `[docs-build, browser]` was correct and complete. The evaluator
  caught what it should (build re-run, fixture-clean independent check, tier-label discipline,
  count verification) and surfaced the one honest Low (picker screenshot). Nothing too strict
  or too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-5-1 | `templates/base/standard-pipeline.yaml` | 11 (general.md adapted as content-with-live-validation; evaluator combines standard + roadtest Phase Br; strips N/A mechanical checks; adds independent fixture-reversion phase; deviation.md doc for AVL closure; `[docs-build, browser]` validations; structural MAIN-THREAD EXECUTION; `walkthrough-environment.md` static context; predecessor ds-2-1 alignment; two embedded lessons; model matrix) | None — generator followed the adapted structure; passed iter-1, zero deviations |

### Pattern Observations

- **Customisation candidates**: None. This is a single-implementation-task phase, so no
  template was customised across 2+ tasks. The combining approach here mirrors ds-4-2's
  first-capture-pass reasoning (documented in the manifest), which is a repeated *shape* but
  not a repeated *customisation of one template* — no template modification is warranted on
  one occurrence.
- **Context removal candidates**: None. The single staged static context
  (`walkthrough-environment.md`) was used and credited as effective.
- **Optional step candidates**: None skipped.
- **Handoff format candidates**: None. Every downstream step (evaluator, documentation)
  parsed its predecessor cleanly; the "VERIFY, do not re-run" evidence handoff
  (`validation-evidence.md` + screenshots) was sufficient for both the evaluator and this
  review to verify without re-running the walkthrough.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/general.md` § "Authoring MDX / content deliverables"
  (the section already carrying the MDX-comment hazard and
  `verify-framework-specifics-against-installed-source`).
- **Change**: Add a one-line source-fidelity reminder for API/helper attribution — when
  prose states *where* a helper/function is defined (theme vs plugin vs framework), confirm
  the owning file by reading the definition site or its authoritative header comment, not by
  proximity in a code example. Cite the `sek_text()` (plugin) vs `sek_image()`/`icon()`
  (theme) split as the worked example.
- **Evidence**: ds-5-1 M1 — `handles-and-blade.mdx` and `your-first-section.mdx` grouped a
  plugin-provided global (`sek_text()`) with theme helpers and asserted "belong to the theme,
  not the plugin," contradicting the theme's own `inc/helpers.php` header (lines 8–10).
- **Rationale**: The dev track (ds-6-1) will document more plugin/theme/CLI helper surfaces;
  a source-of-definition reminder pre-empts the same attribution slip recurring where it
  matters more (the render-pipeline reference page). Low priority because it is a one-off miss
  and general.md's existing verify-against-source directive already covers the spirit; this
  sharpens it for the helper-attribution case specifically.

---

## Phase 5-Specific Analyses

### Appendix A — Getting-Started Live-Validation & Fixture-Isolation Verification

Evidence VERIFIED, not re-run (docker + agent-browser not assumed available at review time;
the VERIFY-not-re-run discipline carries from the evaluator to the reviewer).

| Contract | Present? | Evidence — file / citation | Verdict |
|---|---|---|---|
| Walkthrough reproduced end-to-end | Yes | `validation-evidence.md` §"Browser road-test" — 13-step log: `set media reduced-motion` first; login; edit Fieldwork (post 4); picker inspected; `docs-demo` added; `Headline` filled with "Docs walkthrough — ds-5-1 live validation"; Update saved; front end at `/starterkit-showcase/`; `<h2>` heading found in DOM. | PASS |
| Screenshots exist and are non-empty | Yes | `ls -l handoffs/screenshots/` → `01-add-section-picker-docs-demo.png` (194K), `02-docs-demo-section-with-value.png` (236K), `03-docs-demo-rendered-frontend.png` (1.1M). `02` shows the section + saved value in-editor; `03` shows the heading rendered on the live front end. | PASS (with L1: `01` does not visually depict its cited card — non-blocking, corroborated by `02`+`03`) |
| Fixture isolation respected | Yes | Independently ran `git status --porcelain site/web/app/themes/starterkit-classic/` → empty. `find … -iname '*docs-demo*'` → none. `rg docs-demo config/post-types/main.yaml` → none. No leftover `blocks/docs-demo.*`, no `docs-demo` handle in the `sections:` list. | PASS (not Critical — clean) |
| A4 assumption closed | Yes | `spec.md` AVL row A4 moved from `Pending`→`Confirmed`, Validated When `Phase 5 (ds-5-1)`, with a substantive Validation Method (throwaway-section walkthrough using only the prose-stated prerequisites — plugin active, theme + `.sek.yml`, `page` post type configured, docker up + `make permalinks SITE=free`, demo seeded) and an Outcome citing the full config→template→registration→edit→render chain plus the `SITE=free` footgun disclosure. Grounded in the walkthrough evidence, not overclaimed. | PASS (no Medium finding — A4 correctly off Pending with evidence) |

**Open coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)'` across
`progress/` and `tasks/` surfaced three open notes, all from **ds-4-2** (session-013), and
**none from ds-5-1** (ds-5-1 reported zero deviations and emitted no new note):

1. `[ds-4-2] manifest.yaml` — two deferred shots (`editor-inactive-fields-panel`,
   `premium-global-sections-list`) requiring manufactured/seeded data.
2. `[ds-4-2] UsageIndexer.php` — usage-detection format vs showcase `_sek_data` mismatch
   (empty ranked table).
3. `[ds-4-2] wp-admin PNGs` — cosmetic PHP-8 `Deprecated:` banner from `WP_DEBUG_DISPLAY`,
   deferred to a production re-shoot.

**Disposition: re-carry explicitly (option c).** All three are screenshot/capture concerns
whose owning surface belongs to **ds-9-1** (the top-up / production-quality re-capture +
consistency sweep), which has not run. None is in Phase 5's edit boundary, and Phase 5's
diff correctly does not touch them. They remain open and legitimately deferred to ds-9-1;
they must survive to the ds-9-review sweep. No token flip is warranted this phase.

---

## Recommendation: APPROVE

Phase 5's deliverable is sound. The docs build is green with all eight new pages emitted;
the committed `starterkit-classic` fixture is independently confirmed clean (the phase's
load-bearing Critical gate); the live walkthrough evidence and its three non-empty
screenshots are present and corroborated; AVL A4 is closed with grounded evidence; the
Premium tier-label discipline is clean and reuses the established ds-2-2 component; scope is
contained to the eight content pages plus the phase's audit trail; and all four prescribed
lessons are confirmed applied. The two findings are non-blocking and addressable later: M1
(the `sek_text()` theme-vs-plugin attribution) is a small prose correction naturally absorbed
by ds-6-1's render-pipeline page (or a review-fix), and L1 (the picker screenshot) is a
non-blocking evidence nit already corroborated by the other two shots. The three open
coordination notes are ds-4-2's and correctly re-carried to ds-9-1. No Critical or High
findings; minor issues can be addressed later, so APPROVE.

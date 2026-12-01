# Code Review: starterkit-themes - Phase 7: Demo-content importer (optional)

## Summary

Phase 7 ships the spec's optional one-click demo-content importer: a plugin-side `\SEK\DemoImporter`
service (skt-7-1) that seeds a real, screenshot-ready twelve-section "Fieldwork" showcase page, and the
`\SEK\DemoContentHandler` admin surface (skt-7-2) that triggers it behind a capability + nonce guard,
reflects idempotency state in the button UX, and offers an opt-in, marker-scoped remove action.

The service sideloads the plugin's own bundled copy of the twelve Picsum demo images, creates the small
relational entity set the showcase references (3 tags, 1 demo author, 12 attachments, 3 blog posts, 1 nav
menu), then remaps the placeholder tokens (`@@att:`/`@@post:`/`@@term:`/`@@user:`/`@@menu:`) in a static
`demo-content/fixtures/fieldwork-showcase.json` fixture to the freshly-created real IDs and writes the
result once to `_sek_data`. The token remap (`remapFields()`) is the phase's sharpest correctness
surface: it recurses the resolved post-type config tree by the same `sections`/`children`/`tabs`
discriminators `SectionRenderService::descendFields()` uses, plus a documented additive `repeater`
superset, so tokens nested at arbitrary depth (block-12's `embeddedCta`, `faq.detailTabs`, team
`members[]`, and `related-articles.articles[].post`) are all found. The admin handler mirrors the proven
`ConfigFormHandler` shape (nonce → capability → delegate → redirect-with-notice), carrying structured
notice payloads over a short-lived per-user transient.

Phase 7 is a routine phase-boundary gate (`requires_human_review: true`), not one of the spec's named
Review Triggers; the importer's design-heavy nature also brings the "3+ tasks deviate" trigger into
independent play (both tasks recorded deviations, all `budget_counted: false`). The work is high quality:
every Phase-7-specific focus area holds. Findings are two Low items only.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| includes/DemoImporter.php | new (~902 lines) | PASS |
| demo-content/fixtures/fieldwork-showcase.json | new | PASS |
| demo-content/images/*.jpg (12) + manifest.yaml | new (bundled copy) | PASS |
| tests/DemoImporterTest.php | new | PASS |
| tests/DemoImporterClassicThemeTest.php | new | PASS |
| bin/install-wp-tests.sh | +1/-1 (`curl -sL`→`-sfL`) | PASS (env-blocker fix, in-scope per test-failures-never-out-of-scope) |
| includes/DemoContentHandler.php | new (~175 lines) | PASS |
| includes/AdminPages.php | + optional `DemoImporter` param + `renderDemoContentPanel()` | PASS |
| section-editor-kit.php | + instantiation + 2 `admin_post_*` + 1 `admin_notices` registration | PASS |
| includes/Strings.php | + demo-content i18n strings | PASS |
| tests/DemoContentHandlerTest.php | new | PASS |
| tests/AdminPagesTest.php | + 3 panel-visibility/button-state tests | PASS |

Phase span: `f7c1027e` (skt-7-1) → `96b1b5bd` (skt-7-2), HEAD.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | PHP-only phase; zero `.ts`/`.tsx` surface touched. Correctly not run (both manifests strip TS checks). |
| Lint | N/A | No theme section YAML authored; `lint-config` correctly not added. |
| Tests (php-test) | PASS | skt-7-1: 522 free / 1728 assertions (8 new importer tests / 124 assertions), 257 premium, 1 pre-existing unrelated skip. skt-7-2: 544 free / 1770 assertions, 257 premium. Both suites green (`premium-suite-default-test`). |
| Browser (agent-browser) | PASS | skt-7-1: live seed via `wp eval` on the free site (page 168; 3 terms/1 user/12 attachments/3 posts/1 menu; zero residual tokens; nested remap confirmed; idempotent re-import; remove leaves site as found). skt-7-2: real admin-button round-trip on the free site (import → idempotent re-import → remove), plus supplementary premium round-trip; nonce-guard spot-checks; both sites left unseeded. |
| Build | N/A | No bundle/build surface. |

Validation results are taken from the two task evaluators' independently-run gates (both `verdict: pass`,
iteration 1). Docker containers were down at review time; the evaluators' independent green runs are the
authoritative record and were not re-provisioned for this review (re-running the destructive live
seed/remove round-trip adds no signal over two prior independent passes). No red gate was passed through:
skt-7-1 fixed the pre-existing `install-wp-tests.sh` curl-flag blocker rather than defer it
(`test-failures-never-out-of-scope`).

## What's Good

- **The recursive-descent remap is genuinely recursive, not a flat scan.** `DemoImporter::remapFields()`
  (DemoImporter.php:595) mirrors `SectionRenderService::descendFields()` (SectionRenderService.php:299)
  byte-for-byte on the shared discriminators — `sections`/`children` with orphan-skip + handle-matching +
  values-nesting, and `tabs` with the `type === 'tab'` guard. The nested cases are live-exercised, not
  hypothetical: block-12 `callout.embeddedCta[0]` (sections-in-a-section), `faq.detailTabs.process`
  (tabs-in-a-section), team `members[].values.headshot` (a second sections-in-a-section), and
  `related-articles.articles[].post` (repeater + post-object row) all resolve in the real DB dump.
- **The `repeater` superset is correct and documented.** The render walker leaves `repeater` opaque (the
  block template emits its own loop), but a repeater row can carry a token-bearing sub-field
  (`related-articles.articles[].post`), so the token remap opens it. This is an additive extension of the
  visited set for a different consumer, documented in the class docblock (DemoImporter.php:42-49) and the
  method docblock — not a drift from the render walker's contract.
- **The single canonical write is exactly right.** One `update_post_meta($pageId, '_sek_data',
  wp_slash(wp_json_encode($fixture)))` (DemoImporter.php:130), after all remapping completes, mirroring
  `PostMeta::save()` line 47: JSON string, `wp_slash`-wrapped, written once. The resolved open question
  (PostMeta::save() is `$_POST`-coupled and NOT reusable programmatically) is recorded in both the
  contract and the generator deviation log — not silently omitted.
- **Security guards are complete and consistently applied.** Both `handleImport()` and `handleRemove()`
  verify a per-action nonce AND enforce `manage_options`, nonce-first then capability, before any state
  change. The PHPUnit rejection-path coverage is thorough: missing nonce, invalid nonce, wrong-action
  nonce (with `expects($this->never())->method(...)` proving the service is not reached), and unprivileged
  user — for both handlers, all green.
- **Remove is opt-in and marker-scoped.** `remove()` is called from exactly one place — `handleRemove()`
  (verified: the only `->remove()` callsite in the plugin) — and there is no `switch_theme` /
  `register_deactivation_hook` / `register_uninstall_hook` wiring anywhere near the importer. It deletes
  only `_sek_demo_content`-marked entities and clears (not deletes) the showcase page's `_sek_data`.
- **Idempotency and media determinism hold.** Slug/email/`_source_url` lookups precede every create; a
  version option gates the top-level short-circuit; `isImported()` is truthful. Images sideload from the
  plugin's own `demo-content/images/` (12 files present, byte-identical to the skt-4-3 spec-assets copy per
  the evaluator's `md5sum` diff) — no runtime dependency on the spec-assets path.
- **Static-map no-key parity (A4) survives the seed.** The evaluator grepped the seeded `_sek_data` for
  `maps.googleapis.com` / `google.maps` — zero hits; `find-us.locationMap` is a plain `{lat,lng,address}`
  object.
- **Fixtures faithful to the vocabulary doc.** The `{page_tabs:{content_tab:{content:[…]}}}` envelope is
  reproduced; block-12 uses `handle: 'cta'` (the skt-5-6 correction), values nested under `values`.
- **Test placement respects fixture isolation.** `DemoImporterTest` reads the real fieldwork theme config
  read-only (catches fixture↔theme drift a synthetic fixture would miss) and its `tearDown()` unlinks the
  real on-disk sideloaded files (which survive the WP test-DB transaction rollback) — a thoughtful
  application of `fixture-isolation-for-round-trip-tests`.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. Each of the phase's sharpest risks was checked and holds: the remap is recursive (not flat), the
`_sek_data` write is single + `wp_slash`-wrapped + JSON-string, both state-changing handlers carry nonce
+ capability, and remove is opt-in + marker-scoped. See the Importer Correctness appendix for the
per-token-class evidence.

### Medium (M)

None.

### Low (L)

**L1 — Nonce value is not `wp_unslash()`/`sanitize_text_field()`-wrapped before `wp_verify_nonce()`.**
`DemoContentHandler::handleImport()` (DemoContentHandler.php:38) and `handleRemove()`
(DemoContentHandler.php:71) pass `$_POST['sek_import_demo_nonce']` / `$_POST['sek_remove_demo_nonce']`
directly to `wp_verify_nonce()`. This is **not a security defect** — the nonce is verified before any
action, the guard rejects correctly, and WordPress nonces are hash-safe alphanumerics that `wp_unslash`
would not alter. It is a WPCS-idiom / robustness nit: if an attacker sends the field as an array
(`sek_import_demo_nonce[]=x`), `wp_verify_nonce()` receives an array and emits a PHP warning before
falling through to `wp_die()` (still safely rejected, just noisily). Note this **faithfully mirrors the
pre-existing `ConfigFormHandler::handleSubmission()` precedent** (ConfigFormHandler.php:25, which also
verifies the raw `$_POST` nonce) — so it is a consistency-with-existing-convention choice, not a Phase-7
regression. The idiomatic fix (`check_admin_referer('sek_import_demo', 'sek_import_demo_nonce')`, or
`wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[...])), …)`) would apply project-wide, not just
here. Failure scenario: attacker POSTs `sek_import_demo_nonce[]=x` → PHP warning in the log; no state
change, no bypass.

**L2 — The created showcase page retains its `_sek_demo_content` marker after `remove()`.**
`resolveShowcasePageId()` stamps the marker when it *creates* the page (DemoImporter.php:202), but
`remove()` deliberately preserves the page (clears `_sek_data` only) and never clears that marker. The
marker is harmless residue — `remove()` and the idempotency queries never scan `post_type => 'page'` — so
it is never acted on, and a re-import reuses the page by slug regardless. But it leaves a `page` object
tagged as demo content after the operator has "removed" the demo content, which is mildly misleading to
anyone grepping meta. Failure scenario: operator runs remove, then queries all `_sek_demo_content`-marked
objects and is surprised the showcase page still carries the tag. Fix (optional): `delete_post_meta(
$pageId, '_sek_demo_content')` alongside the `_sek_data` clear in `remove()`.

### Process Observations

#### Common Friction Points

- **Docker cold-start** was hit by both tasks' generators/evaluators (`make ps` shows nothing running →
  `make up` + poll `make isAccessible` before any php-test/browser work). Environmental, not a template
  or product problem.
- **`wp eval`/`eval-file` friction (skt-7-1).** Multi-line `wp eval` via the Makefile `CMD=` passthrough
  broke on nested-quote escaping; the generator switched to `docker cp` + `wp eval-file`. Then the plugin
  bootstrap's top-level `$configLoader` global was **not** visible inside the eval-file script (resolved
  to null); worked around by re-instantiating `ConfigLoader` with the same
  `apply_filters('sek/theme_directory', get_template_directory())` call. Both are recurring live-crucible
  frictions worth a one-line note in `commands.json` (see Section 3, Rec 2).
- **agent-browser cannot accept a native `confirm()` dialog (skt-7-2).** The remove button's
  `onclick="return confirm(...)"` guard blocked the agent-browser Playwright backend, which auto-dismisses
  native dialogs. The evaluator/generator worked around it by submitting the form's DOM node directly
  (still exercising the real nonce/handler end-to-end) or by `window.confirm = () => true`. This matches
  the known agent-browser dialog limitation.

#### Effective Patterns

- **The `importer-contract.md` static-context file (skt-7-1) was highly effective.** It captured the four
  easy-to-get-wrong surfaces (canonical write shape, the descend visited-set contract, the demo-images
  map, the vocabulary source incl. the `cta` correction) verbatim and high-signal, and the generator coded
  against all of them correctly first-pass. This is the pattern to preserve for design-heavy PHP tasks
  that code against a load-bearing existing contract.
- **Up-front batched reads before authoring (skt-7-2).** The generator read `DemoImporter.php` +
  `AdminPages.php` + `section-editor-kit.php` + `ConfigFormHandler.php` in one batched call and authored
  the new handler with zero rework — a clean demonstration of `handoff-runtime-read` on an intra-phase
  dependency.
- **`ConfigFormHandler` as a structural archetype** — small single-purpose admin class doing
  nonce/capability/redirect wiring around one service — transplanted cleanly to `DemoContentHandler`.

#### Prompt Improvement Recommendations

- The `wp eval-file` global-scope caveat (Section 3 Rec 2) is the one concrete, reusable prompt/config
  improvement this phase surfaces; the generator itself suggested it.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-7-1** prescribed `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) and
  `handoff-runtime-read` (w5).
  - *section-callsites-must-mirror…*: **genuinely applied and verified.** `remapFields()` mirrors
    `descendFields()`'s discriminator-driven recursion; the code evidence (side-by-side parity, orphan-skip,
    handle-matching, values-nesting) confirms the self-report, and the live DB dump proves the recursion
    descends (nested `embeddedCta`, `detailTabs`, `members[]`, repeater rows). This is the single best
    application of the lesson in the spec — a *second consumer* (token remap) of the same descend contract.
  - *handoff-runtime-read*: **applied and verified.** The process reflection's `predecessor_reads` records
    reading skt-4-3 (manifest table + spec-assets-dir placement), skt-5-6 iteration-2 (the `cta` handle
    correction + values-nesting), and skt-6-5 (relational-shape theme-agnosticism), plus independent
    re-reads of `PostMeta.php` and `SectionRenderService.php`. The `cta`-not-`cta-1` handle in the fixture
    and the self-contained `demo-content/images/` copy are the concrete drift-avoidance evidence.
  - `test-failures-never-out-of-scope` (w5, universal, applied though not in the array): the
    `install-wp-tests.sh` curl fix. Correct — a broken gate is not a pass-eligible deferral.
- **skt-7-2** has an **empty `lessons` array** — noted; no alignment finding is invented for it. The
  `handoff-runtime-read` discipline was nonetheless applied (and named in the prompt): the handler's
  return-shape-based branching (`['page_id','created','already_imported']` from `import()`; the
  per-entity-type-keyed `foreach ($removed as $ids)` sum from `remove()`) required reading skt-7-1's actual
  contract, confirmed by the process reflection's single `predecessor_reads` entry. `out-of-scope-validation`
  (w4) and `test-failures-never-out-of-scope` (w5) were applied in preventive mode (green gates, no
  pre-existing red introduced).
- **skt-7-review** has an empty `lessons` array — noted; no self-alignment finding for the review task.

### Suggested Actions

1. **Sharpen `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) with the
   token-remap / write-consumer application** (keep weight 5; summary sharpening, not a new lesson).
   *Rationale*: the lesson's existing examples are all *read/index/migrate* consumers (mass-migration
   runners, nav scanner). skt-7-1 adds a genuinely new shape — a **write/seed** consumer (token→ID remap)
   that mutates the tree in place and legitimately visits an *additive superset* of discriminators
   (`repeater`) the render walker leaves opaque, because a different consumer opens leaves the renderer
   does not. The one-line addition: "A write/seed consumer (e.g. a demo-content token→ID remap) mirrors
   the same descent but may need a *documented additive superset* of discriminators — open a leaf the
   render walker leaves opaque (e.g. `repeater`, whose rows carry token-bearing sub-fields) — provided the
   superset is documented at the walker and the shared-discriminator parity stays byte-exact. skt-7-1
   (starterkit-themes) is the reference." This is the strongest Section 2 candidate and the one the
   human-decision gate flagged.

2. **Consider a new low-weight lesson: "mirror the canonical persistence write; do not call a
   `$_POST`-coupled saver programmatically"** (proposed weight 2, category architecture) — *emerging, one
   instance; recommend recording, weigh on merits.* *Rationale*: skt-7-1 resolved the spec's open
   canonical-writer question by discovering `PostMeta::save()` reads request superglobals and returns
   silently for a non-form caller, so a non-form writer must mirror the canonical write *line*
   (`update_post_meta(id, key, wp_slash(wp_json_encode(...)))`) — copying the two load-bearing invariants
   (JSON-string shape, `wp_slash` wrapping) — rather than reuse the form saver. This is a real, reusable
   trap (an un-slashed write re-reads malformed; a stored PHP array instead of a JSON string breaks the
   reader), but it is a single instance so far. Recommend recording it as emerging rather than promoting to
   a high weight; if a second WP-integration spec hits the same "the canonical writer is form-coupled"
   shape, promote. If not adopted as a lesson, it is at minimum well-captured in
   `templates/documentation/deviation.md` § "Write-strategy / hook-bypass deviation shapes" already.

No deprecations or merges recommended.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-7-1** (generator `general.md`, evaluator `prompt.md`, documentation `deviation.md`; one static
  context file `importer-contract.md`).
  - *Prompt effectiveness*: high. The generator produced exactly what the task-creation reasoning
    intended — plugin-side self-contained service, whole-leaf token scheme, recursive remap, single
    canonical write — with all deviations anticipated by the contract or design-latitude decisions within
    scope. No generator struggle was traceable to prompt ambiguity (the only frictions were environmental:
    curl bug, wp-eval globals).
  - *Prompt issues*: none material. The contract's "representative rows, verify against the live manifest"
    framing correctly steered the generator to read the authoritative manifest rather than the doc table.
  - *Template usage*: `deviation.md` was the right documentation template for a design/authoring-heavy task
    (six recorded deviations, all `budget_counted: false`). `general.md` fit the PHP-service shape.
  - *Validations accuracy*: `[php-test, browser]` was correct and complete — both suites unconditionally,
    agent-browser (not Playwright) live seed. TS checks correctly stripped; no `lint-config`. The evaluator
    caught everything it should (independent residual-token grep, nested-remap walk, marker/provenance
    spot-check, static-map parity, idempotency, fixture-isolation cleanup).
- **skt-7-2** (same base; empty context array + runtime-read list).
  - *Prompt effectiveness*: high. The prompt correctly pre-pinned the capability recommendation
    (`manage_options`) and the opt-in/marker-scoped/never-auto-fire remove contract; the generator
    confirmed rather than defaulted. The five recorded deviations are all design-latitude decisions the
    Boundaries section explicitly permitted.
  - *Prompt issues*: none. The "read skt-7-1's handoff for the real signatures" instruction (embedded even
    though `lessons` is empty) prevented signature-guessing on the direct predecessor coupling.
  - *Template usage*: appropriate; the empty-context + runtime-read-list shape (per `general.md`'s
    self-contained-prompt form) fit a task wiring onto canonical project code.
  - *Validations accuracy*: `[php-test, browser]` correct; security rejection-path PHPUnit coverage
    verified present + green; agent-browser round-trip through the real button/nonce (not `wp eval`).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-7-1 | templates/base/standard-pipeline.yaml | 7 (generator adapts general.md for a new PHP service; 1 static context file `importer-contract.md`; predecessor-read threading; both prescribed lessons embedded; evaluator keeps php-test both-suites + browser, strips TS; deviation.md documentation; `[php-test, browser]` validations) | None — generator/evaluator/documentation handoffs all matched expected structure |
| skt-7-2 | templates/base/standard-pipeline.yaml | 6 (generator adapts general.md for a PHP admin surface; empty-context + runtime-read list; capability pinned in-prompt; handoff-runtime-read embedded though not prescribed; evaluator keeps php-test both-suites + browser, strips TS; deviation.md; `[php-test, browser]`) | None |

### Pattern Observations

- **Customisation candidates**: none (2-task phase; no template needed the *same* customisation across
  both in a way that signals a template gap — both simply adapted `general.md` for PHP, which is its
  designed use).
- **Context removal candidates**: none. skt-7-1's single static context file (`importer-contract.md`) was
  heavily used; skt-7-2 staged no frozen context (runtime-read list only), so there is nothing unused to
  remove.
- **Optional step candidates**: none skipped.
- **Handoff format candidates**: none — the skt-7-1 → skt-7-2 predecessor handoff (import/remove/isImported
  return shapes + marker key) was consumed cleanly via runtime read, exactly as designed.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/lessons/index.yaml` § entry
  `section-callsites-must-mirror-reconciliations-recursive-descent` (summary field) — and its detail file
  `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`.
- **Change**: append the write/seed-consumer + documented-additive-superset application described in
  Section 2 Action 1 (the token→ID remap as a second consumer that opens `repeater`), citing skt-7-1 as
  the reference.
- **Evidence**: skt-7-1's `remapFields()` is the first write-consumer application of this weight-5 lesson
  in the corpus; the existing summary examples are all read/index/migrate consumers.
- **Rationale**: future write/seed consumers (importers, exporters, bulk-mutators) will face the same
  "must recurse the same discriminators, may need a documented superset" decision and should cite a named
  precedent rather than re-derive it.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` § the docker/wp-cli notes block (alongside the
  existing wp-cli TLS workaround note).
- **Change**: add a one-line caveat — "Plugin-bootstrap top-level globals (e.g. `$configLoader`) are NOT
  visible via `global $x;` inside `wp eval`/`wp eval-file`; re-instantiate the service with the same
  constructor inputs the bootstrap uses (e.g. `new ConfigLoader(apply_filters('sek/theme_directory',
  get_template_directory()))`)." Optionally note that multi-line `wp eval` via `make wp-cli CMD=` breaks on
  nested-quote escaping — prefer `docker cp` + `wp eval-file`.
- **Evidence**: skt-7-1's generator process reflection (`tool_friction` #2 and #3) burned a round-trip on
  each; the generator explicitly suggested documenting the globals fact.
- **Rationale**: any future task that live-drives a plugin service via wp-cli (a common Phase-7-style
  live-crucible pattern) will hit the same null-global surprise; a one-line note prevents the rediscovery.

---

## Phase 7-Specific Analyses

### Importer Correctness Table

Columns: **Remap correct** (no residual token at any depth) / **Marker + provenance** (`_sek_demo_content`
+ `_source_url`) / **Removed by the remove action** / **Renders under both themes** (structural + A3
inference + single-theme live render — no dual-theme screenshot is expected this phase).

| Token class | Remap correct (incl. nested) | Marker + `_source_url` | Removed by remove() | Both themes render |
|-------------|------------------------------|------------------------|---------------------|--------------------|
| `@@att:` (image/gallery/file) | ✅ `hero.backdropImage`→int; `showreel.gallery[]`→`{id,url,alt,thumbnail}` compound with resolvable URLs; `deckFile: null` correctly passes through (no bundled PDF). Evaluator grep of seeded `_sek_data` = 0 residual. | ✅ `_sek_demo_content` + `_source_url` (the Picsum source) on every attachment (spot-checked live). | ✅ 12 attachments deleted (marker-scoped `WP_Query`); on-disk files unlinked. | ✅ theme-neutral compound shapes; identical under both ConfigLoaders (DemoImporterTest + DemoImporterClassicThemeTest). |
| `@@post:` (post-object, in a **repeater** row) | ✅ `related-articles.articles[].post`→`{id,title,type,url}`; reached via the `repeater` superset, nested below top-level. 0 residual. | ✅ `_sek_demo_content` on each post (`_source_url` N/A — not sideloaded; by design). | ✅ 3 posts deleted (marker-scoped). | ✅ theme-agnostic. |
| `@@term:` (taxonomy, multi) | ✅ `related-articles.tags[]`→3 `{id,name,slug,taxonomy}` objects. 0 residual. | ✅ `_sek_demo_content` term meta (`_source_url` N/A by design). | ✅ 3 terms deleted (marker-scoped `get_terms`). | ✅ theme-agnostic. |
| `@@user:` (user) | ✅ `related-articles.author`→`{id,name,avatar}` with a real Gravatar URL. 0 residual. | ✅ `_sek_demo_content` user meta (`_source_url` N/A by design). | ✅ 1 user deleted (marker-scoped `get_users`). | ✅ theme-agnostic. |
| `@@menu:` (menu) | ✅ `related-articles.readingMenu`→`{id,name,slug,locations:[]}`. 0 residual. | ✅ `_sek_demo_content` term meta on the `nav_menu` term (`_source_url` N/A by design). | ✅ 1 menu deleted (marker-scoped `nav_menu` `get_terms`). | ✅ theme-agnostic. |
| Nested non-token leaves (control) | ✅ `callout.embeddedCta[0]` (sections-in-section) heading/description untouched; `faq.detailTabs.process` (tabs-in-section) heading untouched — proves the recursion reaches these levels without hardcoding `content[]`. | n/a | n/a | ✅ |

`_source_url` is present on **attachments only** — it records the sideload source and is meaningless for
terms/posts/users/menus, which correctly carry the `_sek_demo_content` marker alone. This is the right
behaviour, not a gap; the focus area's "marker + `_source_url`" is satisfied per entity kind.

### Security + Idempotency Audit

- **Capability + nonce on each state-changing handler**: ✅ `handleImport()` and `handleRemove()` each do
  nonce-first (`wp_verify_nonce` on a per-action nonce: `sek_import_demo` / `sek_remove_demo`) then
  `current_user_can('manage_options')` — same capability on both, consistently. PHPUnit rejection paths
  (missing/invalid/wrong-action nonce with `never()`-called service assertions + unprivileged user) green
  for both. The nonce fields are emitted by `wp_nonce_field()` in `renderDemoContentPanel()`
  (AdminPages.php:980, :991). (See L1 for the non-exploitable unslash nit.)
- **Re-import creates no duplicates**: ✅ top-level `isImported()` short-circuit (version option) plus
  entity-level slug/email/`_source_url` lookups before every create; `test_import_is_idempotent_on_second_call`
  asserts `already_imported:true`, `created:[]`, and unchanged marked-entity counts; live re-import held
  attachment count at 12.
- **Remove is opt-in + marker-scoped**: ✅ single `->remove()` callsite (`handleRemove()`); no
  theme-switch / deactivation / uninstall hook; deletes only `_sek_demo_content`-marked entities; clears
  (not deletes) the showcase page. Live premium round-trip confirmed pre-existing unmarked entities (test
  page, privacy policy, sample page, fixture menu, fixture user) all survive. (See L2: the created page's
  marker is not cleared on remove — harmless residue.)
- **Static-map no-key parity (A4) survives the seed**: ✅ seeded `_sek_data` grep for
  `maps.googleapis.com` / `google.maps` = 0; `find-us.locationMap` is a plain `{lat,lng,address}`.

### Assumption Validation Log + Open-Question Disposition

- **AVL**: Phase 7 closes no new AVL row — A1–A9 are all Confirmed by their phases of closure (verified via
  skt-7-2's session-044 AVL audit, which explicitly dispositions A1–A9 as unchanged; none is scoped to the
  optional importer surface). No `Pending`-row-left-stale finding.
- **Open question resolved**: the spec's "does the plugin expose a canonical validated `_sek_data` writer
  the importer should use?" is resolved — **no reusable programmatic writer exists**; `PostMeta::save()`
  is `$_POST`-coupled, so the importer mirrors its write line directly. Recorded in the contract, the
  generator deviation log (#5), and session-043.

### Open Coordination-Note Sweep

Sweep of Phase 6 / 6.5 / 7 progress sessions + task handoffs (`rg 'COORDINATION-NOTE \(open\)'`):

- **No new open notes from Phase 7.** Sessions 043 and 044 both record no new coordination notes (skt-7-1
  touched only its own service/fixtures + the env curl fix; skt-7-2 consumed skt-7-1's read-only surface).
- **Two standing notes remain legitimately open** and are **re-carried explicitly** (disposition (c)):
  - `session-021` (skt-5-2): `src/hooks/useSvgSprite.tsx` icon-picker sprite fetch resolves relative to
    the current admin URL and 404s plugin-wide; + the icon-picker option-list vs fieldwork render-manifest
    mismatch. Target surface is TS/plugin code outside any remaining starterkit-themes implementation
    phase.
  - `session-023` (skt-5-4): sage `kitchen-sink.blade.php` `ksSwitch` naive-truthy-string check. Target is
    a different-theme fixture outside edit scope.
  - Both were re-carried through the Phase 6 review (session-034) and Phase 6.5 review (session-037/041) and
    correctly lie outside Phase 7's edit boundary. They **survive to the full-spec review**
    (`skt-review-full`), which is the correct terminal sweep for cross-phase notes with no owning
    implementation phase. No Phase-7 action.

---

## Recommendation: APPROVE

Phase 7 delivers the optional importer to a high standard. Every Phase-7-specific focus area holds: the
token remap is genuinely recursive (mirroring `descendFields`, with a documented `repeater` superset,
live-exercised at nested depth and grepping zero residual tokens); the `_sek_data` write is a single
`wp_slash`-wrapped JSON-string mirror of `PostMeta` line 47; both state-changing handlers enforce nonce +
`manage_options` with green rejection-path coverage; remove is opt-in, single-callsite, and marker-scoped;
idempotency and media determinism hold; and static-map no-key parity (A4) survives the seed. Both tasks'
validations were correct (`[php-test, browser]`, both suites, agent-browser not Playwright, TS/lint-config
correctly excluded), and no red gate was passed through.

The only findings are two **Low** items — L1 (nonce not `wp_unslash`-wrapped, non-exploitable, mirrors the
pre-existing `ConfigFormHandler` convention) and L2 (the created showcase page's `_sek_demo_content` marker
is not cleared on remove, harmless residue). Neither blocks; both are optional review-fix items (and "fix
all" per `review-fix-all-scope` would include them).

Section 2 recommends one lesson sharpening (the write/seed-consumer + documented-additive-superset
application of the weight-5 recursive-descent lesson) and one emerging-candidate lesson (mirror the
canonical write, do not call the `$_POST`-coupled saver); Section 3 recommends the recursive-descent lesson
edit plus a `commands.json` `wp eval-file` global-scope caveat. Per the human-decision routing, these
Section 2/3 edits apply via review-fix even on an APPROVE code verdict.

Phase 7 closes **no** new AVL row (A1–A9 all Confirmed) but resolves the spec's open "canonical validated
`_sek_data` writer?" question (no reusable programmatic writer; the importer mirrors `PostMeta`'s write
shape). The next — and final — spec-designated trigger is the full-spec review `skt-review-full` (Phase
999); with Phase 7 approved, the spec is at closure.

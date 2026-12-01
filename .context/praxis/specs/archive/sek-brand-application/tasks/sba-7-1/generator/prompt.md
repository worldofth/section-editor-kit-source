# Generator Prompt — sba-7-1: Voice Violation Closure Over the Stores

You are a generator closing the brand's terminology-violation list over the Phase 3 string stores: the "component" family moves to section vocabulary, "Content Types" moves to post-type vocabulary, the last sanctioned "WP Component Editor" survivor renames, and em dashes leave user-facing prose. This is terminology and punctuation compliance ONLY — sentence structure, register, and tone stay as they are (sba-7-2 owns the expressive rewrite). Every test assertion that hardcodes a changed literal updates in the same diff, across all four test surfaces (Vitest, PHPUnit, CLI, Playwright).

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-*.md`, `.../sba-3-2/handoffs/generator-result-*.md`, and `.../sba-3-3/handoffs/generator-result-*.md`; read the HIGHEST-numbered iteration of each. They record the store maps, the carry-forward markers routed to this task ("routed to Phase 7 (sba-7-1)"), and the byte-pinned test assertions.
2. Live files win over any prompt excerpt or handoff quote (`handoff-runtime-read`, weight 5). Line references below were live-verified at task creation but are advisory — locate by identifier.

## Step 1 — Read These Files (runtime-read list; context staging declined)

Brand contract:
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the terminology bank (preferred / banned / synonyms / disambiguation) and the punctuation rule ("no em dashes, ever"; the three-beat renders with colons, full stops, and parentheses). This is the task's authorisation surface for every word choice.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — `section-selector-modal` and `button` entries (ddp-05: the action label is exactly "Add a section"); `php-admin-pages` entry (term-bank-clean strings: "Post Types", "SEK").
- `.context/praxis/research/sek-strings-surface.md` — §"Terminology violations" and §"Em dashes" as the plan-time violation list. Advisory only: the strings have since moved into stores and the rename landed; your live grep of the stores is authoritative.

The ten stores (the entire edit surface for values):
- `src/strings/editor.ts`, `src/strings/fields.ts`, `src/strings/validation.ts`
- `src/admin/mass-migration/strings.ts`, `src/admin/global-sections-list/strings.ts`, `src/admin/section-usage-list/strings.ts`, `src/admin/sections-list/strings.ts`
- `site/web/app/plugins/section-editor-kit/includes/Strings.php`, `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php`
- `cli/lib/strings.js`

## The Work

### 1. Live violation inventory (enumerate, then reconcile)

Before any edit, grep the ten stores for the four families and build the sweep table that your handoff MUST carry (`sweep-table-in-handoff` is this task's prescribed lesson). One row per hit: candidate (file:line + the string) | disposition (`fix` / `keep-glyph` / `exempt-code-surface` / `already-clean`) | reason. The greps:

```bash
cd /data/projects/wp-component-editor/ && rg -in 'component' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php
cd /data/projects/wp-component-editor/ && rg -in 'content.type' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php
cd /data/projects/wp-component-editor/ && rg -n 'WCE|WP Component Editor' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php
cd /data/projects/wp-component-editor/ && rg -Fn '—' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php
```

Every hit gets a row — including comment-only hits (disposition `exempt-code-surface`: comments naming React components like ComponentCard are code surface, per voice.yaml's explicit exemption). No hit may be silently unaccounted.

### 2. Family A — "component" → section vocabulary

Value rewrites in `src/strings/editor.ts` (known at authoring; verify live): `addComponentLabel: 'Add Component'` → `'Add a section'` (ddp-05's exact form — shared by AddComponentButton's default label and ComponentSelectorModal's dialog title); `addComponentDialogDescription` → "Choose a section to add to your page."; `noComponentsFound` → "No sections found"; `componentPreviewAlt` → "Section preview"; `insertComponentAt` → `` `Insert section at position ${n}` ``; `addComponentText: 'Add component'` → `'Add a section'`; `toggleComponentAria` → `` `Toggle ${label} section` ``; `addComponentAria` → `` `Add ${label} section` ``; `searchComponentsPlaceholder` → "Search sections..."; `searchComponentsAria` → "Search sections"; `noComponentsAddedYet` → "No sections added yet"; the inline-badge tooltip ("…stored in this component…" → "…stored in this section…" — this string also carries an em dash; make both edits together). CLI (`cli/lib/strings.js`): "Scaffold a new section component" → "Scaffold a new section" in both the usage summary and the command description.

The WCE-family survivor rides with this family: `installProCta: 'Install WP Component Editor Pro'` → `'Install Section Editor Kit Pro'`. Remove its stale routing comment ("Verbatim — routed to Phase 7 (sba-7-1)… Do not rename.") — this task IS the routing target; the comment's job is done. Do the same for every "routed to Phase 7 / sba-7-1" marker you resolve, in every store (including `Strings.php`'s em-dash preservation docblock).

**Key renames (decided at task creation — apply them).** Store keys and PHP static-method names whose NAMES encode the old vocabulary rename in lockstep with their values: `addComponentLabel` → `addSectionLabel`, `addComponentDialogDescription` → `addSectionDialogDescription`, `noComponentsFound` → `noSectionsFound`, `componentPreviewAlt` → `sectionPreviewAlt`, `insertComponentAt` → `insertSectionAt`, `addComponentText` → `addSectionText`, `toggleComponentAria` → `toggleSectionAria`, `addComponentAria` → `addSectionAria`, `searchComponentsPlaceholder/Aria` → `searchSectionsPlaceholder/Aria`, `noComponentsAddedYet` → `noSectionsAddedYet`, and the PHP equivalents in Family B below. Update every consumer (known TS consumers: ComponentSelectorModal, ComponentList, ComponentSearch, AddComponentButton, ComponentListItem, ComponentGridItem, InsertionPoint — verify with `rg` per key; type-check enforces completeness). Record the full old-key → new-key map in your handoff. React component NAMES and filenames (ComponentCard.tsx etc.) do NOT rename — code surface, out of scope, exempt.

### 3. Family B — "Content Types" → post-type vocabulary

Hyphenation is pinned: unhyphenated **"Post Types"** / **"post type"** everywhere (matching voice.yaml's term bank and rules.json's `php-admin-pages` example). The pre-existing setup string "Post-Types Directory" normalises to "Post Types Directory" in the same pass.

Free `Strings.php`: `contentTypesLabel()` "Content Types" → "Post Types" (feeds the submenu title AND the list h1); `noContentTypeConfigsFound()` → "No post type configs found."; `createNewContentType()` → "Create New Post Type"; `editContentType()` → "Edit Post Type"; the "Post-Types Directory" method (locate by string, ~line 229). Method renames per the key-rename decision: `contentTypesLabel` → `postTypesLabel`, `noContentTypeConfigsFound` → `noPostTypeConfigsFound`, `createNewContentType` → `createNewPostType`, `editContentType` → `editPostType`; update the `AdminPages.php` call sites (~lines 56/57/218/225/295 — locate by call, not line).

Pro `Strings.php`: the Mass Migration description ("…all posts using a given section or content type…") → "…section or post type…".

`src/admin/mass-migration/strings.ts`: `contentTypeTabLabel: 'Content Type'` → `'Post Type'`; `scopeHandleFieldLabel` content-type branch "Content type handle:" → "Post type handle:"; `scopeHandleAriaLabel` → "Post type handle"; `scopeHandlePlaceholder` → "Select a post type…"; `scopeHandleLoadingPlaceholder` → "Loading post types…"; `scopeHandleEmptyMessage` → "No post types found" (+ em-dash fix, Family D); `scopeHandleErrorMessage` → "Could not load post type list; using free-text input."; key renames where the key says `contentType` and the copy now says post type (`contentTypeTabLabel` → `postTypeTabLabel`).

**Wire-contract exemption (load-bearing — do NOT overreach).** The following are code surface / wire contracts and MUST NOT change, even though they contain "content-type": the TS scope-kind discriminator union `'section' | 'content-type'` and every value-level comparison against it; the REST endpoint `/sek/v1/usage/content-types-ranked` and its `content_types` response key; the query param `content-type=`; CSS class fragments (`sek-mass-migration__content-type-select-*`); the admin menu slug `sek-config-content-types`; the WP screen/hook IDs derived from it; e2e fixture post-type names. The function PARAMETERS typed as `'content-type'` keep their type; only the returned user-facing strings change. If a rename would touch a wire contract, stop — that is out of scope by design, not a judgement call.

### 4. Family C — WCE reconcile-and-verify

The rename phase (sba-2) already moved the admin titles to SEK ("SEK Config Editor" — verified at task creation). Your job here is verification, not editing: sweep the stores for `WCE` and `WP Component Editor` (grep above); the only expected fix is `installProCta` (Family A). Record the verification rows in the sweep table. If the sweep surfaces a survivor this prompt did not anticipate, fix it and record it as a discovered row (in scope by the sweep's own authority).

### 5. Family D — em-dash removal

voice.yaml's hard rule: no em dashes in user-facing prose; the three-beat renders with colons, full stops, and parentheses. Apply the **glyph-vs-prose discriminator** per hit:

- **Prose** (an em dash separating clauses inside a sentence) → rewrite with minimal word movement: prefer a colon or full stop; keep the existing words. Known prose hits: `editor.ts` inline-badge tooltip ("Defined inline — this section carries…" → "Defined inline: this section carries…"); `fields.ts` `googleMapsKeyMissing` ("…not configured — add VITE_GOOGLE_MAPS_KEY…" → colon); `mass-migration/strings.ts` `invalidJsonError`, `errorFragmentBannerText`, `preflightErrorMessage`, both `scopeHandleEmptyMessage` branches; free `Strings.php` `couldNotWriteSekYml()`, `duplicateSectionHandle()`, `fieldTypeParseError()`, `fieldTypeSchemaError()` (the `%s — %s` sprintf shapes become `%s: %s` or equivalent); `cli/lib/strings.js` `bladeSectionTemplate()` ("${handle} section — edit fields in the YAML config" → colon or full stop; this is generated Blade file content and still user-facing).
- **Glyph** (a standalone data/visual separator with no surrounding clause) → may stay, with a recorded rationale row: `editor.ts` `emptyValueGlyph: '—'` (the plan pre-approves this call), `mass-migration/strings.ts` `titleRuleSeparator: ' — '` (title/rule separator in the preview dialog), `fields.ts` `menuLocationsSuffix` (leading-dash location suffix). Judge each live; if you decide a listed glyph is actually prose (or vice versa), record the reasoning — the disposition is yours, the RECORDING is mandatory.
- `…` ellipses and ` → ` arrows are not banned; leave them.

### 6. Tests in lockstep (all four surfaces)

Update every assertion that hardcodes a changed literal, in the same diff. Update, never weaken: assertions keep their strength and direction, pointing at the NEW copy; no `getByText` loosened to a regex to dodge a rename, no deleted test. Tests hardcode literals rather than importing the stores (deliberate — they pin the user-visible surface), so keep the hardcoded style; do not "fix" tests by importing the store.

- **Vitest** (known asserting files; re-derive with `rg` per changed literal): `ComponentSelectorModal.test.tsx`, `ComponentSearch.test.tsx`, `InsertionPoint.test.tsx`, `AddComponentButton.test.tsx`, `ComponentList.test.tsx`, `ComponentListItem`/`ComponentGridItem` coverage wherever it lives, `GreyedOutTab.test.tsx`, `ComponentCard.test.tsx` (tooltip em dash), `MassMigrationPage.test.tsx` ("Content Type" tab role-name assertions, "Content type handle" combobox names, placeholder/empty/error copy), `MassMigrationPendingChangeList.test.tsx`, `MassMigrationPreviewDialog.test.tsx`, plus integration tests (`Reconciliation`, `RecursiveNesting`, `NewFieldTypes`, `ConfigEditorRecursiveNesting`) that reference the add-section flow strings.
- **PHPUnit**: `ConfigFileManagerTest.php` carries byte-for-byte prefix-pin assertions (~lines 654/701/748) on 'Section Editor Kit: '-prefixed PARSE-ERROR messages — these carry no em dash and this task does NOT change them; leave the pins intact. None of the four em-dash-bearing `Strings.php` messages has a PHPUnit assertion today (verified at task creation: no test matches 'Duplicate section handle', 'Field-type YAML', or 'Could not write'), so the PHP lockstep surface is the "Content Types" → "Post Types" vocabulary: `AdminPagesTest.php` and any test asserting menu/list-table titles or notice copy. Run `make test` and let failures enumerate anything this inventory missed.
- **CLI**: `cli/tests/` asserts the USAGE blocks and command descriptions — the "section component" fix lands there too.
- **Playwright** (edit the spec files; the evaluator dispatches them): `tests/e2e/premium/mass-migration-admin.spec.ts` (the scope-kind helper's `'Content type handle'` aria-label, `getByRole('button', { name: 'Content Type' })` assertions, "No section handles available" substring if your em-dash fix moved words before the dash — substring matches survive suffix-only changes, verify each), `tests/e2e/premium/mass-migration-content-type-scope.spec.ts`, `tests/e2e/premium/migrations-content-type-tabs.spec.ts`. Then sweep ALL of `tests/e2e/` for every changed literal (`rg -F` per old string) — update any spec this prompt did not anticipate and record it in the sweep table. The specs' `content-type=` query params, REST routes, and fixture ids stay (wire contracts).

### 7. Verification sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -in 'component' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php; echo "SWEEP_DONE exit=$?"   # remaining hits must ALL be sweep-table-accounted comment/code-surface rows
cd /data/projects/wp-component-editor/ && rg -Fn '—' src/strings/ src/admin/*/strings.ts cli/lib/strings.js site/web/app/plugins/section-editor-kit/includes/Strings.php site/web/app/plugins/section-editor-kit-pro/includes/Strings.php; echo "SWEEP_DONE exit=$?"   # remaining hits must ALL be recorded glyph rows or comment text
cd /data/projects/wp-component-editor/ && rg -n 'WP Component Editor' src/strings/ src/admin/*/strings.ts cli/lib/strings.js; echo "SWEEP_DONE exit=$?"   # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n 'addComponentLabel|contentTypesLabel|noComponentsFound|contentTypeTabLabel' src/ site/web/app/plugins/ --glob '!**/vendor/**'; echo "SWEEP_DONE exit=$?"   # expect exit=1 — no orphaned old keys/methods after the renames
cd /data/projects/wp-component-editor/ && rg -n "content-types-ranked|content-type=" src/admin/ tests/e2e/; echo "SWEEP_DONE exit=$?"   # expect exit=0 with hits — wire contracts UNCHANGED
```

Run `npm run type-check && npm run test --` once as a smoke check (the evaluator runs the full gate set independently) and report the result.

## What Stays

- Sentence structure, register, and tone beyond the terminology/punctuation swaps — sba-7-2 owns the expressive rewrite. If a string tempts you to improve it, don't: swap the term, keep the sentence.
- All wire contracts named in the Family B exemption; React component names/filenames; PHP `DOMAIN` constants; the store architecture (flat `as const` objects, arrow-function interpolations, per-bundle module boundaries).
- `validation.ts` (no violations live there), `section-usage-list/strings.ts` and `sections-list/strings.ts` unless your sweep surfaces a hit.
- The `' | '` `rowActionSeparator`, `' → '` `ruleArrowGlyph`, `…` ellipses, curly quotes.

## Lessons to Apply

Prescribed: `sweep-table-in-handoff` — the per-hit candidate/disposition/reason table is the deliverable's audit spine; embed it in the handoff, not as prose claims. Binding universals: `handoff-runtime-read` (Step 0; live files win), `test-failures-never-out-of-scope` (a red gate is never passed through — fix it in this diff or flag a blocker).

## Boundaries

You do not run the browser or Playwright gates (evaluator's job). You do not write progress entries or update task status. You do not run git staging/commit commands. You do not spawn sub-agents. You do not edit `src/index.css`, any PHP behaviour (only `Strings.php` values/method names and their call-site identifiers), REST controllers, or YAML configs.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the full sweep table (all four families, every hit, disposition + reason), (b) the old-key → new-key rename map (TS keys and PHP methods, with consumer counts), (c) the per-surface test-update list (Vitest / PHPUnit / CLI / Playwright files touched, with the changed assertion counts).
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — glyph-vs-prose calls that departed from the listed dispositions, survivors the sweep discovered beyond this prompt's inventory, any wire-contract boundary question you had to resolve.
4. **Lessons applied** — enumerate `sweep-table-in-handoff` with evidence (the table itself) and the binding universals with one line each.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

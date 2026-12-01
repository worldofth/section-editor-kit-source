# Six-Chain Breakdown — Kitchen-Sink Scenario v1

This file is the chain-by-chain reference for what each `describe.serial` chain authors, asserts, and produces. Read it alongside `predecessor-briefing.md`. Use it to scope individual chain implementation; the prompt's high-level guidance points back here for the per-chain detail.

The six chains are split at natural reset points per spec assumption A7. Each chain produces a minimum of two assertion layers (UI + on-disk OR UI + REST/postMessage); chains that exercise the rendered HTML (Chain 4, Chain 5) carry a third layer that reads the data-dump JSON from the rendered page.

Per the project plan, chains divide between `tests/e2e/free/kitchen-sink.spec.ts` (free-environment chains) and `tests/e2e/premium/kitchen-sink.spec.ts` (premium-environment chains). Some chains are environment-specific (Chain 3 live preview is premium-only); some are cross-environment (Chains 1, 2, 4, 5, 6 run on both).

Within a single spec file, multiple `test.describe()` blocks each call `test.describe.configure({ mode: 'serial' })` to enable serial execution within a chain while preserving cross-chain independence. **Use `test.describe.configure({ mode: 'serial' })` — NOT `test.describe.serial(...)`** (the latter is the older idiom; the configure form is what scopes correctly inside parallel projects per the spec.md "gotchas" section).

---

## Chain 1 — Section authoring (free + premium)

**Goal**: Create the `kitchen-sink-free` and `kitchen-sink-premium` sections via the config editor, verify YAML output on disk.

**Run on**: both environments. Chain runs on `kitchen-sink-free` project against the free site (creates the free section); Chain runs on `kitchen-sink-premium` project against the premium site (creates the premium section).

| Step | Action | Layer 1 (UI) | Layer 2 (on-disk YAML) |
|------|--------|--------------|------------------------|
| 1.1 | Navigate to `admin.php?page=wce-config-edit&type=section&action=create` | (no assertion — staging) | (no assertion — staging) |
| 1.2 | Fill metadata (Label, Handle, Template Path, Category, File Path) using `page.getByLabel(...)` — handle pattern: `kitchen-sink-{env}-{Date.now()}` to keep file unique across runs | (no assertion — staging) | (no assertion — staging) |
| 1.3 | Add fields per env: free = (heading: text + body_text: textarea + button_label: text); premium = (heading: text + body_text: textarea + cta_link: link). Use the Add Field button + the field-type picker. | Each field appears in the editor canvas after add | (no assertion — staging) |
| 1.4 | Click `Save Config` | `expect(page.getByText('Config saved successfully.')).toBeVisible()` | After redirect, read `tests/e2e/fixtures/sections/{handle}.yaml` from disk and assert `toContain('handle: {handle}')`, `toMatch(/label: '?{label}'?/)`, `toContain('category: content')`, plus `toContain('fields:')` — verifies non-empty + structural marker |
| 1.5 | (afterAll) Delete the YAML via `fs.unlinkSync(yamlPath)` to keep working tree clean | — | — |

**Multi-layer notes**: Use a unique timestamp-suffixed handle per chain run to avoid collision with the committed `kitchen-sink-{env}.yaml` fixture. The plan calls for sections named exactly `kitchen-sink-free` and `kitchen-sink-premium` for downstream chains to consume — but the Chain 1 round-trip MUST NOT overwrite the committed fixtures (per `lessons/fixture-isolation-for-round-trip-tests`). Two strategies:

- **Strategy A** (recommended): Chain 1 uses timestamp-suffixed handles to verify the save round-trip mechanically; Chains 3-6 consume the committed `kitchen-sink-{free,premium}.yaml` fixtures directly (they exist; the mu-plugin's filter override makes them discoverable). This strategy keeps the fixture invariant intact and lets each chain assert independently.
- **Strategy B**: Chain 1 uses the committed handles directly with a `git stash push -- <fixture>` + `git stash pop` cycle. Riskier; deviation from the recommended pattern.

If you choose Strategy B, document the deviation in the generator-result handoff with rationale.

---

## Chain 2 — Post-type authoring + section template generation (free + premium)

**Goal**: Create a test post-type via the config editor, generate per-section Blade templates from the data-dump base.

**Run on**: both environments.

| Step | Action | Layer 1 (UI) | Layer 2 (on-disk YAML / Blade) |
|------|--------|--------------|--------------------------------|
| 2.1 | Navigate to `admin.php?page=wce-config-edit&type=content-type&action=create` | (no assertion — staging) | (no assertion — staging) |
| 2.2 | Fill File Path with timestamp-suffixed filename (e.g., `kitchen-sink-pt-{env}-{Date.now()}.yaml`) | (no assertion — staging) | (no assertion — staging) |
| 2.3 | Add a `sections` field (type: sections) with the kitchen-sink section handle list | The sections-field editor renders | — |
| 2.4 | Click `Save Config` | `expect(page.getByText('Config saved successfully.')).toBeVisible()` | Read `tests/e2e/fixtures/post-types/{filename}` and assert the YAML contains `fields:`, `type: sections`, and the configured section handle(s) |
| 2.5 | Author the kitchen-sink-{env}.blade.php section templates at `tests/e2e/fixtures/views/blocks/kitchen-sink-{env}.blade.php`. Each `@include` the data-dump partial: `@include('blocks._test-data-dump', ['data' => $data])` — this gives Chain 4's render assertion `data-test-data` JSON to read. | — | — |
| 2.6 | (afterAll) Delete the YAML fixture via `fs.unlinkSync(yamlPath)` | — | — |

The Blade templates at step 2.5 are committed deliverables (not throwaway) — they are part of e2e-7-1's plan-listed file outputs. Author them once at `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` and `kitchen-sink-premium.blade.php`; subsequent chain runs read them via the mu-plugin's `addLocation()` injection.

---

## Chain 3 — Page authoring with live preview (premium-only)

**Goal**: Create a `wce_e2e_test` post (using the committed fixture's post-type config), verify the editor mounts, the preview-active wrapper renders, and live-preview emits a `wce:update` postMessage when a field changes.

**Run on**: premium only (`kitchen-sink-premium` project; spec lives at `tests/e2e/premium/kitchen-sink.spec.ts`). The free build does NOT enable `__FEATURE_LIVE_PREVIEW__`; the chain is skipped on free via either `test.skip(true, '<reason>')` keyed on `process.env.WCE_BUILD_PROFILE`, or simply by not authoring the chain in `tests/e2e/free/kitchen-sink.spec.ts`. **The generator must record which approach was chosen as a deviation in the handoff.**

| Step | Action | Layer 1 (UI) | Layer 2 (postMessage contract) |
|------|--------|--------------|--------------------------------|
| 3.1 | Install postMessage interceptor via `page.addInitScript(...)` BEFORE navigating (mirror the spot-check live-preview spec's interceptor pattern at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts:144-206`) | — | — |
| 3.2 | Source nonce from `admin.php?page=wce-config-edit&type=section&action=create` (NOT a list page); create `wce_e2e_test` post via `page.request.post('/wp-json/wp/v2/wce_e2e_test', { headers: { 'X-WP-Nonce': nonce }, data: { title, status: 'draft' } })` | `expect(resp.ok()).toBe(true)` (NOT only `.json()` — non-2xx responses do not throw, only the body parse will mislead) | — |
| 3.3 | Navigate to `post.php?post={createdPostId}&action=edit` | Editor root `.cf-section-editor__root` visible within 15s; preview-active wrapper `.cf-section-editor--preview-active` visible within 15s | — |
| 3.4 | Trigger a field change (add a kitchen-sink section via the Add Component button + section picker — the smallest mutation that drives a dirty state); allow ~1s for the 500ms-debounce | — | Poll `page.evaluate()` for `__wceCapturedPostMessages__` buffer contents; expect any `wce:*` prefix message within 10s. The buffer collects across parent + same-origin iframe windows. |
| 3.5 | Edit the `heading` text field to a known value | — | Expect a fresh `wce:*` message with the updated value reflected (poll the buffer; allow timing slack) |
| 3.6 | (afterAll) Delete the test post via `page.request.delete('/wp-json/wp/v2/wce_e2e_test/{id}?force=true', { headers: { 'X-WP-Nonce': nonce } })` | — | — |

**Multi-layer notes**: The live-preview chain's Layer 2 is the postMessage contract, not an on-disk artefact. The `wce_e2e_test.yaml` fixture has `preview: true` (Phase 6 review-fix M1) — this is the runtime gate; without `preview: true` the wrapper class never renders and the postMessage never emits. The Phase 6 spot-check spec for live-preview is the canonical reference for the interceptor pattern.

---

## Chain 4 — Publish + render (free + premium)

**Goal**: Publish a `wce_e2e_test` post; verify all field data round-tripped to post meta; verify the rendered HTML reflects the saved data via the data-dump template.

**Run on**: both environments. Chain runs on `kitchen-sink-free` against free site; on `kitchen-sink-premium` against premium site.

| Step | Action | Layer 1 (UI / publish) | Layer 2 (post meta REST) | Layer 3 (rendered HTML data-dump) |
|------|--------|------------------------|--------------------------|------------------------------------|
| 4.1 | Source nonce; create `wce_e2e_test` post via `page.request.post(...)` with status: 'draft' | `expect(resp.ok()).toBe(true)` | — | — |
| 4.2 | Navigate to `post.php?post={id}&action=edit` | Editor mounts | — | — |
| 4.3 | Add the `kitchen-sink-{env}` section to the post; fill its fields with known values | (UI updates as expected) | — | — |
| 4.4 | Publish the post (Click `Publish`/`Update`) | Publish-success notice or status indicator | — | — |
| 4.5 | Re-fetch the post via REST: `page.request.get('/wp-json/wp/v2/wce_e2e_test/{id}')` | — | Response.ok() true; meta payload contains the kitchen-sink section's saved fields (e.g., heading text matches what was filled) | — |
| 4.6 | Navigate to the published post's frontend URL (the post's permalink) | The page renders without 500 / fatal errors | — | The `<div class="test-data-dump" data-test-data="{...json...}">` element is present; parse the JSON; assert it contains the saved values (heading, body_text, etc.) |
| 4.7 | (afterAll) Delete the published post via REST DELETE force=true | — | — | — |

**Multi-layer notes**: Chain 4 is the canonical full-stack PHP→JSON→React→PHP cycle assertion. Layer 3 (rendered HTML data-dump) is the regression net for transformer drift, capability stripping, and the `data-layer-context-flow` invariant — the `pa-8.5-2` global-section data-loss class of regressions is exactly what this assertion catches. The `_test-data-dump.blade.php` partial renders the `data-test-data` JSON; parse it via `JSON.parse(await element.getAttribute('data-test-data'))` and assert against the values filled in Chain 4.3.

---

## Chain 5 — Global section creation + reference (free + premium)

**Goal**: Create a single-section global; create a multi-section global; add both to a test page; verify the editor renders them and the published page emits the data-dump JSON for each section reference.

**Run on**: both environments.

| Step | Action | Layer 1 (UI) | Layer 2 (REST / on-disk) | Layer 3 (rendered HTML) |
|------|--------|--------------|--------------------------|--------------------------|
| 5.1 | Navigate to the Global Sections admin (`admin.php?page=wce-config-globals` or the equivalent — verify path against current admin slug; consult predecessor admin slugs list in `predecessor-briefing.md`) | Global sections list renders | — | — |
| 5.2 | Create a single-section global (one kitchen-sink-{env} reference); verify save | Save success notice | YAML written to global sections location with the handle reference | — |
| 5.3 | Create a multi-section global (two or more kitchen-sink-{env} references); verify save | Save success notice | YAML written | — |
| 5.4 | Create a `wce_e2e_test` post; add the single-section global to it; add the multi-section global to it | Editor renders both global references inline | Post meta REST shows the global-section refs | — |
| 5.5 | Publish; navigate to the published page | Page renders without errors | Post meta REST contains the global refs | The published page contains TWO `data-test-data` elements per section (one per global ref); parse and assert |
| 5.6 | (afterAll) Delete the post + globals via REST | — | — | — |

**Multi-layer notes**: Phase 6 did not exercise globals at scale; Chain 5 is Phase 7's first global-section round-trip test. The plan calls for "create single-section global and multi-section global" — both shapes — because the multi-section global is the surface where the `pa-8.5-2` class of global-section data-loss regressions originally appeared.

---

## Chain 6 — Clipboard variants (free + premium)

**Goal**: Verify clipboard correctly preserves section data across three variants — page-to-page copy, page-to-global copy, global-to-page-as-section paste.

**Run on**: both environments. Each variant is a sub-step within the chain.

| Variant | Action | Layer 1 (UI) | Layer 2 (REST / clipboard) |
|---------|--------|--------------|----------------------------|
| 6a — page-to-page | Create source post + add a kitchen-sink section with known values; copy section to clipboard via UI; navigate to a second post; paste from clipboard; verify section appears with same data | Source UI renders; copy succeeds; paste UI renders | `GET /wp-json/wce/v1/clipboard` shows the entry; entry's `section_data` matches the source values |
| 6b — page-to-global | Create source post + add section; copy to clipboard; navigate to globals admin; paste as new global | Source UI; paste-as-global UI | New global YAML on disk; clipboard entry persisted |
| 6c — global-to-page-as-section | Create global with section data; copy global to clipboard; navigate to a post; paste as inline section | Source globals UI; paste-as-section UI on post | Post meta contains the inline section with the global's data |

After each variant: clean up the clipboard entry via `page.request.delete('/wp-json/wce/v1/clipboard/{id}', { headers: { 'X-WP-Nonce': nonce } })`.

**Multi-layer notes**: The clipboard chain mirrors the spot-check clipboard spec's `page.request` + nonce-extraction-from-edit-page pattern. The chain is the most variant-heavy — three sub-flows in sequence, each with its own setup/teardown — and is the most likely candidate for chain-splitting if wall-clock pressure surfaces (split at variant boundaries).

---

## Chain Splitting Heuristic

Per spec assumption A7 and the plan's "Notes" section: if any single chain blows past its wall-clock budget on first dispatch, split at a natural reset point.

| Chain | Natural reset points | Split-eligible? |
|-------|----------------------|-----------------|
| 1 | None within the chain (single section save round-trip per env) | No |
| 2 | None (single post-type save + Blade template authoring) | No |
| 3 | After `addInitScript` setup; after post creation; after preview-active assertion | If the preview-active assertion timeout dominates: split into chain-3a (mount + preview-active assertion) and chain-3b (postMessage contract) |
| 4 | After post creation; after publish; after frontend render | If the frontend render dominates: split into chain-4a (publish + post-meta REST) and chain-4b (frontend render + data-dump assertion) |
| 5 | After single-section global; after multi-section global; after post add; after publish | Most-eligible: split into chain-5a (globals creation), chain-5b (post add + publish), chain-5c (frontend render) |
| 6 | Each variant (6a / 6b / 6c) is a natural reset point | Most-eligible: each variant is its own chain if needed |

The plan's wall-clock estimate is "~70 test steps total; each step ~5–10s gives a 6–12 minute envelope per environment". The acceptance criterion is "10 minutes total" — each environment under 5 minutes. If first dispatch blows the budget on chain 5 or chain 6, split per the heuristic above and document the split decision in the generator-result handoff.

---

## Page Object Model — Decision Point

The plan asks the generator to extract POMs at `tests/e2e/shared/pages/`:

> "Page Object Model split into helpers under `tests/e2e/shared/pages/` (e.g., `ConfigEditorPage.ts`, `PostEditorPage.ts`) so the kitchen-sink spec stays readable and the spot-check suite can reuse them."

Phase 6 did NOT extract POMs — the precedent is "logic stays inline in spec files". This is a genuine decision point for e2e-7-1; both choices are defensible.

If you extract POMs, propose at minimum:

- `tests/e2e/shared/pages/ConfigEditorPage.ts` — encapsulates section + post-type creation flow (visit, fill metadata, add field, save, assert success notice)
- `tests/e2e/shared/pages/PostEditorPage.ts` — encapsulates post creation + edit + publish flow (create via REST, navigate to edit, add section, fill values, publish, assert)
- `tests/e2e/shared/pages/GlobalSectionPage.ts` — globals creation + reference flow

The trade-off: POMs add an abstraction layer with no Phase 6 precedent. The win: kitchen-sink chains stay readable and the existing spot-check specs could be retrofitted (out of scope for e2e-7-1, but a precondition for the ergonomics argument).

If you keep logic inline, organise the spec file with named per-chain helpers (private functions inside the spec file) so each chain reads as a sequence of intent-named steps. The win: matches Phase 6's precedent; no new abstraction. The trade-off: ~70 assertions inline is voluminous; the spec file may exceed ~500 lines per environment.

**Record the choice and rationale in the generator-result handoff under Deviations.**

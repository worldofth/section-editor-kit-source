# C1 Finding and Globals Fixture Shape — Static Context for e2e-7.5-3

This file is task-specific context for the generator. The verbatim quotes, fixture-shape contracts, and file:line citations below are load-bearing.

## C1 Finding (verbatim from phase-7-review.md)

> **C1 (Chain 5 globals skip):** Missing `tests/e2e/fixtures/post-types/global.yaml` fixture. Premium skip annotation names the root cause. Once fixture is authored (with premium-PHPUnit compat verification), Chain 5 can author the scenario pa-8.5-2 directly targets.

The Phase 7 audit's MISSED catch verdict for pa-8.5-2 was driven primarily by Chain 5 being skipped on both environments — the only chain in the kitchen-sink that exercises the global-section edit→save round-trip where `resolvedSections.length === 0` with existing data is the failure path. This task closes the premium side of C1 by authoring the fixture and un-skipping the chain. The free side of C1 was deemed permanently architectural (Globals is premium-only by build-time gating); free Chain 5 remains a `scope-skip`, not unblocked here.

## Production global.yaml — verbatim from `site/web/app/themes/sage/config/post-types/global.yaml`

```yaml
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - hero
      - cta-1
      - cta
      - header-5
      - content-22
      - feature-layout-3
```

Structural contract that the premium plugin's `getGlobalContentTypeConfig()` reads:

- **Top-level**: `fields:` (array of field-objects). No `preview:` key (compare to `wce_e2e_test.yaml` below which DOES have `preview: true` because it's a normal post-type, not the special globals post-type).
- **fields[0]**: a single sections-type field. `getGlobalContentTypeConfig()` expects exactly one sections-type field at the top level.
- **`label: "Section Content"`**: human-readable label used in the Globals admin UI.
- **`handle: "content"`**: the data key on the post's `_wce_data`. Globals always store under `_wce_data.content`.
- **`type: "sections"`**: the field-type discriminator that activates the React sections editor in the Globals admin page.
- **`sections: [...]`**: list of allowed section handles a global can contain. Each handle must correspond to a section YAML in the same theme/fixture's `sections/` directory.

The premium plugin's read path is intolerant of structural drift: a different top-level shape (e.g. `field:` singular, `fields:` containing a non-sections-type field, missing `handle`) silently disables the Globals admin pages because `getGlobalContentTypeConfig()` returns null in those cases.

## Existing fixture post-type YAML — verbatim from `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`

```yaml
preview: true
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
```

Cross-source-schema-parity reference: the new `global.yaml` fixture must mirror the production structural shape (no `preview:` key) but use the kitchen-sink section handles already authored in the fixtures tree. The kitchen-sink section files are:

- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`

## Required `tests/e2e/fixtures/post-types/global.yaml` shape

```yaml
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
```

Note the deliberate omissions:

- **No `preview:` key**: matches production global.yaml exactly. The Globals post-type does not preview.
- **No additional fields**: `getGlobalContentTypeConfig()` reads only the first sections-type field.

The two section handles (`kitchen-sink-free` and `kitchen-sink-premium`) match what `wce_e2e_test.yaml` allows, ensuring a single global can hold either or both as section instances.

## Premium PHPUnit compatibility — non-negotiable invariant

The mu-plugin's `wpce/theme_directory` filter is gated on `getenv('WCE_E2E_FIXTURES') === '1'`. The premium PHPUnit suite (run via `make test`) does NOT set this env var; it boots against `site/web/app/themes/sage/config/post-types/global.yaml` (production), not the fixture version. Therefore:

- Adding `tests/e2e/fixtures/post-types/global.yaml` MUST NOT change the premium PHPUnit suite's outcome — the fixture file is invisible to that suite by design.
- After the fixture is authored, run `make test` and confirm both free + premium PHPUnit suites remain green. Any test count change or new failure is a hard finding indicating the fixture leaked into a non-fixture context.
- If the suite produces unexpected failures, the most likely cause is that some PHPUnit test or test-bootstrap path inadvertently consumes the fixture path — investigate via `rg -F "tests/e2e/fixtures"` across the test directories before assuming the fixture is at fault.

## Current state of Chain 5 in both spec files

### Free spec — `tests/e2e/free/kitchen-sink.spec.ts` lines 451–466

```typescript
test.describe('Chain 5 — Globals (free)', () => {
  test.describe.configure({ mode: 'serial' });

  test('5.1 globals chain is premium-only (skip)', () => {
    test.info().annotations.push({
      type: 'scope-skip',
      description:
        'Global Sections is owned by the wp-component-editor-pro plugin (admin pages, REST routes, save handler). The free build does not enqueue the global-sections-edit React mount, so a globals round-trip on the free site is not architecturally possible. The Chain 5 body lives in tests/e2e/premium/kitchen-sink.spec.ts.',
    });
    test.skip(
      true,
      'Globals are premium-only — see premium kitchen-sink spec for Chain 5.',
    );
  });
});
```

**This task does NOT modify the free Chain 5.** The scope-skip is correct: Globals is premium-only by build-time architecture. Leave the block intact.

### Premium spec — `tests/e2e/premium/kitchen-sink.spec.ts` lines 587–611

```typescript
test.describe('Chain 5 — Globals (premium)', () => {
  test.describe.configure({ mode: 'serial' });

  test('5.1 globals chain requires global.yaml fixture (skip)', () => {
    // ... 12-line comment block explaining the gap
    test.info().annotations.push({
      type: 'scope-skip',
      description:
        'Globals require tests/e2e/fixtures/post-types/global.yaml + companion premium-plugin compatibility verification. Out of scope for e2e-7-1 — routed to a follow-up task per lessons/out-of-scope-validation.',
    });
    test.skip(
      true,
      'Globals chain requires global.yaml fixture authoring — see scope-skip annotation.',
    );
  });
});
```

**This task replaces the placeholder Chain 5.1 with a real chain body.** The describe block stays; the placeholder test (which only registers a scope-skip annotation and skips) is replaced with a real Layer 1 + Layer 2 globals save round-trip.

## Chain 5.1 Premium body — required shape

### Goal

Author a single test (`5.1 create-and-save single-section global`) that exercises the global save round-trip end-to-end so the kitchen-sink can catch pa-8.5-2-class regressions (CMS-mode global-section data loss when `resolvedSections.length === 0` with existing data).

### Why this specific scope (not Chain 5.2 or 5.3)

The Phase 7 plan's full Chain 5 brief was three sub-tests: 5.1 create single-section global, 5.2 create multi-section global, 5.3 add global to test page + verify rendered output. For this task, only 5.1 is required because:

- 5.1 alone covers the regression class pa-8.5-2 represents (single global, single section, save round-trip with existing data after edit).
- 5.2 (multi-section) and 5.3 (page-add-and-render) are richer scenarios best deferred to a future Phase 8 spec or a Phase 9 follow-up. Adding them here expands scope beyond C1's resolution and burns the latitude e2e-7.5-4's Chain 4.3 author needs.
- Chain 4.3 (e2e-7.5-4) covers the React-reconciliation path the data-layer-context-flow lesson predicts — that's where the silent-data-loss regression is most directly catchable. Chain 5.1 here provides the **CMS-mode** regression-net (post-meta save handler emitting empty section_data when reconciliation drops it) which is a complementary surface, not a substitute.

### Required test body shape

```typescript
test.describe('Chain 5 — Globals (premium)', () => {
  test.describe.configure({ mode: 'serial' });

  let createdPostId: number | null = null;
  let nonce: string | null = null;
  const globalTitle = `Chain 5 Premium Global ${Date.now()}`;
  const sectionData = {
    heading: 'Chain 5 Premium Heading',
    body_text: 'Chain 5 premium body text — globals round-trip verification.',
    cta_link: { url: 'https://example.test/chain-5', label: 'Chain 5 CTA' },
  };

  test.beforeAll(async ({ admin, page }) => {
    // Read nonce from any wce-config admin page (the standard pattern Chain 4
    // uses; the global REST endpoint accepts the same wp/v2 nonce).
    await admin.visitAdminPage('admin.php', 'page=wce-config-edit&type=section&action=create');
    nonce = await readNonce(page);
  });

  test.afterAll(async ({ request }) => {
    if (createdPostId !== null && nonce !== null) {
      try {
        await request.delete(
          `/wp-json/wp/v2/wce_global/${createdPostId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // best-effort cleanup
      }
      createdPostId = null;
    }
  });

  test('5.1 create-and-save single-section global (CMS-mode round-trip)', async ({
    admin,
    page,
    request,
  }) => {
    expect(nonce).not.toBeNull();

    // Layer 1 (or REST equivalent): create the global via REST POST.
    // Note: the actual REST route slug depends on the premium plugin's
    // register_post_type for `wce_global` and any custom REST namespace.
    // Verify by reading the premium plugin's REST registration before
    // hardcoding the URL — `rg -F "wce_global" site/web/app/plugins/wp-component-editor-pro/`.
    const createResp = await request.post('/wp-json/wp/v2/wce_global', {
      headers: { 'X-WP-Nonce': nonce!, 'Content-Type': 'application/json' },
      data: {
        title: globalTitle,
        status: 'publish',
        meta: {
          _wce_data: {
            content: [
              {
                section_handle: 'kitchen-sink-premium',
                section_data: sectionData,
              },
            ],
          },
        },
      },
    });
    expect(createResp.ok(), `POST /wp/v2/wce_global failed: ${await createResp.text()}`).toBe(true);
    const created = (await createResp.json()) as { id: number };
    createdPostId = created.id;

    // Layer 2a — REST GET readback: confirm the global persists with the
    // exact section_data shape we sent.
    const readResp = await request.get(`/wp-json/wp/v2/wce_global/${created.id}`, {
      headers: { 'X-WP-Nonce': nonce! },
    });
    expect(readResp.ok()).toBe(true);
    const readBody = (await readResp.json()) as {
      meta: { _wce_data: { content: Array<{ section_handle: string; section_data: typeof sectionData }> } };
    };
    expect(readBody.meta._wce_data.content).toHaveLength(1);
    expect(readBody.meta._wce_data.content[0].section_handle).toBe('kitchen-sink-premium');
    expect(readBody.meta._wce_data.content[0].section_data).toMatchObject(sectionData);

    // Layer 2b — re-save (CMS-mode round-trip): GET the global, re-POST it
    // verbatim. This is the pa-8.5-2 regression class: when resolvedSections
    // is empty and existing data is present, the data-layer must preserve
    // the data; a regression discards it. The re-save validates the
    // round-trip is data-preserving, not data-corrupting.
    const resaveResp = await request.post(`/wp-json/wp/v2/wce_global/${created.id}`, {
      headers: { 'X-WP-Nonce': nonce!, 'Content-Type': 'application/json' },
      data: { meta: { _wce_data: readBody.meta._wce_data } },
    });
    expect(resaveResp.ok()).toBe(true);

    // Verify the re-save preserved the data.
    const verifyResp = await request.get(`/wp-json/wp/v2/wce_global/${created.id}`, {
      headers: { 'X-WP-Nonce': nonce! },
    });
    const verifyBody = (await verifyResp.json()) as typeof readBody;
    expect(verifyBody.meta._wce_data.content).toHaveLength(1);
    expect(verifyBody.meta._wce_data.content[0].section_data).toMatchObject(sectionData);
  });
});
```

The above is the **canonical shape**. Adapt only when the premium plugin's REST registration uses a different route slug or namespace — verify by `rg -F "wce_global" site/web/app/plugins/wp-component-editor-pro/` before authoring.

### Critical: Layer 2b is the regression-net for pa-8.5-2

The CMS-mode round-trip (Layer 2b: read existing data, re-POST verbatim, GET back, verify) is what catches the pa-8.5-2 regression class. Without Layer 2b, a Layer 2a-only test passes against pa-8.5-2's regressed code because the initial POST creates a global with explicit section_data, which the post-meta save handler doesn't reconcile through the data-layer's "resolvedSections empty" path. Layer 2b's re-save IS the path that traverses the regressed code, because the GET-then-POST shape simulates the React editor's "load + save without edits" pattern that pa-8.5-2 silently broke.

## What this task does NOT do

- Does NOT touch any production plugin code (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`).
- Does NOT modify the production `site/web/app/themes/sage/config/post-types/global.yaml`.
- Does NOT modify the test-only mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`).
- Does NOT touch the free spec's Chain 5 (it stays scope-skipped per Globals being premium-only).
- Does NOT author Chain 5.2 (multi-section) or Chain 5.3 (page-add-and-render). Single-section save round-trip is sufficient for C1 closure and pa-8.5-2 regression-net duty.
- Does NOT modify any other chain in either spec file (Chain 4.2 Layer 3 was un-skipped by e2e-7.5-2; Chain 4.3 is e2e-7.5-4's scope; Chain 6 untouched).
- Does NOT run the e2e-7-2 audit re-run — that is e2e-7.5-6's scope.

## Predecessor signal — runtime read

This task depends on e2e-7.5-2 (singleton fix). Before starting, runtime-read e2e-7.5-2's generator handoff and confirm:

- The view.finder singleton fix landed and Chain 4.2 Layer 3 is now passing on premium.
- Globals admin pages register correctly when the fixture global.yaml is in place — verify by `docker exec wce_premium_php_cli wp eval 'echo class_exists("\\WCE\\Pro\\Admin\\GlobalsListPage") ? "registered" : "missing";'` (or whatever class the premium plugin registers when getGlobalContentTypeConfig returns non-null).

If the singleton fix did not land, the fragments-render path may still be broken and the data-layer-context-flow chain (load → reconcile → render) would surface the singleton bug rather than the pa-8.5-2 regression class.

## Cross-source schema parity audit (required in handoff)

Per the prescribed `cross-source-schema-parity` lesson (weight 5), include in your generator-result handoff a parity audit table comparing:

| Source | `fields[0].handle` | `fields[0].type` | `fields[0].sections` |
|---|---|---|---|
| `site/web/app/themes/sage/config/post-types/global.yaml` (production) | content | sections | [hero, cta-1, cta, header-5, content-22, feature-layout-3] |
| `tests/e2e/fixtures/post-types/global.yaml` (this task's deliverable) | content | sections | [kitchen-sink-free, kitchen-sink-premium] |

Section handle lists differ deliberately (production vs fixture), but `handle`, `type`, and overall structural shape MUST match byte-for-byte. The audit table's first three columns identical across rows is the parity check; the fourth column intentionally differs.

## Coordination signal for downstream tasks

After this task lands:

- e2e-7.5-4's Chain 4.3 author can rely on Chain 5.1 being a working regression-net surface for CMS-mode global-section data loss; Chain 4.3 then focuses on the React-reconciliation path specifically.
- e2e-7.5-6's audit re-run inherits both Chain 4.3 (React side) and Chain 5.1 (CMS side) as the surfaces against which pa-8.5-2 regression should be caught.

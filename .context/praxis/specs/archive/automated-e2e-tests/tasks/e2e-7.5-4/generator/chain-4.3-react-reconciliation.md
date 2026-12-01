# Chain 4.3 React Reconciliation — Static Context for e2e-7.5-4

This file is task-specific context for the generator. The verbatim quotes, regression-class analysis, and canonical body shapes below are load-bearing.

## pa-8.5-2 regression class — verbatim from spec.md problem statement

> `pa-8.5-2` shipped silent global-section data loss in the CMS-mode save round-trip; ... Every one of these manifests only when the full data cycle runs.

## pa-8.5-2 regression — verbatim from regression-test-evidence.md (e2e-7-2)

> **Bug class**: PHP-WP-React-PHP cycle — when `resolvedSections.length === 0` and existing section data is present, the pre-fix code set `values[field.handle] = []`, discarding the data. The fix preserved it: `values[field.handle] = Array.isArray(currentValue) ? currentValue : []`.

> Chain 5 is the only chain that exercises the global-section edit→save round-trip where resolvedSections resolves to empty with existing stored data. All other chains bypass React reconciliation (REST direct writes) or run only in create mode (no existing data, so [] === [] is correct).

## Why Chain 5.1 alone isn't sufficient — discriminator

Chain 5.1 (e2e-7.5-3) is **CMS-mode**: REST POST verbatim from the GET response. This exercises:
- Premium plugin's globals REST handlers
- Post-meta save handler
- The PHP/WP layer of pa-8.5-2

Chain 4.3 (this task) is **React-mode**: Playwright drives the actual React section editor in wp-admin through a load-and-save-without-edits cycle. This exercises:
- React's `reconcileFields` / `reconcileSections` data-layer functions
- The hidden-input write-back path
- The form-submit save flow that goes through the data layer
- The TypeScript safety-net layer of pa-8.5-2

pa-8.5-2 had **two layers** (PHP and TypeScript). Both fixes were committed together (SHA `cac305a1`). The audit (e2e-7-2) only revertibly re-introduced the TypeScript layer because the PHP layer's commit conflicted with later refactoring. So:

- Chain 5.1 catches the PHP/CMS layer (data discarded by post-meta save handler).
- Chain 4.3 catches the TypeScript safety-net layer (data discarded by React reconcileFields when resolvedSections is empty and currentValue is non-empty).

The audit re-run (e2e-7.5-6) needs BOTH chains to validate the kitchen-sink catches pa-8.5-2's class — but technically catching either layer in either chain proves the regression-net is functional. Authoring both makes the catch verdict robust against future refactoring of either layer in isolation.

## data-layer-context-flow lesson — verbatim from index summary

> Context must flow through the data layer at every entry point — reconciliation at load, mutation wiring in providers, and compound-field transparency are three expressions of the same invariant; unit tests miss all three, only browser testing catches silent data loss

## The exact React surface to drive

The wp-admin React section editor mounts on the post-edit screen of a `wce_e2e_test` post. The mount point is in the WP post-edit DOM under a Gutenberg sidebar panel or a meta-box (depends on the React island's Vite entry registration). When the editor loads:

1. PHP's render path serializes `_wce_data` from post meta into a JSON string and embeds it as a data attribute on the mount container.
2. The React island reads the data attribute, parses the JSON, and initialises the data layer with the existing `sections` array as `currentValue`.
3. The data layer calls `reconcileFields` / `reconcileSections` to merge currentValue against the live `resolvedSections` registry. If `resolvedSections.length === 0` (the section handle the post stores doesn't resolve to a known config — e.g., the section was deleted from disk between save and re-load), the pre-fix code overwrote with `[]`; the post-fix code preserves currentValue.
4. On save (form submit), React serializes its state back to a hidden input which the form posts to wp-admin's `post.php` handler.

The Chain 4.3 trigger is **load the post-edit screen for a post that already has section_data, then click save without making field edits**. This is the load-and-save-without-edits cycle that traverses the reconciliation path with existing data — the pa-8.5-2 silent-data-loss regression class.

### URL surface

Per `commands.json` and the existing kitchen-sink chains:

- Free site post-edit URL: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post={POST_ID}&action=edit`
- Premium site post-edit URL: `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post.php?post={POST_ID}&action=edit`

Both work via Playwright's `admin.visitAdminPage('post.php', \`post=${POST_ID}&action=edit\`)`.

### Save trigger

The wp-admin post-edit screen has a primary "Update" button (id `publish` typically). Clicking it submits the post-edit form, which triggers the React data layer's onSave / serialize-to-hidden-input path BEFORE the form actually submits. So the order is:

1. React's hidden input picks up its current state (which IS the reconciled state — having traversed reconcileFields / reconcileSections at load time).
2. The form submits, WordPress saves post meta from the hidden-input value.
3. WordPress redirects to the post-edit screen with `&message=1` (or equivalent "Post updated" notice) per the existing Chain 4.x patterns.

If reconcileSections incorrectly emptied currentValue (pa-8.5-2 regression), the hidden input contains `{}` or `{sections: []}` instead of the original section data. When the form submits, post meta gets overwritten with the empty shape — silent data loss.

## Comparison matrix — Chain 4.x vs 5.x

| Chain | Surface | Data path | Catches |
|---|---|---|---|
| Chain 4.1 (existing) | REST POST direct | Bypasses React | Post-meta accept-and-store contract |
| Chain 4.2 (existing) | REST POST + fragments-render | Bypasses React for save; fragments-render reads post meta | Render-path / Blade template / view-finder |
| Chain 4.3 (this task) | wp-admin post-edit React save | **React reconcileFields / reconcileSections + form submit** | **pa-8.5-2 TypeScript safety-net layer** |
| Chain 5.1 (e2e-7.5-3) | REST POST + GET-then-POST CMS round-trip | Bypasses React; exercises post-meta save handler | pa-8.5-2 PHP/CMS layer |

## Canonical Chain 4.3 body — premium

```typescript
test.describe('Chain 4.3 — React reconciliation save round-trip (premium)', () => {
  test.describe.configure({ mode: 'serial' });

  let createdPostId: number | null = null;
  let nonce: string | null = null;
  const sectionHandle = 'kitchen-sink-premium';
  const sectionId = `c43-section-${Date.now()}`;
  const sectionValues = {
    heading: 'Chain 4.3 Premium Heading',
    body_text:
      'Chain 4.3 premium body — React reconciliation regression-net for pa-8.5-2.',
    cta_link: {
      url: 'https://example.com/c43-premium',
      label: 'Chain 4.3 CTA',
    },
  };

  test.beforeAll(async ({ admin, page }) => {
    // Create the post via REST so React load has existing section_data to
    // reconcile. This is the equivalent of "user previously saved this post"
    // — the load-and-save-without-edits cycle requires existing data.
    await admin.visitAdminPage(
      'admin.php',
      'page=wce-config-edit&type=section&action=create',
    );
    nonce = await readNonce(page);

    const post = await postJson<CreatedPost>(
      page,
      '/wp-json/wp/v2/wce_e2e_test',
      nonce,
      {
        title: `Chain 4.3 Premium ${Date.now()}`,
        status: 'publish',
        meta: {
          _wce_data: JSON.stringify({
            sections: [
              {
                id: sectionId,
                handle: sectionHandle,
                templatePath: `blocks.${sectionHandle}`,
                values: sectionValues,
              },
            ],
          }),
        },
      },
      'POST /wp/v2/wce_e2e_test (Chain 4.3 setup)',
    );
    expect(post.id).toBeGreaterThan(0);
    createdPostId = post.id;
  });

  test.afterAll(async ({ request }) => {
    if (createdPostId !== null && nonce !== null) {
      try {
        await request.delete(
          `/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true`,
          { headers: { 'X-WP-Nonce': nonce } },
        );
      } catch {
        // best-effort cleanup
      }
      createdPostId = null;
    }
  });

  test('4.3.1 React reconcile-and-save preserves existing data through React data layer', async ({
    admin,
    page,
  }) => {
    expect(createdPostId).not.toBeNull();
    expect(nonce).not.toBeNull();

    // Navigate to wp-admin post-edit. This triggers the React island mount,
    // which reads the existing _wce_data and runs reconcileFields /
    // reconcileSections. The pa-8.5-2 regression silently empties the
    // sections array here when resolvedSections.length === 0 with existing
    // currentValue.
    await admin.visitAdminPage('post.php', `post=${createdPostId}&action=edit`);

    // Wait for the React mount to finish reconciling. The exact selector
    // depends on the React island's mount target; a safe heuristic is to
    // wait for the WP "Update" button to be visible (which means the
    // post-edit screen has finished its initial render).
    await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 });

    // Layer 1: trigger save without making any field edits. This is the
    // load-and-save-without-edits cycle — the canonical pa-8.5-2 trigger.
    await page.click('#publish');

    // Wait for the post-update redirect (WP returns to post-edit with
    // ?message=1 query param indicating "Post updated.").
    await page.waitForURL(/post\.php\?.*post=\d+.*action=edit.*message=\d/, {
      timeout: 30_000,
    });

    // Layer 1 verification: success notice present.
    await expect(page.locator('#message.updated')).toBeVisible({ timeout: 10_000 });

    // Layer 2: REST GET readback verifying section_data is preserved (NOT
    // discarded as []). pa-8.5-2 regression would silently overwrite the
    // sections array with [] during reconciliation; this readback catches
    // that overwrite.
    const readResp = await page.request.get(
      `/wp-json/wp/v2/wce_e2e_test/${createdPostId}?context=edit`,
      { headers: { 'X-WP-Nonce': nonce! } },
    );
    expect(
      readResp.ok(),
      `GET /wp/v2/wce_e2e_test/${createdPostId} failed: ${readResp.status()}`,
    ).toBe(true);
    const readBody = (await readResp.json()) as {
      meta: { _wce_data: string };
    };
    const wceData = JSON.parse(readBody.meta._wce_data) as {
      sections: Array<{ handle: string; values: typeof sectionValues }>;
    };

    // The load-bearing assertion: sections array still has the original
    // entry with the original values. pa-8.5-2 regression: sections === [].
    expect(wceData.sections, 'sections must not be silently emptied by React reconcile').toHaveLength(1);
    expect(wceData.sections[0].handle).toBe(sectionHandle);
    expect(wceData.sections[0].values).toMatchObject(sectionValues);
  });
});
```

## Canonical Chain 4.3 body — free

The free spec body is structurally identical except for:

- `sectionHandle = 'kitchen-sink-free'` (kitchen-sink-free section uses three text fields, no compound fields, per `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`)
- `sectionValues` shape matches the free section's field schema (heading, body_text, button_label as strings — NO cta_link compound field):

```typescript
const sectionValues = {
  heading: 'Chain 4.3 Free Heading',
  body_text:
    'Chain 4.3 free body — React reconciliation regression-net for pa-8.5-2.',
  button_label: 'Chain 4.3 Button',
};
```

- Title: `Chain 4.3 Free ${Date.now()}`
- Section id: `c43-section-${Date.now()}`

The free site post-edit URL uses `wce_e2e_test` post type identically. Both environments mount the same React section editor (the free build is just a subset; section editing works identically for compatible field types).

## Why authoring on BOTH environments

The pa-8.5-2 TypeScript safety-net layer affects BOTH the free and premium builds — the reconcileFields / reconcileSections code is in `src/lib/sectionsDataLayer.ts`, included in both bundles. A regression in that file silently breaks both.

The kitchen-sink template's "environmental-omit-vs-skip decision" guidance favours skip-with-annotation OR omit. Chain 4.3 has a meaningful body on both environments, and cross-environment chain-number correspondence is preserved (Chain 4.3 free ↔ Chain 4.3 premium). Author on both; do NOT skip on either.

## Cross-environment correspondence note for spec top-comment

When you author Chain 4.3, update the spec file's top-comment block to reflect the new chain. Both spec files have a comment block listing the chains; add `Chain 4.3 — React reconciliation save round-trip` between Chain 4.2 and Chain 5.

## Chain placement decision

Insert Chain 4.3 in BOTH spec files immediately AFTER the existing Chain 4 describe block (after `Chain 4 — Publish + render` ends at the closing `});` of the test.describe call) and BEFORE Chain 5. The new describe block is **independent** — it does NOT reuse Chain 4.1's createdPostId. Independence rationale:

- Easier failure isolation: a failure in Chain 4.3 doesn't cascade from a Chain 4.1 failure.
- Cleaner cleanup: per-chain afterAll deletes the chain's own post; no shared state to coordinate.
- Per the kitchen-sink template's serial-chain discipline: cross-chain state coupling makes failure diagnosis exponentially harder.

## Predecessor signal — runtime read

This task depends on e2e-7.5-2 and e2e-7.5-3. Before starting, runtime-read both generator handoffs:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-2/handoffs/generator-result-{N}.md` — confirm singleton fix landed; Chain 4.2 Layer 3 reachable on both environments.
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-3/handoffs/generator-result-{N}.md` — confirm Chain 5.1 premium body authored; CMS-mode regression-net active.

Also runtime-read:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/generator-result-{N}.md` — the kitchen-sink scenario author's latitudinal decisions on inline POMs, chain-split, environmental-omit-vs-skip. Chain 4.3 must align with these decisions.

The latitudinal decision baseline is **inline POMs** (no extraction), **no chain splits** (Chain 4.3 should be < 60s wall-clock), **author on both environments** (no environmental skips). Document these decisions in your generator handoff per the kitchen-sink template's "Latitudinal Decision Points" section.

## What this task does NOT do

- Does NOT modify any production plugin code (`site/web/app/plugins/`). The pa-8.5-2 fix is already in place; this task verifies the regression-net catches a *re-introduction* of the bug, not the bug itself.
- Does NOT modify the test-only mu-plugin.
- Does NOT touch existing chains (1, 2, 3, 4.1, 4.2, 5, 6) in either spec file. Chain 4.3 is a new sibling chain.
- Does NOT modify section YAMLs, post-type YAMLs, or the global.yaml fixture.
- Does NOT extract Page Object Models. Inline section-editor interaction patterns per Phase 7 precedent.
- Does NOT trigger or simulate the pa-8.5-2 regression. The regression is re-introduced separately by e2e-7.5-6's audit re-run via surgical Edit fallback to `src/lib/sectionsDataLayer.ts`.

## Coordination signal for downstream tasks

After this task lands:

- e2e-7.5-5 (SectionEditor warning investigation) inherits Chain 4.3 as another surface that may emit the warning during dispatch — useful for diagnosing the warning's source call site.
- e2e-7.5-6 (audit re-run) inherits Chain 4.3 as the React-mode regression-net for pa-8.5-2's TypeScript layer; combined with Chain 5.1's CMS-mode coverage, the kitchen-sink should now catch the regression on at least one chain (most likely Chain 4.3 since the audit re-introduces the TypeScript layer specifically).

Document the chain placement (post-Chain-4 / pre-Chain-5), the latitudinal decisions made, and the per-environment wall-clock measurements in your generator handoff so downstream tasks can rely on the new structure.

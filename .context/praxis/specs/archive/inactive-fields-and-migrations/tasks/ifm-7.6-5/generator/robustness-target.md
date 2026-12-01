# Robustness target — ifm-7.6-5

## The scenario

A real production post has `_wce_data` containing a section instance whose handle is `legacy-banner`. Six months ago the theme had `blocks/legacy-banner.yaml`. Today the theme has been updated and that yaml is gone — `legacy-banner` is no longer in the resolved post-type config tree.

What happens when an admin runs mass-migration preview against a handle that this post HAPPENS to also have? Or when the migration scope is `content-type` and this post is enumerated?

## What we expect (per the TS-side intentional-skip pattern)

The orphan instance is silently skipped. No crash. Not enumerated as a pending change. No warning, no error, no log entry surfaces in the user-facing flow.

The reconcile path (`reconcileFields`) handles the orphan separately — it surfaces in the InactiveFieldsPanel as expected. Mass-migration is not the right surface for orphan visibility.

## Outcomes to verify

### Outcome A — PHP already matches TS-side

`SectionDescent::collectSectionInstances` silently skips orphans (likely via a `if (!$matchingConfig) continue;` pattern). The REST preview handler doesn't enumerate orphans as pending changes. No crash. This is the expected and correct behaviour; ifm-7.6-5's deliverable is just the assertion that pins it.

### Outcome B — PHP crashes on orphans

A null-dereference, an undefined-array-key warning, or an uncaught exception when `$matchingConfig` is null/missing. The REST handler returns HTTP 500 with a PHP error in the response. Production fix needed: add defensive handle-lookup with explicit `continue`.

### Outcome C — PHP enumerates orphans as malformed pending changes

The walker doesn't crash but produces `PendingChange` entries with empty/null `templatePath`, missing `proposedValues`, or other weird shape. The mass-migration admin UI then shows confusing pending changes the user can't interact with meaningfully. Production fix needed: skip orphans before building PendingChange entries (mirror TS-side `if (!matchingConfig) continue;`).

## Verification sequence

1. Write the PHPUnit test for `SectionDescent::collectSectionInstances` against a config-and-orphan scenario. Run it. Observe.
2. Write the PHPUnit test for `RestController::handleMigrationsPreview` against a seeded post with orphan + configured instances. Run it. Observe.
3. Write the Playwright assertion (optional but recommended). Dispatch. Observe.
4. Categorise outcome (A/B/C).
5. Act:
   - Outcome A: tests stay as regression coverage; document the verified contract
   - Outcome B or C: fix `SectionDescent.php` and/or `RestController.php` for byte-symmetric behaviour with TS-side; tests stay as regression

## Seed data shape

A canonical orphan-bearing `_wce_data` for a tabs-shaped post type:

```json
{
  "values": {
    "page_tabs": {
      "content_tab": {
        "content": [
          {
            "id": "configured-1",
            "handle": "migrations-descent-section",
            "values": { "header": "Configured value" },
            "lostValues": {}
          },
          {
            "id": "orphan-1",
            "handle": "legacy-banner-removed",
            "values": { "old_field": "Orphan value" },
            "lostValues": {}
          }
        ]
      }
    }
  },
  "lostValues": {}
}
```

The post-type config (e.g., `wce_descent_test.yaml` from ifm-7.5-e2e-1) declares only `migrations-descent-section` in its `content.sections` array. The orphan `legacy-banner-removed` is NOT declared.

Section yamls: use the existing `migrations-descent-section.yaml` for the configured instance. NO yaml exists for `legacy-banner-removed` (that's the point — it's orphan).

## Why this matters beyond test coverage

The TS-side intentional-skip pattern is documented but the PHP-side equivalent is unverified at the contract level. If PHP diverges, real production sites with config-drift history will get crashes or confusing UI on the mass-migration page — and the divergence will only surface when an admin opens the page on a post-rich site with section turnover.

ifm-7.6-5 pins the contract before it can drift further. Outcome A is the best case (no fix needed); outcomes B and C are worth the iteration cost to land cleanly.

## Non-assertions

- Orphan VISIBILITY in admin (the InactiveFieldsPanel handles that; outside this task)
- TS-side migration walker correctness (already pinned by ifm-7.5-1's tests; verify the comment is still present but no new assertion needed)
- Cross-content-type-scope orphan handling (covered by ifm-6-1 + ifm-7.6-1; section-scope is the scope here)
- Index drift detection / repair (the "Rebuild index" button is a separate feature; ifm-7.6-5 just ensures preview is robust when the index is stale)

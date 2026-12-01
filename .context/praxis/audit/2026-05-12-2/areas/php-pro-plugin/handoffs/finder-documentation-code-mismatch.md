# Finder: php-pro-plugin / documentation-code-mismatch

Area: php-pro-plugin
Category: documentation-code-mismatch
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter. Cross-corpus comparison of documentation vs live code.

## Judgment pass

### RestController.php class docblock (routes list)

The class docblock documents 10 endpoints:
```
POST   /wce/v1/usage/rebuild
GET    /wce/v1/usage/sections-ranked
GET    /wce/v1/global-sections
GET    /wce/v1/global-sections/{id}
POST   /wce/v1/global-sections
PATCH  /wce/v1/global-sections/{id}
DELETE /wce/v1/global-sections/{id}
POST   /wce/v1/global-sections/resolve
GET    /wce/v1/global-sections/{id}/usage
GET    /wce/v1/sections/{handle}/usage
```

Verified against `register_rest_route` calls in the file: all 10 routes are registered with matching paths and methods. ✓

The docblock also documents permission callbacks and the "does NOT introduce a wce-pro/v1 parallel namespace" note — verified correct (namespace used is `wce/v1`). ✓

### GlobalSectionsRepository.php class docblock

The class docblock describes:
- JSON handling: `wp_json_encode + wp_slash` in, `json_decode(wp_unslash(...), true)` out.
- Timestamp: `current_time('mysql', true)` for UTC.
- Corrupt JSON returns null for section_data.

Verified against the `list()` method implementation — JSON decode path at lines ~95-100: `json_decode(wp_unslash($row['section_data']), true)`. ✓

The docblock's `@return` array shape for `list()` (lines 46-61) matches the actual `$wpdb->get_results()` query's returned columns. ✓

### GlobalSectionsTableContract.php and UsageTableContract.php

Both class docblocks accurately describe: "Registration is descriptive — records the table's existence for ExtensionRegistry." ✓ 
`get_handle()` return values match the table handles referenced in Bootstrap.php and RestController.php. ✓

No documentation-code mismatches found.

```yaml
findings: []
notes: >
  Verified RestController.php route list (10 endpoints documented vs 10
  registered — match), GlobalSectionsRepository.php docblock (JSON
  handling and @return shape accurate), GlobalSectionsTableContract and
  UsageTableContract (registration-descriptive docblocks accurate).
  No stale route documentation, no mismatched interface descriptions.
```

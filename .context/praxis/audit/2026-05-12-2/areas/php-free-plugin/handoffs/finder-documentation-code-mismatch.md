# Finder: php-free-plugin / documentation-code-mismatch

Area: php-free-plugin
Category: documentation-code-mismatch
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter. Cross-corpus comparison of documentation vs live code.

## Judgment pass

### RestController.php class docblock
```
Registers three clipboard endpoints on the rest_api_init action:
  GET    /wce/v1/clipboard
  POST   /wce/v1/clipboard
  DELETE /wce/v1/clipboard/(?P<id>\d+)
```
Verified against `register_rest_route` calls at lines 41, 49, 80: exactly three routes registered matching the documented paths and methods. ✓ Accurate.

The docblock also notes: "Future resource groups (global sections, rebuild) can be added as additional register_rest_route calls in this method." This is a future-intent note, not a current-state claim — not flagged per catalogue.

### RestController.php method @return PHPDoc
- `handleGet`: `@return \WP_REST_Response|\WP_Error 200 with array of row objects.`
  Verified: method returns `new \WP_REST_Response($rows, 200)` on success and `\WP_Error` on RuntimeException. ✓
- `handlePost`: `@return \WP_REST_Response|\WP_Error 201 with full row on success; 500 on repository failure.`
  Verified: returns `new \WP_REST_Response($new_row, 201)` on success, `\WP_Error` with status 500 on RuntimeException. ✓
- `handleDelete`: `@return \WP_REST_Response|\WP_Error 204 No Content on success; 404 if not found.`
  Verified: returns `new \WP_REST_Response(null, 204)` on success. ✓

### ConfigTransformer.php docblock
```
Two public methods:
 - editorToConfig($editorJson, $configType): editor JSON array → YAML config array
 - configToEditor($configArray, $configType): YAML config array → editor JSON array
```
Verified: both methods exist with matching signatures. ✓

### ConfigLoader.php
No class-level docblock. Method-level docblocks reviewed — accurate relative to implementations.

No documentation-code mismatches found.

```yaml
findings: []
notes: >
  Reviewed RestController.php class docblock (route list), all @return
  PHPDoc annotations, and ConfigTransformer.php class docblock.
  All documented claims verified against live code:
  - Route list matches register_rest_route calls exactly
  - @return PHPDoc matches actual return types and HTTP status codes
  - ConfigTransformer two-method description matches exported API
  No mismatches found. No stale setup instructions, version-skewed prose,
  or mismatched interface documentation in this area.
```

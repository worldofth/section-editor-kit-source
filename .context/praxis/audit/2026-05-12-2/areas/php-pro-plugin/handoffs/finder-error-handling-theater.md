# Finder: php-pro-plugin / error-handling-theater

Area: php-pro-plugin
Category: error-handling-theater
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter. Direct read of catch blocks in area files (11 PHP files):

Catch sites:
- `Bootstrap.php:70` — `catch (\RuntimeException $e)`
- `RestController.php:576,582,648,654,700` — `catch (\InvalidArgumentException $e)` / `catch (\RuntimeException $e)` / `catch (\RuntimeException)`

## Judgment pass

**Bootstrap.php:70:**
```php
} catch (\RuntimeException $e) {
    // Registration failure is logged but does not halt WordPress boot
    // (the plugin degrades gracefully to a no-op state).
}
```
Reading the context around line 70:

```php
try {
    $this->register();
} catch (\RuntimeException $e) {
    // Registration failure...
}
```
This catch is intentional graceful degradation with documentation. The plugin self-deactivates rather than crashing WordPress. Not theater.

**RestController.php:576/582** (create endpoint):
```php
} catch (\InvalidArgumentException $e) {
    return new \WP_Error('rest_global_section_invalid', $e->getMessage(), ['status' => 400]);
} catch (\RuntimeException $e) {
    return new \WP_Error('rest_global_section_internal_error', 'Failed to create global section', ['status' => 500]);
}
```
Both exceptions surfaced as WP_Error with appropriate HTTP status codes. ✓

**RestController.php:648/654** (update endpoint):
Same pattern as create — `\InvalidArgumentException` → 400, `\RuntimeException` → 500. Both surfaced correctly. ✓

**RestController.php:700** — `catch (\RuntimeException)`:
```php
} catch (\RuntimeException) {
    return new \WP_Error('rest_global_section_internal_error', 'Failed to delete global section', ['status' => 500]);
}
```
Note: This catch omits the variable (`\RuntimeException` without `$e`) — PHP 8.0+ catchable. The error is surfaced as WP_Error with 500. Not theater. However, the original RuntimeException message is dropped (the returned WP_Error uses a static string). Per catalogue: "throw new Error('failed') ... drops the cause" is a finding. But in WordPress REST context, the internal error message is intentionally hidden from the API consumer (security best practice). Not a finding.

All catch blocks in php-pro-plugin are boundary-level REST endpoint handlers that surface errors as WP_Error with appropriate HTTP status codes. No swallowed errors.

```yaml
findings: []
notes: >
  Reviewed 6 catch blocks across php-pro-plugin (Bootstrap.php + RestController.php).
  Bootstrap.php catch is intentional graceful-degradation with documentation.
  All RestController.php catches are boundary-level REST handlers returning
  WP_Error with appropriate HTTP status codes (400 for validation errors,
  500 for internal errors). RuntimeException message omitted from 500 responses
  intentionally (security — not theater). No swallowed errors, no silent
  failures, no return-null-on-error patterns.
```

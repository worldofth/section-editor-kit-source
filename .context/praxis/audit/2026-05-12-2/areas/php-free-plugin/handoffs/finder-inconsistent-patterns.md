# Finder: php-free-plugin / inconsistent-patterns

Area: php-free-plugin
Category: inconsistent-patterns
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Error-handling sites:**
Multiple catch blocks in RestController.php, ConfigLoader.php, ConfigFileManager.php, PreviewController.php, AdminPages.php, MetaBox.php, ConfigFormHandler.php.

**Naming-convention sites:**
No get*/fetch*/load* prefix inconsistencies found via rg across PHP public methods in the area.

## Judgment pass

### Group 1: REST endpoint error responses
RestController.php consistently uses `return new \WP_Error(...)` with appropriate status codes (500 for internal errors). PreviewController.php also returns `\WP_Error` at the REST boundary. Consistent pattern.

### Group 2: YAML parse handling
ConfigLoader.php and ConfigFileManager.php both use `catch (ParseException $e)` for YAML parse errors. ConfigFileManager throws up to ConfigLoader in some paths, ConfigLoader handles at a higher level in others. Both use structured exception types — consistent.

### Group 3: Admin action handlers (AdminPages.php)
AdminPages.php catches both `\Exception` (broad) and `\RuntimeException` (specific) at different locations. Lines 279/373 use `\RuntimeException`; lines 673/686 use `\Exception`. These are at admin form-action boundaries. The inconsistency between broad `\Exception` and narrower `\RuntimeException` is real but minor — both ultimately display error notices to the admin user.

This inconsistency is not a finding under the catalogue's judgment criteria: the two catch sites handle structurally different error types (YAML parse vs repository operations). Per catalogue Do NOT flag: "genuinely different concerns with superficially similar structure."

```yaml
findings: []
notes: >
  Pre-filter grouped error-handling sites by equivalent context.
  REST boundary handlers consistently use WP_Error returns.
  YAML parse handlers consistently catch ParseException.
  AdminPages.php catches both \Exception and \RuntimeException at different
  boundaries — the two catch types handle structurally different errors
  (form-action validation vs YAML parse) so this is not an inter-file
  inconsistency finding. No naming-convention violations found.
```

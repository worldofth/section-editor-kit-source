# Finder: php-pro-plugin / inconsistent-patterns

Area: php-pro-plugin
Category: inconsistent-patterns
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter results

**Error-handling sites:**
- `Bootstrap.php:70` — `catch (\RuntimeException $e)`
- `RestController.php:576,582,648,654,700` — mixed `\InvalidArgumentException` and `\RuntimeException`

**Naming-convention sites:**
- Public methods in GlobalSectionsRepository: `list()`, `find()`, `create()`, `update()`, `delete()`
- Public methods in UsageIndexer: `rebuild()`, `extractSections()`

## Judgment pass

### Group 1: REST endpoint error handling
RestController.php handles `\InvalidArgumentException` → 400 and `\RuntimeException` → 500 consistently across create (lines 576-582) and update (lines 648-654) endpoints. The delete endpoint (line 700) catches only `\RuntimeException` (no `\InvalidArgumentException`) — because delete takes only an `id` string and a `confirm` bool, which are simpler inputs with no multi-field validation. This pattern divergence is justified by the different complexity of the operations (not equivalent context). Not a finding.

### Group 2: Repository method naming
`GlobalSectionsRepository` uses lowercase single-word CRUD verbs: `list`, `find`, `create`, `update`, `delete`. This is consistent across all public methods in the file.

No inter-file inconsistency in equivalent-context groups.

```yaml
findings: []
notes: >
  Pre-filter grouped error-handling sites and naming-convention sites.
  REST endpoint error handlers follow consistent \InvalidArgumentException→400
  and \RuntimeException→500 pattern; the delete endpoint's simpler input
  set justifies omitting InvalidArgumentException (not equivalent context).
  Repository method naming is consistent CRUD verbs throughout.
  No inter-file inconsistency found.
```

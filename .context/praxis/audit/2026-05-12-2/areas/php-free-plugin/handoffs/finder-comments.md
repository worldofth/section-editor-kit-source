# Finder: php-free-plugin / comments

Area: php-free-plugin
Category: comments
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter. Sampled inline comments in high-churn files: RestController.php, ConfigTransformer.php, ConfigLoader.php.

## Judgment pass

**RestController.php:36** — block comment on `register()`:
> "All three clipboard routes are registered here. Future resource groups (global sections, rebuild) can be added as additional register_rest_route calls in this method."

The "future resource groups" part mentions "global sections, rebuild" — these routes ARE registered in the pro plugin's RestController (not here), so the comment is accurate: they were NOT added here. This is a forward-looking note, not a stale claim. ✓

**RestController.php:141-148** (after handleGet):
> "Fetch the full row fresh from the repository for a single-round-trip response."
Verified: the implementation fetches via `$this->repository->list_for_user($user_id)` and filters. ✓

**ConfigTransformer.php:13-14**:
> "Each field type has its own purpose-built form in configs/field-types/{type}.yaml. These forms use direct handles..."
Verified: the configs/field-types/ directory contains YAML files per field type. ✓

**ConfigTransformer.php:48-49**:
> "Content-type top-level scalars: preview and previewDebounce."
Verified: the implementation reads both `preview` and `previewDebounce` in the content-type branch. ✓

No stale, redundant, or misaligned comments found in the sampled PHP files.

```yaml
findings: []
notes: >
  Sampled inline comments in RestController.php, ConfigTransformer.php,
  and ConfigLoader.php. All sampled comments accurately describe the
  current code behavior. The "future resource groups" comment in
  RestController.php is a forward-looking note (not a current-state claim)
  and is not flagged per catalogue. No stale, redundant, or misaligned
  comments found.
```

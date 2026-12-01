# Finder: php-pro-plugin / comments

Area: php-pro-plugin
Category: comments
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter. Sampled inline comments in primary files: GlobalSectionsRepository.php, Bootstrap.php.

## Judgment pass

**GlobalSectionsRepository.php:12-13:**
> "Every dynamic-value query uses $wpdb->prepare with %s placeholders or passes a format array to $wpdb->insert / $wpdb->update."
Verified against the `list()` and `find()` methods — both use `$wpdb->prepare`. ✓

**GlobalSectionsRepository.php:18-23:**
> "JSON handling mirrors WCE\ClipboardRepository: Encoding: wp_json_encode + wp_slash on the way in. Decoding: json_decode(wp_unslash(...), true) on the way out. Corrupt JSON returns null for section_data rather than throwing."
Verified against actual `list()` implementation — the JSON decode path confirms this behavior. ✓

**GlobalSectionsRepository.php:24-28 (timestamp comment):**
> "Timestamps: created_at and updated_at are stored as UTC DATETIME values via current_time('mysql', true). The 'true' second argument is critical — it returns UTC rather than site-local time."
Verified: `create()` method uses `current_time('mysql', true)`. ✓

**Bootstrap.php (no inline comments beyond method calls)**
Class-level docblock explains the plugin's registration pattern. Accurate.

No stale, redundant, or misaligned comments found.

```yaml
findings: []
notes: >
  Sampled inline comments in GlobalSectionsRepository.php (primary data
  access file). All comments verified against implementations:
  - wpdb->prepare discipline matches actual query code
  - JSON handling description matches encode/decode paths
  - Timestamp UTC comment matches current_time('mysql', true) usage
  No stale, redundant, or misaligned comments found.
```

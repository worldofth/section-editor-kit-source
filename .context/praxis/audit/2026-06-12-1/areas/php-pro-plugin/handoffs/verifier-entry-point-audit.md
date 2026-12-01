# Verifier Handoff: entry-point-audit — php-pro-plugin

audit: 2026-06-12-1
area: php-pro-plugin
category: entry-point-audit
verifier_agent: claude-sonnet-4-6
date: 2026-06-12

---

## Header

- **Audit date**: 2026-06-12
- **Author**: verifier agent (claude-sonnet-4-6), audit-pipeline Phase 4
- **Working tree at start**: clean — source code is strictly read-only for this dispatch
- **Target area path**: `site/web/app/plugins/wp-component-editor-pro/` (excluding `dist/`)
- **Category**: `entry-point-audit`
- **Finder handoff**: `.context/praxis/audit/2026-06-12-1/areas/php-pro-plugin/handoffs/finder-entry-point-audit.md`
- **Findings carried forward**: 3 of 3 (0 contradicted)

---

## Summary

| Status       | Count |
|--------------|-------|
| verified     | 3     |
| uncertain    | 0     |
| contradicted | 0     |
| **Total**    | **3** |

All three findings from the finder pass are verified. Cited code snippets match the live file exactly at the cited locations. No deterministic pre-filter exists for this category (`none` declared in the catalogue entry). No coverage gaps identified.

---

## Findings

```yaml
findings:

  - finding_id: php-pro-plugin-entry-point-audit-1
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "320-324"
    category: entry-point-audit
    severity: high
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        # Route registration (lines 320-324) — post_id arg lacks minimum:
        'post_id' => [
            'required'          => true,
            'type'              => 'integer',
            'sanitize_callback' => 'absint',
        ],

        # Handler body (line 1854):
        $postId = (int) $request->get_param('post_id');

        # Contrast — rebuild route's batch_size has minimum + maximum (lines 185-189):
        'batch_size' => [
            'required'          => false,
            'type'              => 'integer',
            'default'           => 25,
            'minimum'           => 1,
            'maximum'           => 200,
            'sanitize_callback' => 'absint',
            'validate_callback' => 'rest_validate_request_arg',
        ],
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1852-1880 (handleMigrationsApply body)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1872-1879 (readPostEditorData null path returns 404)"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test covering post_id <= 0"
    what: "The `post_id` arg on POST /wce/v1/migrations/apply has no `minimum: 1` constraint, and `absint` silently coerces negative values to positive ones."
    why: "A `post_id: 0` passes REST arg validation, calls `get_post_meta(0, '_wce_data', true)`, and returns a 404 — incidentally safe but the boundary contract does not enforce the positive-integer precondition. More critically, `post_id: -5` is coerced by `absint` to `5`, silently targeting a real post (ID 5) when the caller intended no post or an invalid ID — this is an input substitution risk on a write endpoint that calls `update_post_meta` and `wp_save_post_revision`."
    suggested_direction: "Add `'minimum' => 1` to the `post_id` arg declaration, mirroring the pattern already used for `batch_size` and `offset` on the rebuild route."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Lines 320-324 of the live file match the cited snippet exactly — the `post_id` arg declaration has `required`, `type`, and `sanitize_callback` but no `minimum` key. The handler at line 1854 applies `(int)` cast to the already-absint-sanitised value with no positive-integer guard. The `batch_size` contrast at lines 181-189 confirms the pattern exists elsewhere and is simply absent from this arg. The absint coercion behaviour (negative input → positive output) is a PHP standard-library property, not a speculative claim."

  - finding_id: php-pro-plugin-entry-point-audit-2
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "319-354"
    category: entry-point-audit
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        # Route args declaration (lines 319-354) — section_path is ABSENT:
        'args' => [
            'post_id'        => [ 'required' => true, 'type' => 'integer', 'sanitize_callback' => 'absint' ],
            'rule'           => [ 'required' => true, 'type' => 'object', 'validate_callback' => ... ],
            'scope'          => [ 'required' => true, 'type' => 'string', 'validate_callback' => $validateScope ],
            'value_override' => [ 'required' => false ],
            # section_path is NOT declared here
        ],

        # Handler reads section_path (lines 1857-1858):
        $sectionPath  = $request->get_param('section_path');
        $targetPath   = is_array($sectionPath) ? array_values($sectionPath) : null;

        # Handler docblock (line 1838) names section_path as a parameter:
        #   section_path (array, optional — ifm-7.5-review M3)
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1838-1848 (handler docblock names section_path)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1919-1939 (section_path used for instance filtering)"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test covering section_path type validation"
    what: "The `section_path` parameter is read and used by `handleMigrationsApply` but is not declared in the route's `args` schema, leaving it unvalidated and undocumented at the REST boundary."
    why: "Without an `args` declaration, WordPress REST does not validate the type or sanitize `section_path`; a caller passing a non-array (e.g., a string or an integer) receives `null` from the `is_array()` check — this is incidentally safe because `null` falls through to the all-instances path — but an array with non-scalar elements (e.g., nested objects) flows directly into `array_values()` and then into path comparison logic at `pathsEqual()` with no guard. The parameter also does not appear in schema introspection (OPTIONS), making it invisible to API consumers."
    suggested_direction: "Add `section_path` to the route's `args` with `'required' => false, 'type' => 'array'` and a `validate_callback` asserting each element is a string or integer, mirroring how `ids` is declared on the resolve route (lines 484-498)."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "The args block at lines 319-354 was read in full: it contains `post_id`, `rule`, `scope`, and `value_override` — `section_path` is absent. The handler at lines 1857-1858 reads `section_path` via `get_param` and uses it at lines 1919-1939 for instance filtering. The docblock at lines 1836-1845 names `section_path (array, optional — ifm-7.5-review M3)` as a request body parameter. The gap between the documented/used parameter and its absence from the args schema is confirmed."

  - finding_id: php-pro-plugin-entry-point-audit-3
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "293-312"
    category: entry-point-audit
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        # Route args for /migrations/preview (lines 298-312):
        'args' => [
            'section'      => [
                'required'          => false,
                'type'              => 'string',
                'sanitize_callback' => 'sanitize_text_field',
                'validate_callback' => $validateHandle,
            ],
            'content-type' => [
                'required'          => false,
                'type'              => 'string',
                'sanitize_callback' => 'sanitize_text_field',
                'validate_callback' => $validateHandle,
            ],
        ],

        # Handler enforces mutual-exclusion in body (lines 1565-1579):
        if ($hasSectionParam && $hasContentTypeParam) {
            return new \WP_Error('rest_migrations_ambiguous_scope', ...400);
        }
        if (!$hasSectionParam && !$hasContentTypeParam) {
            return new \WP_Error('rest_migrations_missing_scope', ...400);
        }
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1539-1555 (handler docblock — says 'either... or...' but not 'exactly one')"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test covering both-provided or neither-provided paths"
    what: "The precondition 'exactly one of section or content-type must be provided' on GET /wce/v1/migrations/preview is enforced in the handler body but not documented at the REST args schema level."
    why: "Both params are declared `required: false`, which correctly reflects that neither is individually required; however, the cross-param mutual-exclusion constraint is invisible to schema introspection and untested. The handler does return a 400 WP_Error for both violation cases, so there is no crash or silent misbehaviour — but the schema contract is incomplete for external callers relying on the OPTIONS response to understand valid invocations."
    suggested_direction: "Add an inline comment to the args declaration documenting the mutual-exclusion precondition, and add tests covering the both-provided and neither-provided 400 paths."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Lines 293-312 match the cited snippet exactly: both `section` and `content-type` are declared `required: false` with no cross-param constraint annotation. The handler body at lines 1561-1579 enforces the mutual-exclusion with two WP_Error returns and an inline comment reading 'Exactly one of section / content-type must be present.' The method docblock at line 1542 reads 'Accepts either ?section=<handle> or ?content-type=<handle>' — ambiguous (does not say 'exactly one, not both'). The constraint is runtime-enforced but not schema-documented, confirming the finder's claim. Confidence remains medium per finder because the behavioural impact is low (400 errors are returned correctly)."
```

---

## Coverage gaps

No coverage gaps. The deterministic pre-filter for this category is `none` (per catalogue entry). Manual enumeration was not re-performed by the verifier — that is the finder's responsibility. The verifier's scope is limited to confirming the finder's three cited findings against the live source.

---

## Git status confirmation

Source code is strictly read-only for this dispatch. Only the two named deliverable files (verifier handoff and process reflection) are written. The working tree remains clean except for the new handoff files in `.context/praxis/audit/2026-06-12-1/areas/php-pro-plugin/handoffs/`.

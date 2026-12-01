# Verifier Handoff: entry-point-audit — php-pro-plugin

audit: 2026-06-11-1
area: php-pro-plugin
category: entry-point-audit
verifier_agent: claude-sonnet-4-6
date: 2026-06-11

---

## Verification Summary

Pre-filter: `none` — no deterministic command to re-run. Verification was performed by reading the cited source locations (±10 lines of context) and confirming each finding's `cited_code` and `what` claim against the live file.

Finder findings: 3
Verified: 3
Uncertain: 0
Contradicted: 0 (dropped)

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
        # Route registration (line 320-324):
        'post_id' => [
            'required'          => true,
            'type'              => 'integer',
            'sanitize_callback' => 'absint',
        ],

        # Handler body (line 1854):
        $postId = (int) $request->get_param('post_id');

        # Contrast: rebuild route's batch_size arg has minimum + maximum (line 185-189):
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
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for post_id <= 0"
    what: "The `post_id` arg on POST /wce/v1/migrations/apply has no `minimum: 1` constraint, and `absint` silently coerces negative values to positive ones."
    why: "A `post_id: 0` passes REST arg validation, calls `get_post_meta(0, '_wce_data', true)`, and returns a 404 — incidentally safe but the boundary contract does not enforce the positive-integer precondition. More critically, `post_id: -5` is coerced by `absint` to `5`, silently targeting a real post (ID 5) when the caller intended no post or an invalid ID — this is an input substitution risk on a write endpoint that calls `update_post_meta` and `wp_save_post_revision`."
    suggested_direction: "Add `'minimum' => 1` to the `post_id` arg declaration, mirroring the pattern already used for `batch_size` and `offset` on the rebuild route."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file at lines 319-354 confirms the `post_id` arg lacks `minimum: 1`; the `batch_size` contrast at lines 181-189 is present exactly as cited; handler body at line 1854 confirms the `(int)` cast without further range guard; the `absint` silent-coercion risk is structurally accurate."

  - finding_id: php-pro-plugin-entry-point-audit-2
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "319-354"
    category: entry-point-audit
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        # Route args declaration (line 319-354) — section_path is ABSENT:
        'args' => [
            'post_id'        => [ ... ],
            'rule'           => [ ... ],
            'scope'          => [ ... ],
            'value_override' => [ 'required' => false ],
            # section_path is NOT declared here
        ],

        # Handler reads section_path (line 1857-1858):
        $sectionPath  = $request->get_param('section_path');
        $targetPath   = is_array($sectionPath) ? array_values($sectionPath) : null;
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1838-1848 (handler docblock mentions section_path)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1919-1939 (section_path used for instance filtering)"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for section_path type validation"
    what: "The `section_path` parameter is read and used by `handleMigrationsApply` but is not declared in the route's `args` schema, leaving it unvalidated and undocumented at the REST boundary."
    why: "Without an `args` declaration, WordPress REST does not validate the type or sanitize `section_path`; a caller passing a non-array (e.g., a string or an integer) receives `null` from `is_array()` check — this is incidentally safe because `null` falls through to the all-instances path — but an array with non-scalar elements (e.g., nested objects) flows directly into `array_values()` and then into path comparison logic at `pathsEqual()` with no guard. The parameter also does not appear in the schema introspection (OPTIONS), making it invisible to API consumers."
    suggested_direction: "Add `section_path` to the route's `args` with `'required' => false, 'type' => 'array'` and a `validate_callback` asserting each element is a string or integer, mirroring how `ids` is declared on the resolve route."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file at lines 319-354 confirms `section_path` is absent from the args declaration (only `post_id`, `rule`, `scope`, `value_override` present); handler docblock at line 1838 names `section_path` as a parameter; handler reads it at line 1857 and uses it for instance filtering at lines 1919-1939; the `ids` comparison on the resolve route (lines 484-498) is accurate."

  - finding_id: php-pro-plugin-entry-point-audit-3
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "293-312"
    category: entry-point-audit
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        # Route args for /migrations/preview (line 298-312):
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

        # Handler enforces mutual-exclusion in body (line 1565-1579):
        if ($hasSectionParam && $hasContentTypeParam) {
            return new \WP_Error('rest_migrations_ambiguous_scope', ...400);
        }
        if (!$hasSectionParam && !$hasContentTypeParam) {
            return new \WP_Error('rest_migrations_missing_scope', ...400);
        }
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1539-1555 (handler docblock — says 'either... or...' but not 'exactly one')"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for both-provided or neither-provided path"
    what: "The precondition 'exactly one of section or content-type must be provided' on GET /wce/v1/migrations/preview is enforced in the handler body but not declared at the REST args schema level."
    why: "Both params are declared `required: false`, which correctly reflects that neither is individually required; however, the cross-param constraint (exactly one) is invisible to schema introspection and not tested. The handler does return a 400 WP_Error for both violation cases, so there is no crash or silent misbehaviour — but the schema contract is incomplete for external callers relying on the OPTIONS response to understand valid invocations."
    suggested_direction: "Add an inline comment to the args declaration noting the mutual-exclusion precondition, and add a test covering the both-provided and neither-provided 400 paths."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live file at lines 293-312 confirms both `section` and `content-type` are declared `required: false` with no cross-param constraint; handler body at lines 1565-1579 confirms both WP_Error branches exist and correctly enforce mutual-exclusion at runtime; severity low and confidence medium are appropriate given the handler does catch both bad-input paths."
```

---

## Coverage Gaps

No deterministic pre-filter for this category; coverage-gap analysis is based on the finder's enumeration scope versus the handler list the finder itself recorded.

The finder's enumerated entry-point list was comprehensive against the declared scope. No candidates were identified that the finder reviewed and silently omitted from consideration. The finder's "Entries NOT flagged" section accounts for all major surfaces (Bootstrap::onRegister, activation callbacks, AdminPages render callbacks, UsageIndexer, all other REST handlers, AssetLoader) with documented rationale for each exclusion.

No coverage gaps to flag.

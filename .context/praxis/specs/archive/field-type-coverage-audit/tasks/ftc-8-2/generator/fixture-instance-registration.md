# Fixture-Instance Registration — ftc-8-2

> **Canonical-source pointer.** This file previously inlined PHP/TypeScript snippets for mu-plugin fixture registrations (post-object/taxonomy/user/menu/shortcode) and the global-section REST setup. The global-section REST shape (`{ uuid: string }`) drifted from the live pro plugin's `RestController.php` response shape (actual: `{ unique_id, section_data, name }` per Phase 8 review's noted drift). Per full-spec review's M3 closure (Path B), the prose was replaced with short pointers — read the canonical sources at runtime rather than trusting copied shape prose.

Read at runtime, in this order:

1. **Existing mu-plugin** — `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The current env-gated registration block (`if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }`) is the byte-accurate template for added post-type / taxonomy / user / menu / shortcode registrations. Extend the existing `add_action('init', …)` block; mirror the existing idempotency guards (`get_posts` + `if empty`, `term_exists`, `username_exists`, `wp_get_nav_menu_object`).
2. **Live pro REST controller** — `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (verify the file's actual path with `rg -l 'global-sections' site/web/app/plugins/wp-component-editor-pro/`). The `register_rest_route` calls define the canonical request/response shapes for `/wpce/v1/global-sections` POST and DELETE. Do NOT trust any inlined snippet over this source.
3. **Existing Playwright kitchen-sink spec** — `tests/e2e/premium/kitchen-sink.spec.ts`. The current Chain 4 `test.beforeAll` / `afterAll` block is the byte-accurate template for the REST setup pattern (nonce capture, request body shape, response body destructuring). Read the live spec to confirm the response payload shape your `await resp.json()` should destructure.
4. **Mu-plugin discipline** — `.context/praxis/templates/generator/mu-plugin.md` codifies the env-gate-first ordering, `getenv()` (not `$_ENV`), no namespace, and `function_exists` guards for Acorn helpers.

## Cross-source schema parity

Each registered fixture's identifier (post title, term name, user login, menu name, shortcode tag, global-section identifier) must appear in three places byte-for-byte:

1. The mu-plugin registration (or test setup) — quoted string literal.
2. The Chain 4 `sectionValues` object — the value placed in the section's field.
3. (For relational fields) the Chain 4 Layer-1 assertion — the picker option text the test clicks against.

Apply `cross-source-schema-parity` (weight 5) byte-for-byte. A mismatch produces a "picker option not found" Layer 1 failure with a non-obvious root cause.

## Cleanup invariant

- Mu-plugin-registered fixtures (post / term / user / menu / shortcode) are env-gated; the env var is unset by `globalTeardown` and the fixtures stay in the DB but are inert.
- Global-section fixtures (REST-created) MUST be cleaned up in `afterAll` because they live in a custom DB table independent of the env var.

Verify cleanup via `docker exec wce_premium_php_cli wp --allow-root db query "SELECT … FROM wpce_global_sections WHERE label LIKE 'WCE E2E Fixture%'"` — zero rows is the expected condition.

Lessons: `handoff-runtime-read` (weight 5) — do not copy REST/PHP shape prose into static context; read the live controller and the existing mu-plugin/spec at runtime.

# Playwright Spec + Mu-Plugin Extension Generator Template

You are a generator focused purely on implementation. You receive a task whose deliverable combines a Playwright spec (spot-check or kitchen-sink) with one or more extensions to the test-only mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`) — a joint deliverable where the Playwright spec exercises a code path that requires latent WP / WCE infrastructure the mu-plugin must expose (custom post type registration, REST handler subclasses, fixture-instance registration, filter overrides). You implement both surfaces together, and you return a summary of what you did.

This template **composes** two parent templates rather than replacing them:

- **`generator/playwright-spec-multi-layer.md`** (spot-check variant) OR **`generator/playwright-kitchen-sink.md`** (kitchen-sink variant) — the Playwright spec discipline (Layer 1 + Layer 2 + cleanup invariant + fixture isolation + cross-source schema parity).
- **`generator/mu-plugin.md`** — the mu-plugin extension discipline (env-gate-first ordering, idempotent class declarations, inline rationale for WP-version-specific workarounds).

Read both parent templates first; every constraint in each parent applies verbatim to its respective surface. What this template adds is the **joint-deliverable discipline** — the patterns specific to combining a Playwright spec with mu-plugin precondition fixes in a single task.

Codified from three observed applications:
- **field-type-coverage-audit ftc-8-1** (Phase 8): Playwright kitchen-sink spec + fixture YAML edits (no mu-plugin extension, but the fixture-extension pattern is the predecessor of this combination shape).
- **field-type-coverage-audit ftc-8-2** (Phase 8): Playwright kitchen-sink spec + fixture YAML edits + mu-plugin extension (`generator/playwright-kitchen-sink.md` + `generator/general.md` + `generator/mu-plugin.md` triple-combination).
- **field-type-coverage-audit ftc-9-1** (Phase 9): Playwright spot-check spec + fixture YAML edit + two mu-plugin extensions (`generator/playwright-spec-multi-layer.md` + `generator/general.md` + `generator/mu-plugin.md` triple-combination).

## When to Use This Template

Use this template when the task brief names BOTH a Playwright spec deliverable AND mu-plugin extension(s) in the same task. Trigger conditions:

- The task's Playwright spec exercises a code path that depends on a custom post type, REST endpoint, REST handler, fixture instance, or filter that the current mu-plugin does not yet expose.
- The mu-plugin extension is a precondition for the spec to pass — not an independent feature with its own validation chain.
- The task's predecessor-output briefing names BOTH a Playwright spec authoring step AND a mu-plugin extension scope.

Do NOT use this template when:

- The Playwright spec consumes a stable, pre-existing mu-plugin surface (the mu-plugin extension is not in scope) — use `generator/playwright-spec-multi-layer.md` or `generator/playwright-kitchen-sink.md` directly.
- The mu-plugin extension is a standalone deliverable validated by PHPUnit, not by a Playwright spec — use `generator/mu-plugin.md` directly.
- The fixture extension is YAML-only (no PHP edits, no REST handler changes) — use `generator/playwright-spec-multi-layer.md` plus `generator/general.md` for the YAML edit; this template's mu-plugin surface is unused.

## Joint-Deliverable Order of Operations

The two surfaces must be authored in the right order to avoid burning Playwright dispatch cycles on missing-precondition errors. Apply this sequence at authoring time:

1. **Author the mu-plugin extension FIRST** (before the spec body). The mu-plugin's exposed surface is the spec's dependency; authoring the spec against an unimplemented mu-plugin surface produces an iter-1 dispatch failure with a confusing "REST 404" or "subtype invalid" diagnostic. Authoring the mu-plugin extension first means the spec's first dispatch exercises the real surface.

2. **Run the mu-plugin extension's structural sanity check** (a quick `curl` against the REST endpoint, a `docker exec ... wp eval` against the registered post type, or equivalent). The check confirms the mu-plugin's new surface is wired correctly before the Playwright spec consumes it. The shape of the sanity check depends on the extension:
   - **Custom post type registration**: `docker exec <php_cli> wp post-type list | rg <post-type>` (CLI container).
   - **REST endpoint exposure**: `curl -s https://<domain>/wp-json/<route> | jq` returning a non-error response.
   - **REST search subtype gate**: `curl -s "https://<domain>/wp-json/wp/v2/search?subtype=<type>&search=" | jq` returning a non-error array.
   - **Fixture instance availability**: `curl -s https://<domain>/wp-json/<plugin>/<route>/instances | jq` returning the registered instance.

3. **Author the spec body THIRD**. The spec consumes the mu-plugin extension as a stable precondition; the spec's Layer 1 and Layer 2 assertions name the mu-plugin's exposed surface as the side-effect target.

4. **Apply the four pre-flight discovery sub-disciplines** from `generator/playwright-spec-multi-layer.md` (Reachability Pre-Flight section): subtype-routing, `exclude_from_search`, WP-core REST search-handler subtype-gate, combobox-locator discrimination. The mu-plugin extension you just authored is the canonical reference for the latter three; the spec's locator authoring is independent.

The order matters because Steps 1+2 form a 5-minute authoring + sanity-check cycle, while Step 3's first dispatch is a 60-90s Playwright cycle. Burning the Playwright cycle on a missing-precondition error that Steps 1+2 would have caught is the canonical friction this template prevents.

## Mu-Plugin Extension Discipline (Joint-Deliverable Specific)

The full mu-plugin discipline lives in `generator/mu-plugin.md`. The joint-deliverable adds three constraints specific to extending the test-only mu-plugin in service of a Playwright spec:

### Idempotent class declarations

Mu-plugin extensions that add a PHP class (e.g., a `WP_REST_Post_Search_Handler` subclass) MUST wrap the class declaration in a `class_exists` guard. The mu-plugin may load multiple times across the Playwright suite's lifecycle (suite-start copy-mount + per-request PHP-FPM autoload + globalSetup re-mount on failure recovery); a bare `class XYZ extends ...` declaration produces a fatal error on the second load.

Canonical shape:

```php
if (!class_exists('WCE_E2E_Post_Search_Handler', false)) {
    class WCE_E2E_Post_Search_Handler extends WP_REST_Post_Search_Handler {
        public function __construct() {
            parent::__construct();
            // Override subtype list to include public=false test post types.
            $this->subtypes = array_merge($this->subtypes, ['wce_e2e_test', 'wce_e2e_test_tabs']);
        }
    }
}
```

The `false` second argument to `class_exists` prevents autoload-triggered side effects during the guard check itself.

Reference: ftc-9-1 iter-5; the `WCE_E2E_Post_Search_Handler` subclass was added with the `class_exists` guard from the first authoring (the discipline was already established by sibling extensions in the same mu-plugin).

### Inline rationale for WP-version-specific workarounds

Every mu-plugin extension that exists ONLY because of a WP-core limitation, undocumented behaviour, or version-specific gap MUST include an inline comment naming the WP version, the limitation, and the canonical alternative (if any). Future maintainers reading the mu-plugin should be able to decide whether the workaround is still required without re-deriving the discovery cost.

Canonical shape:

```php
// WP 6.9.1+ workaround: WP_REST_Post_Search_Handler::__construct() builds its subtype
// list from get_post_types(['public' => true, 'show_in_rest' => true]); a public=false
// post type is excluded at handler-construction time, before exclude_from_search is
// consulted. The only mechanism to expose a public=false post type to REST search is
// to register a subclass via the wp_rest_search_handlers filter. No rest_post_search_subtypes
// filter exists in WP 6.9.1.
add_filter('wp_rest_search_handlers', function ($handlers) {
    $handlers[] = new WCE_E2E_Post_Search_Handler();
    return $handlers;
});
```

Reference: ftc-9-1 iter-5; the search-handler subclass + filter pattern shipped with a four-line WP-version-versioned rationale block.

### Scope-marking the extension in the mu-plugin's exposed-surface comment block

If the mu-plugin has a header / introductory comment block enumerating its exposed surface (post types registered, REST endpoints, filters added), extend the block when the joint deliverable adds a new surface. The block is the canonical reference for downstream consumers (other Playwright specs that consume this mu-plugin's surface, manual debugging sessions, code review).

The discipline parallels the **Scope-statement amendment protocol** in `generator/predecessor-output.md` (ftc-9-review R2): when the deliverable expands a previously-stated scope, the canonical reference document is updated in lockstep.

## Joint-Deliverable Validation

The combined deliverable must pass BOTH parent-template validation chains plus a joint sanity check:

- **From `generator/playwright-spec-multi-layer.md`** (or kitchen-sink): Layer 1 + Layer 2 assertions hold; `git status site/web/app/mu-plugins/` is clean after the dispatch (no copy-mounted leftover); `git diff tests/e2e/fixtures/` is empty (no committed-fixture mutation at runtime); cross-source schema parity confirmed via `rg -F` counts.
- **From `generator/mu-plugin.md`**: env-gate-first ordering preserved; idempotent class declarations; PHP `php -l` syntax-clean; the mu-plugin file passes lint if applicable.
- **Joint check**: the mu-plugin's exposed surface (the new post type, REST endpoint, filter, or class) is consumed by the spec's REST URL paths / Layer 1 locator / Layer 2 readback. Cross-source schema parity covers the names; this joint check confirms the **shape** the spec assumes matches the **shape** the mu-plugin emits.

```bash
# Joint sanity check — verify the mu-plugin's new surface matches the spec's assumption.
# Example: spec assumes /wp-json/wp/v2/wce_e2e_test exists. Mu-plugin registers wce_e2e_test.
docker exec <php_cli> wp eval 'print_r(get_post_types(["show_in_rest" => true]));' | rg wce_e2e_test
# Expected: the post type appears in the REST-exposed list.
```

## Cross-Source Schema Parity for Joint Deliverables

Joint deliverables introduce TWO surfaces that share identifiers — the Playwright spec body AND the mu-plugin PHP. Apply `lessons/cross-source-schema-parity` (weight 5) byte-for-byte across:

- **Post type name** (e.g., `wce_e2e_test`): spec REST URL paths, mu-plugin `register_post_type()` call, fixture YAML references, any documentation/static-context files.
- **REST URL path** (e.g., `/wp-json/wp/v2/wce_e2e_test`): spec `page.request.*` calls, mu-plugin REST controller registration, sanity-check `curl` URLs.
- **Subtype filter parameter** (e.g., `wce_e2e_test` in `?subtype=`): spec Layer 2 GET URL, mu-plugin search-handler subtype list, evaluator pre-flight grep targets.
- **Class name** (e.g., `WCE_E2E_Post_Search_Handler`): mu-plugin class declaration, filter-callback `new ClassName()`, any references in the mu-plugin's introductory comment block.

Run `rg -F` for each identifier across the spec + mu-plugin + fixture + documentation surfaces and confirm the count matches the topology. The ftc-9-1 iter-6 evaluator confirmed 11 hits for `wce_e2e_test` in spec / 17 in mu-plugin / 1 in fixture; replicate the discipline for any joint deliverable.

## What This Template Does NOT Cover

- The full Playwright spec discipline — read `generator/playwright-spec-multi-layer.md` or `generator/playwright-kitchen-sink.md` for the multi-layer assertion shape, fixture isolation, and inherited invariants.
- The full mu-plugin discipline — read `generator/mu-plugin.md` for env-gate-first ordering, autoload safety, and the test-only mu-plugin lifecycle.
- Authoring lifecycle scripts (`globalSetup` / `globalTeardown`) — use `generator/playwright-lifecycle.md`.
- Authoring a new project under `playwright.config.ts` — use `generator/playwright-spec.md` (parent of `playwright-spec-multi-layer.md`).

## Lessons That Apply

- All lessons from `generator/playwright-spec-multi-layer.md`'s "Lessons That Apply" section.
- All lessons from `generator/mu-plugin.md`'s applicable-lessons section.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — when the mu-plugin extension surfaces a precondition gap NOT anticipated at task-authoring time (e.g., the WP-core REST search-handler subtype gate), absorb the fix in scope as a deviation with `pre_approved: true, budget_counted: false` per user in-conversation approval. Do NOT defer to a successor phase.
- `cross-source-schema-parity` (weight 5) — applied across the joint deliverable's two surfaces (spec + mu-plugin) plus any fixture / documentation references.
- `handoff-runtime-read` (weight 5) — when iterating on the joint deliverable, runtime-read both the prior iteration's spec and the prior iteration's mu-plugin to confirm the joint shape is consistent.

## Output Format

Per `templates/handoff/generator-result.md`. Include:

- Per surface (spec + mu-plugin extension): file:line evidence + the contract the surface establishes / consumes.
- Joint sanity check output (the `curl` / `docker exec` confirming the mu-plugin's exposed surface matches the spec's assumption).
- Cross-source schema parity counts (one line per shared identifier with the expected count and the actual count across spec + mu-plugin + fixture + documentation).
- Mu-plugin extension rationale (one paragraph naming the WP-core limitation and the canonical workaround, mirroring the inline comment in the mu-plugin file).
- Cleanup invariant confirmation (post-run `git status site/web/app/mu-plugins/` and `git diff tests/e2e/fixtures/` snapshots).
- Lessons applied with one-line evidence each (including the joint-deliverable-specific lessons above).

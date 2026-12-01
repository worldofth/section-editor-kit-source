# Generator Prompt — e2e-7.5-3: Globals Fixture Author + Chain 5.1 Premium Body + PHPUnit Compat Verification

You are a generator implementing the C1 closure from the Phase 7 review. The kitchen-sink's Chain 5 globals is currently a placeholder scope-skip in both spec files because `tests/e2e/fixtures/post-types/global.yaml` does not exist; the premium plugin's `getGlobalContentTypeConfig()` returns null, the Globals admin pages don't register during the kitchen-sink-premium project run, and pa-8.5-2's CMS-mode global-section regression class has no regression-net surface. Your job is three-layered and atomic: author the fixture, verify the existing premium PHPUnit suite is unaffected, and replace the premium spec's placeholder Chain 5.1 with a real save round-trip body.

Working directory: `/data/projects/wp-component-editor/`. All file operations and commands use this base.

## Read First

Before any work, read the static context file `generator/c1-finding-and-globals-fixture-shape.md` in this task folder. It contains:

- The C1 finding text (verbatim from `phase-7-review.md`)
- The production `site/web/app/themes/sage/config/post-types/global.yaml` shape (verbatim)
- The existing fixture `wce_e2e_test.yaml` shape for cross-source-schema-parity reference
- The required `tests/e2e/fixtures/post-types/global.yaml` deliverable (verbatim)
- The premium PHPUnit compatibility invariant and verification mechanics
- The Chain 5 current state in both spec files (free stays as scope-skip; premium replaces placeholder with real body)
- The canonical Chain 5.1 body shape with three layers (REST POST + REST GET readback + CMS-mode re-save round-trip)
- The runtime-read targets for predecessor handoffs
- The explicit out-of-scope list
- A required cross-source schema parity audit table for the handoff

**The notes file is the runbook.** Reading it first prevents wasted iterations on a wrong fixture shape, accidental premium PHPUnit regressions, scope creep into Chain 5.2/5.3, or modifying the free Chain 5 (which is correctly scope-skipped).

## Predecessor Output (Phase 7.5 dependencies: e2e-7.5-2)

This task depends on e2e-7.5-2 (mu-plugin view-finder singleton fix). Before starting, runtime-read e2e-7.5-2's generator handoff at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-2/handoffs/generator-result-{N}.md` (latest iteration) and confirm:

- The singleton-binding fix landed and Chain 4.2 Layer 3 now passes on both environments.
- The view.finder probe (`docker exec wce_premium_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'`) returns identical hashes on both environments.

If either assumption does not hold, surface as a finding and route back. The fragments-render reachability is needed for downstream Chain 4.3 work (e2e-7.5-4); without it, this task's Chain 5.1 still works (it doesn't render fragments) but the broader phase remains blocked.

Per the `handoff-runtime-read` lesson, also runtime-read these earlier handoffs because they define the fixture tree shape this task extends:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-2/handoffs/generator-result-{N}.md` (initial fixture tree author; the .wce.yml + sections/ + post-types/ structure)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-1/handoffs/generator-result-{N}.md` (kitchen-sink scenario author; the Chain 5 placeholder rationale and the broader chain shape this task replaces)

Use the structural-marker discipline (`test.describe('Chain 5 — Globals (premium)'`) to locate edit sites in the spec files, not hardcoded line numbers (line numbers may drift due to e2e-7.5-2's un-skip work landing before this task).

## Task

### Step 1 — Author the fixture

Create `tests/e2e/fixtures/post-types/global.yaml` with the exact shape from the static context file:

```yaml
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
```

Note the deliberate omissions:

- **No `preview:` key**: matches production global.yaml exactly. Globals don't preview.
- **No additional fields**: `getGlobalContentTypeConfig()` reads only the first sections-type field.

Cross-source-schema-parity discipline: production `global.yaml` has `fields[0].handle = "content"`, `type = "sections"`. The fixture must match these byte-for-byte. The section handle list differs (production uses production handles, fixture uses kitchen-sink handles) — that is the only intentional divergence.

### Step 2 — Verify Globals admin pages register

After authoring the fixture, verify the premium plugin's `getGlobalContentTypeConfig()` resolves it correctly:

```bash
docker exec wce_premium_php_cli wp eval 'putenv("WCE_E2E_FIXTURES=1"); echo class_exists("\\WCE\\Pro\\Admin\\GlobalsListPage") ? "registered" : "missing";'
```

The exact class name depends on the premium plugin's registration. Read the plugin's main file (`site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php`) or grep for `globalContentType` / `register_post_type.*wce_global` to find the class. The probe's purpose is to confirm the Globals admin pages activate when the fixture global.yaml is reachable.

If the probe fails (admin class not registered) despite the fixture file existing, root-cause via:

- Is the WCE_E2E_FIXTURES env var actually being read by the eval context? (`putenv` may not take effect for `getenv()` in all PHP setups; an alternative is running through `wp eval-file` with a wrapper script, or via the live FPM-served path.)
- Does the mu-plugin's `wpce/theme_directory` filter resolve the fixture path correctly? (`docker exec wce_premium_php_cli wp eval 'echo getenv("WCE_E2E_FIXTURES_PATH");'`).
- Does the fixture file's structural shape match production? (`diff -u site/web/app/themes/sage/config/post-types/global.yaml tests/e2e/fixtures/post-types/global.yaml` — handle/type/structural shape should match; only the section handle list differs.)

### Step 3 — Premium PHPUnit compatibility verification

Run `make test` and confirm both free + premium PHPUnit suites remain green:

```bash
cd /data/projects/wp-component-editor/ && make test 2>&1 | tail -50
```

Expected: both suites pass with the same test counts as pre-fixture (Phase 7 baseline: 543 PHP tests = 377 free + 166 premium green per A3's confirmation outcome). Any test count change or new failure is a hard finding.

If the premium suite produces unexpected failures, the most likely cause is a PHPUnit test or test-bootstrap path inadvertently consuming the fixture path. Investigate via:

```bash
rg -F "tests/e2e/fixtures" site/web/app/plugins/wp-component-editor-pro/tests/
rg -F "tests/e2e/fixtures" site/web/app/plugins/wp-component-editor/tests/
```

Either should return no hits. If they do, the task's correct response is NOT to modify the PHPUnit tests (out of scope) but to surface the leak as a finding.

The premium PHPUnit suite reads `site/web/app/themes/sage/config/post-types/global.yaml` (production) because PHPUnit doesn't set `WCE_E2E_FIXTURES=1` — the mu-plugin's filter is gated and inert. This is the load-bearing invariant.

### Step 4 — Locate and replace the premium Chain 5 placeholder

In `tests/e2e/premium/kitchen-sink.spec.ts`, locate the Chain 5 describe block by structural marker:

```typescript
test.describe('Chain 5 — Globals (premium)', () => {
```

The block currently contains a placeholder test (`5.1 globals chain requires global.yaml fixture (skip)`) that registers a scope-skip annotation and skips. Replace the entire describe block body with the canonical Chain 5.1 body from the static context file. The shape:

- `test.describe.configure({ mode: 'serial' })` — preserved.
- Per-chain `let createdPostId: number | null = null;` and `let nonce: string | null = null;` declarations.
- `test.beforeAll` reading the nonce from a wce-config admin page.
- `test.afterAll` deleting the created global via REST DELETE (best-effort; uses worker-scoped `request` per the kitchen-sink template).
- One `test('5.1 create-and-save single-section global (CMS-mode round-trip)', ...)` body with three layers:
  - Layer 1: REST POST creating the global with `_wce_data.content[0]` populated.
  - Layer 2a: REST GET readback verifying the section_data persisted.
  - Layer 2b: re-POST the read result verbatim (CMS-mode round-trip — the path pa-8.5-2 silently breaks), then GET again and verify data still preserved.

Layer 2b is the load-bearing regression-net for pa-8.5-2. Do not omit it. The static context file's "Chain 5.1 Premium body — required shape" section is the canonical reference; copy and adapt only the REST route slug if the premium plugin uses a non-`/wp-json/wp/v2/wce_global` namespace.

### Step 5 — Verify REST route slug

Before hardcoding the URL, verify the premium plugin's REST registration:

```bash
rg -F "register_post_type" site/web/app/plugins/wp-component-editor-pro/ -g '*.php'
rg -F "wce_global" site/web/app/plugins/wp-component-editor-pro/ -g '*.php' | head -10
```

The REST route resolution follows WordPress's standard conventions:

```php
// Default route: /wp-json/wp/v2/wce_global
register_post_type('wce_global', [
    'show_in_rest' => true,                    // <-- required for REST exposure
    // 'rest_base' omitted   <-- defaults to post-type slug
    // 'rest_namespace' omitted   <-- defaults to 'wp/v2'
]);

// Custom rest_base: /wp-json/wp/v2/globals  (slug-renamed)
register_post_type('wce_global', [
    'show_in_rest' => true,
    'rest_base' => 'globals',
]);

// Custom rest_namespace: /wp-json/wce/v1/wce_global  (own namespace)
register_post_type('wce_global', [
    'show_in_rest' => true,
    'rest_namespace' => 'wce/v1',
]);
```

What to look for in the grep output:

- A line like `register_post_type('wce_global', [...]);` or `register_post_type( 'wce_global', array(...) );` is the registration site.
- Inside the args array, look for the three keys above. If `show_in_rest` is `false` or absent, REST routing is disabled — the wce_global post type is admin-only and the Chain 5.1 body's REST POST will 404 (this would be a hard finding requiring spec adaptation rather than fixture adaptation).
- If `rest_base` or `rest_namespace` is present, use the customised URL accordingly.

Document the chosen URL in the handoff's Coordination notes section so e2e-7.5-4 and e2e-7.5-6 know the route. Cite the file:line where you confirmed the registration (e.g., `site/web/app/plugins/wp-component-editor-pro/includes/PostTypes.php:42`).

### Step 6 — Free spec is untouched

Do NOT modify `tests/e2e/free/kitchen-sink.spec.ts`. The free Chain 5's `scope-skip` annotation correctly reflects that Globals is premium-only by build-time gating; un-skipping on free would produce a real-but-wrong test (the free build doesn't enqueue the global-sections-edit React mount, so any UI-driven test would fail trivially, and a REST-only test would 404 because the post type isn't registered on free).

### Step 7 — Mechanical verification before handoff

Run these checks before declaring done:

```bash
# Cross-source-schema-parity check
diff -u site/web/app/themes/sage/config/post-types/global.yaml tests/e2e/fixtures/post-types/global.yaml | rg "^[-+]\s+(handle|type)" || echo "PARITY_OK_FOR_HANDLE_AND_TYPE"

# PHPUnit suites green (both free and premium)
make test 2>&1 | rg "(OK|FAILURES|tests, .*failures)" | tail -5

# Spec file integrity — Chain 5 body present
rg -F "5.1 create-and-save single-section global" tests/e2e/premium/kitchen-sink.spec.ts

# No describe.serial regression
rg -F "test.describe.serial" tests/e2e/

# Fixture file present and parseable
docker exec wce_premium_php_cli wp eval 'echo file_exists("/var/www/e2e-fixtures/post-types/global.yaml") ? "exists" : "missing";'
```

## Boundaries (out of scope)

Per the static context file's "What this task does NOT do" section:

- Do NOT touch production plugin code (`site/web/app/plugins/wp-component-editor/`, `site/web/app/plugins/wp-component-editor-pro/`).
- Do NOT modify production `site/web/app/themes/sage/config/post-types/global.yaml`.
- Do NOT modify the test-only mu-plugin.
- Do NOT touch the free spec's Chain 5 (correctly scope-skipped; modifying it would be wrong).
- Do NOT author Chain 5.2 (multi-section) or Chain 5.3 (page-add-and-render). Single-section save round-trip is sufficient for C1 closure.
- Do NOT modify any other chain (Chain 4.2 was un-skipped by e2e-7.5-2; Chain 4.3 is e2e-7.5-4's scope; Chains 1, 2, 3, 6 untouched).
- Do NOT modify Vitest tests, type definitions, or any TypeScript outside the premium kitchen-sink spec body.
- Do NOT run the deliberate-regression audit. That is e2e-7.5-6's scope.

## Lessons Prescribed

Three prescribed lessons (per index entry):

- **`fixture-isolation-for-round-trip-tests`** (weight 5): the Chain 5.1 body uses timestamp-suffixed handles (`Date.now()` in the title) so a failed cleanup leaves a uniquely-identifiable orphan rather than corrupting committed fixtures. The `afterAll` REST DELETE provides best-effort cleanup; the post-run `git diff tests/e2e/fixtures/` empty-diff invariant verifies no fixture mutation leaked.
- **`cross-source-schema-parity`** (weight 5): production global.yaml and fixture global.yaml share the structural shape (handle, type, top-level keys) byte-for-byte. The required parity audit table in the handoff documents this. A subsequent regression where the production shape evolves would be caught by the same audit at the next phase boundary.
- **`data-layer-context-flow`** (weight 5): pa-8.5-2's bug class is exactly what the data-layer-context-flow lesson describes — context (resolvedSections + currentValue) must flow through the data layer at every entry point; reconciliation must preserve loaded data when one input is empty. Chain 5.1 Layer 2b's re-save round-trip is the canonical surface where this invariant is tested. Apply by ensuring the test body actually exercises the empty-resolvedSections-with-existing-data path; document in the handoff how Layer 2b's POST→GET→POST→GET shape simulates the React editor's load + save cycle.

## Sweep Table (required per coordinated-fix discipline)

The task touches three artefacts. Include a sweep table in your handoff:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/fixtures/post-types/global.yaml` | e2e-7.5-3 (this task) | author | Required by `getGlobalContentTypeConfig()` to register Globals admin pages during fixture-mode runs |
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 5 block | e2e-7.5-3 | rewrite | Replace placeholder scope-skip with real Chain 5.1 save round-trip body |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 5 block | e2e-7-1 | skip | Globals is premium-only by build-time gating; scope-skip is correct |
| Production `site/web/app/themes/sage/config/post-types/global.yaml` | n/a | skip | Out of scope; PHPUnit must continue reading this file unchanged |

## Coordination Notes (required)

Document explicitly:

- **REST route slug used**: `/wp-json/wp/v2/wce_global` or alternative; cite the premium plugin file the slug was confirmed against.
- **Globals admin pages registration verification**: how you confirmed the fixture activates the admin pages (which probe ran, what it returned).
- **PHPUnit suite outcomes**: pre-task baseline counts and post-task counts, confirming no drift.
- **Cross-source-schema-parity audit**: the table per the lesson section above.
- **Downstream signal**: confirm Chain 5.1 is now a working CMS-mode regression-net surface; e2e-7.5-4 (Chain 4.3) covers the React-reconciliation surface; e2e-7.5-6 (audit re-run) inherits both.

## Output Format

Write your handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **What was implemented**: the fixture authoring, the PHPUnit verification, and the premium Chain 5.1 body.
- **Files changed**: enumerate with brief change descriptions:
  - `tests/e2e/fixtures/post-types/global.yaml` (new)
  - `tests/e2e/premium/kitchen-sink.spec.ts` (Chain 5 block replacement)
- **Sweep Table**: per the section above.
- **Cross-Source Schema Parity Audit**: per the lessons section.
- **Deviations**: if you departed from the canonical Chain 5.1 body shape (e.g., different REST namespace, different nonce-source page), document why.
- **Coordination notes**: per the section above.
- **Lessons applied**: how each prescribed lesson shaped your decisions.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: REST-slug discovery loops, PHPUnit-suite-state surprises, structural-marker location effort. Do not describe what you implemented.

## Boundaries (general)

You do not run the kitchen-sink dispatch (the evaluator does in Phase 2). You may run targeted probes (`wp eval`, `make test`, `rg`) to confirm your work before handing off.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

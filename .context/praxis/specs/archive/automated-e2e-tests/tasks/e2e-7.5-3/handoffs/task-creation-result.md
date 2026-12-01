# Task Creation Result — e2e-7.5-3

## Task overview

Task e2e-7.5-3 — "Author tests/e2e/fixtures/post-types/global.yaml + verify premium PHPUnit compatibility; un-skip Chain 5 globals (premium); resolve C1" — is the third task of Phase 7.5 and the C1 closure from the Phase 7 review. Its concrete deliverable is three coupled changes that MUST land in the same commit: (1) a new fixture file `tests/e2e/fixtures/post-types/global.yaml` mirroring production's structural shape with the existing kitchen-sink section handles, (2) a `make test` validation that both free + premium PHPUnit suites continue reading production global.yaml unchanged (the mu-plugin's WCE_E2E_FIXTURES gate keeps the fixture invisible to PHPUnit), and (3) replacement of the premium spec's `tests/e2e/premium/kitchen-sink.spec.ts` Chain 5 placeholder block with a real save round-trip body covering REST POST + REST GET readback + CMS-mode re-save round-trip.

The task exists because the Phase 7 audit's MISSED catch verdict for pa-8.5-2 was driven primarily by Chain 5 being skipped on both environments. Chain 5 is the only chain that exercises the global-section edit→save round-trip where `resolvedSections.length === 0` with existing data is the failure path — exactly pa-8.5-2's bug class. With C1 closed (this task) and C2 closed (e2e-7.5-2), Phase 7.5 has resolved both critical findings. The free side of C1 was deemed permanently architectural (Globals is premium-only by build-time gating); free Chain 5 stays scope-skipped.

The Chain 5.1 body's three-layer shape is load-bearing for pa-8.5-2 catch: Layer 2b (CMS-mode re-save round-trip — GET existing data, re-POST verbatim, GET again) is the path that traverses the regressed code, because the GET-then-POST shape simulates the React editor's "load + save without edits" pattern that pa-8.5-2 silently broke. Without Layer 2b, a Layer 2a-only test would pass against pa-8.5-2's regressed code because the initial POST creates a global with explicit section_data, which the post-meta save handler doesn't reconcile through the data-layer's "resolvedSections empty" path.

## Template catalogue patterns referenced

The generator prompt **combines** two catalogue patterns:

- **`generator/playwright-spec-multi-layer.md`** for the Chain 5.1 premium body. The multi-layer template's three-layer assertion shape (Layer 1 UI/REST action + Layer 2 on-disk/REST readback + Layer 3 cross-system readback) maps directly to this task's REST POST + GET + re-POST + GET pattern. The fixture-isolation invariant (timestamp-suffixed handles, per-chain afterAll cleanup) and apifetch-rejection discipline (`expect(resp.ok()).toBe(true)` before parsing JSON) apply verbatim. The independent-spec discipline does NOT apply — Chain 5 is sequentially coupled within itself by `test.describe.configure({ mode: 'serial' })` (currently a single test, but extensible for future Chain 5.2 / 5.3 work).

- **`generator/general.md`** discipline for the YAML fixture authoring. The catalogue has no fixture-authoring-specific template; `general.md`'s default-to-action, surgical-edits, and minimal-scope discipline cover the small additive YAML edit. The cross-source-schema-parity lesson (weight 5) is the load-bearing constraint here — the lesson is prescribed in the task index and the static context file's required parity audit table makes the discipline auditable.

The `playwright-kitchen-sink.md` template was considered but not selected as the primary backbone because this task adds only one chain body (replacing a placeholder) rather than authoring a full kitchen-sink scenario from scratch. The kitchen-sink template's six-chain-structure discipline doesn't apply; the multi-layer template's three-layer-assertion discipline does.

The evaluator prompt adapts `evaluator/prompt.md` running both Phase 1 (php-test via `make test`) and Phase 2 (Playwright-Dispatch Variant kitchen-sink flavour). The php-test phase is the regression check ensuring the premium PHPUnit suite continues reading production global.yaml. The kitchen-sink dispatch is the formal validation that Chain 5.1 now passes on premium and remains scope-skipped on free.

The documentation prompt is `documentation/standard.md` straightforwardly with a deviation-variant fallback if the generator must depart (e.g., REST route slug differs, nonce-source page is different).

## Validations rationale

The task's `validations` array is `[php-test, browser]` per the global tasks index. The choice rationale:

- **`type-check` excluded**: only YAML and TypeScript spec edits, no new TS imports or types, no shared module signatures changed. A type-check would re-run for no signal relevant to this task.
- **`lint` excluded**: same reasoning. The spec edit is a localised replacement; no new lint surface introduced.
- **`test` excluded**: no Vitest unit tests cover the kitchen-sink Chain 5 logic or fixture-shape parsing. The kitchen-sink IS the test.
- **`build` excluded**: no `src/` files modified.
- **`php-test` included**: critical regression check. The premium PHPUnit suite reads production global.yaml; if the fixture authoring accidentally leaked into a non-fixture context, premium PHPUnit would fail. Without `make test` in validations, this regression class would land silently. Per `lessons/test-failures-never-out-of-scope` (weight 5), a baseline-failing PHPUnit suite is fail-eligible.
- **`browser` included**: kitchen-sink dispatch validates the Chain 5.1 body works end-to-end against live Globals admin pages. The save round-trip requires REST POST/GET against a running WordPress, not unit-test-mockable.

Confirmed against `.context/praxis/config/commands.json`. The php-test command is `make test`; the kitchen-sink dispatch shape is the standard `npx playwright test --project=kitchen-sink-{env} --output=test-results-kitchen-sink-{env}` per the Playwright-Dispatch Variant.

## Prompt design choices

The generator prompt is optimised against five failure modes that have cost iterations on similar tasks:

1. **Wrong fixture shape** — production global.yaml has a specific structural contract (no `preview:` key, single sections-type field, `handle: content`, `type: sections`) that `getGlobalContentTypeConfig()` reads. The static context file's "Required shape" section gives the canonical YAML verbatim plus the parity contract (handle/type/structural-shape match production; section handle list intentionally differs). Without this guardrail, generators frequently invent novel fields (`label: "Globals"`, `preview: false`, additional non-sections fields) that silently disable the Globals admin pages.

2. **PHPUnit suite leak** — the most insidious failure mode. The fixture is supposed to be invisible to PHPUnit (mu-plugin's WCE_E2E_FIXTURES gate keeps the filter inert). If a PHPUnit test inadvertently consumes the fixture path, the suite's outcome silently drifts. The static context file calls out the invariant; the prompt's Step 3 directs the generator to verify via `make test` and investigate any drift; the evaluator's Phase 1 makes the regression check non-optional.

3. **Asymmetric un-skip** — the task title says "un-skip Chain 5 globals in both spec files", but the correct interpretation is "un-skip on premium only; free remains scope-skipped". The static context file is explicit: free Chain 5's `scope-skip` reflects architectural reality (Globals is premium-only); modifying it would produce a wrong test. Without this guardrail, a literalist reading would incorrectly try to author a free Chain 5 body that would 404 trivially.

4. **Scope creep into Chain 5.2 / 5.3** — the Phase 7 plan's full Chain 5 brief was three sub-tests. For C1 closure, only 5.1 is required. The static context file explicitly defers 5.2 (multi-section global) and 5.3 (page-add-and-render) to Phase 8 / Phase 9 follow-ups. Without this guardrail, generators frequently expand scope to author all three because "the plan says three".

5. **Layer 2b omission** — the most subtle failure mode. A Chain 5.1 body with only Layer 1 (REST POST) + Layer 2a (GET readback) would pass against pa-8.5-2's regressed code because the initial POST doesn't traverse the regressed path. Layer 2b's re-save round-trip is what pa-8.5-2 silently broke. The static context file's "Critical: Layer 2b is the regression-net for pa-8.5-2" subsection makes this load-bearing; the canonical body shape gives Layer 2b verbatim.

The static context file `generator/c1-finding-and-globals-fixture-shape.md` carries five distinct load-bearing pieces of context: C1 finding text, production global.yaml shape, fixture parity contract, premium PHPUnit invariant, Chain 5.1 canonical body shape with three layers. Inlining any of these into the prompt body bloats it; the structured static context file makes them rereadable in iter-N+1 if the task retries.

The evaluator prompt's Phase 1 (php-test) runs FIRST because a premium PHPUnit failure invalidates the rest of the work — there is no point dispatching the kitchen-sink if PHPUnit regressed. The Phase 2 fixture probes (file existence, structural-parity, no `preview:` key) run before kitchen-sink dispatch because they are cheap and directly verify the fixture before the expensive kitchen-sink run.

## Concerns and risks

**REST route slug ambiguity (mitigated by post-review-fix worked example)**. The premium plugin registers `wce_global` as a custom post type, but whether the REST route is the default `/wp-json/wp/v2/wce_global` or a custom namespace depends on `register_post_type` arguments and any `register_rest_route` override. After the phase review's REQUEST_CHANGES iteration, the generator prompt's Step 5 now includes a worked-example block showing the three canonical `register_post_type` patterns (`show_in_rest: true` default → `/wp/v2/{slug}`; custom `rest_base` → renamed slug; custom `rest_namespace` → own namespace). Generators no longer need to infer URL resolution from raw grep output; the worked example reduces REST-slug-discovery friction substantially. A wrong slug still surfaces as a 404 from the kitchen-sink dispatch but should be rare given the worked-example anchor.

**Globals admin class name**. The probe `class_exists("\\WCE\\Pro\\Admin\\GlobalsListPage")` assumes a specific class name. The premium plugin may use a different name. The static context file directs the generator to find the actual class by reading the plugin's main file or grepping. The evaluator's Phase 2 probe re-uses the class name the generator's handoff documents — if the handoff doesn't name the class, the evaluator's check is brittle.

**putenv vs request env**. The probe `docker exec -e WCE_E2E_FIXTURES=1 wp eval ...` sets the env var in the docker exec environment, but whether `getenv()` inside the wp eval context reads it depends on PHP's SAPI behaviour. The mu-plugin uses `getenv()` (the canonical FPM-reliable shape per `lessons/docker-runner-env-var-propagation-is-three-layers`), which generally works under cli too, but there are edge cases. If the probe fails despite the fixture being correct, an alternative is verifying via the live FPM-served kitchen-sink dispatch (which definitively traverses the env-var chain).

**pa-8.5-2 still surfacing on the live tree**. Chain 5.1 Layer 2b's re-save round-trip will fail if pa-8.5-2's bug is somehow still present in current HEAD. The fix landed in commit `cac305a1`; subsequent commits may have re-introduced regressions of the same class. If Layer 2b fails, the evaluator must distinguish "generator's body has a bug" from "live code has the regression". The evaluator prompt addresses this but the discriminator requires careful diff inspection.

**Cleanup invariant for created globals**. The Chain 5.1 `afterAll` does best-effort REST DELETE. If the DELETE fails (e.g., nonce expired between beforeAll and afterAll on a long-running suite), the global persists in the WordPress database. This isn't a fixture-isolation violation per se (it's a DB row, not a YAML file) but it does pollute test state. Subsequent kitchen-sink runs would accumulate orphan globals over time. The timestamp-suffixed handle ensures uniqueness so multiple runs don't collide; the wp_posts table can be periodically cleaned via `wp post delete --post_type=wce_global --field=ID`. Document this in the handoff if the generator wants to flag it for Phase 8.

**Vitest parsing of YAML fixture**. The `python3 -c "import yaml"` probe in the evaluator depends on python3 being available and having pyyaml. If neither is available, the evaluator falls back to `cat` + manual visual inspection. The probe is informational; the kitchen-sink dispatch's Globals admin class registration is the definitive parsing test (the premium plugin's PHP YAML parser is what actually reads the fixture).

**Test count drift in PHPUnit**. Phase 7 baseline is 543 tests (377 free + 166 premium). The evaluator expects no drift. If a test was added or skipped between Phase 7 and now (independent of this task), the drift is real but unrelated. The prompt directs the evaluator to investigate before declaring a hard finding — the discriminator is "did the test that drifted have anything to do with global.yaml or the fixture path?".

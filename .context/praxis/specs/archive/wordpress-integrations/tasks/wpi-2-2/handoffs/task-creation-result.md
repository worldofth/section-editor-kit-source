# Task Creation Result — wpi-2-2

## Task overview

`wpi-2-2` is Phase 2's second task in the `wordpress-integrations` spec. It adds a new POST REST route at `/wce/v1/render-content/(?P<postId>\d+)` to the central `WCE\RestController` class. The route's handler consumes the `\WCE\SectionRenderService` instance (authored by predecessor task `wpi-2-1`) to return concatenated section-body HTML for a post, given the post's current values record in the request body. The response shape is `{html: string}`. Auth is the standard `wp_rest` nonce header plus a per-post `current_user_can('edit_post', $postId)` capability check.

The task matters because Phase 4 (Yoast SEO content-analysis integration) needs a non-preview way to fetch the post's rendered section HTML when the React editor's debounced change event fires. The Yoast plugin's content modification callback is synchronous; the async work (fetching the rendered HTML from this route, caching it) sits outside the callback and triggers `YoastSEO.app.refresh()` once the new HTML is cached. Without this route, Yoast cannot see `_wce_data` content. Phase 6 (premium shortcode field) consumes the same service indirectly (via the premium plugin's `wce_shortcode()` helper) but the REST route is the supported way for any other consumer to obtain the post's rendered content.

The task depends on `wpi-2-1` (the `SectionRenderService` extraction) — the route handler is a thin wrapper around the service's `render($postId, $valuesRecord): string` method. The handoff-runtime-read discipline (lesson `handoff-runtime-read`, weight 5) is core: the generator must read `wpi-2-1`'s actual handoff at runtime to discover the landed surface, and adapt if it diverged from the prospective contract.

## Template catalogue patterns referenced

### Generator: adapting `templates/generator/rest-endpoint-php.md`

The generator prompt uses `rest-endpoint-php.md` rather than the plan's suggested `general.md` because the task's deliverable shape — one new REST route inside the central `RestController`, args validation, auth callback, PHPUnit auth-rejection + happy-path tests — is the precise pattern the rest-endpoint-php template codifies. The template's seven structural sections (route registration, permission callback, args validation, handler return shape, PHPUnit test patterns, HTTP error class discipline, premium-suite default-test) all apply.

The task's `advisory_template` field in `tasks/index.yaml` was updated post-authoring (per the Phase 2 prompt review's P2 finding #2) from `generator/general.md` to `generator/rest-endpoint-php.md` to keep the index entry's metadata in sync with the actual template choice recorded in this manifest.

Adaptations beyond `rest-endpoint-php.md`:

- **Per-post permission callback (Shape C)** — the template names three canonical permission shapes (Shape A `manage_options`, Shape B `edit_posts`, Shape C `edit_post` per-post). The prompt explicitly prescribes Shape C with the `$postId` argument and includes the inline-comment rationale ("Per-post edit capability: the requester must be allowed to edit the specific post whose sections they're requesting rendered. Broader edit_posts would leak content for posts the user has no edit access to.") per section 2's discipline.
- **Constructor injection for the new dependency** — `RestController`'s existing constructor takes `ClipboardRepository` (line 26); the prompt prescribes extending the signature to `(ClipboardRepository $repository, SectionRenderService $sectionRenderService)` with the existing parameter preserved and ordered first. The new private property declaration goes at the top of the class alongside the existing `$repository` declaration. The Bootstrap edit at `wp-component-editor.php` line 34 passes both dependencies in the matching order.
- **Predecessor-runtime-read directive** — the prompt's Context to Read First section instructs the generator to read `wpi-2-1`'s actual handoff at runtime (item 2). The static-context file `generator/predecessor-output.md` carries the PROSPECTIVE contract plus an explicit verify-then-adapt directive. Per lesson `handoff-runtime-read`, the prompt's signatures may go stale across `wpi-2-1`'s iteration cycles; the handoff is the ground truth.
- **Iteration-discovery rule for the predecessor handoff** — per the Phase 2 prompt review (P3 finding #2), the static-context briefing now embeds an explicit mechanical iteration-discovery step: `ls .../wpi-2-1/handoffs/generator-result-*.md` to list candidate files, cross-reference against the handoff index, prefer the highest-numbered file whose paired `evaluator-result-{N}.md` carried a `pass` verdict, and treat `tasks/index.yaml`'s `status: passed` as the canonical ground truth if the handoffs are ambiguous. This protects against the common failure mode of reading `generator-result-1.md` when `generator-result-2.md` is the actual passing iteration.
- **Six PHPUnit test methods explicitly enumerated** — three from `rest-endpoint-php.md` (auth-rejection unauthenticated, auth-rejection insufficient role, happy path) plus three task-specific edge cases (missing values key, non-array values, empty-sections post). The setUp follows the Bootstrap REST-server-collision pattern from section 5d byte-identically.
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Evaluator: adapting `templates/evaluator/php-evaluator.md`

The evaluator uses `php-evaluator.md` for the same reasons as `wpi-2-1`: PHP-only task, `[php-test]` validations, pre-filled PHP/WP review dimensions match the domain. The mandatory Docker preflight is in-template.

Adaptations beyond `php-evaluator.md`:

- **Phase 2 dimensions tuned to the REST-endpoint shape** — dimensions 2.1 (route registration pattern), 2.2 (permission callback strictness — the per-post check, not broader `edit_posts`), 2.3 (args validation precision — `rest_invalid_param` 400 errors, not generic), 2.4 (handler return shape — `{html: string}` keyed, precise error codes), 2.5 (constructor signature extension is additive, parameter order preserved), 2.6 (Bootstrap wiring passes both dependencies), 2.8 (the six required test methods present in `RenderContentRouteTest`). Each dimension has a concrete `rg`-based mechanical check plus a one-paragraph qualitative rationale.
- **Existing `RestControllerTest.php` parity check** — dimension 2.7 verifies the existing test class is not modified. A constructor-call-update in setUp (passing a stub `SectionRenderService`) is acceptable as a legitimate accommodation but should be flagged as a minor scope expansion if present.
- **Cross-plugin direction sanity check** — dimension 2.10 runs `rg -Fn "use WCEPro"` against the new route's files expecting zero hits. The route lives entirely in the free plugin; no premium imports.
- **Subscriber-role auth status nuance** — dimension 2.8 names the test for subscriber-role authentication explicitly and notes that the actual WP REST status may be 401 (per-capability) or 403 (per-role) depending on WordPress internals; the test should pin the actual behaviour rather than assume one or the other.
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/standard.md`

The documentation prompt uses `standard.md` — no deviation expected for a route that follows an established pattern. The deliverable is a new capability, so the commit type is `feat`.

Adaptations beyond `standard.md`:

- **No diagram evaluation** — the `diagrams` array is empty; Step 4 is skipped explicitly with rationale ("the new REST route does not change the iframe preview flow that `preview/*.md` diagrams depict; downstream Phase 4 / Phase 6 work will trigger diagram updates when the route's consumers are wired in").
- **No Assumption Log row updates** — Step 3a walks the log and notes no row maps to this task. The other six rows are owned by other phases; A1 was validated by `wpi-2-1`.
- **Predecessor reality check in session prose** — the documentation prompt directs the agent to surface the generator's "Predecessor reality check" observation in the session, confirming whether `wpi-2-1`'s landed surface matched the prospective contract or diverged. This makes the cross-task contract handshake auditable in the progress log.
- **Commit type `feat`** — the new capability ships (REST endpoint exposes new functionality to downstream consumers). The pre-filled message body names the route shape, auth model, constructor extension, and test coverage. Failure-case alternatives (`fix` if partial work landed, `chore` if nothing landed) are named.

## Validations rationale

The task's `validations` array is `[php-test]`. PHPUnit is the canonical regression net for the REST endpoint's behaviour.

- `php-test` — applies. `make test` runs both free and premium PHPUnit suites. The new `RenderContentRouteTest` must pass; existing tests must pass byte-identical.
- `type-check`, `lint`, `test` (Vitest), `build` — do NOT apply. PHP-only task.
- `build:free`, `build:premium` — do NOT apply. No JS source change.
- `browser` — does NOT apply mechanically. The route's end-to-end behaviour is exercised by the PHPUnit happy-path test; live-browser consumption arrives in Phase 4 (Yoast integration browser test in `wpi-4-2`).

`.context/praxis/config/commands.json` confirms `php-test` maps to `make test`.

## Prompt design choices

The generator prompt is optimised for five failure modes:

1. **Predecessor reality drift** — `wpi-2-1` runs before `wpi-2-2` but is authored at the same task-creation time. The prospective contract in `predecessor-output.md` reflects `wpi-2-1`'s prompt, NOT `wpi-2-1`'s actual landed code. The generator MUST read the actual handoff at runtime (lesson `handoff-runtime-read`, weight 5). The prompt names this in Context to Read First (item 2) AND in a dedicated "Predecessor Output" section AND in the Output Format's "Predecessor reality check" handoff requirement. The evaluator's notes-for-reviewer section captures any divergence.

2. **Broader permission than per-post** — a common shortcut is to use `current_user_can('edit_posts')` (the broader capability) instead of `current_user_can('edit_post', $postId)`. This leaks content for posts the user has no edit access to. The prompt prescribes the per-post form with explicit rationale, the evaluator's dimension 2.2 runs `rg -Fn "current_user_can"` to verify, and the rest-endpoint-php template's section 2 reinforces the discipline. Three layers of defence.

3. **Validate-callback error class mistake** — body validation failures must return WP_Error at HTTP 400, NOT 401 or 403 (those are auth-failure classes per section 6 of the template). The prompt's args block explicitly returns `['status' => 400]` for the non-array `values` shape; the evaluator's dimension 2.3 verifies.

4. **Constructor parameter reorder** — extending the constructor must preserve the existing parameter ordering. A generator that reorders `(SectionRenderService $sectionRenderService, ClipboardRepository $repository)` would semantically break the Bootstrap call signature. The prompt prescribes the additive form `(ClipboardRepository $repository, SectionRenderService $sectionRenderService)` with the existing first; the evaluator's dimension 2.5 verifies via `git diff`.

5. **Missing or weak PHPUnit coverage** — the prompt explicitly enumerates the six required test methods (with brief rationale for each) and points at the existing `RestControllerTest::setUp` as the canonical Bootstrap REST-server-collision pattern. The evaluator's dimension 2.8 audits the test class for each method's presence. A missing auth-rejection test is HIGH severity.

The Boundaries section explicitly lists what the generator MUST NOT touch: `SectionRenderService.php` (`wpi-2-1`'s deliverable), `PreviewController.php` / `SectionRenderer.php` (out of scope), any TypeScript file, the existing `RestControllerTest.php`, the `/wce-preview/*` rewrite-style routes (different mechanism, stay separate), git state, and sub-agents.

The Predecessor Output section in the prompt is dense — it lists the relevant surface (`__construct` signature + `render()` signature), the file path to read at runtime, the divergence-handling protocol (adapt + record deviation), and the cross-reference to `predecessor-output.md` for the prospective contract.

The evaluator prompt's Phase 1 includes the mandatory Docker preflight and the PHPUnit `--testdox` verification (canonical premium-plugin invocation cited even though this task is free-plugin only — the discipline is general). The `test-failures-never-out-of-scope` discipline applies in full.

Static context files placed in the task folder: `generator/predecessor-output.md` (the prospective `SectionRenderService` contract plus the runtime-read directive; rationale: the contract is needed for the generator to plan the handler implementation, but the prospective vs landed gap is real, so the briefing names both prospective and actual sources). No evaluator-side context files.

## Concerns and risks

The principal risk is **predecessor reality drift**. `wpi-2-1` runs first; if it lands a `SectionRenderService` surface that differs from the prospective contract (e.g., the generator chose to expose only `render()` with no `renderSection` primitive, OR the constructor took different dependencies, OR the empty-record semantic was inverted), `wpi-2-2`'s generator must adapt at runtime. The prompt's handoff-runtime-read directive is the mitigation; the evaluator's notes-for-reviewer captures any divergence. The worst-case scenario is `wpi-2-1` landing a `render()` signature with different parameter ordering (e.g., `render($valuesRecord, $postId)` instead of the prescribed `render($postId, $valuesRecord)`) — the route handler must call it with the actual signature, which the generator discovers from the handoff and pins in tests. The evaluator surfaces the divergence to the phase reviewer; the design-latitude is acceptable as a deviation, not a failure.

A secondary risk is **the subscriber-role auth status assumption**. The prompt prescribes a test for the subscriber-role rejection asserting either 401 or 403, leaving the exact code for the test to pin. WordPress REST core's behaviour when `permission_callback` returns false is documented as 401 for the unauthenticated case and 403 for the authenticated-but-insufficient case — but the exact status the WP test harness surfaces under `wp_set_current_user($subscriberId)` may differ depending on REST nonce verification interactions in the test environment. The generator's test should pin whatever the actual behaviour is rather than assert against a hardcoded expectation; the evaluator's notes-for-reviewer captures any nuance.

A tertiary risk is **the existing `RestControllerTest`'s setUp needing an update**. The constructor signature change is additive (new parameter), so the existing test's setUp may need to construct `RestController` with a stub `SectionRenderService` to satisfy the new signature. This is a legitimate but unprescribed side-effect — the prompt's Boundaries section says "do not modify existing tests" but the construction site in setUp is the load-bearing exception. The evaluator's dimension 2.7 inspects the diff to distinguish: a setUp constructor-call update is acceptable; broader changes (modified assertions, new test methods, removed methods) are findings.

A quaternary risk is **`try/catch` placement in the handler**. The prompt prescribes a try/catch around the `$sectionRenderService->render()` call for defence-in-depth. If `wpi-2-1`'s service is documented to never throw, the catch is harmless redundancy. If the service IS documented to throw under specific conditions (e.g., a `\RuntimeException` for unresolvable post-type configs), the catch surface is critical. The generator reads the service's documented error semantics from `wpi-2-1`'s handoff and adapts; the prompt names the dependency.

Risk overall is low. The route shape is well-trodden (`wpi-2-1`'s extraction did the architectural work; `wpi-2-2` is a thin route on top), the rest-endpoint-php template's discipline is dense, the predecessor-runtime-read directive is explicit, and the evaluator's mechanical greps catch the load-bearing failure modes (permission strictness, error code precision, constructor signature additive). The phase review (`wpi-2-review`) does the architectural sanity-check across both Phase 2 tasks at the boundary.

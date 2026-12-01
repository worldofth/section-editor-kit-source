# Task Creation Result — wpi-5-4

## Task overview

- **ID**: wpi-5-4
- **Title**: Browser-test all 4 relational fields — focus refetch + stale-nonce simulation
- **Phase**: 5 — TanStack Query migration for relational fields
- **What it accomplishes in context**: The validation gate for Phase 5. Five relational fields exercised against the live docker site for the spec's acceptance criteria (refetch on focus, refetch on mount, hierarchical/capability-gated rendering). The stale-nonce simulation is the architecture-anchor: it exercises the wpi-5-1 reactive 403 middleware + admin-ajax fresh-nonce path + QueryClient retry predicate end-to-end. Read-only validation — no source-code changes.

## Template catalogue patterns referenced

- **Generator**: `templates/generator/general.md` (advisory). Adapted for browser-validation-execution shape. The deliverable is a structured report with verdicts per scenario, not source code. general.md's read-context-and-execute pattern fits; refactor.md and react-component.md do not.
- **Created with** (browser-test plan authoring): `templates/browser-testing/form-interaction.md` and `templates/browser-testing/navigation.md`. The `generator/browser-test-plan.md` static context enumerates each per-field scenario step-by-step, drawing from the browser-testing template patterns. Pre-resolving the scenarios in static context prevents iter-1 burn on agent-browser flow discovery.
- **Evaluator**: `templates/evaluator/prompt.md` (base). Adapted: explicit Phase 1 SKIP (no mechanical checks in this task's validations); Phase 2 expanded into Evidence Review (default) + Re-execution (when evidence is weak) discipline; added the acceptance-criteria audit dimension verifying each PASS maps to a spec criterion.
- **Documentation**: `templates/documentation/standard.md`. The deliverable's shape is well-defined; deviation.md is not needed.

## Validations rationale

`validations: [browser]` per `tasks/index.yaml`.

- **browser** — the only check that makes sense for this task. agent-browser is the gate (per `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4).

NOT in scope:

- **type-check, lint, test, build:free, build:premium** — validated by wpi-5-1, wpi-5-2, wpi-5-3 respectively. This task is read-only and produces no source changes; running them is wasted cycles.
- **php-test** — no PHP changes.

## Prompt design choices

1. **Browser-test plan in static context** — the `generator/browser-test-plan.md` file enumerates every scenario step-by-step with the exact agent-browser flow (`snapshot -i`, `@ref`, network observations, screenshot captures). Without this static context, the generator would burn iter-1 on agent-browser flow discovery; with it, the execution lands clean.

2. **Stale-nonce simulation called out as the architecture-anchor** — every other scenario is a smoke check; the stale-nonce simulation actually validates the foundation. The prompt names it as such, gives the precise DevTools console-eval to use (`window.wpceData.nonce = 'bogus-12345'`), enumerates the expected three-request sequence, and names the failure modes. The evaluator's Dimension 3.3 audits rigour.

3. **agent-browser-not-Playwright discipline embedded** — per the prescribed lesson, no Playwright spec is authored. The prompt names this in two places; the evaluator's Dimension 3.6 confirms via `git status`.

4. **Browser-crash fallback explicit** — agent-browser session stability is a known friction point; the prompt names the fallback path (code analysis + curl evidence) and says fallback verdicts are valid. This pre-empts iterate cycles burned on agent-browser instability.

5. **Acceptance-criteria mapping required** — per the lesson `acceptance-criteria` (weight 4), each PASS must cite a SPEC criterion, not merely "the dropdown opened". The evaluator's Dimension 3.3 audits.

6. **Five fields, not four** — LinkField was discovered as a fifth `useContentSearch` consumer (per phase narration). It is migrated in wpi-5-3 and validated here. The prompt explicitly names all five.

## Concerns and risks

- **Fixture-post availability**: the docker site may not have a post with all five relational fields wired in. The prompt authorises WP-CLI post creation as a pre-approved deviation. If creation is needed, the generator may need to author a small `_wce_data` payload — keep it minimal, just enough to expose each field type. If this proves complex (e.g., requires creating a SectionConfig YAML), it may warrant escalation rather than in-scope work.

- **DevTools console-eval reliability**: the stale-nonce simulation relies on `window.wpceData.nonce = 'bogus'`. If `wpceData` is frozen via `Object.freeze()` somewhere in the bootstrap, the assignment will be a silent no-op (in non-strict mode) or throw (in strict mode). The prompt names the cookie-clearing alternative; the evaluator can request a re-execution with the alternative if the console-eval path fails.

- **Heartbeat tick timing**: observing a Heartbeat tick requires keeping the browser open >60 seconds. agent-browser session timeouts may interfere. The Heartbeat observation is marked OPTIONAL; absence is not a fail. The reactive 403 middleware covers the failure case.

- **agent-browser session stability**: prior tasks have noted friction with agent-browser sessions becoming unresponsive after extended use. The browser-crash fallback is the safety net; the prompt is explicit about it.

- **Cross-task failure-mode reporting**: if the stale-nonce simulation fails and the failure mode points at wpi-5-1's reactive middleware, the evaluator flags this as cross-task. wpi-5-4 cannot pass with a broken wpi-5-1 foundation. The iterate cycle either patches wpi-5-1 via review-fix (during wpi-5-review) or reopens wpi-5-1.

- **No mechanical validations means no early failure surface**: with only `browser` in the validations array, the evaluator's Phase 1 is empty. Type-check / lint / test regressions caused by Phase 5 changes would have been caught by wpi-5-1/2/3's validations. If the generator's report somehow includes source changes (it shouldn't), the evaluator's Dimension 3.5 scope-boundary audit catches them as a Critical finding.

## Post-review revisions

After the initial phase review, two targeted edits landed:

- **Generator prompt — point at wpi-5-1's canonical predecessor-output handoff**: the predecessor-reading step now reads `tasks/wpi-5-1/handoffs/predecessor-output.md` first (the foundation surface), with the generator-result handoff as fallback for details not covered. wpi-5-2/5-3 generator handoffs continue to be read directly for the hook + field-component migration surface.

- **Browser-test-plan — structured pre-flight WP-CLI post audit**: the fixture-post discovery step now uses a four-command pre-flight audit (post-list by `_wce_data` meta, peek at `_wce_data` shape, grep for field-type discriminators) saved to `handoffs/pre-flight-post-audit.txt`. This shifts post-discovery from agent-browser iterations to a one-time WP-CLI read, reducing iteration risk. Explicit selection rule + fallback path for WP-CLI unreachability documented.

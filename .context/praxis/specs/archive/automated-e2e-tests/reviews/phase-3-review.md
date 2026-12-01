# Code Review: automated-e2e-tests - Phase 3: Fixture infrastructure

## Summary

Phase 3 delivers the three artefacts that compose the spec's fixture-isolation surface: an env-gated test-only mu-plugin (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`, e2e-3-1), the YAML+Blade fixture tree it points at (`tests/e2e/fixtures/...`, e2e-3-2), and the Playwright globalSetup/globalTeardown lifecycle that copy-mounts the mu-plugin into `site/web/app/mu-plugins/` for the duration of a suite (`tests/e2e/shared/global-{setup,teardown}.ts` + `playwright.config.ts`, e2e-3-3). All three landed across three commits (04d0f31b, 7f1f37b2, 1b504d95) totalling 224 insertions/1 deletion across 10 files. No production code outside the new filter (introduced in Phase 1) was touched.

The phase exercised real cross-task coordination friction worth preserving as lessons. e2e-3-1 chose `dirname(__FILE__) . '/../fixtures'` for the fixtures-dir anchor — the wrong choice for the copy-mount strategy that e2e-3-3 required, since at the mounted location (`site/web/app/mu-plugins/`) `dirname(__FILE__)/../fixtures` resolves to a non-existent `site/web/app/fixtures`. e2e-3-3's evaluator caught the incompatibility statically (S7 Critical), and generator iteration 2 fixed it in-task by patching e2e-3-1's mu-plugin to read `getenv('WCE_E2E_FIXTURES_PATH')` as primary with the `dirname` fallback retained. The bridge is now structurally complete at the code level. A genuine container-side propagation prerequisite remains (PHP-FPM pool conf must forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH`) — out of scope for Phase 3's deliverables but needed before Phase 6/7 fixture-exercising tests can fire the env-gate inside browser-served PHP.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `tests/e2e/mu-plugin/wce-e2e-fixtures.php` | +30/-0 | PASS |
| `tests/e2e/fixtures/.wce.yml` | +2/-0 | PASS |
| `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` | +20/-0 | PASS |
| `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` | +20/-0 | PASS |
| `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | +7/-0 | PASS |
| `tests/e2e/fixtures/views/blocks/_test-data-dump.blade.php` | +1/-0 | PASS |
| `tests/e2e/shared/global-setup.ts` | +109/-0 | PASS |
| `tests/e2e/shared/global-teardown.ts` | +32/-0 | PASS |
| `playwright.config.ts` | +2/-0 | PASS |
| `vite.config.ts` | +1/-1 | PASS (Vitest exclude tightened) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0, no errors |
| Lint | PASS | `eslint .` exit 0, no errors |
| Tests | PASS | 110 files, 1761 tests passing; `tests/e2e/**` correctly excluded |
| Build | PASS | premium build complete in 2.42s, 37 chunks |
| PHP Tests | PASS | Free 377/377 (1278 assertions), Premium 166/166 (612 assertions) — total 543 green; mu-plugin not mounted, so existing tests confirm WP runtime unaffected when env var absent |
| Lifecycle Smoke | PASS | `WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list` → 1 passed (734ms); post-run `ls site/web/app/mu-plugins/` shows only `bedrock-disallow-indexing/` and `bedrock-autoloader.php`; `git status` clean |
| lint-config sections | PASS | 2 files validated (`kitchen-sink-free.yaml`, `kitchen-sink-premium.yaml`) |
| lint-config post-types | PASS | 1 file validated (`wce_e2e_test.yaml`) |

## What's Good

- **Clean separation across the three implementation tasks.** e2e-3-1 owns the env-gate file, e2e-3-2 owns the YAML+Blade data the gate exposes, e2e-3-3 owns the lifecycle that mounts and unmounts. Each task's deliverable is self-contained except at one well-named coordination boundary (the path-anchor / env-var bridge).
- **Env-gate-first ordering is structurally correct.** `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }` is the FIRST executable statement after the plugin header docblock (line 9 of the mu-plugin). No `define()`, `add_action()`, `add_filter()`, or `register_post_type()` precedes it. Acceptance criterion A4 is structurally enforced rather than relying on runtime checks.
- **Schema parity discipline applied at authoring time, not chased at integration time.** The generator handoffs document `rg -F` runs against `wce_e2e_test`, `kitchen-sink-free`, `kitchen-sink-premium`, and `wce-e2e-fixtures.php` against the spec/plan before authoring. Re-verified at review time: every identifier is byte-identical across all sources (see Cross-Source Schema Parity Audit appendix). Zero hyphen/underscore drift.
- **Idempotent setup, robust teardown.** `globalSetup` always overwrites `MU_PLUGIN_TARGET` (no `existsSync` short-circuit) so source edits are picked up on re-run. `globalTeardown` uses `try { unlink } catch (ENOENT swallow / other rethrow) finally { delete env vars }` — the env-var cleanup is unconditional even when unlink fails. Iteration 2 added a try/catch+rollback wrapper around the copy in `globalSetup` to handle the Playwright lifecycle gotcha that globalTeardown does NOT fire when globalSetup throws.
- **Tests-never-commit invariant verified live.** Working tree clean at review start, after lifecycle smoke, and after the explicit Docker propagation probe. `git diff site/web/app/themes/` empty across all checks. The shipping theme is structurally untouchable from the e2e suite.
- **Vitest discovery is structurally guarded.** `vite.config.ts` `test.exclude` now contains `'tests/e2e/**'` (added in iteration 2). The Playwright lifecycle scripts cannot accidentally enter the Vitest worker pool, even if a future contributor names a file `*.test.ts` under `tests/e2e/`.
- **Documentation increments captured A4 update correctly.** A4 is `Confirmed` in the spec's Assumption Validation Log, citing both e2e-3-1 (manual WP-CLI inertness probe without env var) and e2e-3-3 (lifecycle smoke verifying mount + teardown + clean post-run state). The cross-task evidence is co-located on a single A-row, which is the right shape — A4 has two halves (inertness path and clean-mount-cycle path) and both are now witnessed.
- **Container-side propagation gap is named in the source.** `global-setup.ts` lines 19–33 contain a verbatim block documenting the `WCE_E2E_FIXTURES`/`WCE_E2E_FIXTURES_PATH` propagation prerequisite, the docker-compose `environment:` block requirement, and the PHP-FPM pool conf `env[]` directives needed. A future maintainer reading the file knows exactly what manual prerequisite must be satisfied before Phase 6/7.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None. The S7 path-parity Critical from e2e-3-3 iteration 1 was resolved in iteration 2 (env-var-primary / dirname-fallback pattern). Review-time verification confirms the resolution is byte-for-byte present in the working tree (`tests/e2e/mu-plugin/wce-e2e-fixtures.php` lines 13–14).

### High (H)

**H1. PHP-FPM environment-variable propagation is not configured for either site.** (Carry-forward, not a Phase 3 code defect; Phase 4/6 blocker.)

Verified at review time via `docker exec wce_free_php_fpm sh -c 'echo "$WCE_E2E_FIXTURES"'` and `docker exec wce_premium_php_fpm sh -c 'echo "$WCE_E2E_FIXTURES"'` — both returned empty. Inspection of `docker/{free,premium}-site/docker-compose.yml` confirms the `php-fpm` service's `environment:` block forwards only `DB_NAME`, `WP_HOME`, and `WP_SITEURL`. Inspection of `docker/{free,premium}-site/php/yz-custom-pool.conf` confirms the pool's `env[]` directives forward the same three vars only.

The runner-side `process.env['WCE_E2E_FIXTURES'] = '1'` set by `globalSetup` therefore does NOT reach the FPM workers that actually serve browser requests. With the mu-plugin mounted, browser requests would call the gate, find `getenv('WCE_E2E_FIXTURES')` returning `false`, and the file would `return` inert — the fixture-isolation surface is silently a no-op for the only consumer that matters (the Playwright browser navigating the site).

This was anticipated by both the generator (`global-setup.ts` propagation note, `generator-result-1.md` Coordination notes) and the evaluator (`evaluator-result-2.md` carry-forward 1) and is OUT OF SCOPE for Phase 3 (the task prompt explicitly forbade docker-file modification). It is named here as High and routed to e2e-4-1 (the run-e2e route's Docker-stack documentation) or — more cleanly — a dedicated infrastructure follow-up before e2e-6-1 begins. Without this fix Phase 6/7 fixture-exercising scenarios will fail to discover the fixtures.

**Remediation shape (for the follow-up task):**

```yaml
# docker/{free,premium}-site/docker-compose.yml — php-fpm service
environment:
  DB_NAME: ${DB_NAME}
  WP_HOME: ${WP_HOME}
  WP_SITEURL: ${WP_SITEURL}
  WCE_E2E_FIXTURES: ${WCE_E2E_FIXTURES:-}
  WCE_E2E_FIXTURES_PATH: ${WCE_E2E_FIXTURES_PATH:-}
```

```ini
# docker/{free,premium}-site/php/yz-custom-pool.conf
env[DB_NAME] = $DB_NAME
env[WP_HOME] = $WP_HOME
env[WP_SITEURL] = $WP_SITEURL
env[WCE_E2E_FIXTURES] = $WCE_E2E_FIXTURES
env[WCE_E2E_FIXTURES_PATH] = $WCE_E2E_FIXTURES_PATH
```

The empty-default form (`${WCE_E2E_FIXTURES:-}`) preserves A4's inertness in production: when the var is not set on the docker-compose runner, it propagates to the container as empty, the pool forwards an empty value to PHP, `getenv()` returns `''`, and the gate's `!== '1'` check closes correctly.

### Medium (M)

**M1. e2e-3-2 deviation rationale is correct, but the project plan's `.wce.yml` example was wrong.** (Plan-debt, not deliverable defect.)

The project plan's e2e-3-2 entry (line 125) prescribes `.wce.yml` with `sections: views/blocks` and `postTypes: post-types`. The generator deviated to `sections: sections` because `ConfigLoader` resolves the value to discover YAML configs (which live under `tests/e2e/fixtures/sections/`), while Blade view locations are added separately via `addLocation` in the mu-plugin. The deviation is recorded with `pre_approved: false, budget_counted: true` — correct accounting.

The deviation is correct because the original `views/blocks` value is structurally wrong. Updating the project-plan to reflect the corrected `.wce.yml` shape would close out the latent debt (the next time someone reads project-plan.md as a reference, they should not be re-introducing the same defect). Severity is Medium because the deliverable is correct; the plan is the source of friction.

**Recommended remediation:** Update `.context/praxis/specs/automated-e2e-tests/project-plan.md` line 125 to read `single-path keys 'sections: sections' and 'postTypes: post-types'`. Add a one-sentence note: "the `sections:` value is the directory `ConfigLoader` discovers section YAML configs in, NOT the directory Blade views live in (those are registered separately via `addLocation`)."

**M2. Production code path under `--skip-themes` would parse-fatal on `wp_loaded`.** (Edge case; surfaced during e2e-3-1 evaluator browser-phase.)

The mu-plugin's `wp_loaded` hook calls `app('view.finder')->addLocation(...)`. The `app()` helper is registered by Acorn's `ThemeServiceProvider`, which boots when the theme loads. Under WP-CLI invocations with `--skip-themes`, the helper is undefined and the hook throws `Error: Call to undefined function app()`. The e2e-3-1 evaluator hit this when first attempting the smoke probe and dropped `--skip-themes` per the prompt's escape hatch (evaluator-result-1.md browser_checkpoints).

The lifecycle smoke (Playwright) loads themes naturally so this is not a Phase 3 runtime defect. But any future operational use of WP-CLI against a system with the mu-plugin mounted (`wp_loaded` is fired in WP-CLI by default) and `WCE_E2E_FIXTURES=1` set will fatal. Two options:
1. Defer the fatal: wrap `app('view.finder')` in `if (function_exists('app')) { ... }`.
2. Document explicitly in the mu-plugin's docblock: "Requires Sage/Acorn theme bootstrap — do not invoke under `--skip-themes`."

Option 1 is one extra line and structurally robust. Option 2 is documentation only. Severity is Medium because it does not affect the spec's intended use case (Playwright browser tests through the FPM stack) but does affect operational debugging via WP-CLI.

**Recommended remediation:** Apply Option 1 to `tests/e2e/mu-plugin/wce-e2e-fixtures.php`:
```php
add_action('wp_loaded', function () {
    if (function_exists('app')) {
        app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
    }
});
```

### Low (L)

**L1. The `_test-data-dump.blade.php` partial does not escape `$data` for HTML-attribute context.** (Defensive hardening; not a runtime issue for a test-only partial.)

The partial renders `data-test-data="{{ json_encode($data) }}"`. Blade's `{{ }}` escapes for HTML element context (e.g. `&` → `&amp;`), but the JSON output already escapes `"` to `\"`, so when placed inside `data-test-data="..."`, single quotes (`'`) and `<`/`>` could be ambiguous. For test purposes (asserting against `data-test-data` from Playwright), this is fine — Playwright reads attribute values via the DOM API and gets the unescaped JSON back. For a production partial it would matter; for a test-data-dump partial it does not.

No remediation recommended. Noted only for completeness — if the partial is ever copied to a production context, the escape posture should be re-evaluated.

**L2. `global-teardown.ts` does not also clear `WCE_E2E_FIXTURES_PATH` if Setup never set it.** (Theoretical; harmless.)

`globalTeardown`'s `finally` block calls `delete process.env['WCE_E2E_FIXTURES']` and `delete process.env['WCE_E2E_FIXTURES_PATH']` unconditionally. If `globalSetup` threw before the env var assignments and rolled back the mount, the env vars would not exist at teardown and `delete` is a silent no-op. This is fine — `delete` on a missing key is a no-op in JS. No remediation needed.

**L3. The `lint-config` invocation is not present in any committed validation script.** (Process observation.)

The Phase 3 review prompt prescribes `node scripts/lint-config.js tests/e2e/fixtures/sections --schema=component` and `... post-types --schema=post-type`. The e2e-3-2 generator and evaluator both ran them, but they are not part of any `npm run` script or `make test` target. The invocations are reproducible only by reading the prompt or the handoff. If Phase 6/7 add new section/post-type fixtures, the lint-config check is a manual step that can be missed.

**Recommended remediation (low priority, can wait for Phase 4/5):** Add an `npm run` alias such as `lint:e2e-fixtures` that runs both invocations, or extend `npm run lint:config` to glob `tests/e2e/fixtures/` in addition to the production paths. Document the alias in the run-e2e route's reference materials.

### Process Observations

#### Common Friction Points

Three friction patterns appear across the three process-reflection-generator.md files:

1. **Tooling-availability friction (e2e-3-1).** The generator could not run `php -l` because no PHP binary was on the host PATH and the Docker WP containers were not running during dispatch. The prompt listed `php -l` as the first validation but did not name a Docker-exec alternative. Surfaces a recurring asymmetry: PHP validations require Docker-up, but generator dispatches do not pre-flight Docker.

2. **Prompt-vs-source ambiguity (e2e-3-2).** The plan's `.wce.yml` shape (`sections: views/blocks`) contradicted the explicit YAML file location under `tests/e2e/fixtures/sections/`. Generator had to read `ConfigLoader.php` to resolve the contradiction. A single-sentence clarification in the prompt would have eliminated the discovery loop. (Same root cause as M1.)

3. **CJS vs ESM discovery (e2e-3-3).** Initial `path.resolve(__dirname, '../../..')` failed at runtime because `package.json` declares `"type": "module"`. Generator had to refactor to `fileURLToPath(import.meta.url)` + `path.dirname()`. The prompt's example used the CJS pattern. ESLint's `@typescript-eslint/no-unused-vars` then flagged a `_config: FullConfig` parameter — generator removed the parameter (Playwright accepts zero-argument globalSetup).

#### Effective Patterns

- **Cross-source parity grep at authoring time, not at evaluator iteration time.** All three generators ran `rg -F` against canonical sources (spec.md, project-plan.md) for every identifier they wrote. Zero drift surfaced at evaluator time. The lesson `cross-source-schema-parity` is being applied as authored-in discipline, not as a defect-recovery tool.
- **Handoff-runtime-read for cross-task coordination.** e2e-3-3's evaluator iteration 1 caught the path-parity incompatibility by reading e2e-3-1's deliverable file in the working tree (not a stale prompt reference). This is the lesson `handoff-runtime-read` applied across task boundaries — cite the live file, not the predecessor handoff. The pattern caught a Critical defect that a prompt-only review would have missed.
- **Lifecycle smoke captures the full mount-and-cleanup cycle.** e2e-3-3's evaluator phase 3 ran the actual Playwright project against running Docker containers and observed: pre-condition clean → mount happens → test runs → teardown unmounts → post-condition clean → `git status` clean. This is the right shape for verifying "tests-never-commit" — no static analysis can substitute for the empirical run.

#### Prompt Improvement Recommendations

1. **e2e-3-1 generator/prompt.md — PHP validation alternative.** Add a one-line note: "If `php -l` is not on the host PATH, run `make test` to exercise the same parse via PHPUnit's bootstrap, or skip the syntax check (the evaluator runs it inside Docker)." Cited by `e2e-3-1/handoffs/process-reflection-generator.md` line 12.

2. **e2e-3-2 generator/prompt.md — `.wce.yml` shape clarification.** Replace the `sections: views/blocks` example with `sections: sections` (matching the actual deliverable) and add: "the `sections:` value is the directory ConfigLoader discovers section YAML configs in, NOT where Blade views live — those are registered separately via `addLocation`." Cited by `e2e-3-2/handoffs/process-reflection-generator.md` lines 4 and 13.

3. **e2e-3-3 generator/prompt.md — ESM-aware path resolution.** Replace `path.resolve(__dirname, '../fixtures')` with `path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures')` and add a note: "if `package.json` declares `\"type\": \"module\"`, `__dirname` is undefined — use `fileURLToPath(import.meta.url)` + `path.dirname()`." Cited by `e2e-3-3/handoffs/process-reflection-generator.md` line 17.

4. **All three Phase-3 generator prompts — Docker preflight expectation.** Add a single line to the "Preconditions" or "How to work" section: "Generators are not required to run Docker-bound validations (php -l, make test, browser); the evaluator runs them. State which validations you skipped because the environment lacked them, and the evaluator will pick up the skipped checks." Cited by all three process-reflection-generator.md files where the generator could not run Docker-dependent checks.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

- **e2e-3-1 prescribed `fixture-isolation-for-round-trip-tests` (weight 4).** Generator handoff (lines 19–21) describes the mu-plugin as the operational embodiment of the lesson's third strategy ("dedicated test-fixtures directory"). Code confirms: the mu-plugin redirects `wpce/theme_directory` to `tests/e2e/fixtures/` so save-path tests never touch the shipping theme. Lesson applied effectively.

- **e2e-3-2 prescribed `data-layer-context-flow` (weight 4).** Generator handoff (lines 27–28) describes the post-type YAML's `sections:` ref as the cross-handle integrity surface — `kitchen-sink-free` and `kitchen-sink-premium` listed byte-for-byte to ensure `reconcileValues` resolves both handles cleanly without dropping into `lostValues`. Code confirms: `wce_e2e_test.yaml` lists both handles exactly. Lesson applied effectively, though the operational verification is deferred to Phase 6/7 when the round-trip path actually fires.

- **e2e-3-3 prescribed `fixture-isolation-for-round-trip-tests` and `cross-source-schema-parity`.** Generator handoff iteration 1 (lines 29–33) and iteration 2 (lines 34–37) both cite the lessons. Code confirms: teardown is unconditional with `finally`-guaranteed env-var cleanup; mount target/source paths are byte-identical across the four sources (mu-plugin source path, mu-plugin target path, env var name, fixtures path). Lesson application is structurally complete after iteration 2's S7 fix.

- **Cross-cutting `cross-source-schema-parity` (weight 5) was applied across all three tasks.** Re-verified at review time (see Cross-Source Schema Parity Audit appendix below). Five identifiers (`wpce/theme_directory`, `wce_e2e_test`, `WCE_E2E_FIXTURES`, `kitchen-sink-{free,premium}`, `wce-e2e-fixtures.php`) hold byte-for-byte across spec.md, project-plan.md, mu-plugin, fixture YAMLs, lifecycle scripts, and `playwright.config.ts`. Zero drift.

The evaluator iteration 1 catch on e2e-3-3 (S7 path-parity) is itself an instance of `cross-source-schema-parity` working across a cross-task boundary — the path-resolution scheme on the PHP side and the env-var contribution on the TypeScript side are two sources that must compose correctly. The lesson caught the defect at evaluation time rather than letting it surface at Phase 6/7 scenario time.

### Suggested Actions

**New lesson candidate (weight 3, category: testing): `playwright-globalsetup-failure-skips-globaltteardown`.**

The defect mode and remediation observed in e2e-3-3 iteration 1 → 2 is not currently captured anywhere:

- **Pattern:** Playwright's `globalSetup` has a documented but easily-missed lifecycle quirk: if `globalSetup` throws, `globalTeardown` is NOT triggered. Any filesystem mutation made by `globalSetup` before the throw is left dangling.
- **Remediation:** Wrap any pre-throw filesystem mutation in `try/catch` with an in-`catch` rollback; only re-throw after the rollback succeeds (or its inner-catch swallows). The teardown should be additive (idempotent ENOENT-tolerant unlink + `finally` env-var cleanup), but the setup must self-clean on failure.
- **Origin story:** e2e-3-3 evaluator iteration 1 surfaced the gap as Q2 Medium. Generator iteration 2 applied the recommended `try/copy + assignments/catch/unlink+rethrow` shape.
- **When it applies:** Any Playwright project with a globalSetup that mounts files, registers SIGINT handlers, or otherwise mutates state outside the runner process. Phase 5+ tasks will likely add more globalSetup logic (test-results directory creation, baseline-state captures); the rollback discipline should be applied uniformly.

Recommended file: `.context/praxis/lessons/playwright-globalsetup-failure-skips-globalteardown.md` with weight 3, category `testing`. Index-only access tier (no need for `create-spec` to read full detail every dialogue).

**New lesson candidate (weight 3, category: platform): `docker-runner-env-var-propagation-is-three-layers`.**

The H1 finding in this review is not just a Phase-3 prerequisite but a recurring class of defect:

- **Pattern:** `process.env.X = 'value'` set on a Node-side runner does NOT reach a containerised PHP/Python/Ruby process unless three propagation layers are configured: (1) docker-compose `environment:` block declares the var, (2) the language runtime's pool/worker config (PHP-FPM `env[]`, gunicorn `--env`, etc.) explicitly forwards the var, (3) the runner-side process passes the var through to the docker-cli or compose invocation.
- **Remediation:** Document all three layers in a single check at the time the env var is introduced. If any layer is missing, the var silently disappears between processes — the defect is invisible to unit tests and integration tests that don't span the boundary.
- **Origin story:** e2e-3-3 generator iteration 1 documented the gap inline (`global-setup.ts` lines 19–33). e2e-3-3 evaluator carry-forward 1 named it as a Phase 3 review prerequisite. This review's H1 verifies the gap empirically (FPM containers do not have the env var without `docker exec -e`).
- **When it applies:** Any task that introduces an env var consumed across a runtime boundary (Node→PHP, Node→Python, host→container, etc.).

Recommended file: `.context/praxis/lessons/docker-runner-env-var-propagation-is-three-layers.md` with weight 3, category `platform`.

**Weight-adjustment candidates.**

- `fixture-isolation-for-round-trip-tests` (currently weight 4). Three Phase-3 tasks applied it cleanly. Earlier evidence: cef-5-3 negative incident, cef-6-2 positive application. Phase 3 adds a third positive application across a phase boundary. Weight could move from 4 to 5 ("fundamental"), placing it alongside `cross-source-schema-parity` and `test-failures-never-out-of-scope` as anchor lessons. **Recommendation: bump to 5.**

- `cross-source-schema-parity` (currently weight 5). Already at maximum weight. No change recommended; Phase 3 is corroborating evidence for an already-fundamental lesson.

**Summary rewrites.** None needed. The Phase-3 prescribed lessons' summary lines were clear at runtime — generators cited them accurately.

**Deprecation suggestions.** None.

**Merge suggestions.** None — `fixture-isolation-for-round-trip-tests` and `cross-source-schema-parity` overlap conceptually but operate at different layers (test-bed-isolation discipline vs. identifier-byte-parity discipline). They are complementary, not duplicative.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**e2e-3-1 (mu-plugin):**
- *Prompt effectiveness:* Generator produced exactly what the task-creation reasoning intended. The mu-plugin shape mirrors `bedrock-disallow-indexing.php` per the prompt, the env-gate is first, hooks are in the right order. Iteration 1 passed structurally.
- *Prompt issues:* The path-anchor scheme `dirname(__FILE__) . '/../fixtures'` was prescribed without flagging the cross-task coordination concern. e2e-3-3's evaluator was the first place the path-mount incompatibility surfaced. A more defensive prompt would have either named the env-var-primary scheme directly or required the generator to consult e2e-3-3's planned mount target before choosing.
- *Template usage:* `coding/general.md` was used. PHP single-file mu-plugins are not common task shapes in this catalogue. Consider whether a `coding/mu-plugin.md` template would be useful (see Specific Recommendations below).
- *Validations accuracy:* `php-test` covered the inertness invariant via existing 543 PHPUnit tests running without env var. `browser` covered the manual WP-CLI smoke (mount, eval with env var, eval without env var, post-condition clean). The browser validation specifically caught the path-anchor concern, which a typecheck/lint/test-only validation would have missed. Validation set was correct.

**e2e-3-2 (fixture tree):**
- *Prompt effectiveness:* Generator produced the five files. Schema-parity discipline was applied byte-for-byte. The deviation (`.wce.yml` value) was a prompt defect (M1), not a generator defect.
- *Prompt issues:* The `.wce.yml` shape contradicted itself between the prompt's example value and the explicit file-location list. Single-sentence clarification would have prevented the deviation.
- *Template usage:* `coding/general.md` was used. YAML+Blade authoring is a specific task shape but the template was adequate.
- *Validations accuracy:* `lint-config` was the load-bearing validation. Type-check/lint were no-ops (correct — YAML/Blade not in their scope). Test ran 1761 Vitest tests — overkill for a YAML/Blade-only diff but harmless. Validation set was correct.

**e2e-3-3 (lifecycle scripts):**
- *Prompt effectiveness:* Generator produced the two TS files and the playwright.config.ts edit. Iteration 2 also patched e2e-3-1's mu-plugin (in-scope per evaluator iteration 1's S7 scope note).
- *Prompt issues:* The path-resolution example used the CJS pattern (`__dirname`). The unused-parameter example (`_config: FullConfig`) was unnecessary. ESM module type was not flagged in the prompt. The cross-task coordination concern (path-parity composition) was named in the prompt's S7 evaluator table but not pre-resolved at task-creation time, which is by design (the table enumerates compatible combinations and lets the generator+evaluator pair choose). The pre-design surfaced the right Critical at evaluation time, but at iteration cost.
- *Template usage:* `coding/general.md` was used. Playwright globalSetup/globalTeardown is a specific task shape. Consider whether a `coding/playwright-lifecycle.md` template would be useful (see Specific Recommendations below).
- *Validations accuracy:* The `browser` validation (lifecycle smoke) was the load-bearing check — it confirmed mount, teardown, and tests-never-commit. The `make up-all` Docker preflight was prescribed and ran. Validation set was correct.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| e2e-3-1 | templates/base/standard-pipeline.yaml | php-evaluator, browser-checkpoint for inert-with-env-var, cross-source-parity rg list | None — clean general.md adaptation |
| e2e-3-2 | templates/base/standard-pipeline.yaml | lint-config phase, schema-parity rg list, no PHP test | None — clean general.md adaptation |
| e2e-3-3 | templates/base/standard-pipeline.yaml | per-site Docker preflight in browser-phase, lifecycle smoke shape, S7 path-parity coordination table | None — clean general.md adaptation |

### Pattern Observations

- **Customisation candidates:** All three Phase-3 tasks adapted `coding/general.md`. The shapes are sufficiently distinct that two new templates may earn their keep:
  - `coding/mu-plugin.md` for env-gated single-file PHP mu-plugins (e2e-3-1 shape; would also serve future test-only mu-plugin tasks if they emerge).
  - `coding/playwright-lifecycle.md` for globalSetup/globalTeardown TypeScript scripts that mutate filesystem state and must compose with cleanup contracts (e2e-3-3 shape; may serve Phase 5 if the triage summariser introduces additional global hooks).
- **Context removal candidates:** None. All listed context files were used by the generators.
- **Optional step candidates:** None. The `lint-config` step in e2e-3-2 was load-bearing.
- **Handoff format candidates:** The "Coordination notes" section in e2e-3-3's generator-result-1.md was structurally useful — it documented the runtime-discovered path-parity gap and the env-var bridge in a place the evaluator could find and the e2e-3-review reviewer could re-verify. Consider adding "Coordination notes" as a standard handoff section for tasks that touch a sibling task's deliverable or depend on a sibling task's output. This would generalize the pattern observed once in Phase 3.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `.context/praxis/templates/coding/playwright-lifecycle.md` (NEW)
- **Change:** Author a new template covering globalSetup/globalTeardown TypeScript scripts. Include: ESM-aware path resolution snippet (`fileURLToPath(import.meta.url)` + `path.dirname()`), try/catch+rollback shape for any pre-throw filesystem mutation in globalSetup, idempotent overwrite-not-skip pattern for the mount, and `try { ... } finally { delete process.env[...] }` shape for teardown.
- **Evidence:** e2e-3-3 generator iterated through all four patterns (ESM discovery loop, no rollback, idempotency-by-design, finally-block env-var cleanup). A template that captures these patterns would have collapsed iteration 1's friction into iteration 0.
- **Rationale:** Phase 5 will likely add more globalSetup logic (triage-summariser fixtures, baseline state captures). Phase 6/7 may need additional per-suite globalSetup variations. The pattern is recurring.

**Recommendation 2** (priority: low)
- **Template:** `.context/praxis/templates/coding/mu-plugin.md` (NEW)
- **Change:** Author a new template covering env-gated single-file WordPress mu-plugins. Include: env-gate-first ordering (`if (getenv('VAR') !== '1') { return; }` immediately after plugin header), no-namespace convention, hook-timing reference (`init` for post types, `wp_loaded` for view-finder injection), `function_exists` guards for theme-dependent helpers like `app()`.
- **Evidence:** e2e-3-1's prompt was a custom adaptation that would have benefited from a single canonical reference. The pattern is shared with `bedrock-disallow-indexing.php` (cited as the model).
- **Rationale:** Lower priority than R1 because mu-plugins are less likely to recur than Playwright lifecycle scripts in this codebase. But the template would close a small gap.

**Recommendation 3** (priority: medium)
- **Template:** `.context/praxis/templates/handoffs/generator-result.md` (or per-task base)
- **Change:** Add a standard "Coordination notes" section header for tasks that touch a sibling task's deliverable, depend on a sibling task's output, or surface a cross-task prerequisite that affects later phases.
- **Evidence:** e2e-3-3's generator-result-1.md "Coordination notes" section was load-bearing for the e2e-3-review verification — it gave the reviewer the H1 prerequisite (PHP-FPM pool conf + docker-compose) in a structured form. Without it the review would have had to re-derive the prerequisite from scratch.
- **Rationale:** The pattern generalises beyond Phase 3. Cross-task coordination concerns appear regularly (e2e-2-1 had the per-site Docker env override gap; pa-9.5-2 had the MySQL temporary-table reopen). A standard handoff section would surface these consistently.

**Recommendation 4** (priority: low)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` (or evaluator/php-evaluator.md if that exists)
- **Change:** Extend the evaluator's "browser checkpoints" example list with: "If a smoke probe must remove `--skip-themes` to bypass an `app()`-undefined fatal, document the dropped flag in the checkpoint notes — the evaluator's role is to surface the WP-CLI brittleness as feedback, not silently degrade."
- **Evidence:** e2e-3-1's evaluator handled this correctly (its first checkpoint note records dropping `--skip-themes`), but a less attentive evaluator could have silently passed without noting the brittleness. Codifying it captures the discipline.
- **Rationale:** The pattern is small but recurring — WP-CLI bootstrap differs from FPM bootstrap, and any test-only mu-plugin that depends on Acorn's container will hit this. The template note costs one line and saves a future Critical surfacing.

---

## Phase 3-Specific Analyses

This appendix covers Phase-3-specific dimensions that would not naturally fit as Section 1/2/3 subsections — they are cross-task and cross-deliverable verifications.

### Path-Parity Coordination Outcome

The compatibility matrix is documented in e2e-3-3's evaluator iteration 1 prompt S7 (referenced in `evaluator-result-1.md` lines 140–143 and re-confirmed in `evaluator-result-2.md` lines 138–143). The compatible (canonical) row is:

| Mu-plugin path resolution | Setup contribution | Verdict |
|---|---|---|
| `getenv('WCE_E2E_FIXTURES_PATH')` (env-var read, with `dirname` fallback) | Setup sets `WCE_E2E_FIXTURES_PATH` to absolute path | **Compatible (canonical)** |

Working-tree verification at review time:

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` lines 13–14:
  ```php
  $wce_env_path = getenv('WCE_E2E_FIXTURES_PATH');
  define('WCE_E2E_FIXTURES_DIR', $wce_env_path !== false && $wce_env_path !== '' ? $wce_env_path : dirname(__FILE__) . '/../fixtures');
  ```
- `tests/e2e/shared/global-setup.ts` line 98: `process.env['WCE_E2E_FIXTURES_PATH'] = FIXTURES_PATH;` where `FIXTURES_PATH` is `path.join(PROJECT_ROOT, 'tests/e2e/fixtures')` (line 11).

The chosen combination matches the canonical row exactly. The `!== ''` guard correctly defends against `getenv()` returning an empty string when the var is set but empty. The fallback path remains correct from the source location (when the file is invoked at `tests/e2e/mu-plugin/`, `dirname(__FILE__) . '/../fixtures'` resolves to `tests/e2e/fixtures` directly, providing a no-env-var fallback that is useful for local manual debugging without globalSetup).

The lifecycle smoke in e2e-3-3 evaluator iteration 2 (Phase 3) exercised the full mount-and-cleanup cycle and observed clean post-conditions. **Path-parity coordination outcome: PASS.**

### Tests-Never-Commit Verification

Captured at review time, after all reviews and after the explicit Docker propagation probe:

```
$ git status
On branch main
nothing to commit, working tree clean

$ git diff site/web/app/themes/
(empty)

$ ls site/web/app/mu-plugins/
bedrock-disallow-indexing/
bedrock-autoloader.php
```

`wce-e2e-fixtures.php` is absent from `site/web/app/mu-plugins/`. The shipping theme is byte-identical to HEAD. Working tree is clean.

The lifecycle smoke run (`WCE_E2E_FIXTURES=1 npx playwright test --project=setup-free --reporter=list`) produced 1 passed in 734ms; post-run state was identical to pre-run state. **Tests-Never-Commit invariant: PASS.**

### Vitest Exclude Integrity

`vite.config.ts` line 124 (current working tree):

```typescript
exclude: ['**/node_modules/**', '**/dist/**', '.claude/context/**', '.claude/parallel-worktrees/**', 'tests/e2e/**'],
```

The `'tests/e2e/**'` entry is present. `npm run test --` reports 110 files / 1761 tests (zero from `tests/e2e/`). The `include` pattern (`**/*.{test,spec}.{ts,tsx}`) does not match `global-setup.ts` or `global-teardown.ts` independent of the exclude, so the protection is belt-and-suspenders — robust against future contributors naming any file `*.test.ts` or `*.spec.ts` under `tests/e2e/`. **Vitest exclude integrity: PASS.**

### Cross-Source Schema Parity Audit

Re-verified at review time. All five identifiers hold byte-for-byte across the canonical sources:

**1. `wpce/theme_directory` (filter name, underscore form):**
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php:24` → `add_filter('wpce/theme_directory', ...)`
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:24,30` → `apply_filters('wpce/theme_directory', get_template_directory())`
- `.context/praxis/specs/automated-e2e-tests/spec.md` → multiple occurrences, all underscore form
- **No drift.**

**2. `wce_e2e_test` (post-type slug, snake_case):**
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php:17` → `register_post_type('wce_e2e_test', ...)`
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (filename)
- `.context/praxis/specs/automated-e2e-tests/spec.md` → consistent snake_case
- **No drift.**

**3. `WCE_E2E_FIXTURES` (env var, screaming snake):**
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php:9` → `getenv('WCE_E2E_FIXTURES')`
- `tests/e2e/shared/global-setup.ts:97` → `process.env['WCE_E2E_FIXTURES'] = '1'`
- `tests/e2e/shared/global-teardown.ts:29` → `delete process.env['WCE_E2E_FIXTURES']`
- `.context/praxis/specs/automated-e2e-tests/spec.md` → consistent
- Sibling `WCE_E2E_FIXTURES_PATH` (introduced by iteration 2 fix) holds parity at mu-plugin line 13, global-setup line 98, global-teardown line 30.
- **No drift.**

**4. `kitchen-sink-free` and `kitchen-sink-premium` (section handles, hyphen-form):**
- `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:2` → `handle: kitchen-sink-free`
- `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml:2` → `handle: kitchen-sink-premium`
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml:6,7` → `- kitchen-sink-free`, `- kitchen-sink-premium`
- Filenames and `templatePath: blocks.kitchen-sink-{free,premium}` all match.
- `.context/praxis/specs/automated-e2e-tests/spec.md` and project-plan.md → consistent
- **No drift.**

**5. `wce-e2e-fixtures.php` (filename, hyphen-form):**
- Source: `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
- Mount target referenced in `tests/e2e/shared/global-setup.ts:10` and `global-teardown.ts:8` → `'site/web/app/mu-plugins/wce-e2e-fixtures.php'`
- spec.md, project-plan.md → consistent
- **No drift.**

**Cross-source schema parity audit: PASS.** Zero drift across all five identifiers.

### Inert-Without-Env-Var Verification (A4)

Spec's Assumption Validation Log row A4 (`spec.md:66`):

- **Initial Status:** Assumed (high confidence)
- **Current Status:** **Confirmed**
- **Validated When:** Phase 3 (e2e-3-1, e2e-3-3)
- **Validation Method:** e2e-3-1 manual WP-CLI smoke without env var confirmed inert; e2e-3-3 lifecycle smoke verified mount at setup, teardown removal, and post-run `git status` clean
- **Outcome:** "Confirmed: env-gate check is first executable statement after plugin header; all side effects conditional on gate; inertness verified when env var absent (e2e-3-1); mount-and-teardown cycle verified clean (e2e-3-3 lifecycle smoke); tests-never-commit invariant preserved"

Direct working-tree verification:

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php:9` is the gate. Lines 1–7 are the plugin header docblock; line 8 is blank. Line 9 is the first executable statement: `if (getenv('WCE_E2E_FIXTURES') !== '1') { return; }`. No `define()`, `add_action()`, `add_filter()`, or `register_post_type()` precedes it.
- `make test` ran both PHPUnit suites green (377 + 166 = 543 tests, 1890 assertions) without `WCE_E2E_FIXTURES` set — the production code paths are unaffected by the new filter (Phase 1 already verified this) and the mu-plugin (when not mounted) is invisible.
- The Docker FPM containers do NOT have `WCE_E2E_FIXTURES` in their default environment (verified at review time via `docker exec wce_{free,premium}_php_fpm sh -c 'echo $WCE_E2E_FIXTURES'` returning empty). When the mu-plugin is mounted (which happens only inside a Playwright run), browser requests through FPM see no env var → the gate closes → inert. A4 holds in the FPM path even with the file mounted.

**A4 = Confirmed is correct and well-evidenced.** No documentation gap.

### Env-Var Propagation Verification

Explicit propagation check run at review time:

```
# Free site, php-cli
$ docker exec -e WCE_E2E_FIXTURES=1 wce_free_php_cli php -r 'echo getenv("WCE_E2E_FIXTURES") === "1" ? "PROPAGATED" : "NOT-PROPAGATED";'
PROPAGATED

# Premium site, php-cli
$ docker exec -e WCE_E2E_FIXTURES=1 wce_premium_php_cli php -r 'echo getenv("WCE_E2E_FIXTURES") === "1" ? "PROPAGATED" : "NOT-PROPAGATED";'
PROPAGATED
```

Both CLI containers receive the env var when explicitly passed via `docker exec -e`. This confirms that an external invoker (e.g. a developer manually invoking `docker exec -e WCE_E2E_FIXTURES=1 wp eval-file ...`) can drive the gate.

**Critical caveat: this does NOT validate the FPM propagation path that the suite actually uses.** Playwright tests drive browser requests, which reach PHP via FPM workers. The FPM containers' default environment was probed:

```
$ docker exec wce_free_php_fpm sh -c 'echo "WCE_E2E_FIXTURES=$WCE_E2E_FIXTURES (raw env)"'
WCE_E2E_FIXTURES= (raw env)

$ docker exec wce_premium_php_fpm sh -c 'echo "WCE_E2E_FIXTURES=$WCE_E2E_FIXTURES (raw env)"'
WCE_E2E_FIXTURES= (raw env)
```

The FPM containers have empty `WCE_E2E_FIXTURES` because:
- `docker/{free,premium}-site/docker-compose.yml` `php-fpm.environment:` block forwards only `DB_NAME`, `WP_HOME`, `WP_SITEURL` (verified by reading the file).
- `docker/{free,premium}-site/php/yz-custom-pool.conf` `env[]` directives forward the same three variables only (verified).

Therefore, **Phase 6/7 fixture-exercising tests will not discover the fixtures until the docker-compose `environment:` block and PHP-FPM pool conf are extended to forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH`.** This is documented inline in `tests/e2e/shared/global-setup.ts:19–33`, in the e2e-3-3 generator-result-1.md Coordination notes, and in the e2e-3-3 evaluator-result-2.md carry-forward 1.

**Status: CLI containers PROPAGATED (manual-invocation path works); FPM containers NOT-PROPAGATED (browser path needs three-layer forwarding). Routed to H1 in Section 1.**

The Phase 3 deliverables themselves do not own the docker-file modification (it was explicitly out of scope). The H1 finding routes the fix to a follow-up task before e2e-6-1.

### Phase 4 Readiness

Phase 4 authors `.frameworks/praxis/routes/run-e2e/SKILL.md`. It consumes:

- **The Playwright config (post-Phase-3, with globalSetup/globalTeardown wired):** Verified parse-clean by the lifecycle smoke (runs to completion, exits 0). Phase 4 can call `npx playwright test --project=...` against any of the six configured projects and trust the config will load.

- **The mu-plugin + fixture tree (reachable via WCE_E2E_FIXTURES env var):** Reachable in principle (the gate fires when the env var is `'1'` and PHP can read it). Reachable in practice via FPM only after the H1 docker-stack fix lands. Phase 4 should document the H1 prerequisite as part of the route's "Setup before first run" section so any human invoking the route is told to update the docker-stack first.

- **The cleanup contract (tests-never-commit invariant):** Solid. The lifecycle smoke verified clean post-conditions. The route's AI-cleanup-on-crash subagent can rely on `git status` and `git diff site/web/app/themes/` as the source of truth.

**Phase 4 readiness: GOOD with one named prerequisite (H1).** Phase 4 can begin authoring the route file immediately. The H1 fix is parallelisable with Phase 4 task work — they do not block each other, and Phase 4's route documentation should incorporate the H1 prerequisite as a setup step. If H1 is not addressed before Phase 6/7 begins, the fixture-exercising scenarios will fail to discover fixtures and the failure mode will be diagnosed via the trace-summariser as a missing-section error rather than a propagation gap, which would extend the diagnostic loop.

---

## Recommendation: APPROVE

Phase 3 delivers a clean, structurally complete fixture-isolation surface. All three implementation tasks landed within their pipelines (e2e-3-1 with zero iterations, e2e-3-2 with zero, e2e-3-3 with one). The cross-task coordination concern (path-parity composition between e2e-3-1 and e2e-3-3) was caught by e2e-3-3's evaluator at iteration 1 and resolved at iteration 2 via the in-task patch to e2e-3-1's deliverable — exactly the failure-mode the cross-source-schema-parity lesson and S7 compatibility table exist to surface. The deviation accounting is correct (current_count: 5, tasks_with_deviations correctly enumerated).

All Validation Results checks pass. All Phase-3-Specific Analyses dimensions pass. Acceptance criterion A4 is `Confirmed` with cross-task evidence. Tests-never-commit invariant verified live. Cross-source schema parity audit clean across five identifiers and seven sources. Vitest exclude tightened.

The single High finding (H1, FPM env-var propagation gap) is OUT OF SCOPE for Phase 3's deliverables (docker-file modification was explicitly forbidden) and is well-documented inline in the source code, in the generator handoff, and in the evaluator carry-forward. It must be addressed before e2e-6-1 begins; it does not block Phase 4. Routing it as a follow-up infrastructure task (or as setup steps in Phase 4's run-e2e route) is the appropriate scope.

Recommended in-scope actions before Phase 4 begins:
- None blocking.

Recommended actions before Phase 6 begins:
- **H1 (High):** Update `docker/{free,premium}-site/docker-compose.yml` and `docker/{free,premium}-site/php/yz-custom-pool.conf` to forward `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` to the FPM containers.

Recommended at-leisure actions (Section 2/3 routings):
- **Section 2:** Author `playwright-globalsetup-failure-skips-globalteardown.md` and `docker-runner-env-var-propagation-is-three-layers.md` lessons; bump `fixture-isolation-for-round-trip-tests` weight from 4 to 5.
- **Section 3:** Author `coding/playwright-lifecycle.md` template (priority medium); author `coding/mu-plugin.md` template (priority low); add "Coordination notes" standard section to generator-result handoff template; extend evaluator template with WP-CLI `--skip-themes` brittleness note.
- **M1:** Update project-plan.md line 125 to reflect the corrected `.wce.yml` shape.
- **M2:** Add `function_exists('app')` guard to the `wp_loaded` hook in `tests/e2e/mu-plugin/wce-e2e-fixtures.php`.
- **L3:** Add `npm run lint:e2e-fixtures` alias.

Phase 3 is sound. Approve and proceed to Phase 4.

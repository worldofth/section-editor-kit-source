# Evaluator Prompt — ftc-8-1

You are an evaluator validating the chain-extension of the free-tier kitchen-sink fixture + Playwright spec produced by ftc-8-1's generator.

This evaluator adapts `templates/evaluator/prompt.md`. The full suite of TypeScript mechanical checks applies (type-check / lint / test / build). PHP test gate is stripped (no PHP edits in this task). The browser phase uses the **Playwright-Dispatch Variant** (per `evaluator/prompt.md` Phase 2 Playwright-Dispatch Variant kitchen-sink-flavour) rather than the agent-browser interactive flow — the deliverable IS a Playwright spec, and the validation runs the spec against the free Docker site.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`. Use that as the literal working directory for every Bash command (`cd /data/projects/wp-component-editor/ && ...`).

## Inputs

Read these handoff and source files before evaluating:

- `handoffs/generator-result-<N>.md` (the latest iteration produced by the generator) — passed via the dispatch's dynamic handoff context
- `handoffs/process-reflection-generator.md` if present
- The two deliverable files modified by the generator: `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` and `tests/e2e/free/kitchen-sink.spec.ts`
- The static context files placed for the generator: `generator/scope.md` and `generator/field-type-yaml-recipes.md` (these tell you what was supposed to be covered)
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — the canonical kitchen-sink gap manifest (cross-check the generator's scope claim against this)
- `src/components/FieldRenderer.tsx` — the React-side switch / registry (for reachability cross-check)
- `tests/e2e/utils/parseHiddenInputWrapper.ts` — the canonical helper (helper-discipline grep input)

## Phase 1 — Mechanical Checks

Run these commands in order; treat any non-zero exit code as a failure.

### 1.1 — Docker preflight

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible SITE=free
```

The free Docker site must be reachable before the Playwright dispatch. If the free site is not accessible, do NOT run the dispatch — surface the environmental issue and re-attempt after `make up SITE=free` followed by `make isAccessible SITE=free`. Treat an inaccessible site as a Phase 1 mechanical failure.

### 1.2 — TypeScript suite

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
```

Each must exit 0. Apply `test-failures-never-out-of-scope` (weight 5): a failure here is never `baseline:true` pass-eligible — regardless of whether the failure names a file outside the generator's diff. If a failure surfaces, the task is `iterate` (or `fail` on iteration 3); the orchestrator routes any environmental escalation to a separate fix commit before the next attempt.

### 1.3 — Lint:config gates

```
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
cd /data/projects/wp-component-editor/ && npm run lint:config
```

Both must exit 0. `lint:config:field-types` validates every field-type YAML against `field-type.schema.json`; `lint:config` validates section-config YAMLs (including the kitchen-sink fixture being extended) against `component.schema.json`. A failure here typically means the generator authored a malformed YAML entry — read the script output, name the specific YAML and field, and route back to the generator with the exact offending entry verbatim in the evaluator-result handoff.

### 1.4 — Bundle rebuild

```
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Both must complete. Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): the Playwright dispatch exercises the rendered bundle. Before dispatching, confirm:

```
stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js
stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js
```

Each bundle's mtime must be newer than the latest mtime of any `.ts` / `.tsx` file touched by the generator (run `git diff --name-only` to enumerate). If a source file is newer than its corresponding bundle, the dispatch is unsafe — re-run `npm run build:free && npm run build:premium` and re-check before dispatching.

## Phase 2 — Playwright-Dispatch Variant

Use the Playwright-Dispatch Variant from `evaluator/prompt.md` Phase 2. The variant covers pre-dispatch environmental checks, per-environment wall-clock measurement, sequential-dispatch artefact preservation, post-run cleanup verification, and triage via `evaluator/playwright-failure-taxonomy.md`.

### 2.1 — Pre-dispatch sanity

- WordPress permalink_structure: confirm via `make ps SITE=free` shows the WP container up. The kitchen-sink spec dispatches against the free site only.
- Environment variable propagation: confirm `WCE_E2E_FIXTURES` is propagated through to the FPM container per `docker-runner-env-var-propagation-is-three-layers` (weight 3) — typically set in `playwright.config.ts`'s globalSetup; verify by inspecting that file at task time.
- Leftover-mu-plugin scan: `ls site/web/app/mu-plugins/` should not show any test-only mu-plugin leftover from prior dispatches (the `wce-e2e-fixtures.php` is in `tests/e2e/mu-plugin/`, NOT mounted into `site/web/app/mu-plugins/` until the globalSetup copy-mount); if a stray copy is present, fail with `nginx-or-mu-plugin-residue` and surface for cleanup before re-dispatch.

### 2.2 — Wall-clock measurement

Wrap each dispatch with `date +%s%3N` deltas:

```
cd /data/projects/wp-component-editor/ && START=$(date +%s%3N) && npx playwright test --project=setup-free --output=test-results/setup-free; END=$(date +%s%3N); echo "setup-free elapsed: $((END - START)) ms"

cd /data/projects/wp-component-editor/ && START=$(date +%s%3N) && npx playwright test --project=kitchen-sink-free --output=test-results/kitchen-sink-free; END=$(date +%s%3N); echo "kitchen-sink-free elapsed: $((END - START)) ms"
```

Note the `--output` argument per Feedback rule `Playwright output dirs nest under test-results/`: use `--output test-results/<name>` (nested), never `test-results-<name>` at the repo root.

The per-environment kitchen-sink wall-clock budget is 300,000 ms (5 minutes). If the dispatch exceeds the budget, surface as a finding with the per-chain breakdown (if any chain exceeded 60,000 ms, name it explicitly per `playwright-kitchen-sink.md`'s chain-split heuristic).

### 2.3 — Triage on failure

If the dispatch fails, classify per `evaluator/playwright-failure-taxonomy.md`. Five canonical entries (ERR_NETWORK_CHANGED, strpos null, Unexpected token '<' from REST POST, wp-login.php 404, Target page closed) and an open-ended append rule for novel shapes. Capture the failure verbatim in the evaluator-result handoff under `errors[]` with `output:` containing the raw stderr. Never summarise the failure output.

For a Layer 2 / Layer 3 failure that diagnoses to a real production bug (e.g., a save-handler bug that silently drops a specific field type's value), surface as a fix-in-scope opportunity per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4). The generator's iteration handoff should then propose the in-scope fix; the evaluator allows the iteration to land.

### 2.4 — Cleanup invariant

After the dispatch:

```
cd /data/projects/wp-component-editor/ && git status site/web/app/mu-plugins/   # must be clean
cd /data/projects/wp-component-editor/ && git diff site/web/app/themes/         # must be empty
cd /data/projects/wp-component-editor/ && git status tests/e2e/fixtures/        # only kitchen-sink-free.yaml diff (the deliverable)
```

Per `fixture-isolation-for-round-trip-tests` (weight 5): residue is a hard fail. Per `playwright-kitchen-sink.md`'s cleanup invariant: the per-chain afterAll cleanup is non-negotiable.

## Phase 3 — Qualitative Review

Review the deliverable against the dimensions below. Capture findings (with severity + verbatim quote where applicable) in the evaluator-result handoff.

### 3.1 — Extension Scope Coverage Audit (task-specific, REQUIRED)

Read `generator/scope.md` and confirm every in-scope field type was added to BOTH:

1. `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` (an entry in the `fields:` array with the correct `type:` value)
2. `tests/e2e/free/kitchen-sink.spec.ts` Chain 4 `sectionValues` (a key with a representative value)

Use the table shape:

| Field type | Added to YAML? | Added to Chain 4 sectionValues? | Layer-3 toMatchObject assertion? | Reachability check (component / YAML / Blade) | Notes |
|---|---|---|---|---|---|
| email | ✓ | ✓ | ✓ | ✓ / ✓ / ✓ | |
| ... | | | | | |

A row with ✗ in any column is a finding (severity depends on whether the gap is annotated as a reachability blocker or an authoring miss).

### 3.2 — Cross-Source Schema Parity Audit (task-specific, REQUIRED)

Per `cross-source-schema-parity` (weight 5): every field handle in `kitchen-sink-free.yaml` should agree byte-for-byte with the same string in the Chain 4 / Chain 4.3 sectionValues and the Chain 4 Layer-3 toMatchObject assertion.

For each in-scope field handle, run:

```
cd /data/projects/wp-component-editor/ && rg -F "'<handle>'" tests/e2e/free/kitchen-sink.spec.ts
```

Expected hit count: at least 2 (Chain 4 sectionValues key + Chain 4.3 sectionValues key) and ideally 3+ if the Chain 4 Layer-3 toMatchObject names it explicitly.

A mismatch (e.g., `email_field` in the YAML but `emailField` in the spec) is a high-severity finding. Capture the exact divergence verbatim.

### 3.3 — Helper Discipline Audit (task-specific, REQUIRED)

Per `cross-spec-test-helper-duplication-silent-drift` (weight 4): NO new inline copy of `parseHiddenInputWrapper`'s discriminator was introduced.

```
cd /data/projects/wp-component-editor/ && rg -F '$wceWrapper' tests/e2e/free/kitchen-sink.spec.ts
cd /data/projects/wp-component-editor/ && rg -F 'topLevelKeys' tests/e2e/free/kitchen-sink.spec.ts
```

Both should return zero hits if Chain 4.3 was extended cleanly. If a hit appears in a new context (i.e., not the existing Chain 4.3 inline parsing that pre-dates the helper), surface as a finding and prescribe the shared-helper extraction.

### 3.4 — Reachability Annotation Audit (task-specific)

For every field type the generator flagged as reachability-blocked (in the generator-result handoff), confirm the spec annotates the gap via `test.info().annotations.push({ type: 'structural-gap', ... })` or `test.skip(true, '<reason>')`. A silent omission (the field is in the YAML but absent from the assertion list without annotation) is a high-severity finding.

### 3.5 — Validations-Array Correctness (task-specific)

Confirm the task's `validations` array in `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` is `[type-check, lint, test, build, browser]`. The generator should not need to modify this — the orchestrator wrote it at task-creation time — but a documentation-time correction may be needed if a deviation surfaced.

### 3.6 — Layer-2-as-bug-surfacer Audit

Per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4): if the Playwright dispatch surfaced a Layer-2 / Layer-3 failure that traces to a real production bug, the generator should have either:
- Fixed the bug in scope (with a deviation entry naming the fix), OR
- Surfaced the bug as an out-of-scope blocker (with the fix punted to a follow-up task)

Either outcome is acceptable. The unacceptable outcome is the generator papering over the failure with an `if (path-exists)` guard or removing the assertion. Confirm neither happened.

### 3.7 — Standard qualitative review dimensions

Apply the standard `evaluator/prompt.md` Phase 3 dimensions where applicable to this task:

- **TypeScript discipline** in the spec file: appropriate types, no `any` introductions unless justified, proper Page / Playwright type usage.
- **React/component conventions**: not applicable — this task does not touch React source.
- **Test design**: each new assertion is structurally distinct (Layer 1 covers UI, Layer 2 covers on-disk, Layer 3 covers fragments-render); no Layer-1-in-disguise (e.g., re-rendering the form and asserting against the re-render). Per `playwright-spec-multi-layer-assertion-shape` (weight 4).
- **Fixture isolation**: round-trip targets use timestamp-suffixed handles; the committed `kitchen-sink-free.yaml` is the source-of-truth for Chain 4/4.3 but is NOT overwritten by the round-trip. Per `fixture-isolation-for-round-trip-tests` (weight 5).
- **JSON Validity for Config Files**: not applicable (no JSON/JSONC files touched).
- **Bundle Freshness Check** (already covered in Phase 1.4).

## Phase 4 — Verdict

Verdict rules per `evaluator/prompt.md` (Option A — `test-failures-never-out-of-scope` wins):

- **`pass`** — All Phase 1 mechanical checks exit 0, Phase 2 Playwright dispatch passes with cleanup-invariant clean, Phase 3 qualitative review surfaces zero critical or high findings (low-severity findings are recorded but do not block).
- **`iterate`** — Any mechanical check fails, the Playwright dispatch fails, the cleanup invariant fails, or Phase 3 surfaces a critical or high finding. The generator gets one more attempt to land iteration N+1.
- **`fail`** — Three iterations have completed and the task is still not pass-eligible. The orchestrator escalates.

Write the verdict and all findings to `handoffs/evaluator-result-<N>.md` per the template at `.context/praxis/templates/handoff/evaluator-result.md`. The errors[] array contains verbatim stderr from any failure; the findings[] array captures Phase 3 qualitative findings with severity and verbatim quotes.

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- Do NOT edit the deliverable files. The evaluator only reads + asserts.
- Do NOT skip the cleanup-invariant check, even on a successful dispatch.
- Do NOT pass a task with `baseline:true` failures. The `baseline:true` flag is descriptive metadata, not pass-eligible per the Option A reconciliation with `test-failures-never-out-of-scope`.
- Do NOT auto-commit or stage anything. The orchestrator owns all git ops.

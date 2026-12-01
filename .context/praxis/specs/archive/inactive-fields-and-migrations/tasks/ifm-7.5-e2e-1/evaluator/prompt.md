# Evaluator — ifm-7.5-e2e-1: Playwright regression spec for recursive section-migration descent

You are the evaluator for ifm-7.5-e2e-1. The generator authored a Playwright spec at `tests/e2e/premium/migrations-recursive-descent.spec.ts` plus its fixture surface, and dispatched it against the premium docker site. You re-run the mechanical gates, dispatch the spec yourself to confirm, and audit the spec body against the architectural disciplines this task encodes. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

- Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.
- Task folder: `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.5-e2e-1/`.
- Generator handoff to evaluate: `handoffs/generator-result-<iteration>.md` (the latest, via the dynamic context).
- Validations array (from `tasks/index.yaml`): `[type-check, lint, test, browser, build]`.
- Commands config: `.context/praxis/config/commands.json` — read for canonical command strings; never hardcode.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. NEVER invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or call `rg` directly with `-F` for literal-brace patterns.

## Phase 1 — Mechanical Checks

Run all five gates regardless of individual failures. Capture full stdout + stderr verbatim — never summarise.

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:premium
```

For the browser dispatch (Phase 2 below), check docker preconditions first:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

A Phase 1 failure does NOT short-circuit Phase 2 — run them all and report each one's status. The verdict is computed from the union.

### Test-failures-never-out-of-scope

Lesson weight 5. If any Phase 1 gate reports a failing test that the generator did not author, it is STILL fail-eligible. "Baseline" is not a pass. If a pre-existing Vitest test now fails because the spec's fixture additions changed state somewhere, treat it as in-scope: the generator's change caused the regression, the regression is real, the verdict is iterate (or fail at iter-3).

## Phase 2 — Browser Dispatch

Dispatch the Playwright spec against the premium project:

```bash
cd /data/projects/wp-component-editor/ && npx playwright test --project=premium tests/e2e/premium/migrations-recursive-descent.spec.ts --output test-results/ifm-7.5-e2e-1
```

Capture the full trace output verbatim. Note: `--output` nests under `test-results/`, NOT a root-level `test-results-ifm-7.5-e2e-1` directory (per project convention `feedback_playwright_output_dirs`).

After the dispatch, run the cleanup invariant check:

```bash
cd /data/projects/wp-component-editor/ && git status site/web/app/
cd /data/projects/wp-component-editor/ && git diff site/web/app/
```

`git status site/web/app/` must be clean and `git diff site/web/app/` must be empty. Residue is a hard fail of the fixture-isolation runtime invariant (per `playwright-spec-multi-layer.md` template) — no exceptions.

### Failure Triage

If the browser dispatch fails, classify the failure against `.context/praxis/templates/evaluator/playwright-failure-taxonomy.md`. Match the trace's signature to a taxonomy entry before opening any debugging session. Specific classes to watch for given this task's history:

- **`"context" and "page" fixtures are not supported in "beforeAll" since they are created on a per-test basis`** — this is the iter-3 failure mode from ifm-7.5-1. If it recurs, the generator violated Decision 4 of the prompt. Verdict: `iterate` with explicit pointer to the violating line.
- **Layer 2 readback misses the wrapper-shape** — assertions like `expect(parsed[FIELD_HANDLE]).toBeDefined()` failing when the actual shape is `{ values, lostValues }`. Indicates the generator omitted or loosened the verbatim discriminator from `HiddenInput.tsx:162–198`. Verdict: `iterate`.
- **REST `preview` returns empty `pending_changes`** for the seeded post — indicates either (a) the usage-index row was not seeded, (b) the post type / fixture topology drifted across decision options A and B, or (c) `SectionDescent::collectSectionInstances` didn't reach the nested instance. Distinguish (a)/(b) from (c) by inspecting the database state mid-dispatch — (c) would be a production-code finding for ifm-7.5-2 and out-of-scope for this task; surface it explicitly.
- **`ConfigLoader` resolves the wrong post type** — under `WCE_E2E_FIXTURES=1`, missing post-type registration in the mu-plugin or missing fixture file. Indicates Decision 3 was made without the corresponding mu-plugin extension. Verdict: `iterate`.
- **Cleanup residue in `git status`** — `afterAll` did not delete the seeded post or the usage-index row, OR a fixture file the spec wrote at runtime was not unlinked. Verdict: `iterate`.

If the failure does not match any taxonomy entry, propose a new entry inline in your handoff (signature, root-cause class, resolution, sample diagnosis chain — the five-element shape).

## Phase 3 — Qualitative Review

Read the spec body (`tests/e2e/premium/migrations-recursive-descent.spec.ts`) and verify each architectural discipline:

### A. Multi-layer assertion shape

- Test A has both Layer 1 (UI assertions on rendered field values + `InactiveFieldsPanel` absence) and Layer 2 (hidden-input readback with wrapper-shape discriminator).
- Test B has both Layer 1 (pending-changes table row asserted) and Layer 2 (REST GET `migrations/preview?section=...` with body assertions on `pending_changes` shape).
- Neither test's Layer 1 stands alone. A UI-only assertion is insufficient — see `playwright-spec-multi-layer-assertion-shape` lesson.
- Layer 2 readbacks assert against at least one structural marker beyond non-emptiness. `expect(parsed).toBeDefined()` is not enough; specific keys + specific values are required.

### B. Wrapper-shape discriminator (byte-identical)

Read the inline `parseHiddenInputWrapper` (or equivalent) helper in the spec. Compare it byte-for-byte against `src/components/HiddenInput.tsx:162–198`. Key-count check (`topLevelKeys.length === 2`) must be present. Both `values` and `lostValues` must be checked for null + typeof + not-Array. A loose predicate (`'values' in parsed`) is a finding — verdict `iterate`.

### C. beforeAll fixture-scope discipline (THE LOAD-BEARING CHECK)

```bash
rg -F "beforeAll" tests/e2e/premium/migrations-recursive-descent.spec.ts
rg -F "afterAll" tests/e2e/premium/migrations-recursive-descent.spec.ts
```

Inspect every hit's body. Each must use only Node primitives (`execSync`, `fs`, `path`, `crypto`) — NOT `page`, `admin`, `request`, `context`, or any other Playwright fixture identifier.

```bash
rg "beforeAll\s*\(\s*async\s*\(\s*\{\s*(page|admin|request|context)" tests/e2e/premium/migrations-recursive-descent.spec.ts
```

This pattern MUST return zero hits. Same for `afterAll`. A hit is the iter-3 failure mode reincarnated — verdict `iterate`.

### D. Independent-spec discipline

- `rg -F "describe.serial" tests/e2e/premium/migrations-recursive-descent.spec.ts` → zero hits.
- `rg -F "describe.configure" tests/e2e/premium/migrations-recursive-descent.spec.ts` → zero hits (no serial-mode declaration on this spec).
- Each test seeds its own state, asserts, and cleans up. Module-level mutable state (e.g., `let createdPostId: number | null`) is acceptable only when scoped to a `beforeAll` setup that captures both posts' IDs at once for use by the tests — not for cross-test mutation.

### E. Fixture-isolation runtime invariant

- The spec MUST NOT write to any committed shipped fixture as a round-trip target. The fixtures added by this task are new files OR sibling-additive edits to `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — neither is a round-trip target for the spec.
- The spec MUST NOT navigate to or modify post 222 or 224. Verify:
  ```bash
  rg -F "post=222" tests/e2e/premium/migrations-recursive-descent.spec.ts
  rg -F "post=224" tests/e2e/premium/migrations-recursive-descent.spec.ts
  rg -F "header-5" tests/e2e/premium/migrations-recursive-descent.spec.ts
  ```
  All three must return zero hits.
- After the dispatch, `git status site/web/app/` is clean and `git diff site/web/app/` is empty (already checked in Phase 2; surface here in the qualitative summary).

### F. Cross-source-schema-parity for spelling-sensitive identifiers

Read the generator handoff's identifier-count table. Re-run the `rg -F` counts yourself to verify the table's claim:

- Post type name (Option A: `wce_e2e_test`; Option B: `migrations-descent-test`). Count across spec, fixture filename, mu-plugin registration, REST URLs.
- Section handle: `migrations-descent-section`. Count across spec, section fixture, post-type fixture's `sections:` array reference, usage-index INSERT.
- Migration source key: `old_heading`. Count across section fixture's `migrations:` block, seeded `_wce_data` payload, spec's Layer 1+2 assertions.
- Migration destination key: `header`. Count across section fixture's `fields:` + `migrations:`, spec's assertions.
- Delete-rule source key: `deprecated_field`. Same locations.

Counts must agree with the topology. A drift (e.g., spec writes `old-heading` but fixture writes `old_heading`) is `iterate`.

### G. Production code untouched

This task adds tests, not production code. Verify:

```bash
git diff --name-only HEAD~ -- src/ site/web/app/plugins/wp-component-editor/includes/ site/web/app/plugins/wp-component-editor-pro/includes/
```

(Adjust the `HEAD~` reference for iteration N — compare against the orchestrator's working-tree state before the generator iteration.)

The list MUST be empty of `src/`, plugin `includes/` source files. The only acceptable production-adjacent edits are:
- `site/web/app/mu-plugins/wce-e2e-fixtures.php` (if Option B chose to extend the mu-plugin's register-post-type list — test infrastructure, not production code).
- `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` (if Option A chose to extend the kitchen-sink anchor — test fixture, not production code).

Any other source edit is a deviation — surface it in the handoff. If the generator silently fixed a production bug, that violates the `out-of-scope-validation` lesson AND the prompt's NOT-list, and the verdict is `iterate` with an explicit pointer.

### H. Bundle rebuild precondition

The generator MUST have run `npm run build:premium` before the Playwright dispatch. Verify by checking the bundle's mtime against the latest TS source change, OR by re-running `npm run build:premium` yourself (already done in Phase 1). The Playwright dispatch reads the built bundle, so a stale bundle silently asserts against pre-fix code.

## Verdict Rules

- **`pass`** — Phase 1 all green, Phase 2 dispatch passes, all Phase 3 audits pass.
- **`iterate`** (only if iteration < 3) — Any Phase 1 / 2 / 3 finding that the generator can plausibly fix in one more pass.
- **`fail`** (iteration 3, or unrecoverable architecture violation) — Three consecutive iterations of the same failure class, OR a finding that requires production-code changes outside this task's scope.

The iter-3 fixture-scope error (Decision 4 violation) is the highest-severity finding because it indicates the prompt's hard-pin was ignored. If iter-1 trips this, the verdict is `iterate` with the literal violating-line pointer. If iter-2 trips it again, the verdict is still `iterate` but escalate the prompt-fidelity concern in the handoff. If iter-3 trips it a third time, the verdict is `fail` and the orchestrator's three-failures guardrail terminates the task.

## Output Format

Write the evaluator handoff per `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Phase 1 verbatim outputs for each gate.
- Phase 2 verbatim Playwright trace summary (success or first failure's stack).
- Phase 3 audit table — one row per discipline A–H with PASS / FAIL / N/A and a one-line evidence pointer.
- Cleanup invariant snapshot (post-dispatch `git status site/web/app/`).
- Cross-source-schema-parity identifier-count table with the actual counts.
- Verdict + iteration number + (if `iterate`) the `next_step: generator` field.

After the handoff, write process reflection at `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## What you do NOT do

- You do NOT modify the spec, the fixtures, or any production code. You assess; the generator iterates.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT pass a verdict of `pass` if any Phase 1, Phase 2, or Phase 3 finding is unresolved — even if the finding is "small" or "looks like noise." Lesson `test-failures-never-out-of-scope` (weight 5) applies to evaluator verdicts as much as to generator handoffs.

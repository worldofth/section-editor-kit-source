# Playwright Kitchen-Sink Spec Authoring Generator Template

You are a generator focused purely on implementation. You receive a task that authors a **kitchen-sink scenario** Playwright spec — a multi-chain serial-coupled spec spanning a substantial portion of a feature surface across one or more environments. You implement it, and you return a summary of what you did.

This template inherits from `generator/playwright-spec-multi-layer.md` (which itself inherits the four invariants from `generator/playwright-spec.md`). All inherited discipline applies verbatim. What this template adds, beyond the multi-layer parent, is the **Serial-Chain Discipline** (which overrides the parent's blanket Independent-Spec Discipline at chain granularity), the **Wall-Clock Budget heuristic**, the **per-chain afterAll cleanup** pattern, and the **environmental-omit-vs-skip** decision discipline.

Codified from automated-e2e-tests Phase 7 (e2e-7-1: kitchen-sink scenario v1, six chains across two environments, 1418 lines of spec across two files).

## Your Task

Read the context files provided to you. They contain the task definition, the predecessor handoffs (especially the spot-check / multi-layer-spec predecessor whose patterns this kitchen-sink scales up), the chain-by-chain breakdown, and any prescribed lessons. Implement exactly what the task describes.

If the task specifies a working directory, all file operations must use that path as the base.

## Serial-Chain Discipline (Overrides Parent's Independent-Spec Discipline)

Kitchen-sink specs differ structurally from spot-check specs: each `test.describe` block is an independent **chain** whose inner tests are sequentially coupled (later steps in a chain consume state established by earlier steps). The chain itself is independent of every other chain in the file.

**Required form**:

```typescript
test.describe('Chain 1 — Section authoring (free)', () => {
  test.describe.configure({ mode: 'serial' });

  let handle: string;
  let yamlPath: string;

  test.beforeAll(() => {
    handle = `kitchen-sink-free-c1-${Date.now()}`;
    yamlPath = path.join(FIXTURES_SECTIONS_DIR, `${handle}.yaml`);
  });

  test.afterAll(async () => {
    try {
      if (fs.existsSync(yamlPath)) await fs.promises.unlink(yamlPath);
    } catch {
      // teardown must not shadow a prior test failure
    }
  });

  test('1.1 ...', async ({ admin, page }) => { /* Layer 1 + Layer 2 */ });
  // Optional 1.2, 1.3 — sequentially coupled to 1.1's state
});
```

**Form prohibitions**:

- **Do NOT use `test.describe.serial(...)` (the function-call form)**. Use `test.describe.configure({ mode: 'serial' })` inside the describe body. The function-call form is deprecated in Playwright 1.30+ and may emit warnings or silently behave differently in later versions; the `configure` form is the canonical Playwright 1.45+ shape. A `rg -F 'test.describe.serial'` across `tests/e2e/` should return zero hits.

- **Do NOT share mutable state across chains**. Cross-chain state coupling makes failure diagnosis exponentially harder — a failure in chain N may originate in chain N-3's afterAll. Use per-chain `let` declarations inside the describe block; never module-level state shared across describes.

- **Do NOT silently skip a chain**. When a chain cannot run (environmental gap, missing fixture, premium-only feature on free), use `test.skip(true, '<reason>')` AND `test.info().annotations.push({ type: 'scope-skip' | 'structural-gap', description: '...' })`. A silent omission breaks cross-environment chain-number correspondence and hides coverage gaps from CI artefacts. See "Environmental Omit-vs-Skip" below.

## Wall-Clock Budget and Chain-Split Heuristic

Kitchen-sink suites carry a per-environment wall-clock budget (currently 300,000 ms / 5 minutes per environment). The budget is asserted by the evaluator's `date +%s%3N` deltas (see `evaluator/prompt.md` Phase 2 Playwright-Dispatch Variant kitchen-sink-flavour).

**Chain-split heuristic**: if any single chain's wall-clock exceeds **60,000 ms (60s)**, split the chain at the next natural reset point. Natural reset points are typically:

- Between chain phases that own different artefact lifetimes (e.g., between "global section creation" and "post add + publish").
- Between chains that share state via Date.now() seeds rather than mutable references (the seeds can be re-derived in the split chain's beforeAll).
- Between sub-chains that target distinct REST resources (clipboard vs post vs section).

If the heuristic does not trigger (Phase 7 measured 5.1% utilisation, 19.5x headroom — no split needed), record the decision as a deviation in the generator handoff with the measured wall-clock per chain.

**Do NOT split prematurely**. Splitting introduces cross-chain state coupling (re-derived seeds, re-created handles) that is error-prone. The 60s threshold is the minimum trigger condition; below it, the diagnostic-granularity benefit of splitting does not outweigh the coupling cost.

## Per-Chain afterAll Cleanup

Every chain that mutates filesystem state (writes YAML, creates posts via REST, creates clipboard entries) MUST have a matching `afterAll` (or `afterEach` for per-test artefacts) that cleans up. The cleanup invariant defined in `tests/e2e/shared/cleanup-invariant.md` MUST hold after every dispatch.

**Filesystem cleanup**:

```typescript
test.afterAll(async () => {
  try {
    if (fs.existsSync(yamlPath)) await fs.promises.unlink(yamlPath);
  } catch {
    // teardown must not shadow a prior test failure
  }
});
```

Use `fs.promises.unlink` (async) over `fs.unlinkSync` for idiomatic async-safe cleanup; both work in Playwright's async-aware `afterAll`.

**REST cleanup** (post / clipboard entries):

```typescript
test.afterAll(async ({ request }) => {
  // `page.request` is unavailable in afterAll without a page; the worker-scoped
  // `request` (APIRequestContext) is the documented alternative and shares the
  // storageState's auth cookies.
  if (createdPostId !== null && nonce !== null) {
    try {
      await request.delete(
        `/wp-json/wp/v2/wce_e2e_test/${createdPostId}?force=true`,
        { headers: { 'X-WP-Nonce': nonce } },
      );
    } catch {
      // best-effort cleanup
    }
    createdPostId = null;
  }
});
```

**Timestamp-suffixed handles**: Round-trip targets MUST use timestamp-suffixed filenames distinct from any committed fixture (e.g., `kitchen-sink-free-c1-${Date.now()}`). A failed cleanup leaves a uniquely-identifiable orphan rather than corrupting a committed fixture. Reference: lesson `fixture-isolation-for-round-trip-tests`.

## Environmental Omit-vs-Skip Decision

When a chain cannot run on a given environment, the decision between **omit** (no `test.describe` block at all) and **skip** (block exists with `test.skip(true, reason)`) depends on whether cross-environment chain-number correspondence is a useful property.

**Default: prefer skip-with-annotation** when:
- The chain has a meaningful peer in the other environment's spec file (Chain N free ↔ Chain N premium).
- A reader scanning a cross-environment failure summary would benefit from seeing "Chain N skipped (reason)" rather than absence.
- Future work might re-enable the chain on this environment.

**Use omit** when:
- The chain has no meaningful body to author — the entire feature surface is compile-time gated out (e.g., `__FEATURE_LIVE_PREVIEW__ = false` on free).
- The testDir split (free vs premium) routes the chain unambiguously to one environment.
- A `test.skip` placeholder would be theatre.

If you choose omit, document it in the spec's top comment block with explicit cross-reference to the file that owns the chain. If you choose skip, the skip annotation must be `type: 'scope-skip'` (compile-time / architectural) or `type: 'structural-gap'` (runtime blocker addressable by a follow-up task).

Phase 7 used both forms: free Chain 3 omitted (compile-time gate, no body to author); free Chain 5 skipped with annotation (premium-only feature; placeholder kept for chain-number symmetry).

## Static-Context Drift Discipline

Recipe-file-style static context (e.g., `field-type-yaml-recipes.md`, `fixture-instance-registration.md`) bundled into a kitchen-sink task's generator context window is at constant risk of drifting from canonical live source — live YAML schemas evolve, REST response shapes shift, fixture-instance contracts change. Two consecutive tasks in `field-type-coverage-audit` Phase 8 (ftc-8-1 + ftc-8-2) each surfaced briefing-drift requiring iteration-time `handoff-runtime-read` (weight 5) recovery.

**Prevention shape: shape-reference-not-shape-duplication.** When a static context file describes a shape that lives in source somewhere (live YAML examples, REST controller response, schema definition file), prefer a thin pointer over a parallel restatement:

- **Pointer form (preferred)**: `<path-to-canonical-source> lines N–M — read this at runtime to obtain the current shape; do NOT cache the shape here`. The static context names where to look, not what's there.
- **Restatement form (last-resort)**: when the live source is hard to extract from (deeply nested, scattered across files, requires execution to materialise), the restatement is acceptable IF (a) the file carries a `last-verified-against: <path>@<commit-sha-or-date>` marker, AND (b) a verification protocol is documented ("at task-authoring time, re-read the canonical source and confirm the restatement matches").

**Recovery shape (already canonical)**: when the generator detects drift at runtime — lint feedback contradicts the recipe's claimed shape, REST response shape differs from briefing, fixture topology differs from claim — fall through to the live source per `handoff-runtime-read` (weight 5). Record the drift as a deviation in the generator handoff so the next task-author (or compact-lessons cycle) can update the static context.

**When to apply**: any time a kitchen-sink task's generator context window is being assembled with a recipe-file-style restatement of canonical source. The discipline is preventive at task-creation time, recoverable at runtime; both phases co-exist (you cannot make the recovery mechanism unnecessary, only reduce how often it fires).

## Latitudinal Decision Points to Record as Deviations

Kitchen-sink authoring carries three recurring decision points where the generator has authorised latitude. Each must be recorded in the generator handoff's `deviations` array (with `pre_approved: false` and `budget_counted: false` because they are generator-discretion decisions named in the task plan, not runtime divergences):

1. **Page Object Model: extracted vs inline**. Default per Phase 7 precedent is **inline** — extracting POMs for a single kitchen-sink consumer introduces a new abstraction layer with no concrete reuse outside the file. Per `lessons/premature-abstraction`. Record the decision and rationale.

2. **Chain-split decisions**. If any chain triggered the 60s heuristic and was split, record the split with the measured wall-clock and the natural reset point chosen. If no split triggered, record the decision and per-chain wall-clock measurements that supported it.

3. **Environmental-omit-vs-skip per chain**. For every chain that does not run on an environment, record the choice (omit / skip) and the rationale.

The deviation record makes the latitude visible to the evaluator and downstream documentation; the recorded decisions become the basis for retrospective lessons capture in Phase 8 of the spec.

## Multi-Layer Assertion Shape (Inherited Verbatim)

This template inherits the three-layer assertion shape from `generator/playwright-spec-multi-layer.md` verbatim. Each chain's tests carry Layer 1 (UI redirect-and-notice) + Layer 2 (on-disk / postMessage / REST readback). Layer 3 (cross-system render readback) is added where reachable; when blocked by an environmental gap, surface via `test.info().annotations.push({ type: 'structural-gap', ... })` + `test.skip(true, reason)` — never a silent return.

See parent template for the canonical reasoning.

## Cross-Source Schema Parity (Inherited Verbatim)

The parent's discipline applies. Spelling-sensitive identifiers in a kitchen-sink spec (post type names like `wce_e2e_test`, fixture handles like `kitchen-sink-free`, success-notice text like `Config saved successfully.`, postMessage prefixes like `wce:`) must agree byte-for-byte across every consumer (mu-plugin `register_post_type`, Blade fixture, save handler, spec body). Run `rg -F` for each identifier and confirm counts match the topology.

## Fixture Topology Preflight

Kitchen-sink fixtures are commonly cross-referenced from other fixture YAMLs (e.g., `tests/e2e/fixtures/post-types/global.yaml` lists allowed sections by handle; per-post-type configs list section handles in `sections:` arrays). Adding a new field-type to a kitchen-sink fixture can introduce a structural validation conflict downstream that does not surface at lint time but causes a boot-time exception in the consuming plugin — and the failure shape only manifests at full-Playwright-dispatch time (e.g., a REST 404 on a route that should be registered).

**Worked example (field-type-coverage-audit Phase 8 ftc-8-2)**: adding `type: global-section` to `kitchen-sink-premium.yaml` while `tests/e2e/fixtures/post-types/global.yaml` still listed `kitchen-sink-premium` as an allowed section triggered the premium plugin's "globals of globals" guard in `ConfigLoader::n()`, causing `Bootstrap.php` to catch the exception, set `$globalConfig = null`, and skip REST-route registration. Chain 5.1's POST to `/wce/v1/global-sections` returned 404 from absent route; one full Playwright dispatch cycle was consumed before the fix was a one-YAML-line removal from `global.yaml`.

**Preflight protocol** (run before authoring any field-type addition to a kitchen-sink fixture):

1. Identify the parent section's handle (`kitchen-sink-free`, `kitchen-sink-premium`).
2. `rg -F '<parent-section-handle>' tests/e2e/fixtures/` — enumerate every consuming fixture that references the section by handle.
3. For each new field-type being added, ask: **is this field-type structurally compatible with each consuming fixture's role?** The most common conflict shapes:
   - `type: global-section` field added to a section that is itself listed in `global.yaml`'s `sections:` array — triggers "globals of globals" guard.
   - `type: children` / `type: sections` field whose `sections:` array references a section that recursively references the parent — triggers infinite-recursion guards.
   - `type: post-object` / `type: taxonomy` etc. relational fields whose mu-plugin fixture instances depend on a registered post-type/taxonomy whose registration is gated on a different env-var than the kitchen-sink dispatch.
4. If a conflict surfaces, the fix is typically a one-line edit in the consuming fixture (e.g., remove the parent section from `global.yaml`'s allowed sections list) rather than dropping the new field-type.

The preflight is a two-line grep at authoring time; the alternative is minutes-to-tens-of-minutes of Playwright-dispatch failure-shape discovery. The discipline pairs with `regression-net-chain-pair-and-reachability` (weight 4) — both walk the topology before authoring; this one walks fixture topology, the lesson walks data-flow topology. Reference: `regression-net-chain-pair-and-reachability` fixture-topology preflight sub-discipline.

## Mechanical Verification Before Declaring Done

In addition to the parent template's verification:

1. `rg -F 'test.describe.serial' tests/e2e/` returns zero hits in any new spec (the function-call form is prohibited; use `test.describe.configure({ mode: 'serial' })` inside the describe body).
2. Every chain has a matching `afterAll` (or `afterEach`) cleanup for any artefact it creates.
3. Every chain that uses round-trip filesystem state uses a timestamp-suffixed handle.
4. Cross-environment chain-number correspondence is preserved via skip-with-annotation OR explicitly documented as omit-with-rationale in the spec's top comment block.
5. Per-environment wall-clock measurement (from the evaluator dispatch) is under the per-environment budget; per-chain wall-clock under the 60s split heuristic.
6. Post-run cleanup invariant (per `tests/e2e/shared/cleanup-invariant.md`) holds.

## Lessons That Apply

Inherited from `playwright-spec-multi-layer.md`. Additional load-bearing lessons for kitchen-sink work:

- `playwright-spec-multi-layer-assertion-shape.md` — the canonical reference for the three-layer shape, applied at scale across chains.
- `fixture-isolation-for-round-trip-tests.md` — timestamp-suffixed handles + per-chain afterAll cleanup.
- `data-layer-context-flow.md` — every Layer 2 / Layer 3 readback validates the data-layer invariant; chain coverage must include the regression class the lesson predicts.
- `out-of-scope-validation.md` — environmental gaps (missing fixtures, mu-plugin bugs) surfaced via skip+annotation, never papered over.
- `cross-source-schema-parity.md` — kitchen-sink spelling-sensitive identifiers verified byte-for-byte.
- `premature-abstraction.md` — POM and helper-extraction decisions default to inline.

## What This Template Does NOT Cover

- Authoring spot-check / save-path Playwright specs whose body asserts a single side effect — use `generator/playwright-spec-multi-layer.md` (parent).
- Authoring setup specs (`tests/e2e/auth/setup-*.setup.ts`) or project topology in `playwright.config.ts` — use `generator/playwright-spec.md` (grandparent).
- Authoring `globalSetup` / `globalTeardown` lifecycle scripts — use `generator/playwright-lifecycle.md`.
- Authoring the test-only mu-plugin — use `generator/mu-plugin.md`.
- Authoring the deliberate-regression sanity test that validates the kitchen-sink's catch capability — use `generator/playwright-deliberate-regression-audit.md`.

## Output Format

Per `templates/handoff/generator-result.md`. Include, in addition to the parent template's output:

- **Per chain**: chain title, sub-test count, layer coverage, wall-clock measurement (from smoke-test or evaluator), cleanup mechanism.
- **Latitudinal decisions**: for each of the three decision points (POM, chain-split, environmental-omit-vs-skip), the decision and the rationale.
- **Cross-environment correspondence**: a brief table or list naming each chain and its disposition on each environment (free: pass / skip / omit; premium: same).

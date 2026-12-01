# Evaluator Prompt — e2e-7.6-2

You are evaluating the generator's authoring of **Chain 4.4** in both kitchen-sink spec files. Chain 4.4 is the null-config-path sibling of Chain 4.3 — it exercises the regressed `else` branch of `reconcileFields` in `src/lib/sectionsDataLayer.ts` that Chain 4.3 cannot reach. The deliverable closes **C3** from the Phase 7.5 review.

This task has full validations: `type-check`, `lint`, `test`, `build`, `browser`. Adapt `evaluator/prompt.md` (the standard template) for this task's needs.

## Working directory

`/data/projects/wp-component-editor/`

All `cd <working-directory> && ...` example commands below use this absolute path. Do not leave any literal `{working-directory}` placeholder in your work.

## Read first

1. `handoffs/generator-result-{N}.md` (latest iteration) — the generator's claims about what was done.
2. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md` — the static-context briefing that scoped the task. Use it to verify the generator's claims align with task scope.
3. `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts` — read both Chain 4.4 blocks in full.
4. `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — verify the seeded handle is NOT in the sections list.
5. `tests/e2e/fixtures/sections/` — verify no fixture file exists for the seeded handle.
6. `git diff --stat` and `git status` — verify scope containment.

## Phase 1: Mechanical Checks

Per `.context/praxis/config/commands.json`, the validations for this task are: `type-check`, `lint`, `test`, `build`, `browser`. Run each and capture the verbatim output.

### 1.1 — type-check

```
cd /data/projects/wp-component-editor && npm run type-check
```

Expected: green (zero errors).

### 1.2 — lint

```
cd /data/projects/wp-component-editor && npm run lint
```

Expected: green (zero warnings).

### 1.3 — test (Vitest)

```
cd /data/projects/wp-component-editor && npm test
```

Expected: green (no regressions in the unit suite from Chain 4.4 imports or any side-effect).

### 1.4 — build:free + build:premium

```
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
```

Expected: both green. The build is a regression check for incidental TypeScript breakage from the Chain 4.4 spec file edits — Chain 4.4 itself is a test spec (not in the bundle), but if the spec file imports anything that breaks the build, this surfaces it.

If any of the four checks fail, capture the verbatim error output (never summarise — quote the literal stderr/stdout). Verdict `iterate` and quote the failures so the generator can fix them.

## Phase 2: Browser Dispatch

The load-bearing acceptance check. Chain 4.4 must PASS on both environments against the current (correct) source code.

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --grep "Chain 4.4" --output=test-results/e2e-7.6-2-eval-free
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --grep "Chain 4.4" --output=test-results/e2e-7.6-2-eval-premium
```

Note the `--output test-results/<name>` form (subdirectory of `test-results/`, NOT sibling). This is the convention enforced by e2e-7.6-1's sweep + the user's `feedback_playwright_output_dirs.md` memory.

Expected: both invocations return `1 passed`. If either fails, the generator has NOT closed C3 — diagnose and verdict `iterate`. If the test is `.skip`'d or `.fail`'d, that's a forbidden annotation per the briefing — verdict `iterate` regardless.

Also dispatch the FULL kitchen-sink suite on both environments to verify Chain 4.4 didn't regress sibling chains:

```
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-free --output=test-results/e2e-7.6-2-eval-free-full
cd /data/projects/wp-component-editor && npx playwright test --project=kitchen-sink-premium --output=test-results/e2e-7.6-2-eval-premium-full
```

Expected counts:
- kitchen-sink-free: previously 12 passed + 2 skipped → now **13 passed + 2 skipped** (Chain 4.4 adds one passing test).
- kitchen-sink-premium: previously 14 passed + 0 skipped → now **15 passed + 0 skipped**.

If counts diverge from expected, capture the diff and verdict `iterate`.

### Cleanup invariant

After the full dispatch, verify no orphan `wce_e2e_test` posts remain. The generator's afterAll cleanup should handle this. Run:

```
cd /data/projects/wp-component-editor && git status site/web/app/mu-plugins/
cd /data/projects/wp-component-editor && git diff site/web/app/themes/
cd /data/projects/wp-component-editor && git diff tests/e2e/fixtures/
```

Expected: all clean (no mu-plugin residue, no theme drift, no fixture mutation). If any return modifications, verdict `iterate`.

## Phase 3: Qualitative Review

Read both Chain 4.4 blocks in full. Assess:

### 3.1 — Cross-environment correspondence

Free Chain 4.4 and premium Chain 4.4 must have parallel structure:
- Same describe block shape
- Same Layer 1 / Layer 2 split
- Same load-bearing assertion shape (`expect(sections).toHaveLength(1)` and `expect(sections[0]).toMatchObject({ _handle: 'unresolvable-section-handle' })`)
- Only differences: per-environment data values (section label, post title) and container name (`wce_free_php_cli` vs `wce_premium_php_cli`)

Use `diff <(grep -A 80 "Chain 4.4" tests/e2e/free/kitchen-sink.spec.ts) <(grep -A 80 "Chain 4.4" tests/e2e/premium/kitchen-sink.spec.ts)` (or read both manually) to verify parallelism. Document any unexpected divergence in your handoff.

### 3.2 — Predecessor corrections applied

Verify Chain 4.4 applies all three Chain 4.3 corrections:

- **WP-CLI shell-out** for `_wce_data` seeding: grep for `execFileSync` and verify the `docker exec ... wp post meta update` shell-out exists in both Chain 4.4 blocks. NO `meta: { _wce_data: ... }` in REST POST body.
- **Envelope shape**: the seeded JSON envelope must be `{ content: [{ _handle: 'unresolvable-section-handle', ... }] }` — keyed by field handle `content`, NOT literal `sections`. Read the JSON in the seed call.
- **Form submit via `form#post.submit()`**: grep for `form#post` and `\.submit\(\)`. NO `page.click('#publish')` in Chain 4.4.

If any correction is missing, verdict `iterate` and quote the missing pattern.

### 3.3 — Section handle is unresolvable

Verify:

```
rg "unresolvable-section-handle" tests/e2e/fixtures/
```

Expected: zero matches under `tests/e2e/fixtures/` (the handle must NOT be in the fixture).

```
ls tests/e2e/fixtures/sections/
```

Expected: no `unresolvable-section-handle.yaml` file.

If either check surfaces the handle in the fixture, the generator has either (a) modified the fixture (forbidden — verdict `iterate`) OR (b) misread the briefing's design (verdict `iterate`). Quote the conflict in your handoff.

### 3.4 — Chain 4.4 is additive

Verify Chain 4.3 and all other chains in both spec files are byte-identical to HEAD before the e2e-7.6-2 generator ran. Use:

```
git diff HEAD~ tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
```

Expected: only Chain 4.4 additions + the top-of-file chain-list comment update (per acceptance criterion #7). NO modifications to Chain 1, 2, 3, 4, 4.1, 4.2, 4.3, 5, 6, helpers, or imports (other than `execFileSync` if not already present, which is unlikely since Chain 4.3 added it).

If pre-existing chains are modified, verdict `iterate` and quote the diff.

### 3.5 — Load-bearing assertion shape

The Layer 2 assertion is what makes Chain 4.4 a regression-net. Read it carefully:

- It must read the hidden input value via `page.locator('input[name="wce_data"][type="hidden"]').first().getAttribute('value')`.
- It must parse the value as JSON.
- It must access `wceData[fieldHandle]` where `fieldHandle = 'content'` (NOT `wceData.sections` or `wceData.content` as a literal).
- It must assert `toHaveLength(1)` (the load-bearing check — would FAIL if regressed source replaces `else` branch's `Array.isArray(currentValue) ? currentValue : []` with `[]`).
- It must assert `toMatchObject({ _handle: 'unresolvable-section-handle' })` to confirm the seeded section is preserved.

If the assertion shape is weakened (e.g., `expect(sections).toBeDefined()` instead of `.toHaveLength(1)`), verdict `iterate` — the chain would falsely pass on the regressed source.

### 3.6 — Scope containment

Verify the generator did not exceed scope:

```
cd /data/projects/wp-component-editor && git status --short
```

Expected modifications:
- `tests/e2e/free/kitchen-sink.spec.ts`
- `tests/e2e/premium/kitchen-sink.spec.ts`
- (Plus task-folder bookkeeping under `tasks/e2e-7.6-2/handoffs/`.)

Forbidden modifications:
- Anything under `src/`
- `tests/e2e/fixtures/` (any file)
- `tests/e2e/shared/` or `tests/e2e/mu-plugin/`
- Other spec files (chain-isolation: this task touches only the two kitchen-sink specs)
- Templates under `.context/praxis/templates/`
- `.frameworks/praxis/`

If forbidden modifications are present, verdict `iterate` (or `fail` on iteration 3).

## Verdict Rules

- **pass** — all four mechanical checks green; both Chain 4.4 dispatches return 1 passed; full kitchen-sink dispatch counts match expected (free 13+2, premium 15+0); cleanup invariant clean; cross-environment parallelism preserved; all three predecessor corrections applied; unresolvable handle is genuinely unresolvable; Chain 4.4 is purely additive; load-bearing assertion shape is correct; scope contained.
- **iterate** — any single-fix gap the generator can correct mechanically. Quote the specific gap so iter-N+1 can fix it.
- **fail** (iteration 3 only) — if iter-3 still has gaps. Per SKILL.md, iteration 3 verdict is `pass` or `fail`, never `iterate`.

## Output Format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- **Phase 1 results** — verbatim output of each of the four mechanical checks.
- **Phase 2 results** — verbatim output of both targeted Chain 4.4 dispatches + both full kitchen-sink dispatches; confirmation of expected counts (free 13+2, premium 15+0); cleanup invariant verbatim output.
- **Phase 3 results** — qualitative review per sub-section (3.1–3.6).
- **Verdict** + reasoning.
- **Wall-clock measurements** for both Chain 4.4 dispatches (informational; budget is 60s per chain).

After completing the evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- You do not fix anything. You verify and report.
- You do not edit Chain 4.4 yourself even if you spot a clearly-fixable issue. The verdict is the channel for surfacing fixes.
- You do not run the deliberate-regression audit (e2e-7.6-3's scope). You verify Chain 4.4 PASSES on the current source — the audit is what verifies it CATCHES the regression.
- You do not rebuild the bundle. The bundle is for the audit, not for Chain 4.4's evaluation.
- You do not modify any source code under `src/` even if Chain 4.4's failure points at a real product bug. Surface the bug as a finding; don't silently fix.

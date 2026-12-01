# Evaluator Result — ar-1-1: Uniform execFileSync conversion + lesson folding

```yaml
# Evaluator Result: ar-1-1

# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Phase 1: Mechanical Checks

### Type-check

Command: `npm run type-check`
Exit code: 0

```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

Clean. No errors.

### Lint

Command: `npm run lint`
Exit code: 0

```
> wp-component-editor@0.0.0 lint
> eslint .
```

Clean. No errors or warnings.

---

## Phase 2: Subprocess Zero-Residue Sweep

### Negative sweep (must be zero)

Command (single invocation with `;` chaining):

```bash
rg -F 'execSync(' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
rg -F 'shell: true' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts ; \
rg -F 'shell:true' tests/e2e/premium/migrations-recursive-descent.spec.ts tests/e2e/premium/mass-migration-admin.spec.ts
```

Result: zero matches for all three patterns. Exit condition: all three `rg` invocations returned exit 1 (no matches). **Gate: PASS.**

### Positive shape and container-name decoupling

```bash
rg -Fn "execFileSync('docker'" <both files>
rg -Fn 'DOCKER_CLI_CONTAINER_PREMIUM' <both files>
rg -Fn 'wce_premium_php_cli' <both files>
rg -Fn 'DOCKER_PREMIUM_CLI' tests/e2e/premium/migrations-recursive-descent.spec.ts
```

Results:
- `execFileSync('docker'` — present at every former call site (8 sites in migrations-recursive-descent, 40+ sites in mass-migration-admin including comments/headers). Confirmed.
- `DOCKER_CLI_CONTAINER_PREMIUM` — imported at line 46 in migrations spec and line 42 in mass-migration spec; used at every `'exec', DOCKER_CLI_CONTAINER_PREMIUM` call site in both files. Confirmed.
- `wce_premium_php_cli` — **zero matches** in both files. No hardcoded container-name literals in executable code. Confirmed.
- `DOCKER_PREMIUM_CLI` — **zero matches** in migrations spec. Local constant fully removed. Confirmed.

### Sweep Table cross-check

Generator Sweep Table lists:
- migrations-recursive-descent: 8 rows (6 converted + 2 "already args-array / updated constant" rows for the pre-existing `execFileSync` sites that carried the stale `DOCKER_PREMIUM_CLI`)
- mass-migration-admin: 33 rows (all converted)

Spot-read verification against actual file confirms every table row has a corresponding edit:
- `beforeAll` — `wp post create` for post A (line 212): `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', 'post', 'create', ...], { encoding: 'utf-8' })`. **Matches table.**
- `afterAll` — `wp post delete postBId --force` (line 272): `execFileSync('docker', [..., '--allow-root', 'post', 'delete', String(postBId), '--force'], { stdio: 'pipe' })` inside `try { } catch { }`. **Matches table.**
- `beforeAll` — `wp eval` usage-index insert for post B (line 250): `execFileSync('docker', [..., '--allow-root', 'eval', \`global $wpdb; ...\`], { stdio: 'pipe' })`. Eval script remains one positional element; SQL-string building inside the eval was not parameterised (out of scope). **Matches table and scope boundary respected.**
- mass-migration Test 2 — `wp eval` usage-index insert (line 218): eval script as single positional element, `{ stdio: 'pipe' }`. **Matches table.**
- mass-migration Test 5 Layer 2b — `wp post meta get deleteTestPostId _wce_data` (line 542): `execFileSync('docker', [..., '--allow-root', 'post', 'meta', 'get', String(deleteTestPostId), '_wce_data'], { encoding: 'utf-8' })`. Stdout captured. **Matches table.**
- mass-migration Test 5 `finally` catch-block teardown (lines 559, 567): `wp post delete` and `wp eval` in separate `try { } catch { }` blocks with `{ stdio: 'pipe' }`. **Matches table.**

No converted sites absent from the table. No table rows without a corresponding edit. **Sweep Table cross-check: PASS.**

---

## Phase 3: Lesson-Fold Verification

### Weight bump + summary rewrite

Read `.context/praxis/lessons/index.yaml`:
- `subprocess-injection-via-args-array` entry: `weight: 3` (was 2). **Confirmed.**
- Summary: `"Node-subprocess wrappers must use execFile (or execFileAsync) with arguments passed as an array — never exec, never execSync, never spawn({shell:true}), never concatenate user-supplied values into a command string. Apply uniformly across every call site in a file, never partially — partial application (some call sites converted, adjacent identical ones left as execSync) defeats the discipline's uniformity guarantee. Pin the policy in an inline comment near the first invocation site; the evaluator audits with \`rg -F\` for each forbidden pattern. The four-pattern checklist (execFile-only / args-as-array / no-shell / no-Sync) generalises to every Node-subprocess surface; the no-Sync sub-rule is a code-shape preference and has a deliberate exception for synchronous Playwright test-setup hooks (see test-docker-exec-discipline)."` — explicit partial-application prohibition present. **Confirmed.**

Read `.context/praxis/lessons/subprocess-injection-via-args-array.md`:
- **Partial-application prohibition paragraph** present (between Origin story and Discipline section): "the four-pattern discipline must be applied uniformly across every call site in a file — never partially." **Confirmed.**
- **Deliberate exception paragraph** for synchronous test-setup surfaces: present in the Discipline section as a `**Deliberate exception — test-setup surfaces**` sub-section. **Confirmed.**
- **Validation section** records weight-2→3 promotion: "Promoted to weight 3 (established) via task `ar-1-1` of the `audit-remediation` spec: uniform conversion of two premium e2e specs..." **Confirmed.**
- Four-pattern content (execFile-only / args-as-array / no-shell / no-Sync) still present in Discipline section — not replaced, addition only. **Confirmed.**

### New lesson registered

- Detail file at `.context/praxis/lessons/test-docker-exec-discipline.md` — exists with standard sections (What we learned / Origin story / When it applies / Why execFileSync is correct here / Canonical shape / wp-eval scope boundary / Counter-examples / Relationship to sibling lessons / Validation). **Confirmed.**
- `lessons/index.yaml` appended entry:
  ```yaml
  - id: test-docker-exec-discipline
    weight: 1
    category: testing
    summary: "WP-CLI docker-exec calls in Playwright e2e test setup use execFileSync('docker', ['exec', CONTAINER, 'wp', ...args]) with the container name sourced from tests/e2e/shared/docker-config.ts (DOCKER_CLI_CONTAINER_FREE / DOCKER_CLI_CONTAINER_PREMIUM) — never a hardcoded literal. The synchronous execFileSync flavour is correct for Playwright beforeAll/afterAll/inline-test-body setup hooks (the no-Sync sub-rule of subprocess-injection-via-args-array does not apply to this surface). Captures stdout via { encoding: 'utf-8' } for post-create --porcelain and wp post meta get calls; uses { stdio: 'pipe' } for fire-and-forget calls. The wp eval script remains one positional element (shell layer removed; SQL inside the eval is out of scope)."
    file: test-docker-exec-discipline.md
  ```
  **Confirmed.**
- `total_lessons: 62` (was 61, incremented). **Confirmed.**

**Lesson-fold verification: PASS.**

---

## Phase 4: Premium-Suite Note

The generator handoff reports that the Docker premium site (`make up SITE=premium`) was not reachable in the generator's environment. Neither the generator nor this evaluator could exercise the live premium Docker suite. The deterministic evidence is:

1. Type-check: green (exit 0)
2. ESLint: green (exit 0)
3. `rg -F 'execSync('` — zero matches across both converted files

These are the three deterministic gate signals. The premium Playwright suite requires a live Docker environment and was not run. This is consistent with the `premium-suite-default-test` lesson (weight 2) as applied to this task's surface.

---

## Phase 5: Qualitative Review

**Uniformity**: The conversion is uniform across both files. Every `execSync` call site — including create/seed calls, `wp post meta update` calls, `wp eval` calls, `wp post meta get` reads, and cleanup `catch`/`finally`-block calls — was converted. Zero partial application. The failure mode the `subprocess-injection-via-args-array` lesson's new prohibition clause targets was completely avoided.

**Args-array shape consistency**: All converted sites follow `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', ...args])`. Values are positional array elements throughout — no string concatenation, no shell interpolation at the subprocess layer. Consistent across all 40+ sites in mass-migration-admin and all 8 sites in migrations-recursive-descent.

**Decision 4 comments updated**: The migrations spec file header (line 32) and the suite-setup inline comment (line 145) both now read `execFileSync('docker', ['exec', DOCKER_CLI_CONTAINER_PREMIUM, 'wp', ...])`. The stale "execSync only / Decision 4" framing from the original is gone. **Confirmed.**

**Unused `execSync` import binding dropped**: `migrations-recursive-descent.spec.ts` line 45: `import { execFileSync } from 'node:child_process';` — only `execFileSync`, no `execSync`. `mass-migration-admin.spec.ts` line 41: same. Lint would catch a stale binding, but confirmed directly. **Confirmed.**

**Seven inline `await import('node:child_process')` collapsed**: `mass-migration-admin.spec.ts` previously had seven inline `const { execSync } = await import('node:child_process')` statements inside test bodies. These are all gone; replaced by the single top-level `import { execFileSync } from 'node:child_process'` at line 41. **Confirmed.**

**wp-eval scope boundary respected**: Spot-reads of three `wp eval` sites (migrations spec line 250, mass-migration Test 2 line 218, mass-migration Test 5 teardown line 567) confirm: the eval script is a single positional element using a template literal; SQL-string building inside the eval was NOT parameterised (correctly out of scope per the task spec and lesson). **Confirmed.**

**`{ encoding: 'utf-8' }` on reads**: `wp post create --porcelain` calls use `{ encoding: 'utf-8' }` with `.trim()` to parse the returned post ID. `wp post meta get` calls (Test 5 line 542, Test 6 line 674) use `{ encoding: 'utf-8' }`. Fire-and-forget calls use `{ stdio: 'pipe' }`. Original capture behaviour preserved. **Confirmed.**

**New lesson category and framing**: `test-docker-exec-discipline` is categorised `testing`, which is correct — the lesson's primary audience is spec authors writing Playwright e2e tests, not platform engineers managing Docker infrastructure. The lesson cross-references both sibling lessons (`subprocess-injection-via-args-array` and `docker-exec-container-name-hardcoding-coupling`) in its Relationship section. **Confirmed.**

No qualitative issues found.

---

## Verdict

**`pass`**

All gates satisfied:
- Type-check: green
- Lint: green
- Zero `execSync(` / `shell:true` residue across both converted files
- Positive `execFileSync('docker'` + `DOCKER_CLI_CONTAINER_PREMIUM` shape confirmed at every site
- Zero `wce_premium_php_cli` literals in executable code; `DOCKER_PREMIUM_CLI` const removed from migrations spec
- Sweep Table covers every candidate site; spot-reads confirm table accuracy
- Lesson fold verified: weight 3, partial-application prohibition in summary + detail file, ar-1-1 recorded in Validation section, new `test-docker-exec-discipline` lesson registered, `total_lessons` incremented to 62
- No qualitative issues

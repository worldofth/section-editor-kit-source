# Evaluator — rsh-3-2: Paginate `migrations/preview` + `apply-all`

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the diff in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array is `[php-test]`. Run ONLY that check. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript touched — A5). `browser` is `not-applicable` — the A5 diagnostic is prose in the handoff, not a browser cycle, and Phase 6 owns the end-to-end role matrix. Record the not-applicable checks as such. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Idempotent. If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test`. Runs **both** suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — lesson `premium-suite-default-test`); the pagination changes and tests are pro-side. Capture output; Read the persisted log tail for the summary if it exceeds the preview.

**Confirm the named tests ran** via `--testdox` against `RestControllerTest.php` (substitute the real container from `make ps`). Grep for the pagination-bound tests (chunk/page coverage, `next_offset`/`complete` for Outcome A, or the internal-chunk assertion for Outcome B, plus the apply-all correctness test).

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), any failing check — even `baseline: true` — is `iterate`/`fail`, not pass. Green is green, red is red, no yellow. Capture failures verbatim. If the mechanical check fails, skip the qualitative review and write the result.

## Phase 2 — Qualitative review

### 2a — Architectural-decision verification (the load-bearing check)

This task resolves the A5 tension via the three-outcome framework (lesson `three-outcome-diagnostic-framework`, weight 5). Verify the record and the fix:

- **Read the generator handoff and grep for the literal heading `## Outcome decision:`.** It must name A, B, or C. If the heading is missing or renamed, that is a High finding — the structural-contract anchor is gone.
- **Confirm the two rejected outcomes each carry a one-sentence rationale**, and that the chosen outcome cites concrete grep evidence (`file:line`) for the React caller shape — not a plan-derived assumption (lesson `spec-assumption-verification`, weight 3).
- **Confirm `deviations[0]`** records the outcome with `pre_approved: true, budget_counted: false`. A missing/mismatched flag pair is a Medium finding (it would pollute the phase budget signal).
- **Spot-check the fix shape matches the chosen outcome**:
  - Outcome A → client-facing `offset`/`batch_size` args (min/max clamp mirroring `usage/rebuild`) + `next_offset`/`complete` in the response.
  - Outcome B → single-request wire contract preserved, internal chunk loop present, optional params inert-when-absent.
  - Outcome C → **no code fix**; an escalation record and the task surfaced for human decision. If the handoff says C but React was edited without a recorded human approval, that is a Critical finding.
- **Confirm A5**: `git diff --name-only` shows **zero** `.ts`/`.tsx` files (unless Outcome C was escalated and a human approved a React change). Any silent React edit is a Critical finding — A5 is a hard spec constraint.

### 2b — Pagination correctness

- Confirm **both** `migrations/preview` (content-type scope) and `apply-all` are bounded. The `resolveScopeResources` content-type `get_posts(posts_per_page => -1)` must no longer fetch unbounded (it is paged, chunked internally, or bounded per the outcome).
- Confirm **coverage + no double-processing**: across pages (A) or chunks (B) every targeted post is processed exactly once, guaranteed by a stable deterministic `ORDER BY` (e.g. `ID`). A chunking scheme that can skip or re-process rows on concurrent writes is a finding; at minimum ordering must be deterministic within the test.
- Confirm `apply-all` still writes every post correctly (rsh-2-2's `writePostData` sanitize behaviour untouched — you are reviewing the loop, not the write).

### 2c — `mysql-temporary-table-reopen` non-regression (lesson, weight 2)

Confirm any new id-fetch is **single-table-reference**. No UNION / self-JOIN / correlated subquery / same-statement `COUNT(*)`-plus-data aliasing the same `wpdb` table twice. If a total count was added, it must be a separate prepared statement. The tests passing under the TEMPORARY-wrapped harness is corroborating evidence (a reopen error surfaces as a red test).

### 2d — Scope

Only the two sweeps + args + tests should change. No `resolve`/list-query edits (rsh-3-1), no `permission_callback` change, no sanitize-wiring change, no React (per 2a). Flag any.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build`/`browser` = `not-applicable`; `test` per outcome), verbatim error output for any failure, the architectural-decision verification result, qualitative feedback, and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

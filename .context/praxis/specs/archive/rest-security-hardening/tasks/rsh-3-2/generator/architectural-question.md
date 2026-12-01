# Architectural question — rsh-3-2: paginating `migrations/preview` + `apply-all` without breaking A5

This is **not** the generator prompt. It is the static-context file that gates this task's acceptance on an empirical decision you must make **before** writing pagination code. Read it first, run the verification, categorise the outcome, then act per the outcome's action path. Pattern lineage: lesson `three-outcome-diagnostic-framework` (weight 5) and `templates/generator/three-outcome-categorisation-context.md`.

## The question

Phase 3 must bound every request's work. Two administrative sweeps are currently unbounded:

- `handleMigrationsPreview` (content-type scope) resolves posts via `resolveScopeResources()`, whose content-type branch calls `get_posts(['posts_per_page' => -1, ...])` — **all** matching posts in one shot — then loops over every post building pending changes.
- `handleMigrationsApplyAll` resolves the same way and loops writing every post in one request.

The reference bound already proven in this file is `usage/rebuild`: an args schema with `offset` (default 0, min 0) + `batch_size` (default 25, min 1, **max 200**), a handler that runs `... LIMIT %d OFFSET %d`, and a response carrying `next_offset` + `complete`. The natural fix is to give preview/apply-all the same offset/batch contract.

**The tension (spec assumption A5):** a client-facing offset/batch contract requires the **caller** to loop (fetch offset 0, then offset N, until `complete`). If the React apply-all / preview callers are single-shot (one fetch, render the whole result), adopting a client-driven contract would force a React change — and **A5 states "No React/TypeScript changes are required — the hardening is entirely server-side" (high confidence, confirmed with the user).** A5 is a hard spec constraint, not a preference.

**The empirical question this task answers:** *What shape are the React `apply-all` / `preview` callers actually in — and therefore, can the per-request work be bounded without touching React?*

## Verification discipline (do this BEFORE writing pagination code)

The natural instinct is to read `usage/rebuild`, copy its offset/batch contract, and assume the client will loop. That instinct silently bakes in an A5 violation if the callers are single-shot. Invert it: **observe the caller shape first, categorise, then implement the outcome's action.**

1. **Grep the React callers, live.** Find the `apply-all` and `migrations/preview` fetches in `src/` (search for the route paths `apply-all` / `migrations/preview` / `migrations/apply-all`, and for the mass-migration admin island — the plan calls it the mass-migration admin island; grep for `apply-all`, `applyAll`, `preview`, `next_offset`, `nextOffset`, `complete` under `src/`). Lesson `spec-assumption-verification` (weight 3): verify the caller shape against the real source, do not infer it from the plan.
2. **Read each caller's control flow.** Does it already loop on `next_offset` / `complete` (or any pagination cursor)? Or is it a single fetch whose response is rendered/applied whole?
3. **Observe, then categorise** into exactly one of A / B / C below. Only after categorising do you read `usage/rebuild`'s handler internals to model the server-side chunking.

## The three outcomes

### Outcome A — callers already loop on `next_offset`/`complete`

- **Empirical signature**: a React caller already iterates, issuing repeated fetches until a `complete`/cursor condition, for apply-all and/or preview.
- **Interpretation**: the client contract already supports pagination; adding server-side offset/batch matches what the client expects. A5 holds — no React change needed.
- **Action**: add the client-facing `offset`/`batch_size` args (mirror `usage/rebuild`'s schema exactly — min/max clamp, `absint`, `rest_validate_request_arg`), return `next_offset`/`complete`, and page the `resolveScopeResources` content-type fetch with `LIMIT %d OFFSET %d`. Keep the section-scope path unchanged if it is already bounded.

### Outcome B — callers are single-shot

- **Empirical signature**: each React caller issues one fetch and renders/applies the whole response; no loop, no cursor handling.
- **Interpretation**: a client-driven contract would require the client to start looping — a React change, which A5 forbids. So keep the single-request contract on the wire and bound the work **inside** the handler instead.
- **Action**: process the sweep in **internal bounded chunks** — fetch post ids via `LIMIT`/`OFFSET` (or `paged`/`posts_per_page`) in a loop inside the handler, run the Runner per chunk, and free per-chunk state between iterations so peak memory is bounded by one chunk, not the whole content type. Additionally add **optional** `offset`/`batch_size` params that are **inert when absent** (default to the full internal sweep) so a future client can opt into client-driven looping without a contract break now. Document explicitly that wall-clock is still one request (acceptable for v1 — these routes are `manage_options`-gated per Phase 1, so the caller is always an administrator and the surface is not a public DoS vector). A5 holds: the wire contract is unchanged, the client is untouched.

### Outcome C — a caller change is unavoidable

- **Empirical signature**: neither A nor B can bound the per-request work without changing how the React caller behaves (e.g. the response shape must change in a way the caller must handle, or memory cannot be bounded internally without the client chunking its input).
- **Interpretation**: meeting the bound requires touching React — a direct A5 violation.
- **Action**: **STOP. Do not touch any `.ts`/`.tsx` file.** Record the finding, write the diagnostic evidence, set the outcome to C in both records, and escalate to a human decision (this task carries `requires_human_review: true`). The human decides whether to relax A5 or re-scope. Do not manufacture a React change to satisfy the bound.

The three outcomes are mutually exclusive and exhaustive: the callers either loop (A), are single-shot and bounded-internally (B), or cannot be bounded server-side without a client change (C). The `manage_options` gate is what makes Outcome B viable at all (an admin-only caller means internal chunking is acceptable for v1) — but do NOT pre-rank the outcomes or assume which one holds. The grep decides: observe the caller shape, then categorise.

## Contract boundaries (prevent scope creep during the fix)

- ✅ In scope: bounding `migrations/preview` (content-type scope) and `apply-all` per-request work; the `resolveScopeResources` content-type `get_posts(posts_per_page => -1)` fetch; optional/inert offset-batch params (Outcome B) or client-facing ones (Outcome A).
- ❌ Out of scope: the section-scope path if it is already bounded (do not paginate what is already small); the `resolve` `ids[]` cap and the list `LIMIT`s (rsh-3-1's surface); any `permission_callback` change (Phase 1); the rsh-2-2 sanitize wiring; any React/TypeScript edit (forbidden by A5 unless Outcome C escalates and a human approves).

## `mysql-temporary-table-reopen` (lesson, weight 2)

The WP PHPUnit harness wraps `wptests_*` as TEMPORARY tables; referencing the same table twice in one statement errors with `Can't reopen table`. If you add a paginated id fetch plus a total count, run them as **separate** prepared statements — do not combine into a UNION / correlated subquery / same-statement `COUNT(*)`-plus-data that aliases the same `wpdb` table twice. `get_posts` with a bounded `posts_per_page`/`offset` is single-reference and safe; a hand-written `SELECT` must stay single-reference too.

## Decision discipline — dual-recording (mandatory, both records)

Record the chosen outcome in **both** places (dropping either breaks a downstream read path — lesson `three-outcome-diagnostic-framework`):

1. **A named heading in the generator handoff** — literally:

   ```
   ## Outcome decision: B
   ```

   (substitute A / B / C). The evaluator greps this heading **by name**; renaming it ("Architectural decision", "Diagnostic outcome") makes the evaluator's verification miss the record.

2. **As `deviations[0]` in the handoff `deviations` array**, with the pre-approval flags verbatim:

   ```yaml
   deviations:
     - id: 1
       description: "Outcome B selected: React apply-all/preview callers are single-shot; bounded internally in chunks, wire contract unchanged, A5 holds. [cite the grep evidence]"
       pre_approved: true
       budget_counted: false
   ```

   `pre_approved: true, budget_counted: false` keeps the outcome selection off the phase deviation-budget signal while remaining auditable. Any *additional* deviation you incur (e.g. a pagination-shape surprise) is a separate entry and IS budget-counted unless independently pre-approved.

Provide concrete evidence for the choice (verbatim grep/file output, `file:line` of the caller loop or single-shot fetch) and name the two rejected outcomes with a one-sentence rationale each. Implement the fix scoped **exactly** to the chosen outcome — do not opportunistically implement more than one.

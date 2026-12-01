# Generator — wpi-5-4: Browser-test all relational fields + stale-nonce simulation

You are a generator implementing Phase 5's final implementation task in the `wordpress-integrations` spec. Your deliverable is NOT source-code changes — it is a structured browser-validation execution against the docker site, producing a written report with evidence (screenshots + network observations) per scenario, plus a verdict per field and overall.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that directory unless absolute.

## Scope — what this task IS and ISN'T

**This task IS**:
- Operating agent-browser against the free docker site.
- Exercising each of five relational fields (PostObjectField, TaxonomyField, UserField, MenuField, LinkField) for the spec's acceptance criteria (refetch on focus, refetch on mount, hierarchical/capability-gated rendering, pagination where applicable).
- Simulating a stale nonce in the DevTools console and verifying the reactive 403 middleware replays correctly.
- Optionally observing WP Heartbeat tick-driven nonce refresh.
- Writing a structured report with verdicts per scenario.

**This task IS NOT**:
- A Playwright spec (per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4). Do not author any Playwright .spec.ts file. If a regression-net spec is desired, it is a separate downstream task.
- A source-code change. No files under `src/`, no PHP changes, no test changes. Fixture provisioning (creating a draft post with relational-field sections) is allowed if no suitable existing post exists — record as a pre-approved deviation.

## Context to read first (in this order)

1. **`generator/browser-test-plan.md`** (this folder) — the per-scenario contract. Load-bearing; the plan enumerates every observation point. Read fully before launching agent-browser.

2. **`.context/praxis/config/commands.json`** — `browser-testing.wp-login-flow` for credentials and the site URL. Use the **premium** site (`SITE=premium`) — relational fields are gated to the premium build (per spec.md "Free vs premium split"). The free site does not register the field types being tested.

3. **The wpi-5-1 canonical predecessor-output handoff** — `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/predecessor-output.md` (emitted by wpi-5-1's documentation step). This is the primary source for the foundation surface (bootstrap function name, middleware reference, QueryClient config) — read it first. Fall back to `wpi-5-1/handoffs/generator-result-{latest}.md` for any detail not covered. Also read the wpi-5-2 and wpi-5-3 generator handoffs (`tasks/wpi-5-{2,3}/handoffs/generator-result-{latest}.md`) for the hook + field-component migration surface.

4. **`src/lib/apiFetchClient.ts`** at HEAD — the reactive 403 middleware source. Read it before designing the stale-nonce simulation; the middleware's behaviour (single replay, then surface error) is the contract you are validating.

5. **`src/lib/queryClient.ts`** at HEAD — confirm the QueryClient defaults (`staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, retry predicate).

6. **The five migrated field components** at HEAD — `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`, `LinkField.tsx`. Skim each so you know what UI surface to interact with and what hook each consumes.

7. **The lessons index** at `.context/praxis/lessons/index.yaml`, then the FULL detail of each prescribed lesson:
   - `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)
   - `acceptance-criteria` (weight 4)

   Read both. The first anchors the agent-browser-not-Playwright choice. The second anchors the discipline of validating the SPEC's acceptance criteria (refetch on focus, refetch on mount, graceful stale-nonce recovery), not merely "opens without error".

## What to execute

Follow `generator/browser-test-plan.md` step by step. Capture evidence for each scenario.

### Phase 1 — Pre-flight

1. `make ps SITE=premium` to confirm docker is up. If not, `make up SITE=premium`.
2. `make wp SITE=premium plugin list --status=active` to confirm wp-component-editor and contact-form-7 are active.
3. `ls site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` to confirm build artefact exists. If absent: `npm run build:premium`.
4. Locate (or create) a fixture post with sections containing all five relational fields. If a kitchen-sink demo post exists from prior phases, prefer it; otherwise create a minimal one via `make wp SITE=premium post create ...` and record as deviation.

### Phase 2 — Per-field scenarios

For each of the five fields, execute observations A-D (per `browser-test-plan.md`). For each observation:

- `snapshot -i` to identify the relevant DOM element.
- `@ref` for click/fill (never label text).
- Capture screenshot + network observation + console output.
- Record outcome: PASS / FAIL / PARTIAL with rationale.

### Phase 3 — Stale-nonce simulation

Execute the simulation per `browser-test-plan.md`. The architecture-anchor: the reactive 403 middleware fetches a fresh nonce from `admin-ajax.php?action=rest-nonce` and replays the request once.

Required evidence:

- Network panel showing the three-request sequence (403 → admin-ajax → 200).
- Screenshot of the dropdown populated after replay.
- Console output showing no user-facing error.

If the simulation reveals a failure mode (no replay, replay loop, wrong endpoint), DO NOT modify code. Report the failure precisely; this task is read-only validation. Source-code fixes happen via review-fix in wpi-5-review or a follow-on task.

### Phase 4 — Heartbeat observation (optional)

If you can keep the browser open >60 seconds, observe a WP Heartbeat tick and report whether `rest_nonce` is present in the response payload. This is informational; absence is not a fail (the reactive middleware covers the case).

## Browser-crash fallback (per `browser-crash-fallback-via-analysis`)

If agent-browser becomes unresponsive:

1. `agent-browser close` then re-launch.
2. If persistent, switch to code-analysis evidence: read the middleware + hook + field component code; transcribe the relevant logic; back-stop with `curl` for the stale-nonce scenario (issue `/wp/v2/users` with `X-WP-Nonce: bogus`, confirm the 403 response body shape).
3. Note in the report that the fallback path was used.

## Lessons applied — enumerate by id in your handoff

The task's `lessons` array names TWO prescribed lessons; enumerate both:

- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)** — grounding artefact: agent-browser is the browser-gate; no Playwright spec was authored. The report names the lesson explicitly and identifies any Playwright spec as out-of-scope (defer to a separate task).

- **`acceptance-criteria` (weight 4)** — grounding artefact: each per-field observation maps to a specific spec acceptance criterion. Observation A (open dropdown → fresh fetch) maps to the "always-live" criterion. Observation C (tab-blur-refocus → refetch) maps to "refetchOnWindowFocus: true". The stale-nonce simulation maps to "recovers gracefully from a stale nonce". The report's per-scenario verdicts cite the matched criterion, not merely "the dropdown opened".

If the lessons array contains additional lessons when you read it, enumerate each.

## Output format

Write your handoff to `handoffs/generator-result-{N}.md` following `.context/praxis/templates/handoff/generator-result.md`. The report MUST include:

1. **Pre-flight outcome** — docker state, plugin state, build state, fixture post identifier.
2. **Per-field outcome table** — one row per field (PostObjectField, TaxonomyField, UserField, MenuField, LinkField), four columns (Obs A, Obs B, Obs C, Obs D), each cell PASS/FAIL/PARTIAL with screenshot/network reference.
3. **Stale-nonce simulation outcome** — three-request sequence transcribed verbatim; screenshot reference; verdict.
4. **Heartbeat observation** — optional; if exercised, the tick payload excerpt.
5. **Overall verdict** — `pass` only when all five fields pass + stale-nonce passes. `iterate` if any FAIL with a code-fix recommendation. `escalate` if agent-browser is unrecoverable and fallback evidence is also blocked.
6. **Lessons Applied** — enumerate both prescribed lessons by id with grounding artefacts.
7. **Deviations** — if a fixture post was created, OR if a scenario could not be exercised against the live site (e.g., taxonomy hierarchy requires terms that don't exist; UserField alternate-capability path requires a non-admin user).

After completing all browser work, write a brief process reflection to `handoffs/process-reflection-generator.md`. Focus on friction (agent-browser session stability, DevTools console-eval reliability for the stale-nonce setup, network-panel transcription overhead, fixture-post discovery).

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT modify source code. Read-only validation only. If a failure surfaces a real bug, report it for review-fix; do not patch in-line.
- You do NOT author Playwright specs. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).
- You do NOT spawn sub-agents.
- You do NOT classify any failure as "baseline: true" and pass with caveats.

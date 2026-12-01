# Task Creation Result — e2e-7.5-4

## Task overview

Task e2e-7.5-4 — "Author Chain 4.3: React reconciliation path with existing data (regression-net for pa-8.5-2 silent-data-loss class)" — is the fourth task of Phase 7.5 and the load-bearing React-mode regression-net for pa-8.5-2's TypeScript safety-net layer. Its concrete deliverable is two new sibling describe blocks (one per environment) inserted between Chain 4 and Chain 5 in `tests/e2e/free/kitchen-sink.spec.ts` and `tests/e2e/premium/kitchen-sink.spec.ts`, each containing a single test (`4.3.1`) that exercises the load-and-save-without-edits cycle through wp-admin's post-edit screen.

The task exists because pa-8.5-2's regression had two layers — PHP (post-meta save handler) and TypeScript (`reconcileFields` / `reconcileSections` data-layer functions) — and the kitchen-sink as authored in Phase 7 covered NEITHER. Chain 5.1 (e2e-7.5-3) catches the PHP layer via CMS-mode REST round-trip; Chain 4.3 (this task) catches the TypeScript layer via the React save path. Together they give the kitchen-sink the surface to catch BOTH layers — which the e2e-7.5-6 audit re-run will validate against assumption A10.

The chain's load-bearing assertion is `expect(wceData.sections).toHaveLength(1)` plus `toMatchObject(sectionValues)` after a Layer 2 REST GET readback. pa-8.5-2's regressed code silently overwrites `sections` with `[]` when `resolvedSections.length === 0` and `currentValue` is non-empty; the assertion catches this overwrite. The trigger sequence — navigate to post-edit, wait for React mount, click `#publish` without edits — is the canonical "load-and-save-without-edits" cycle that traverses the regressed reconciliation path.

This is the most complex task of Phase 7.5: it requires deep understanding of the data-layer-context-flow invariant, the React save path's interaction with WP-core form submission, the cross-environment differences in section schema (free uses three text fields; premium uses a cta_link compound field), and the kitchen-sink template's serial-chain discipline. The opus model is appropriate per the index entry.

## Template catalogue patterns referenced

The generator prompt uses **`generator/playwright-kitchen-sink.md`** as the structural backbone — exactly the right choice per the catalogue's selection guidance: "the deliverable is a kitchen-sink chain body authored in a kitchen-sink spec file." The kitchen-sink template embeds the serial-chain discipline (`test.describe.configure({ mode: 'serial' })`, no `test.describe.serial(...)`), the wall-clock budget heuristic (60s per chain, 300s per environment), the per-chain afterAll cleanup pattern, the environmental-omit-vs-skip decision discipline, the three latitudinal decision points (POM/chain-split/env-skip), and the cross-environment-correspondence requirement. All apply verbatim.

The kitchen-sink template inherits from `generator/playwright-spec-multi-layer.md`, which itself inherits from `generator/playwright-spec.md`. The Layer 1 + Layer 2 multi-layer assertion shape applies; Layer 3 is optional for Chain 4.3 (the regression manifests at Layer 2 — post-meta — so Layer 2 alone catches it). The static context file's "Canonical Chain 4.3 body" sections are direct applications of the multi-layer template's Layer 1 / Layer 2 shapes.

The static context file `generator/chain-4.3-react-reconciliation.md` provides the load-bearing context that the prompt body would otherwise bloat: the pa-8.5-2 regression class verbatim, the data-layer-context-flow lesson narrative, the discriminator between Chain 4.3 and Chain 5.1, the React surface's exact URLs and selectors, the canonical body shapes for both environments, and the comparison matrix. The notes file is the runbook; the prompt body is the dispatch instructions.

The evaluator prompt adapts `evaluator/prompt.md` running the full Phase 1 mechanical sweep (type-check, lint, test, build:free, build:premium per `commands.json`) plus Phase 2 Playwright-Dispatch Variant kitchen-sink flavour. Both the mechanical sweep and the kitchen-sink dispatch are full because the task adds new TypeScript code (the chain bodies) — type-check and lint are not optional. The 4-check post-run cleanup invariant verifies the regression-net dispatch doesn't leak fixtures or mu-plugins.

The documentation prompt is `documentation/standard.md` straightforwardly with deviation variant fallback if the generator's React-save-surface verification surfaces a different selector or URL pattern than canonical.

## Validations rationale

The task's `validations` array is `[type-check, lint, test, build, browser]` — full suite. Rationale:

- **`type-check` included**: the task adds new TypeScript code (Chain 4.3 bodies). Type-check verifies the helpers used (`postJson`, `readNonce`, `CreatedPost`) are imported / defined; verifies the `_wce_data` shape is correctly typed; verifies no implicit any.
- **`lint` included**: ESLint catches stylistic / convention violations in the new code. Standard for any TS edit.
- **`test` included**: Vitest runs the unit test suite as a regression check confirming the spec edits don't accidentally affect Vitest discovery (e.g., a stray `tests/e2e/**` glob). Per `lessons/parallel-mode-debt-vitest-globs`.
- **`build` included**: build:free + build:premium verify both production bundles still compile cleanly. The Chain 4.3 spec edits are test-only and shouldn't affect the bundle, but a regression in test discovery or a stray import could break the build.
- **`browser` included**: kitchen-sink dispatch is the formal validation. Chain 4.3.1 must pass on both environments; the load-and-save-without-edits cycle exercises the React data layer end-to-end.
- **`php-test` excluded**: no PHP files touched. Running `make test` would re-run both PHPUnit suites for no signal relevant to this task.

Confirmed against `.context/praxis/config/commands.json`. The evaluator prompt names the canonical commands directly.

## Prompt design choices

The generator prompt is optimised against five failure modes:

1. **Wrong section_data shape per environment** — kitchen-sink-free uses three text fields (heading, body_text, button_label); kitchen-sink-premium uses heading, body_text, AND a cta_link compound field with url + label sub-keys. The static context file gives both canonical bodies verbatim with the correct field shape per environment. Without this guardrail, generators frequently copy-paste the premium body to free, producing a test that silently fails because the section's schema doesn't accept cta_link.

2. **Chain placement ambiguity** — Chain 4.3 is a NEW chain inserted between Chain 4 and Chain 5. The static context file is explicit: independent describe block, after Chain 4 closes, before Chain 5 begins, NOT a sub-test inside Chain 4. Without this guardrail, generators often try to add `test('4.3 ...')` inside Chain 4's existing describe block — which would couple Chain 4.3's state to Chain 4.1's createdPostId and break failure isolation per the kitchen-sink template's serial-chain discipline.

3. **POM extraction temptation** — the kitchen-sink template's "POM extraction: inline" decision is documented but generators sometimes still extract on iter-2 because "the chain is large enough to benefit from a helper." The static context file and prompt are explicit: inline only, per Phase 7 precedent and `lessons/premature-abstraction`. The handoff requires recording the inline decision in the latitudinal decisions section.

4. **Skip on free temptation** — Chain 4.3 should be authored on BOTH environments because pa-8.5-2's TypeScript safety-net layer is in `src/lib/sectionsDataLayer.ts`, included in both bundles. Generators sometimes skip on free reasoning "Chain 4.2 already skipped on free originally, why not 4.3 too?" — but Chain 4.2's skip was about the no-Acorn architectural gap (resolved by e2e-7.5-1 + e2e-7.5-2), not a permanent free-side restriction. The static context file's "Why authoring on BOTH environments" subsection is explicit.

5. **Layer 2 omission** — without the load-bearing Layer 2 REST GET readback assertion, the chain's Layer 1 (UI redirect-and-notice) alone would always pass even with pa-8.5-2 regressed. The save action redirects regardless; the notice appears regardless. The data loss is silent at Layer 1. The prompt requires `expect(wceData.sections).toHaveLength(1)` as the canonical Layer 2 catch.

The static context file `generator/chain-4.3-react-reconciliation.md` carries seven distinct load-bearing pieces of context: pa-8.5-2 regression class verbatim, the discriminator from Chain 5.1 / 4.1 / 4.2, the data-layer-context-flow lesson narrative, the React surface (URL slugs, selectors, redirect pattern), the canonical body shapes for both environments, the comparison matrix, the chain placement decision. Inlining any of these into the prompt body bloats it; the structured static context file makes them rereadable in iter-N+1.

The opus model assignment is load-bearing for this task. Authoring Chain 4.3 requires reasoning about: (1) the pa-8.5-2 regression class's exact trigger conditions, (2) the React save path's interaction with WP-core form submission, (3) why Layer 2 catches the regression but Layer 1 does not, (4) the discriminator between Chain 4.3's React-mode and Chain 5.1's CMS-mode coverage, (5) the cross-environment differences in section schema. Sonnet would likely produce a syntactically correct but conceptually wrong chain (e.g., omitting Layer 2, or putting Layer 2 in the wrong place, or copy-pasting the premium body to free).

## Concerns and risks

**React save surface verification (post-review-fix: agent-browser fallback)**. The static context file's canonical body uses `#publish` as the save selector and `/wp-admin/post.php?...message=N` as the redirect pattern. The original Step 2 prescribed agent-browser as the verification path with no documented fallback if agent-browser was unavailable. After the phase review's REQUEST_CHANGES iteration, Step 2 now offers two paths:

- **Preferred**: agent-browser live probe (`open` → `navigate` → `snapshot` → observe).
- **Fallback**: static analysis + canonical defaults if agent-browser is unavailable, crashes, or produces ambiguous output.

The fallback path reduces the task's hard dependency on agent-browser. If the fallback is taken, the generator flags it in the handoff Deviations section so Phase 2 evaluator dispatch can interpret any wrong-selector surface as a needs-canonical-update signal rather than a generator bug. The canonical defaults (`#publish`, `?message=\d`, `#message.updated`) are stable WP-core conventions back to 3.x, so the fallback's correctness rate is high.

**Reconciliation timing race**. The chain navigates to post-edit, then immediately clicks `#publish`. If the React island's mount-and-reconcile is slow, the click could fire BEFORE reconciliation completes, in which case the React data layer's hidden input may still hold the unreconciled value (or a stale empty value) and the save would corrupt the post-meta even on clean code. The canonical body uses `await page.waitForSelector('#publish', { state: 'visible', timeout: 30_000 })` as a heuristic that the post-edit screen has finished its initial render, but this isn't a guaranteed proxy for "React reconciliation is complete." A more robust signal would be a `data-` attribute the React island sets when reconciliation finishes, but adding such an attribute is out of scope for this task. If the chain fails on a flaky timing-related assertion, a longer waitForSelector or an explicit wait for a React-rendered element is the iteration fix.

**WP-core message-code variation**. The canonical body uses `/post\.php\?.*post=\d+.*action=edit.*message=\d/` as the post-update redirect URL pattern. WP-core's post-update message codes vary (1 = updated, 4 = updated as draft, 6 = published, etc.). The pattern matches any digit; this is intentional but means a "published" save could match a different visual notice than "updated." The Layer 1 verification asserts `#message.updated` (the visual class) which is correct for both "updated" and "published" notices. If WP-core ever changes the class name, this assertion needs updating.

**Cross-environment React mount differences**. Both free and premium build the same React section editor codebase, but the bundling differs (free excludes premium-specific feature bundles). If the post-edit screen on free renders a different React mount path than premium (e.g., a feature-flagged sidebar panel vs a meta-box), the chain bodies may need environmental adaptation beyond just section schema. The static context file assumes they're identical; if the generator's verification reveals otherwise, document as a deviation.

**Fixture-mu-plugin lifecycle interaction**. The chain navigates to a post-edit screen for a wce_e2e_test post. The wce_e2e_test post type is registered by the test-only mu-plugin (e2e-3-1) only when WCE_E2E_FIXTURES=1. The kitchen-sink globalSetup mounts the mu-plugin and sets the env var; globalTeardown removes both. If the mu-plugin's mount fails mid-dispatch (e.g., a partial cleanup from a previous run), the chain's beforeAll REST POST would 401 or 404, and the chain would skip with a Chain-4.1-precondition-style annotation. The evaluator's pre-dispatch leftover-mu-plugin check guards against this.

**Database orphan accumulation**. The chain's afterAll uses best-effort REST DELETE with `force=true`. If the DELETE fails (e.g., nonce expired or REST 500 due to an unrelated issue), the post persists in the database. Multiple kitchen-sink dispatches would accumulate orphans. The evaluator's optional `wp post list --post_type=wce_e2e_test` check surfaces this. The mitigation is timestamp-suffixed handles (already in canonical body) — orphans are uniquely identifiable for periodic cleanup.

**Iteration cost on Layer 2 failure investigation**. If Chain 4.3.1 fails at Layer 2 (`expect(wceData.sections).toHaveLength(1)` fails because sections is `[]`), the discriminator between "real pa-8.5-2 regression in current HEAD" vs "chain body has a bug" requires careful diff inspection of `src/lib/sectionsDataLayer.ts`. The evaluator prompt directs this discriminator but the investigation cost is non-trivial — false-negative on "real regression" would let the regression slip; false-positive would block the iteration on a non-existent regression. The opus model + the evaluator's verbatim error capture should make this discriminator tractable.

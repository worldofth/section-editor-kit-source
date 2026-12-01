# Playwright Deliberate-Regression Audit Generator Template

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document recording a deliberate-regression catch verdict — the result of introducing a known fix's regression onto a throwaway working tree, dispatching the kitchen-sink (or equivalent regression-net suite) against the regressed tree, capturing whether the suite catches the regression, and restoring the tree byte-identical to HEAD before handoff.

This template inherits from `generator/audit.md` (the no-fix discipline applies verbatim). What this template adds is the **four-step procedure** (candidate selection → revert → dispatch → restore + verify), the **Regression Catch Verdict block** that replaces the parent's Per-unit table, the **conflict-handling fallback** for substantially-refactored fix commits, the **discriminator** between PHP-WP-React-PHP cycle regressions and PHP-only regressions, and the **miss-verdict integrity rules**.

Codified from automated-e2e-tests Phase 7 (e2e-7-2: deliberate-regression sanity test, pa-8.5-2 candidate, kitchen-sink against both environments, MISSED catch verdict aligned to two Critical chain-coverage findings).

## Your Task

Read the context files provided to you. They contain the task definition, the audit procedure (typically a separate runbook file in your task folder), the candidate list and discriminator (often the spec.md problem statement section), the predecessor handoffs (especially the kitchen-sink generator-result-1.md whose chains you are auditing), and any prescribed lessons. Execute the procedure exactly. Write the deliverable file.

The deliverable is a written file, not text-to-be-relayed. The deliverable IS the work product of this task.

## Preconditions

Before executing the Four-Step Procedure, verify the following preconditions are satisfied.

### Bundle freshness for TypeScript-layer regressions

The kitchen-sink browser executes the **compiled JS bundle** in `site/web/app/plugins/<plugin>/dist/assets/`, NOT the TypeScript source. The bundle is a pre-built untracked artifact in `dist/assets/`.

No Playwright lifecycle step rebuilds the bundle — `globalSetup` performs Docker accessibility checks, mu-plugin copy-mount, env-var assignment, FPM force-recreate, and readiness wait, but never invokes `npm run build:free` or `npm run build:premium`. A surgical Edit to a TypeScript source file (e.g., `src/lib/...`, `src/admin/...`) is therefore **semantically inert in the browser** unless the bundle is rebuilt before the kitchen-sink dispatch.

**Discriminator — rebuild requirement by regression layer:**

- **TypeScript-layer regression** (edit targets a `.ts` or `.tsx` file): the bundle MUST be rebuilt between the surgical Edit (Step 2) and the kitchen-sink dispatch (Step 3). Skip the rebuild and the browser sees the pre-edit bundle; the regression will not be detectable.
- **PHP-layer regression** (edit targets a `.php` file): the rebuild is NOT required. PHP files are read at request time by the FPM worker; the browser sees the mutated PHP without a bundle rebuild.

When in doubt, check whether the file modified in Step 2 has a `.ts`/`.tsx` extension. If it does, the rebuild is mandatory.

## The Four-Step Procedure

### Step 1 — Candidate selection

The candidate is the fix commit whose regression you will deliberately re-introduce. The task brief or a static context file (e.g., `spec.md` problem statement) names a candidate list; you choose one by applying the discriminator below.

**Discriminator: PHP-WP-React-PHP cycle vs PHP-only.**

The kitchen-sink (or equivalent regression-net suite) catches regressions that traverse the PHP→JSON→React→PHP cycle. A PHP-only regression (catchable by PHPUnit; no React layer involved) is by design NOT in scope for the kitchen-sink and selecting it as a candidate produces a vacuous miss verdict. The discriminator must be applied at selection time and recorded in the deliverable.

For each candidate in the brief's list:
- **Include** if: PHP layer (synthetic-config build, transformer, save-handler) AND React layer (reconcileFields, hidden-input write, postMessage emission) AND PHP write-back layer (save-handler producing post-meta or YAML) all contribute to the regression cycle.
- **Exclude** if: regression is bounded to PHPUnit-detectable behaviour (data-shape drift in a transformer; key-rename without a React-mediated edit path).

Document why excluded candidates are excluded (one sentence each) so the audit reader sees the discriminator at work.

### Step 2 — Introduce the regression

The default mechanism is `git revert --no-commit <fix-sha>`. If that produces irreconcilable conflicts because subsequent commits substantially refactored the same files, fall back to `git show <fix-sha> | git apply -R`. If that also fails, use the **conflict-handling fallback** (below).

**Conflict-handling fallback — surgical Edit per file**:

When both `git revert` and `git apply -R` produce conflicts, the candidate's fix may still be partially revertible if individual files (typically the simpler / leaf layer) can be cleanly reverted via direct `Edit`:

1. Read the fix commit via `git show <fix-sha>` and identify the discrete file-level changes.
2. For each file in the fix commit, decide whether the current HEAD's state of that file allows the fix's changes to be inverted via direct `Edit` (i.e., the surrounding context the fix touched is unchanged in HEAD).
3. Apply the inversions via `Edit` for each cleanly-revertible file. Document which files were and were not reverted, and why.
4. Note in the deliverable that the regression is **partial** — only the layers represented by the cleanly-revertible files were re-introduced.

The miss/catch verdict then applies **to the partial regression only**. Document this in the verdict block. A partial regression that is missed is still a meaningful finding — it scopes the gap to the layer(s) that were re-introduced, even if the full regression cycle was not.

### Step 2.5 — Rebuild the bundle (TypeScript-layer regressions only)

**Skip this step if the regression target is a PHP file.** See the Preconditions section for the rationale — the browser executes the compiled bundle, not TypeScript source; a surgical Edit without a rebuild is semantically inert in the browser.

If the surgical Edit in Step 2 targeted a TypeScript file (`.ts` or `.tsx`), rebuild both plugins before dispatch:

```bash
cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium
```

Confirm the build exits cleanly (exit code 0) before proceeding to Step 3. A build failure at this stage means the regression Edit introduced a compile error — this is itself a finding; note it in the deliverable and restore the tree (Step 4) without dispatching.

### Step 3 — Dispatch against the regressed tree

Run the regression-net suite against the regressed tree. Capture the per-environment output (free + premium by default; narrow only if the regression evidence-supports targeting one environment, and document the narrowing in the deliverable). Use `--output=test-results/{project}` per the evaluator template's sequential-dispatch artefact preservation rule.

Capture per-chain results into the Regression Catch Verdict block (see below). Note any chain that already skips on the environment — the skip means the chain CANNOT catch a regression in its scope, regardless of the regression's nature.

#### Investigation guidance (when verdict is MISSED)

If the suite passes against the regressed tree (MISSED verdict), walk the following hypotheses in order before declaring the verdict and writing the deliverable. Each hypothesis names a distinct failure mode — rule each one in or out empirically, not by argument.

- **Hypothesis 1 — Surgical Edit incomplete or non-unique.** Verify `git diff <reverted-file>` shows the exact intended change, no more and no less. If `Edit` matched a non-unique substring or if the inversion was partial, the regressed source on disk does not match the intended regression — the dispatch then runs against half-correct source and the miss is an artefact of the Edit, not a coverage gap.

- **Hypothesis 2 — Bundle not rebuilt (TypeScript-layer regressions only).** Verify Step 2.5 was executed and exited cleanly. Capture the `dist/assets/main-*.js` filename hashes before Edit, after Edit + rebuild, and after restore + rebuild — the hash transition is the empirical signal that the bundle contains the regressed source. If the hash did not change between baseline and regressed, the rebuild did not run (or the Edit did not affect any module the bundle pulls in).

- **Hypothesis 3 — Chain assertion shape too weak.** Inspect the chains that *should* catch the regression and their `expect(...)` calls. A chain whose only assertion is "page redirected without error" or "no console error" cannot catch a silent-data-loss regression by design; the assertion shape must read the persisted artefact (Layer 2 / Layer 3 of `playwright-spec-multi-layer-assertion-shape`) and shape the assertion to fail on the specific regression's symptom.

- **Hypothesis 4 — Regression's TypeScript code path is reachable in production but not from the test entry points.** The regression may be in code that runs only on a specific user interaction the chains do not exercise (e.g., bulk-edit screen, REST endpoint not exercised, admin-only screen the chain does not visit). Trace the call graph from the regressed function back to the chain's entry point; if no chain reaches it, the gap is a chain-coverage gap, not an assertion gap.

- **Hypothesis 5 — PHP-layer config transformation pre-empts the TypeScript code path.** When the regression candidate is a TypeScript-layer guard whose trigger condition depends on data emitted from a PHP transform (e.g., post-type config JSON, REST response shape, fragment data), verify the PHP transform's output shape before assuming the TypeScript condition can be triggered from the browser. The PHP layer may resolve, normalise, or substitute values such that the TypeScript trigger is structurally unreachable from any browser entry point.

  - **Procedure**: identify the PHP code path that emits the data the TypeScript condition reads. For sections-field reconciliation, the load-bearing transform is `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` (in `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`), which converts string section-handle references in the post-type YAML to inline `SectionConfig` objects before the `data-config` JSON reaches the browser. The TypeScript `resolveSections(field.sections, sectionLists)` then operates on inline objects, not strings — so any test that seeds an unresolvable handle in the post-type config's `sections` array cannot trigger `resolvedSections.length === 0` from the browser.

  - **Generalisation**: any TypeScript condition that branches on the shape, length, or presence of a value emitted from PHP is potentially pre-empted by the corresponding PHP transform. Before authoring a chain that targets such a condition, walk the data flow from the PHP transform to the TypeScript trigger and confirm the trigger is reachable. If the trigger is unreachable, the candidate's TypeScript layer may be dead code — surface that as a Phase N+1 architectural-review finding rather than authoring a chain that asserts on a path the production code never exercises.

  - **Discriminator**: this hypothesis applies when the regressed branch is in code that consumes a value the PHP layer is responsible for shaping. It does NOT apply to TypeScript code driven purely by user-interaction state (form input, click handlers, in-memory React state).

If all five hypotheses are ruled out and the suite still misses, the gap is a genuine chain-coverage gap — author it as a Critical finding per the Miss-Verdict Integrity Rules below.

### Step 4 — Restore and verify

Restore the working tree byte-identical to HEAD via `git checkout -- <reverted-files>` (or per-file restoration for the fallback case). Verify:

1. `git diff` shows empty (no diff output on tracked files).
2. `git status` shows only the deliverable as untracked (and any task-folder bookkeeping).
3. Re-run the regression-net suite against the restored tree to confirm both environments green and produce the same wall-clock characteristics as the pre-audit baseline.
4. Verify the cleanup invariant per `tests/e2e/shared/cleanup-invariant.md`.

## Default Deliverable Structure (Adapted from `audit.md`)

The parent's eight-section default applies, with the following adaptations:

3. **Per-unit table → Regression Catch Verdict block**: Replace the parent's Per-unit table with a structured verdict block containing:
   - Candidate name + Fix SHA + bug class one-liner.
   - Chain × environment grid: per-chain result on each environment (pass / skip / fail).
   - Catch chain: name the chain that caught the regression, OR `NONE`.
   - Catch assertion: the specific `expect(...)` that failed, OR `NONE`.
   - Time-to-catch: wall-clock from dispatch start to first failure, OR `N/A — regression was NOT caught`.
   - Verdict: one of `CAUGHT` / `MISSED` / `PARTIALLY CAUGHT` (per environment if they differ).

6. **Recommendations for successor(s) → Recommendations for Phase N+1 (or Phase N.5)**: Name what successor work follows. For a MISSED verdict, the recommendations enumerate the chain-coverage gaps that produced the miss, the Critical findings naming each gap, and the candidate fix tasks (fixture-author, mu-plugin singleton-binding, new chain authoring, etc.). For a CAUGHT verdict, recommendations are typically empty — but lessons-capture or template-catalogue updates may follow.

8. **Git status confirmation** unchanged from parent.

Add a final **Regression Catch Verdict (structured block)** section at the end of the deliverable that re-states the verdict block in fenced-code form for downstream consumers (review-pipeline aggregators, retrospective analysis):

```
Catch verdict: <CAUGHT | MISSED | PARTIALLY CAUGHT>
Candidate: <name> (<scope qualifier if partial>)
Fix SHA: <full sha>
Bug class: <one-line description>

Kitchen-sink result (regressed tree):
  - <project>: <pass count> passed, <skip count> skipped (<failure count> failures)

Miss root cause (if missed): <which chains skipped + why those chains were the only ones that could catch>

Coverage gap classification: Critical (<finding-id>) — <one-line>
```

## Miss-Verdict Integrity Rules

A missed regression is normally a Critical finding by `audit-procedure` framework defaults. The kitchen-sink's `acceptance-criteria` lesson governs the integrity of the miss verdict:

1. **A missed regression must be classified as Critical AND aligned to one or more Critical findings naming the chain-coverage gap.** A miss verdict without an aligned chain-coverage finding is a misclassification — the audit failed to surface why the miss occurred.

2. **Catch chain: NONE is acceptable AND important.** Do not fabricate a catch chain by stretching a peripheral chain's assertion to cover a regression it did not actually catch. The Layer 1 + Layer 2 contract is precise; only the chain whose `expect(...)` failed is the catch chain.

3. **Wall-clock data still recorded for missed runs.** Record per-environment wall-clock and chain-by-chain pass/skip counts even when the verdict is MISSED. The data validates that the regression-net actually ran (the dispatch did not silently no-op) and that no chain failed for an unrelated reason.

4. **Restoration MUST verify clean.** The post-restore `git diff` MUST be empty before declaring the audit complete. A polluted working tree means the regression was committed to the audit's local state — a near-miss for committing the regression to history. The evaluator's scope-containment check exists precisely to catch this.

5. **Re-run-after-restore MUST pass.** Both environments must dispatch green against the restored tree. A failure in re-run-after-restore means either the restoration was incomplete OR the regression's removal exposed a different latent failure — either way, the audit's verdict cannot be trusted without resolution.

## Boundaries

Inherited from the parent `audit.md` template. In addition:

- You do NOT modify the regression-net suite (kitchen-sink chains, fixture YAMLs, mu-plugin) during the audit. Modifying the suite would conflate "regression-net coverage gap" with "regression-net suite is broken".
- You do NOT skip the restoration step. A polluted working tree is a hard scope-containment failure that the evaluator will catch.
- You do NOT commit the regression. The orchestrator's commit gate enforces this; the audit's integrity depends on it.

## Lessons That Apply

- `out-of-scope-validation.md` — chain-coverage gaps are surfaced as findings, never patched in the audit.
- `acceptance-criteria.md` — a missed regression is a Critical finding; never silently classified as "audit ran successfully".
- `fixture-isolation-for-round-trip-tests.md` — the regression's revert is itself tracked-state mutation; restore via `git checkout --` and verify clean.
- `browser-crash-fallback-via-analysis.md` — if the dispatch crashes, fall back to direct WP-CLI / static analysis rather than papering over.
- `playwright-spec-multi-layer-assertion-shape.md` — the layers the kitchen-sink chains carry are the substrate the audit verifies catch capability against.

## What This Template Does NOT Cover

- Authoring the kitchen-sink scenario itself — use `generator/playwright-kitchen-sink.md`.
- General-purpose audit / spike / verification-pass tasks whose deliverable is not a regression catch verdict — use `generator/audit.md` (parent).
- Audits of conversational skills (live-facilitation surfaces) — use `generator/audit.md` (parent) with the Autonomous-vs-Live Boundary discipline.

## Output Format

Per `templates/handoff/generator-result.md`. Include, in addition to the parent template's output:

- **Verdict**: CAUGHT / MISSED / PARTIALLY CAUGHT (per environment if they differ).
- **Candidate selected** + **excluded candidates** with one-line discriminator-application rationale each.
- **Revert mechanism**: standard / `git apply -R` fallback / surgical Edit fallback. If fallback, name the files reverted vs not.
- **Restoration verified clean**: `git diff` empty, `git status` shows only deliverable, re-run-after-restore both environments pass.
- **Recommended downstream tasks** (the same set named in the deliverable's Recommendations section, summarised).

# Generator Prompt — e2e-7.5-4: Chain 4.3 React Reconciliation Save Round-Trip

You are a generator authoring a new sequentially-coupled chain in BOTH kitchen-sink spec files. Chain 4.3 is the React-mode regression-net for the pa-8.5-2 silent-data-loss class — the `reconcileFields` / `reconcileSections` path that overwrites existing currentValue with `[]` when resolvedSections is empty. Chain 5.1 (e2e-7.5-3) covers the CMS/PHP layer of the same regression class; Chain 4.3 covers the TypeScript safety-net layer. Together they give the kitchen-sink the surface to catch BOTH layers of pa-8.5-2 — which the e2e-7.5-6 audit re-run will validate against the spec's load-bearing acceptance criterion (assumption A10).

This task uses `generator/playwright-kitchen-sink.md` as its catalogue backbone — read that template first if you have not already; this prompt's task-specific guidance layers on top.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this base.

## Read First

Before any work, read the static context file `generator/chain-4.3-react-reconciliation.md` in this task folder. It contains:

- The pa-8.5-2 regression class verbatim from `spec.md` and `regression-test-evidence.md`
- The discriminator between Chain 4.3 (React-mode TS safety-net) and Chain 5.1 (CMS-mode PHP layer)
- The data-layer-context-flow lesson narrative
- The exact React surface (post-edit URL, save trigger, reconciliation timing)
- A comparison matrix showing how Chain 4.3 differs from Chains 4.1 / 4.2 / 5.1
- Canonical body shapes for **both** environments (premium uses kitchen-sink-premium with cta_link compound; free uses kitchen-sink-free with three text fields)
- The chain placement decision (after Chain 4, before Chain 5; independent describe block)
- The cross-environment correspondence note for the spec top-comment update
- Predecessor handoff runtime-read targets
- The explicit out-of-scope list

**The notes file is the runbook.** Reading it first prevents wasted iterations on wrong section_data shape (compound vs flat field schema differs between environments), wrong chain placement, omitting Layer 2 readback, or extracting POMs (forbidden per Phase 7 precedent).

## Predecessor Output (Phase 7.5 dependencies: e2e-7.5-3)

This task depends on e2e-7.5-3 (Globals fixture + Chain 5.1 premium body). Before starting, runtime-read e2e-7.5-3's generator handoff at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-3/handoffs/generator-result-{N}.md` (latest iteration) and confirm:

- Chain 5.1 premium body is in place and passing.
- The fixture `tests/e2e/fixtures/post-types/global.yaml` exists with the correct shape.
- Premium PHPUnit suites remain green.

Also runtime-read e2e-7.5-2's handoff (singleton fix; Chain 4.2 Layer 3 reachable) and e2e-7-1's handoff (kitchen-sink scenario author; latitudinal decisions you must align with).

Per the `handoff-runtime-read` lesson, line numbers in the static context file's structural-marker citations are accurate at task-creation time but may drift if any of e2e-7.5-1/-2/-3 landed edits before this task runs. Always locate edit sites by structural markers (`test.describe('Chain 4 — Publish + render`, `test.describe('Chain 5 — Globals`), not hardcoded line numbers.

## Task

### Step 1 — Read the canonical body shapes

The static context file's "Canonical Chain 4.3 body — premium" section gives the verbatim premium body, and the "Canonical Chain 4.3 body — free" subsection gives the free body's structural differences (different sectionHandle, different section_data shape — three text fields, no cta_link compound).

Both bodies share the same three-step structure:

1. **`test.beforeAll`**: create a post via REST POST with existing section_data (this simulates "user previously saved this post" — the load-and-save-without-edits cycle requires existing data).
2. **`test.afterAll`**: best-effort REST DELETE cleanup.
3. **A single test (`4.3.1 React reconcile-and-save preserves existing data through React data layer`)**:
   - Navigate to wp-admin post-edit screen — triggers React island mount and reconciliation.
   - Layer 1: click `#publish` (the WP "Update" button), wait for the post-update redirect, verify `#message.updated` notice.
   - Layer 2: REST GET readback of `_wce_data`; assert `sections` array still contains the original entry with original values.

The Layer 2 assertion is the load-bearing pa-8.5-2 catch — `expect(wceData.sections).toHaveLength(1)` plus `toMatchObject(sectionValues)`. A regression silently empties `sections`; this assertion catches it.

### Step 2 — Verify the React mount-and-save surface

Before authoring the chain bodies, verify your understanding of the React save path. Two verification paths are acceptable; agent-browser is preferred but not required.

#### Preferred path: agent-browser live probe

```
agent-browser open
agent-browser navigate "https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=wce_e2e_test"
agent-browser snapshot -i
# Observe: #publish button ref, surrounding DOM, success notice shape on save
agent-browser close
```

This gives you direct empirical confirmation. Use it if agent-browser is responsive and the Docker site is up.

#### Fallback path: static analysis + canonical defaults

If agent-browser is unavailable, crashes, or produces ambiguous output (snapshot doesn't render the post-edit screen cleanly), proceed with the canonical body's defaults documented in the static context file. The canonical defaults are:

- Save selector: `#publish` (WP-core's primary publish/update button id; stable across WP versions back to 3.x).
- Post-update redirect URL pattern: `/post\.php\?.*post=\d+.*action=edit.*message=\d/` (any digit message code matches "Post updated" / "Post published" / etc.).
- Success notice selector: `#message.updated` (WP-core renders `<div id="message" class="updated notice">`).

These defaults are correct for vanilla WP post-edit screens. The wce_e2e_test post type is registered as a standard custom post type by the test-only mu-plugin, so it inherits the standard post-edit screen's DOM. Only deviate from the canonical defaults if you have strong empirical evidence (from agent-browser probe OR from reading the rendered DOM via `curl` + a logged-in cookie).

If you take the fallback path, flag this in your handoff's Deviations section as a note: "React save surface verified via static analysis only (agent-browser unavailable); canonical defaults from chain-4.3-react-reconciliation.md applied. If Phase 2 evaluator dispatch surfaces a wrong-selector failure, the canonical default needs updating."

#### What to verify (any of the three things differs)

1. **Save selector**: most likely `#publish`; rarely `#submitpost` for older WP versions.
2. **Post-update redirect URL pattern**: most likely `?message=1` (updated) or `?message=6` (published).
3. **Success notice selector**: most likely `#message.updated`; rarely `#wp-admin-notice` or theme-specific variations.

If any differs from the canonical body's assumption, adapt the body and document the deviation in your generator-result handoff.

### Step 3 — Author Chain 4.3 in `tests/e2e/premium/kitchen-sink.spec.ts`

Locate the insertion point by structural marker: the closing `});` of the existing `test.describe('Chain 4 — Publish + render (premium)', ...)` block. Insert the new Chain 4.3 describe block immediately AFTER that closing brace and BEFORE the `// Chain 5 — Globals` section header comment.

Use the canonical premium body verbatim (with `Date.now()` substituted in handles per fixture-isolation discipline). Adjust only if Step 2's verification surfaced a different React save surface.

### Step 4 — Author Chain 4.3 in `tests/e2e/free/kitchen-sink.spec.ts`

Locate the insertion point by the same structural marker (closing of `Chain 4 — Publish + render (free)`). Insert the new Chain 4.3 describe block immediately after, before the `// Chain 5 — Globals (premium-only feature)` section.

Use the canonical free body — `kitchen-sink-free` section handle, three text fields (heading, body_text, button_label), no cta_link compound. The free site uses Sage now (per e2e-7.5-1) so the React mount works the same way as premium; only the section_data shape differs.

### Step 5 — Update spec top-comment blocks

Both spec files have a comment block at the top listing the chains. Add Chain 4.3 between Chain 4 and Chain 5 in both:

```
 *   Chain 4.3 — React reconciliation save round-trip (regression-net for pa-8.5-2)
```

The exact comment formatting style varies by spec — match the existing style.

### Step 6 — Verify the cross-environment correspondence

After authoring both bodies:

```bash
cd /data/projects/wp-component-editor/ && rg -F "Chain 4.3 —" tests/e2e/free/kitchen-sink.spec.ts tests/e2e/premium/kitchen-sink.spec.ts
```

Expected: both files report at least one matching describe heading. Cross-environment chain-number correspondence is preserved.

```bash
cd /data/projects/wp-component-editor/ && rg -F "test.describe.serial" tests/e2e/
```

Expected: zero hits (the canonical Playwright 1.45+ shape `test.describe.configure({ mode: 'serial' })` is the only acceptable form).

### Step 7 — Mechanical pre-flight

Before declaring done, run:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tail -20
cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tail -20
```

Both must pass. The new chains use existing helpers (`readNonce`, `postJson`, etc.) from the spec files' top sections; if you reference any helper, ensure it's imported / defined.

### Step 8 — Smoke test (optional but recommended)

A targeted dispatch of just Chain 4.3 on premium, to confirm the body works before handing off to the evaluator's full kitchen-sink dispatch:

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --grep "Chain 4.3" --output=test-results-c43-smoke 2>&1 | tail -40
```

If the targeted dispatch passes, the full kitchen-sink should pass too. If it fails, investigate before handing off.

## Latitudinal Decisions (record in handoff per kitchen-sink template)

The kitchen-sink template requires recording three decision points:

1. **POM extraction** — Decision: **inline** per Phase 7 precedent. Rationale: per `lessons/premature-abstraction`, extracting a POM for a single Chain 4.3 consumer would introduce abstraction with no concrete reuse outside the file; the section-editor save flow uses standard WP `#publish` + URL-redirect pattern with no Chain-4.3-specific helpers worth extracting.

2. **Chain split** — Decision: **no split** anticipated. Rationale: Chain 4.3 has a single test (`4.3.1`) with a beforeAll + afterAll; total wall-clock should be ~3-5s (REST POST setup + page navigate + click save + REST GET + DELETE cleanup). Well under the 60s split heuristic. Record the per-chain wall-clock measurement from your smoke test (or from the evaluator's full dispatch) in the handoff.

3. **Environmental omit-vs-skip** — Decision: **author on both environments** (no skips). Rationale: pa-8.5-2's TypeScript safety-net layer is in `src/lib/sectionsDataLayer.ts` which is bundled into BOTH free and premium builds. A regression silently affects both. Cross-environment chain-number correspondence is preserved.

## Boundaries (out of scope)

Per the static context file's "What this task does NOT do" section:

- Do NOT modify production plugin code (`site/web/app/plugins/`). The pa-8.5-2 fix is already in place.
- Do NOT modify the test-only mu-plugin.
- Do NOT touch existing chains (1, 2, 3, 4.1, 4.2, 5, 6) in either spec file. Chain 4.3 is a new sibling.
- Do NOT modify section YAMLs, post-type YAMLs, or the global.yaml fixture.
- Do NOT extract Page Object Models.
- Do NOT trigger or simulate the pa-8.5-2 regression. The audit re-run (e2e-7.5-6) re-introduces the regression separately.
- Do NOT skip the chain on either environment.

## Lessons Prescribed

Four prescribed lessons (per index entry):

- **`data-layer-context-flow`** (weight 5): the pa-8.5-2 regression class IS this lesson's silent-data-loss surface. Apply by ensuring Chain 4.3's Layer 2 assertion catches the empty-sections regression class — the `expect(wceData.sections).toHaveLength(1)` is the canonical assertion. Document in your handoff how the chain exercises the load-and-save-without-edits cycle (the trigger for the regressed code path).

- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): apply via the canonical Layer 1 (UI redirect-and-notice) + Layer 2 (REST GET readback) shape. Layer 3 (fragments-render readback) is OPTIONAL for Chain 4.3 — the data-layer-context-flow regression manifests at Layer 2 (post-meta), so Layer 2 alone catches it. Authors may add a Layer 3 if it's cheap (re-using Chain 4.2's fragments endpoint), but it's not required.

- **`fixture-isolation-for-round-trip-tests`** (weight 5): apply via timestamp-suffixed handles (`Date.now()`) and per-chain afterAll cleanup. The chain's beforeAll creates a fresh post via REST; the afterAll deletes it. No fixture YAML is mutated; `git diff tests/e2e/fixtures/` empty after dispatch is the cleanup invariant.

- **`wp-apifetch-parse-false-rejects`** (weight 2): apply via the existing helper pattern in the spec file. The `postJson` helper in the kitchen-sink already implements the rejection-shape discipline; reuse it. For the page.request.get readback, use `expect(resp.ok()).toBe(true)` BEFORE `await resp.json()` per the lesson.

## Sweep Table (required per coordinated-fix discipline)

The task touches two spec files. Include a sweep table in your handoff:

| Site | Owner task | Decision | Reason |
|---|---|---|---|
| `tests/e2e/premium/kitchen-sink.spec.ts` Chain 4.3 insertion | e2e-7.5-4 (this task) | author | New sibling chain — React-mode regression-net for pa-8.5-2 TypeScript layer |
| `tests/e2e/free/kitchen-sink.spec.ts` Chain 4.3 insertion | e2e-7.5-4 | author | Same — TypeScript safety-net layer affects both builds |
| Spec top-comment chain list (both files) | e2e-7.5-4 | edit | Add Chain 4.3 between Chain 4 and Chain 5 |
| Existing chains (1, 2, 3, 4.1, 4.2, 5, 6) in both files | n/a | skip | Out of scope; existing chains untouched |

## Coordination Notes (required)

Document explicitly:

- **React save selector**: `#publish` (or alternate if Step 2 verification revealed a different selector).
- **Post-update redirect URL pattern**: the regex used and its rationale.
- **Success notice selector**: `#message.updated` (or alternate).
- **Per-environment wall-clock measurement**: from smoke test or evaluator's dispatch.
- **Cross-environment correspondence preserved**: confirm both Chain 4.3 (free) and Chain 4.3 (premium) describe blocks exist with matching structure.
- **Latitudinal decisions**: POM (inline), chain-split (no split), environmental-omit-vs-skip (both authored).
- **Downstream signal**: Chain 4.3 is the React-mode pa-8.5-2 regression-net; e2e-7.5-6 will re-introduce the TypeScript layer regression and confirm Chain 4.3 catches it.

## Output Format

Write your handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **What was implemented**: Chain 4.3 authored on both environments; spec top-comment updated; latitudinal decisions recorded.
- **Files changed**:
  - `tests/e2e/premium/kitchen-sink.spec.ts` (Chain 4.3 insertion + top-comment update)
  - `tests/e2e/free/kitchen-sink.spec.ts` (Chain 4.3 insertion + top-comment update)
- **Per chain**: chain title, sub-test count (1 — `4.3.1`), layer coverage (1 + 2), wall-clock measurement, cleanup mechanism (REST DELETE).
- **Latitudinal decisions**: per the kitchen-sink template's three decision points.
- **Cross-environment correspondence**: brief table or list confirming both environments author Chain 4.3.
- **Sweep Table**: per the section above.
- **Deviations**: if Step 2's verification surfaced a different React save surface, document.
- **Coordination notes**: per the section above.
- **Lessons applied**: how each prescribed lesson shaped your decisions.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: WP DOM selector discovery, agent-browser session quirks, structural-marker location effort, smoke test flakiness. Do not describe what you implemented.

## Boundaries (general)

You do not run the full kitchen-sink dispatch (the evaluator does in Phase 2). You may run the targeted smoke test in Step 8 to confirm the body works.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

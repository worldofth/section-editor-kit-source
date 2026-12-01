# M2 Finding and Investigation Runbook — Static Context for e2e-7.5-5

This file is task-specific context for the audit generator. The verbatim quotes, candidate call sites, and runbook below are load-bearing.

## M2 Finding (verbatim from phase-7-review.md)

> **M2 — Premium spec `[SectionEditor] Container 0: Missing required elements` console warning recurs across runs**

The Phase 7 review classified this as Medium severity because the kitchen-sink passes despite the warning — but the warning's existence indicates a malformed mount that should be diagnosed. Silent warnings accumulate and become noise; left unattended, a future real warning would be invisible inside the noise.

## Audit goal

Three deliverable outcomes are acceptable:

1. **Root-cause fix** — diagnosis identifies a real product bug small enough to fix in this task (< ~30 minutes, < 5 file changes), with the deliverable documenting the diagnosis AND the fix. Acceptable.
2. **Documented workaround + Phase 8 follow-up** — diagnosis identifies a real product bug too large for this task; the deliverable records the diagnosis and proposes a Phase 8 follow-up task with clear scope. Acceptable.
3. **Test-environment artefact** — diagnosis identifies the warning as caused by the kitchen-sink's REST POST shape, the mu-plugin's post type registration, or another fixture-specific concern. The deliverable records the diagnosis and recommends whether the spec or fixture should adapt. Acceptable.

## Forbidden resolution: silent guarding

The following are NON-ACCEPTABLE resolutions per `lessons/out-of-scope-validation` (weight 5):

- Adding `// eslint-disable-next-line no-console` near the warn site to suppress lint complaints (the warning is from `console.error`, not lint, but suppression of any kind is forbidden).
- Modifying the warn-site code to short-circuit before the `console.error` fires — e.g., adding `if (!container.dataset.fullyMounted) return;` to silently skip containers that don't yet have data attributes.
- Adding a `WCE_E2E_FIXTURES === '1'` runtime gate that suppresses the warning during fixture-mode runs.
- Adding a feature flag that disables the missing-elements check.
- Changing `console.error` to `console.debug` or `console.log` to make the warning less alarming.
- Adding a comment explaining "this warning is harmless during e2e" without addressing the root cause.

These are silent guards. They make the noise go away without making the system clearer; they actively make future debugging harder by eliminating the observable signal that something is malformed.

The audit's job is to make the warning's cause **visible**, not invisible.

## The four candidate warn sites

Located via `rg -F "Missing required" src/main.tsx`:

```
src/main.tsx:38   if (!hiddenInput || !rootElement) {
                    console.error(`[SectionEditor] Container ${index}: Missing required elements`)
src/main.tsx:46   if (!configScript) {
                    console.error(`[SectionEditor] Container ${index}: Missing required elements`)
src/main.tsx:71   if (!cmsScript) {
                    console.error(`[SectionEditor] Container ${index}: Missing required data-cms script`)
src/main.tsx:79   } catch {
                    console.error(`[SectionEditor] Container ${index}: Invalid CMS data JSON`)
```

(Plus a fifth at line 56 for "Invalid config JSON" and a sixth at line 66 for "Invalid initial values JSON" — these would surface different message text, not "Missing required elements", so they're not the warning M2 reports.)

The kitchen-sink's M2 warning text is "Missing required elements" specifically, which narrows the candidate to lines 38 or 46 (line 71 says "Missing required data-cms script" — different exact text). The first investigation step is determining which of the two candidates fires.

## Investigation runbook

### Step 0 — Read main.tsx end-to-end first

Before any probes, read `src/main.tsx` lines 1–120 (or wherever the `containers.forEach` block ends). Understand:
- What selector finds the containers (`document.querySelectorAll(...)`).
- The expected DOM shape (a container element with a hidden input child, a `.cf-section-editor__root` child, a `script[type="application/json"][data-config]` child, a `script[type="application/json"][data-cms]` child).
- The order of element checks (hiddenInput/rootElement first, configScript second, cmsScript third).

This grounds the diagnosis. Without it, you'd be probing for symptoms blindly.

### Step 1 — Capture the warning during a kitchen-sink dispatch

Run a targeted kitchen-sink dispatch with verbose console logging:

```bash
cd /data/projects/wp-component-editor/ && \
  DEBUG=pw:api,pw:browser*,pw:protocol \
  npx playwright test --project=kitchen-sink-premium --output=test-results-m2-investigation 2>&1 | tee /tmp/m2-dispatch.txt
```

Then grep for the warning text and surrounding context:

```bash
cd /data/projects/wp-component-editor/ && rg -F "Missing required" /tmp/m2-dispatch.txt -B 5 -A 3
```

The console-error capture should appear in the test output (Playwright captures `page.on('console')` events automatically, but they only print on test failure — for passing tests, you may need to enable verbose reporting via the Playwright config).

If the warning doesn't appear in the captured output, the kitchen-sink may suppress it, or it may only fire during a specific chain. Try chain-specific dispatches:

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-premium --grep "Chain 4" --output=test-results-c4-m2 2>&1 | rg -F "Missing required"
```

### Step 2 — Live wp-admin probe

Manually navigate to a wce_e2e_test post-edit screen via agent-browser (with WCE_E2E_FIXTURES set so the mu-plugin loads):

```bash
agent-browser open
agent-browser navigate "https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=wce_e2e_test"
agent-browser snapshot -i
agent-browser eval "[...document.querySelectorAll('[data-cf-section-editor]')].map(c => ({hasHiddenInput: !!c.querySelector('input[type=\"hidden\"]'), hasRoot: !!c.querySelector('.cf-section-editor__root'), hasConfig: !!c.querySelector('script[type=\"application/json\"][data-config]'), hasCms: !!c.querySelector('script[type=\"application/json\"][data-cms]')}))"
agent-browser screenshot /data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-5/handoffs/screenshots/admin-section-editor.png
agent-browser close
```

(Replace `[data-cf-section-editor]` with whatever selector main.tsx actually uses for `containers` — read main.tsx Step 0 to find it.)

The `eval` output identifies which child element is missing on each container. If a container has all three child types (`hasHiddenInput`, `hasRoot`, `hasConfig`, `hasCms` all `true`), the warning shouldn't fire — meaning the warning may only fire transiently during DOM mount before all children are attached.

### Step 3 — Server-rendered DOM inspection

The warning fires on JS mount, but the DOM is rendered server-side. Inspect the rendered HTML for a wce_e2e_test post-edit screen:

```bash
cd /data/projects/wp-component-editor/ && \
  curl -sL --cookie "wordpress_logged_in_xxx=..." "https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=wce_e2e_test" \
  | rg -F "cf-section-editor" -A 15 -B 2 \
  > /tmp/m2-rendered-dom.html
```

(The cookie can be extracted from a logged-in agent-browser session, or copy from the Playwright storageState file at `playwright/.auth/premium.json`.)

Read the rendered HTML chunk. Compare against main.tsx's expected DOM shape. The discrepancy IS the diagnosis.

### Step 4 — Trace the server-side render path

Locate where the section-editor container DOM is generated server-side. Likely candidates:
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `site/web/app/plugins/wp-component-editor/views/` (Blade templates, if any)
- A meta-box registration somewhere in the plugin

```bash
cd /data/projects/wp-component-editor/ && rg -F "cf-section-editor" site/web/app/plugins/ -l
cd /data/projects/wp-component-editor/ && rg -F "data-cms" site/web/app/plugins/ -l
cd /data/projects/wp-component-editor/ && rg -F "data-config" site/web/app/plugins/ -l
```

Read each hit to understand the render order. The hypothesis to test: are some required script tags conditionally rendered (e.g., gated by feature flag or by a config check that fails for wce_e2e_test posts)? If yes, the warning is a real product gap — wce_e2e_test posts get a partial mount.

### Step 5 — Classify the cause

After Steps 1–4, classify into one of three buckets:

- **Product bug**: server-side render path fails to emit one of the required child elements for some container shape (e.g., wce_e2e_test posts have no globalSections data so `data-cms` script is absent). FIX OR ROUTE TO PHASE 8 depending on size.
- **Test-environment artefact**: the kitchen-sink's REST POST path creates a post in a state the section-editor doesn't expect (e.g., POST with `meta._wce_data` as a JSON string vs an object). RECOMMEND spec / fixture adaptation.
- **Framework warning**: a transient mount-timing warning where the React island starts before WP-core finishes streaming the page. NOT actually a bug — recommend either a startup delay in the React island OR a `MutationObserver` retry pattern, with rationale that the "loud" `console.error` is noisy but not signaling product breakage.

### Step 6 — Decide: small-fix in this task vs Phase 8 route

If the diagnosis converges on a small fix:
- Single function or template edit (one logical change, however many lines it spans within a single function or block)
- **≤ 5 distinct files modified** in `git status` (count is by file, not by edit count — multiple edits to the same file count as 1 file). The deliverable file (`section-editor-warning-diagnosis.md`) does NOT count toward this budget; it's separate from the small-fix file budget.
- No new files created (other than the audit deliverable itself). The small-fix exception is for in-place fixes; new files indicate a larger architectural change that should route to Phase 8.
- No new abstractions, no new tests beyond the existing kitchen-sink coverage
- Estimated < 30 minutes
- Touches only files where the diagnosis converged: typically `src/main.tsx` (the warn site) AND/OR a server-side renderer file (e.g., `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`) AND/OR a Blade template

THEN apply the fix in this task BUT only AFTER recording the diagnosis in the deliverable first (write the audit, then apply the fix, then record the fix in the deliverable's "Fix Applied In This Task" section).

If the fix would touch ≥ 6 distinct files, OR creates a new file, OR introduces a new abstraction, OR exceeds 30 minutes wall-clock, route to Phase 8 instead. The discriminator is: can a future maintainer recognise the fix as a single bounded change without architectural reasoning? If the fix's scope spans multiple subsystems (e.g., a PHP render-path edit AND a TypeScript hook update AND a stylesheet change), it's not "small" by this definition even if the line count is low.

If the diagnosis indicates a larger fix:
- Multiple files, architectural change, new abstractions
- Affects production behaviour beyond fixture-mode
- Requires regression tests outside the kitchen-sink

THEN do NOT fix in this task. Author a Phase 8 follow-up task entry in `tests/index.yaml` (with `status: pending`, dependencies on this task's id, scope summary), and record the routing decision in the deliverable.

The discriminator is: can a future maintainer reading the deliverable understand the cause AND see what to do next, in either case? If yes, the audit is complete.

### Step 7 — Restore working tree to clean state

Before declaring done:

- Throw-away probe artefacts under `/tmp/` are fine (not committed).
- Screenshots under `handoffs/screenshots/` are committed with the task folder.
- The deliverable file (`tests/e2e/shared/section-editor-warning-diagnosis.md` or chosen path) is the audit's primary output.
- If small-fix path was taken, the bounded fix files are also in scope.
- ALL OTHER files must be byte-identical to HEAD per `audit.md`'s no-fix discipline.

Verify:

```bash
cd /data/projects/wp-component-editor/ && git status
```

Expected modified/new files: ONLY the deliverable + handoffs/screenshots/ + (if small-fix path) the bounded fix files. Anything else is a hard scope-containment failure.

## Deliverable structure

Use `audit.md`'s default deliverable structure (the static context file's "Default Deliverable Structure" section is reproduced here for ease of reference). The deliverable file path: `tests/e2e/shared/section-editor-warning-diagnosis.md`.

### Required sections

1. **Header** — audit date, author (e2e-7.5-5), working-tree-at-start (`git rev-parse HEAD`), target audited (`src/main.tsx` SectionEditor mount + the kitchen-sink dispatch), reference artifact (M2 finding from `phase-7-review.md`), fixture-isolation assertion (this audit reads but does not write fixtures).

2. **Summary** — one-sentence verdict (product bug / test-environment artefact / framework warning), one-sentence proposed resolution (small-fix-in-this-task vs Phase-8-route vs spec-adaptation), one-sentence cleanup-invariant assertion.

3. **Per-unit table** — adapted: one row per "warn-site candidate" (lines 38, 46, 71 in main.tsx). Columns: warn-site, fires-during-dispatch (yes/no/unverified), root-cause (per Step 5 classification), resolution (small-fix / Phase-8-route / spec-adapt / not-firing).

4. **Findings** — grouped by severity (likely all M-severity unless a Critical / High surfaces). One subsection per finding. Include symptom, browser console output if relevant, suspected source location (file + line range or function name), screenshot path if applicable.

5. **Procedure** — narrative of Steps 1–6 outcomes. What was probed, what the probes returned, how the classification was reached.

6. **Recommendations for successor(s)** — formal handoff. If small-fix-in-this-task: name the file changed and the change rationale. If Phase-8-route: name the proposed task ID, scope summary, complexity estimate.

7. **Out-of-scope observations** — anything noticed during investigation that's not within M2's primary categorisation but a human should know. Code-untouched.

8. **Git status confirmation** — final `git status` snippet showing only deliverable + handoffs/screenshots/ + (if applicable) bounded fix files.

## What this task does NOT do

- Does NOT silently guard the warning. The forbidden-resolution list above is non-negotiable.
- Does NOT modify the kitchen-sink spec files to filter / suppress / ignore the console-error event. The warning is a real signal even if its cause is benign.
- Does NOT modify the test-only mu-plugin (out of scope; e2e-7.5-2's domain).
- Does NOT modify the global.yaml fixture (out of scope; e2e-7.5-3's domain).
- Does NOT touch existing chains in the kitchen-sink specs (Chain 4.3 was authored by e2e-7.5-4; any chain edits here would be cross-task scope creep).
- Does NOT fix anything > 30 minutes / > 5 files. Larger fixes route to Phase 8.

## Coordination signal for downstream tasks

After this task lands:

- e2e-7.5-6 (audit re-run) inherits: either (a) a clean kitchen-sink with no SectionEditor warning (if small-fix landed), or (b) the same warning with a documented diagnosis (if Phase-8-route taken). Either way, e2e-7.5-6's environment is well-characterized.
- Phase 8's first task (`e2e-8-1`) inherits the lessons-capture material if a notable lesson emerged from this diagnosis.

Document the resolution path (which of the three deliverable outcomes was chosen) in your generator-result handoff so downstream tasks know what to expect.

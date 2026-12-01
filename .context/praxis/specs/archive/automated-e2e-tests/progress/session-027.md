## Session 27 - 2026-05-09T16:00:00Z

### Task: e2e-7.6-1 - Update playwright-deliberate-regression-audit.md template to require bundle rebuild and sweep orphan `--output test-results-{name}` patterns
**Status**: passed
**Complexity**: 2hr

### What was done

The generator successfully completed all four deliverables required to close C4 from the Phase 7.5 review. The work was entirely template-focused, modifying three files under `.context/praxis/templates/` with no source code, test specs, or fixtures touched.

**Deliverable A — Bundle-rebuild precondition and step**: A `## Preconditions` section was inserted into `playwright-deliberate-regression-audit.md` immediately after the `## Your Task` section and before `## The Four-Step Procedure`. The section contains a named subsection `### Bundle freshness for TypeScript-layer regressions` that explicitly documents the JavaScript bundle as a pre-built untracked artifact in `site/web/app/plugins/<plugin>/dist/assets/` and names the semantic inertness of surgical TypeScript edits unless the bundle is rebuilt before dispatch. The section provides a concrete two-bullet discriminator rule: TypeScript-layer regressions REQUIRE the rebuild; PHP-layer regressions skip it (PHP files are read at request time). Between Step 2 (Introduce the regression) and Step 3 (Dispatch against the regressed tree), a new Step 2.5 was inserted titled `### Step 2.5 — Rebuild the bundle (TypeScript-layer regressions only)`. The step opens with a PHP-skip directive, provides a back-reference to the Preconditions section, and includes the literal command `cd /data/projects/wp-component-editor && npm run build:free && npm run build:premium`. The numbering convention chosen (decimal 2.5) avoids renumbering Steps 3 and 4, which are cross-referenced elsewhere in the template.

**Deliverable B — 5-site sweep of orphan `--output test-results-{name}` patterns**: The generator fixed 8 occurrences across three template files. In `playwright-deliberate-regression-audit.md`, one occurrence at line 48 was changed from `--output=test-results-{project}` to `--output=test-results/{project}` (slash instead of hyphen in the subdirectory name). In `evaluator/prompt.md`, four occurrences at lines 304, 313, 317–318 were fixed from `--output=test-results-{name}` to `--output=test-results/{name}`. In `composition-diagram.md`, three occurrences at lines 163, 431, 641 were fixed from `--output=test-results-{project}` to `--output=test-results/{project}`. All fixes preserved the equals-vs-space form of the original invocations.

**Post-sweep verification**: The generator ran the verification grep `rg -n "--output[ =]test-results-" .context/praxis/templates/ .frameworks/praxis/` and confirmed zero matches across both directories. A secondary grep for the corrected pattern `--output[ =]test-results/` found exactly 8 matches across the three template files, matching the claimed count.

### Decisions Made

**Bundle-rebuild step numbering (Step 2.5)**: Chose decimal sub-step numbering rather than renumbering Step 3 and Step 4. This avoids disrupting cross-references to Steps 3 and 4 throughout the template (e.g., in conflict-handling fallback prose and miss-verdict integrity rules). The decimal convention signals "between Steps 2 and 3" without ambiguity and reads naturally in a procedure where a conditional sub-step is inserted.

**Preconditions placement**: Positioned after `## Your Task` and before `## The Four-Step Procedure` to mirror the logical reading order a practitioner would follow — checking preconditions before entering the procedure.

### Validations

No compile, lint, test, or build checks apply to this task. The evaluator confirmed zero violations via structural grep, pattern-parity spot-checks, and scope-containment analysis. No deviations from the acceptance criteria were surfaced.

### Lessons Applied

**acceptance-criteria** — The task required strict adherence to five explicit acceptance criteria (Preconditions section presence, bundle-rebuild step between Steps 2 and 3, literal command inclusion, all 8 orphan sites converted, sweep verification grep returns zero matches). The generator's detailed acceptance-criteria check table in the handoff demonstrates this lesson was applied directly: each criterion was evaluated against the deliverables and confirmed passing. The coverage of the five sites (1 in audit-procedure + 4 in evaluator + 3 in composition-diagram = 8 total) was mechanically enumerated rather than assumed.

**cross-source-schema-parity** — The consistency of the `--output` fixes across three separate template files required maintaining the same semantic correction (hyphen to slash in the subdirectory path) while preserving local syntax variation (equals-vs-space form). The generator's pattern-parity spot-check confirmed this constraint was met: all three files transitioned the path shape identically while preserving their local invocation style.

### Issues encountered and fixed

None. The generator executed the plan without deviation or rework. The evaluator confirmed all acceptance criteria were satisfied on the first pass.

### Next action

Phase 7.6 proceeds to the next pending task, `e2e-7.6-2`, which will author Chain 4.4 in the kitchen-sink spec files to close C3 (chain-coverage gap in `reconcileFields`). C4 closure (this task) enables C3 to be properly executed with a rebuilt bundle between the TypeScript Edit and dispatch.

### Learnings

The deliberate-regression audit template is now equipped to handle TypeScript-layer regressions that depend on a fresh JS bundle. The Preconditions section and Step 2.5 give practitioners an explicit mechanical check before dispatch: if the regression target is a `.ts` or `.tsx` file, rebuild before running the kitchen-sink. This closure addresses a category of silent misses where a surgical TypeScript Edit would never reach the browser without rebuilding.

The `--output test-results/{name}` sweep standardizes the Playwright output-directory convention across the entire template corpus, establishing the subdirectory pattern (not sibling directories) as the canonical invocation style. Future agents reading these templates will produce compliant output-directory structures by default.

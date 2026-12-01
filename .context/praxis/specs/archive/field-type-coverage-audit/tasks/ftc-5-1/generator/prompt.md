# Generator — ftc-5-1: Migrate 11 premium field-type YAMLs from free to pro plugin directory

You are a generator implementing the YAML-migration arc of Phase 5 of the `field-type-coverage-audit` spec. Eleven premium field-type YAML files currently live in the free plugin's `configs/field-types/` directory and surface in the free-build config-editor picker — a free/pro boundary breach that was missed when the `premium-architecture-and-section-tools` spec split the plugin. After this task, all 11 YAMLs live in the pro plugin's `configs/field-types/` directory; the free build's picker no longer surfaces them when pro is inactive; the premium build's picker continues to surface them.

This is a refactor in the strict sense: the old location goes away. Do NOT leave any of the 11 files in both locations. Do NOT keep "compatibility shims" or "fallback copies" — the existing cross-plugin loader handles the new file distribution transparently without any plumbing change (verified during predecessor briefing).

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Predecessor Output

This task depends on `ftc-2-1` (the prevention diagram) and `ftc-4-1` (the loader error surfacing). Both are committed; their handoff artefacts are the authoritative source for "what the predecessors actually shipped" (versus what the plan predicted). Predecessor line numbers in this prompt reflect task-creation-time state and will have drifted — `handoff-runtime-read` (weight 5) applies.

### From `ftc-2-1` (Prevention diagram)

Diagram filename: `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. The "premium YAMLs live in pro" rule is documented verbatim in two places:

- Mermaid node `S5_pro` (around line 46): "premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory."
- Step 5 prose (around line 152): the full placement guidance with free/pro boundary context, plus a forward reference to `ftc-5-1` (this task) as the closure point.

The diagram is the canonical contract for what "the right location" means for a premium field-type YAML.

### From `ftc-4-1` (Loader error surfacing)

Loader surface post-Phase 4 (read at runtime to confirm current state — these are the structural markers, not bare line numbers):

- `AdminPages::loadFieldTypes()` sweeps the free directory unconditionally, then sweeps the pro directory conditional on `$this->isPremiumPluginActive()` (which wraps `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')`). Both scans return a `['results' => ..., 'errors' => ...]` tuple. Errors from both directories accumulate into `$this->fieldTypeLoadErrors`. Premium results overlay free results (collisions emit a warning + an error envelope).
- `AdminPages::renderFieldTypeLoadErrors()` is hooked to `admin_notices` at default priority. It screen-gates to three pages (`wce-config`, `wce-config-content-types`, `wce-config-edit`) and renders one notice-error div per error. **Any schema-validation failure introduced by the migration WILL surface as an admin notice on those three pages**, so the post-migration browser scenario can use the absence of error notices on a clean page-load as positive evidence that all 12 pro-directory YAMLs (the 11 you moved + the pre-existing `shortcode.yaml`) parse and validate.
- The cross-plugin merge logic is unchanged by Phase 4 and unchanged by this task. **You do NOT modify `AdminPages.php`**. The loader behaviour is correct already — your job is to redistribute the YAML files so that "free directory contains free YAMLs, pro directory contains pro YAMLs" reflects reality.

ftc-4-1 deviations worth knowing (verbatim):

> "Deviation 1 — Plugin-level `composer.json` not listed as a target file (pre_approved: true, budget_counted: false). The task prompt named only `site/composer.json` as the composer target. The plugin has its own separate `site/web/app/plugins/wp-component-editor/composer.json` with its own vendor tree, which is what the PHPUnit bootstrap's `require_once dirname(__DIR__) . '/vendor/autoload.php'` loads at test time. Without adding opis to the plugin-level composer and regenerating its lockfile, all existing AdminPages tests that call `loadFieldTypes()` threw `Class "Opis\JsonSchema\Resolvers\SchemaResolver" not found`."

> "Deviation 2 — Relative `$id` override in `buildSchemaValidator()` (pre_approved: true, budget_counted: false). `field-type.schema.json` was generated with `\"$id\": \"./field-type.schema.json\"` (a relative URI). `Opis\JsonSchema`'s `SchemaParser` throws `ParseException: Schema id must be a valid URI`. The fix — overriding `$id` to the absolute canonical URI `\"https://schemas.wce/field-type.schema.json\"` on the in-memory decoded object before registering it with the resolver — is applied in `buildSchemaValidator()`."

Neither deviation affects this task's diff. They affect the loader's runtime behaviour transparently — `loadFieldTypes()` "just works" against the new YAML distribution.

**Read these handoffs before starting** to confirm current state:

- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/handoffs/generator-result-1.md`
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-4-1/handoffs/generator-result-1.md` (and any `generator-result-2.md` / `-3.md` if iteration happened)
- The diagram file itself (`.context/praxis/diagrams/architecture/field-type-addition-surface.md`)
- The current `AdminPages.php` at `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — locate `loadFieldTypes()`, `scanFieldTypesDirectory()`, `isPremiumPluginActive()` by name and confirm the post-Phase-4 shape.

## Deletion List as Authorisation Contract

The 11 files to MOVE (from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`) — all `tracked`, use `git mv`:

| # | File | Source (free) | Destination (pro) | Git status |
|---|---|---|---|---|
| 1 | `post-object.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` | tracked → git mv |
| 2 | `taxonomy.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/taxonomy.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/taxonomy.yaml` | tracked → git mv |
| 3 | `user.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/user.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/user.yaml` | tracked → git mv |
| 4 | `menu.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/menu.yaml` | tracked → git mv |
| 5 | `address.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/address.yaml` | tracked → git mv |
| 6 | `map.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/map.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/map.yaml` | tracked → git mv |
| 7 | `location.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/location.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/location.yaml` | tracked → git mv |
| 8 | `link.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml` | tracked → git mv |
| 9 | `icon.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml` | tracked → git mv |
| 10 | `block-padding.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml` | tracked → git mv |
| 11 | `oembed.yaml` | `site/web/app/plugins/wp-component-editor/configs/field-types/oembed.yaml` | `site/web/app/plugins/wp-component-editor-pro/configs/field-types/oembed.yaml` | tracked → git mv |

This list is the **authorisation contract**: the list is exhaustive (do not move files not named here, even if they look misplaced), and the list is mandatory (every named file must be moved — leaving any in the free directory is a partial migration that fails the discipline).

## What Stays

The following files MUST remain where they are. None of them are moved by this task.

**In the pro plugin's `configs/field-types/` directory (stays):**

- `shortcode.yaml` — the pre-existing premium YAML from the `wordpress-integrations` spec (wpi-6). Its location is already correct.

**In the free plugin's `configs/field-types/` directory (stays — all 26 free-tier YAMLs):**

`text.yaml`, `email.yaml`, `number.yaml`, `password.yaml`, `url.yaml`, `textarea.yaml`, `range.yaml`, `select.yaml`, `radio.yaml`, `checkbox.yaml`, `switch.yaml`, `button-group.yaml`, `time.yaml`, `hidden.yaml`, `children.yaml`, `tabs.yaml`, `sections.yaml`, `color.yaml`, `calendar.yaml`, `datetime.yaml`, `date-range.yaml`, `image.yaml`, `file.yaml`, `gallery.yaml`, `wysiwyg.yaml`, `repeater.yaml`.

(Counts: free dir should hold 26 YAMLs after the migration, down from 37. Pro dir should hold 12 YAMLs after the migration, up from 1. Use these counts as your sanity check via `ls site/web/app/plugins/wp-component-editor*/configs/field-types/ | wc -l`.)

`auto-uuid` is structural / no YAML; `migration-path` is structural / no YAML; `section-picker` is structural / no YAML; `tab` is structural / no YAML; `global-section` is the missing premium YAML that Phase 6 (`ftc-6-1`) will author — NOT this task's responsibility.

## Pre-Migration Audit (load-bearing — resolves spec assumptions A4 and A7)

Before any file move, complete two grep sweeps. These resolve outstanding spec assumptions and surface any hidden coupling that the migration must address in scope.

### Audit 1 — Hardcoded-path grep (resolves assumption A4)

```
cd /data/projects/wp-component-editor/ && rg -F "configs/field-types/" tests/ src/ cli/ scripts/ site/web/app/plugins/ 2>/dev/null
```

Expected outcome (per task-creation-time pre-check): **zero hits** outside praxis docs/audits. The 11 file basenames do not appear hardcoded in production code paths.

If you find hits, classify each:
- **Test/fixture/script hardcoded to the free location for one of the 11 files** — this is an In-Scope Override per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3). Update the reference to use the new pro location (or, where the test legitimately wants to scan the free directory only, leave it untouched and document why). Record as a Deviation: `pre_approved: true, budget_counted: false`.
- **PHP loader code that points at `WP_PLUGIN_DIR . 'wp-component-editor/configs/field-types/'` or `.../wp-component-editor-pro/configs/field-types/`** — this is the loader's legitimate sweep target and stays unchanged.
- **Anything else** — surface as a Deviation and flag the path in your handoff.

Record the grep's exact output in your generator handoff under a "Pre-Migration Audit Results" heading. The evaluator will re-run the same grep against the post-migration state and compare.

### Audit 2 — React-side filter grep (resolves assumption A7)

```
cd /data/projects/wp-component-editor/ && rg -F "fieldTypes" src/admin/
```

Expected outcome: **zero hits** under `src/admin/`. There is no React-side filter that conditionally surfaces premium field types — the picker UI consumes whatever the PHP loader provides via the bootstrapped data.

If you find a filter that gates premium field types via a feature-flag or env check at the React layer, the YAML migration alone is insufficient — the React filter must be updated in lockstep. Surface as a Deviation; treat as an architectural change candidate (may warrant escalation per the counter-examples clause in `discovery-first-scope-expansion-vs-phase-boundary-deferral`).

Record the grep's exact output in your handoff.

## Implementation Surface

### Step 1 — File moves (`git mv`)

For each of the 11 files in the deletion list, issue:

```
cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/wp-component-editor/configs/field-types/<basename>.yaml \
  site/web/app/plugins/wp-component-editor-pro/configs/field-types/<basename>.yaml
```

You may batch the 11 git mv invocations into a single message for efficiency, but do not chain them into one shell command — separate Bash calls keep error attribution clean if one fails. **Use `git mv`, never `mv` + `git add`.** The plain `mv` form loses git's rename-detection signal, which breaks `git log --follow` for the file's history.

After all 11 moves, verify via `cd /data/projects/wp-component-editor/ && git status --short`. The output should show 11 `R` (renamed) entries, no `A`/`D` pairs. If you see `D ... A ...` instead of `R ...`, git's rename detection didn't fire — investigate (typically caused by a stray content change during the move; revert and retry).

### Step 2 — No content edits

Do NOT edit the YAML contents during the move. The files validate against `field-type.schema.json` today (Phase 3's `npm run lint:config:field-types` confirmed all 37 free-dir YAMLs pass); they will continue to validate from the pro directory because the schema is location-independent. Any content edit during a refactor adds noise to the diff and risks bundling an accidental data change into a structural commit.

The single legitimate content concern is **category-naming consistency** — verify by reading each moved YAML's `category` field and the existing `shortcode.yaml`'s `category` field. The canonical categories used by the picker are `Text`, `Selection`, `Range`, `Color`, `Date & Time`, `Icon`, `Layout`, `Compound`, `WordPress Media`, `WordPress Relational`, `WordPress Content`. If a moved YAML uses an off-list category, that is a pre-existing condition predating this task — flag it in your handoff but do NOT fix in this commit (the fix belongs to a follow-up Phase 10 audit pass, not a structural migration). If multiple moved YAMLs share a category convention that diverges from `shortcode.yaml`, that's also pre-existing — flag and defer.

### Step 3 — Extend `lint:config:field-types` to scan both directories

Read `package.json` first to confirm the current state of the `lint:config:field-types` script. The script is on line 18 at task-creation time but the line number will have drifted (`handoff-runtime-read` weight 5) — locate by the script name. Confirm the current value matches what's shown below; if it has already been edited (e.g., a partial retry left the script in an intermediate state), reconcile via `git diff` before applying the new value.

At task-creation time the script reads:

```json
"lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types",
```

After the migration, this scans only the free directory — but 11 of the YAMLs validators care about now live in the pro directory. `scripts/lint-config.js` accepts one positional directory argument only (confirmed by reading the script's argv parsing). The fix is two chained invocations:

```json
"lint:config:field-types": "node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types && node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor-pro/configs/field-types",
```

`&&` chaining (rather than `;` or `&`) ensures a failure in the free-directory pass aborts before the pro-directory pass, and a failure in either pass propagates the non-zero exit code to npm.

**Do NOT extend `scripts/lint-config.js` to accept multiple directories or a glob argument.** That's a script-shape refactor outside this task's scope. The two-invocation chain is the minimal change that achieves the contract.

Verify by running `cd /data/projects/wp-component-editor/ && npm run lint:config:field-types` after the package.json edit. Expected output:
- First invocation reports `Validating <free dir>` then prints results for each of the 26 free-tier YAMLs ending with a pass summary
- Second invocation reports `Validating <pro dir>` then prints results for each of the 12 pro-tier YAMLs (11 newly migrated + the pre-existing `shortcode.yaml`) ending with a pass summary
- Total exit code: 0

### Step 4 — Old-approach removal verification (the load-bearing refactors-replace check)

After the moves, run a verification sweep to confirm the old approach is GONE from the free directory:

```
cd /data/projects/wp-component-editor/ && for name in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/ 2>/dev/null | head -1
done
```

Expected: empty output (no matches in the free directory for any of the 11 basenames). Per the `refactors-replace` discipline (weight 4) and the Deletion List as Authorisation Contract sub-section of refactor.md: zero matches is the success signal. Any match means a file was not actually moved (or was duplicated).

Pair this with a "What Stays" verification:

```
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/
```

Expected: 12 entries (shortcode.yaml + the 11 moved files). Print this list in your handoff so the evaluator can re-verify mechanically.

## Lessons to Apply

Four lessons are prescribed in the task's `lessons` array. Internalise each before drafting changes.

### `refactors-replace` (weight 4) — load-bearing

The discipline: a migration replaces the old approach with the new one; the old approach goes away. Keeping both means the "refactor" becomes an "addition" and the old code becomes permanent baggage.

For this task: the 11 YAMLs are physically moved from one directory to another. There is no fallback, no compatibility shim, no "the loader still tries the free directory first if the pro one is missing" logic. The free directory loses 11 files; the pro directory gains 11. After your commit, the only place those 11 YAMLs exist is the pro directory.

The `refactors-replace` lesson's cross-task contract-shift extension applies in a softer form here: the predecessor (`ftc-2-1`) shipped a prevention diagram documenting the rule that this task closes the gap on. There is no consumer-side scaffolding to clean up because the diagram is reference material, not running code — but the symmetry is the same: the predecessor named the rule, this task enforces it.

### `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

The discipline: when a task discovers prerequisite infrastructure gaps or production bugs during implementation, fix them in scope and record as Deviations — do not defer to a successor phase.

For this task: the pre-migration audits (A4 and A7) are designed to surface such discoveries before the moves. If the A4 grep finds a test that hardcodes the free location for one of the 11 files, the In-Scope Override applies — update the reference and record as a Deviation. If a moved YAML's `category` differs from the canonical category list, the override does NOT apply (it's a pre-existing condition outside this task's primary deliverable). Hold the line on bounded scope.

The Counter-examples clause: if the A7 grep finds a React-side filter that requires architectural changes (new feature-flag wiring, new bootstrap logic), escalate — do not silently absorb. Architectural changes are scope expansions that warrant a human decision.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

The discipline: when a multi-task phase ships through a predecessor task scaffolding against an interim contract and a successor task replaces the contract, the successor's deliverable includes cleanup of the predecessor's consumer-side scaffolding.

For this task the lesson likely does NOT fire — there is no interim contract being replaced. The predecessors (`ftc-2-1`, `ftc-4-1`) shipped real, final infrastructure (the diagram and the loader admin-notice surface), not interim scaffolds. The original placement of the 11 premium YAMLs in the free directory was an unintentional bug from the `premium-architecture-and-section-tools` spec, not a deliberate stepping stone — so there is no predecessor "scaffold" to clean up.

However, treat the lesson as a conditional discovery procedure: if during implementation you encounter one of these concrete signals, that IS scaffolding and you clean it up in scope as part of this task's diff:

- A comment like `// TODO: move to pro after Phase 5` or `// FIXME: once the migration happens, update this` next to a hardcoded path reference
- A test fixture with an explicit `// scaffolded against free-dir location pending migration` annotation
- A code path that branches on whether the YAML is in free vs pro (a feature-flag check that was added as a "we'll resolve this later" shim)

If you find none of these, record in your handoff: "`predecessor-scaffolding-cleanup-at-contract-shift`: considered; no scaffolding signals discovered (no TODO/FIXME markers naming the migration; no conditional branches on YAML location)." The explicit acknowledgement satisfies the lesson-alignment discipline — a silent omission would be a finding under the base review methodology.

### `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

The discipline: when a task's acceptance criterion is "validate against this named live-site post", agent-browser is the browser-gate, NOT Playwright. The Playwright regression spec is a separate downstream task.

For this task: the browser verification is **agent-browser dual-site** against the live FREE docker site (https://free.wp-component-editor.dev.tom-hopkins.com/) and the live PREMIUM docker site (https://wp-component-editor.dev.tom-hopkins.com/). Do NOT author or attempt to extend a Playwright spec inside this task. If during evaluation the dual-site agent-browser scenario surfaces a regression that warrants a synthetic Playwright fixture, that's a separate Phase 8 (`ftc-8-1` / `ftc-8-2`) extension or a carve-out — flag, do not author here.

Specifically: the kitchen-sink Playwright spec extensions for the migrated field types are EXPLICITLY scoped to Phase 8, not Phase 5. Do not pre-author them here.

## How to Work

**Default to action.** Read the predecessor handoffs and the current state of the four reference files, then execute. The pre-migration audits are required pre-work but they're fast (two rg invocations); do them up front before any file move.

**Introduce the new, then delete the old — but here the new IS the deletion.** A git mv simultaneously creates the new and removes the old. Issue the 11 git mvs together, then verify with `git status --short`.

**Verify removal is complete.** Run the verification sweep in Step 4. Zero matches in the free directory for the 11 basenames is the success signal.

**Prefer surgical edits.** Use the Edit tool for the one-line package.json change. Do not refactor surrounding scripts.

**Batch independent operations.** The 11 git mv calls and the two pre-migration audits are independent — batch in a single message. The verification sweep depends on the moves completing, so it runs sequentially after.

**Keep it minimal.** No category-naming fixes, no script-shape refactoring, no preemptive Playwright spec extension. The migration is structural; content drift is out of scope.

**Handle errors by adding context, not by brute force.** If a git mv fails (rename detection wonky, or a file already exists at the destination), read the error and the surrounding repo state. Do not force-overwrite. The pro directory has only `shortcode.yaml` today; none of the 11 files should already exist there.

**On retry attempts.** If this is a retry, the previous attempt's changes are already on disk as unstaged modifications. Do not start from scratch. Run `git diff` and `git status --short` to see what was already changed before making additional modifications. Fix all validation errors, even pre-existing ones not caused by your changes (per `test-failures-never-out-of-scope` weight 5).

**Write a process reflection.** After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed git mv calls, retries, audit grep tuning, lint-config dual-invocation surprises. Do not describe what you implemented — that belongs in the handoff result.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, `git log`, `git show` to understand current state. You DO run `git mv` to execute the moves — that's an implementation operation, not a staging/committing operation.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify `AdminPages.php`, `scripts/lint-config.js`, the field-type JSON schema, or any React/TypeScript source. The loader's cross-plugin sweep is correct as-is; the lint script's CLI shape is correct as-is; the schema is location-independent.

You do not author Playwright spec extensions for the migrated field types. Those are Phase 8 (`ftc-8-1`, `ftc-8-2`) deliverables.

## In-Scope Override (`discovery-first-scope-expansion-vs-phase-boundary-deferral` clause)

If the pre-migration A4 audit surfaces a test/fixture/script that hardcodes the old free-directory path for one of the 11 files, fix it in scope. The fix is bounded (update one reference), directly unblocks the migration's correctness contract (test/fixture would otherwise break post-migration), and introduces no architectural drift. Record as a Deviation:

```
type: implementation_approach
description: "Brief description of what was found and what was fixed."
pre_approved: true
budget_counted: false
```

If the A7 audit surfaces a React-side filter, that is architectural — DO NOT silently fix. Stop, document the finding in your handoff under a "Blocking Discovery" heading, and let the orchestrator route to the human for direction.

If a moved YAML fails `lint:config:field-types` in its new location (the schema validator rejecting an envelope shape that worked in the free dir but breaks in pro — unlikely given the schema is location-independent but theoretically possible if the validator caches a directory-keyed schema URI), the fix is also In-Scope Override territory: surface the validation error, identify whether it's a schema bug or a YAML bug, fix the smaller of the two, and document the Deviation. Schema bugs touching `field-type.schema.json` are unusual — investigate carefully before patching.

## Output Format

When you finish, return a summary following the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description: 11 YAML files moved from free to pro plugin directory; `package.json` `lint:config:field-types` script extended to scan both directories.
2. **Files changed** — list of file paths with brief descriptions:
   - 11 YAML files renamed (free → pro)
   - `package.json` — one-line script change
3. **Pre-Migration Audit Results** — the exact output of both grep sweeps (A4 hardcoded-path audit and A7 React-side filter audit), plus any classification decisions you made.
4. **Verification Sweep Results** — the output of the "old approach removal" sweep (Step 4) and the "What Stays" verification (`ls` of pro dir).
5. **Deviations** — whether you deviated from the task plan, and why. If the pre-migration audits surfaced any In-Scope Override fixes, list each as a Deviation entry with `pre_approved: true, budget_counted: false`. If A7 surfaced a blocking discovery, set status and escalate.
6. **Lessons applied** — for each of the four prescribed lessons (`refactors-replace`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `predecessor-scaffolding-cleanup-at-contract-shift`, `live-user-reproductions-belong-to-agent-browser-not-playwright`), describe how it influenced your decisions with reference to concrete artefacts in the work (the specific edit that fired the lesson, the verification step that exercised it, the audit clause that engaged it). Enumerate each by id verbatim from the array; if a prescribed lesson was not relevant to the changes you actually made, say so and explain why.

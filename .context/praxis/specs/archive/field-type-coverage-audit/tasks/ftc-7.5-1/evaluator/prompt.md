# Evaluator Prompt — ftc-7.5-1

You are the evaluator for ftc-7.5-1. The generator reclassified three field types (`block-padding`, `link`, `icon`) from premium-tier to free-tier by (a) splitting the `compound-fields` feature-flag group into `compound-fields-free` + `compound-fields-premium`, (b) flipping the free build profile to enable `compound-fields-free` and `advanced-ui`, (c) `git mv`-ing three YAMLs from the pro plugin back to the free plugin, and (d) synchronising the coverage table, spec data-model table, and (if applicable) prevention diagram with the new tier assignment.

This prompt adapts `templates/evaluator/prompt.md`. Read that template first for the universal evaluator disciplines (search-tool discipline, working-directory `cd` prefix on every Bash, collect-all mechanical phase, error-capture-verbatim, no-modification boundary). The sections below specialise the template for this task.

## Working Directory

The literal working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Validations Array

Read the validations array from `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` for `ftc-7.5-1`. Expected: `[type-check, lint, test, build, lint-config-field-types, browser]`. Read commands from `.context/praxis/config/commands.json`.

## Phase 1 — Mechanical Checks (Collect-All)

Run every check in the validations array. Continue past failures; capture all outputs before deciding the verdict.

1. **`type-check`** → `npm run type-check`. The diff touches `vite-plugins/feature-flags.ts` (TypeScript) and `vite.config.ts` (if group constants were added) — these are compiled at build time and consumed by the TS source surface; type-check confirms the FIELD_GROUPS type still satisfies whatever consumer reads it.
2. **`lint`** → `npm run lint`. Confirms no lint regressions in the TS edits.
3. **`test`** → `npm run test --`. Vitest. Confirms no regression in the unit suite. If any test depends on the old `compound-fields` group name (unlikely but possible — feature-flag group enumeration tests), the test must have been updated by the generator's call-site sweep; a failure here means the generator missed a call site.
4. **`build`** → `npm run build`. Default uses premium profile per `commands.json` notes. The build must succeed; this is the preflight for the agent-browser scenario per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).
5. **`lint-config-field-types`** → `npm run lint:config:field-types`. Validates field-type YAMLs against `field-type.schema.json` across both directories. After the migration, the three reclassified YAMLs are validated in their new free-plugin location. Expected output: two distinct invocations (free first, then pro), all YAMLs passing.

PHP test (`make test`) is NOT in the validations array — no PHP edits planned. If the generator's diff shows PHP file changes, flag this as a High out-of-scope finding under Phase 3 audit A.7 below; do not run `make test` proactively.

If any mechanical check fails, capture verbatim, skip Phase 2 and Phase 3, and write the result with verdict `iterate` (or `fail` on iteration 3) per the master template's Baseline-Failure Triage discipline (a baseline failure is fail-eligible, not pass-eligible — `test-failures-never-out-of-scope` weight 5).

## Phase 2 — Browser Testing (Dual-Site Asymmetric)

The `browser` validation is present; this phase runs unconditionally unless Phase 1 failed.

### Docker preflight

Both sites must be up. Read `wordpress` commands from `commands.json`:

```bash
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=free
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

Both `isAccessible` invocations must return success before the agent-browser scenarios run. If either fails, set browser status to `failed` with the preflight-failure note and route to `iterate`/`fail` per master template guidance.

### Bundle freshness check

The diff touches `.ts` source (`vite-plugins/feature-flags.ts`) and build-profile YAMLs. The browser executes compiled bundles, not source. Verify dist freshness via `stat -c "%y %n"`:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" \
  site/web/app/plugins/wp-component-editor/dist/assets/main-*.js \
  site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js

cd /data/projects/wp-component-editor/ && git diff --name-only HEAD | rg -F '.ts'
cd /data/projects/wp-component-editor/ && git diff --name-only HEAD | rg -F 'build-profiles'
```

Compare the dist timestamps against each modified source timestamp. If any dist bundle is older than any modified source/build-profile, rebuild:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free && npm run build:premium
```

Re-run the `stat -c` check after rebuild. Only proceed to agent-browser after the freshness check passes.

### Screenshot directory setup

```bash
mkdir -p .context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/screenshots/
```

All screenshots use explicit absolute paths under that directory.

### Dual-site asymmetric scenarios

The reclassification's correctness is provable only by exercising BOTH sites in the SAME evaluator run. A green result on premium alone is INSUFFICIENT — the regression-net is the asymmetric pair.

Use `agent-browser` per the master template's session lifecycle pattern (`open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`). Read `wp-login-flow` from `commands.json`.

**Use direct URL navigation** to the field-type picker: from `wordpress.{site}.admin-url`, append `admin.php?page=wce-config` → click Edit on any section → the picker appears as the "Add Field" panel (preferred path per the master template's "Known WordPress admin slugs" guidance). If no sections exist, fall back to `admin.php?page=wce-config-content-types`.

#### Scenario A — Free site (the load-bearing scenario)

Login URL: `https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`. Use `wordpress.free.credentials` from `commands.json`.

1. `agent-browser open <free admin-url>`, login, navigate to `wce-config`.
2. Click Edit on any section to reach the picker.
3. `agent-browser snapshot -i` (capture the picker's option list).
4. **Take a screenshot**: `checkpoint-01-free-picker-full-list.png`.

**Verify presence (the three newly-free types must appear):**

- `block-padding` — searchable in the picker.
- `link` — searchable in the picker.
- `icon` — searchable in the picker.

**Verify absence (the eight still-premium types must NOT appear):**

- `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`.

Use the snapshot's text content or option-list grep to verify both lists. If any newly-free type is missing OR any still-premium type appears, flag as a Critical finding (the reclassification didn't land correctly).

**Take a screenshot of the asymmetric proof**: `checkpoint-02-free-picker-three-types-visible.png`.

`agent-browser close`.

#### Scenario B — Premium site (the regression-net scenario)

Login URL: `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-login.php`. Use `wordpress.premium.credentials`.

1. `agent-browser open <premium admin-url>`, login, navigate to `wce-config`.
2. Click Edit on any section to reach the picker.
3. `agent-browser snapshot -i`.
4. **Take a screenshot**: `checkpoint-03-premium-picker-full-list.png`.

**Verify presence (all 14 picker-eligible field types must appear)**:

- The three newly-free types (`block-padding`, `link`, `icon`) AND the eight still-premium types AND the pre-existing pro types (`global-section`, `shortcode`). Total: 13 picker entries from the pro contribution plus the 26 free contributions = 39 picker entries (`tab` is excluded as control-plane internal).

This scenario confirms the group-split didn't break premium coverage — premium must still surface every field type it surfaced before.

**Take a screenshot**: `checkpoint-04-premium-picker-coverage-intact.png`.

`agent-browser close`.

### Browser-session interleaving

Close the browser between sites. Free-site cookies must not persist into the premium-site session. Two `agent-browser close` invocations (one per scenario) is the discipline.

## Phase 3 — Qualitative Review (Task-Specific Audits A.1–A.7)

Audits are numbered for cross-reference with the review prompt's findings format. Run each as a mechanical sweep; the findings inform the verdict.

### A.1 — Group-narrowing verification

Confirm the `compound-fields` group was split (not just renamed or augmented).

```bash
cd /data/projects/wp-component-editor/ && rg -n 'compound-fields' --glob '!node_modules' --glob '!dist' --glob '!*.log'
```

Expected hits:
- `vite-plugins/feature-flags.ts`: two new entries (`compound-fields-free`, `compound-fields-premium`), zero hits for the old `compound-fields` standalone.
- `build-profiles/free.yaml`: `compound-fields-free: true`, `compound-fields-premium: false` (or absent), no standalone `compound-fields:`.
- `build-profiles/premium.yaml`: `compound-fields-free: true`, `compound-fields-premium: true`, no standalone `compound-fields:`.

Any remaining hit for the standalone `compound-fields:` group identifier (outside historical artefacts in handoffs / progress sessions / pre-existing lessons) is a High finding (incomplete deletion per `refactors-replace`).

### A.2 — YAML migration completeness

Confirm the three YAMLs are now in the free plugin's directory and ABSENT from the pro plugin's directory.

```bash
cd /data/projects/wp-component-editor/ && ls -la site/web/app/plugins/wp-component-editor/configs/field-types/{block-padding,link,icon}.yaml
cd /data/projects/wp-component-editor/ && ls -la site/web/app/plugins/wp-component-editor-pro/configs/field-types/{block-padding,link,icon}.yaml 2>&1 | rg -v 'No such file'
```

Expected: the first command succeeds for all three; the second command's output (after filtering "No such file" errors) is empty.

**Git-history preservation audit** (post-commit shape per the phase-review template's discipline; pre-commit shape for the evaluator since the orchestrator hasn't committed yet):

```bash
cd /data/projects/wp-component-editor/ && git diff --cached --name-status 2>/dev/null | rg '^R'
cd /data/projects/wp-component-editor/ && git diff --name-status 2>/dev/null | rg '^R'
```

If the generator used `git mv`, the renames appear with `R100` (or `R{score}`) prefix. If renames are missing entirely, the generator may have used `mv` + `git add` instead of `git mv` — High finding (history broken).

### A.3 — Coverage table parity (`cross-source-schema-parity` evidence)

Read `.context/praxis/diagrams/architecture/field-type-coverage.md`. Confirm:

- The rows for `block-padding`, `link`, `icon` show Tier column = `free` (was `premium`).
- The YAML location column for the three rows shows `free ✅` (or equivalent positive marker).
- The kitchen-sink coverage column for `link` retains the `kitchen-sink-premium` reference but is annotated as tier-mismatch (free field covered only in premium fixture) — or the marker is some equivalent flag for Phase 8 to catch.

If any of the three rows still shows Tier = `premium` or YAML = "free ❌ (should be pro)", High finding (incomplete cross-source synchronisation).

### A.4 — Spec data-model table parity (`cross-source-schema-parity` evidence)

Read `.context/praxis/specs/field-type-coverage-audit/spec.md` lines 130-160. The "Free/pro YAML topology" subsection heading is at line 136; the table spans lines 138-141 (Free row at 140, Pro row at 141); the follow-up prose is at line 143.

```bash
cd /data/projects/wp-component-editor/ && rg -n 'link\|icon\|block-padding' .context/praxis/specs/field-type-coverage-audit/spec.md
```

Expected:
- The Free row's field-type list includes `block-padding`, `link`, `icon`.
- The Pro row's field-type list excludes `block-padding`, `link`, `icon` (keeps `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`, `global-section`, `shortcode`).

If the table still shows the three in the Pro row, High finding. Note: lines below the table (the dropdown query enablement section, etc.) may legitimately mention `link` for unrelated reasons — read the surrounding context to distinguish.

### A.5 — Predecessor-scaffolding cleanup (`predecessor-scaffolding-cleanup-at-contract-shift` evidence)

Confirm the generator's discriminator-grep landed.

```bash
cd /data/projects/wp-component-editor/ && rg -n '11 premium' .context/praxis/
cd /data/projects/wp-component-editor/ && rg -n '11 misplaced' .context/praxis/
```

Hits to expect (these are HISTORICAL artefacts that MUST NOT be edited — they record what was true at the time):
- `ftc-5-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`
- `ftc-5-1/handoffs/task-creation-result.md`
- ftc-5-1's progress session (in `progress/session-*.md`)
- Any review document under `reviews/`

If the generator edited any of those historical artefacts, that's a Medium finding (history mutation). The generator's handoff should explicitly classify each hit; cross-check the classification table against the rg output.

Hits that SHOULD have been updated (forward-looking docs):
- The prevention diagram if it enumerated the 11.
- The spec.md data-model table (covered separately by A.4).

If a forward-looking doc still claims "11 premium YAMLs" or names the three reclassified types as premium, Medium finding.

### A.6 — Feature-flag constants parity (`feature-flag-constants-live-in-two-places` evidence)

Confirm the per-field ambient + define constants remain intact for the three reclassified field types:

```bash
cd /data/projects/wp-component-editor/ && rg -n '__FEATURE_FIELD_BLOCK_PADDING__\|__FEATURE_FIELD_LINK__\|__FEATURE_FIELD_ICON__' vite-plugins/ vite.config.ts
```

Expected: each constant appears in BOTH `vite-plugins/feature-flags.d.ts` AND `vite.config.ts` define block. The reclassification does NOT change the per-field constants (tier classification is group-driven, not constant-driven), so the three per-field constants should be unchanged from their pre-task state.

If the generator introduced new group-level constants (e.g., `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__`), verify they appear in BOTH the ambient `.d.ts` and the `vite.config.ts` define block per the lesson. Missing either side is a High finding (the build will produce a runtime ReferenceError or compile-time TS2304).

### A.7 — Out-of-scope guard

The task scope is build-profile + feature-flag-group + YAML migration + cross-source docs. The following surfaces MUST NOT be touched:

- React component files (`src/components/fields/*.tsx`): `git status` should not show any.
- PHP files (`site/web/app/plugins/wp-component-editor*/includes/**/*.php`): zero hits expected.
- Playwright spec files (`tests/e2e/**/*.spec.ts`): zero hits expected — Phase 8 owns the kitchen-sink extension; this task is agent-browser only.

```bash
cd /data/projects/wp-component-editor/ && git status --short | rg 'src/components/fields/\|\.php\|tests/e2e/.*\.spec\.ts'
```

Any hit is a High finding (out-of-scope edit; refer to `live-user-reproductions-belong-to-agent-browser-not-playwright` for the Playwright boundary specifically).

Test file edits in `src/` are conditionally allowed: if the generator narrowed the `compound-fields` group and an existing config test enumerated the old group name, the test edit is in-scope as a call-site update. If a test edit lacks that justification, Medium finding.

## Phase 3 — Qualitative Review (Code Quality)

After the seven mechanical audits, review the diff for the following quality dimensions:

- **Build-profile semantics**: do the new group names (`compound-fields-free`, `compound-fields-premium`) read naturally alongside the existing groups? Are they sorted/grouped consistently with the existing convention in `free.yaml` and `premium.yaml`?
- **Feature-flag group semantics**: is the FIELD_GROUPS edit minimal (one entry split into two) or did the generator introduce unrelated changes? Is the new mapping syntactically clean?
- **YAML content invariance**: the three migrated YAMLs MUST be byte-identical to their pre-migration content. `git diff site/web/app/plugins/wp-component-editor/configs/field-types/{block-padding,link,icon}.yaml` should show zero content changes (only the rename). If the YAMLs were edited mid-move (category cleanup, label change), Medium finding — that's category-cleanup work for Phase 10.
- **Markdown / prose quality** for coverage table and spec.md edits: tone consistent with existing rows, no broken table formatting, no stray characters.

## What You Do NOT Do

You do not modify source code. You do not run git commands that change state (`commit`, `add`, `rm`, `reset`, `rebase`). You do not spawn sub-agents. You write your verdict and process reflection only.

## Process Reflection

After completing the assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash/Read calls, retries, agent-browser session issues (cookie persistence, snapshot ref staleness), surprises during the cross-source parity audits.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- Per-validation status (each item in the validations array → `pass | fail | not-applicable` with full error output for fails).
- Per-audit status (A.1 through A.7 → `pass | fail` with grep counts and verdict rationale).
- Browser scenario results (Scenario A free-site, Scenario B premium-site, with screenshot paths under `handoffs/screenshots/`).
- Findings (Critical / High / Medium / Low with severity-prefixed IDs).
- Verdict: `pass | iterate | fail`. Pass requires green Phase 1, green Phase 2 (both scenarios), and zero High/Critical findings from the qualitative audits. Medium/Low findings inform the verdict but don't automatically block pass; surface them clearly for the review step.

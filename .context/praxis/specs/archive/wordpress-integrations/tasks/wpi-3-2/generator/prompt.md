# Generator — wpi-3-2: Sage block-template sweep + CF7 browser validation

You are a generator performing two coordinated operations:

1. A **frozen mechanical sweep** across six Sage block templates, rewriting every text/textarea/wysiwyg field emission from `{{ $data['handle'] ?? '' }}` (escaped) to `{!! wce_text($data['handle'] ?? '') !!}` (raw, via the new `wce_text()` helper authored in `wpi-3-1`).

2. An **agent-browser CF7 validation pass** on both the free and premium docker WordPress sites: paste `[contact-form-7 id="X"]` into a text, textarea, and wysiwyg field separately; confirm the CF7 form renders on the published frontend AND inside the live-preview iframe.

The sweep IS the deliverable's load-bearing primitive; the browser test IS the acceptance gate per Phase 3's acceptance criterion. Both must pass.

Per the `mechanical-sweep` template's frozen-catalogue + frozen-inventory contract, both the rewrite rule and the file inventory are pre-authored in `generator/sweep-targets.md`. You do NOT re-derive either at sweep time. You read both at the start and treat them as the canonical source. Per the `sweep-table-in-handoff` lesson (weight 3), your handoff includes a sweep table making the disposition of every emission site auditable by structure.

Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), the browser-test surface is the live docker sites accessed via `agent-browser`, NOT Playwright against a synthetic fixture. The Blade sweep affects live user-content rendering; agent-browser is the right tool.

Per the `acceptance-criteria` lesson (weight 4), Phase 3's acceptance criterion is the spec's "Shortcode pass-through" requirement: "`[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe". A render-only browser smoke test that confirms the page loads but doesn't paste a shortcode and verify the form renders is INSUFFICIENT — the test must actually expand the shortcode.

## Working Directory

All file operations and commands run from this working directory:

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd (e.g., `agent-browser` invocations may be cwd-sensitive depending on where its config lives). Do not silently omit the literal prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

`rg -c` counts lines, not instances. When a line carries multiple occurrences of the search pattern, `rg -c` returns 1 for that line, not 2. None of the in-scope sites in this sweep have multi-occurrence-per-line shapes (per the sweep-targets inventory), but the caveat applies if you find one mid-sweep.

## Context to Read First

Read these in this order before opening any file you intend to edit:

1. **`generator/predecessor-output.md`** in this task folder — names `wpi-3-1`'s prospective helper contract AND the runtime verification protocol. **You MUST runtime-read `wpi-3-1`'s actual handoff before issuing any Blade Edit**, per lesson `handoff-runtime-read` (weight 5).

2. **`generator/sweep-targets.md`** in this task folder — the frozen file inventory. Six Blade templates, each with a per-handle table of in-scope rewrites and confounders. Read this in full.

3. **`.context/praxis/lessons/index.yaml`** and the detail files for the three prescribed lessons:
   - `.context/praxis/lessons/acceptance-criteria.md`
   - `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md`
   - `.context/praxis/lessons/sweep-table-in-handoff.md`

4. **`.context/praxis/specs/wordpress-integrations/spec.md`** — the Requirements section's "Shortcode pass-through (Phase 3)" subsection AND the Architecture Overview's text-trust-model paragraph. The trust model decision ("Editors with `edit_posts` capability are trusted with HTML in these fields") informs why `wp_kses_post` is the right kses level inside the helper.

5. **`.context/praxis/specs/wordpress-integrations/project-plan.md`** Phase 3 — the file:line references and the explicit "Sweep must cover EVERY Blade template" gotcha. The `sweep-targets.md` inventory already enumerates them; verify the count against the plan's guidance.

6. **`.context/praxis/config/commands.json`** — the `wordpress.free.*` and `wordpress.premium.*` site URLs and credentials for the agent-browser scenario. The `browser-testing.wp-login-flow` enumerates the login steps.

7. **`.context/praxis/specs/wordpress-integrations/tasks/wpi-3-1/handoffs/`** at runtime — read the latest passing `generator-result-{N}.md` and confirm the helper's actual landed signature. The protocol is in `generator/predecessor-output.md` step "Runtime verification protocol".

## Predecessor Output

The load-bearing predecessor is `wpi-3-1`. The static-context briefing at `generator/predecessor-output.md` carries the prospective contract:

- Function name: `wce_text` (global namespace)
- Signature: `wce_text($value): string`
- Filter tag: `wpce_text_value` (with the `wpce` consumer-facing prefix)
- File location: `site/web/app/plugins/wp-component-editor/includes/helpers.php`

**Verify at runtime** by reading `wpi-3-1`'s latest passing handoff (per the protocol in `predecessor-output.md`). If any property diverges, adapt the sweep accordingly and record the divergence in your handoff's Deviations section.

`wpi-1-2` (docker README docs) is a transitive predecessor whose only relevant output is "CF7 is active on both docker sites" — required for the browser test. If `make wp SITE=free plugin list --status=active` reveals CF7 is not active, follow the README's activation flow before running agent-browser. (Use `docker exec wce_free_php_cli wp plugin list --status=active` to bypass the `make wp` flag-parsing conflict documented in `wpi-1-2`.)

## Phase A — The Mechanical Sweep

### Step A1: Read the frozen catalogue and inventory

Open `generator/sweep-targets.md` in full. Confirm the six in-scope Blade templates exist:

```
cd /data/projects/wp-component-editor/ && ls site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php site/web/app/themes/sage/resources/views/blocks/header-5.blade.php site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php site/web/app/themes/sage/resources/views/blocks/content-22.blade.php site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php
```

All six MUST exist. If any is missing, halt — the inventory is stale.

### Step A2: Per-file edit + verify

For each in-scope file (in the order listed in `sweep-targets.md`):

1. Read the file once at the start so you have the line context.

2. Apply the rewrite rule to every in-scope emission site listed for that file. Use `Edit` calls with sufficient surrounding context to make each `old_string` unique within the file. Multi-occurrence-on-one-line shapes do not appear in this inventory; one Edit per rewrite is sufficient.

3. After all rewrites in the file, run the per-file verification grep:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" <file-path>
   ```

   Expected hit count per file:
   - `cta-1.blade.php`: 4
   - `header-5.blade.php`: 4
   - `feature-layout-3.blade.php`: 2
   - `content-22.blade.php`: 4
   - `kitchen-sink.blade.php`: 1
   - `mass-migration-test.blade.php`: 0 (confounder — no rewrite)

   A mismatch means either a missed in-scope site or an accidentally-rewritten confounder. Diagnose before moving on.

4. Run the residual-escaped-shape grep to confirm no in-scope sites were missed:

   ```
   cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data[" <file-path>
   ```

   The remaining `{{ $data[...] }}` hits MUST all match confounders enumerated in `sweep-targets.md` (URL fields, debug-display sites, image fields, etc.). If a `{{ $data[...] }}` hit is not in the confounder list AND its paired YAML field type is `text` / `textarea` / `wysiwyg`, you missed a site — go back and rewrite it.

### Step A3: Full-tree post-sweep grep

After all files are edited:

```
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/
```

Expected hit total: **15** (per the sweep-targets inventory: 4 + 4 + 2 + 4 + 1 = 15). A higher count means a confounder was rewritten; a lower count means an in-scope site was missed. Capture this output for the handoff.

### Step A4: Confounder handling (mass-migration-test.blade.php)

`mass-migration-test.blade.php` has no paired YAML in `views/blocks/` (its data shape is defined in test fixtures, not in a section config). Per the mechanical-sweep template's Phase 4 Confounder handling discipline:

- **Leave the file unchanged.** Do not rewrite any `{{ $data[...] }}` emission in this file.
- **Disclose in the handoff.** Surface the file in the sweep table with the disposition "Confounder — no paired YAML; synthetic test fixture; out of scope for the Sage block-template sweep". List each of the file's three `{{ $data[...] }}` emission sites (lines 3, 5, 8) so the disposition is auditable.

If the browser-test surfaces a shortcode-pass-through scenario that legitimately needs `mass-migration-test.blade.php`'s emissions to expand shortcodes (unlikely — they are migration test fixtures, not user-facing content), surface as a deferred follow-on item in the handoff. Do NOT rewrite in this sweep.

### Step A5: kitchen-sink debug-display vs content-render distinction

The kitchen-sink Blade template is the field-type verification harness. Its `<pre>` blocks display the raw stored value for diagnostic readout; its `<div>` blocks render values as user-facing content. Per `sweep-targets.md`'s kitchen-sink table:

- **Line 46 IS in scope**: the `ksWysiwyg` `<div>` content-render site, currently `{!! wp_kses_post($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}`. Rewrite to `{!! wce_text($data['ksWysiwyg'] ?? '') ?: 'EMPTY' !!}`. The `?: 'EMPTY'` fallback is preserved verbatim.
- **Lines 16, 41, 267, 304 are NOT in scope**: debug-display sites wrapped in `<pre>` that show the raw stored value for diagnostic purposes. Shortcode-expanding them would defeat the diagnostic purpose.

This distinction is non-mechanical. If you find yourself rewriting the `<pre>{{ $data['ksText'] ?? 'EMPTY' }}</pre>` shape at line 16, stop — that's a sweep error. The `<pre>` wrap is the signal that the site is debug-display, not content-render.

## Phase B — The Browser Validation

After the sweep is complete and the per-file + full-tree greps confirm zero residuals, run the agent-browser CF7 validation pass.

### Step B1: Docker preflight

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=free
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

Both sites MUST be accessible. If either `isAccessible` returns non-zero, surface as a blocker and stop — the browser test cannot proceed against a down site.

Verify CF7 is active on both sites:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp plugin list --status=active --field=name
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp plugin list --status=active --field=name
```

Both outputs MUST include `contact-form-7`. If CF7 is not active, halt and surface — follow `docker/README.md`'s "Permanent Plugin Installs" section to re-activate.

Enumerate the CF7 form IDs available on each site:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli wp post list --post_type=wpcf7_contact_form --field=ID
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli wp post list --post_type=wpcf7_contact_form --field=ID
```

CF7 creates a default form (typically ID `2` or `3` depending on what's been seeded). Capture the ID for use in the shortcode you'll paste — e.g., if the free site's contact form ID is `2`, your paste-target is `[contact-form-7 id="2"]`.

### Step B2: agent-browser session setup

Set the viewport before any scenario:

```
cd /data/projects/wp-component-editor/ && agent-browser set viewport 1280 900
```

Create the screenshot directory:

```
cd /data/projects/wp-component-editor/ && mkdir -p .context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/
```

All screenshots saved to that path. Never `/tmp/`.

### Step B3: Free-site browser scenario

1. **Login**: navigate to the free site's login URL (`config/commands.json` → `wordpress.free.login-url`), fill the username + password (credentials in the same file), submit.

2. **Create a page**: navigate to `wordpress.free.new-page-url`. Set the page title to `Phase 3 Shortcode Test (free)`. Set the Page template / Content Type to one that has WCE fields — `cta-1` is the canonical choice (the template has heading + description + button-text fields, all text-typed; ideal coverage for the three-field-type test). Add a section using the `cta-1` block.

3. **Paste the shortcode into each text-typed field**:
   - **text field** (cta-1's `heading` or `primary_button_text`): paste `[contact-form-7 id="<FREE_CF7_ID>"]` (substituting the actual ID from Step B1).
   - **textarea field** (cta-1's `description`): paste `[contact-form-7 id="<FREE_CF7_ID>"]`.
   - **wysiwyg field** (use a content-22 section, or modify the page to add one; the cta-1 template has no wysiwyg field): paste `[contact-form-7 id="<FREE_CF7_ID>"]`.

   The wysiwyg path requires switching to a Blade template that has a wysiwyg field. Use `content-22` (which has `content: wysiwyg`). Add a content-22 section, paste the shortcode into the WYSIWYG editor.

4. **Save**: click "Update" / "Publish" to persist `_wce_data`.

5. **Verify on published frontend**: open the page's permalink in a new tab. Confirm:
   - A `<form>` element appears where the shortcode was pasted (CF7's rendered output).
   - The form has the CF7 ID's expected name + email + message fields.
   - Screenshot at `handoffs/screenshots/checkpoint-01-free-published.png`.

6. **Verify in live-preview iframe**: navigate back to the editor. Confirm the live-preview iframe (sidebar or modal) also renders the `<form>`. Screenshot at `handoffs/screenshots/checkpoint-02-free-iframe.png`.

### Step B4: Premium-site browser scenario

Repeat Step B3 against the premium site (using `wordpress.premium.*` URLs from `commands.json` and the premium CF7 form ID). Screenshot checkpoints `checkpoint-03-premium-published.png` and `checkpoint-04-premium-iframe.png`.

### Step B5: Test data restoration

The browser scenarios may create test pages on both sites. Note their IDs in the handoff. The pages remain on the docker sites (no auto-cleanup) — the next agent-browser run can re-use them OR you can `wp post delete <id> --force` from the docker shell if you want a clean slate. **Do NOT modify any committed YAML or Blade fixture during the browser scenario** — the test pages are dynamically-created posts via the WP admin, not file-system writes against committed fixtures. The `fixture-isolation-for-round-trip-tests` lesson does not apply here (no committed fixture is mutated).

### Step B6: Browser-test fallback (if the browser environment fails)

Per lesson `browser-crash-fallback-via-analysis`, if `agent-browser` errors out mid-scenario (e.g., the snapshot returns malformed refs, the click fails repeatedly, the network tab hangs), DO NOT skip the verification. Fall back to:

- **WP-CLI meta inspection**: read the saved page's `_wce_data` meta directly via `docker exec wce_free_php_cli wp post meta get <page-id> _wce_data`. Confirm the shortcode string is stored verbatim (the editor saves the raw input; the helper expands at render time).
- **cURL the published frontend**: `curl -s https://free.wp-component-editor.dev.tom-hopkins.com/<page-slug>/ | rg -F "wpcf7-form"` should match if CF7's rendered output (which includes the `wpcf7-form` class on the `<form>` element) reached the response body.
- **Static Blade-template analysis**: re-read the rewritten Blade template and confirm the rewrite is structurally correct (the `wce_text()` call wraps the right field handle).

A fallback verdict grounded in evidence is valid; surface the fallback rationale in the handoff under "Browser test verdict — fallback note" so the reviewer can re-verify if desired.

## Build Step Before Browser Validation

Per the `general.md` template's "Build step before browser validation" discipline: this task **does NOT modify any `src/` file**. The sweep edits only Blade templates under `site/web/app/themes/sage/`. **You do NOT need to run `npm run build:free` or `npm run build:premium`.** The browser test loads PHP/Blade-rendered HTML directly; no JS bundle rebuild is needed.

(If at any point you find yourself reaching for `npm run build`, stop and re-read this section. The build is unnecessary and the test runs faster without it.)

## Lessons Applied — Enumeration Discipline

The task's `lessons` array in `tasks/index.yaml` is `[acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff]`. Your handoff's "Lessons applied" section MUST enumerate each by id verbatim:

1. **`acceptance-criteria`** (weight 4). Explain how it influenced your execution — specifically, the browser test was authored to satisfy the spec's acceptance criterion ("`[shortcode]` renders correctly on the published frontend AND inside the live-preview iframe"), NOT just a render-only smoke test. Cite the specific checkpoint screenshots (`checkpoint-01-free-published.png`, `checkpoint-02-free-iframe.png`, etc.) that pin the render verification. A passing handoff names the CF7 form's expected DOM signature (`<form class="wpcf7-form"` or similar) and confirms its presence in the screenshot OR the cURL output (fallback case).

2. **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4). Explain how it influenced your tool choice — specifically, you used `agent-browser` (not Playwright) for the browser-gate because Phase 3's validation surface is the live docker site's content rendering, NOT a synthetic fixture. Cite the four checkpoint screenshots saved to `handoffs/screenshots/`. State explicitly that no Playwright spec was authored as part of this task (a Playwright regression spec for the shortcode-pass-through path could be a separate downstream task, but it is not in scope here).

3. **`sweep-table-in-handoff`** (weight 3). Explain how it influenced your handoff — specifically, the sweep table in your "Sweep verification outcomes" section enumerates every emission site with candidate / decision / reason columns. Cite the post-Phase-7 stored-shape-confirmation refinement: the children-typed `meta_tags[].label` and `meta_tags[].value` emissions in `content-22.blade.php` lines 22-23 were classified as text-typed only after confirming the children-row shape via the YAML's `children`-typed wrapper definition (lines 18-35 of `content-22.yaml`). State this verification step explicitly.

Do NOT open the section with "No lessons were prescribed". All three lessons apply and must be enumerated.

## Boundaries

- You do NOT touch any PHP file under `site/web/app/plugins/`. The helper authoring is `wpi-3-1`'s deliverable; touching `helpers.php` or any class file is scope creep.
- You do NOT touch any TypeScript / React file. The Blade sweep is theme-side; no JS changes are needed.
- You do NOT touch any YAML config file under `site/web/app/themes/sage/resources/views/blocks/`. The YAMLs are read-only inputs to the sweep — they define what's text-typed. Modifying them is scope creep.
- You do NOT touch any file under `site/web/app/plugins/wp-component-editor-pro/`. The premium plugin is out of scope for Phase 3.
- You do NOT modify the Assumption Validation Log in `spec.md`. The documentation step audits A7 ("No theme's existing Blade calls `do_shortcode()` already") after the sweep — you surface the observation in your handoff for the documentation step to record.
- You do NOT run `git add` / `git commit`. The orchestrator owns commits.
- You do NOT run `npm run build`, `npm run type-check`, `npm run lint`, `npm run test`. None apply to this task's surface. (The evaluator runs `npm run lint:config` per the `lint-config` validation; the generator does not need to pre-run it.)
- You do NOT run `make test` (PHPUnit). The helper's PHPUnit coverage is `wpi-3-1`'s deliverable.
- You do NOT author a Playwright spec. The browser-gate is `agent-browser` per the prescribed lesson.
- You do NOT spawn sub-agents.

## Deliverable Contract

After your work, the project state must satisfy all of:

- Six Blade templates under `site/web/app/themes/sage/resources/views/blocks/` are modified per the inventory (five with rewrites, one — `mass-migration-test.blade.php` — left unchanged as a confounder).
- `rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/` returns exactly **15** hits across the five rewritten files.
- `rg -Fn "wp_kses_post" site/web/app/themes/sage/resources/views/blocks/` returns **zero** hits (both pre-existing `wp_kses_post` direct calls — `content-22.blade.php:13` and `kitchen-sink.blade.php:46` — have been consolidated into `wce_text` per the sweep table).
- Four screenshots saved to `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-2/handoffs/screenshots/`:
  - `checkpoint-01-free-published.png`
  - `checkpoint-02-free-iframe.png`
  - `checkpoint-03-premium-published.png`
  - `checkpoint-04-premium-iframe.png`
- `git status` shows the five rewritten Blade templates as modified, the task folder's handoffs, and the screenshots. No other files outside the task folder should be modified.
- `git diff site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` returns empty (the confounder was not rewritten).
- `git diff site/web/app/themes/sage/resources/views/blocks/` shows only the in-scope rewrites; any incidental whitespace, ordering, or comment edits are scope-creep findings.

## Self-Containment Check (Before Finishing)

Run these locally before writing your handoff:

```
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/resources/views/blocks/
cd /data/projects/wp-component-editor/ && rg -Fn "wp_kses_post" site/web/app/themes/sage/resources/views/blocks/
cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data[" site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data[" site/web/app/themes/sage/resources/views/blocks/header-5.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data[" site/web/app/themes/sage/resources/views/blocks/feature-layout-3.blade.php
cd /data/projects/wp-component-editor/ && rg -Fn "{{ \$data[" site/web/app/themes/sage/resources/views/blocks/content-22.blade.php
cd /data/projects/wp-component-editor/ && git diff --stat
cd /data/projects/wp-component-editor/ && git status
```

Expected:

- First grep: 15 hits total across the five rewritten files.
- Second grep: zero hits (both pre-existing `wp_kses_post` direct calls consolidated).
- Third grep (cta-1): the remaining `{{ $data[...] }}` hits all match URL confounders (lines 14, 15 with `_url` suffix in the handle).
- Fourth grep (header-5): similar — remaining hits are URL confounders.
- Fifth grep (feature-layout-3): zero remaining `{{ $data[...] }}` hits (the file only has text/textarea + image; all text-typed sites were rewritten, image is `wce_image`).
- Sixth grep (content-22): the remaining `{{ }}` hits inside the `@foreach` loop (the iterator setup `@php $metaTags = is_array(...) ? ... : []; @endphp` does not match `{{ $data[`) — actually, content-22 should have only one remaining `{{ $data[` site outside the `@foreach`, the heading on line 8 which IS rewritten — so this grep returns zero or matches just the `@foreach` iterator. Manually verify if uncertain.
- `git diff --stat`: shows five Blade files modified, four screenshots added, plus task folder handoffs. Nothing else.
- `git status`: shows the same scope. No PHP, TS, YAML, or premium-plugin files.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one paragraph describing the sweep (which files, how many sites rewritten, what rule applied) and the browser-test outcome (which CF7 form IDs were used, which fields received the paste, what was verified on the published frontend and in the iframe).

- **Files changed** — list each modified Blade template with the pre-edit and post-edit hit count for the rewrite shape. Include the `mass-migration-test.blade.php` confounder with the disposition "unchanged — confounder".

- **Sweep verification outcomes** — paste the per-file `rg -Fn "wce_text"` outputs and the full-tree post-sweep grep output. Expected: per-file counts matching the inventory; full-tree count of 15.

- **Sweep table** — the load-bearing audit table per the `sweep-table-in-handoff` lesson. Columns: File | Line | Pre-sweep shape | Field handle | Field type | Action | Reason. Include every in-scope rewrite (one row per emission site, ~15 rows) PLUS a row per confounder file with the disposition. Per the lesson's stored-shape-confirmation refinement, note explicitly which children-typed sites had their inner-field shape confirmed via the YAML's children-wrapper definition.

- **Confounder resolutions** — for each confounder enumerated in `sweep-targets.md` (URL fields in cta-1 and header-5; debug-display sites in kitchen-sink; image fields; `mass-migration-test.blade.php`), name the file:line, quote the surrounding context, and confirm the rewrite was deliberately suppressed.

- **Browser test verdict** — for each of the four scenarios (free-published, free-iframe, premium-published, premium-iframe), report:
  - Site URL and page slug
  - CF7 form ID pasted
  - Field type tested (text / textarea / wysiwyg)
  - Verification outcome (rendered / not rendered / fallback-verdict-via-cURL)
  - Screenshot path
  - Any deviations from the expected `<form class="wpcf7-form"` DOM shape

  If the browser environment failed and the fallback path was used (cURL + WP-CLI meta), document the fallback evidence verbatim.

- **Deviations** — "None." if you followed the prompt and the sweep inventory exactly. If you departed (e.g., the wpi-3-1 helper landed a different filter name and you adapted; a confounder was reclassified as in-scope mid-sweep with rationale; the browser environment required fallback), name what changed and why.

- **Lessons applied** — enumerate `acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, and `sweep-table-in-handoff` verbatim per the discipline above.

- **Assumption A7 observation** — the spec's assumption-validation log row A7 states "No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming)". This task is the validation point. Run `cd /data/projects/wp-component-editor/ && rg -Fn "do_shortcode" site/web/app/themes/sage/` and report the result. Expected: zero hits (the only `do_shortcode` call lives inside the plugin's `wce_text()` helper, not in any theme file). If hits surface, surface the file:line and the surrounding context — the double-do_shortcode concern is real but idempotent (calling `do_shortcode` twice on the same string returns the same expanded HTML; WordPress's shortcode processor is idempotent against already-expanded content). The documentation step logs the outcome.

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Edit failures on multi-line Blade contexts, agent-browser session retries, snapshot-ref stale-after-scroll surprises, CF7 form-ID enumeration friction. Do not describe what you implemented — that belongs in the generator result.

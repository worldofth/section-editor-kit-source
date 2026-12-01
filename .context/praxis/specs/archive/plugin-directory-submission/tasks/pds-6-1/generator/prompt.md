# Generator: pds-6-1 — Swap in the production docs and marketing domains

You are a generator pointing the free plugin at its production websites. You prove the links live first. Then you swap `SEK_DOCS_BASE_URL` and the `Plugin URI` header, add the docs and marketing links `readme.txt` has been waiting for, add a `release:free` script, and retire the placeholder bypass from the notes and runbook that describe it. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, the runtime-read list (empty `context` array by design), Read-before-Edit, "Verifying framework specifics", and § Shell (zsh) hazards. This prompt adds the task specifics. Prose-only abbreviation: `FREE/` = `site/web/app/plugins/section-editor-kit/`. Runnable commands use full repo-relative paths.

Every codebase fact in this prompt was true at authoring time (2026-10-07) and is a hypothesis at dispatch time. Verify each against the live tree before relying on it; where the tree disagrees, the tree wins and you record the difference.

**Scratch convention.** At the start, create one scratch dir outside the repo with `mktemp -d`, print its path, and use that literal path in every later Bash call. It is written `<scratch>` below.

## Your inputs and which pass you are on

Read the latest `handoffs/domains-result-<n>.md` in this task folder. Its `docs_base_url:` and `marketing_url:` lines are the only source of the production URLs, and an `author_url:` line, if present, is the only reason to change `Author URI`. Use them exactly (the docs URL ends in one `/`). Never invent, shorten or "correct" a URL. If the file is missing, or either required line is absent, stop: write a generator result whose first line is `blocked: no domains-result`, with no file changed. The orchestrator must run the domains gate first.

Decide your pass from the handoffs, first match wins:

1. A `handoffs/decision-<n>.md` newer than your latest generator result: the maker has answered your escalation. Apply the answer recorded there (for example a corrected docs path, or "the docs site is fixed, re-check"), then do the whole task.
2. An evaluator result newer than your latest generator result, with verdict `iterate`: fix only its findings.
3. Otherwise: a fresh run of the whole task.

**Escalation channel.** When something only the maker can resolve blocks you (Step 1's non-200 links, or a gate failure whose fix lies outside your boundaries), write a generator result whose **first line is exactly `decision: needed`**, with a `## For the human` block giving each problem, the options with their consequences, and your recommendation. Every other result's first line is `decision: none`. The orchestrator handles the rest (`index.yaml` comments).

## Step 0 — Stacks up, then runtime reads

Bring both stacks up before anything else, because Step 2's `make make-pot` needs the premium php-cli container: `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`. `make test`, `make make-pot` and `make check-pot` use the premium container; the harness uses the free one.


- `FREE/section-editor-kit.php` lines 1-35. The header has `Plugin URI` at :4 and `Author URI` at :8; `SEK_DOCS_BASE_URL` is at :31, with its comment at :27-30. The comment calls the localhost value a "deliberate placeholder … do not swap without a dedicated review". This task is that dedicated, planned swap (D1).
- `FREE/includes/helpers.php`, `sek_docs_url()` (around :106). It concatenates `SEK_DOCS_BASE_URL . ltrim($path, '/')` and passes the result through the `sek_docs_url` filter, so the trailing slash on the constant is load-bearing.
- `FREE/includes/DocsLinks.php`: the docs path registry. At authoring time it held 14 constant paths plus a `fieldTypeAnchor` closure producing `reference/field-types-catalogue/#{type}`. Three paths are Premium docs pages (`defining-sections/global-sections-authoring`, `schema-evolution/mass-migration`, `core-concepts/global-sections`); they are still in the free plugin's registry, so they are checked too.
- `FREE/tests/DocsLinksTest.php`: `http://localhost:4321/` is hard-coded at :13 and :18.
- `FREE/readme.txt`, in full. Its sections at authoring time: Description (with `= Classic themes only =` and `= See it working first =`), Installation (`= Install the demo sections =`, `= Configure a theme by hand =`), FAQ (including `= Can my theme use Blade templates? =`), Screenshots, Changelog, Upgrade Notice, and External services. Its only URLs today are the License URI and two Google links (around :139 and :141).
- The open coordination notes addressed to this task, read live: `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-1' .context/praxis/specs/plugin-directory-submission/progress/`. The newest copies at authoring time (`progress/session-032.md`) were:
  - `[pds-4-2 → pds-6-1]`: the exact readme links (Step 3 below);
  - `[pds-3-2 → pds-6-1]`: `check:package` must exit 0 with no flag after the swap;
  - `[pds-3-review → pds-6-1]`: add the `release:free` script.
- Root `package.json` `scripts`. `.context/praxis/config/commands.json` → `notes.package-free`, `notes.check-package` and `notes.plugin-check`. `.context/praxis/specs/plugin-directory-submission/pcp-report.md` § 9. `scripts/check-package.mjs` lines 14 and around 801: a comment and a warning string that say "until pds-6-1".
- `RELEASING-WPORG.md` at the repo root, written by pds-6-2 (which this task depends on). Its blocks have fixed letters and names. The packaging step is in **Block E (Pre-submission checklist)**.
- pds-5-2's final generator result (`tasks/pds-5-2/handoffs/generator-result-2.md`), for how the gates were last run. Also pds-5-1's Deviation D1: `make plugin-check` returns only 0 or 2, so run `bash scripts/plugin-check.sh` when the 1-versus-2 distinction matters (its last stdout line says which).
- Lessons (prescribed): `nested-repo-extraction-inheritance-breaks` and `flip-avl-row-at-validating-phase-not-closure`. Also `test-failures-never-out-of-scope` and `schema-generation-invariant` (the `.pot`).

## Step 1 — Prove every link live, before editing anything

Build the URL list **before** you change a file, so an escalation leaves the tree clean. The list is exactly this set, which the evaluator rebuilds independently:

- every `DocsLinks` entry joined to `docs_base_url` (all 15; for the closure, use one real field type, `map`);
- every readme link Step 3 will add (the paths in `[pds-4-2 → pds-6-1]`, joined to `docs_base_url`), plus the docs home and `marketing_url`;
- every `http(s)://` URL already in `readme.txt` (the License URI and the two Google links);
- the header's `Plugin URI` and `Author URI` **as they will be after Step 2**: `marketing_url`, and `author_url` if given, otherwise the current `Author URI`.

Dedupe the list by URL (the evaluator does the same), so the two lists can be reconciled exactly.

Write it to `<scratch>/links.txt`, one URL per line, and curl each one:

```bash
cd /data/projects/wp-component-editor/ && while IFS= read -r u; do printf '%s\t%s\n' "$(curl -sS -o /dev/null -w '%{http_code}' -L "$u" </dev/null)" "$u"; done < <scratch>/links.txt
```

For a `#fragment` link, curl the page without the fragment, and confirm the anchor exists in the returned HTML (`curl -sL '<page>' | rg -c 'id="<fragment>"'`).

Every line must be `200` and every anchor present. A non-200 header URI (`Plugin URI` or `Author URI`) is the maker's to fix with a new domains-result, which the gate checks. Escalate it the same way, with the option "give a live URL at the gate", and change nothing. A non-200 docs path, or a missing anchor, is a gap on the docs site. This task cannot fix it, because the docs site is a nested repo with its own owner. Do not substitute a different path, and do not continue with a caveat. Stop before editing anything: write `decision: needed`, list each failing URL with its code, and give the options:

- the maker fixes the docs site, and the task resumes later;
- the maker names a corrected path, which you then use.

Lesson `nested-repo-extraction-inheritance-breaks`: if you search `docs-site/` for a page's source to diagnose a 404, use an explicit path (`rg -n '<slug>' docs-site/src`) and a positive control. Whether a search from the monorepo root sees a nested repo depends on ignore files (a tracked root `.ignore` currently re-includes them), so never rely on it.

## Step 2 — The plugin file and its test

- `SEK_DOCS_BASE_URL` (:31) becomes `docs_base_url`.
- Rewrite the comment at :27-30 to say what is now true:
  - the constant is the production docs site;
  - the trailing slash is load-bearing, because `sek_docs_url()` concatenates;
  - local development points the links elsewhere through the existing `sek_docs_url` filter (name it), not by editing the constant.
- `Plugin URI` (:4) becomes `marketing_url`. It is the plugin's homepage on wp.org; the GitHub repository it names today will not be public.
- `Author URI` (:8) changes only if the domains-result has an `author_url:` line.
- `FREE/tests/DocsLinksTest.php`: in both tests, derive the expected value from the constant (`SEK_DOCS_BASE_URL . 'foo'`), so the test never carries a second copy of the URL. Keep the filter test as it is.
- The header's `Plugin URI` is a translatable string: `make make-pot` extracts it (at authoring time the committed `.pot` carries `msgid "https://github.com/tom-hopkins/section-editor-kit"`). Regenerate with `make make-pot`; never hand-edit the `.pot`.

## Step 3 — The readme links

Add exactly the links `[pds-4-2 → pds-6-1]` lists, built on `docs_base_url` and `marketing_url`, in readme markdown link syntax:

- **Description**: a closing `= Documentation =` subsection linking the docs home and the marketing site home.
- **Installation, "Install the demo sections"**: `getting-started/demo-sections/`.
- **Installation, "Configure a theme by hand"**: `getting-started/install/#plugin-only-path`, `reference/sek-yml/`, `getting-started/your-first-section/` and `defining-sections/render-sections-template-tag/`.
- **FAQ, "Can my theme use Blade templates?"**: `defining-sections/render-pipeline/#classic-php-vs-blade`.
- **External services**: `reference/field-types-catalogue/#map`.

Keep every sentence true and short. A link is an addition to the existing text, not a rewrite of it. Step 1 has already proven each target live.

## Step 4 — `release:free` and the placeholder bypass

- Add a root `package.json` script `release:free` that runs `npm run package:free && npm run check:package` (no flag), in that order. It fails if either fails.
- `.context/praxis/config/commands.json`:
  - add a `validation.release-free` token (`npm run release:free`);
  - rewrite every note sentence that is now false. At authoring time `notes.check-package` said the check is "EXPECTED to exit 1 with only placeholder-urls failing" "Until pds-6-1", and that pds-5-2 uses the bypass. After this task it exits 0 with no flag, and `--allow-placeholder-urls` is a development-only escape hatch that must never be used for a release. Check `notes.package-free` and `notes.plugin-check` for the same kind of sentence (`rg -n -i 'pds-6-1' .context/praxis/config/commands.json`);
  - keep the JSON valid (`node -e "JSON.parse(require('fs').readFileSync('.context/praxis/config/commands.json','utf8'))"`).
- `scripts/check-package.mjs`: edit only the comment at line 14 and the bypass warning string around line 801, so neither says "until pds-6-1". The bypass is now development-only, and the banner still says a bypassed run is not releasable. Change no logic. Then run, one after another:
  - `npm run type-check`;
  - `npm run lint`;
  - `npm run test -- --run scripts/check-package.test.ts`.
- `RELEASING-WPORG.md`: in **Block E (Pre-submission checklist)**, replace the `npm run package:free` and `npm run check:package` gate stanzas with one `npm run release:free` stanza. Keep the block's gate shape: `rc=0; npm run release:free > <LOGDIR>/release.log 2>&1 || rc=$?`, the echo of the exit code, and the if-then-exit stop. Then remove the text about the pre-swap `placeholder-urls` failure and the bypass. Syntax-check the edited fenced block. Literal `<PLACEHOLDER>` tokens are not valid shell (`cd <SVN_WC>` is a syntax error), so run `bash -n` on a copy with each placeholder replaced by a dummy word: `sed -E 's/<([A-Z_0-9]+)>/PH_\1/g' <file> | bash -n`. Locate the block by its heading, not by a number. Change nothing else in the runbook.
- `pcp-report.md` § 9:
  - mark the four pds-6-1 rows done (domains live, `SEK_DOCS_BASE_URL`, `Plugin URI`, readme links), each with a one-line pointer to this task's evidence;
  - update the row "`check:package` passes with only the placeholder bypass" to say it now passes with no flag;
  - update the "Warnings resolved or justified" row's "AC 6 sign-off pending" to the sign-off the maker gave at pds-5-review.

  Leave the other sections alone.

## Step 5 — Gates

The stacks are up from Step 0 (re-run its command if a container has stopped). Run these one after another, never concurrently: `check:package` rebuilds `FREE/dist`, and the harness reads `build/`. Write each log to `<scratch>` and read the exit code off the command:

```bash
cd /data/projects/wp-component-editor/ && make test > <scratch>/test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > <scratch>/pot.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npm run release:free > <scratch>/release.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && bash scripts/plugin-check.sh > <scratch>/pcp.log 2>&1; echo "exit=$?"
```

- `release:free` must exit 0, and its `check:package` output must show `placeholder-urls` passing, with no BYPASSED line.
- The harness must exit 0 (gate green), as at the end of Phase 5.
- **Sweeps**, each with a visible end marker:
  - `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!vendor/**'; echo "SWEEP_DONE exit=$?"` must print only the marker, with `exit=1`.
  - Run the same over the artifact: `rg -uu -n -F 'localhost:4321' build/section-editor-kit; echo "SWEEP_DONE exit=$?"`.
  - Positive control: `rg -uu -c -F '<docs_base_url>' build/section-editor-kit/section-editor-kit.php` returns at least 1. Search for the full URL string, never only the host, which may also be the marketing host.

A red gate is never out of scope (lesson `test-failures-never-out-of-scope`). Fix it, or escalate with `decision: needed` when the fix is outside this task.

## Boundaries

You may edit:

- `FREE/section-editor-kit.php`, `FREE/tests/DocsLinksTest.php` and `FREE/readme.txt`;
- `FREE/languages/section-editor-kit.pot`, through `make make-pot` only;
- the root `package.json`;
- `.context/praxis/config/commands.json`;
- `scripts/check-package.mjs`, the two strings in Step 4 only;
- `RELEASING-WPORG.md`, Block E only;
- `pcp-report.md` § 9;
- `FREE/includes/DocsLinks.php`, **path strings only**, and only when a `decision-<n>.md` names a corrected docs path, or an evaluator `iterate` names a path error the plugin makes. Update the matching `FREE/tests/DocsLinksTest.php` assertion in the same change, and re-check the new URL with Step 1's curl.

Do not edit `docs-site/`, `marketing-site/`, `spec.md`, the progress register, `build/`, the packaging logic, the harness, or the pro plugin. Leave both dev sites as you found them. Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Its first line is `decision: none`, `decision: needed` (with its `## For the human` block), or `blocked: no domains-result`. Acceptance Reasoning gives:

- the pass you decided you were on, and why;
- the URLs as read from the domains-result, and the file:line of every place they now appear;
- the full link table (code, URL), with the fragment checks;
- every gate's exit code, the `check:package` rule summary, and the harness gate block;
- the sweeps with their markers and the positive control;
- a `## AVL evidence` block: proposed A5 row text. A5's evidence is this task's live link table, so propose `Confirmed`, with:
  - `Validated When`: Phase 6, pds-6-1, and the date;
  - `Validation Method`: the curl table and the no-flag `check:package`;
  - `Outcome`.

  Follow lesson `flip-avl-row-at-validating-phase-not-closure`.
- a `## Coordination-note evidence` block: one entry for each of the three notes addressed here, with the evidence that closes it.

Record any departure in Deviations with `pre_approved`/`budget_counted`. A fix a gate requires is in scope, not a deviation. In "Lessons applied", enumerate `nested-repo-extraction-inheritance-breaks` and `flip-avl-row-at-validating-phase-not-closure` by id, plus any others you applied.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

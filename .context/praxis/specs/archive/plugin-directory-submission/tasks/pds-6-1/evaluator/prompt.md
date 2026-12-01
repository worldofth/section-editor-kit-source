# Evaluator: pds-6-1 — Production domain swap

You are the evaluator for pds-6-1. You independently verify three things: the free plugin now points at the production docs and marketing sites, every link is live, and the release gates are green with no placeholder bypass. Working directory for every command: `/data/projects/wp-component-editor/` (write each command as `cd /data/projects/wp-component-editor/ && …`). Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/evaluator/php-evaluator.md` as your structure: the Docker preflight, the Phase 1 mechanical checks (collect-all, verbatim error capture, exit codes read off the command), the Phase 3 qualitative review, the verdict rules (no baseline-pass exception), the process reflection and the output format. Phase 2 (browser testing) does not apply: `browser` is not in this task's validations.

One correction to that template: it names containers such as `sek_premium_php_cli` in its examples. Reach containers through `make` targets or `docker compose -f docker/<site>-site/docker-compose.yml exec -T php-cli …`, never by a hard-coded container name.

Read the latest `handoffs/domains-result-<n>.md` (the maker's URLs: `docs_base_url`, `marketing_url`, and `author_url` if present), any `handoffs/decision-<n>.md`, and the latest `handoffs/generator-result-<n>.md`. Every claim in the generator result is a hypothesis until you reproduce it.

**Scratch convention.** Create one scratch dir with `mktemp -d`, print it, and use its literal path in every later call.

## Phase 0 — Routing (uncounted results)

Write an evaluator result with **no verdict** and a `## Routing` section, and stop, in either of these cases. Such a result is not counted toward the guardrail.

- The latest generator result starts `blocked:` or `decision: needed`. You were dispatched by mistake: the orchestrator must run the domains gate or the human decision first.
- Phase 1b finds a docs-site link that is not 200 or is missing its anchor, while everything the generator controls is right. That is the docs site's to fix, not the generator's. List each failing URL with its code, and say the orchestrator must put it to the maker (`index.yaml`, rules (d) and (e)).

  The same applies to a non-200 `Plugin URI` or `Author URI` that equals the URL recorded in the domains-result: the maker must give a live URL at the gate.

  A wrong path the **plugin** names is different. For example, a readme link or `DocsLinks` path that does not match the note's list, or that has a typo. That is a counted `iterate`. A path that a `handoffs/decision-<n>.md` names as a correction replaces the note's path (or the registry's). Check that the corrected link is present in the right section and returns 200, and do not flag the original path as missing.

## Phase 1 — Mechanical checks (this task's validations: `php-test`, `check-pot`, `check-package`, `plugin-check`)

Preflight: `make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`. Then run these strictly one after another, logging each to the scratch dir:

1. `make test`. Attribute every `Deprecated`/`Notice`/`Warning` line (the template's runtime-notice check). Confirm with `--testdox` on that one file that `DocsLinksTest` ran, and that both URL tests now derive from `SEK_DOCS_BASE_URL`.
2. `make check-pot`: exit 0. Confirm the `.pot` now carries the new `Plugin URI` msgid and no longer the GitHub one (`rg -n -F '<marketing_url>' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`).
3. `npm run release:free`: exit 0. Read the `check:package` part of the log: every rule passes, `placeholder-urls` passes, and no BYPASSED line appears. Then run `npm run check:package` on its own once more, with no flag: exit 0.
4. `bash scripts/plugin-check.sh`, not `make plugin-check`, because make collapses exit 1 and 2 into 2 (pds-5-1 D1). It must exit 0. Record the gate block and the per-pass counts from `build/pcp-report.json`, and compare them with the Phase 5 baseline in `pcp-report.md` § 5 (Pass A 0/0). Any new item is a finding unless the generator explained it.
5. Only if `git diff --stat` shows `scripts/` or `package.json` changed: `npm run type-check`, `npm run lint` and `npm run test -- --run scripts/check-package.test.ts`, all exit 0. Then `git diff -- scripts/check-package.mjs` must change only the comment at line 14 and the bypass warning string, with no logic.

## Phase 1b — Independent live link check

Do not reuse the generator's table. Build your own URL list from the live files. It must be the same set the generator's prompt defines:

- every entry in `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` (read the file, count the entries and state the count), joined to `docs_base_url`, using `map` for the field-type closure;
- every `http(s)://` URL in `site/web/app/plugins/section-editor-kit/readme.txt` (`rg -o 'https?://[^ )\]]+' …`);
- the `Plugin URI` and `Author URI` from the plugin header.

Dedupe by URL, as the generator does.

Curl each one (`curl -sS -o /dev/null -w '%{http_code}' -L`, with `</dev/null` inside any `while read` loop), and check every `#fragment` anchor in the returned HTML. Every line must be `200` and every anchor present (see Phase 0 for a docs-site failure).

Reconcile your list with the generator's both ways. Both were built from the same definition, so a URL in one list and not the other is a finding.

## Phase 1c — Sweeps

- `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!vendor/**'; echo "SWEEP_DONE exit=$?"`, and the same over `build/section-editor-kit` with `rg -uu`. Both must end `exit=1` with no hit.
- `rg -uu -n -e 'example\.invalid' -e 'localhost' build/section-editor-kit -g '!vendor/**'; echo "SWEEP_DONE exit=$?"`: classify every hit. Any hit in a shipped file is a finding unless it is a code sample, and it should have been caught by `check:package`.
- Positive control: `rg -uu -c -F '<docs_base_url>' build/section-editor-kit/section-editor-kit.php` returns at least 1. Search for the full URL string, not only the host.
- `node -e "JSON.parse(require('fs').readFileSync('.context/praxis/config/commands.json','utf8'))"` succeeds, and `validation.release-free` exists.
- `rg -n -i -e 'until pds-6-1' -e 'expected to exit 1' .context/praxis/config/commands.json RELEASING-WPORG.md scripts/check-package.mjs; echo "SWEEP_DONE exit=$?"` ends `exit=1`. No note, runbook line or script string still says the check is expected to fail until pds-6-1, or that a release uses `--allow-placeholder-urls`.

## Phase 3 — Qualitative review (tuned to this task)

- **The constant and its comment.** `SEK_DOCS_BASE_URL` equals `docs_base_url` byte for byte and ends in one `/`. The rewritten comment is true: it names the `sek_docs_url` filter as the local-dev override, and no longer calls the value a placeholder.
- **The header.** `Plugin URI` equals `marketing_url`. `Author URI` changed only if the domains-result has an `author_url:` line, and then equals it.
- **The readme.**
  - Every link that `[pds-4-2 → pds-6-1]` lists is present, in the section it names. A path that a `handoffs/decision-<n>.md` names as a correction replaces the note's path (or the registry's). Check that the corrected link is present in the right section and returns 200, and do not flag the original path as missing.
  - Nothing else in the readme changed except the link sentences (`git diff -- site/web/app/plugins/section-editor-kit/readme.txt`).
  - The added sentences are true and short.
  - The readme still passes Plugin Check's `plugin_readme` checks: Pass A has no readme item.
- **`release:free`.** It runs the two steps in order, with no flag, and fails if either fails. Read the script line; do not assume `&&` from the handoff.
- **The runbook edit.** `git diff -- RELEASING-WPORG.md` touches only Block E (Pre-submission checklist): its packaging sequence and the now-false bypass text.
- **`pcp-report.md` § 9.** The four domain rows, the bypass row and the AC 6 row are updated and true. No other section changed.
- **Scope.** `git status --porcelain` shows only the files the generator prompt's § Boundaries allows, plus the regenerated `.pot` and this task's own `tasks/pds-6-1/handoffs/` files. `includes/DocsLinks.php` may appear only when a `decision-<n>.md` names a corrected path, or your previous `iterate` named a plugin-side path error. Its `git diff` must then change only those path strings, with `DocsLinksTest.php` updated to match. Nothing under `docs-site/` or `marketing-site/` changed: `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty.

## Verdict

`pass` only when every Phase 1 check is green, every link is 200 with its anchor, the sweeps are clean, and the review found nothing blocking. Otherwise `iterate`, or the Phase 0 routing result for a docs-site gap.

Give the AVL evidence your own read: does your link table support flipping A5 to `Confirmed`? Say so in the result, for the documentation step.

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`, and write your process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

# Review-Fix Result: pds-5-review (iteration 1), Phase 5: Plugin Check gate

```yaml
agent_step: review-fix
task_id: pds-5-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-5-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all" (L1-L4); lessons 1-4 approved; template Recs 1-5 approved
path: inline (all four findings; no tasks, no fractional phase)
findings_fixed: [L1, L2, L3, L4]
findings_deferred: []
signoff_points: out of scope (all seven pending the maker's confirmation; all no-change answers; nothing edited for them)
tasks_created: []
register: "[pds-5-2 → pds-5-review] packaging-contract note flipped to (closed: pds-5-review) at session-031.md:117 (the review said the review-fix that lands L2 flips it); the AC 6 note at :116 stays open for the documentation step after the maker answers sign-off 2"
lessons: {new: 1, summary_rewrites: 1, sharpened: 2, weight_changes: 0, total_lessons: 94 -> 95}
templates: {recommendations_applied: 5, files_changed: 6}   # 5 templates + composition-diagram.md
behaviour_change: none   # a Makefile comment, a commands.json note, a diagram, bookkeeping, lessons, templates
validation: all-green
git_commits: none   # orchestrator commits
```

## Scope honoured

I applied `handoffs/human-decision-result-1.md` as written and did not re-ask:

- **Decision 1, REQUEST_CHANGES, fix all.** L1, L2, L3 and L4, all inline.
- **Decision 2.** Lesson actions 1–4 as written. Item 5 is a no-action note.
- **Decision 3.** Template Recs 1–5 as written.
- **The seven sign-off points** are pending the maker's confirmation and are all no-change answers. I edited nothing for them, including `pds-review-full`'s dependencies, any AVL row and `pcp-report.md`.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1: `Makefile:196` help text promises 0/1/2 from `make` | Low | Fixed | The `##` comment now ends: "exit 0 green, 1 gate red, 2 harness could not run; make itself returns 0 or 2, so run `bash scripts/plugin-check.sh` for the 1-versus-2 split)". Comment only, so the recipe is unchanged. `make -n plugin-check` still prints `bash ./scripts/plugin-check.sh`, and `make plugin-check` exited 0 below. The Makefile has no `help` target that renders these comments. |
| L2: `notes.package-free` omits the generated `composer.json` | Low | Fixed | Added after the Composer-step sentence in `.context/praxis/config/commands.json`: the artifact's root `composer.json` is generated, never copied. After the Composer step the staged `composer.lock` is deleted, and the staged `composer.json` is overwritten with `productionComposerJsonText()` of the committed file. That is a projection onto name, description, type, license, require and autoload, with no repositories, require-dev, autoload-dev, scripts or minimum-stability. `assertFinalTree()` fails unless the shipped bytes equal it, so the committed `composer.json` and `composer.lock` never ship. check:package's source-parity re-derives the same projection (pds-5-2, decision-1). Each clause was verified against `scripts/package-free.mjs`: `:242` (`PRODUCTION_COMPOSER_KEYS`), `:272`, `:662-685` (`assertFinalTree`) and `:762-763`. The JSON parses. **Register:** this lands the change the open note asked for, so I flipped `[pds-5-2 → pds-5-review] packaging-contract change` in place to `(closed: pds-5-review)`, keeping the body verbatim and appending a resolution clause (`progress/session-031.md:117`, the only copy; `rg -F` over `progress/` and `spec.md`). |
| L3: `release-pipeline.md` count and stale key point | Low | Fixed | The `PCSMOKE` node now reads "22 install / import / remove / uninstall assertions, then SMOKE DONE". I verified this on my own run: `build/pcp-report.json` `.smoke.assertion_lines` has 22 `SMOKE PASS` lines plus `SMOKE DONE smoke-complete`. The "Dashed means planned" key point now says that pds-5-2 drove `make plugin-check` to zero `plugin_repo` errors and pds-5-review confirmed it. Until pds-6-1 swaps the domains, `check:package` passes only with `--allow-placeholder-urls`; after that it runs without the flag, and dropping the flag is pds-6-1's step. The intro's "pds-5-2 drives it to a clean result" had the same stale tense, and now reads "drove it to zero `plugin_repo` errors". Frontmatter: `tasks` gains `pds-5-review`, and a changelog entry was added. No node or edge changed. **Mermaid parse:** `npx @mermaid-js/mermaid-cli -i <copy> -o <scratch>` exited 0 with "Found 1 mermaid charts", rendered. The frontmatter YAML parses. |
| L4: pds-5-2 D1 `pre_approved: true` with `budget_counted: true` | Low | Fixed | `tasks/index.yaml` pds-5-2 D1: `budget_counted: false`. The original `notes` sentence is kept verbatim, with a reconciliation sentence appended that quotes the prompt line. `meta.deviation_tracking.current_count` changed from 7 to 6, and pds-5-2 D1 was dropped from its comment. `progress/session-031.md:46` now says the deviation is recorded with `budget_counted: false`, was first recorded as `true` at the prompt's instruction, and was reconciled here. **Mechanical recount** over `tasks[].deviations`: 6 `budget_counted: true` entries (equal to `current_count`), 0 entries with both flags true. **Pre-existing drift found and corrected in the same counter block:** 14 `pre_approved: true` entries, against `sanctioned_count: 13`. pds-2-2 holds 4, and the comment said 3; the same 14 are in the HEAD version, so this was not caused by L4. `sanctioned_count` is now 14, with the comment corrected and annotated. Session-031's line records both numbers. **Revert note:** this goes slightly beyond L4's letter. To undo it, restore `sanctioned_count: 13` and the old comment. |

## Deferred Findings

None.

## Lesson Changes Applied

1. **New lesson `scanner-default-ignores-hide-first-party-code`** (platform, weight 2). I wrote `lessons/scanner-default-ignores-hide-first-party-code.md` first, using the template sections: what we learned, origin (Plugin Check's default `vendor` ignore plus `plugin-review.xml`'s `*/vendor/*` exclude-pattern, Passes V and K, three planted-control rounds), when it applies, counter-examples and validation. Then I appended the index entry and changed `total_lessons` from 94 to 95.
2. **`verify-framework-specifics-against-installed-source` sharpened with an environment-branches facet.** The index summary got a facet sentence, and the detail file got a facet paragraph. Both cite `File_Type_Check.php:194,227`, B044 (a WARNING on the dev site), the pds-5-1 `.gitignore` mutant (an ERROR under the harness) and the `production 0` probe. Weight is unchanged at 3.
3. **`docker-exec-container-name-hardcoding-coupling` summary rewritten into positive form.** It now leads with compose-service addressing (`docker compose -f <compose-file> exec -T <service>` / `cp`, so no container name is ever written). It keeps a shared config module or env var as the fallback when a tool cannot run through compose, and cites pds-5-1 as a clean application. The detail file's "What we learned" was rewritten to match, and a "Clean application" paragraph was added with the reviewer's hygiene-sweep command. Weight stays 2.
4. **`enumerate-then-reconcile-for-completeness-contracts` sharpened with a "domain = what ships" facet.** Enumerate from the artifact with `rg -uu` over `build/…`, not from hand-picked source roots. Evidence: 46 versus 58 annotations, 12 of them under `starter/`. Added to the index summary and as a detail-file paragraph, which also points at the two template surfaces that now carry it. Weight is unchanged at 3.

Index check: `total_lessons` 95, 95 entries, 95 unique ids, every `file` exists.

## Template Catalogue Changes Applied

- **Rec 1:** `templates/base/evaluator-first-pipeline.yaml`. The three-line verdict table in the header is replaced by loop rules (a)–(e):
  - (a) an uncounted assessment-mode first evaluation, with `counted_evaluation`;
  - (b) `next_step: evaluator` and verification first after any generator change;
  - (c) documentation only after a verification-mode `pass` or on the guardrail's failure intent;
  - (d) the `decision: needed` escalation channel and the `handoffs/decision-<n>.md` registration fields;
  - (e) work outside the task stops the pipeline, with `next_task` pointed at the chosen follow-up.

  An origin line was added. The generator step's inline comment now points at the rules instead of restating the old table. The YAML parses to the same three steps.
- **Rec 2:** `templates/generator/general.md`, Tool-baseline-then-sweep pairing:
  - a new **Task 0 (harness)** bullet;
  - Task A gains the "enumerate the domain from what ships (`rg -uu` over the artifact)" line, with the 46-versus-58 evidence;
  - Task B gains the note that on `base/evaluator-first-pipeline.yaml` the inventory is the assessment-mode evaluator's frozen record;
  - the recurrence line now reads "pds-5-1 (Task 0 harness: `make plugin-check`) → pds-5-2 (evaluator-first: assessment inventory, then sweep)".
- **Rec 3:** `templates/generator/general.md` § Shell (zsh) hazards:
  - the PHP-lint bullet now uses `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli php -l <container-path>`. I proved that form live: exit 0, "No syntax errors detected".
  - New bullet: feed `</dev/null` to compose exec inside `while read` loops (pds-5-1 B2).
  - New bullet: wrap the compose prefix in a function (`dc() { … "$@"; }`), not a string variable.
  - The section's Reference paragraph credits pds-5-review Rec 3.
- **Rec 4:** `templates/evaluator/php-evaluator.md`, Plugin Check / PHPCS annotations:
  - item (e), prove suppression with a strip control;
  - item (f), audit the shipped domain with `rg -uu` plus `packages/sek-core/src` and reconcile both ways;
  - an origin sentence.
- **Rec 5:** `templates/documentation/deviation.md`, the `budget_counted` definition. One added passage says a task prompt cannot override the `pre_approved` ⇒ `budget_counted: false` invariant: record `false`, quote the prompt line in `notes`, and flag it in the session. It also says task creators must not author such an instruction, and gives the origin.
- **Composition diagram sync:** `templates/composition-diagram.md`. No template file was added, renamed or removed, so the Template Reference list is unchanged. Following the catalogue's per-entry "As of the … update" convention:
  - Evaluator-first pipeline entry (Rec 1). It notes the loop rules (a)–(e) in the header. "No human-decision pause" became "no human-decision step in the array", because the escalation channel is a pause.
  - `generator/general.md` entry (Recs 2 and 3). The "Suited for" pairing bullet now covers Task 0, what-ships enumeration and the evaluator-first inventory. The example line has the new recurrence, and an "As of" sentence was added.
  - `evaluator/php-evaluator.md` entry (Rec 4). An "As of" bullet was added.
  - `documentation/deviation.md` entry (Rec 5). An "As of" paragraph was added.

  Checklist: every `### \`<path>\`` subsection points to an existing file (scripted check, no MISSING).

**Observation (not in the approved scope; no edit):** `templates/evaluator/php-evaluator.md` still hardcodes `docker exec sek_premium_php_cli …` in about ten command examples (`:55`, `:111-168`). That is the same pattern Rec 3 removed from `general.md`. It is a candidate for a later review's template recommendation.

## Validation

All commands ran from `/data/projects/wp-component-editor/`, one after another, with output redirected to logs and exit codes read directly. Logs are in the session scratchpad at `pds5fix/gates/`.

| Gate | Result |
|---|---|
| `make up SITE=free` / `make up SITE=premium` | 0 / 0 |
| `make isAccessible SITE=free` / `SITE=premium` | 0 / 0 |
| `make test` | 0. Free `Tests: 849, Assertions: 8242, Skipped: 1`; premium `OK (317 tests, 1659 assertions)`. Equal to the review. |
| `make check-pot` | 0; both `.pot` up to date |
| `npm run package:free` | 0; 411 files, 474 zip entries, `php -l` 31/31 clean. ZIP sha256 `ae9b91ab0987474fe166fb21829f679f569778f0f91280dc93756ca9c277ef71`, byte-identical to pds-5-2 and the review. Release-input git status unchanged. |
| `npm run check:package -- --allow-placeholder-urls` | 0; `OK (placeholder-urls BYPASSED, not releasable)`; the BYPASSED list is exactly `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` |
| `make plugin-check` | 0; last line `exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete`. Report: gate `pass`, the three gated counts 0/0/0, third-party 490, probe `production 0`, passes A 0, A_repo 0, V 559, V_repo 559, K 3, K_repo 3 (equal to the review and to `pcp-report.md` § 5). The smoke has 22 PASS plus DONE. |
| Teardown from outside | `SHOW DATABASES LIKE 'wordpress_pcp'` empty. `pcp_harness` rows: 0 (mysql.user has 5 rows, the positive control). `test -e /tmp/pcp-wp` exit 1, `test -e /tmp/pcp-sek-core-check` exit 1, `test -e /tmp` exit 0. All checks reached the containers through compose service names. |
| Mermaid parse (`release-pipeline.md`) | 0; 1 chart rendered |
| Parse checks | `commands.json` (JSON), `tasks/index.yaml` (39 tasks = `meta.total_tasks`), `lessons/index.yaml` (95/95), the diagram frontmatter, `evaluator-first-pipeline.yaml`: all parse |
| Type-check / lint / Vitest / builds / Playwright | Not run. No TypeScript, `scripts/*.mjs`, plugin runtime code or harness logic changed, and the review-fix prompt scopes these gates to those changes. `package:free` and `check:package` ran `build:free` as part of their own runs. |
| `git status --porcelain` | Only my intended edits (listed below), plus the orchestrator's pre-existing `handoffs/index.yaml` edit and the untracked review report and handoffs. `build/` and `dist/` are gitignored. |

Plugin runtime source did not change, so the closure gate set is not lapsed and no residual gate list is handed on.

## Files changed

- `Makefile` (L1, comment only)
- `.context/praxis/config/commands.json` (L2)
- `.context/praxis/diagrams/architecture/release-pipeline.md` (L3)
- `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml` (L4, plus the `sanctioned_count` recount)
- `.context/praxis/specs/plugin-directory-submission/progress/session-031.md` (L4 deviation line; the L2 note flip at `:117`)
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/scanner-default-ignores-hide-first-party-code.md` (new)
- `.context/praxis/lessons/verify-framework-specifics-against-installed-source.md`
- `.context/praxis/lessons/docker-exec-container-name-hardcoding-coupling.md`
- `.context/praxis/lessons/enumerate-then-reconcile-for-completeness-contracts.md`
- `.context/praxis/templates/base/evaluator-first-pipeline.yaml`
- `.context/praxis/templates/generator/general.md`
- `.context/praxis/templates/evaluator/php-evaluator.md`
- `.context/praxis/templates/documentation/deviation.md`
- `.context/praxis/templates/composition-diagram.md`
- this handoff

I did not touch `tasks/pds-5-review/handoffs/index.yaml` (the orchestrator's edit), the review report, the review and human-decision handoffs, `pcp-report.md`, `spec.md` or `scripts/plugin-check.sh`. No progress session was written here, following the pds-4-review and pds-4.5-review precedent: the documentation step writes it (`type: review-fix` content folded into its session).

## Notes for the documentation step and the orchestrator

- **Register:**
  - `[pds-5-2 → pds-5-review] packaging-contract` is already closed (`session-031.md:117`). Do not re-carry it.
  - `[pds-5-2 → pds-5-review] AC 6 reading` (`:116`) is still `(open)`. Flip it once the maker confirms sign-off 2.
  - No other note changed.
- **Diagrams:** `release-pipeline.md` was updated here (L3; the `updated` date stays 2026-10-07 and a changelog entry was added). The harness stages and the packaging pipeline did not change, so no further diagram work is needed.
- **Deviation counters:** `current_count` is 6 and `sanctioned_count` is 14 (the recount is explained in the L4 row). `tasks_with_deviations` was left unchanged. It still lists pds-5-2, and it omits pds-2-4 and pds-4-3a, whose deviations are all `pre_approved`. Strictly, `deviation.md` adds a task only when `n > 0` budget-counted, but this spec's list already includes pds-1-4 (all pre-approved), so I followed the spec's existing convention rather than guess.
- **Re-review:** I do not recommend one. The four fixes are a comment, a note, a diagram and bookkeeping. Every gate is green, and the artifact is byte-identical to the reviewed one.
- **Suggested commit** (the orchestrator commits; the documentation step may fold it into its `[pds-5-review]: chore - Mark Phase 5 review passed, record session-NNN` commit): `[pds-5-review]: fix - Correct plugin-check help text, package-free note, release diagram and pds-5-2 deviation flag; add scanner-ignore lesson and five template rules`, ending with the `Co-Authored-By` trailer.

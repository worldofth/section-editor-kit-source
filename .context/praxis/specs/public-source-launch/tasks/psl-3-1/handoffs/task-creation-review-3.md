# Task-creation review 3 (delta): public-source-launch Phase 3 (psl-3-1 … psl-3-review)

Reviewed at HEAD `64fcd909` on 2026-11-26. This round covers:
- the round-2 open items;
- the hunks in `scratchpad/diff-r2.patch`;
- the "Round 2" paragraphs in each `task-creation-result.md`. psl-3-2 has none, which is correct because round 2 raised nothing against it.

I edited nothing in the repo. Two throwaway probes ran in the session scratchpad:
- `scratchpad/npmprobe/package.json`, a one-script package, to see how `npm run x -- <args>` appends arguments;
- a `node -e` jsdom run that loaded WordPress's installed jQuery (`site/web/wp/wp-includes/js/jquery/jquery.js`, 3.7.1). It writes no files.

Every other check was read-only: `rg`, `sed`, `git log`, `git ls-files -s` on the mirror working copy, and `node -e` on commands.json.

## 1. Prior-finding verification

| ID | Status | Evidence |
|---|---|---|
| R2-H1 | RESOLVED | psl-3-4 gen:59 scopes the sweep to `operations/release-free.md` ("at task creation `:26` and `:404`") and puts the seven other hits in one `For psl-3-review:` line. gen:71 (step 7) and eval:35 both gate on `rg -n -F 'specs/go-live/' operations/release-free.md` printing nothing. Boundaries (gen:76) are unchanged. Live tree: exactly :26 and :404 (rows 26-29). One small gap in the output list: R3-L2. |
| R2-M1 | RESOLVED | psl-3-1 gen:92 edits the two `commands.json` validation values here, to `--channel=wporg`. gen:126 widens Boundaries to match. gen:97 adds "names the script only" and gen:98 adds "template prose". eval:62 checks both values. Two of the three templates are misclassified: R3-L1. |
| R2-M2 | RESOLVED | psl-3-1 gen:96 adds the "test-fixture layout" disposition (`assemble-release-mirror.test.ts:69`, fixture at `:81-82`). eval:62 accepts it, and narrows its High rule to "a production script". Row 5. |
| L9 | RESOLVED | psl-3-1 eval:19's staleness pathspec is the 16 entries of `PRO_SOURCE_STATUS_PATHS` (package-pro.mjs:198-215, with `PRO_PLUGIN_REL` at :132), followed by "read the list live". Row 21. |
| R2-L1 | RESOLVED | psl-3-6 gen:31 and eval:33: three counts, 11 / 11 / 3, each with its meaning. Row 36. |
| R2-L2 | RESOLVED | psl-3-6 gen:45: the ` D` list goes to a file under `$scratch/`, never inside the clone. It adds `deleted = removed:`. The `UNPROBED:` flag was dropped and the round-2 probe is cited instead. Rows 38-39. |
| R2-L3 | RESOLVED | psl-3-5 eval:26 compares `version.php:19` with the `roots/wordpress` pin and allows a maker-approved committed bump, matching gen:53. Row 35. |
| R2-L4 | RESOLVED | psl-3-5 gen:53: the two Composer files are copied to the scratch dir before the bump, copied back after, then `git diff --quiet` runs. Row 34. |
| R2-L5 | RESOLVED | psl-3-3 eval:5 declares the type-set membership block N/A ("no typed set"). eval:16 makes the container-path `ls` a numbered step before `make test`. It is numbered `2a.` but sits before `2.`: polish only, R3-L4. |
| R2-L6 | RESOLVED, but the adopted text adds two new defects | psl-3-1 eval:62 now names the files where a hit is required and requires the channel form in package.json. Two parts of that text are wrong or unreliable: R3-M1 (package.json `--channel=` in `package:free`/`check:package`) and R3-M2 (a literal path required in files that build the path with `join`). |
| R2-L7 | **REGRESSED** (counted as R3-H1) | psl-3-4a gen:49 now gives the document-only case an outcome: "this alone does not register". That expectation came from round 2's own suggested fix, which I did not probe then. It is false against the installed jQuery: a `document` trigger also runs `window` handlers (row 31). |
| R2-L8 | RESOLVED | psl-3-review review:74 and doc:28 name notes addressed to psl-3-review, and how each kind is handled (template → Section 3; chapter → Section 1 or an observation). Two emitter-side gaps feed these notes: R3-L2 and R3-L3. |
| R2-L9 | RESOLVED | psl-3-1 gen:90 and eval:62, psl-3-4 gen:29, :71 and eval:35 all use one anchored regex. It also catches a line that holds both a free path and a Pro path (row 4). |

## 2. Live-tree fact table (changed hunks only)

**42 facts checked: 35 true, 5 false, 2 unverifiable.**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 3-1 | gen:90, eval:62 | `build/section-editor-kit($\|[^-])` with the four `-g` excludes finds exactly the free legacy readers | bash array of `-g` args: anchored count 60; `rg -F 'build/section-editor-kit' … \| rg -v -F 'section-editor-kit-pro'` gives 60; `diff` of the sorted outputs is empty; fixed string alone gives 88 | TRUE |
| 2 | 3-4 | gen:29, gen:71, eval:35 | the same regex over `operations/` | anchored 34 = fixed-minus-pro 34 | TRUE |
| 3 | all | same | `$` inside the alternation matches a path at end of line | anchored regex hits release-wporg-svn.md:325, :372, :445, :493 (`src=…/build/section-editor-kit` at EOL) | TRUE |
| 4 | all | same | it never matches `-pro` or `build/github/…`, and does match `.zip`, `/` and a line holding both a free and a Pro path | `printf` 8 sample lines \| `rg -n -e …`: hits only the 4 free forms, including the mixed line | TRUE |
| 5 | 3-1 | gen:96 | test.ts:69 is a comment about a fixture built under its own temp root at :81-82, and reads no real build output | `sed -n 60,90p`; paths passed explicitly at :95-97; `rg FIXED_PATHS` in the test: none | TRUE |
| 6 | 3-1 | gen:97 | `src/index.css:25` names `package:free` without telling anyone to run it | `sed -n 20,30p` ("package:free's release-input snapshot watches them too") | TRUE |
| 7 | 3-1 | gen:97 | `eslint.config.js:19` likewise | "build/ holds `npm run package:free` output" | TRUE |
| 8 | 3-1 | gen:97 | `.gitignore:58` likewise | "Generated by `npm run package:free` …" | TRUE |
| 9 | 3-1 | gen:98 | `templates/generator/general.md:462` tells a reader to run `package:free` with no channel | `sed -n 462p` | FALSE (actual: "`package:free` and `check:package` enumerate plugin files with `git ls-files`". It names the scripts, gives no run instruction, and stays true after the channel change) |
| 10 | 3-1 | gen:98 | `generator/product-docs-content.md:33` does | "Run the content-keyed gates once …: `package:free`, `check:package` …" | TRUE |
| 11 | 3-1 | gen:98 | `composition-diagram.md:1267` does | `sed -n 1267p` | FALSE (actual: a template-selection example, "release packaging, `package:free` + `check:package`"; no run instruction) |
| 12 | 3-1 | gen:90, :92-98 | every third-pass (`package:free`) hit has a disposition slot | ran the third pass and read all hits | TRUE except `composition-diagram.md:858`, which names the script without an instruction and fits neither "a comment" nor "template prose that tells a reader to run" (R3-L1). The rest fit: operations hits → psl-3-4; diagram hits → doc step; `check-package.mjs:839`, `:895` and the two tests are in editable files; `check-package-pro.mjs:908` is a Pro script, outside the Boundaries |
| 13 | 3-1 | gen:92 | `validation.package-free` = `npm run package:free`, `validation.check-package` = `npm run check:package` | `node -e` on commands.json; `sed -n 20,40p` (:26, :27) | TRUE |
| 14 | 3-1 | gen:92 | both fail once the channel is required | gen:69 and gen:78 prescribe a required `--channel` | UNVERIFIABLE (future code prescribed by the same prompt; a consequence, phrased correctly) |
| 15 | 3-1 | gen:92 | "no Phase 3 or 4 task lists either token" | `rg -n 'validations' tasks/index.yaml` (every array read); `rg -w 'package-free\|check-package' index.yaml`: only a title at :378 | TRUE (no task in any phase lists either token) |
| 16 | 3-1 | gen:92 | `wporg` is the channel Plugin Check judges | spec D8 as quoted at gen:13 | TRUE |
| 17 | 3-1 | gen:126 | Boundaries list the two validation values | read | TRUE |
| 18 | 3-1 | eval:62 | package.json must use "`--channel=` in `package:free`/`check:package`/`release:free`" | package.json:11-13 today; gen:69 (a repeated `--channel` is a named failure, exit 1); npm probe: script `… --channel=wporg` run as `npm run x -- --channel=github` receives `["--channel=wporg","--channel=github"]` | FALSE (actual: only `release:free` can carry `--channel=`. `package:free` and `check:package` must stay channel-free entry points, or every `npm run package:free -- --channel=<x>` fails. R3-M1) |
| 19 | 3-1 | eval:62 | a literal `build/(github\|wporg)/section-editor-kit` hit appears in `package-free.mjs` and `check-package.mjs` | today's code builds paths with `join`: `BUILD_DIR = join(REPO_ROOT, 'build')` (package-free.mjs:185), `join(REPO_ROOT, 'build/section-editor-kit')` (check-package.mjs:91); gen:13 and gen:78 describe the layout as `build/<channel>/section-editor-kit` | UNVERIFIABLE (future code; an idiomatic `join(…,'build',channel,…)` with a `<channel>` comment would hold no literal, so the check can fail correct code. R3-M2) |
| 20 | 3-1 | eval:62 | `plugin-check.sh` will hold a literal channel path | gen:92 prescribes the literal default `build/wporg/section-editor-kit`; today `:154` is a literal | TRUE |
| 21 | 3-1 | eval:19 | the staleness pathspec equals `PRO_SOURCE_STATUS_PATHS` | `sed -n 196,216p scripts/package-pro.mjs`; `PRO_PLUGIN_REL` at :132 | TRUE (16 of 16, same order) |
| 22 | 3-1 | eval:19 | `c80e25ba` is the recorded Pro sha256; `git log 64fcd909..HEAD` is empty today | review-fix-result-1.md:103; `git log --oneline 64fcd909..HEAD` | TRUE |
| 23 | 3-3 | eval:5 | the type-set block applies only when a typed set is declared | php-cross-source-parity.md:69-71 ("When the runner declares a typed set …") | TRUE |
| 24 | 3-3 | eval:5 | the other blocks are placed or declared N/A | template headings :29, :39, :55, :69, :83, :95, :107, :140, :150 | TRUE (`rg -F` negative-filter :29 is a usage discipline, not a check; the matrix :150 is inherited output format) |
| 25 | 3-3 | eval:16 | `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli ls -la /var/www/html/web/app/plugins/section-editor-kit/tests/fixtures/update-json/` resolves to FREE's fixture folder | compose :60 `php-cli:`, :75 `../../site:/var/www/html` | TRUE (the folder is psl-3-3's output) |
| 26 | 3-4 | gen:59 | `rg -n -F 'specs/go-live/' operations/release-free.md` hits `:26` and `:404` | ran it | TRUE (exactly two) |
| 27 | 3-4 | gen:59 | other chapters: `launch.md:26`, `release-pro.md:27`, `accounts.md:25, :26, :29, :130, :502` | `rg -n -F 'specs/go-live/' operations/` | TRUE (exactly these seven) |
| 28 | 3-4 | gen:59 | they are outside the edit scope | gen:76 Boundaries (no launch.md or accounts.md); gen:61 (release-pro.md: build paths only) | TRUE |
| 29 | 3-4 | gen:71, eval:35 | the release-free.md gate can reach "prints nothing" inside the Boundaries | both hits are in release-free.md, which is editable | TRUE |
| 30 | 3-4 | gen:59 | the archive target exists; `specs/go-live` does not | `ls .context/praxis/specs/` (archive present); `ls -d specs/go-live`: not found | TRUE |
| 31 | 3-4a | gen:49 | a `document`-only trigger "alone does not register"; "a fix that registered on it would be listening to the wrong target" | jquery.js:8546 (`tmp = elem = elem \|\| document`), :8611-8613 ("Only add window if we got to document": for `elem = document`, `document.ownerDocument` is null, so the `\|\| document` comparison is true and `window` is pushed); jsdom probe with WP's jQuery 3.7.1: `$(document).trigger('YoastSEO:ready')` → window handler 1, document handler 1 | FALSE (actual: a correct fix bound on `window` registers on a document trigger. R3-H1) |
| 32 | 3-4a | gen:24 (context) | a `window` trigger does not reach a `document` handler | same probe: `$(window).trigger(…)` → window 1, document 0 | TRUE |
| 33 | 3-4a | gen:24, eval:18 | the premise is unchanged: Yoast triggers on window; the bridge binds document; Yoast is 27.6 | `rg -o` on post-edit.js → `jQuery(window).trigger("YoastSEO:ready")`; src/integrations/yoast/index.ts:228 `jq(document).on(…)`; wp-seo.php:11 | TRUE |
| 34 | 3-5 | gen:53 | `site/composer.json:41` pins `roots/wordpress` `7.1.2`; `site/composer.lock` exists; a plain copy back restores the bytes | `sed -n 41p`; `ls site/composer.lock` | TRUE |
| 35 | 3-5 | eval:26 | `version.php:19` equals the pin | `sed -n 19p` → `$wp_version = '7.1.2';` | TRUE |
| 36 | 3-6 | gen:31, eval:33 | 11 (pathspec), 11 (plus `pro`), 3 (`pro` alone); "every `pro` commit since d7d0ab72 touched the old pathspec too" | `git log --oneline d7d0ab72…..HEAD -- <pathspec>` → 11; plus `pro` → 11; `-- pro` → 3; `comm -13` of the hash lists → 0 `pro` commits outside the pathspec | TRUE |
| 37 | 3-6 | gen:31 | Block D step 1's pathspec is `src build-profiles vite-plugins site/web/app/plugins/section-editor-kit-pro` | release-free.md:149 | TRUE |
| 38 | 3-6 | gen:45 | on the clean clone, the deleted set equals the assembler's `removed:` | assemble-release-mirror.mjs:276-298: `prune` counts every non-`.git` file not in the wanted set (whole directories through `countFiles`); mirror WC `git ls-files -s`: 414 `100644` + 2 `100755`, no symlinks (a tracked symlink re-created as a file would show ` T`, not ` D`) | TRUE |
| 39 | 3-6 | gen:45 | a list file inside `$scratch/mirror` would itself be counted by `--others` | round-2 scratch-repo probe (review-2 row 75) | TRUE |
| 40 | review | review:74, doc:28 | psl-3-1's documentation step emits `[psl-3-1 → psl-3-review]` tokens | psl-3-1 doc:19 ("one token per … `For psl-3-review:` line in the generator or evaluator result") | TRUE |
| 41 | review | review:74, doc:28 | psl-3-4's documentation step emits the stale-path note | psl-3-4 doc:16 ("Emit a token for each other `For <task-id>:` line") | TRUE (but the generator's output list at gen:96 omits `For psl-3-review:` lines: R3-L2) |
| 42 | review | review:74, doc:28 | "psl-3-6's `For psl-3-review:` lines" become notes | psl-3-6 doc:28 tokenises `For <task-id>:` lines "in the execute or verify record"; gen:108 also writes `For psl-3-review:` lines | FALSE in part (lines in the generator record are never tokenised: R3-L3) |

**How the UNVERIFIABLE rows are covered.** Row 14 is a future state the same prompt prescribes, phrased as a consequence. Row 19 is future code; the risk is real enough to raise as R3-M2.

## 3. Adopted-fix re-probe list

| Fix | Adopted at | Round-2 mark | Re-probe now |
|---|---|---|---|
| R2-P1 | 3-4 gen:59, gen:71, eval:35 | PROPOSED-PROBED | TRUE (rows 26-30) |
| R2-P2 | 3-1 gen:92, :97, :98, :126; eval:62 | PROPOSED-PROBED | Validation values, Boundaries, comments: TRUE (rows 6-8, 13-17). Templates: round 2 said route them "where they tell a reader to run it with no channel". The adopted text asserts all three do, but two don't (rows 9, 11), and `:858` is unlisted (row 12): R3-L1 |
| R2-P3 | 3-1 gen:96, eval:62 | PROPOSED-PROBED | TRUE (row 5) |
| R2-P4 | 3-1 eval:19 | PROPOSED-PROBED | TRUE (rows 21-22) |
| R2-P5 | 3-6 gen:31, eval:33 | PROPOSED-PROBED | TRUE (row 36) |
| R2-P6 | 3-6 gen:45 | PROPOSED-PROBED | TRUE (rows 38-39) |
| R2-P7 | 3-1 gen:90, eval:62; 3-4 gen:29, :71, eval:35 | PROPOSED-PROBED | TRUE (rows 1-4) |
| R2-P8 | 3-5 eval:26 | PROPOSED-PROBED | TRUE (row 35) |
| R2-P9 | 3-5 gen:53 | PROPOSED-PROBED | TRUE (row 34) |
| (R2-L5, no P#) | 3-3 eval:5, eval:16 | n/a | TRUE (rows 23-25); numbering polish R3-L4 |
| (R2-L6, no P#) | 3-1 eval:62 | n/a | Partly FALSE (row 18) or unreliable (row 19): R3-M1, R3-M2 |
| (R2-L7, no P#; its expectation came from round 2's own suggested fix, which was unprobed) | 3-4a gen:49 | n/a | **FALSE** (row 31): R3-H1 |
| (R2-L8, no P#) | review review:74, doc:28 | n/a | TRUE on the review side (rows 40-41); emitter gaps R3-L2, R3-L3 (row 42) |

No adoption carries an unprobed fact without a flag. The one false adopted fact (R2-L7) came from round 2's suggested wording; it is probed false here.

**Fix texts proposed in this round**

| P# | For | Proposed text / fact | Result |
|---|---|---|---|
| R3-P1 | R3-H1 | psl-3-4a gen:49: delete the document-only negative case. Replace it with: "Model the jQuery stub on the installed jQuery's event path. A trigger on `window` runs window handlers only. A trigger on `document` runs document handlers and then window handlers (jQuery 3.7.1 `trigger` appends `window` once the path reaches `document`, `site/web/wp/wp-includes/js/jquery/jquery.js:8611-8613`). So a document trigger cannot be a negative case for a window-bound fix. The window-trigger case plus the document-binding mutant (below) pin the regression." Also add to eval:18: "confirm the test's jQuery stub follows that path (a document trigger also reaches window handlers); a stub that stops at `document` encodes a false model." | PROPOSED-PROBED (TRUE: jsdom with WP's jquery.js: document trigger → window 1, document 1; window trigger → window 1, document 0) |
| R3-P2 | R3-M1 | psl-3-1 eval:62: replace "(`--channel=` in `package:free`/`check:package`/`release:free`; …)" with "(`release:free` chains four invocations, each with `--channel=github` or `--channel=wporg`; `package:free` and `check:package` stay channel-free entry points (`node scripts/package-free.mjs`, `node scripts/check-package.mjs`), because the caller supplies the required channel after `--` and a second `--channel` is a named failure, gen:69; …)". Add the same clause to gen:92 after "`package:free`, `check:package`". | PROPOSED-PROBED (TRUE: the npm probe shows a script's own `--channel=wporg` plus `-- --channel=github` reaching argv as two flags; gen:69 makes a repeated `--channel` exit 1) |
| R3-P3 | R3-M2 | psl-3-1 eval:62: require a literal `build/(github\|wporg)/section-editor-kit` hit only in `scripts/plugin-check.sh`, `scripts/assemble-release-mirror.mjs` (its edited header comments, gen:36) and `commands.json`. For `scripts/package-free.mjs` and `scripts/check-package.mjs`, quote the expression that builds `build/<channel>/section-editor-kit` (a literal, a template string or `join(…, 'build', channel, …)`), plus the unit test that asserts each channel's default directory. | PROPOSED-PROBED (TRUE: package-free.mjs:185 and check-package.mjs:91 already build paths with `join`; `FIXED_PATHS` :122-123 likewise; plugin-check.sh:154 is a literal) |
| R3-P4 | R3-L1 | psl-3-1 gen:97: widen "names the script only" to "a comment or template line that names `package:free` without telling anyone to run it". Add `templates/generator/general.md:462`, `composition-diagram.md:858` and `composition-diagram.md:1267` there. gen:98 keeps only `generator/product-docs-content.md:33` (plus the `evaluator/prompt.md:102` example). | PROPOSED-PROBED (TRUE: rows 9-12) |
| R3-P5 | R3-L2 | psl-3-4 gen:96: "`For psl-3-5:`, `For psl-3-6:` and `For psl-3-review:` lines (… and the stale `specs/go-live/` paths in other chapters, gen:59)". | PROPOSED-PROBED (TRUE: doc:16 already tokenises any `For <task-id>:` line) |
| R3-P6 | R3-L3 | psl-3-6 doc:28: "a token for each other `For <task-id>:` line in the generator, execute or verify record". | PROPOSED-PROBED (TRUE: gen:108 lists `For psl-3-review:` lines; execute:108 and verify:127 also emit them) |
| R3-P7 | R3-L4 | psl-3-3 eval:16: renumber to `2.` (container path) and `3.` (`make test`), shifting the rest, or label it `1a.`. | PROPOSED-PROBED (TRUE: eval:15-18 read) |

## 4. New findings (changed hunks only)

**R3-H1 (psl-3-4a gen:49; regression of R2-L7): the document-only negative case asserts something false about jQuery.**
- The case triggers `YoastSEO:ready` on `document` and asserts that "this alone does not register", because "a fix that registered on it would be listening to the wrong target".
- In the installed jQuery 3.7.1, `trigger` on `document` appends `window` to the event path (jquery.js:8611-8613). A handler bound on `window`, which is the correct fix, therefore fires on a document trigger. Probed in jsdom with WordPress's own jquery.js.
- The generator then faces two bad choices:
  - Option 1: write a stub where document triggers stop at `document`. That encodes a false framework model, the exact failure the task's lesson `verify-framework-specifics-against-installed-source` exists to prevent, and the evaluator (eval:18) has nothing to catch it.
  - Option 2: model jQuery faithfully, watch the correct fix fail the case, and iterate. The "drop this case" escape only applies to a design that binds both targets.
- Round 2 suggested this expectation without probing it. This round's probe shows it is false.
- Fix: R3-P1. Drop the case, and pin the stub's propagation to jQuery's real path.

**R3-M1 (psl-3-1 eval:62, with gen:92): the package.json channel-form check reads as requiring `--channel=` inside `package:free` and `check:package`.**
- Those two scripts are entry points that receive the channel after `--`.
- gen:69 makes a repeated `--channel` a named failure, so hard-coding one there would break every `npm run package:free -- --channel=<x>`, including all four steps of `release:free` (npm probe).
- Read literally, the evaluator will flag correct code (`node scripts/package-free.mjs`). If the generator complies, it breaks the release chain.
- gen:92 lists both scripts as "edited here" but never says what they become.
- Fix: R3-P2.

**R3-M2 (psl-3-1 eval:62): the per-file presence check requires a literal channel path in files that build the path with `join`.**
- "Hits in each file" for `scripts/package-free.mjs` and `scripts/check-package.mjs` assumes the literal `build/github/…` or `build/wporg/…` appears.
- Both files build paths with `join` today (package-free.mjs:185, check-package.mjs:91), and the prompt's own wording is `build/<channel>/section-editor-kit` (gen:13, gen:78).
- A correct implementation can produce no hit, which means a spurious finding or an iteration spent adding a literal just to satisfy the regex.
- Fix: R3-P3.

**R3-L1 (psl-3-1 gen:97-98): two of the three listed templates do not tell a reader to run `package:free`.**
- `generator/general.md:462` and `composition-diagram.md:1267` name the scripts. Both stay true after the channel change.
- `composition-diagram.md:858`, a line of the same kind, is unlisted.
- Routing them creates noise `[psl-3-1 → psl-3-review]` notes, and Section 3 recommendations to fix lines that are not stale.
- Fix: R3-P4.

**R3-L2 (psl-3-4 gen:96 vs gen:59 and eval:35): the output list omits the `For psl-3-review:` line.**
- gen:59 requires that line and eval:35 checks for it.
- The documentation step (doc:16) would still tokenise it.
- Fix: R3-P5.

**R3-L3 (psl-3-6 doc:28 vs review:74 and psl-3-review doc:28): generator `For psl-3-review:` lines are never tokenised.**
- psl-3-review now expects "psl-3-6's `For psl-3-review:` lines" as notes.
- psl-3-6's documentation step only tokenises lines from the execute and verify records, while the generator (gen:108) writes them too.
- Fix: R3-P6.

**R3-L4 (psl-3-3 eval:16): step `2a.` comes before step `2.`.**
- The order reads backwards, and Markdown will not render `2a.` as a list item.
- Fix: R3-P7.

**Cross-step consistency checks (no finding):**
- psl-3-1: the generator's dispositions (gen:92-99) and the evaluator's accepted list (eval:62) agree on routed prose, templates to psl-3-review, historical record and test-fixture layout. They also agree on the High list (production script, `commands.json` note or validation value, Makefile help, `release-mirror/README.md`). doc:19 tokenises `For psl-3-review:` lines. Boundaries (gen:126) cover every "edited here" file.
- psl-3-4: gen:59, gen:71, eval:35 and psl-3-review review:74 and doc:28 agree on the routed stale paths. The legacy-path regex is the same at gen:29, gen:71 and eval:35, and `:549` is the only accepted hit in all three.
- psl-3-6: gen:31 and eval:33 give the same three counts and meanings. gen:45's `deleted = removed:` holds on the clean clone (row 38).
- psl-3-5: gen:53's hard-coded `7.1.2` is the restored pin inside the scratch branch, and eval:26 judges against the pin. These agree.

## 5. Overall assessment

**Not yet approve. One High blocks psl-3-4a; two Mediums in psl-3-1's evaluator should be fixed before dispatch.**

What is fixed:
- 12 of 13 round-2 open items are resolved. R2-L6 is resolved, but its adopted wording created R3-M1 and R3-M2.
- Every PROPOSED-PROBED adoption (R2-P1 … R2-P9) re-probes true, apart from R2-P2's template sub-clause (R3-L1).
- psl-3-2, psl-3-3, psl-3-4, psl-3-5, psl-3-6 and psl-3-review have no Medium or High open. Their remaining items are Lows: R3-L2 (psl-3-4), R3-L3 (psl-3-6), R3-L4 (psl-3-3).

What remains:
- **R3-H1** (psl-3-4a): the R2-L7 expectation contradicts installed jQuery. Fix with R3-P1, probed true.
- **R3-M1 and R3-M2** (psl-3-1 eval:62): the R2-L6 wording. Fix with R3-P2 and R3-P3, both probed true.

Once R3-P1 to R3-P3 are applied (and optionally the Lows), the set should be ready for an approve recommendation.

Open counts:
- **High 1**: R3-H1 (= R2-L7 REGRESSED, counted once).
- **Medium 2**: R3-M1, R3-M2.
- **Low 4**: R3-L1, R3-L2, R3-L3, R3-L4.

# Task-creation review 4 (delta): public-source-launch Phase 3 (psl-3-1 … psl-3-review)

Reviewed at HEAD `64fcd909` (`git log -1`, unchanged since round 3) on 2026-11-26. This round covers three things:
- the seven round-3 open items (R3-H1, R3-M1, R3-M2, R3-L1 … R3-L4);
- the hunks in `scratchpad/diff-r3.patch`, which touch psl-3-1 gen/eval/manifest, psl-3-3 eval/manifest, psl-3-4 gen/manifest, psl-3-4a gen/eval/manifest and psl-3-6 doc/manifest;
- the "Round 3" paragraphs in five `task-creation-result.md` files (psl-3-1 :31, psl-3-3 :31, psl-3-4 :31, psl-3-4a :29, psl-3-6 :29).

I edited nothing in the repo. Three throwaway probes ran, none of them writing to the repo:
- the jsdom `node -e` probe, which loads WordPress's installed `site/web/wp/wp-includes/js/jquery/jquery.js` (3.7.1) and writes no files;
- the existing one-script npm probe, `scratchpad/npmprobe/package.json`;
- a `node -e` simulation of a poll-plus-event fix with hand-rolled fake timers, which writes no files.

Every other check was read-only: `rg`, `sed`, `git check-ignore`, `git log`.

## 1. Prior-finding verification

| ID | Status | Evidence |
|---|---|---|
| R3-H1 | RESOLVED | psl-3-4a gen:49 removes the document-only case. It tells the generator to model the stub on jQuery 3.7.1's `trigger` path (a window trigger reaches window handlers only; a document trigger reaches document handlers, then window handlers) and anchors this at `:8611-8613`. It says plainly that "there is no document-only case". eval:18 adds a check on the stub's propagation model. `rg -i 'document-only\|negative case'` over psl-3-4a outside `handoffs/` finds only manifest history lines (:15-17). Re-probed in rows 1-6. |
| R3-M1 | RESOLVED (one residual Low: R4-L1) | psl-3-1 gen:92 and eval:62 both say that `package:free` and `check:package` stay channel-free entry points (`node scripts/package-free.mjs`, `node scripts/check-package.mjs`) and that `release:free` chains four channel invocations. package.json:11-12 are channel-free today (row 10). The stated reason, "a second `--channel` is a named failure", is prescribed for `package-free.mjs` (gen:69) but not for `check-package.mjs` (gen:78, gen:109). See R4-L1. |
| R3-M2 | RESOLVED | psl-3-1 eval:62 now requires a literal `build/(github\|wporg)/section-editor-kit` hit only in `plugin-check.sh`, `assemble-release-mirror.mjs` and `commands.json`. For `package-free.mjs` and `check-package.mjs` it asks for the path-building expression ("a literal, a template string or `join(…, 'build', channel, …)`") plus the unit test, and says "a literal is not required there". Both files build paths with `join` today (rows 15-16). |
| R3-L1 | RESOLVED | psl-3-1 gen:97 moves `general.md:462`, `composition-diagram.md:858` and `:1267` to "names the script only … they stay true after the channel change". gen:98 now routes only `product-docs-content.md:33` and the `evaluator/prompt.md:102` example. Rows 20-25. |
| R3-L2 | RESOLVED | psl-3-4 gen:96: "`For psl-3-5:`, `For psl-3-6:` and `For psl-3-review:` lines (… for psl-3-review, the stale `specs/go-live/` paths in chapters outside your scope)". This matches gen:59 and eval:35. Row 27. |
| R3-L3 | RESOLVED | psl-3-6 doc:28: "a token for each other `For <task-id>:` line in the generator, execute or verify record". Row 28. |
| R3-L4 | RESOLVED | psl-3-3 eval:15-17 now read `1.` (Docker preflight), `1a.` (container-path `ls`), `2.` (`make test`). No prompt file still refers to "2a"; the only remaining mention is the manifest:19 round-2 history line. Row 30. |

## 2. Live-tree fact table (changed hunks only)

**32 facts checked: 29 true, 1 false in part, 2 unverifiable (future code the prompts prescribe; low risk, explained below).**

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 3-4a | gen:49 | the installed jQuery is 3.7.1 | `head -c 300 jquery.js` → "jQuery JavaScript Library v3.7.1"; probe `$.fn.jquery` → `3.7.1` | TRUE |
| 2 | 3-4a | gen:49, eval:18 | the anchor `jquery.js:8611-8613` is where `trigger` appends `window` once the path reaches `document` | `sed -n 8611,8613p`: `// Only add window if we got to document …` / `if ( tmp === ( elem.ownerDocument \|\| document ) ) {` / `eventPath.push( tmp.defaultView \|\| tmp.parentWindow \|\| window );` | TRUE |
| 3 | 3-4a | gen:49, eval:18 | a document trigger runs document handlers, then window handlers | `eventPath = [ elem \|\| document ]` (:8542), then window is pushed (:8613), and the fire loop walks `eventPath` in order. jsdom probe: `$(document).trigger('YoastSEO:ready')` → window 1, document 1 | TRUE |
| 4 | 3-4a | gen:49, eval:18 | a window trigger reaches window handlers only | :8600 `!isWindow( elem )` skips path building, so `eventPath = [window]`. Probe: `$(window).trigger(…)` → window 1, document 0 | TRUE |
| 5 | 3-4a | gen:49 | "probed at task creation in jsdom with that file" gave those results | re-ran the probe (rows 3-4); also body trigger → body 1, document 1, window 1 | TRUE |
| 6 | 3-4a | gen:49 (with gen:24) | no test expectation in the prompt still contradicts that path | `rg -n -i 'document-only\|negative case\|timers'` over gen/eval: no case asserts that a document trigger fails to register. gen:24 ("a jQuery event triggered on `window` does not reach a handler bound on `document`") agrees with row 4 | TRUE |
| 7 | 3-4a | gen:49 | "the window-trigger case plus the document-binding mutant below pin the regression" | the mutant is still listed at gen:54 ("bind the event on `document` again (the window-event case fails)") and eval:18 ("one must be the binding moved back to `document`"). A faithful stub never delivers a window trigger to a document handler (row 4). Fake-timer simulation of a fix that binds the event and also polls: document-binding mutant with the case asserting without advancing timers → registered 0 (the case fails, so the mutant is caught). Same mutant with timers advanced 250 ms → registered 1 (the mutant survives) | TRUE, as long as the window case does not advance timers past a poll tick. The prompt does not say so; R4-L2 |
| 8 | 3-4a | gen:49 | a hand stub, not the real jquery.js, is the right test vehicle | `git check-ignore -v` → `site/.gitignore:17:web/wp`, so jquery.js is not in git and a committed test cannot import it | TRUE |
| 9 | 3-4a | eval:18 | "a stub whose document trigger stops at `document` encodes a false model" | rows 3-4 | TRUE |
| 10 | 3-1 | gen:92, eval:62 | `package:free` = `node scripts/package-free.mjs` and `check:package` = `node scripts/check-package.mjs` today; both are channel-free | `sed -n 1,40p package.json`: :11, :12 | TRUE |
| 11 | 3-1 | eval:62 | `release:free` must become four invocations, each with `--channel=github` or `--channel=wporg` | today :13 = `npm run package:free && npm run check:package`; gen:92 prescribes the four-step chain word for word | TRUE (eval agrees with gen) |
| 12 | 3-1 | gen:92, eval:62 | "a second `--channel` is a named failure" in the packager | gen:69: "a missing value, an unknown value, a repeated `--channel` or any other argument is one named `[package-free] FAILED: …` line and exit 1"; gen:110 tests `parseChannelArgs` "(each refusal)" | TRUE |
| 13 | 3-1 | gen:92, eval:62 | the same holds for `check:package` (the sentence covers both entry points) | gen:78: "A missing or unknown channel is a could-not-run result (exit 2)"; repeats are not mentioned. gen:109 tests only "no `--channel`, an unknown channel". Today's parser, `check-package.mjs:832-834`, filters every `--` flag and rejects none | FALSE in part (actual: only the packager is told to refuse a repeated `--channel`; R4-L1) |
| 14 | 3-1 | gen:92, eval:62 | a hard-coded `--channel` plus a caller's `-- --channel=<x>` reaches the script as two flags | `npm run -s x -- --channel=github` in `scratchpad/npmprobe` → `["--channel=wporg","--channel=github"]` | TRUE |
| 15 | 3-1 | eval:62 | `package-free.mjs` builds its paths with `join` today | :185 `BUILD_DIR = join(REPO_ROOT, 'build')`, :186 `OUT_TREE = join(BUILD_DIR, PLUGIN_SLUG)`, :187 `OUT_ZIP` | TRUE |
| 16 | 3-1 | eval:62 | `check-package.mjs` builds its path with `join` today | :91 `DEFAULT_ARTIFACT_DIR = join(REPO_ROOT, 'build/section-editor-kit')` | TRUE (`join` with a literal segment, which is one of the accepted forms) |
| 17 | 3-1 | eval:62 | `plugin-check.sh` will hold a literal channel path (its default) | today :154 `ART_IN="${ARTIFACT:-build/section-editor-kit}"`, plus header :4 and :13. gen:92 prescribes the literal default `build/wporg/section-editor-kit` | TRUE |
| 18 | 3-1 | eval:62 | in the assembler the literal comes from "the edited header comments" | `FIXED_PATHS` :122-123 use `join(REPO_ROOT, 'build', PLUGIN_SLUG)`, so no literal there. The header comments :6, :19 and :61 name `build/section-editor-kit/` and `.zip` literally; the legacy sweep forces their edit, and gen:92 says "`FIXED_PATHS` reads `build/github/`, and its comments" | TRUE |
| 19 | 3-1 | eval:62 | the edited `commands.json` notes will hold a literal channel path | `node -e` on commands.json: the `package-free`, `check-package` and `plugin-check` notes name `build/section-editor-kit/` today. The `plugin-check` note ("reads build/section-editor-kit/") will name the `wporg` default | UNVERIFIABLE (future text; one hit is enough per file and the plugin-check note will almost certainly carry it; not raised) |
| 20 | 3-1 | gen:97 | `templates/generator/general.md:462` names the scripts with no run instruction | `sed -n 462p`: "`package:free` and `check:package` enumerate plugin files with `git ls-files` …" | TRUE |
| 21 | 3-1 | gen:97 | `templates/composition-diagram.md:858` likewise | `rg -o` at :858: "… because `package:free` and `check:package` enumerate with `git ls-files`" | TRUE |
| 22 | 3-1 | gen:97 | `templates/composition-diagram.md:1267` likewise | `sed -n 1267p`: "(release packaging, `package:free` + `check:package`) — use the Gitignored-artefact variant" | TRUE |
| 23 | 3-1 | gen:98 | `templates/generator/product-docs-content.md:33` tells a reader to run them | "**Run the content-keyed gates once, after the final prose pass**: `package:free`, `check:package`, …" | TRUE |
| 24 | 3-1 | gen:97-98 | these four are all the `package:free` hits under `templates/` | `rg -n --hidden -F 'package:free' .context/praxis/templates/` → exactly 4 (the :102 example names the legacy path, not the script) | TRUE |
| 25 | 3-1 | gen:97 | the reclassified lines "stay true after the channel change" | enumeration through `git ls-files` is unchanged; `check:package` still takes the artefact directory positionally (gen:78 `[artifactDir]`) | TRUE |
| 26 | review | review:74 (cross-check) | psl-3-review still expects notes only for template lines that "tell a reader to run `npm run package:free` with no channel or name the legacy build path" | `sed -n 74p psl-3-review/review/prompt.md` | TRUE (matches the narrowed gen:98) |
| 27 | 3-4 | gen:96 | the output list now includes `For psl-3-review:` (stale `specs/go-live/` paths) | `rg -n 'For psl-3-review'`: gen:59, gen:96, eval:35 agree; doc:16 tokenises "each other `For <task-id>:` line" | TRUE |
| 28 | 3-6 | doc:28 | the documentation step tokenises generator-record `For` lines | doc:28 "in the generator, execute or verify record"; gen:108 lists `For psl-3-review:` lines; execute:108 and verify:127 emit them too | TRUE |
| 29 | 3-6 | doc:28 | (side check) gen:108 also writes `For execute:` lines | `For execute:` names a step, not a task id, so `<task-id>` excludes it | TRUE (no token expected; not raised) |
| 30 | 3-3 | eval:15-17 | the step numbering reads 1, 1a, 2 | `rg -n '^1\.\|^1a\.\|^2\.'` → :15, :16, :17 | TRUE |
| 31 | 3-3 | eval:16 | "1a" is after the Docker preflight and before `make test` | :15 preflight, :17 `make test` | TRUE |
| 32 | 3-1 | eval:62 | the accepted expression forms cover a correct `join`-based implementation | rows 15-16, plus the prescribed `build/<channel>/section-editor-kit` (gen:13, gen:78) | UNVERIFIABLE (future code; the wording explicitly accepts `join(…, 'build', channel, …)`, so the R3-M2 risk is gone) |

**How the UNVERIFIABLE rows are covered.** Row 19: three edited notes give three chances, and the `plugin-check` default is a literal by prescription, so the check cannot plausibly fail correct work. Row 32: future code that the evaluator now explicitly accepts in any of the three forms.

## 3. Adopted-fix re-probe list

| Fix | Adopted at | Round-3 mark | Re-probe now |
|---|---|---|---|
| R3-P1 | 3-4a gen:49, eval:18 | PROPOSED-PROBED | TRUE (rows 1-9). The adopted text adds the jsdom result as a citation; it re-probes the same. The pinning claim holds, with the timer caveat in R4-L2 |
| R3-P2 | 3-1 gen:92, eval:62 | PROPOSED-PROBED | TRUE for the entry-point shape and the npm argv behaviour (rows 10-12, 14). My round-3 text justified it with gen:69, which governs only `package-free.mjs`. The adopted wording applies that reason to both scripts and drops the gen:69 pointer, and gen:78/:109 never prescribe refusing a repeated channel in `check-package.mjs` (row 13). R4-L1 |
| R3-P3 | 3-1 eval:62 | PROPOSED-PROBED | TRUE (rows 15-19, 32) |
| R3-P4 | 3-1 gen:97-98 | PROPOSED-PROBED | TRUE (rows 20-26) |
| R3-P5 | 3-4 gen:96 | PROPOSED-PROBED | TRUE (row 27) |
| R3-P6 | 3-6 doc:28 | PROPOSED-PROBED | TRUE (rows 28-29) |
| R3-P7 | 3-3 eval:16 (the `1a.` option) | PROPOSED-PROBED | TRUE (rows 30-31) |

No adopted text carries an unflagged unprobed fact. Each manifest's Round-3 line matches its hunk.

**Fix texts proposed in this round**

| P# | For | Proposed text / fact | Result |
|---|---|---|---|
| R4-P1 | R4-L1 | psl-3-1 gen:78: change "A missing or unknown channel is a could-not-run result (exit 2) with a named message" to "A missing, unknown or repeated `--channel` is a could-not-run result (exit 2) with a named message". gen:109: change the CLI cases to "no `--channel`, an unknown channel, a repeated `--channel`, each with exit 2 and a named message". After that, the shared reason in gen:92 and eval:62 is true for both scripts as written. (Alternative: narrow the reason in gen:92/eval:62 to "a second `--channel` is a named failure in `package-free.mjs` (gen:69)", but that leaves `check-package.mjs` silently taking one of two channels.) | PROPOSED-PROBED (TRUE: gen:78 and gen:109 read; `check-package.mjs:832-834` refuses no flag today, so without this text a repeat is unspecified; the exit-2 code agrees with gen:78's existing could-not-run class) |
| R4-P2 | R4-L2 | psl-3-4a gen:49, window-trigger case, append: "Assert the registration right after the window trigger, with fake timers not advanced past the first poll tick, so a poll cannot satisfy the case; otherwise the document-binding mutant survives." Optionally add to eval:18: "a document-binding mutant that survives because the window case advanced the timers is a finding against the test". | PROPOSED-PROBED (TRUE: `node -e` simulation with a faithful stub and a 250 ms poll. Window-bound fix → 1 either way. Document-bound mutant → 0 with no advance (caught), 1 with a 250 ms advance (survives)) |
| R4-P3 | R4-L3 | psl-3-4a eval:18: move the new sentence ("Confirm the test's jQuery stub follows …") after "… and a test triggers on it.", so "Confirm the event target first" is first again. | PROPOSED-PROBED (TRUE: eval:18 read; the sentence order is the whole issue) |

## 4. New findings (changed hunks only)

**No High. No Medium.**

**R4-L1 (psl-3-1 gen:92 and eval:62 vs gen:78 and gen:109): "a second `--channel` is a named failure" is prescribed only for the packager.**
- The adopted R3-M1 text gives one reason for keeping both `package:free` and `check:package` channel-free.
- gen:69 makes a repeated `--channel` a named failure in `package-free.mjs`. gen:78 names only "missing or unknown" for `check-package.mjs`, and gen:109's CLI tests cover only those two cases. Today's `check-package.mjs` parser (:832-834) silently filters `--` flags.
- The entry-point instruction ("never hard-code one here") is still correct, so no gate passes wrongly. Two kinds of friction remain:
  - an evaluator reading eval:62 literally may look for a repeated-channel refusal in `check-package.mjs` that the generator was never asked to build;
  - a checker that silently takes one of two channels could judge the wrong channel.
- Fix: R4-P1.

**R4-L2 (psl-3-4a gen:49): the claim that the window case plus the document-binding mutant pin the regression depends on fake timers not being advanced.**
- The removed document-only case carried the guard "fake timers not advanced". The new text drops it.
- For a fix that binds the event and also polls, the simulation shows the document-binding mutant survives a window-trigger case that advances timers past one poll tick.
- Both the generator (gen:54 expects "the window-event case fails") and the evaluator (eval:18 re-runs that mutant and names the failing case) would catch it. The cost is an avoidable iteration, not a wrong pass.
- Fix: R4-P2.

**R4-L3 (psl-3-4a eval:18): ordering polish.**
- The new stub-model sentence now comes before "Confirm the event target first", so "first" no longer reads as first.
- Fix: R4-P3.

**Cross-step consistency checks on the changed text (no finding):**
- **psl-3-1, entry points.** gen:69 (`reached as npm run package:free -- --channel=<…>`), gen:92 (channel-free `node scripts/…` entry points, the four-step `release:free`) and eval:62 (same shape; validation values `--channel=wporg`) agree with each other and with package.json:11-12 today. The only gap is the check-package repeat rule (R4-L1).
- **psl-3-1, presence checks.** gen:92 prescribes the literal `plugin-check.sh` default, edits to the assembler comments and edits to the `commands.json` notes. eval:62 asks for literal hits in exactly those three files and for an expression plus unit test in the two `join`-based scripts. gen:78's "default directory is `build/<channel>/section-editor-kit`", together with gen:109/:110's tests, supplies that unit test. They agree.
- **psl-3-1, template dispositions.** gen:97-98 (four template hits: three stay, one routed) agree with eval:62's "a template line routed to psl-3-review" (applied to legacy-path hits, i.e. the `:102` example) and with psl-3-review review:74 (notes only for run instructions or legacy paths).
- **psl-3-4a, stub model.** gen:49 (faithful path; no document-only case; window case plus document-binding mutant) and eval:18 (stub must follow the path; a stub that stops at `document` is a finding; the document-binding mutant is required) agree. gen:24 ("a window trigger does not reach a document handler") agrees with the probe.
- **psl-3-4.** gen:59, gen:96 and eval:35 agree on the `For psl-3-review:` line; doc:16 tokenises it; psl-3-review review:74 expects `[psl-3-4 → psl-3-review]`.
- **psl-3-6.** doc:28 now covers gen:108, execute:108 and verify:127, which is what psl-3-review review:74 expects.

## 5. Overall assessment

**Recommendation: approve.** No High or Medium remains open.

Status of the round-3 items:
- All seven are resolved: R3-H1, R3-M1, R3-M2, R3-L1, R3-L2, R3-L3, R3-L4.
- Every adopted fix (R3-P1 … R3-P7) re-probes true as written. The one exception is R3-P2's shared reason, which extends gen:69's repeated-channel rule to `check-package.mjs`, where nothing prescribes it (R4-L1, Low).
- The jQuery 3.7.1 event-path claim and its anchor (`jquery.js:8611-8613`) are confirmed by reading the source and by the jsdom probe.
- The psl-3-4a prompt no longer asks for any test that contradicts that path. The window case and the document-binding mutant still pin the regression, as long as timers are not advanced (R4-L2, Low).

Open counts:
- **High 0.**
- **Medium 0.**
- **Low 3**:
  - R4-L1 (psl-3-1 gen:78/:109, fix R4-P1);
  - R4-L2 (psl-3-4a gen:49, fix R4-P2);
  - R4-L3 (psl-3-4a eval:18, fix R4-P3).

  All three fixes are PROPOSED-PROBED TRUE. They are optional polish before dispatch and none blocks approval.

All tasks are clear of High and Medium findings: psl-3-1, psl-3-2, psl-3-3, psl-3-4, psl-3-4a, psl-3-5, psl-3-6 and psl-3-review.

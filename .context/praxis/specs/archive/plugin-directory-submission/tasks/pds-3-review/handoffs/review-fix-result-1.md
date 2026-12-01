# Review-Fix Result: pds-3-review (iteration 1), Phase 3: Release pipeline

```yaml
agent_step: review-fix
task_id: pds-3-review
iteration: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-3-review.md
scope_source: handoffs/human-decision-result-1.md   # "code fix all" / "lessons and templates approve"; sign-offs = reviewer's read
path: inline (all seven findings; three scripts + tests + diagram + commands.json + one register flip)
findings_fixed: [H1, M1, L1, L2, L3, L4, L5]
findings_deferred: []
signoff_items: {allowlist: unchanged, bypass: unchanged (no rule change), release_wiring: unchanged (separate steps; note for the documentation step), tier_a: unchanged (note for the documentation step)}
tasks_created: []
lessons: {new: 1, sharpened: 4, weight_changes: 2, total_lessons: 91 -> 92}
templates: {recommendations_applied: 5, files_changed: 8}   # node-build-script, generative-artefact overlay, deviation, evaluator/prompt, phase-review, generator/general, composition-diagram, create-plan SKILL
determinism: {run_1: ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0, run_2: ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0}   # identical, equal to pds-3-1 and the review
check_package: "exit 1, only placeholder-urls (section-editor-kit.php:31); source-parity PASS, freshness PASS"
check_package_bypass: "exit 0, BYPASSED + banner, hit list == section-editor-kit.php:31 only"
validation: all-green
git_commits: none
```

## Scope honoured

I applied the scope recorded in `handoffs/human-decision-result-1.md` and did not re-ask the human:

- **Decision 1:** REQUEST_CHANGES, fix all: H1, M1 and L1 to L5.
- **Sign-off points:** the orchestrator's defaults, which are the reviewer's read.
  - Allowlist: all seven entries kept unchanged.
  - Bypass: no rule-behaviour change.
  - Release wiring: kept as separate steps. `package:free` does **not** invoke the check, so the remediation note's D1 wiring branch does not apply.
  - Tier A: the 64-name snapshot is accepted.
  - The notes for sign-offs 3 and 4 belong to the documentation step (see the end of this handoff).
- **Decision 2:** Section 2 Suggested Actions 1 to 6.
- **Decision 3:** Section 3 Recommendations 1 to 5.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| H1: `check:package` does not compare the artifact's non-`dist/` content with current source | High | Fixed | **New CLI rule `source-parity`** in `scripts/check-package.mjs`. It works in two steps.<br>1. `main()` runs `git ls-files -z -- site/web/app/plugins/section-editor-kit` (`execFileAsync`, args array) and passes the result through `classifyTrackedPaths` **imported from `package-free.mjs`**, so the keep/strip lists are not duplicated.<br>2. It calls the new pure export `compareSource(artifactDir, pluginDir, keptRelPaths, sekCoreSrcDir)`. This requires the artifact's files outside `dist/` and `vendor/` to be exactly the kept set, byte-equal to the working tree, and `vendor/section-editor-kit/sek-core/src` to be byte-equal to `packages/sek-core/src`.<br>Hits report missing, extra, content-differs and symlink-in-place-of-copy. A symlinked `sek-core`/`src` is not followed: every source file reports missing, co-firing with `vendor-no-dev`. A missing source dir is an `error` result (exit 2). A git failure or an unclassified tracked entry is also `error` (exit 2).<br>New exports: `CLI_RULE_NAMES = ['source-parity','freshness']` and `SEK_CORE_ARTIFACT_SRC`.<br>The header now says there are exactly **two** call sites (git ls-files and build:free) and documents the rules and the co-firing. `commands.json` and the diagram are updated.<br>**12 Vitest cases:** a faithful copy passes; a missing file; the gutted artifact (`starter/` + `languages/`); an extra file; a changed byte; a stale source; a symlink; `sek-core` changed/extra/missing; a symlinked `sek-core/src`; the kept set derived through the real `classifyTrackedPaths` (a stripped `phpunit.xml.dist` shows as extra); a missing source dir gives `error`/exit 2; `CLI_RULE_NAMES` is separate from `RULE_NAMES`. |
| M1: `placeholder-urls` leaves 54 shipped text files unscanned | Medium | Fixed | Removed the `.php`/`readme.txt`/`dist/` `inScope` filter. The rule now scans every text file outside third-party `vendor/` (the Tier B scope, `inThirdPartyVendor`). Binary files are still skipped by the reader's NUL probe. A scope comment above the rule lists the file classes. **4 Vitest cases:**<br>- a `starter/sek.yml` hit (`starter/sek.yml:1:`);<br>- a `demo-content/fixtures/*.json` hit (`…home.json:2:`);<br>- configs/schemas/languages/assets/sek-core each fail;<br>- a binary file is skipped.<br>The live artifact gained no new hits: the bypass run's placeholder hit list is still `section-editor-kit.php:31` only, and the two allowlisted shapes are still the only allowlisted lines. |
| L1: a stripped `dist/` file that reappears passes | Low | Fixed | `compareDist` now ignores the packager's strip set (`isStrippedDistPath`, **exported from `package-free.mjs` and imported**, so there is no second copy) on the fresh-build side only. The artifact side ignores only `*.map`, which `no-source-maps` owns, so no new co-fire. A reappearing `vite.svg` or `sprites/test-icons.svg` reports `extra in the artifact (stripped by package:free)`. Removed the duplicate `isIgnoredDistFile`; `collectDist` became the shared `collectFiles`. The old `:587` test is split into:<br>- build-side differences pass;<br>- `it.each(['vite.svg','sprites/test-icons.svg'])` artifact-side presence fails with the exact message;<br>- a predicate-reuse case;<br>- an artifact-side `.map` does not co-fire freshness. |
| L2: a Docker-down `package:free` run ends in a raw stack trace | Low | Fixed | Added `export class PackageFreeError`. The `docker image ls` call is wrapped and throws `Docker is not reachable (docker compose run and docker image ls both failed): <stderr>. Start Docker, then run \`make up SITE=free\`.`<br>Every deliberate throw in the file is now a `PackageFreeError`: the 18 existing throws were converted uniformly, plus the new Docker one, 19 in all. The `${LOG}` prefix moved to the entry point. The preflight re-throw tests `instanceof PackageFreeError` instead of matching a message substring. The entry point prints `[package-free] FAILED: <message>` for named errors and the whole object only for unexpected ones. |
| L3: `release-pipeline.md` shows the wrong step order | Low | Fixed | The chain is now `SNAPSTART → CLASSIFY → BUILD → FDIST → STAGE → COMPOSER → CLASSMAP → TREE → ZIP → SNAPEND`, matching `packageFree()`. Also:<br>- a new `PARITY` node in the check subgraph (`INSPECT → RULES → PARITY → FRESH → EXIT`), with a `CLASSIFY -.-> PARITY` "same classifier, imported" edge;<br>- the RULES node notes the widened scope;<br>- the FRESH node describes build-side-only ignoring;<br>- Key Points: the fail-closed bullet covers ordering, snapshot inputs and `PackageFreeError`; the Placeholder bullet states the new scope; new "Source parity" and "Documented co-firing" bullets; the Freshness bullet is rewritten;<br>- `tasks` += `pds-3-review`, plus a changelog entry. |
| L4: one note to flip, one to emit | Low | Fixed (flip); emission routed | **Flip:** `session-016.md:70` `[pds-3-1 → pds-3-2]` is now `COORDINATION-NOTE (closed: phase-3-review):`. The body is verbatim, followed by a `(resolved: phase-3-review — …)` clause citing `rg -n -i 'zip\|unzip' scripts/check-package.mjs scripts/check-package.test.ts` → exit 1 (**re-run after this fix: still exit 1**) and reviewer mutation #17. `rg -n -F '[pds-3-1 → pds-3-2]' progress/` → 1 line, closed. **Emission:** per Decision 1, the new `[pds-3-review → pds-5-2]` note is emitted by the documentation step in this review's session (text below). |
| L5: the status snapshot does not cover the bundle's inputs | Low | Fixed | Added `SOURCE_STATUS_PATHS = [plugin, 'packages', 'src', 'public', 'build-profiles', 'vite.config.ts', 'package.json', 'package-lock.json']`. `sourceStatusSnapshot()` spreads it into `git status --porcelain --`. The warning, the end-check error and the summary line say "release-input" and list the paths. The header's Isolation paragraph explains why: freshness cannot see a dirty `src/`. |

## Deferred Findings

None.

## Lesson Changes Applied

1. **New lesson** `composer-path-repo-install-follows-the-lock` (weight 2, platform). I wrote `lessons/composer-path-repo-install-follows-the-lock.md` first, then appended it to the index. It cross-references `host-vs-container-path-discipline`, and the reverse reference was added in that lesson.
2. **`schema-generation-invariant`:** weight **3 → 4**. Added the gitignored-artefact facet:
   - compare content, not remembered names;
   - mutate positional scratch copies;
   - cover every assembled component, regenerated and copied (H1).

   Both the detail file (new facet paragraph, a "When it applies" bullet and a Validation line) and the index summary are updated.
3. **`host-vs-container-path-discipline`:** added the bind-mount preflight facet:
   - a container-canonical staging mount;
   - a preflight that must name a known file;
   - a mount-naming error with no fallback;
   - fallback only when the runner itself fails;
   - the named Docker-unreachable error.

   Detail file and index summary updated; weight unchanged at 3.
4. **`enumerate-then-reconcile-for-completeness-contracts`:** added the gate-scope facet. The scan domain comes from the artefact and the rule's purpose; list and justify every class the rule does not read (M1, H1). Detail file and index summary updated; weight unchanged at 3.
5. No new lessons for the rg-gitignore and planning-probe candidates; both are routed to templates (Recs 4 and 5).
6. **Weights:** `subprocess-injection-via-args-array` **3 → 4**, with a paired generator/checker validation paragraph and an index-summary tail. Unchanged: `fixture-isolation-for-round-trip-tests` 5, `handoff-runtime-read` 5, `detector-must-not-contain-its-own-token` 3.

The index parses: `total_lessons: 92`, 92 entries, every `file` exists.

## Template Catalogue Changes Applied

- **Rec 1:** `templates/generator/node-build-script.md` has a new `## Paired Release-Gate Checker Shape` section after the Five Disciplines. It covers:
  - the pure rule-per-result core (`inspect*`/`compare*`/`exitCodeFor`, 2 wins) with an impure CLI limited to subprocesses;
  - the positional artefact dir;
  - reusing the generator's exported classifiers;
  - documented co-firing;
  - an exact full-line allowlist with `count` and reasons;
  - a loud single-rule bypass;
  - a dry-run inventory;
  - scope rules (a) scan domain from purpose and (b) freshness/parity covering every assembled component.
- **Rec 2:** `templates/evaluator/generative-artefact-pipeline-verification.md` has a new `## Gitignored-artefact variant` after T0:
  - T1 is a content-hash comparison of two runs;
  - T2 and T3 run on `cp -a` scratch copies, with no restore;
  - the side-effect proof is `git status` before = after plus `diff -r`;
  - at least one T3 drift must hit a copied source file.
- **Rec 3:** `templates/documentation/deviation.md` § Step 3b has a new `#### Inbound sweep: notes addressed to this task (always run)`. It contains:
  - the sweep `rg -n -F '→ <this-task-id>]'` over `progress/` and `spec.md`;
  - the instruction to disposition every hit (close with evidence, or re-carry with a reason);
  - the backticked numbered-list flip rule (token only, no clause);
  - a checklist line.
- **Rec 4:**
  - `templates/evaluator/prompt.md` and `templates/review/phase-review.md` § Search-Tool Discipline: two new bullets, (a) `rg -uu` plus a positive control for gitignored build output and (b) a positive `-g` glob whitelists.
  - `templates/generator/general.md` § Shell (zsh) hazards: a `command ls` bullet (mirrored from the evaluator and review templates) plus an `rg -uu` bullet, with the reference line extended.
- **Rec 5:** `.frameworks/praxis/routes/create-plan/SKILL.md` step 9 is extended with **external-tool input precedence**: lock vs manifest, ignore files, a linter's file scope, an upstream checker's exact regex. It cites Phase 3's four maker decisions.
- **Composition diagram sync** (`templates/composition-diagram.md`). No template file was added, renamed or removed, but two templates' applicability widened materially, so both subsections and both Template Reference lines were updated:
  - `node-build-script.md`: "What it contains" names the checker shape; a new "Suited for" bullet for a paired release-gate checker; a new pds-3-1/pds-3-2 example; a provenance line.
  - The overlay: describes the Gitignored-artefact variant; a new "Suited for" bullet; a new pds-3-1/pds-3-2 example; the selection guidance covers the gitignored case; the lesson weight citation is now 4.
  - The deviation, evaluator/prompt, phase-review, general and create-plan changes add discipline inside existing sections and do not change what those templates are selected for, so their catalogue entries stay as they are.
- **Not applied (outside the recorded Decision 3 scope):** Section 1 "Prompt Improvement Recommendations" items 2 (`node-build-script.md` Acceptance Reasoning: `tsc -b` type-checks `scripts/*.test.ts`) and 4 (`deviation.md` Step 5: no piped exit status under zsh). Items 1 and 3 are covered by Recs 4 and 3. Items 2 and 4 are small and can be approved separately if wanted.

## Validation

| Gate | Result |
|---|---|
| `npm run type-check` | exit 0 |
| `npm run lint` (with `build/section-editor-kit` present) | exit 0 |
| `npm run test` | exit 0; 136 files, **2237/2237** (was 2217). `check-package.test.ts` has 114 cases (was 94) |
| `npm run build:free` / `build:premium` | exit 0 / exit 0 |
| `make up SITE=free && make up SITE=premium && make isAccessible` | 0 / 0 / 0 (`HTTP 200`) |
| `make test` | exit 0; free `Tests: 798, Assertions: 4523, Skipped: 1` (pre-existing skip); premium `OK (317 tests, 1659 assertions)` |
| `npm run package:free` ×2 | exit 0 / exit 0. `sha256` run 1 = run 2 = `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0`, the same as pds-3-1 and the review, so the packager edits did not change the artifact. Summary line: `release-input git status unchanged by packaging`. No leftover `/tmp/sek-package-free-*` |
| `npm run check:package` | **exit 1**. FAIL `placeholder-urls` only (`section-editor-kit.php:31`). The other 7 rules PASS, and `source-parity` PASS, `freshness` PASS |
| `npm run check:package -- --allow-placeholder-urls` | **exit 0**. `BYPASSED placeholder-urls` with the single `:31` hit and the banner; 5 Tier B + 2 placeholder allowlisted lines; `OK (placeholder-urls BYPASSED, not releasable)` |
| Detector self-sweep (`rg -n -F` the 7 tokens over `check-package.test.ts`) | `SWEEP_DONE exit=1` |
| Subprocess five-pattern sweep (both scripts) | header-comment hits only (`package-free.mjs:120,125`; `check-package.mjs:39,41`). `check-package.mjs` `execFileAsync(` sites: `:798` (git ls-files), `:812` (build:free) |
| `commands.json` | parses (`json.loads` ok) |
| `git status --porcelain` | only the intended edits (listed below) plus the review's own untracked report and handoffs |

**Reviewer-style mutations.** Each ran on a `cp -a` scratch copy of `build/section-editor-kit`, one at a time, never in parallel. Copies were deleted after each run.

| # | Mutation | Flag | Rules failing | Exit |
|---|---|---|---|---|
| H1a | `includes/AdminPages.php`, `starter/`, `languages/` deleted (review #20) | yes | source-parity (9 missing files) | 1 (was 0) |
| H1b | line appended to `includes/AdminPages.php` and to `sek-core/src/Contracts/ExtensionRegistry.php` (review #19) | yes | source-parity (2 content-differs, one per side) | 1 (was 0) |
| M1a | `https://docs.example.invalid/start` in `starter/sek.yml`, plus a new `demo-content/fixtures/zz.json` with `https://example.com/demo` | no | placeholder-urls (`starter/sek.yml:3`, `zz.json:1`, `:31`) + source-parity (documented co-fire) | 1 |
| M1b | `# http://localhost:8080/x` in `configs/field-types/address.yaml` (review #15) | no | placeholder-urls (`address.yaml:117`, `:31`) + source-parity | 1 |
| L1 | `dist/vite.svg` + `dist/sprites/test-icons.svg` re-added (review #18) | yes | freshness (both "stripped by package:free") | 1 (was 0) |
| L2 | `DOCKER_HOST=unix:///tmp/nonexistent-docker.sock node scripts/package-free.mjs` | – | `[package-free] FAILED: Docker is not reachable (docker compose run and docker image ls both failed): failed to connect to the docker API … Start Docker, then run \`make up SITE=free\`.` No stack. Staging cleaned, ZIP hash unchanged | 1 |
| L5 | untracked `src/__l5-probe.txt`, then `npm run package:free` | – | WARNING names the release-input paths and lists `?? src/__l5-probe.txt`; end snapshot equal; hash unchanged; probe removed | 0 |
| ctl | clean copy | yes | none (BYPASSED `:31` only) | 0 |

## Files changed

- `scripts/package-free.mjs`: L2, L5, plus the `isStrippedDistPath` export for L1.
- `scripts/check-package.mjs`: H1, M1, L1, header.
- `scripts/check-package.test.ts`: +20 cases; M1, L1 split, H1.
- `.context/praxis/diagrams/architecture/release-pipeline.md`: L3 plus the H1/M1/L1/L5 reflections and a changelog entry.
- `.context/praxis/config/commands.json`: `package-free` and `check-package` notes (snapshot paths, named errors, the two CLI rules, the widened scope, co-firing, exit-2 causes).
- `.context/praxis/specs/plugin-directory-submission/progress/session-016.md`: L4 flip.
- `.context/praxis/lessons/composer-path-repo-install-follows-the-lock.md` (new), `index.yaml`, `schema-generation-invariant.md`, `host-vs-container-path-discipline.md`, `enumerate-then-reconcile-for-completeness-contracts.md`, `subprocess-injection-via-args-array.md`.
- `.context/praxis/templates/generator/node-build-script.md`, `evaluator/generative-artefact-pipeline-verification.md`, `documentation/deviation.md`, `evaluator/prompt.md`, `review/phase-review.md`, `generator/general.md`, `composition-diagram.md`.
- `.frameworks/praxis/routes/create-plan/SKILL.md`.
- This handoff. `handoffs/index.yaml` was not touched (orchestrator or documentation step).

## Notes for the documentation step

- **No progress session was written here**, following the pds-2.5-review precedent. The documentation step writes it (`type: review-fix`) with the tables above.
- **Diagram:** `release-pipeline.md` is already updated (both scripts changed), with a changelog entry dated 2026-10-05. Record "updated by review-fix", not "outdated".
- **Register work for the session:**
  - **Closed in this step:** `session-016.md:70` `[pds-3-1 → pds-3-2]` → `(closed: phase-3-review)`. It has no other copies.
  - **Emit (L4, Decision 1):**
    `COORDINATION-NOTE (open): [pds-3-review → pds-5-2] .context/praxis/config/commands.json check-package token — runs \`npm run check:package\` without the flag, which exits 1 by design until pds-6-1; pds-5-2 runs \`npm run check:package -- --allow-placeholder-urls\` and asserts the BYPASSED placeholder-urls hit list is exactly \`section-editor-kit.php:31\`, so a new placeholder cannot hide under the flag (deferred: Plugin Check on the artifact is pds-5-2's scope)`
  - **Sign-off 3 (release wiring)**, to append to or emit alongside `[pds-3-2 → pds-6-1]`: add a `release:free` script (package then check, no flag) at pds-6-1, once it can be green.
  - **Sign-off 4 (Tier A):** a note to pds-6-2 for a runbook step. At each release where Pro gained features, re-derive pro-minus-free by pds-1-2's method and review new names into `TIER_A_IDENTIFIERS`.
  - `[pds-3-2 → pds-6-1]` (`session-017.md:108`) stays open and true. Its rule set now also includes `source-parity`, which passes today.
  - Re-carry the other open notes unchanged.
- **AVL:** no row changed; `spec.md` is untouched.
- **Commits (orchestrator):** monorepo only. No nested-repo changes.
- **Re-review:** the template recommends a phase re-review after fixes. The remediation adds a new release-gate rule (H1), so a focused re-review of `scripts/check-package.mjs` and `compareSource` is worthwhile, though every gate here is green and the review's own mutations now fire. Left to the orchestrator.

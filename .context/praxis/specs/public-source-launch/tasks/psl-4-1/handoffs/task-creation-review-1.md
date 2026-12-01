# Task-creation review, round 1: Phase 4 of `public-source-launch` (psl-4-1 to psl-4-4, psl-4-review)

Reviewer: phase-review agent (read-only). Date: 2026-11-27. HEAD `95cf3f62`. The working tree differs from HEAD only by ` M tasks/index.yaml` and the untracked Phase 4 task folders.

## Live-tree fact table

**102 facts checked: 81 true, 12 false, 9 unverifiable.**

S = the session scratchpad. The only files written there were three `git ls-files -s` listings (written before I noticed the no-temp-files rule) and the 1.0.1 asset download you authorised.

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | psl-4-1 | generator:9 | `.gitignore:55-56` ignore the nested sites | `cat -n .gitignore` | TRUE |
| 2 | psl-4-1 | generator:19 | HEAD `95cf3f62` | `git rev-parse --short HEAD` | TRUE |
| 3 | psl-4-1 | generator:23 | `assertOutsideRepo` at `:173` refuses a dir inside or containing the repo (after realpath) and throws `AssembleMirrorError` | `rg -n '^export' scripts/assemble-release-mirror.mjs`; read 160-190 | TRUE |
| 4 | psl-4-1 | generator:23 | `treeHash` at `:224` is sha256 over sorted `<mode> <sha256> <rel>` lines, `.git` skipped | read 218-233 | TRUE (it also skips symlinks; see #35) |
| 5 | psl-4-1 | generator:23 | `MAX_BUFFER` and `REPO_ROOT` are exported | `node -e import(...)` → number, string | TRUE |
| 6 | psl-4-1 | generator:24 | `git(args)` at `:700` runs `execFile` with `-C REPO_ROOT` | read 700-703 | TRUE |
| 7 | psl-4-1 | generator:24 | `listFilesSorted` `:718`, `MAX_BUFFER` `:223`, `PackageFreeError` exported | `rg -n '^export' scripts/package-free.mjs` | TRUE |
| 8 | psl-4-1 | generator:24 | `sourceStatusSnapshot` at `:705` is not exported | `node -e` import → `undefined` | TRUE |
| 9 | psl-4-1 | generator:25 | `isStrippedDistPath` is at `:644` | rg | TRUE |
| 10 | psl-4-1 | generator:26 | the `[psl-1-6, re-carried → psl-4-1]` note is at `session-024.md:91` | `rg -n COORDINATION-NOTE progress/session-024.md` | TRUE |
| 11 | psl-4-1 | generator:27 | `DOMAIN_ROOTS` at `check-prefix-sweep.mjs:96` lacks `release-source` | read 96-135 | TRUE |
| 12 | psl-4-1 | generator:27, :116-117, :126 | Creating the `release-source/` placeholder satisfies the missing-root rule, so `check:prefix` exits 0 | read `check-prefix-sweep.mjs:19-22`, `:351-354` (roots come from `git ls-files`; a root with no **tracked** file → `CheckPrefixError` → exit 2); `git ls-files release-source` prints nothing | **FALSE** (the placeholder stays untracked through the generator and evaluator, so `check:prefix` exits 2: "domain root(s) with no tracked file: release-source") |
| 13 | psl-4-1 | generator:27 | Update a `check-prefix-sweep.test.ts` case that pins the root list | `rg -n DOMAIN_ROOTS scripts/check-prefix-sweep.test.ts` | TRUE (no case pins it; `:117` and `:290` iterate the list) |
| 14 | psl-4-1 | generator:35 | `classifyTrackedPaths` at `:676` fails closed, naming every entry | read 676-698 | TRUE |
| 15 | psl-4-1 | generator:38 | `completed.yaml` entries at `:101`, `:1226`, `:1889` | `rg -n '^- name: (premium-…|jobs|go-live)$'`; `git log -1` = f11895ca 2026-11-24 | TRUE |
| 16 | psl-4-1 | generator:38 | `.gitignore:44-45` are the jobs lines | `cat -n .gitignore` | TRUE |
| 17 | psl-4-1 | generator:38 | `.claude/CLAUDE.md` line 7 names `/jobs <route> [args]` | `sed -n 7p` | TRUE |
| 18 | psl-4-1 | generator:38 | `.frameworks/README.md` `### jobs` runs `:39-43`, ending before `## Framework and Context Convention` (`:45`) | `rg -n '^#'` | TRUE |
| 19 | psl-4-1 | generator:38, :86 | `FREE/LICENSE` is the GPL-2.0 text; no root `LICENSE` is tracked | `head -3`; `git ls-files \| rg '^LICENSE'` | TRUE |
| 20 | psl-4-1 | generator:49 | `site/.env.example` keys = the 9 to scan + the 5 not scanned | `cat -n site/.env.example \| cut -d= -f1` (14 uncommented keys; `DB_HOST`, `DB_PREFIX`, `DATABASE_URL`, `WP_DEBUG_LOG` commented out) | TRUE |
| 21 | psl-4-1 | generator:49 | A whole-file scan would fail on about 1,200 accepted hostname hits | inventory §8 (about 1,200 hits) | UNVERIFIABLE (depends on `site/.env` values, which may not be read) |
| 22 | psl-4-1 | generator:50 | Asset URL and sha256 `5c5346f7…a61842` | `curl -sSL -o S/ref.zip -w '%{http_code}'` → 200; `sha256sum` matches | TRUE |
| 23 | psl-4-1 | generator:55 | Six `go-live-*.md` research files | `git ls-files` | TRUE |
| 24 | psl-4-1 | generator:56 | 1130 tracked files under premium-architecture | `git ls-files … \| wc -l` | TRUE |
| 25 | psl-4-1 | generator:58 | Six Pro scripts tracked; `docker/pro-sandbox/` tracked | `git ls-files` (pro-sandbox: 1 file) | TRUE |
| 26 | psl-4-1 | generator:58 | `tests/e2e/premium/`, `setup-premium.setup.ts`, the `kitchen-sink-premium.*` and `mass-migration-test.*` fixtures | `git ls-files` (10 + 1 + 6) | TRUE |
| 27 | psl-4-1 | generator:59 | Discovery paths `sessions/dharma-v1.md`, `syntheses/identity.md` | `git ls-files` | TRUE |
| 28 | psl-4-1 | generator:60 | Five `baseline/git-stat-recent.txt` | `git ls-files \| rg` | TRUE |
| 29 | psl-4-1 | generator:63 | The monorepo `README.md` names `operations/` and the private remotes | `rg -c` → 3 and 1 | TRUE |
| 30 | psl-4-1 | generator:65 | The four fixture paths exist; the free mu-plugin reads them | `git ls-files`; `rg -l -F <basename> tests site scripts playwright.config.ts` (3 of 4 in `tests/e2e/mu-plugin/sek-e2e-fixtures.php`) | TRUE |
| 31 | psl-4-1 | generator:67 | `matchesGlob` gives false/false/true on the three probes | `node -e` | TRUE |
| 32 | psl-4-1 | generator:67 | `js-yaml` is a direct devDependency; picomatch, minimatch and micromatch are transitive | `jq` on package.json; `ls node_modules` | TRUE |
| 33 | psl-4-1 | generator:75 | About 21,000 tracked monorepo paths | `git ls-files -s \| wc -l` → 21,147 (docs 153, marketing 93) | TRUE |
| 34 | psl-4-1 | generator:75 | `git checkout-index` writes index bytes and modes | marked PROPOSED/UNPROBED; a scratch test is required before reliance | UNVERIFIABLE (correctly gated by the prompt) |
| 35 | psl-4-1 | generator:75 | Symlinks in the include set (`^120000`) | `rg -c '^120000'` over all three `ls-files -s` | TRUE (0 in all three) |
| 36 | psl-4-1 | generator:89 | The untracked placeholder gives exactly one dry-run warning | future script | UNVERIFIABLE (future state) |
| 37 | psl-4-1 | generator:108 | Every real-manifest probe path is tracked | `git ls-files -- <paths>`; `git -C docs-site/marketing-site ls-files` | TRUE |
| 38 | psl-4-1 | evaluator:18, generator:126 | `check:prefix` exits 0 and scans `release-source/README.md` | as #12 | **FALSE** (exit 2; untracked files are never scanned) |
| 39 | psl-4-1 | evaluator:31 | `rg -n -w -i jobs` over the staged `.frameworks/README.md` exits 1 | `rg -n -w -i jobs .frameworks/README.md` → line 19 "jobs-to-be-done"; `sed '39,44d' … \| rg -c -w -i jobs` → 1 | **FALSE** (exits 0 on a correct transform) |
| 40 | psl-4-1 | evaluator:29 | `package.json` index bytes ≠ working-tree bytes after the edit | future edit | UNVERIFIABLE (mechanism sound) |
| 41 | psl-4-1 | (premise for #12) | The real-tree test asserts exit 0 or 1, never 2 | `check-prefix-sweep.test.ts:432-435` | TRUE (so `npm run test` also fails in psl-4-1) |
| 42 | psl-4-2 | generator:31 | psl-4-2 notes at `session-024.md:93-101` | rg | TRUE |
| 43 | psl-4-2 | generator:33 | `f3e071fb…`, github `5c5346f7…`, wporg `5d432c84…` | `session-024.md:93`; `psl-3-6/execute-result-1.md` header | TRUE |
| 44 | psl-4-2 | generator:40 | `SOURCE_MAP_COMMENT_LINE` at `:650` is a `gm` regex that removes one whole line | read 648-651 | TRUE |
| 45 | psl-4-2 | generator:38, :40 | `channelRules` at `:293` throws on an unknown channel | `node -e` → `PackageFreeError` | TRUE |
| 46 | psl-4-2 | generator:40 | `channelOutputs` `:373`, `viteEnvKeys` `:545` | rg | TRUE |
| 47 | psl-4-2 | generator:40 | `compareDist` is at `:1612` | read `check-package.mjs:1600-1630` | TRUE (it already normalises map comments on both sides and drops `isStrippedDistPath` on the build side) |
| 48 | psl-4-2 | generator:40 | `readEnvSecretValue` `:673`, `checkSecretValue` `:697` | rg | TRUE |
| 49 | psl-4-2 | generator:46 | `:655-720` hold the env parser and the exact-value rule | read | TRUE |
| 50 | psl-4-2 | generator:47 | `src/index.css` uses `source(none)` and `@source "../src"` | `rg -n` (lines 7, 27) | TRUE |
| 51 | psl-4-2 | generator:47 | `build:free` = `npm run build` = `tsc -b && vite build` | `jq .scripts` | TRUE |
| 52 | psl-4-2 | generator:56 | Three ZIPs in the include set | `ls-files` × 3 repos \| `rg '\.zip$'` | TRUE |
| 53 | psl-4-2 | generator:56 (also manifest:11, task-creation-result:32) | 1,187 PNGs in the include set | per repo: 1144 + 33 + 10 = 1,187 tracked; 115 sit under the excluded go-live (69) and premium-architecture (46) spec folders | **FALSE** (about 1,072 in the include set; 1,187 is all tracked PNGs) |
| 54 | psl-4-2 | generator:56 | 24 JPGs | `rg -ic`; 0 in excluded paths | TRUE |
| 55 | psl-4-2 | generator:54 (and psl-4-1:49, P6) | `git config user.email` is a personal value with no legitimate presence in the export (a real run passes with 0 hits) | class probe: `users.noreply.github.com`; `git grep -l -F "$e"` minus excluded paths → `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md` (1 hit); value never printed | **FALSE** (the first real scan will hit an included record; the value is the noreply address D11 publishes anyway) |
| 56 | psl-4-2 | generator:65-66 | Every must-be-ignored probe is ignored in the monorepo and every control is not | `git check-ignore -q --no-index` × 26 | TRUE |
| 57 | psl-4-2 | generator:68, :72 | `git add -A` of the stage leaves no `!!` and `tracked:` equals `files:` | `git ls-files -ci --exclude-standard` → `site/web/app/themes/.gitkeep`; `git check-ignore -v` → `site/.gitignore:7:web/app/themes/*` | **FALSE** (that tracked file is ignored by an included rule, so `add -A` drops it) |
| 58 | psl-4-2 | generator:74 | A free-only checkout builds (`notes["free-only-checkout"]`) | `jq -r` | TRUE |
| 59 | psl-4-2 / psl-4-3 | generator:74; psl-4-3 generator:51 (relies on `notes["free-only-checkout"]`: "`npm run test -- --run` … exit 0") | `npm run test -- --run` passes in a free-only export clone | `check-prefix-sweep.test.ts:432` (runCheck on the real tree, never 2) with `DOMAIN_ROOTS` holding `pro`, the Pro plugin and `operations`, all absent from the export; allowlist anchors read `join(REPO_ROOT, file)` for `operations/README.md`, `operations/release-free.md`, `README.md` (replaced), `tests/e2e/premium/…`, `pro/src/…` and three Pro-plugin files | **FALSE** (the note predates `check-prefix-sweep`, added at psl-2-1; the test fails in the export) |
| 60 | psl-4-2 | generator:77 | No free build input changed after 1.0.1 except unreleased items | `git diff --stat f3e071fb..HEAD -- src vite.config.ts …` → only a 2-line comment deletion in `src/integrations/yoast/index.ts` | TRUE (dist equality itself rests on the psl-3-review record) |
| 61 | psl-4-2 | generator:75-76 | The reference ZIP's `dist/` has no `.map`; the strip set matches | `unzip -Z1 S/ref.zip` → 36 dist files, 0 `.map`; local stripped dist = 36 | TRUE |
| 62 | psl-4-2 | documentation:23 | Original token of `[psl-1-6 → psl-4-2]` is at `session-006.md:116` | `sed -n 111p` and `116p` | **FALSE** (`:111`; `:116` is the psl-4-1 note) |
| 63 | psl-4-2 | evaluator:30 | `npm-debug.log.1` and `.vscode/x.json` are ignored in the monorepo | check-ignore | TRUE |
| 64 | psl-4-2 | evaluator:65 | Only the Pro checker consumes `readEnvSecretValue` | `rg -n 'readEnvSecretValue\|readEnvValue' scripts/` | TRUE |
| 65 | psl-4-2 | evaluator:39-41 | The sweep patterns cannot match their own text | `rg -l <patterns>` over the five psl-4 folders → exit 1 | TRUE |
| 66 | psl-4-2 | generator:55 | Real `site/.env` keys ⊆ scan ∪ not_scanned | may not read `site/.env` | UNVERIFIABLE |
| 67 | psl-4-2 | generator:110 | Root `.env` holds `EXPORT_PRIVACY_VALUES` | may not read `.env` | UNVERIFIABLE (maker pre-requisite) |
| 68 | psl-4-3 | generator:33 | gl-6-1 `noreply_email:` and `signing_key_public_path:`; gl-7-2 `git_user_name:` | `rg -n '^(…):' … \| cut -d: -f1,2` → 4, 5, 12 | TRUE |
| 69 | psl-4-3 | generator:34 | Mirror README carries `https://www.` and `https://docs.sectioneditorkit.com` | `rg -o` (:32, :33) | TRUE |
| 70 | psl-4-3 | generator:36 | lpl archive (spec, plan, tasks, reviews, progress); lessons cite `lpl-` | `git ls-files`; `rg -l --hidden 'lpl-'` → 6 | TRUE |
| 71 | psl-4-3 | generator:38 | Makefile `SITE ?= premium` | `sed -n 1p Makefile` | TRUE |
| 72 | psl-4-3 | generator:38 | `setup-free` and `spot-check-free` exist; premium projects only when Pro is present | `rg -n name: playwright.config.ts` (:97, :106; :29 skip line) | TRUE |
| 73 | psl-4-3 | generator:38, :91 | `APP_URL`, `DB_NAME`, `WP_HOME`, `WP_SITEURL` have no default; `MYSQL_*` have defaults | `cat -n docker/free-site/docker-compose.yml` | TRUE |
| 74 | psl-4-3 | generator:90 | Project `sek-free`; mounts `../../site` and `../../../wp-component-editor-worktrees` | same (:1, :8, :9) | TRUE |
| 75 | psl-4-3 | generator:38 (omission) | Compose also needs the external `traefik` network and the external `shared_composer_cache` volume; nginx publishes no port; `./nginx/worktrees/` is untracked | compose :98-108, :11; `docker/README.md:24-30`; `git ls-files docker/free-site` | TRUE (the prompt does not name them) |
| 76 | psl-4-3 | generator:88 | `make isAccessible SITE=free` exists (curl `-sk` of APP_URL) | `Makefile:87-99` | TRUE |
| 77 | psl-4-3 | generator:104, evaluator:13 | `check:prefix` sweeps `operations/publish-source.md` | as #12: tracked files only | **FALSE** (untracked through generator and evaluator) |
| 78 | psl-4-3 | maker-review:28 | `wordpress.free.domain` = `free.sek.dev.tom-hopkins.com` | `jq` | TRUE |
| 79 | psl-4-3 | maker-review:28 | A plain `curl -sS … https://<domain>/` returns a status; `browser-testing.dev-site-tls` holds the TLS workaround | `curl -sS` → exit 60 "certificate has expired", `000`; `openssl x509 -enddate` → `notAfter=Oct 13 07:47:06 2026 GMT`; the dev-site-tls note covers only agent-browser's `--ignore-https-errors`; `curl -k` → 200 | **FALSE** |
| 80 | psl-4-3 | generator:72 | Block J (`:449`) step 5 About gear after first push; step 7 security; step 8 rulesets | read 449-496 | TRUE |
| 81 | psl-4-3 | generator:32 | `release-free.md` Blocks H to P exist (signing, signed commit, push, checks) | `rg -n '^## Block'` | TRUE |
| 82 | psl-4-3 | generator:103 | The source repo URL is a future state | `curl … api.github.com/repos/worldofth/section-editor-kit-source` → 404 | UNVERIFIABLE (future state; 404 as expected) |
| 83 | psl-4-3 | generator:103 | Site and mirror URLs answer | `curl -o /dev/null -w` → 200 × 3 | TRUE |
| 84 | psl-4-3 | generator:72, :76 | The `operations/README.md` accounts row shows unrun `F, K`; the Record clause wording | `rg -n` (:11, :68) | TRUE |
| 85 | psl-4-3 | maker-review:28 (live) | Free dev site | `curl -k -sS -o /dev/null -w '%{http_code}'` → 200 | TRUE (TLS cert expired 2026-10-13) |
| 86 | psl-4-4 | generator:7 | `psl-3-6/handoffs/rehearse-release.sh` and gl-7-2 `rehearse-mirror.sh` exist | `ls` | TRUE |
| 87 | psl-4-4 | generator:14, :36 | The source repo does not exist yet | `GIT_TERMINAL_PROMPT=0 git ls-remote …` → "could not read Username" (exit 128); API 404 | TRUE (as found) |
| 88 | psl-4-4 | generator:27; execute:27 | During the task the monorepo's tracked tree stays clean apart from "this task's own untracked `handoffs/` files" | `git log --diff-filter=A -- tasks/psl-3-6/handoffs/index.yaml` → added in the `[ce]` create commit; `work-next/SKILL.md:156` appends to it after each step | **FALSE** (`handoffs/index.yaml` is tracked and modified after the generator, so publish mode refuses in the evaluator's rehearsal and at Blocks A/D) |
| 89 | psl-4-4 | execute:11 | `build/release-run/` is gitignored | `/build/` (`.gitignore:59`) | TRUE |
| 90 | psl-4-4 | evaluator:28 | `… \| cut -d: -f1` prints the key names | `rg -n '^git_user_name:' … \| cut -d: -f1` → `12` | **FALSE** (prints the line number) |
| 91 | psl-4-4 | documentation:24 | psl-6-5's title marks the chapter proven | `tasks/index.yaml` | TRUE |
| 92 | psl-4-4 | execute:94 | psl-5-2 owns "Source on GitHub" links | `tasks/index.yaml` | TRUE |
| 93 | psl-4-4 | index.yaml | Steps and decisions match `irreversible-operation-pipeline.yaml` | diff by reading | TRUE |
| 94 | psl-4-4 | verify:33 | The API JSON carries `has_discussions`, `visibility` and so on | repo absent | UNVERIFIABLE (Block J's fence reads the same fields) |
| 95 | psl-4-3 | index.yaml:35-53 | `maker-review` keeps the base gate's `type: human` and the approve/revise/abort map; prompt path exists | read the base; `ls` | TRUE |
| 96 | psl-4-review | review:28 | The three-section spine is named; the appendix comes after Section 3 | read | TRUE |
| 97 | psl-4-review | review:59 | `git worktree add` at the recorded head can reproduce the export's `git_tree` | the nested repos are independent and gitignored (`.gitignore:55-56`), so absent from any worktree; psl-4-1's design exits 2 on a missing nested repo | UNVERIFIABLE (future script; the premise fails by design) |
| 98 | psl-4-review | review:69 | Register counts: psl-4-1 1, psl-4-2 5, psl-5-1 5, psl-6-4 3 | `session-024.md:119` | TRUE |
| 99 | psl-4-3 | `tasks/index.yaml:550`, `psl-4-3/index.yaml:2` | The title includes "THIRD-PARTY notices" | read | TRUE (but contradicts maker decision 5, see L1) |
| 100 | all | various | `commands.json` validation tokens type-check, lint, test, check-prefix exist; `export-source` absent | `jq '.validation\|keys'` | TRUE |
| 101 | psl-4-1/2 | (premise for #57) | Tracked-but-ignored paths: monorepo 1, docs-site 0, marketing-site 0 | `git [-C] ls-files -ci --exclude-standard` | TRUE |
| 102 | psl-4-2 | (premise) | Host global excludes | `~/.config/git/ignore` → `**/.claude/settings.local.json` only | TRUE |

For runtime confirmation, the 9 UNVERIFIABLE rows: #21, #34, #36, #40, #66, #67, #82, #94, #97. #34 is already gated by a required scratch test. #66 and #67 are maker-side `.env` facts.

## Requirement coverage

- **D11 to D15 and the six "Public source snapshot" requirements** are each assigned:
  - classification and fail-closed: psl-4-1;
  - privacy, parity and reproducibility: psl-4-2;
  - README and the re-runnable procedure: psl-4-3;
  - first push, verifier and A5: psl-4-4;
  - closure: psl-4-review.
  - AC5 and the Phase 4 Testing Strategy items (seeded secret in a binary, transforms, parity) are covered in psl-4-2's test list (generator:100-104).
- **Maker decisions, all five embedded:**
  1. `site/.env` key split: psl-4-1:49, psl-4-2:19 and :25.
  2. J2 moved to psl-4-3: psl-4-3:15 and :72; psl-4-4 manifest:12.
  3. The spot-check-free note moved: psl-4-2:36, psl-4-2 documentation:23, psl-4-3:15.
  4. check-prefix in 4-1/4-2/4-3 and `release-source` in DOMAIN_ROOTS: psl-4-1:27. The timing is broken; see H1.
  5. THIRD-PARTY.md in psl-4-2: psl-4-2:92. The psl-4-3 title still claims it; see L1.
- **The jobs-ignore-lines resolution** is embedded as a pre-approved deviation (psl-4-1:82) and is consistent with psl-4-2:68 and the psl-4-1 evaluator:31 keep-list.
- **Gaps:**
  - The spec requirement "build and test instructions that work from a clean clone" is at risk from two causes the plan and prompts did not see: H11 (test suite) and M4 (Docker and e2e prerequisites).
  - The plan's psl-4-4 verifier requirement "the privacy scan re-run over the clone" has no entry point prescribed in psl-4-2 (M3).

## Template catalogue usage

- **psl-4-1 and psl-4-2.** Both adapt `generator/node-build-script.md` with the right sections (all cited section names exist). The general.md release-gate exception is cited correctly (`general.md:456`). psl-4-1 explicitly marks "Enumerate the Real Input Set" not applicable, and psl-4-2 applies it. This is adaptation with reasons, not copying.
- **psl-4-3.** Moving from the plan's standard pipeline to the human-gate base is justified in manifest:10. The `maker-review` rename and two-part gate are recorded. The evaluator uses `prompt-markdown-only.md` with `[check-prefix]` as Phase 0 by analogy to the single-trivial-gate exception (`prompt-markdown-only.md:16`); this is named and justified. The generator template choice (`markdown-content-authoring.md`, per the plan) is acceptable. Note (observation): the README is product-instruction prose under a truthfulness pin, which is `product-docs-content.md`'s domain. The prompt adds lesson `trace-docs-claims-per-execution-path`, which covers the gap.
- **psl-4-4.** A faithful fourth composition of the irreversible base. Rules (a), (b), (d), (e), (f), (g), (h), (i) and (j) are honoured, and rule (d) is explicitly mapped. Small departure: human-gate rule (i)'s "chapter paths" bullet is not applied to the dispatched steps (L8).
- **psl-4-review.** A spine-preserving overlay on `phase-review.md`, with the human-decision and review-fix adaptations sound.

## Evaluator adaptation quality

- **psl-4-1.** The independent reconciliation, the index-only proof on the real tree (#40 is sound) and the 10-row mutation table match the technology. Two mechanical checks are wrong: the `check:prefix` expectation (H1) and the `-w jobs` check (H2).
- **psl-4-2.** Strong: independent download, strip, `diff -rq` and a negative control; independent probes plus its own; a 13-row mutation table; a self-match-proof sweep with a run-time control (#65). Weaknesses: it inherits the stage-vs-copy ambiguity (M2, evaluator:30), and the PNG count (H3) is propagated into its manifest.
- **psl-4-3.** Phases S, A, C and Rb are well targeted, including J2's 404 as the expected pre-creation state. Phase 0's "scanned set includes publish-source.md" cannot hold (H5), and the clean-clone re-run will fail on H11.
- **psl-4-4.** Rule (c) is applied: an independent re-run with an audit before running. The rehearsal re-run will be refused by publish mode because of H10. The key-presence pipe is wrong (H6).

## Validations correctness

- **psl-4-1 `[type-check, lint, test, check-prefix]`.** `check-prefix` and `test` (the check-prefix-sweep real-tree test) both go red the moment `release-source` joins DOMAIN_ROOTS untracked (H1).
- **psl-4-2 `[… , export-source]`.** Correct once psl-4-1 creates the token.
- **psl-4-3 `[check-prefix]`.** Correct as a gate, but it does not cover the task's new untracked chapter (H5). The same blind spot hits psl-4-1's and psl-4-2's new files (M1).
- **psl-4-4 `[export-source]`.** Correct.
- **psl-4-review `[]`.** Convention.

## Lesson alignment

Every lesson in each task's `lessons` array has a detail file and an index entry, and each is restated with a concrete application:

- psl-4-1: generator:137
- psl-4-2: generator:136
- psl-4-3: generator:115
- psl-4-4: generator:72

Two gaps in application:

- **`nested-repo-extraction-inheritance-breaks`, root-suite-coupling facet.** "A monorepo test that reads a committed file a fresh clone does not have: guard it with a logged skip." This is exactly H11: `check-prefix-sweep.test.ts` reads excluded paths. The prompts cite the lesson but do not apply this facet to the export clone.
- **`build-input-set-is-what-the-toolchain-reads` facet (b)** applies to the ignore files. The `.gitignore` transform is a build-input change in the clone. That is fine (CSS is pinned to `src/`), but the generator should state it in the input-set statement; psl-4-2:160 asks for that statement.

## Review prompt structural integrity

`psl-4-review/review/prompt.md` keeps the three-section spine by name (`:28`) and defers the scaffold to the base template (`:26-34`). It places both appendices under one `## Phase 4-Specific Analyses` header after Section 3 and before the Recommendation (`:72-88`). It is not flattened, and there is no finding here. One method issue is M5 (`:59`).

## Context sufficiency

- Runtime-read lists are complete and anchored, and every cited line number checked out apart from those in the table. Live-read instructions are present for every predecessor that had not run.
- Missing context:
  - inventory §10 for the nested sites (L2);
  - the successor spec folder's name (L2);
  - the compose file's external resources (M4);
  - the expired dev-site certificate (H7);
  - the noreply nature of `git config user.email` (H8);
  - the tracked-but-ignored `.gitkeep` (H9).

## Predecessor alignment

- psl-4-1's predecessor facts match `psl-3-6/handoffs/execute-result-1.md`: `release_commit: f3e071fb…`, `release_sha256: 5c5346f7…`, `wporg_sha256: 5d432c84…`. They also match `session-024.md:91-119`: 14 open notes, 1/5/5/3 by owner.
- psl-4-2 (generator:23), psl-4-3 (generator:19) and psl-4-4 (generator:21) all read predecessors live and summarise the expected outputs as "use what was actually built".
- One citation is wrong: H4.

## Prompt quality concerns: cross-task contradictions and pipeline validity

- **Dry-run warning vs publish refusal.** Consistent: psl-4-1:77 and :89 warn, and psl-4-2:85 makes both a refusal. But the refusal's scope collides with pipeline bookkeeping (H10).
- **Flags and printed keys.** `--keep-stage`, `stage_dir:` and `clone_dir:` are consistent across psl-4-1:93, psl-4-2:73, psl-4-3:21 and :80, and maker-review:26. The `git clone <stage_dir>` route depends on psl-4-2 committing the stage in place (M2).
- **Privacy entry point.** psl-4-3 Block F (generator:65) and psl-4-4 verify Phase 4 hedge on an entry point psl-4-2 never prescribes (M3).
- **Header-line names.** Consistent:
  - psl-4-4: generator `rehearsal_*` → evaluator `e_head` plus `rehearsal_*` → execute reference values → verify;
  - psl-4-1 and psl-4-2: generator and evaluator `export_*`.
- **Pipeline YAML.** Valid against the bases. psl-4-4 matches the irreversible base step for step. psl-4-3's `maker-review` keeps the base gate's `type: human` and decisions map, and its prompt path exists. psl-4-review follows `review-pipeline.yaml`.

## Findings

### High

**H1 (`release-source` cannot join DOMAIN_ROOTS in psl-4-1).**
- **Where:** psl-4-1 generator:27, :116-117, :126; evaluator:18; manifest:14.
- **Problem:** `check-prefix-sweep.mjs` builds its domain from `git ls-files` and exits 2 when a root lists no tracked file (`:19-22`, `:351-354`). The placeholder is untracked until the orchestrator commits after the evaluator. Both `npm run check:prefix` and `check-prefix-sweep.test.ts:432` (never 2) go red in the generator and the evaluator.
- **Fix:** move the DOMAIN_ROOTS edit to psl-4-2, when `release-source/README.md` is tracked. Add `scripts/check-prefix-sweep.mjs` (the domain root only) to psl-4-2's boundaries. In psl-4-1, keep only the placeholder and drop evaluator Phase 1.2's "release-source scanned" clause. At psl-4-3 generator:104, change "psl-4-1 added it" to "psl-4-2 added it".

**H2 (the jobs-removal check fails on a correct transform).**
- **Where:** psl-4-1 evaluator:31.
- **Problem:** `.frameworks/README.md:19` (discovery) contains "jobs-to-be-done", so `rg -n -w -i jobs` exits 0 even after the transform.
- **Fix:** check `rg -n -i -e '^### jobs' -e 'jobs/routes\.md' -e '/jobs ' <staged file>` (exit 1), plus the `diff` against `git show :<path>` showing only the `### jobs` section (`:39-44`) removed.

**H3 (wrong PNG count).**
- **Where:** psl-4-2 generator:56 (also manifest:11 and task-creation-result:32).
- **Problem:** "the include set carries … 1,187 PNGs" is false. 1,187 is every tracked PNG across the three repos; 115 sit in the excluded go-live and premium-architecture spec folders, so about 1,072 are in the include set.
- **Fix:** reword the number, or drop it, since the prompt already says to enumerate from the stage.

**H4 (wrong token citation).**
- **Where:** psl-4-2 documentation:23.
- **Problem:** "original token at session-006.md:116" is wrong. `:116` is the psl-4-1 note; the spot-check-free note is at `:111`.
- **Fix:** `:111`.

**H5 (`check:prefix` cannot see psl-4-3's new chapter).**
- **Where:** psl-4-3 generator:104; evaluator:13.
- **Problem:** `check:prefix` reads tracked files only, so the new `operations/publish-source.md` is never swept in psl-4-3. Tracked files edited in place, such as `release-source/README.md`, are read from the working tree.
- **Fix:** keep `check:prefix`, and add an in-process sweep of the new or untracked deliverables with the checker's exported pure functions:

  ```
  node -e 'import("./scripts/check-prefix-sweep.mjs").then(({loadContract,findLineHits})=>{const fs=require("fs");const {rows,rules}=loadContract();for(const f of process.argv.slice(1)){let n=0;fs.readFileSync(f,"utf8").split("\n").forEach(l=>{n+=findLineHits(l,rows,rules).length});console.log(f+": "+n+" hits")}})' operations/publish-source.md release-source/README.md
  ```

  Expect 0 hits. Replace the "scanned set includes" clause.

**H6 (the key-presence pipe prints the wrong field).**
- **Where:** psl-4-4 evaluator:28.
- **Problem:** `… | cut -d: -f1` prints the line number, not the key name.
- **Fix:** `| cut -d: -f1,2`, which prints `4:noreply_email`, `5:signing_key_public_path` and `12:git_user_name` with no value.

**H7 (the dev-site probe fails on an expired certificate).**
- **Where:** psl-4-3 maker-review:28; generator:88 (the trap's HTTP probe).
- **Problem:** the free dev site's TLS certificate expired 2026-10-13, so a plain `curl -sS` returns `000` with exit 60. The cited `browser-testing.dev-site-tls` is an agent-browser launch flag, not a curl workaround.
- **Fix:** `curl -k -sS -o /dev/null -w '%{http_code}\n' "https://$(jq -r '.wordpress.free.domain' .context/praxis/config/commands.json)/"`, as the Makefile's own `isAccessible` uses `-sk`. Require the same in `free-stack.sh`'s probe, and name the expired certificate.

**H8 (the first real privacy scan will hit `git config user.email`).**
- **Where:** psl-4-1 generator:49; psl-4-2 generator:54 (P6).
- **Problem:** `git config user.email` is the GitHub noreply address, which D11 publishes as the snapshot's commit author. It already occurs once in the included `.context/praxis/specs/public-source-launch/reviews/phase-3-review.md`. The first real privacy scan will hit, and psl-4-2 stops with `decision: needed`.
- **Fix:** take a maker decision now and write it into both prompts. Either list `git config user.email` under `not_scanned` with the reason "the GitHub noreply address, public by D11" (fail closed if it is not a `users.noreply.github.com` address), or keep it scanned and route a redaction of that review line.

**H9 (one tracked file is ignored by an included rule).**
- **Where:** psl-4-2 generator:68 and :72; psl-4-3 generator:63 (Block D); psl-4-4 generator:39.
- **Problem:** `site/web/app/themes/.gitkeep` is tracked but ignored by `site/.gitignore:7` (`web/app/themes/*`), which ships in the export. `git add -A` of the stage, the rehearsal and the maker's working copy will drop it, giving a `!!` line and `tracked = files − 1`. That fails psl-4-2's gate and psl-4-4's rehearsal and Block D.
- **Fix:** psl-4-1 classifies that path `exclude` with that reason. psl-4-1 Step 5.2 adds `git [-C <repo>] ls-files -ci --exclude-standard` per repo to the reconciliation; every hit must be excluded or explained. psl-4-2 keeps its `!!` check.

**H10 (publish mode's clean check collides with pipeline bookkeeping).**
- **Where:** psl-4-2 generator:85; psl-4-4 generator:27, execute:27; psl-4-3 generator:60 (Block A).
- **Problem:** publish mode refuses any tracked modification anywhere in the monorepo (`--untracked-files=no`). The task's `handoffs/index.yaml` is tracked from the create commit and appended by work-next after every step (`work-next/SKILL.md:156`). The psl-4-4 evaluator's rehearsal and the execute gate's Blocks A, B and D then run on a dirty tree, publish mode refuses, and execute:27's "only this task's untracked `handoffs/` files" is false.
- **Fix, in psl-4-2:** refuse when any repo's index differs from HEAD (`git -C <repo> diff --cached --quiet` non-zero) or a derived source is untracked. Report working-tree-only modifications of tracked files as one named WARNING listing the paths; an index-only stage cannot carry them.
- **Fix, elsewhere:** psl-4-3 Block A uses the same rule. psl-4-4 generator:27 and execute:27 name `handoffs/index.yaml` as tracked and expected modified.

**H11 (the README's test instruction fails in an export clone).**
- **Where:** psl-4-3 generator:51 and :81 (and the spec requirement); psl-4-2 generator:74.
- **Problem:** `npm run test -- --run` will fail in an export clone because `scripts/check-prefix-sweep.test.ts` is included.
  - Its real-tree test (`:432-435`) asserts the sweep never exits 2, but DOMAIN_ROOTS holds `pro`, the Pro plugin and `operations`, all excluded.
  - Its anchor test reads files that are excluded: `operations/README.md`, `operations/release-free.md`, `tests/e2e/premium/…`, `pro/src/…` and three Pro-plugin files. It also needs an excerpt from the monorepo `README.md`, which the export replaces.
  - `npm run check:prefix` exits 2 in a clone too. `notes["free-only-checkout"]` predates psl-2-1.
  - Nothing before psl-4-3 runs the tests in a clone, so psl-4-3 will hit `decision: needed`.
- **Fix:** take a maker decision now.
  - (a) psl-4-1, which already edits the sweep, makes it tolerate a free-only checkout per P3: absent `pro`, Pro-plugin and `operations` roots are skipped with one logged line when the Pro plugin main file is absent; the anchor test skips absent excluded-class files; the `README.md` anchor moves to an included file.
  - (b) Alternatively, reclassify the rename tooling `exclude`, which is a plan and D12 change.
  - Either way, add `npm run test -- --run` in the kept clone to psl-4-2 Step 7.

### Medium

**M1 (the sweep misses each task's own new files).**
- **Where:** psl-4-1 generator:110 and :126; psl-4-2 generator:116.
- **Problem:** `check:prefix` does not read either task's own new untracked files: `scripts/export-source.{mjs,test.ts,manifest.yaml}` and `release-source/README.md` in psl-4-1, and `release-source/THIRD-PARTY.md` in psl-4-2. Line 110 implies it does ("`check:prefix` reads `scripts/`"). A violation would surface a task later.
- **Fix:** add the H5 `node -e` sweep over those paths to each generator's Gates and each evaluator's Phase 1.

**M2 (stage in place or a copy).**
- **Where:** psl-4-2 generator:72; evaluator:30. Consumers: psl-4-3 generator:81, evaluator:38, maker-review:26.
- **Problem:** "`git init -b main` the stage (or a copy)" conflicts with psl-4-2 evaluator:30 ("the kept stage (it is a git repo …)") and with psl-4-3's `git clone -q <stage_dir> …` at generator:81, evaluator:38 and maker-review:26.
- **Fix:** psl-4-2 commits the stage in place, the sync and `treeHash` skip `.git/`, and it prints the committed repo path. Otherwise psl-4-3 clones whatever path psl-4-2 prints (e.g. `stage_repo:`).

**M3 (no privacy-scan entry point for a directory).**
- **Where:** psl-4-2 (missing); consumers psl-4-3 generator:65 (Block F) and psl-4-4 verify:64.
- **Problem:** the plan's psl-4-4 verifier needs "the privacy scan re-run over the clone", but psl-4-2 never prescribes an entry point that scans an arbitrary directory.
- **Fix:** psl-4-2 adds a read-only `--privacy-scan <dir>` mode (values in process, key counts and paths only, exit 1 on a hit), documents it in the header and the `commands.json` note, and tests it. Block F and the verifier cite it.

**M4 (Docker and e2e prerequisites the gate cannot prove).**
- **Where:** psl-4-3 generator:38, :51, :90-91.
- **Problem:** the compose file also needs the external `traefik` network and the external `shared_composer_cache` volume (`docker-compose.yml:98-108`). nginx publishes no port, so e2e needs Traefik routing HTTPS for `APP_URL` (`docker/README.md:24-30`). A reader's own host needs `WP_BASE_URL_FREE` (`tests/e2e/shared/site-config.ts:11`). The maker's host has all of these, so the gate cannot prove them.
- **Fix:** name them in the read-first bullet. Require the README to state them as prerequisites. Make them a second stated limit in `free-stack.sh`'s header and in the gate announcement.

**M5 (the worktree method cannot run).**
- **Where:** psl-4-review review:59.
- **Problem:** `git worktree add` writes `.git/worktrees`, and a worktree lacks the gitignored nested repos, so the export's designed missing-nested-repo exit 2 fires.
- **Fix:** drop that route. Compare the published clone with today's kept stage, and explain each differing path by `git diff --name-only <recorded head>..HEAD` over the included paths.

**M6 (unclassified `site/.env` key on the real run).**
- **Where:** psl-4-2 generator:55.
- **Problem:** the prompt is silent on what happens when the real run reports a `site/.env` key in neither list. `docker/README.md:73` suggests `site/.env` may carry keys beyond `.env.example`, for example `DB_HOST`.
- **Fix:** such a hit stops with `decision: needed` naming the key. The maker classifies it; the generator never extends `scan` or `not_scanned` on its own judgement.

### Low

**L1 (psl-4-3 title and flags).**
- **Where:** `tasks/index.yaml:550`; `psl-4-3/index.yaml:2`.
- **Problem:** the title still says "THIRD-PARTY notices" (psl-4-2's deliverable by maker decision 5) and omits J2. `requires_human_review: false` contradicts the new gate.
- **Fix:** retitle (e.g. "Public README, publish-source chapter, accounts.md Block J2; free-only Docker proof at a maker gate") and set `requires_human_review: true`.

**L2 (psl-4-1 read-first omissions).**
- **Where:** psl-4-1 generator:33 and :65.
- **Fix:** add inventory §10 (docs-site and marketing-site). Name the successor spec folder `.context/praxis/specs/database-config-mode/` (1 tracked file).

**L3 (least-sure sentences come from the evaluator).**
- **Where:** psl-4-3 maker-review:16.
- **Problem:** human-gate rule (h) shows the generator's least-sure sentences; here the evaluator writes them.
- **Fix:** record this as a named customisation in the manifest, with the shown-surface list rule (h) asks for, or have the generator list them too.

**L4 (probe list misses base rule (d) classes).**
- **Where:** psl-4-2 generator:65.
- **Problem:** the must-be-ignored list lacks base rule (d)'s `.vscode/`.
- **Fix:** add `.vscode/x.json` and `npm-debug.log.1`; both are ignored in the monorepo.

**L5 (host global ignore rules).**
- **Where:** psl-4-2 generator:63 and :68.
- **Problem:** the parity probes read the host's global ignore file (`~/.config/git/ignore`), on both sides.
- **Fix:** run both sides as `git -c core.excludesFile=/dev/null check-ignore …`, so the verdicts reflect only the shipped rules.

**L6 (absent `FREEMIUS_PRO_SECRET_KEY`).**
- **Where:** psl-4-2 generator:55.
- **Problem:** the behaviour when `FREEMIUS_PRO_SECRET_KEY` is absent is unspecified.
- **Fix:** fail closed naming the key, as for the scan keys, or state a loud skip with its reason.

**L7 (ZIP inflation and dependencies).**
- **Where:** psl-4-2 generator:56.
- **Fix:** restate "no new dependency". Inflate with `unzip -Z1` / `unzip -p` through `execFile` (precedent `assemble-release-mirror.mjs:243`; `/usr/bin/unzip` present) or with `node:zlib`, values held only in memory.

**L8 (bare chapter paths in dispatched steps).**
- **Where:** psl-4-4 evaluator:9 and :27; verify:9.
- **Problem:** human-gate rule (i)'s chapter-paths bullet asks dispatched steps for absolute paths.
- **Fix:** use `/data/projects/wp-component-editor/operations/publish-source.md` and `/data/projects/wp-component-editor/operations/accounts.md`.

**L9 (the gate's clone carries the placeholder README).**
- **Where:** psl-4-3 maker-review:26.
- **Problem:** the gate's export clone stages from the index, so it carries psl-4-1's placeholder README, not psl-4-3's uncommitted one.
- **Fix:** say so; the maker follows the working-tree `release-source/README.md`.

**L10 (a second root-owned directory, inside the clone).**
- **Where:** psl-4-3 generator:90.
- **Problem:** Docker will also create a root-owned `docker/free-site/nginx/worktrees/` inside the clone (the `./nginx/worktrees/` bind mount; untracked).
- **Fix:** name it beside `wp-component-editor-worktrees` in the header and the announcement.

**L11 (key read prints values).**
- **Where:** psl-4-3 generator:33.
- **Problem:** the `rg -n '^(noreply_email|…):'` read prints values into the transcript, although the generator needs only key presence.
- **Fix:** pipe through `cut -d: -f1,2`.

### Observations (no action)

- psl-4-1 correctly marks the `git checkout-index` premise as PROPOSED/UNPROBED and requires a scratch test (#34).
- psl-4-2's `compareDist` reuse is safe as written (#47).
- The free build inputs since 1.0.1 differ only by a comment (#60).
- No tracked symlinks anywhere (#35).
- No secret-shaped string in any included path today (shape sweep over included paths: exit 1).
- The psl-4-review spine is intact.

## Proposed-fix probe table (part C)

| Finding | Proposed fix | Probe | Result |
|---|---|---|---|
| H1 | Move the DOMAIN_ROOTS edit to psl-4-2 | `git ls-files release-source` (empty); `check-prefix-sweep.mjs:351-354`; test `:432-435` | PROPOSED-PROBED (TRUE: needs a tracked file; psl-4-1's commit supplies it before psl-4-2) |
| H2 | Heading, route-link and command check plus diff | `sed '39,44d' .frameworks/README.md \| rg -n -i -e '^### jobs' -e 'jobs/routes\.md' -e '/jobs '` → exit 1 | PROPOSED-PROBED (TRUE) |
| H3 | Reword the PNG count | per-repo counts; 115 in excluded spec folders | PROPOSED-PROBED (TRUE) |
| H4 | `session-006.md:111` | `sed -n 111p` | PROPOSED-PROBED (TRUE) |
| H5 | In-process sweep via `loadContract` and `findLineHits` | ran over `operations/README.md` and `release-free.md` → 0 hits each | PROPOSED-PROBED (TRUE) |
| H6 | `cut -d: -f1,2` | ran → `4:noreply_email`, `5:signing_key_public_path`, `12:git_user_name` | PROPOSED-PROBED (TRUE) |
| H7 | `curl -k` | `curl -k -sS … https://free.sek.dev.tom-hopkins.com/` → 200 | PROPOSED-PROBED (TRUE) |
| H8 | Maker decision; noreply `user.email` to `not_scanned` | class probe (noreply); 1 included hit (`reviews/phase-3-review.md`) | PROPOSED-PROBED (TRUE) |
| H9 | Exclude `site/web/app/themes/.gitkeep`; add `ls-files -ci` to the reconciliation | `git ls-files -ci --exclude-standard` (1 / 0 / 0); `check-ignore -v` → `site/.gitignore:7` | PROPOSED-PROBED (TRUE) |
| H10 | Refuse on index ≠ HEAD; warn on working-tree-only changes | `git diff --cached --quiet` → exit 0 while `status --untracked-files=no` shows ` M tasks/index.yaml` | PROPOSED-PROBED (TRUE) |
| H11 | Tolerant sweep and test (P3) or reclassify; run the tests in the clone | failure path read from code (`:351-354`, `:432-435`, `:505-521`; allowlist anchor targets listed) | PROPOSED-PROBED (TRUE: the failure); PROPOSED-UNPROBED (needs the tolerant sweep built and run in a kept clone) |
| M1 | `node -e` sweep over the new files | as H5 | PROPOSED-PROBED (TRUE) |
| M2 | Commit the stage in place, or print `stage_repo:` | future script | PROPOSED-UNPROBED (needs psl-4-2's built stage) |
| M3 | `--privacy-scan <dir>` mode | future script | PROPOSED-UNPROBED (needs psl-4-2's build) |
| M4 | Name the external network, volume, Traefik and `WP_BASE_URL_FREE` | compose `:98-108`; `docker/README.md:24-30`; `site-config.ts:11` | PROPOSED-PROBED (TRUE) |
| M5 | Drop the worktree route; diff by commit | `.gitignore:55-56` (nested repos absent from a worktree) | PROPOSED-PROBED (TRUE) |
| M6 | Unlisted key → `decision: needed` | `site/.env` unreadable by rule | PROPOSED-UNPROBED (needs the real run) |
| L1 | Retitle psl-4-3; `requires_human_review: true` | `tasks/index.yaml:550`, `index.yaml:2` | PROPOSED-PROBED (TRUE) |
| L2 | Inventory §10; name `database-config-mode/` | `rg -n '^## 10'`; `git ls-files` (1 file) | PROPOSED-PROBED (TRUE) |
| L3 | Record the least-sure-sentence departure | `human-gate-pipeline.yaml` rule (h) text | PROPOSED-PROBED (TRUE) |
| L4 | Add `.vscode/x.json` and `npm-debug.log.1` probes | check-ignore → 0, 0 | PROPOSED-PROBED (TRUE) |
| L5 | `git -c core.excludesFile=/dev/null` | `.claude/settings.local.json`: default 0, neutralised 1 | PROPOSED-PROBED (TRUE) |
| L6 | Fail closed on an absent `FREEMIUS_PRO_SECRET_KEY` | `.env` unreadable by rule | PROPOSED-UNPROBED (needs the real run) |
| L7 | `unzip` via `execFile` or `node:zlib`; no dependency | `which unzip`; `assemble-release-mirror.mjs:243` | PROPOSED-PROBED (TRUE) |
| L8 | Absolute chapter paths | rule (i) "Chapter paths" bullet | PROPOSED-PROBED (TRUE) |
| L9 | State that the gate's clone holds the index README | index-only staging design (psl-4-1:75); README tracked from psl-4-1's commit | PROPOSED-PROBED (TRUE: mechanism) |
| L10 | Name `docker/free-site/nginx/worktrees/` | compose `:11`; not in `git ls-files docker/free-site`; the monorepo's copy is root-owned | PROPOSED-PROBED (TRUE) |
| L11 | `cut -d: -f1,2` in the psl-4-3 read | as H6 | PROPOSED-PROBED (TRUE) |

## Overall assessment

**Not ready to dispatch: it needs a revision round.** The design is sound and close: the template adaptation, lesson embedding, pipeline shapes, header-line consistency and the review spine are all good. But four High findings would each stop a real run:

- H1 stops psl-4-1's own gates.
- H8 is a guaranteed privacy hit.
- H9 is a guaranteed `!!` and count mismatch.
- H10 makes psl-4-4's evaluator and execute gate refuse to run.

H11 makes psl-4-3's README test instruction fail. H8 and H11 need maker decisions before psl-4-1 runs. The rest are prompt-text edits.

Open findings: **11 High, 6 Medium, 11 Low.**

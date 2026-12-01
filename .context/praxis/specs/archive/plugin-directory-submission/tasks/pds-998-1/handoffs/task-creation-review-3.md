# Delta re-review (round 3): Phase 998 task prompts, `pds-998-1` and `pds-998-review`

**Recommendation: APPROVE.** All 11 round-2 findings are resolved, none regressed, and every checked fact in the changed hunks is true. No High or Medium is open, only 4 new Lows.

Spec: `.context/praxis/specs/plugin-directory-submission` (SPEC). This was a read-only review of the round-2 diff (`scratchpad/r2.diff`) against the current files.
- No file was modified, and no build, test, Docker or browser command was run.
- For the root `.env` I ran only `git check-ignore` and a count (`rg -c '^VITE_GOOGLE_MAPS_KEY=' .env` → 1). Its value was never printed.

Abbreviations below. Line numbers refer to the current files.
- **G / E / D**: `pds-998-1/{generator,evaluator,documentation}/prompt.md`
- **R / HD / RF / RD**: `pds-998-review/review/{prompt,human-decision,review-fix}.md` and `pds-998-review/documentation/prompt.md`
- **M1y / M2y**: the two `manifest.yaml` files
- **TCR1 / TCR2**: the two `handoffs/task-creation-result.md` files

---

## A. Prior-finding verification

| ID | Status | Justification (file:line) |
|---|---|---|
| N1 (High) | RESOLVED | The citation is corrected in all four places: R:161, RD:43, M2y:14 and :17-18, TCR2:56. Each now says that about `project-plan.md:970` go-live flips the go-live and wp.org-submission tokens, that :749 is only an origin citation, and that the product-backlog token's owner is `follow-up.md` § Product backlog. Live check: B rows 13-15. `rg '749 and 970\|749,970\|flips them'` over both folders finds nothing. |
| N2 (Medium) | RESOLVED | R:20 now states that both guards are mandatory. R:75 adds the `check-package.mjs` exit-code header and `notes.check-package`. R:79-83 sets out: one exported pure function, the checker importing it (never a copy), an `error` result → exit 2 through `exitCodeFor` before the freshness rebuild, tests with explicit env objects, and the sanctioned boundary stated as "not scope creep". This matches M2y:9, G:100-103 and G:186. |
| N3 (Medium) | RESOLVED | The planned route is signalled in all four prompts. R:167 says to call the finding planned, with a sha check and no re-review. HD:24 says it is "expected and planned" and that REQUEST_CHANGES is the planned route. RF:27 says not to recommend a re-review, except after runtime or build source changes. RD:17 says the review records `passed` and no re-review is owed. Template compatibility is checked in C. |
| N4 (Low) | RESOLVED | G:158: guard tests pass an explicit env object, never `process.env`. The Vitest claim checks out (B rows 8-10). |
| N5 (Low) | RESOLVED | RD:45 describes the line by its content and gives both positions: 184 before the phases-row insert, 185 after it. |
| N6 (Low) | RESOLVED | E:41 names a non-ignored path inside the task's `handoffs/`. E:43 adds a redo-once-then-stop branch. E:46 and E:71 count Q0 in the "before" set as one class-(a) removal. Side effect: the stop branch skips the restore, see P1. |
| N7 (Low) | RESOLVED | G:145 and E:101 prove "without rebuilding" with `stat -c %Y …/dist/.vite/manifest.json`, and the path is right (B row 5). The extra "no `vite build` output" clause proves nothing, see P2. |
| N8 (Low) | RESOLVED | RF:22-25 re-proves all three env routes. RF:33 scopes a change confined to the checker to Appendix A steps 3-4 plus Vitest. Wording and coverage gaps are in P3 and P4. |
| N9 (Low) | RESOLVED | G:95: if a mirror of the list is found, the generator records it for the human and does not edit it, which is consistent with boundary G:191. `rg SOURCE_STATUS_PATHS scripts` confirms that no mirror exists today. |
| N10 (Low) | RESOLVED | R:161: "Disposition each with the base template's option (c), stated in the report …, without copying the token into a new session". This matches `phase-review.md:58`. |
| N11 (Low) | RESOLVED | HD:39 now reads "a screen that fails its own Appendix B criterion (missing stylesheet, utilities not applied on the config editor, console errors)", which matches R:178. |

**11 of 11 resolved. None unresolved, none regressed.**

---

## B. Live-tree fact check (changed hunks only)

| # | Task | Prompt file:line | Asserted fact | Check (command) | Result |
|---|---|---|---|---|---|
| 1 | 998-1 | E:41 | `.context/praxis/specs/plugin-directory-submission/tasks/pds-998-1/handoffs/q0-scratch.md` is "a tracked, non-ignored path" | `git check-ignore -v <path>` and `git check-ignore -v --no-index <path>`; `git status --porcelain -- …/tasks/`; `git log -- …/pds-final/manifest.yaml` | TRUE. Not ignored: both commands exit 1. "Tracked" holds once the task folder is committed: today `?? tasks/pds-998-1/` is untracked, but task folders are committed at creation by convention (`c0ac9950 [ce]: chore - Create task folders…`). The file itself is never tracked, but that does not matter: Tailwind skips only ignored files. |
| 2 | 998-1 | E:41 | Some `.context/` subtrees are gitignored | `rg -n context .gitignore` | TRUE (`.gitignore:45 .context/jobs/subjects/`) |
| 3 | 998-1 | E:41/43 | The old config scans `.context/` (no exclusion covers it) | `git show HEAD:src/index.css \| sed -n 1,17p` | TRUE. The only exclusions are the five `@source not` lines (`../site`, `../.claude`, `../docker`, `../system-design`, `../archive`). |
| 4 | 998-1 | E:46, E:71 | Q0 appears as one extra class-(a) removal in the "before" set | Reasoning: Q0 is in the old-config build (E:43), it is deleted before the Phase 1 builds (E:43), and the new config does not scan `.context` | TRUE |
| 5 | 998-1 | G:145, E:101 | `FREE/dist/.vite/manifest.json` is the build manifest path | `rg -n manifest vite.config.ts` (:81 `manifest: true`); `ls FREE/dist/.vite/`; `AssetLoader.php:15` | TRUE (the file exists; the plugin reads `dist/.vite/manifest.json`) |
| 6 | 998-1 | G:145, E:101 | A rebuild by `check:package` would change that manifest's mtime | `check-package.mjs:2-3` header; `:875` `execFileAsync('npm', ['run','build:free'], …)` | TRUE (the checker rebuilds `FREE/dist` in place) |
| 7 | 998-1 | G:145, E:101 | "the log has no `vite build` output" is evidence that no rebuild ran | `sed -n 868,890p scripts/check-package.mjs` | TRUE as a statement, but it proves nothing. The build's stdout is captured by `execFileAsync`, and only a failure tail is printed (:879-882). So a successful rebuild also leaves no `vite build` output (P2). |
| 8 | 998-1 | G:158 | Vitest injects the root `.env`'s `VITE_*` keys into `process.env` | `sed -n 13124,13140p node_modules/vitest/dist/chunks/cli-api.B7PN_QUv.js` (Vitest 4.0.18) | TRUE (`const { PROD, DEV, ...envs } = viteConfig.env; … for (const name in envs) process.env[name] ??= envs[name]` at :13133-13138) |
| 9 | 998-1 | G:158 | Vitest runs as `serve`, so a build-only `envDir: false` does not apply | `rg -n createServer cli-api.B7PN_QUv.js` (:9 import from `vite`; :9870 `await createServer(inlineConfig)`) | TRUE (Vite's `createServer` resolves config with command `serve`) |
| 10 | 998-1 | G:158 | The `.env` holds an unused ("stale") `VITE_GOOGLE_MAPS_KEY` | `rg -c '^VITE_GOOGLE_MAPS_KEY=' .env` → 1 (value not printed); `rg -uu -l VITE_GOOGLE_MAPS_KEY` outside `node_modules`, `dist` and `.env` | TRUE (the only hits are archived `.context` docs and review handoffs; `vite.config.ts:39` is the unrelated `__FEATURE_GROUP_GOOGLE_MAPS__`) |
| 11 | 998-1 | G:95 | Nothing else mirrors `SOURCE_STATUS_PATHS` | `rg -n SOURCE_STATUS_PATHS scripts` | TRUE (only `package-free.mjs` :100, :188, :353, :698) |
| 12 | 998-1 | M1y:16, TCR1:79 | Round-2 summary: 20 addressed, 19 cleanly; 1 High, 2 Medium, 8 Low; N4/N6/N7/N9 applied | Compare with `task-creation-review-2.md` § A/D and with the diff | TRUE |
| 13 | review | R:161, RD:43, M2y:14/17/18, TCR2:56 | About `project-plan.md:970`, go-live flips the go-live and future wp.org-submission tokens at session-033 by name | `sed -n 966,973p .context/praxis/specs/go-live/project-plan.md` | TRUE. :970 flips the wp.org-submission token, and the go-live token "if … still `(open)` because no earlier go-live task flipped it". The prompts leave that condition out, which does not matter (Observations). |
| 14 | review | same | About :749, the line only cites the go-live token as an origin | `sed -n 749p …` | TRUE ("Origin: … merged into plugin-directory-submission's session-033 go-live closure token") |
| 15 | review | same | The product-backlog token's owner is `follow-up.md` § Product backlog | `rg -n '^#' follow-up.md` (:75 `## Product backlog`); `session-033.md:124` (`→ product backlog (follow-up.md)`); `rg -n 'product.backlog' project-plan.md` | TRUE. Go-live mentions only P-2 as a backlog decision (:674), never the token. |
| 16 | review | R:161 | The base template's option (c) means "state in the report that it remains open and why" | `sed -n 52,62p phase-review.md` | TRUE (:58) |
| 17 | review | R:20, R:79 | `VITE_*` in the process environment reaches a build whatever `envDir` is | Carried from round-2 row 7 (Vite 7.3.6 `loadEnv` :9387-9417) | TRUE |
| 18 | review | R:81 | The checker's could-not-run shape is an `error` result → exit 2 through `exitCodeFor`, and the freshness rebuild follows | `check-package.mjs:5-10` header; `:875` rebuild; `errorResult` at :871/:882 | TRUE |
| 19 | review | R:83 | The sanctioned `check-package.mjs` boundary is the import, the could-not-run result and the header comment | G:186 | TRUE. G also allows "and its test", which R:82 covers separately. |
| 20 | review | R:75 | `notes.check-package` exists, and G requires a header clause and a notes clause for exit 2 | G:103, G:189; round-2 row 12 | TRUE |
| 21 | review | RF:33 | "Appendix A steps 3-4" are the two `check:package` runs | `sed -n 84,116p tasks/pds-review-full/review/prompt.md`; R:98 (Appendix A = those steps 1-12 verbatim) | TRUE (step 3 runs with `--allow-placeholder-urls`, step 4 without) |
| 22 | review | RF:33 | `scripts/check-package.mjs` is "the gate, not the artifact" | `unzip -Z1 build/section-editor-kit.zip \| rg -c 'check-package\|scripts/'` | TRUE (0 matches) |
| 23 | review | RF:33 | `npm run test -- --run` is the Vitest gate | Appendix A step 8 (pds-review-full prompt :105) | TRUE |
| 24 | review | RD:45 | The marketing-site citation is at `spec.md:184` and moves to :185 after a one-row insert under the phases table (:68-75) | `rg -n 'COORDINATION-NOTE \(open' spec.md progress/`; `sed -n 66,76p spec.md` | TRUE (7 lines today: :184, session-011:74, session-015:20, session-033:122-125) |
| 25 | review | RD:17 | The documentation template records `passed` for a successful REQUEST_CHANGES remediation | `rg -n task_status_intent documentation/review.md` | TRUE (:34-36, :110-112) |
| 26 | review | R:167, HD:24, RD:17 | A `.context`-only review-fix is verified with one `package:free` sha check | RF:35 | TRUE (consistent inside the task) |
| 27 | review | HD:24 | The remediation is "a two-prompt `.context` edit" | RF:27 | TRUE in substance (two prompts plus one record line in `tasks/pds-final/handoffs/task-creation-result.md`) |
| 28 | review | M2y:18, TCR2:61-69 | Round-2 fix summary (N1 in four places, N2, N3 in all four prompts, N5, N8, N10, N11) | Compare with the diff | TRUE |

**28 rows: 28 TRUE, 0 FALSE, 0 UNVERIFIABLE.**
- Row 1: "tracked" holds once the task folder is committed (today it is untracked).
- Row 7: the clause proves nothing (P2).
- Row 13: the go-live token flip is conditional, and the prompts omit the condition.

---

## C. New findings (changed hunks only)

### High
None.

### Medium
None.

### Low

- **P1. E:43's new "stop and report" branch skips the restore and the probe cleanup.**
  - E:43 now says: "If it still does not hit, stop and report". That sentence comes before step 5's "Delete the Q0 scratch file" and step 6's restore.
  - If the agent stops there, two things are left in the tree:
    - `src/index.css` is still HEAD's old shape (the generator's change survives only in the scratch copy);
    - `handoffs/q0-scratch.md` is still present, and the orchestrator might later commit it with the handoffs.
  - The branch is unlikely, because H1 established that the old config scans `.context`.
  - **Fix:** "…stop and report, after first restoring per step 6 and deleting the Q0 file (confirm both)."

- **P2. The "no `vite build` output" half of the new no-rebuild proof (G:145, E:101) proves nothing.**
  - `check-package.mjs:875` runs `build:free` through `execFileAsync` and captures stdout. Only a failure tail is printed (:879-882), so a successful rebuild leaves no `vite build` output either.
  - The mtime check alone carries the proof, and it is sound. The extra clause could make an agent think it has two independent proofs.
  - **Fix:** drop the log clause, or replace it with "the report shows the env-guard error and no `freshness` comparison result".

- **P3. RF:33 places the checker exception so that the next sentence reads as overruling it, and the exception's gate list is narrower than the template default.**
  - The new sentence ("A change confined to `scripts/check-package.mjs` … re-runs Appendix A steps 3-4 plus `npm run test -- --run` instead of the full set.") is followed directly by "So follow … option (a) only: re-run the full closure re-proof gate set … steps 1-12". Read in that order, the "So" seems to bring the full set back.
  - A checker fix almost always edits `scripts/check-package.test.ts` too. That file is type-checked (`tsconfig.node.json` includes `scripts/*.test.ts`, with `noUnusedLocals`) and linted (`eslint.config.js` covers `**/*.{ts,tsx}`). "Confined to `check-package.mjs`" is then literally false, so an agent either runs all 12 steps or skips type-check and lint.
  - The review-fix template's own Validation step (`review-fix.md:149-155`: type-check, lint, tests) lowers the risk of skipped gates.
  - **Fix:** move the sentence after the option-(a) sentence, and write: "A change confined to `scripts/check-package.mjs` and its test (the gate, not the artifact) instead re-runs Appendix A steps 3-4 plus `npm run type-check`, `npm run lint` and `npm run test -- --run`."

- **P4. RF:22-25's three env re-proofs miss the two proof details that N7 and round-1 M2 added to G and E.**
  - Nothing says to record `sha256sum …/dist/assets/*` right after a plain `build:free` and immediately before the `.env.local` probe. The earlier gates (`check:package`, `build:free`) rebuild `dist`, so a stale baseline is easy to pick up.
  - The "exits 2 without rebuilding" bullet has no manifest-mtime proof.
  - **Fix:** add "record the clean hashes immediately before the probe and compare with `diff`", and "prove no rebuild by the unchanged `stat -c %Y …/dist/.vite/manifest.json`", as G:141-145 do.

### Is the "planned Medium, no re-review" route consistent across the prompts and templates?

**Across the four prompts: consistent.**
- R:167: raise the Medium, mark it planned, verified by one sha check and later by pds-final's evaluator, no re-review.
- HD:24: tell the human that REQUEST_CHANGES is the planned route.
- RF:27: do not recommend a re-review for it; recommend one only after runtime or build source changes.
- RD:17: record `passed`, no re-review owed.
- The named-work path still creates `pds-998-re-review` (RF:29, HD:45), which is correct and separate.

**Against the templates: no harmful conflict.**
- `phase-review.md:223-233`: a non-empty numbered list means REQUEST_CHANGES. R accepts this and frames the result as planned.
- `review-fix.md:179-181` ("Recommend Re-Review") is unconditional but only advisory. `documentation/review.md:191` only says "usually yes for … non-trivial remediation".
- Nothing in either template, or in the praxis routes (`rg re-review` over `.frameworks/praxis/routes`), creates a re-review automatically. So the task-specific override is safe.
- `documentation/review.md:35` explicitly allows `passed` after a successful REQUEST_CHANGES remediation.

**Prompt vs manifest / task-creation-result contradictions: none found.**
- M2y:9 (guards), M2y:13 (closure rule), M2y:14 (citation), M2y:18 (round-2 summary) and TCR2:61-69 all match the edited prompts.
- M1y:16 and TCR1:79 match the edited G/E hunks.

### Observations (no action)

- **The go-live flip is conditional.** R:161 and RD:43 say go-live's plan "flips the go-live and future wp.org-submission tokens at session-033 by name". `:970` flips the go-live token only if no earlier go-live task has. The disposition (leave both open at session-033) does not depend on this.
- **"Do not re-carry" vs option (c).** RD:43's "Do not re-carry or supersede" uses "re-carry" to mean copying the token into a new session, while the report (per R:161) will cite option (c), which the template titles "Re-carry explicitly". RD's next sentences ("A re-carried copy in this session…"; "Record … that they remain open at session-033") make the meaning clear.
- **"Two-prompt" undercounts slightly.** HD:24 says "a two-prompt `.context` edit", but RF:27 also adds a record line to pds-final's task-creation-result. That is harmless for the human's decision.
- **`FREE/` in literal commands.** The new `stat -c %Y FREE/dist/.vite/manifest.json` commands use the "prose-only" `FREE/` abbreviation (G:7, E:27) inside a literal command, as earlier rounds already did (`sha256sum FREE/dist/assets/*`). An agent that pastes it literally gets `cannot stat` on both reads and has to expand the path.
- **The checker exception relies on a leftover artifact.** RF:33's exception relies on `build/section-editor-kit/` still being there from Appendix A step 2. `check:package` needs that artifact (`check-package.mjs:842`), and nothing between the review and review-fix removes `build/`.

---

## D. Overall

**Open findings:**
- Prior, unresolved or regressed: 0 (N1-N11 all resolved).
- New: High 0, Medium 0, Low 4 (P1-P4).
- Totals: **High 0, Medium 0, Low 4.**

**Recommendation: APPROVE.** By the stop rule, no High or Medium remains, so the review loop stops here.
- All round-2 findings are resolved, and every fact asserted in the changed hunks checks out against the live tree (28 of 28 TRUE).
- The planned-Medium route is consistent across all four `pds-998-review` prompts, with each manifest and task-creation-result, and with the phase-review, review-fix and documentation templates.
- The four Lows are optional one-sentence tightenings: E:43, G:145/E:101, RF:33 and RF:22-25.

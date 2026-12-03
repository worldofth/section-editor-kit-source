session_file: .context/praxis/specs/public-source-launch/progress/session-035.md
session_number: 35
format_followed: standard. The only generator handoff (generator-result-1.md) has a Deviations section reading "None.", so no `D{n}` line exists and deviation.md was not needed.
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates: null   # the task's diagrams array is empty; no diagram was evaluated

## Index read-back (quoted)

```
717:  - id: psl-5-2
722:    status: passed
728:    failure_count: 0
729:    last_failure_reason:
730:    diagrams: []
732:    deviations: []
3:current_phase: 5
4:next_task: psl-5-3
```
progress/index.yaml: `total_sessions: 35`, `last_session: 35`, entry 35 (type standard, file session-035.md, lessons_applied the three prescribed). `status` and `next_task` show the new values; `failure_count` unchanged at 0; `current_phase` stays 5.

## What landed

- Source links: marketing `src/config/urls.ts:44` `sourceRepoUrl`, `Footer.astro:55` anchor after Terms; docs new `src/config/urls.ts:6` `SOURCE_REPO_URL`, `Footer.astro:14` fourth link in the `sek-site-links` nav. Label `Source on GitHub`. Target `https://github.com/worldofth/section-editor-kit-source`, status 200 on 2026-12-01 (a repo URL, not the commit). Starlight has no `social` key, so the footer link is the only one.
- Redirects: new `public/_redirects` on both sites (two comment lines plus the host rule). The docs file holds only the host rule, because psl-5-1 added no slug lines (35 routes unchanged). `cmp public/_redirects dist/_redirects` exit 0 on both (re-run by this step). Landed but not live: the 301s are proven only on the hosts after psl-5-3.
- Plugin-link guard: marketing `built-output.test.ts` adds a literal `SOURCE_REPO_URL` and `.filter((href) => href !== SOURCE_REPO_URL)` after the unchanged regex filter; the exclusion is exactly the source URL by whole-`href` equality.
- Workflow: `purge-form-submissions.yml` `actions/checkout@v4` to `@v5` and `actions/setup-node@v4` to `@v5` (diff touches only those two lines). Inputs checked: `node-version-file: .nvmrc` (exists in v5); checkout passes no `with:`; both v5 actions run on `node24`.
- Analytics and privacy: a source-link click fires `outbound_plugin_click` (any github.com anchor); no analytics or privacy change (maker decision 2026-12-01); wording judgement carried to psl-5-review.
- Tests: new `dist/_redirects` and footer-link blocks on both sites (marketing 10 of 10 pages, docs 36 of 36); docs `FOOTER_HREFS` scoped to the footer nav. Evaluator mutants: 14 run, 14 tripped (M1 to M7 marketing, D1 to D7 docs; M4 re-run once). Generator's own 14 also tripped.
- Gates (generator and evaluator agree): marketing type-check 0, test 6 files / 148 tests, build 0; docs type-check 0, test 6 files / 181 tests, build 0; `check:prefix -- --include-docs` `clean: 0 hits (1159 files scanned, 64 binary skipped)` exit 0; kit ZIP sha256 equal (`28fd5c40...2b2041`). Evaluator verdict pass, iteration 1.

## Assumption Log audit (Step 3a)

Command: `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md`. Result: `88:### Assumption Validation Log` (one match), so the step applies; the log audited is public-source-launch's own. No row validates here and no row is edited (no `spec.md` diff, none claimed).

## Coordination notes (Step 3d)

Inbound sweep: `rg -n '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-5-2\]' .context/praxis/specs/public-source-launch/progress`. 4 hits, all flipped to `(closed: psl-5-2)`, bodies unchanged:
- closed: session-032.md:58 `[psl-4-4 → psl-5-2]`
- closed: session-033.md:122 `[psl-4-4 → psl-5-2]`
- closed: session-034.md:132 `[psl-4-4 → psl-5-2]`
- closed: session-034.md:142 `[psl-5-1 → psl-5-2]`

State-prefix count `rg -n '^COORDINATION-NOTE \(closed: psl-5-2' progress` reads 4 in session-032/033/034 (equal to the 4 copies flipped) plus 2 summary closed tokens in session-035, 6 over all of `progress/`; zero copies still read open in the anchored per-owner sweep (the only `→ psl-5-2` open count is 0).

Evidence re-read against the landed diff for `[psl-4-4 → psl-5-2]` (named item: both sites link the repo URL): marketing `src/config/urls.ts:44` and docs `src/config/urls.ts:6` both hold exactly `https://github.com/worldofth/section-editor-kit-source` (rg output); the anchors are at marketing `Footer.astro:55` and docs `Footer.astro:14`; the repo answered 200 (generator and evaluator). For `[psl-5-1 → psl-5-2]` (gate 3 reads `clean: 0 hits`, exit 0): generator gate 3 and evaluator check:prefix row both read it; docs-site HEAD `f03fef3` holds psl-5-1's commit.

Emitted from `For <task-id>:` lines: `[psl-5-2 → psl-5-3]` (deploy, live 301 proof, footer needle) and `[psl-5-2 → psl-5-review]` (analytics breadth and privacy wording at `privacy.astro:59` and `:71`). The evaluator's `For psl-5-3` and `For psl-5-review` lines and the generator's coordination notes restate the same two items, so each is emitted once.

Re-carried to later owners, each citing its newest token (session-034.md): 3 to psl-6-5 (:133, :134, :135), 5 to psl-6-4 (:136 to :140), 1 maker render owed (:141), 1 to psl-5-3 (:143), 2 to psl-5-review (:144, :145). Total open: 2 new + 12 re-carried = 14.

Self-grep: `rg -n '^COORDINATION-NOTE \(open\)' .context/praxis/specs/public-source-launch/progress/session-035.md` printed 14 lines (lines 55, 56, 60 to 71); `rg -c` reads 14, equal to the carried set.

## Lessons applied (set in the session and the progress index)

- `verify-framework-specifics-against-installed-source`: generator read Starlight `SocialIcons.astro` (`config.social || []`) and each v5 `action.yml` (`runs.using`, `node-version-file`); evaluator re-fetched both (evaluator-result-1.md Phase 2, Workflow).
- `one-mutant-per-asserted-attribute`: 14 mutants, one per attribute, each exit 1 with its assertion quoted (generator "Mutants"; evaluator Phase 3 table).
- `nested-repo-extraction-inheritance-breaks`: every search and git command named `marketing-site` or `docs-site` explicitly; `check:prefix` ran from the root for the docs stratum (generator "Lessons applied").

## Commit messages and staging lists

Co-Authored-By stays the literal `{orchestrator will substitute}` in all three. Author check by domain only: `git -C marketing-site log -3 --format=%ae | rg -c 'users\.noreply\.github\.com$'` printed 3, and the same for docs-site printed 3 (the recent commits carry the maker's GitHub noreply address; no address printed). The orchestrator re-checks the new commit's author the same way.

### marketing-site (nested repo; `git -C marketing-site add ...`)

```
[psl-5-2]: feat - Link the source repo, redirect the platform host, bump purge actions to v5

Footer now links the public source repository (Source on GitHub) through a new
sourceRepoUrl constant in src/config/urls.ts. A new public/_redirects sends
https://sek-marketing-site.netlify.app/* to the custom domain with a 301 (go-live
follow-up L-1); it is landed here and proven live only after the deploy. The purge
workflow moves actions/checkout and actions/setup-node to v5. The built-output
test asserts the footer link on every page, the first redirect rule line, and
keeps the plugin-link guard while excluding exactly the source URL.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```
Staging (from `git -C marketing-site status --porcelain`): `.github/workflows/purge-form-submissions.yml`, `src/components/sections/Footer.astro`, `src/config/urls.ts`, `src/lib/__checks__/built-output.test.ts`, `public/_redirects` (new).

### docs-site (nested repo; `git -C docs-site add ...`)

```
[psl-5-2]: feat - Link the source repo and redirect the platform host

The footer's site nav gains a Source on GitHub link to the public source
repository, read from a new src/config/urls.ts. A new public/_redirects sends
https://sek-docs-site.netlify.app/* to the docs domain with a 301 (go-live
follow-up L-1); it holds only the host rule because no slug changed in psl-5-1,
and it is proven live only after the deploy. The built-output test asserts the
footer link on every page and the first redirect rule line, and the footer
href check is now scoped to the footer nav.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```
Staging (from `git -C docs-site status --porcelain`): `src/components/Footer.astro`, `src/lib/__checks__/built-output.test.ts`, `public/_redirects` (new), `src/config/urls.ts` (new).

### Monorepo

```
[psl-5-2]: chore - Record the source links and L-1

Records psl-5-2: both sites link the public source repository from the footer,
carry the *.netlify.app 301 rule (landed, not yet live), and the purge workflow
is on actions v5. The generator and evaluator handoffs, the documentation
result and session 35 are added; the source-URL note from psl-4-4 and the
check:prefix note from psl-5-1 are closed in place; psl-5-3 is next.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```
Staging (confirmed against `git status --porcelain` excluding `build/` and `test-results/`; the whole `handoffs/` directory covers `index.yaml`, generator, evaluator and documentation results and every process reflection):
- `.context/praxis/specs/public-source-launch/tasks/psl-5-2/handoffs/` (whole directory)
- `.context/praxis/specs/public-source-launch/tasks/index.yaml`
- `.context/praxis/specs/public-source-launch/progress/index.yaml`
- `.context/praxis/specs/public-source-launch/progress/session-035.md` (new)
- `.context/praxis/specs/public-source-launch/progress/session-032.md`, `session-033.md`, `session-034.md` (note flips)

## For psl-5-3

Commit subjects: marketing-site `[psl-5-2]: feat - Link the source repo, redirect the platform host, bump purge actions to v5`; docs-site `[psl-5-2]: feat - Link the source repo and redirect the platform host`.

| Site | LIVE_CHECK_PATH | LIVE_CHECK_NEEDLE |
|---|---|---|
| marketing (`https://www.sectioneditorkit.com`) | `/` | `https://github.com/worldofth/section-editor-kit-source` |
| docs (`https://docs.sectioneditorkit.com`) | `/` | `https://github.com/worldofth/section-editor-kit-source` |

Heads before this task's commits: `mkt_head_before` 6739371, `docs_head_before` f03fef3.

Redirect rule lines (each file's only rule line, first in its file):
- marketing: `https://sek-marketing-site.netlify.app/* https://www.sectioneditorkit.com/:splat 301!`
- docs: `https://sek-docs-site.netlify.app/* https://docs.sectioneditorkit.com/:splat 301!`

Both commits land on their repo's local `main`, ahead of `origin/main`, on top of earlier unpushed commits (`git -C <site> log --oneline origin/main..main`, read now, before this task's commits):
- marketing-site: `6739371 [psl-2-6]: chore - Rebuild starter-kit ZIP for the sekeditor rename`, `63b529e [gl-review-full]: test - Assert the AWS purposes clause in privacy test`.
- docs-site: `f03fef3 [psl-5-1]: docs - Rename the documented API to sekeditor and refresh the field reference`, `4854cb1 [psl-3-5]: docs - Add the 1.0.1 changelog entry`, `a80ed71 [psl-2-5]: chore - Rename admin page slugs in screenshot manifest`.

The 301s are proven only on the hosts after the deploy. Deploy both repos' `main` (a push is the orchestrator's or maker's act, not this step's), then run Block B's precondition script against the live hosts. The purge workflow on `@v5` runs on GitHub's schedule after the push.

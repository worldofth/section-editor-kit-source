decision: approve
readme_copy: approve
docker_exit: 0
readme_docker_steps: npm ci=0 npm run build:free=0 env-copy=0 make up SITE=free=0 make composer SITE=free install=0 make composer-theme SITE=free install=0 make test-setup SITE=free=0 sage theme: npm ci=0 sage theme: npm run build=0 core-install=skipped make permalinks SITE=free=0 theme activate sage=0 plugin activate=0 make isAccessible SITE=free=0 make test SITE=free=0 npx playwright install chromium=0 npx playwright test --project=spot-check-free=0
phpunit: no OK line | Tests: 942, Assertions: 8403, Skipped: 1 | Premium test directory not found — skipping premium suite
spot_check_free: passed=25 failed=0 skipped=2 flaky=0 setup_free_lines=1
restored_dev_site: make up exit=0; make isAccessible exit=0; https://free.sek.dev.tom-hopkins.com/ http=200 (orchestrator re-check: make isAccessible SITE=free exit 0 "OK: … returned HTTP 200"; curl -k 200; active theme starterkit-classic, as before the run)
worktrees_dirs: none (both root-owned directories were empty and were removed with their parent, /tmp/psl-4-3-gate.1e8wnP)
routing: documentation

# psl-4-3 maker-review result (iteration 1)

Gate run in the main thread on 2026-12-01. The preflight found `evaluator-result-1.md` at `verdict: pass`. This is the first opening of the gate, with no earlier `maker-review-result`.

## Part 1: the README copy

The orchestrator showed `release-source/README.md` to the maker in full. It then showed seven least-sure sentences, merging the generator's list, the evaluator's list and one more of its own: the L9 "about a year", where the first commit is 2026-01-26. Finally it listed the README's commitments about later work:
- L26, re-publishing as one snapshot commit;
- L37, "At the first snapshot", which assumes psl-4-4 pushes it as the first commit;
- the source repo's URL is deliberately not named;
- no Phase 5 or 6 claims.

The maker's words, verbatim:

> 1 happy with about a year
> 5 sure 200 sounds good
> 6 sure
> 7 sure

Recorded as `approve`, with the README unchanged. On item 5, "200" was read as a slip for the README's existing "about 2,000", because the count is 1,964. The orchestrator stated this reading to the maker before it acted. Items 2 to 4 were technical claims left for Part 2 to settle. The maker did not rule on them, so each is carried below as a `COORDINATION-NOTE (open)`, with what Part 2 showed.

## Part 2: the free-only Docker proof

1. **Export clone.** The first `npm run export:source -- --dry-run --keep-stage > build/export-source/gate-export.log 2>&1` exited 2 with `[export-source] FAILED: reproducibility: the reference download answered HTTP 618`. The privacy gate (every source `=0`) and ignore parity (`probes 26; all as expected`) had already passed in that run. That run's stage and clone dirs were removed after a `realpath` check. The immediate retry exited 0:
   - `files: 18433`
   - `reference_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842; equals manifest: yes`
   - `dist_equal: yes`
   - `stage_dir: /tmp/export-source-k7tSx0`

   The stage was then cloned to `/tmp/psl-4-3-gate.1e8wnP/clone`.
2. **The run.** The orchestrator ran it, not the maker (D1 below), as the one-line fence the prompt prescribes, unrewritten: `bash …/psl-4-3/handoffs/free-stack.sh /tmp/psl-4-3-gate.1e8wnP/clone > /data/projects/wp-component-editor/build/export-source/free-stack.log 2>&1; echo "exit=$?"`. It printed `exit=0`.
3. **Log lines,** verbatim from `build/export-source/free-stack.log`. They are the four header lines above, plus `overall: 0`, `removed the two env copies from the clone` and `restored the active theme to starterkit-classic (exit 0)`.
4. **PHPUnit.** The script's `phpunit:` line says "no OK line" because it looks for a plain `OK (` line. The step log `free-stack-logs/make-test.log:42-43` reads `OK, but incomplete, skipped, or risky tests!` and `Tests: 942, Assertions: 8403, Skipped: 1.`, followed by the premium-suite skip line. PHPUnit is green, and the script's parser misses PHPUnit's skipped-tests OK variant (for psl-4-review).
5. **Judgement.**
   - Every README Docker step ran as written and exited 0. `core install` was skipped by design because the dev database is reused.
   - PHPUnit is green.
   - `spot-check-free` is green: 25 passed, 0 failed, and the 2 designed skips were recorded as found.
   - The dev site is restored.

   No README step needed changing.
6. **Cleanup.** The orchestrator checked that each directory resolved under `/tmp`, then removed `/tmp/export-source-k7tSx0`, `/tmp/export-source-clone-WLDACT` and `/tmp/psl-4-3-gate.1e8wnP`. Before removal, `find` showed the two root-owned directories, `wp-component-editor-worktrees` beside the clone and `docker/free-site/nginx/worktrees` inside it. Both were empty, so their removal with the writable parent succeeded, and none is left.

## Decision

`approve`. Part 1 is approved and Part 2 passed. Routing: documentation.

## Deviations

- **D1.** The orchestrator ran `free-stack.sh` instead of the maker. The gate prompt says the maker runs the one-line fence, but the maker's standing instruction says otherwise: run maker-run scripts yourself first, and hand off only when a permission check blocks it (memory `feedback-maker-run-scripts-as-files`). No check blocked it. The fence ran exactly as written and was not rewritten, and the maker was told before it ran.
  - pre_approved: true
  - budget_counted: false

## Carry-forwards

- For psl-4-4: the README line 37 count ("about 2,000 references … 37 excluded paths") stands as approved. Refresh it only if the first push's dangling-link report moves far from 1,964 / 37.
- For psl-4-review: `free-stack.sh`'s `phpunit:` parser looks only for `OK (`, so it prints "no OK line" on PHPUnit's green `OK, but incomplete, skipped, or risky tests!` summary.
- For psl-4-review: the first gate dry run failed closed on `reproducibility: the reference download answered HTTP 618`. That is a non-standard status from the release-asset download (redirect chain), and the immediate retry passed. Failing closed is correct. The review may judge whether one bounded retry, or a clearer message, is worth adding.

COORDINATION-NOTE (open): [psl-4-3 maker-review → psl-4-review] README L106 (the Sage theme needs built assets for the Playwright tests). The maker did not rule on it. Part 2 ran the host build and `spot-check-free` passed, so the instruction works as written. Whether the build is required, rather than merely sufficient, was not tested, because no run was made without it.

COORDINATION-NOTE (open): [psl-4-3 maker-review → psl-4-review] README L76 (changing the `certresolver` label is enough on another Traefik). The maker did not rule on it. It is unproven by Part 2, which used this host's existing `traefik` network, `shared_composer_cache` volume, proxy and certificate resolver (free-stack.sh stated limit 2).

COORDINATION-NOTE (open): [psl-4-3 maker-review → psl-4-review] README L93 (the `site/.env` instructions: `DB_HOST=mysql`, `DB_USER=root`, `DB_PASSWORD` equal to `MYSQL_ROOT_PASSWORD`). The maker did not rule on it. It is unproven by Part 2, which copied the monorepo's own env files (free-stack.sh stated limit 3). It was derived from the compose file and Bedrock's config.

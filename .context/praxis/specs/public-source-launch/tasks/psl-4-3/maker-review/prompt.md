# Gate: psl-4-3 `maker-review` — README copy approval and the free-only Docker proof (main thread, `type: human`)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

The orchestrator runs this gate in the main conversation thread, never through a subagent. It follows `.context/praxis/templates/base/human-gate-pipeline.yaml` (read rules (a) to (d), (f), (h) and the "Maker-run fences" bullet of (i)). It has two parts, in this order: the maker approves the public README's copy (rule (h), the copy-approval variant), then the maker runs the free Docker stack from an export clone, following the README, with `handoffs/free-stack.sh`. Ask inline as plain text, never with a question-picker tool.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/public-source-launch`.

## 1. Preflight

- The newest `handoffs/evaluator-result-<n>.md` has `verdict: pass`. If not, present its findings and record `revise` (back to the generator) or `abort` on the maker's word.
- If a `maker-review-result-<n>.md` exists, this is a re-opened gate after a revise round: read it and show what changed since.

## 2. Part 1: the README copy

Show the maker `release-source/README.md` **in full** (no ellipsis), then the least-sure sentences (the generator's list and the evaluator's, merged; human-gate rule (h) names the generator's, and the evaluator adds its own), then every commitment the README makes about later work (the source repo URL, which does not exist until psl-4-4; the re-export at closure; anything it says Phase 5 or 6 will do). Ask:

> Reply `approve` for the README as written, `revise: <changes>` for the generator to apply exactly those, or `abort: <reason>`.

A question about the README the maker does not rule on becomes a `COORDINATION-NOTE (open)` to psl-4-review in the record.

## 3. Part 2: the free-only Docker proof (only after Part 1 is `approve`)

Announce, before anything runs: the script recreates the monorepo's `sek-free` containers on the clone's tree (same project name and named volumes, so the dev database is reused) until its trap restores them; Docker creates two root-owned directories, `wp-component-editor-worktrees` beside the clone (left behind) and `docker/free-site/nginx/worktrees/` inside it (deleted with the clone); the run relies on the host's `traefik` network, `shared_composer_cache` volume and HTTPS proxy, so it cannot prove the README's instructions for creating them; the script copies the monorepo's untracked `docker/free-site/.env` and `site/.env` into the clone with `cp` and removes them on exit; it runs `make test SITE=free` and one Playwright process; and the dev site is unavailable while it runs.

1. Make the clone (orchestrator, read-only to the monorepo): `npm run export:source -- --dry-run --keep-stage > build/export-source/gate-export.log 2>&1; echo "exit=$?"` (exit 0), then `git clone -q <stage_dir> <a new mktemp -d path>/clone`. The clone's path is `<EXPORT_CLONE>`. The stage is read from the index, so the clone carries the committed `release-source/README.md` (psl-4-1's placeholder), not this task's uncommitted README; the maker follows the working-tree `release-source/README.md`'s Docker instructions, which `free-stack.sh` encodes (round 1 L9).
2. Write the one line for the maker (lesson `maker-run-fences-keep-their-guards`): `bash /data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack.sh <EXPORT_CLONE> > /data/projects/wp-component-editor/build/export-source/free-stack.log 2>&1; echo "exit=$?"` with `<EXPORT_CLONE>` substituted. Never rewrite the script into an `&&` chain; a maker-requested change to its commands is a `D{n}`. The log lives under the gitignored `build/` (rule (f) of the irreversible pipeline: never `/tmp` for a gate's logs).
3. When the maker reports the exit, read the log (Read tool) and quote its `readme_docker_steps:`, `phpunit:`, `spot_check_free:` and `restored_dev_site:` lines verbatim. Confirm the dev site is back yourself: `make isAccessible SITE=free`, and `curl -k -sS -o /dev/null -w '%{http_code}\n' "https://$(jq -r '.wordpress.free.domain' .context/praxis/config/commands.json)/"` (the domain value, `free.sek.dev.tom-hopkins.com` at task creation; `-k` because the dev site's certificate expired on 2026-10-13, as the Makefile's `isAccessible` uses `-sk`; expect `200`).
4. Judge it: every README Docker step ran as written (a step the maker had to change is a README defect: `revise` with that change, or a `D{n}` if the maker accepts it as a departure); PHPUnit green; `spot-check-free` green (designed skips recorded as found); the dev site restored. A failure caused by the export (a missing file) is a finding for psl-4-review and a `revise` only if this task's text is wrong.

Delete the stage and clone directories afterwards (`realpath` under `/tmp`), which removes the in-clone `docker/free-site/nginx/worktrees/` with it (if `rm` fails with EACCES, record it and leave it); leave `wp-component-editor-worktrees` beside the clone and record its path.

## 4. The decision and the record

- `approve`: Part 1 approved and Part 2 passed. Routing: documentation.
- `revise: <changes>`: routing: generator (not counted as a failure, rule (b)); the evaluator re-runs and the gate re-opens.
- `abort: <reason>`: routing: documentation with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-4-3 aborted at maker-review: <reason>" }`.

Write `handoffs/maker-review-result-<n>.md` with the Write tool. Start it with these bare lines (no fence, no heading above them):

decision: <approve|revise|abort>
readme_copy: <approve|revise: …>
docker_exit: <n | not run: reason>
readme_docker_steps: <as the log printed>
phpunit: <as the log printed>
spot_check_free: <as the log printed>
restored_dev_site: <status; isAccessible exit>
worktrees_dirs: <paths left behind | none>
routing: <documentation|generator>

Then the maker's words for each part, the log lines quoted verbatim, `## Deviations` (each `D{n}` with `pre_approved: true`, `budget_counted: false`, or "None."), and `## Carry-forwards` (`For psl-4-4:`, `For psl-4-review:` lines, and the `COORDINATION-NOTE (open)` for any unruled README question). Register it in `handoffs/index.yaml` (step `maker-review`).

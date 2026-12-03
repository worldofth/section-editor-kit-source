# Verifier: psl-6-5 — The closure re-export, published (read-only, plus a disposable clone)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the read-only verifier after the irreversible run. The maker followed `operations/publish-source.md` Blocks A to F and pushed the second snapshot commit to `worldofth/section-editor-kit-source`, and the orchestrator recorded it in `handoffs/execute-result-<n>.md`. You confirm from public, unauthenticated surfaces that what is published is exactly the rehearsed snapshot on top of the first one, that it carries no secret or personal value the export's scan knows and no unread new webmail-holding file, that nothing excluded reached it, and that it carries this spec's Phase 1 to 6 records. **You fix nothing and there is no generator to send work back to** (`.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (g)).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. This task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-6-5/`. Write each multi-line block below to a scratch file outside the repo with the Write tool and run it with `bash <file>`. Quote every output verbatim. Every downloaded body goes to a file before anything reads it (lesson `pipefail-early-exit-reader`), and every expectation about GitHub's behaviour is checked against the served response (lesson `live-checks-read-served-bytes`).

Read first: the newest `handoffs/execute-result-<n>.md` in full (its header lines are your expected values), the newest `handoffs/evaluator-result-<n>.md` header lines (the rehearsal reference; if the execute record says it re-rehearsed, its values win), `/data/projects/wp-component-editor/operations/publish-source.md` Block F and `## Reference: Re-export`, `scripts/export-source.mjs`'s header (its read-only `--privacy-scan <dir>` mode), and psl-4-4's newest verify-result (the first snapshot's published tree). This adapts `.context/praxis/templates/evaluator/prompt.md` (error capture, verdict rules, process reflection, output format); its mechanical and browser phases are replaced by the phases below.

## Git, state and secret discipline

Read-only git against the monorepo, the nested repos and the maker's source working copy. Your only write-capable git command is `git clone` **from** the public repo **into** a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath` (lesson `agent-git-discipline`, fenced exception); delete it afterwards. Never push, never use `gh` or a token; the unauthenticated API allows 60 requests an hour and this prompt uses fewer than ten. Never run a command in `<SOURCE_WC>` other than read-only `git -C` reads. Never read or print the root `.env` or `site/.env`: the privacy re-scan reads its values in process. Never print a webmail match, address or domain: paths and counts only.

## Phase 1: The record is complete

A table, `field | value | check | result`:

- `decision` is `execute` and `routing` is `verify`, else `verdict: iterate (mis-dispatch)` as the only finding (not counted).
- `irreversible_done` reads `E`; `blocks_done` lists `publish-source` A to F; `pre_gate_commit` reads `none (…)`, or names a commit with a re-rehearsal recorded in `reference`.
- `compare_b` and `compare_d` read `match`, and their values equal the reference lines; `b_added_read` and `webmail_guard` record the maker's reads; `c_branch` reads `existing working copy` and `c_head_equals_origin` `yes`; `c_unrun_decision` reads `keep C` or `clear C` with the maker's words quoted (a missing line is an `iterate` routed to execute).
- `d_values`' `HEAD^{tree}` equals `rehearsal_git_tree`, its `HEAD^` equals `rehearsal_start_commit`, its commit count is 2; `source_commit` and `e_remote_main` are equal; `commit_verified` recorded.
- The prose has `## Comparisons`, `## Chapter corrections`, `## Deviations` and `## Carry-forwards`, and quotes each block's Pass output in a fenced block.

A missing record item is an `iterate` finding (routed `next_step: execute`).

## Phase 2: The repo, from the public API and git

```
T="$(mktemp -d)"
api=https://api.github.com/repos/worldofth/section-editor-kit-source
code="$(curl -sS -o "$T/repo.json" -w '%{http_code}' "$api")"; echo "--- repo status: $code"
jq '{private, visibility, default_branch, has_issues, has_wiki, has_projects, has_discussions, homepage, license: .license.spdx_id}' "$T/repo.json"
code="$(curl -sS -o "$T/commits.json" -w '%{http_code}' "$api/commits?sha=main&per_page=5")"; echo "--- commits status: $code; count: $(jq length "$T/commits.json")"
jq -r '.[] | "\(.sha) parents=\(.parents | map(.sha) | join(",")) verified=\(.commit.verification.verified) reason=\(.commit.verification.reason)"' "$T/commits.json"
jq -r '.[] | .commit.author.email, .commit.committer.email' "$T/commits.json" > "$T/emails.txt"
rg -vc 'users\.noreply\.github\.com$' "$T/emails.txt" > "$T/nonnoreply.txt" || true
echo "non-noreply author or committer emails: $(cat "$T/nonnoreply.txt")"
GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > "$T/ls-remote.txt"; echo "ls-remote exit=$?"; cat "$T/ls-remote.txt"
rm -rf "$T"
```

Judge it: the repo answers `200`, `private` false, issues, wiki, projects and discussions as psl-4-4 recorded them; exactly two commits on `main`, the newest equal to `e_remote_main` with one parent equal to `rehearsal_start_commit` (`b0365395…`), the older one parentless; every email a noreply address (the count prints nothing or `0`; never print an address); `verified` recorded as found for both (expected `true`); `ls-remote` lists `HEAD` and `refs/heads/main` at the new commit and nothing else (no tags).

## Phase 3: A fresh clone, against the rehearsal and the first snapshot

```
T="$(mktemp -d)"
case "$(realpath "$T")" in /data/projects/wp-component-editor|/data/projects/wp-component-editor/*) echo "scratch is inside the repo"; exit 1 ;; esac
GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit-source.git "$T/clone"
echo "clone head: $(git -C "$T/clone" rev-parse HEAD)"
echo "clone tree: $(git -C "$T/clone" rev-parse 'HEAD^{tree}')"
echo "parent tree: $(git -C "$T/clone" rev-parse 'HEAD^^{tree}')"
echo "clone commits: $(git -C "$T/clone" rev-list --count HEAD)"
git -C "$T/clone" ls-files -s > "$T/ls.txt"; echo "tracked: $(wc -l < "$T/ls.txt")"
rg -c '^100755 ' "$T/ls.txt" > "$T/execs.txt" || true; echo "executables: $(cat "$T/execs.txt")"
git -C "$T/clone" diff --no-renames --name-status HEAD^ HEAD > "$T/changes.txt"
for k in A D M; do rg -c "^$k\s" "$T/changes.txt" > "$T/k.txt" || echo 0 > "$T/k.txt"; echo "changes $k: $(cat "$T/k.txt")"; done
git -C "$T/clone" log --format='%ae%n%ce' > "$T/emails.txt"; rg -vc 'users\.noreply\.github\.com$' "$T/emails.txt" > "$T/nn.txt" || true; echo "clone non-noreply emails: $(cat "$T/nn.txt")"
for p in README.md LICENSE THIRD-PARTY.md docs-site/package.json marketing-site/package.json .context/praxis/specs/public-source-launch/follow-up.md .context/praxis/specs/public-source-launch/reviews/phase-5-review.md; do if [ -f "$T/clone/$p" ]; then echo "present: $p"; else echo "MISSING: $p"; fi; done
for p in pro operations .context/jobs .frameworks/jobs .claude/skills/jobs plans/jobs site/web/app/plugins/section-editor-kit-pro docker/premium-site release-source scripts/export-source.mjs; do if [ -e "$T/clone/$p" ]; then echo "FORBIDDEN PRESENT: $p"; else echo "absent: $p"; fi; done
find "$T/clone" -path "$T/clone/.git" -prune -o \( -name .env -o -name '.env.*' \) -print > "$T/env.txt"; echo "env-named files:"; cat "$T/env.txt"
echo "clone dir: $T/clone"
```

Keep `$T` for Phases 4 and 5 (delete it at the end of Phase 5). Judge it: the clone's head equals `e_remote_main`; its tree equals `rehearsal_git_tree` (and the execute record's `d_values`); the parent's tree equals psl-4-4's published tree (`a1efd763…`); two commits; tracked equals `rehearsal_tracked`; executables equal `rehearsal_executables`; the `A`, `D` and `M` counts equal `rehearsal_added`, `rehearsal_removed` and `rehearsal_modified`; no non-noreply email; every required file present; every forbidden path absent; every `.env`-named file a tracked `*.example`, named and judged.

**This spec's records** (acceptance criterion "The closure re-export ran and carries this spec's records", judged on the Phase 1 to 6 records by plan P7). In the clone: every task folder `tasks/psl-1-1/` to `tasks/psl-6-4/` listed in `tasks/index.yaml` with a `passed` status exists with its `handoffs/documentation-result-*.md`; `progress/` holds every session file named in `progress/index.yaml` up to psl-6-4's session; `follow-up.md` is present and byte-equal to the monorepo's copy at the exported commit (`git show <head>:.context/praxis/specs/public-source-launch/follow-up.md | cmp - "$T/clone/.context/praxis/specs/public-source-launch/follow-up.md"`, with `<head>` the execute record's `head:` line, never `HEAD`, which later record commits move). By design, this task's result files after its task-creation commit (`generator-result-*`, `evaluator-result-*`, `execute-result-*`) and the later records (psl-6-review, psl-review-full, psl-final) are absent: they ride the successor spec's re-export (D15, P7). The one exception is an `execute-result-<n>.md` (and the `handoffs/index.yaml` entry) that a recorded `blocked` stop committed before the resumed, re-rehearsed run: it is present by the execute step's own routing, and the table names it (`git -C /data/projects/wp-component-editor ls-files .context/praxis/specs/public-source-launch/tasks/psl-6-5/handoffs/` at `<head>` shows which). Record each as a table `record | expected | found`.

**The README.** `README.md` links both sites (`https://www.sectioneditorkit.com`, `https://docs.sectioneditorkit.com`) and the mirror (`https://github.com/worldofth/section-editor-kit`) (spec Requirements, the README bullet); each link's first and final status (`curl -sS -o /dev/null -w '%{http_code}'`, then with `-L`) is recorded, final `200`. Both sites' "Source on GitHub" footer link (`https://github.com/worldofth/section-editor-kit-source`) answers `200`.

## Phase 4: The privacy re-scan and the webmail-file guard over the clone

Run `npm run export:source -- --privacy-scan "$T/clone" > <scratch log> 2>&1; echo "exit=$?"` (the read-only directory mode: the same value sources and fail-closed rules as the export, values read in process, key names and counts printed). Expected: exit 0, zero hits for every key. Exit 2 (could not run) is an `iterate` routed to execute, naming the key it reports.

**The webmail-file guard** (maker decision at task creation, 2026-12-02): list the files in the clone's `HEAD` holding a webmail-shaped address (`rg -l --hidden -uu -g '!.git' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' "$T/clone"`, prefix stripped, sorted) and in its parent (`mkdir -p "$T/parent"; git -C "$T/clone" archive HEAD^ | tar -x -C "$T/parent"`, then the same sweep), and print `comm -13` of the two: paths only. For files in both, compare each file's matching-line count (`{ rg -c <the same pattern> <file> || true; }`) and print `path parent-count head-count` for every count that rose. The new-file list equals the evaluator's `webmail_new_files` and the risen list its `webmail_risen_files`, and the execute record's `webmail_guard` line says the maker read each one. A new file the record does not name is a `fail` routed `stop-no-commit` only if it is in this task's folder; in the published clone it is a defect in the published snapshot (Verdict rules). The parent's count equals `rehearsal_webmail`'s published count.

## Phase 5: The shape sweep

Over the clone and this task's folder (self-match-proof patterns, control built at run time); run it before deleting `$T`:

```
C="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n-----BEGIN OPENSSH %s KEY-----\nsk%s\nsomeone%sgmail.com\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' 'PRIVATE' '_live_PLANTEDcontrol0001' '@' > "$C/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' -e 'sk[_]live_' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' "$C/control.md"; echo "control exit=$?"
rg -l --hidden -uu -g '!.git' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' -e 'sk[_]live_' <clone dir>; echo "clone sweep exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e '[A-Za-z0-9._%+-]+@(g[m]ail|googlemail|hotmail|outlook|live|icloud|yahoo|proton(mail)?)\.[a-z.]+' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' -e 'sk[_]live_' .context/praxis/specs/public-source-launch/tasks/psl-6-5/; echo "task folder exit=$?"
rm -rf "$C"
```

The control prints `6` (the clone sweep uses the five non-webmail patterns; the task-folder sweep uses all six); both sweeps print nothing with exit 1. A clone hit lists file names only (`-l`); open nothing further and quote nothing: it is a `fail` (an exposed value is public), routed `stop-no-commit`, and the maker removes it with a new snapshot commit and rotates whatever it was. (The clone sweep carries no webmail pattern because the guard above judges webmail files by the published baseline: the 9 accepted records of the first snapshot would otherwise hit every time.) Delete `$T`.

## Phase 6: Nothing else changed

`git status --porcelain` in the monorepo lists only this task's `handoffs/`; both nested repos clean; HEAD equals the execute record's `head`; `git -C <SOURCE_WC> status --porcelain --untracked-files=all` is empty and its `HEAD` equals `e_remote_main`.

## Verdict rules and routing

Line 1 is `verdict: <pass|iterate|fail>`; line 2 is exactly `next_step: <documentation|execute|stop-no-commit>`, with no `routing:` prefix.

- `pass` (Phases 1 to 6 clean) → `next_step: documentation`.
- `iterate` → `next_step: execute`: a gap the maker can close without another push (a missing record item; a repo setting). Each counts toward the three-failures guardrail (a mis-dispatch does not).
- **A defect in the published snapshot itself** (the clone's tree differs from the rehearsal's; the parent is not the first snapshot; a forbidden path present; a required file or record missing; a commit count other than two; a non-noreply email; a commit unsigned; a new webmail-holding file the maker did not read) → verdict `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "published source re-export is defective: <defect>; the fix is a new snapshot commit through publish-source.md, and a spec review is needed" }`. Never suggest a force-push or deleting the repo.
- `fail` → `next_step: stop-no-commit`: a secret or personal value in the public clone (the shape sweep, or a privacy re-scan hit), or in a file of this task's folder that would be committed.
- On what would be the third counted `iterate`, write `next_step: documentation` with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-6-5 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No push, repo setting, `gh`, token or authenticated request; no state-changing command in `<SOURCE_WC>`; no edit to any file but your result and reflection; no read of the root `.env`, `site/.env` or `~/.ssh`; no `git commit` or `git add` anywhere.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`: the two routing lines first, then bare lines `published_tree: <clone HEAD^{tree}>; equals_rehearsal: <yes|no>`, `parent: <hash>; parent_tree_equals_first_snapshot: <yes|no>`, `changes: <A n; D n; M n>; equal_rehearsal: <yes|no>`, `records_carried: <Phase 1-6 present yes|no; post-export records absent yes|no>`, `privacy_rescan: <exit; hits>`, `webmail_guard: <parent n; head m; new k; risen r; equal the evaluator's lists yes|no>`, then the Phase 1 table, every command's output as printed, the records table, the findings (blocking first), and any `For psl-6-review:` lines. Then append a process reflection to `handoffs/process-reflection-verify.md` per `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).

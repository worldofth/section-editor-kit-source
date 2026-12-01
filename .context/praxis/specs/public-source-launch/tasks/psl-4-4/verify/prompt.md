# Verifier: psl-4-4 — The published source snapshot (read-only, plus a disposable clone)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the read-only verifier after the irreversible run. The maker created `worldofth/section-editor-kit-source` (`operations/accounts.md` Block J2) and pushed the first snapshot commit (`operations/publish-source.md` Blocks A to F), and the orchestrator recorded it in `handoffs/execute-result-<n>.md`. You confirm from public, unauthenticated surfaces that what is published is exactly the rehearsed snapshot, that it carries no secret or personal value the export's scan knows, and that nothing excluded reached it. **You fix nothing and there is no generator to send work back to** (`.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (g)).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. This task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-4-4/`. Write each multi-line block below to a scratch file outside the repo with the Write tool and run it with `bash <file>`. Quote every output verbatim. Every downloaded body goes to a file before anything reads it (lesson `pipefail-early-exit-reader`), and every expectation about GitHub's behaviour is checked against the served response (lesson `live-checks-read-served-bytes`).

Read first: the newest `handoffs/execute-result-<n>.md` in full (its header lines are your expected values), the newest `handoffs/evaluator-result-<n>.md` header lines (the rehearsal reference; if the execute record says it re-rehearsed, its values win), `/data/projects/wp-component-editor/operations/publish-source.md` Block F, and `scripts/export-source.mjs`'s header (its read-only `--privacy-scan <dir>` mode, psl-4-2). This adapts `.context/praxis/templates/evaluator/prompt.md` (error capture, verdict rules, process reflection, output format); its mechanical and browser phases are replaced by the phases below.

## Git, state and secret discipline

Read-only git against the monorepo and the nested repos. Your only write-capable git command is `git clone` **from** the public repo **into** a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath` (lesson `agent-git-discipline`, fenced exception); delete it afterwards. Never push, never use `gh` or a token; the unauthenticated API allows 60 requests an hour and this prompt uses fewer than ten. Never touch `<SOURCE_WC>`. Never read or print the root `.env` or `site/.env`: the privacy re-scan reads its values in process through the export script.

## Phase 1: The record is complete

A table, `field | value | check | result`:

- `decision` is `execute` and `routing` is `verify`, else `verdict: iterate (mis-dispatch)` as the only finding (not counted).
- `irreversible_done` reads `E`; `blocks_done` lists `accounts J2` and `publish-source` A to F.
- `compare_b` and `compare_d` read `match`, and their values equal the reference lines.
- `d_values`' `HEAD^{tree}` equals `rehearsal_git_tree`; `e_remote_main` is recorded; `commit_verified` recorded.
- The prose has `## Comparisons`, `## Chapter corrections`, `## Deviations` and `## Carry-forwards`, and quotes each block's Pass output in a fenced block.

A missing record item is an `iterate` finding (routed `next_step: execute`).

## Phase 2: The repo, from the public API and git

```
T="$(mktemp -d)"
api=https://api.github.com/repos/worldofth/section-editor-kit-source
code="$(curl -sS -o "$T/repo.json" -w '%{http_code}' "$api")"; echo "--- repo status: $code"
jq '{private, visibility, default_branch, has_issues, has_wiki, has_projects, has_discussions, homepage, license: .license.spdx_id}' "$T/repo.json"
code="$(curl -sS -o "$T/commits.json" -w '%{http_code}' "$api/commits?sha=main&per_page=5")"; echo "--- commits status: $code; count: $(jq length "$T/commits.json")"
jq -r '.[] | "\(.sha) parents=\(.parents | length) verified=\(.commit.verification.verified) reason=\(.commit.verification.reason)"' "$T/commits.json"
jq -r '.[] | .commit.author.email, .commit.committer.email' "$T/commits.json" > "$T/emails.txt"
echo "non-noreply author or committer emails: $(rg -vc 'users\.noreply\.github\.com$' "$T/emails.txt" || echo 0)"
GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > "$T/ls-remote.txt"; echo "ls-remote exit=$?"; cat "$T/ls-remote.txt"
rm -rf "$T"
```

Judge it: the repo answers `200`, `private` false, issues, wiki, projects and discussions false (per Block J2); exactly one commit on `main`, with no parent, its `sha` equal to `e_remote_main`; every email a noreply address (the count prints `0`; never print an address); `verified` recorded as found (expected `true`: Block C sets signing); `ls-remote` lists `HEAD` and `refs/heads/main` at that commit and nothing else (no tags: the source repo publishes no releases). The `license` field is recorded as found (GitHub's detection of the root `LICENSE`).

## Phase 3: A fresh clone, against the rehearsal

```
T="$(mktemp -d)"
case "$(realpath "$T")" in /data/projects/wp-component-editor|/data/projects/wp-component-editor/*) echo "scratch is inside the repo"; exit 1 ;; esac
GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit-source.git "$T/clone"
echo "clone tree: $(git -C "$T/clone" rev-parse 'HEAD^{tree}')"
echo "clone commits: $(git -C "$T/clone" rev-list --count HEAD)"
git -C "$T/clone" ls-files -s > "$T/ls.txt"; echo "tracked: $(wc -l < "$T/ls.txt"); executables: $(rg -c '^100755 ' "$T/ls.txt" || echo 0)"
git -C "$T/clone" log --format='%ae%n%ce' > "$T/emails.txt"; echo "clone non-noreply emails: $(rg -vc 'users\.noreply\.github\.com$' "$T/emails.txt" || echo 0)"
for p in README.md LICENSE THIRD-PARTY.md docs-site/package.json marketing-site/package.json; do if [ -f "$T/clone/$p" ]; then echo "present: $p"; else echo "MISSING: $p"; fi; done
for p in pro operations .context/jobs .frameworks/jobs .claude/skills/jobs plans/jobs site/web/app/plugins/section-editor-kit-pro docker/premium-site release-source scripts/export-source.mjs; do if [ -e "$T/clone/$p" ]; then echo "FORBIDDEN PRESENT: $p"; else echo "absent: $p"; fi; done
find "$T/clone" -path "$T/clone/.git" -prune -o \( -name .env -o -name '.env.*' \) -print > "$T/env.txt"; echo "env-named files:"; cat "$T/env.txt"
echo "clone dir: $T/clone"
```

Keep `$T` for Phase 4 (delete it at the end of Phase 4). Judge it: the clone's tree equals `rehearsal_git_tree` (and the execute record's `d_values`), one commit, tracked count equals `rehearsal_tracked`, executables equal `rehearsal_executables`, no non-noreply email, every required file present, every forbidden path absent, and every `.env`-named file is a tracked example (`*.example`) named and judged.

## Phase 4: The privacy re-scan over the clone (in process)

Run `npm run export:source -- --privacy-scan "$T/clone" > <scratch log> 2>&1; echo "exit=$?"` (psl-4-2's read-only directory mode: the same value sources and fail-closed rules as the export, values read in process, key names and counts printed). Expected: exit 0, zero hits for every key. Exit 2 (could not run) is an `iterate` routed to execute, naming the key it reports. Keep `$T` for the shape sweep below.

Shape sweep over the clone and this task's folder (self-match-proof patterns, control built at run time); run it before deleting `$T`:

```
C="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n-----BEGIN OPENSSH %s KEY-----\nsk%s\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' 'PRIVATE' '_live_PLANTEDcontrol0001' > "$C/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' -e 'sk[_]live_' "$C/control.md"; echo "control exit=$?"
rg -l --hidden -uu -g '!.git' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' -e 'sk[_]live_' <clone dir>; echo "clone sweep exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-4-4/; echo "task folder exit=$?"
rm -rf "$C"
```

The control prints `5`; both sweeps print nothing with exit 1. A clone hit lists file names only (`-l`); open nothing further and quote nothing: it is a `fail` (an exposed value is public), routed `stop-no-commit`, and the maker removes it with a new snapshot commit and rotates whatever it was.

## Phase 5: The A5 evidence

Write an `a5_privacy:` line for the documentation step: the value sources scanned (key names), the real run's hits (Block B and the publish mode), your re-scan's hits, and the scan's stated limits from the script's header (values the maker did not list are unknown to it; text rendered into image pixels is unread). The documentation step flips A5 from it (lesson `flip-avl-row-at-validating-phase-not-closure`).

## Phase 6: Nothing else changed

`git status --porcelain` in the monorepo lists only this task's `handoffs/`; both nested repos clean; HEAD equals the execute record's `head`.

## Verdict rules and routing

Line 1 is `verdict: <pass|iterate|fail>`; line 2 is exactly `next_step: <documentation|execute|stop-no-commit>`, with no `routing:` prefix.

- `pass` (Phases 1 to 6 clean) → `next_step: documentation`.
- `iterate` → `next_step: execute`: a gap the maker can close without another push (a missing record item; a repo setting; the About panel). Each counts toward the three-failures guardrail (a mis-dispatch does not).
- **A defect in the published snapshot itself** (the clone's tree differs from the rehearsal's; a forbidden path present; a required file missing; more than one commit or a non-noreply email; the commit unsigned when Block C set signing) → verdict `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "published source snapshot is defective: <defect>; the fix is a new snapshot commit through publish-source.md, and a spec review is needed" }`. Never suggest a force-push or deleting the repo.
- `fail` → `next_step: stop-no-commit`: a secret or personal value in the public clone, or in a file of this task's folder that would be committed.
- On what would be the third counted `iterate`, write `next_step: documentation` with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-4-4 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No push, repo setting, `gh`, token or authenticated request; no command in `<SOURCE_WC>`; no edit to any file but your result and reflection; no read of the root `.env`, `site/.env` or `~/.ssh`; no `git commit` or `git add` anywhere.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`: the two routing lines first, then bare lines `a5_privacy: <…>` and `published_tree: <clone HEAD^{tree}>; equals_rehearsal: <yes|no>`, then the Phase 1 table, every command's output as printed, the findings (blocking first), and any `For psl-4-review:`, `For psl-5-2:` or `For psl-6-5:` lines. Then append a process reflection to `handoffs/process-reflection-verify.md` per `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).

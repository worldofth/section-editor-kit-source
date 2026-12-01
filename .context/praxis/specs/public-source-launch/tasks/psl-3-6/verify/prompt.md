# Verifier: psl-3-6 — The published free 1.0.1 release (read-only, plus a disposable sandbox)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the read-only verifier after the irreversible run. The maker pushed `main`, pushed the signed tag `1.0.1` and published the GitHub release in `worldofth/section-editor-kit` with two assets, `section-editor-kit.zip` and `update.json`, following `operations/release-free.md` Blocks A to P, and the orchestrator recorded it in `handoffs/execute-result-<n>.md`. You confirm from public, unauthenticated surfaces that what is published is exactly the recorded artifact; that an installed GitHub-channel 1.0.1 reports no update and shows a working "View details" (spec Requirements: "A GitHub-channel install of 1.0.1 shows no update and a working 'View details'"); and that nothing personal is exposed. **You fix nothing and there is no generator to send work back to** (`.context/praxis/templates/base/irreversible-operation-pipeline.yaml` rule (g)).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. This task's folder is `.context/praxis/specs/public-source-launch/tasks/psl-3-6/`. Write each multi-line block below to a scratch file outside the repo with the Write tool and run it with `bash <file>`. Quote every output verbatim. Every downloaded body goes to a file before anything reads it (lesson `pipefail-early-exit-reader`), and every expectation about GitHub's behaviour is checked against the served response, first hop and final status recorded separately (lesson `live-checks-read-served-bytes`).

Read first: the newest `handoffs/execute-result-<n>.md` in full (its header lines are your expected values), the newest `handoffs/evaluator-result-<n>.md` header lines (the rehearsal reference), and `operations/release-free.md` Blocks N to P. This adapts `.context/praxis/templates/evaluator/prompt.md` (error capture, verdict rules, process reflection, output format); its mechanical and browser-validation phases are replaced by the phases below. The evidence must show the plugin **working** (installed, active, the right folder and version, no update offered, the details modal rendering), not only commands exiting 0.

## Git and state discipline

Read-only git against the monorepo and the nested repos. Your only write-capable git command is `git clone` **from** the public repo **into** a `mktemp -d` directory asserted outside `/data/projects/wp-component-editor` with `realpath` (lesson `agent-git-discipline`, fenced exception); delete it afterwards. Never push, tag, or touch `<MIRROR_WC>`. Never use `gh` or a token; the unauthenticated API allows 60 requests an hour and this prompt uses fewer than fifteen. The only other state you create is the disposable sandbox (Phase 5), which you tear down and port-probe.

## Phase 1: The record is complete

A table, `field | value | check | result`:

- `decision` is `execute` and `routing` is `verify`, else `verdict: iterate (mis-dispatch)` as the only finding (not counted).
- `irreversible_done` reads `K, M, O`; every block A to P is in `blocks_done`.
- `compare_f`, `compare_i`, `compare_j` read `match`, and their values equal the evaluator-result's reference lines.
- `release_sha256`, the zip digest in `o_published`, the zip sha256 in `n_assets` and the downloaded sha256 in `p_zip` are one value; likewise for `update_json_sha256` across `n_assets`, `o_published` and `p_update_json`.
- `tag` points at `mirror_commit`; `k_remote_main` equals `mirror_commit`; `o_published` says `latest yes`.
- The prose has `## Comparisons`, `## Chapter corrections`, `## Deviations` and `## Carry-forwards`, and quotes each block's Pass output in a fenced block.

A missing record item is an `iterate` finding (routed `next_step: execute`).

## Phase 2: The published release, from the public API and git

```
T="$(mktemp -d)"
api=https://api.github.com/repos/worldofth/section-editor-kit
code="$(curl -sS -o "$T/latest.json" -w '%{http_code}' "$api/releases/latest")"; echo "--- releases/latest status: $code"
jq '{tag_name, draft, prerelease, immutable, published_at, assets: [.assets[] | {name, state, size, digest}]}' "$T/latest.json"
code="$(curl -sS -o "$T/releases.json" -w '%{http_code}' "$api/releases")"; echo "--- releases: status $code; count $(jq length "$T/releases.json"); tags $(jq -r '[.[].tag_name] | join(",")' "$T/releases.json")"
code="$(curl -sS -o "$T/commits.json" -w '%{http_code}' "$api/commits?sha=main&per_page=5")"; echo "--- commits status: $code; count: $(jq length "$T/commits.json")"
jq -r '.[] | "\(.sha) parent=\(.parents[0].sha // "none") verified=\(.commit.verification.verified) reason=\(.commit.verification.reason)"' "$T/commits.json"
jq -r '.[] | .commit.author.email, .commit.committer.email' "$T/commits.json" > "$T/emails.txt"
echo "non-noreply author or committer emails: $(rg -vc 'users\.noreply\.github\.com$' "$T/emails.txt" || echo 0)"
GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit.git > "$T/ls-remote.txt"; echo "ls-remote exit=$?"; cat "$T/ls-remote.txt"
rm -rf "$T"
```

Judge it: `releases/latest` answers `200` with `tag_name` `1.0.1`, `draft` false, `prerelease` false, exactly two assets, `section-editor-kit.zip` and `update.json`, both `uploaded`, with digests `sha256:<release_sha256>` and `sha256:<update_json_sha256>`; `immutable` true if exposed (record "not exposed" otherwise); the releases list holds `1.0.1` and `1.0.0` and nothing else; the newest commit's `sha` is `mirror_commit` and its parent is 1.0.0's `7ce46ec948b2961eb50f57d79156a886123e16d8` (gl-7-2's `mirror_commit:`), every email is a noreply address (the count prints `0`; never print an address); `verified` recorded as found; `ls-remote` lists `refs/heads/main` at `mirror_commit`, `refs/tags/1.0.0` and `refs/tags/1.0.1` with their peeled `^{}` lines, and nothing else.

## Phase 3: The downloads and the tree

```
T="$(mktemp -d)"
case "$(realpath "$T")" in /data/projects/wp-component-editor|/data/projects/wp-component-editor/*) echo "scratch is inside the repo"; exit 1 ;; esac
base=https://github.com/worldofth/section-editor-kit/releases/latest/download
for a in section-editor-kit.zip update.json; do
  echo "--- $a"
  curl -sS -o /dev/null -w 'first hop: %{http_code}\n' "$base/$a"
  curl -sSIL "$base/$a" > "$T/$a.headers"; rg -i '^HTTP/' "$T/$a.headers"
  curl -sSL -o "$T/$a" "$base/$a"; echo "downloaded sha256: $(sha256sum "$T/$a" | cut -d' ' -f1)"
done
jq '{version, package, sha256, tested, requires, requires_php, last_updated}' "$T/update.json"
pkg="$(jq -r .package "$T/update.json")"
echo "--- package URL"; curl -sS -o /dev/null -w 'first hop: %{http_code}\n' "$pkg"
curl -sSL -o "$T/pkg.zip" "$pkg"; echo "package sha256: $(sha256sum "$T/pkg.zip" | cut -d' ' -f1)"
unzip -Z1 "$T/section-editor-kit.zip" > "$T/entries.txt"
echo "top-level folders: $(cut -d/ -f1 "$T/entries.txt" | sort -u | tr '\n' ' ')"
echo "updater in zip: $(rg -c -F 'section-editor-kit/includes/Updater/GitHubUpdater.php' "$T/entries.txt" || echo 0)"
unzip -p "$T/section-editor-kit.zip" section-editor-kit/section-editor-kit.php > "$T/main.php"
echo "Update URI lines: $(rg -c '^ \* Update URI: https://github\.com/worldofth/section-editor-kit$' "$T/main.php" || echo 0); Version: $(sed -n 's/^ \* Version: *//p' "$T/main.php")"
mkdir "$T/unzipped" && unzip -q "$T/section-editor-kit.zip" -d "$T/unzipped"
GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit.git "$T/clone"
echo "clone commits: $(git -C "$T/clone" rev-list --count HEAD)"
git -C "$T/clone" log --format='%ae%n%ce' > "$T/clone-emails.txt"; echo "clone non-noreply emails: $(rg -vc 'users\.noreply\.github\.com$' "$T/clone-emails.txt" || echo 0)"
diff -rq -x .git -x .github "$T/unzipped/section-editor-kit" "$T/clone"; echo "diff exit=$?"
for f in README.md SECURITY.md CONTRIBUTING.md; do if cmp -s "release-mirror/.github/$f" "$T/clone/.github/$f"; then echo ".github/$f: equal"; else echo ".github/$f: DIFFERS"; fi; done
echo "clone tree: $(git -C "$T/clone" rev-parse 'HEAD^{tree}')"
git -C "$T/clone" ls-files -s > "$T/ls.txt"; echo "clone executables: $(rg -c '^100755 ' "$T/ls.txt" || echo 0); tracked: $(wc -l < "$T/ls.txt")"
rm -rf "$T"
```

Judge it: both chains end `200` (record the first hops: `302` was the 1.0.0 shape); the downloaded sha256s equal `release_sha256` and `update_json_sha256`; `update.json`'s `version` is `1.0.1`, `package` is `…/releases/download/1.0.1/section-editor-kit.zip`, its chain ends `200`, the package's sha256 equals `release_sha256` and the `sha256` field equals it too; the ZIP's only top folder is `section-editor-kit`, it carries `includes/Updater/GitHubUpdater.php` and exactly one `Update URI` line, and its `Version:` is `1.0.1`; the clone has exactly two commits and no non-noreply email; the clone equals the asset outside `.git` and `.github` (`diff exit=0`); the three `.github` files equal `release-mirror/.github/`; the clone's tree equals `rehearsal_git_tree`, its executables `rehearsal_executables`, its tracked count `rehearsal_files`.

## Phase 4: The `wporg` build, by content (not published, but released from the same commit)

`build/wporg/section-editor-kit.zip`'s sha256 equals the record's `wporg_sha256`; it has no `includes/Updater/` entry and no `Update URI` line (spec acceptance: "the `wporg` build contains no updater code and no foreign `Update URI`"). If `build/` was rebuilt since, say so and rely on the record's Block F/G output instead.

## Phase 5: An installed GitHub-channel 1.0.1 in a throwaway WordPress

The harness is `scripts/pro-sandbox.sh` (subcommands `up`, `wp`, `install-free`, `down`; port 8089; it never touches the dev site; read its header first). Run each command as its own Bash call:

1. `ss -ltn 'sport = :8089' | tail -n +2` prints nothing (a line means something holds the port: stop, record it, do not kill it).
2. `bash scripts/pro-sandbox.sh up; echo "exit=$?"` (Bash timeout at least 600000 ms). It prints the credentials file's path; do not read that file.
3. `bash scripts/pro-sandbox.sh wp plugin install https://github.com/worldofth/section-editor-kit/releases/latest/download/section-editor-kit.zip --activate; echo "exit=$?"` (timeout at least 300000 ms): WordPress itself fetches the stable URL.
4. `bash scripts/pro-sandbox.sh wp plugin list --fields=name,status,version`, then the plugin folders (`wp eval 'echo implode(",", array_map("basename", glob(WP_PLUGIN_DIR . "/*", GLOB_ONLYDIR)));'`): `section-editor-kit active 1.0.1`, folder `section-editor-kit`.
5. **No update.** `bash scripts/pro-sandbox.sh wp transient delete update_plugins --network`, then `bash scripts/pro-sandbox.sh wp eval 'wp_update_plugins(); $t = get_site_transient("update_plugins"); $f = "section-editor-kit/section-editor-kit.php"; echo isset($t->response[$f]) ? "response " . $t->response[$f]->new_version : (isset($t->no_update[$f]) ? "no_update " . $t->no_update[$f]->new_version . " slug=" . $t->no_update[$f]->slug : "absent");'`: `no_update 1.0.1 slug=section-editor-kit` (the updater fetched the live `update.json` and core filed it under no update). Then `bash scripts/pro-sandbox.sh wp plugin list --fields=name,version,update`: `update` reads `none`.
6. **View details, server side.** `bash scripts/pro-sandbox.sh wp eval 'require_once ABSPATH . "wp-admin/includes/plugin-install.php"; $r = plugins_api("plugin_information", ["slug" => "section-editor-kit"]); echo is_wp_error($r) ? "error " . $r->get_error_message() : $r->name . " " . $r->version . " sections=" . implode(",", array_keys((array) $r->sections));'`: `Section Editor Kit 1.0.1 sections=description,changelog`.
7. **View details, in the browser.** Create a throwaway administrator in the sandbox without putting its password in any argument list: generate it at run time into a `chmod 600` scratch file outside the repo (`head -c 24 /dev/urandom | base64 | tr -d '/+=' > <file>`), never print it, and pass it on stdin the way the harness passes the admin password to `wp core install` (`scripts/pro-sandbox.sh:255`): `bash scripts/pro-sandbox.sh wp user create sekverify sekverify@example.invalid --role=administrator --prompt=user_pass < <file>`. `agent-browser close`, open the sandbox login page, `http://127.0.0.1:8089/wp-login.php` (the harness installs WordPress at `--url="$BASE_URL"`, `http://127.0.0.1:8089`, `scripts/pro-sandbox.sh:59` and `:255`; UNPROBED: confirm with `bash scripts/pro-sandbox.sh wp option get siteurl` before opening), log in with `snapshot -i` and `@ref` (never label text), filling the password from the scratch file, open **Plugins**, click the SEK row's "View details" link, and in the modal confirm the plugin name, version `1.0.1`, and the Description and Changelog tabs rendering the readme text (the changelog's `1.0.1` entry). Take `--full` screenshots with absolute paths into `<absolute task folder>/handoffs/screenshots/verify-*.png`. Delete the scratch password file; the sandbox is destroyed in step 8.
8. `bash scripts/pro-sandbox.sh down; echo "exit=$?"`, then `curl -sS -o /dev/null -w '%{http_code}\n' --max-time 5 http://127.0.0.1:8089/; echo "curl exit=$?"` (exit 7, `000`) and `docker ps --filter name=sek-pro-sandbox --format '{{.Names}}'` (empty). Always run this step, even after a failure (lesson `server-process-discovery-is-port-keyed`).

If step 3 fails because the container cannot reach GitHub, record it verbatim, then install from `build/github/section-editor-kit.zip` with `install-free` only if its sha256 still equals `release_sha256`, run steps 4 to 7 (step 5's fetch then also needs egress: record what it shows), and record that the URL path was not exercised. If Docker is unavailable or `up` exits 2, record it: an `iterate` routed `next_step: execute` (the maker starts Docker), not a release defect.

## Phase 6: Nothing exposed, nothing else changed

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n-----BEGIN OPENSSH %s KEY-----\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' 'PRIVATE' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' "$T/control.md"; echo "control exit=$?"
rg -n -g '!task-creation-*' -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'BEGIN OPENSSH PRIVATE[ ]KEY' .context/praxis/specs/public-source-launch/tasks/psl-3-6/; echo "task folder exit=$?"
rm -rf "$T"
```

The control prints `4`; the sweep prints nothing with exit 1. A hit is `fail` (file and line only, never quoted). Then `git status --porcelain` in the monorepo lists only this task's `handoffs/` (plus any Block D/E commit the record names), and both nested repos are clean.

## Verdict rules and routing

Line 1 is `verdict: <pass|iterate|fail>`; line 2 is exactly `next_step: <documentation|execute|stop-no-commit>`, with no `routing:` prefix.

- `pass` (Phases 1 to 6 clean) → `next_step: documentation`.
- `iterate` → `next_step: execute`: a gap the maker can close without redoing an irreversible block (a missing record item; `Latest` not set; a title or notes fix; the sandbox not run because Docker was down). Each counts toward the three-failures guardrail (a mis-dispatch does not).
- **A defect in the published release itself** (an asset's sha256 or digest differs; an asset missing or misnamed so a stable URL 404s; `update.json`'s `package` wrong or its chain not ending `200`; the ZIP's top folder wrong; the clone differs from the asset; a non-noreply email public; the plugin does not install into `section-editor-kit/`, does not activate, offers itself an update, or "View details" fails) → verdict `iterate` with `next_step: documentation` and `task_status_intent: { status: failed, failure_count: 3, reason: "published 1.0.1 is defective: <defect>; the fix is 1.0.2 through release-free.md, and a spec review is needed" }`. Never suggest deleting or re-cutting 1.0.1.
- `fail` → `next_step: stop-no-commit`: a secret or the personal address in a file that would be committed.
- On what would be the third counted `iterate`, write `next_step: documentation` with `task_status_intent: { status: failed, failure_count: 3, reason: "psl-3-6 checks still failing after three iterate rounds: <findings>" }`.

## What you do NOT do

No push, tag, release edit, account action, `gh`, token or authenticated request; no command in `<MIRROR_WC>`; no edit to any file but your result, reflection and screenshots; no read of the root `.env`, `~/.ssh` or the sandbox's credentials file; no `git commit` or `git add` anywhere.

## Output

Write `handoffs/verify-result-<n>.md` with the Write tool, using `.context/praxis/templates/handoff/evaluator-result.md`: the two routing lines first, then bare lines `a4_live_fetch: <the update.json status chain and the sandbox's no_update result>` and `a7_migration: <none shipped: evidence>`, then the Phase 1 table, every command's output as printed, the screenshots' paths, the findings (blocking first), and any `For psl-3-review:`, `For psl-4-2:` or `For psl-6-4:` lines. Then append a process reflection to `handoffs/process-reflection-verify.md` per `.context/praxis/templates/handoff/process-reflection.md` (a new iteration section; never overwrite).

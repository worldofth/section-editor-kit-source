#!/usr/bin/env bash
# Rehearse operations/publish-source.md Blocks C and D (first-run branch) for the
# first push of the public source snapshot, in a throwaway scratch working copy.
#
# usage: bash .context/praxis/specs/public-source-launch/tasks/psl-4-4/handoffs/rehearse-publish.sh > <scratch>/rehearse.log 2>&1; echo "exit=$?"
#
# Read-only against the monorepo and against GitHub. The only write-capable git
# commands below target "$scratch/wc" (git -C on every call, a --show-toplevel
# assertion before any add or commit). The one network call of its own is an
# anonymous `git ls-remote` of the source repo URL, recorded as found; the
# export itself downloads the free release asset anonymously. Nothing is
# pushed, no repository is created, and the maker's identity and signing key
# are never read: the rehearsal commits with a throwaway local identity and
# signing off, because git's tree id depends on neither. The scratch directory
# is deleted on exit. Every value printed at the end is identity-independent
# (tree ids, content hashes, counts), never a commit id.
#
# VALIDITY. `rehearsal_head` is a monorepo commit id and is printed only to say
# which input state the values hold for. The snapshot includes this spec's
# tracked records, so ANY monorepo commit after this rehearsal (a record commit
# on a `blocked` stop, a chapter correction, a progress session) changes the
# snapshot's tree: re-run the rehearsal before the push and compare again.
#
# Not applicable here (irreversible-operation-pipeline rule (d)): two-artefact
# content parity (one artefact, the repo tree; no release asset is published)
# and the repeat-release checks (a first push to a new, empty repo; they apply
# to the closure re-export, psl-6-5).
set -euo pipefail
repo=/data/projects/wp-component-editor
cd "$repo"

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
if [ -z "$scratch" ] || [ ! -d "$scratch" ]; then echo "no scratch directory"; exit 1; fi
case "$(realpath "$scratch")" in
  "$repo"|"$repo"/*) echo "the scratch directory is inside the monorepo: $scratch"; exit 1 ;;
esac
wc="$scratch/wc"
echo "scratch: $scratch"

# count_matches <regex> <file>: the number of lines of <file> matching <regex>
# (output to a file first, then counted; no early-exit reader under pipefail).
count_matches() {
  rg -e "$1" "$2" > "$scratch/cm.out" || true
  wc -l < "$scratch/cm.out" | tr -d ' '
}

# Step 0: inputs. The publish mode refuses staged bytes; record HEAD.
for r in . docs-site marketing-site; do
  if ! git -C "$r" diff --cached --quiet; then echo "staged but uncommitted changes in $r"; exit 1; fi
done
head_start="$(git rev-parse HEAD)"
echo "monorepo HEAD: $head_start"

# Step 1: the remote's state as found (before J2 the repo does not exist; after
# J2 and before Block E it is empty). Never asserted.
set +e
GIT_TERMINAL_PROMPT=0 git ls-remote https://github.com/worldofth/section-editor-kit-source.git > "$scratch/ls-remote.txt" 2>&1
ls_rc=$?
set -e
ls_first="$(sed -n '1p' "$scratch/ls-remote.txt" | cut -c1-160)"
ls_lines="$(wc -l < "$scratch/ls-remote.txt" | tr -d ' ')"
if [ "$ls_rc" = "0" ]; then
  remote_state="ls-remote exit 0; $ls_lines ref line(s) (0 means an empty public repo)"
else
  remote_state="ls-remote exit $ls_rc; $ls_first"
fi
echo "remote as found: $remote_state"

# Step 2: Block C, first-run branch, with a throwaway LOCAL identity (never --global).
git init -q -b main "$wc"
git -C "$wc" config user.name "SEK export rehearsal"
git -C "$wc" config user.email "rehearsal@example.invalid"
git -C "$wc" config commit.gpgsign false
if [ "$(git -C "$wc" rev-parse --show-toplevel)" != "$(realpath "$wc")" ]; then echo "the scratch working copy is not its own git top level"; exit 1; fi
echo "rehearsal_target_branch: first-run (git init -b main)"

# Step 3: Block D step 1, the publish mode (re-runs every gate; several minutes).
set +e
npm run export:source -- "$wc" > "$scratch/publish-1.log" 2>&1
rc=$?
set -e
echo "publish 1 exit: $rc"
if [ "$rc" != "0" ]; then echo "the publish run did not pass; its last lines:"; tail -n 30 "$scratch/publish-1.log"; exit 1; fi
echo "--- publish 1 key lines"
rg -n '^(files|tree|git_tree|tracked|executables|unclassified|dangling_targets|dangling_refs|privacy|ignore_parity|npm_ci|build_free|reference_zip_sha256|dist_files|dist_reference_files|dist_equal|wc_removed|wc_written|wc_tree):' "$scratch/publish-1.log" > "$scratch/publish-1.keys" || true
cat "$scratch/publish-1.keys"
val() { rg -o "^$1: .*" "$2" > "$scratch/val.out" || true; sed -n '1p' "$scratch/val.out" | sed "s/^$1: //"; }
files="$(val files "$scratch/publish-1.log")"
tree="$(val tree "$scratch/publish-1.log")"
git_tree="$(val git_tree "$scratch/publish-1.log")"
tracked="$(val tracked "$scratch/publish-1.log")"
executables="$(val executables "$scratch/publish-1.log")"
dist_equal="$(val dist_equal "$scratch/publish-1.log")"
privacy="$(val privacy "$scratch/publish-1.log")"
parity="$(val ignore_parity "$scratch/publish-1.log")"
d_targets="$(val dangling_targets "$scratch/publish-1.log")"
d_refs="$(val dangling_refs "$scratch/publish-1.log")"
wc_tree="$(val wc_tree "$scratch/publish-1.log")"
for v in files tree git_tree tracked executables dist_equal privacy parity d_targets d_refs wc_tree; do
  if [ -z "${!v}" ]; then echo "the publish output lacks: $v"; exit 1; fi
done
if [ "$wc_tree" != "$tree" ]; then echo "wc_tree does not equal tree"; exit 1; fi
if [ "$files" != "$tracked" ]; then echo "files ($files) does not equal tracked ($tracked)"; exit 1; fi
if [ "$dist_equal" != "yes" ]; then echo "dist_equal is not yes"; exit 1; fi
if [ "$(count_matches '^unclassified: 0$' "$scratch/publish-1.log")" != "1" ]; then echo "unclassified is not 0"; exit 1; fi
if [ "$(count_matches '^privacy: .*=[1-9]' "$scratch/publish-1.log")" != "0" ]; then echo "the privacy scan reports a hit"; exit 1; fi
if [ "$(count_matches '^ignore_parity: probes [0-9]+; all as expected$' "$scratch/publish-1.log")" != "1" ]; then echo "ignore parity is not all as expected"; exit 1; fi
if [ "$(count_matches 'equals manifest: yes' "$scratch/publish-1.log")" != "1" ]; then echo "the reference ZIP does not match the manifest sha256"; exit 1; fi

# Step 4: Block D step 2's checks (the commit is unsigned here; identity-independent).
git -c core.excludesFile=/dev/null -C "$wc" add -A
git -c core.excludesFile=/dev/null -C "$wc" status --porcelain --ignored --untracked-files=all > "$scratch/status.txt"
if [ "$(count_matches '^!! ' "$scratch/status.txt")" != "0" ]; then echo "the working copy holds ignored files:"; rg '^!! ' "$scratch/status.txt" > "$scratch/ign.txt" || true; head -n 20 "$scratch/ign.txt"; exit 1; fi
git -C "$wc" status --porcelain > "$scratch/status-staged.txt"
if [ ! -s "$scratch/status-staged.txt" ]; then echo "nothing to commit"; exit 1; fi
git -C "$wc" ls-files > "$scratch/tracked.txt"
wc_tracked="$(wc -l < "$scratch/tracked.txt" | tr -d ' ')"
echo "tracked files: $wc_tracked"
if [ "$wc_tracked" != "$tracked" ]; then echo "the tracked count does not equal the export's tracked"; exit 1; fi
git -C "$wc" ls-files -s > "$scratch/stage-entries.txt"
wc_execs="$(count_matches '^100755 ' "$scratch/stage-entries.txt")"
echo "executables: $wc_execs"
if [ "$wc_execs" != "$executables" ]; then echo "the executables count does not equal the export's executables"; exit 1; fi
if [ "$(git -C "$wc" rev-parse --show-toplevel)" != "$(realpath "$wc")" ]; then echo "the scratch working copy is not its own git top level"; exit 1; fi
git -C "$wc" commit -q -m "Snapshot (rehearsal)"
wc_git_tree="$(git -C "$wc" rev-parse 'HEAD^{tree}')"
echo "wc git tree: $wc_git_tree"
if [ "$wc_git_tree" != "$git_tree" ]; then echo "the commit's tree does not equal the export's git_tree"; exit 1; fi
if [ -n "$(git -C "$wc" status --porcelain --untracked-files=all)" ]; then echo "the working copy is dirty after the commit"; exit 1; fi

# Step 5: idempotence, a second publish into the committed working copy.
set +e
npm run export:source -- "$wc" > "$scratch/publish-2.log" 2>&1
rc2=$?
set -e
echo "publish 2 exit: $rc2"
if [ "$rc2" != "0" ]; then echo "the second publish run did not pass; its last lines:"; tail -n 30 "$scratch/publish-2.log"; exit 1; fi
rg -n '^(files|tree|git_tree|wc_removed|wc_written|wc_tree):' "$scratch/publish-2.log" > "$scratch/publish-2.keys" || true
cat "$scratch/publish-2.keys"
removed2="$(val wc_removed "$scratch/publish-2.log")"
wc_tree2="$(val wc_tree "$scratch/publish-2.log")"
if [ "$removed2" != "0" ]; then echo "the second run removed files (wc_removed: $removed2)"; exit 1; fi
if [ "$wc_tree2" != "$wc_tree" ]; then echo "wc_tree changed between the runs"; exit 1; fi
if [ -n "$(git -C "$wc" status --porcelain --untracked-files=all)" ]; then echo "the working copy is dirty after the second run"; exit 1; fi
git -C "$wc" ls-files > "$scratch/tracked-2.txt"
if ! cmp -s "$scratch/tracked.txt" "$scratch/tracked-2.txt"; then echo "the tracked list changed after the second run"; exit 1; fi

# Step 6: absence and presence over the committed working copy.
echo "--- absence"
for pat in '^pro/' '^operations/' '^\.context/jobs/' '^\.frameworks/jobs/' '^\.claude/skills/jobs/' '^plans/jobs/' '^site/web/app/plugins/section-editor-kit-pro/' '^docker/premium-site/' '^scripts/export-source\.mjs$' '^release-source/'; do
  n="$(count_matches "$pat" "$scratch/tracked.txt")"
  echo "tracked paths matching $pat: $n"
  if [ "$n" != "0" ]; then echo "must not be in the snapshot: $pat"; exit 1; fi
done
rg -e '(^|/)\.env($|\.)' "$scratch/tracked.txt" > "$scratch/env-paths.txt" || true
echo "tracked .env-named paths (all must be *.example):"
cat "$scratch/env-paths.txt"
rg -v -e '\.example$' "$scratch/env-paths.txt" > "$scratch/env-bad.txt" || true
if [ -s "$scratch/env-bad.txt" ]; then echo "a tracked .env path is not an .example file"; exit 1; fi
find "$wc" -path "$wc/.git" -prune -o -type f \( -name '.env' -o -name '.env.*' \) ! -name '*.example' -print > "$scratch/env-fs.txt"
if [ -s "$scratch/env-fs.txt" ]; then echo "a .env file is on disk in the working copy"; exit 1; fi
echo "--- presence"
for f in README.md LICENSE THIRD-PARTY.md docs-site/package.json marketing-site/package.json; do
  if [ ! -f "$wc/$f" ]; then echo "missing from the snapshot: $f"; exit 1; fi
  echo "present: $f"
done

# Step 7: the repo is unchanged by the rehearsal.
head_end="$(git rev-parse HEAD)"
if [ "$head_end" != "$head_start" ]; then echo "the monorepo HEAD moved during the rehearsal"; exit 1; fi

echo "--- values"
echo "rehearsal_head: $head_start"
echo "rehearsal_files: $files"
echo "rehearsal_tree_hash: $tree"
echo "rehearsal_git_tree: $wc_git_tree"
echo "rehearsal_tracked: $wc_tracked"
echo "rehearsal_executables: $wc_execs"
echo "rehearsal_dist_equal: $dist_equal"
echo "rehearsal_privacy: $privacy"
echo "rehearsal_ignore_parity: $parity"
echo "rehearsal_dangling: targets $d_targets; refs $d_refs"
echo "rehearsal_target_branch: first-run (git init -b main)"
echo "rehearsal_remote_state: $remote_state"
echo "rehearsal_idempotent: yes"

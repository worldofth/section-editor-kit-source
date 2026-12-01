#!/usr/bin/env bash
# Rehearse release-free.md Blocks H to J and Block N's asset preparation for
# the free 1.0.1 release, in a throwaway scratch directory.
#
# usage: bash .context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/rehearse-release.sh
#
# Assumes `npm run release:free` has just run green (it does not run it).
# Read-only against the monorepo and against GitHub: the only write-capable git
# commands below target "$scratch/mirror" (git -C on every call, a
# --show-toplevel assertion before any add or commit). The one network call is
# an anonymous HTTPS clone of the public mirror; nothing is pushed. It never
# reads the maker's identity or signing key and deletes the scratch directory
# on exit. The rehearsal identity is deliberately not the maker's: git's tree id,
# the value the real run must reproduce, does not depend on author or signature.
# Every value printed at the end is identity-independent (tree ids, content
# hashes, sha256s, counts), never a commit or tag id.
set -euo pipefail
repo=/data/projects/wp-component-editor
cd "$repo"

# Step 1: scratch directory outside the monorepo.
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
if [ -z "$scratch" ] || [ ! -d "$scratch" ]; then echo "no scratch directory"; exit 1; fi
case "$(realpath "$scratch")" in
  "$repo"|"$repo"/*) echo "the scratch directory is inside the monorepo: $scratch"; exit 1 ;;
esac
wc="$scratch/mirror"
echo "scratch: $scratch"

# Preconditions the real run also has (Block I): the github artifact and ZIP exist.
if [ ! -f build/github/section-editor-kit/section-editor-kit.php ]; then echo "build/github/section-editor-kit/ is missing; run npm run release:free first"; exit 1; fi
if [ ! -f build/github/section-editor-kit.zip ]; then echo "build/github/section-editor-kit.zip is missing; run npm run release:free first"; exit 1; fi
if [ ! -f build/github/update.json ]; then echo "build/github/update.json is missing; run npm run release:free first"; exit 1; fi
if [ ! -f build/wporg/section-editor-kit.zip ]; then echo "build/wporg/section-editor-kit.zip is missing; run npm run release:free first"; exit 1; fi

# Step 2: anonymous read-only clone of the public mirror, then a LOCAL throwaway identity.
if ! GIT_TERMINAL_PROMPT=0 git clone -q https://github.com/worldofth/section-editor-kit.git "$wc" > "$scratch/clone.log" 2>&1; then cat "$scratch/clone.log"; echo "the anonymous clone of the public mirror failed"; exit 1; fi
git -C "$wc" config user.name "SEK rehearsal"
git -C "$wc" config user.email "rehearsal@example.invalid"
git -C "$wc" config commit.gpgsign false
git -C "$wc" config tag.gpgSign false
clone_start_commit="$(git -C "$wc" rev-parse HEAD)"
clone_start_tree="$(git -C "$wc" rev-parse 'HEAD^{tree}')"
echo "clone start (informational, as found): commit $clone_start_commit tree $clone_start_tree"

# Step 3: the clone is its own top level.
if [ "$(git -C "$wc" rev-parse --show-toplevel)" != "$(realpath "$wc")" ]; then echo "git does not treat the scratch mirror as its own top level"; exit 1; fi

# Step 4: the assembler, exactly as Block I invokes it.
if ! npm run mirror:free -- "$wc" > "$scratch/assemble-1.log" 2>&1; then cat "$scratch/assemble-1.log"; echo "the assembler failed"; exit 1; fi
echo "--- assembler run 1"
cat "$scratch/assemble-1.log"
zip_sha="$(sed -n 's/^\[mirror-free\] artifact zip sha256: //p' "$scratch/assemble-1.log")"
files="$(sed -n 's/^\[mirror-free\] files: //p' "$scratch/assemble-1.log")"
tree="$(sed -n 's/^\[mirror-free\] tree: //p' "$scratch/assemble-1.log")"
removed="$(sed -n 's/^\[mirror-free\] removed: //p' "$scratch/assemble-1.log")"
if [ -z "$zip_sha" ] || [ -z "$files" ] || [ -z "$tree" ] || [ -z "$removed" ]; then echo "the assembler's output lacks one of its four lines"; exit 1; fi
github_zip_sha="$(sha256sum build/github/section-editor-kit.zip | cut -d' ' -f1)"
if [ "$zip_sha" != "$github_zip_sha" ]; then echo "the assembler's zip sha256 is not the github ZIP's"; exit 1; fi

# Step 5: Block I's own checks, against the scratch copy.
if [ ! -f "$wc/section-editor-kit.php" ]; then echo "the mirror lacks section-editor-kit.php at its root"; exit 1; fi
for f in README.md SECURITY.md CONTRIBUTING.md; do
  if ! cmp -s "release-mirror/.github/$f" "$wc/.github/$f"; then echo ".github/$f in the mirror differs from release-mirror/.github/$f"; exit 1; fi
done
# Two-artefact content parity (rule (d)): the mirror against the unzipped release asset.
unzip -q build/github/section-editor-kit.zip -d "$scratch/zip"
if [ -n "$(diff -rq -x .git -x .github "$scratch/zip/section-editor-kit" "$wc")" ]; then echo "the mirror differs from the contents of build/github/section-editor-kit.zip outside .git and .github"; diff -rq -x .git -x .github "$scratch/zip/section-editor-kit" "$wc"; exit 1; fi
# Block I's status and count, taken at the same point (after the assembler, before any add).
git -C "$wc" status --porcelain > "$scratch/status-before-add.txt"
deleted="$(awk '/^ D/{n++} END{print n+0}' "$scratch/status-before-add.txt")"
status_lines="$(wc -l < "$scratch/status-before-add.txt")"
mirror_files="$(git -C "$wc" ls-files --others --modified --cached --exclude-standard | sort -u | wc -l)"
echo "status lines: $status_lines"
echo "mirror files: $mirror_files"
echo "deleted (status ' D' lines): $deleted"
# On a later release the cached list still holds the files the assembler deleted until they are staged.
if [ "$mirror_files" != "$((files + deleted))" ]; then echo "mirror files ($mirror_files) is not files ($files) + deleted ($deleted)"; exit 1; fi
if [ "$deleted" != "$removed" ]; then echo "deleted ($deleted) differs from the assembler's removed count ($removed)"; exit 1; fi

# Step 6: commit, as Block J does (unsigned here).
if [ "$(git -C "$wc" rev-parse --show-toplevel)" != "$(realpath "$wc")" ]; then echo "git does not treat the scratch mirror as its own top level"; exit 1; fi
git -C "$wc" add -A
git -C "$wc" commit -q -m "Release 1.0.1 (rehearsal)"

# Step 7: the mandatory checks (irreversible-operation-pipeline rule (d)).
git -C "$wc" status --porcelain > "$scratch/status-after.txt"
if [ -s "$scratch/status-after.txt" ]; then echo "the scratch mirror is dirty after the commit"; cat "$scratch/status-after.txt"; exit 1; fi
git -C "$wc" status --porcelain --ignored > "$scratch/status-ignored.txt"
if rg -q '^!!' "$scratch/status-ignored.txt"; then echo "an artifact file is ignored by a git exclude rule"; rg '^!!' "$scratch/status-ignored.txt"; exit 1; fi
git -C "$wc" ls-files > "$scratch/tracked.txt"
tracked="$(wc -l < "$scratch/tracked.txt")"
if [ "$tracked" != "$files" ]; then echo "tracked files ($tracked) differ from the assembler's files count ($files)"; exit 1; fi
git -C "$wc" ls-files -s > "$scratch/ls-files-s.txt"
executables="$(awk '$1 == "100755"' "$scratch/ls-files-s.txt" | wc -l)"
artifact_executables="$(find build/github/section-editor-kit -type f -perm -u+x | wc -l)"
if [ "$executables" != "$artifact_executables" ]; then echo "100755 entries ($executables) differ from the artifact's executable files ($artifact_executables)"; exit 1; fi
# No rename detection, so every changed path is exactly one A, M or D line.
git -C "$wc" diff --no-renames --name-status HEAD~1 HEAD > "$scratch/changes.txt"
changes_a="$(awk '$1 == "A"{n++} END{print n+0}' "$scratch/changes.txt")"
changes_m="$(awk '$1 == "M"{n++} END{print n+0}' "$scratch/changes.txt")"
changes_d="$(awk '$1 == "D"{n++} END{print n+0}' "$scratch/changes.txt")"
changes_all="$(wc -l < "$scratch/changes.txt")"
if [ "$changes_all" != "$((changes_a + changes_m + changes_d))" ]; then echo "the diff holds a status other than A, M or D"; exit 1; fi
if [ "$changes_d" != "$removed" ]; then echo "D lines ($changes_d) differ from the assembler's removed count ($removed)"; exit 1; fi

# Step 8: idempotence on the committed copy.
if ! npm run mirror:free -- "$wc" > "$scratch/assemble-2.log" 2>&1; then cat "$scratch/assemble-2.log"; echo "the second assembler run failed"; exit 1; fi
echo "--- assembler run 2"
cat "$scratch/assemble-2.log"
removed2="$(sed -n 's/^\[mirror-free\] removed: //p' "$scratch/assemble-2.log")"
tree2="$(sed -n 's/^\[mirror-free\] tree: //p' "$scratch/assemble-2.log")"
if [ "$removed2" != "0" ]; then echo "the second run removed $removed2 files, expected 0"; exit 1; fi
if [ "$tree2" != "$tree" ]; then echo "the second run's tree hash differs: $tree2 vs $tree"; exit 1; fi
git -C "$wc" status --porcelain > "$scratch/status-after-2.txt"
if [ -s "$scratch/status-after-2.txt" ]; then echo "the scratch mirror is dirty after the second run"; cat "$scratch/status-after-2.txt"; exit 1; fi

# Step 9: the release assets as Block N will attach them.
wporg_zip_sha="$(sha256sum build/wporg/section-editor-kit.zip | cut -d' ' -f1)"
update_json_sha="$(sha256sum build/github/update.json | cut -d' ' -f1)"
if [ "$github_zip_sha" = "$wporg_zip_sha" ]; then echo "the two channels' ZIPs are identical"; exit 1; fi
echo "--- release assets (exact file names for Block N)"
echo "asset: $(basename build/github/section-editor-kit.zip) sha256 $github_zip_sha"
echo "asset: $(basename build/github/update.json) sha256 $update_json_sha"
manifest_sha="$(jq -r '.sha256' build/github/update.json)"
manifest_version="$(jq -r '.version' build/github/update.json)"
manifest_package="$(jq -r '.package' build/github/update.json)"
if [ "$manifest_sha" != "$github_zip_sha" ]; then echo "update.json's sha256 field ($manifest_sha) is not the github ZIP's ($github_zip_sha)"; exit 1; fi
unzip -p build/github/section-editor-kit.zip section-editor-kit/section-editor-kit.php > "$scratch/main-file.php"
zip_version="$(sed -n 's/^ \* Version: *//p' "$scratch/main-file.php" | sed -n '1p')"
if [ -z "$zip_version" ]; then echo "could not read the Version: header from the ZIP's main file"; exit 1; fi
if [ "$manifest_version" != "$zip_version" ]; then echo "update.json's version ($manifest_version) is not the ZIP's main-file Version ($zip_version)"; exit 1; fi
if [ "$manifest_package" != "https://github.com/worldofth/section-editor-kit/releases/download/$manifest_version/section-editor-kit.zip" ]; then echo "update.json's package URL does not name its own version: $manifest_package"; exit 1; fi

# Step 10: the values the real run must reproduce (the evaluator and the execute gate grep these).
echo "--- rehearsal values"
echo "rehearsal_github_zip_sha256: $github_zip_sha"
echo "rehearsal_wporg_zip_sha256: $wporg_zip_sha"
echo "rehearsal_update_json_sha256: $update_json_sha"
echo "rehearsal_version: $zip_version"
echo "rehearsal_clone_start_tree: $clone_start_tree"
echo "rehearsal_files: $files"
echo "rehearsal_tree_hash: $tree"
echo "rehearsal_removed: $removed"
echo "rehearsal_git_tree: $(git -C "$wc" rev-parse 'HEAD^{tree}')"
echo "rehearsal_tracked: $tracked"
echo "rehearsal_executables: $executables"
echo "rehearsal_mirror_files: $mirror_files"
echo "rehearsal_changes: A $changes_a, M $changes_m, D $changes_d"
echo "rehearsal_idempotent: yes"

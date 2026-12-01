#!/usr/bin/env bash
# Rehearse the extraction of one site (docs-site | marketing-site) in a throwaway
# location OUTSIDE the monorepo. Read-only against the monorepo: every write-capable
# git command below targets "$R" (a scratch copy) or clones into "$C" (scratch).
#
# usage: bash rehearse-extraction.sh <docs-site|marketing-site>
#
# What it proves: a clean-slate `git init` + `git add -A` of the site tree (honouring
# only the site's OWN .gitignore) yields a repo that, freshly cloned, runs
# npm ci + type-check + build + test (+ site-specific checks) with nothing outside it.
set -euo pipefail
REPO=/data/projects/wp-component-editor
SITE="${1:?usage: rehearse-extraction.sh <docs-site|marketing-site>}"
case "$SITE" in docs-site|marketing-site) ;; *) echo "bad site"; exit 1;; esac
SCRATCH="$(mktemp -d)"
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch dir"; exit 1; }
case "$(realpath "$SCRATCH")" in "$REPO"|"$REPO"/*) echo "scratch is inside the repo"; exit 1;; esac
trap 'rm -rf "$SCRATCH"' EXIT
echo "scratch: $SCRATCH"
R="$SCRATCH/rehearsal/$SITE"; C="$SCRATCH/clone/$SITE"
mkdir -p "$R"
# working-tree copy of the site; deps/VCS excluded (build outputs are left to the site's own .gitignore)
rsync -a --exclude node_modules --exclude .git "$REPO/$SITE/" "$R/"
git -C "$R" init -q -b main
test "$(git -C "$R" rev-parse --show-toplevel)" = "$(realpath "$R")"   # never let git walk up to the monorepo
git -C "$R" add -A
git -C "$R" -c user.name=rehearsal -c user.email=rehearsal@example.invalid -c commit.gpgsign=false commit -q -m rehearsal

# ignore parity: monorepo-tracked set vs what the nested .gitignore lets in
git -C "$REPO" ls-files -- "$SITE" | sed "s|^$SITE/||" | sort > "$SCRATCH/mono.txt"
git -C "$R" ls-files | sort > "$SCRATCH/nested.txt"
echo "--- parity diff (< monorepo only, > nested only)"; diff "$SCRATCH/mono.txt" "$SCRATCH/nested.txt" || true
echo "--- monorepo-tracked file count: $(wc -l < "$SCRATCH/mono.txt")"
echo "--- nested file count: $(wc -l < "$SCRATCH/nested.txt")"

# hard stops on content that must never be committed
if rg -q '(^|/)(node_modules|dist|\.astro|\.netlify)/|(^|/)\.env' "$SCRATCH/nested.txt"; then echo "FORBIDDEN PATH"; exit 1; fi
if git -C "$R" grep -q 'phc_'; then echo "POSTHOG KEY"; exit 1; fi

# fresh clone + gates
git clone -q "$R" "$C"
cd "$C"
test "$(git rev-parse --show-toplevel)" = "$(realpath "$C")"
NPM_CI_PATH=registry
if ! npm ci; then
  # Documented fallback (registry unreachable): copy the REAL node_modules into the clone.
  # `cp -a`, never a symlink (a symlink would resolve back through the monorepo).
  echo "npm ci failed; falling back to cp -a of $REPO/$SITE/node_modules"
  rm -rf "$C/node_modules"
  cp -a "$REPO/$SITE/node_modules" "$C/node_modules"
  NPM_CI_PATH=cp-a-fallback
fi
echo "NPM_CI_PATH: $NPM_CI_PATH"
npm run type-check
npm run build 2>&1 | tee "$SCRATCH/build.log"
npm run test

# site-specific assertions
case "$SITE" in
  docs-site)
    npm run check:field-reference
    ;;
  marketing-site)
    # standalone case: the monorepo themes are unreachable, so the build must skip
    # regeneration and ship the COMMITTED ZIP unchanged
    rg -q 'theme source not reachable' "$SCRATCH/build.log"
    test -f dist/downloads/starterkit-kit.zip
    DIST_SHA="$(sha256sum dist/downloads/starterkit-kit.zip | cut -d' ' -f1)"
    MONO_SHA="$(sha256sum "$REPO/marketing-site/public/downloads/starterkit-kit.zip" | cut -d' ' -f1)"
    echo "dist zip sha256:        $DIST_SHA"
    echo "monorepo zip sha256:    $MONO_SHA"
    test "$DIST_SHA" = "$MONO_SHA"
    echo "ZIP HASH MATCH"
    ;;
esac
echo "REHEARSAL OK: $SITE"

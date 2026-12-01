# Extraction runbook: docs-site + marketing-site (ms-8-2)

Executed by the orchestrator in the main thread, only after a human says `EXECUTE`. On `ABORT`, run block X instead of B through E.

Every block is one self-contained Bash call: it starts with `set -euo pipefail` and `cd /data/projects/wp-component-editor`, and assumes no variable from an earlier block.

Placeholders (the only ones in this file):

- `<MONO_SHA>`: the literal short SHA printed by block A. Substitute it by hand into D1 and D2.
- `<DOCS_COUNT>` = `128` and `<MARKETING_COUNT>` = `74`. Already filled in below, from the rehearsal (docs-site: 127 monorepo-tracked + `netlify.toml`; marketing-site: 73 monorepo-tracked + the committed ZIP).
- `<CO_AUTHORED_BY>`: the orchestrator's own commit trailer.
- `<URL>`: optional remotes, block E only.

State at the time of writing: monorepo HEAD `062f57b8`; neither site has a `.git`; the in-site edits listed in block A are unstaged.

---

## Block A: preconditions (read-only)

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

test ! -e docs-site/.git
test ! -e marketing-site/.git
git diff --cached --quiet

# exactly the in-site changes ms-8-2 made (.context/ is excluded: bookkeeping changes there before the gate)
cat > /tmp/ms82-expected-status.txt <<'EOF'
 M marketing-site/.gitignore
 M marketing-site/astro.config.mjs
 M marketing-site/netlify.toml
 M marketing-site/scripts/build-kit-zip.mjs
?? docs-site/netlify.toml
?? marketing-site/public/downloads/starterkit-kit.zip
EOF
git status --porcelain --untracked-files=all -- . ':(exclude).context' > /tmp/ms82-actual-status.txt
diff /tmp/ms82-expected-status.txt /tmp/ms82-actual-status.txt
rm -f /tmp/ms82-expected-status.txt /tmp/ms82-actual-status.txt

# root files B will touch must still be in their expected shape
test -f netlify.toml
rg -q '^\s*base = "docs-site"' netlify.toml
# (a bare `! cmd` is ignored by errexit, so use if)
if rg -q '^/docs-site/$|^/marketing-site/$' .gitignore; then echo "root .gitignore already has the entries"; exit 1; fi

echo "MONO_SHA=$(git rev-parse --short HEAD)"
```

Pass: no output from `diff`, and a `MONO_SHA=` line. Copy that SHA into D1 and D2.

---

## Block B: monorepo root edits (EXECUTE only)

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

# root .gitignore currently has NO trailing newline: add one first so the append starts on its own line
if [ -n "$(tail -c1 .gitignore)" ]; then echo >> .gitignore; fi
cat >> .gitignore <<'EOF'

# docs-site/ and marketing-site/ are independent nested git repos inside this
# working tree (each has its own .git and its own history). The monorepo no
# longer tracks them; anchored so no other path is matched.
/docs-site/
/marketing-site/
EOF

# docs-site's Netlify config now lives at docs-site/netlify.toml
rm netlify.toml

tail -n 10 .gitignore
test ! -e netlify.toml
```

---

## Block C: untrack (never `git rm` without `--cached`)

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

git rm -r --cached --quiet docs-site marketing-site
test -z "$(git ls-files docs-site marketing-site)"

# two SEPARATE checks: a combined call passes if either path is ignored
git check-ignore -q docs-site/package.json
git check-ignore -q marketing-site/package.json

# the working tree must be intact
test -f docs-site/package.json
test -f marketing-site/package.json
test -f marketing-site/public/downloads/starterkit-kit.zip
echo "untracked OK"
```

---

## Block D1: docs-site nested init and commit

Substitute `<MONO_SHA>` and `<CO_AUTHORED_BY>` before running.

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

git -C docs-site init -q -b main
# without this, a missing nested repo makes the next commands act on the monorepo
test "$(git -C docs-site rev-parse --show-toplevel)" = "/data/projects/wp-component-editor/docs-site"
git -C docs-site add -A

# hard stops, before any commit
if git -C docs-site ls-files | rg -q '(^|/)(node_modules|dist|\.astro|\.netlify)/|(^|/)\.env'; then echo "FORBIDDEN PATH"; exit 1; fi
if git -C docs-site grep --cached -q 'phc_'; then echo "POSTHOG KEY"; exit 1; fi
test "$(git -C docs-site ls-files | wc -l)" -eq 128

git -C docs-site commit -q \
  -m "Initial commit: extract docs-site from the wp-component-editor monorepo at <MONO_SHA>" \
  -m "<CO_AUTHORED_BY>"
git -C docs-site rev-parse HEAD
git -C docs-site status --porcelain
```

## Block D2: marketing-site nested init and commit

Substitute `<MONO_SHA>` and `<CO_AUTHORED_BY>` before running.

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

git -C marketing-site init -q -b main
test "$(git -C marketing-site rev-parse --show-toplevel)" = "/data/projects/wp-component-editor/marketing-site"
git -C marketing-site add -A

if git -C marketing-site ls-files | rg -q '(^|/)(node_modules|dist|\.astro|\.netlify)/|(^|/)\.env'; then echo "FORBIDDEN PATH"; exit 1; fi
if git -C marketing-site grep --cached -q 'phc_'; then echo "POSTHOG KEY"; exit 1; fi
test "$(git -C marketing-site ls-files | wc -l)" -eq 74
# the committed starter-kit ZIP and the OG fonts must be in the commit
git -C marketing-site ls-files --error-unmatch public/downloads/starterkit-kit.zip
git -C marketing-site ls-files --error-unmatch scripts/og-source/fonts/OFL.txt

git -C marketing-site commit -q \
  -m "Initial commit: extract marketing-site from the wp-component-editor monorepo at <MONO_SHA>" \
  -m "<CO_AUTHORED_BY>"
git -C marketing-site rev-parse HEAD
git -C marketing-site status --porcelain
```

---

## Block E: optional remotes (only for URLs the human supplied; no push)

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

git -C docs-site remote add origin <URL>
git -C marketing-site remote add origin <URL>
git -C docs-site remote -v
git -C marketing-site remote -v
```

Run only the line(s) for which a URL was given.

---

## Block X: ABORT only (instead of B through E)

Reverts this task's prepared in-site edits so an aborted task commits only bookkeeping. The path list matches the generator handoff's file list.

```bash
set -euo pipefail
cd /data/projects/wp-component-editor

# tracked files this task modified
git restore --source=HEAD --worktree -- \
  marketing-site/.gitignore \
  marketing-site/astro.config.mjs \
  marketing-site/netlify.toml \
  marketing-site/scripts/build-kit-zip.mjs

# new file this task created inside the sites
rm -f docs-site/netlify.toml

# marketing-site/public/downloads/starterkit-kit.zip is NOT removed: it existed before this task as a
# gitignored build output (regenerated by `npm run build:kit`). With .gitignore restored it is ignored again.

test -z "$(git status --porcelain -- docs-site marketing-site)"
git check-ignore -q marketing-site/public/downloads/starterkit-kit.zip
echo "abort OK"
```

---

## End-of-task commit note

After documentation, the orchestrator's normal task commit records: the staged deletions of both sites (block C), the root `.gitignore` append, the root `netlify.toml` removal, and the `.context/` bookkeeping. Because both sites are now ignored, `git add -A` at the root will not re-add them. **Nobody may use `git add -f` on a site path.**

## Recovery notes

- A failure in A changes nothing.
- A failure in B, or in C before `git rm` ran: `git restore --source=HEAD --worktree -- .gitignore netlify.toml`.
- A failure after C and before any nested commit: `git restore --staged docs-site marketing-site` re-tracks the sites. Then revert B as above.
- A half-initialized `<site>/.git` (from D, before its commit) may be removed only with the human's explicit permission.
- Never use `git clean`, `git reset --hard`, or `rm -rf` on a site directory.

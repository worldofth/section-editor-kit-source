# Review Fix — ms-review-full: full-spec review (marketing-site)

You remediate the approved findings from the full-spec review. This prompt adapts `.context/praxis/templates/review/review-fix.md`. Follow that template's methodology: assess each approved finding for inline fix vs task creation, execute, validate, apply lesson and template changes inline, and recommend for or against a re-review.

Review report: `.context/praxis/specs/marketing-site/reviews/full-spec-review.md`. Spec path: `.context/praxis/specs/marketing-site`. Working directory: `/data/projects/wp-component-editor/`.

## Scope is already decided: honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply. It also recorded the four closure sign-offs (A5 disposition, `follow-up.md` scope, impressum placeholder, coordination-note merge) and the browser spot-check resolution. Read `handoffs/human-decision-result-1.md`. Do NOT re-ask the human for scope; execute the recorded decisions. This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.

## Git: three repositories, and you commit in none of them

`docs-site/` and `marketing-site/` are independent nested git repos that the monorepo gitignores. You run no state-changing git command in any real repository: no `add`, `commit`, `rm`, `mv`, `init`, `checkout`, or `apply` (`agent-git-discipline`). The one exception is the scratch clone in the validation section below, which lives in a `mktemp -d` directory outside the monorepo. Your changes stay uncommitted in the working trees. The orchestrator commits everything once, **after the documentation step returns**, following the per-repository commit plan the documentation step writes from your changed-files list. Each change must be committed in the repository that owns the file:

- `.context/` praxis files, the root `README.md`, root configs → the **monorepo**.
- anything under `marketing-site/` → `git -C marketing-site …`.
- anything under `docs-site/` → `git -C docs-site …`.

A monorepo `git add marketing-site/...` fails because the path is ignored, and `git add -f` would silently re-track the site and undo the extraction. So your handoff MUST include a **per-repository changed-files list** (three headed lists, an empty one stated as "none"). This is the orchestrator's commit plan.

## Closure-review specifics: likely fix shapes

A full-spec review at closure mostly surfaces documentary gaps, because the eight phase reviews already caught code-level issues.

- **A5 (or any non-terminal AVL row).** Replace the row's `Current Status` cell with the exact text the human signed off (sign-off 1). The bare word `Pending` must not remain in that cell, because template 5b reads it as non-terminal whatever else the row says. Do not claim a live check that never ran. If the `Validated When` cell contradicts the signed-off status (at authoring time it read "Phase 7 (ms-7-1) — code-side reconciliation partial"), align it too; it is ordinary prose, not token text. In the Outcome cell, reword only the prose sentence that contradicts the new status (at authoring time: "A5 stays Pending until the live configuration and runtime account binding are complete.") so it says that the live-key dimension is intentionally deferred, pointing at `follow-up.md` if it is being written. That sentence is ordinary prose and may be edited. Leave the row's embedded `[ms-7-1]` `COORDINATION-NOTE (open): …` token byte-for-byte as it is: it is the AVL anchor copy, the one allowed duplicate of the live progress copy, and its body is never rewritten. After the edit, run `git diff -- .context/praxis/specs/marketing-site/spec.md`, confirm non-empty hunks against the changed row, and quote the changed row in the handoff.
- **Coordination-note register hygiene.** Follow this closure register model exactly; it matches the docs-site closure precedent and the review's section D table.
  - The register is `progress/` plus `spec.md` only. Never edit `tasks/*/handoffs/*.md`, which are frozen records.
  - For each still-deferred item, the **newest existing `(open)` copy stays as the single live copy**: the `session-028.md` copies, and `session-029.md:91` for `[ms-8-review]`, unless the review's table says otherwise. The `[ms-7-1]` token in A5's row in `spec.md` is the one allowed anchor duplicate.
  - Find every copy with `rg -n -F '<origin tag>' .context/praxis/specs/marketing-site/progress .context/praxis/specs/marketing-site/spec.md`, using `-e` or `--` if the tag starts with a dash. Flip every **older** copy in place to `COORDINATION-NOTE (closed: superseded by <file of the surviving copy>): …`, keeping the body verbatim and changing only the state token.
  - **Never rewrite an existing note body**, even to fix a stale value. The `[ms-6-2]` body's outdated wp.org URL stays as written; the correct value lives in `follow-up.md` and the plugin-directory-submission inbound pointer.
  - **Merge (sign-off 4), if approved.** Flip **every** `[ms-7-2]` and `[ms-8-2]` copy, current and older alike, directly to `COORDINATION-NOTE (closed: merged into the session-NNN closure token): …`, where NNN is the progress index's `last_session + 1` (the session the documentation step will write). This is the one canonical merge-flip text, so do not chain older copies through a `superseded by` flip. Then copy the review's exact merged-token text into your handoff under a heading `## New register tokens for documentation`, for the documentation step to emit verbatim in the closure session. Do the same for an impressum token if sign-off 3 registered one. These are the only new tokens. Each entry you hand over must be the **complete line, starting with `COORDINATION-NOTE (open):`**, so documentation emits it as-is without adding a marker. Append `; see follow-up.md` to a new token only if `follow-up.md` is actually being written.
  - Under the same handoff heading, list the **expected post-fix result** of `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/marketing-site/progress .context/praxis/specs/marketing-site/spec.md`: every line that should still match, each labelled "live copy", "AVL anchor", or "prose mention (not a token)". The pattern also matches sentences that merely mention the marker, for example in `session-018.md`, `session-020.md`, and `session-027.md`. Add the new tokens as "to be emitted by documentation". The documentation step checks its sweep against this list.
- **`follow-up.md`.** If approved, write `.context/praxis/specs/marketing-site/follow-up.md` from the review's section F draft as amended by the human. Mirror `.context/praxis/specs/docs-site/follow-up.md`: a header stating the closure task and date, a "Not a closure summary" paragraph, one `### N.` stub per item with Source, Priority, Scope, and Rationale for deferral, grouped by owner, and a "Process Notes (no successor-spec work owed)" section. Every item cites its source. A surviving live token is cited by `file:line` (never a copy you just flipped), a new token as "ms-review-full closure session (session-NNN)" where NNN is the progress index's `last_session + 1`, and a decision by its handoff `file:line`.
- **Stale legal-review comment** (if scoped in). Correct the `marketing-site/src/pages/terms.astro` header comment so that only the impressum identity reads as pending; the MIT, GPL, and no-warranty clauses were accepted at ms-5-review. This is a comment-only change inside the nested repo, so list it under marketing-site. It is still a `src/` change, so it falls under the source-change rule below. For a comment-only frontmatter edit, the sufficient re-run is `marketing-build`, `marketing-type-check`, and `marketing-test`, plus the clone-with-delta build described there. The rewritten comment must **not contain the literal substring `<script`**. That substring in `.astro` frontmatter breaks `astro dev` on Astro 7.3.2–7.3.5, which is exactly the hazard `f234f60d` worked around in `Analytics.astro` and `Lightbox.astro`. Confirm with `rg -n -F '<script' marketing-site/src/pages/terms.astro` that no new hit appears in the frontmatter.
- **Impressum placeholder.** Register it as the human decided, normally as a pre-launch-checklist item in `follow-up.md` citing `ms-5-review/handoffs/human-decision-result-1.md` and the current placeholder in `marketing-site/src/pages/terms.astro` and `src/components/sections/Footer.astro`. Do not invent a real identity or address. The placeholder stays until the maker supplies one.
- **plugin-directory-submission inbound pointer.** If the review found the inbound pointer missing or carrying the wrong placeholder value, correct `.context/praxis/specs/plugin-directory-submission/spec.md`'s `## Inbound Coordination Notes` entry. That file belongs to another active spec, so change only that entry.
- **A missing canonical phase review** (backstop only; all eight were present at authoring). Copy the per-task `handoffs/review-result-1.md` into `reviews/phase-{N}-review.md`.
- **A code or config fix inside a nested repo** (for example a hardcoded URL, a gate repair, a sitemap/flag seam the human scoped in). Make it in the site's working tree and list it under that repo in the handoff. If the fix touches the ZIP's inputs, regenerate the ZIP with `npm run build:kit` from inside `marketing-site/` in the monorepo working tree; never hand-assemble or hand-edit it (`schema-generation-invariant`).

A real product defect surfaced at the closure gate (a fresh clone that fails to build, an unguarded out-of-tree read, a stale copy) is correctness-first. If it is not trivially in scope, escalate it for a human decision or a dedicated remediation task rather than patching unreviewed code here.

## Validation after fixes: the closure gate set when a site changed

If your remediation is documentary only (`spec.md`, `progress/` token flips, `follow-up.md`, the plugin-directory-submission pointer, lesson or template edits), no build gate is affected. Confirm with `git -C marketing-site status --porcelain` and `git -C docs-site status --porcelain` that both nested repos are untouched, and state that in the handoff.

If any fix touches a nested repo's `src/`, `scripts/`, `kit/`, `public/`, `astro.config.mjs`, `package.json`, or `netlify.toml`, the review's recorded "green at HEAD" lapses. The three-gate default is not sufficient here. At closure the template's "Post-closure-audit source changes" option (b), handing residual gates downstream, is **not available**. The documentation step runs no tests, and no further review follows before `ms-final` closes the spec, so delegated gates would never run. You must run the gate set yourself:

- Re-run that site's in-place tokens from `config/commands.json` (`marketing-build`, `marketing-type-check`, `marketing-test`, or the four `docs-*` tokens) and the four monorepo root gates (`type-check`, `lint`, `test`, `build`).
- Run a **clone-with-delta** build of the changed nested repo. Your edits are uncommitted, and `git clone` copies HEAD, not the working tree, so a plain clone would re-prove the old tree and report a false green. Run the block below **as one Bash call**, because shell variables do not survive between calls. It runs under `bash` via a heredoc, because the interactive shell is zsh. Set `SITE` to `marketing-site` or `docs-site`, and run it once per changed site:

  ```bash
  bash <<'EOF'
  set -uo pipefail
  ROOT=/data/projects/wp-component-editor
  SITE=marketing-site            # or docs-site
  REPO="$ROOT/$SITE"
  TMP=$(mktemp -d); LOG=$(mktemp -d)
  case "$(realpath "$TMP")/" in "$ROOT"/*) echo "ABORT: scratch dir inside repo"; exit 1;; esac
  git clone -q "$REPO" "$TMP/$SITE" || { echo "ABORT: clone failed"; exit 1; }
  [ "$(git -C "$TMP/$SITE" rev-parse --show-toplevel)" = "$(realpath "$TMP/$SITE")" ] || { echo "ABORT: toplevel mismatch"; exit 1; }
  if ! git -C "$REPO" diff --quiet HEAD; then
    git -C "$REPO" diff --binary HEAD | git -C "$TMP/$SITE" apply || { echo "ABORT: apply failed"; exit 1; }
  fi
  git -C "$REPO" ls-files --others --exclude-standard -z | while IFS= read -r -d '' f; do
    mkdir -p "$TMP/$SITE/$(dirname "$f")" && cp -a "$REPO/$f" "$TMP/$SITE/$f"
  done
  cd "$TMP/$SITE" || exit 1
  if npm ci >"$LOG/ci.log" 2>&1; then echo "deps: npm ci"
  else rm -rf node_modules; cp -a "$REPO/node_modules" . && echo "deps: copied node_modules (npm ci failed; see $LOG/ci.log)"; fi
  GATES="build type-check test"; [ "$SITE" = docs-site ] && GATES="$GATES check:field-reference"
  for g in $GATES; do npm run "$g" >"$LOG/$g.log" 2>&1; echo "$g exit=$?"; done
  cd / && rm -rf "$TMP"
  echo "logs: $LOG"
  EOF
  ```

  What the block does: it asserts the scratch directory is outside the monorepo, and asserts the clone's top level before writing. The `diff --quiet` guard skips `git apply` when there are only new files, since `git apply` exits 128 on an empty patch. `git diff --binary HEAD` captures staged and unstaged edits, deletions, and the binary ZIP. Untracked non-ignored files are copied with their directories created. This is the fenced-rehearsal exception in `agent-git-discipline`: `clone` and `apply` write only inside the scratch clone, so never point either at a real repository. Read the printed exit codes and the logfiles; any non-zero gate is a failure to fix.
- If a rendered surface changed (markup, styles, or behaviour; not a comment), run the affected agent-browser checks against `npm run preview`.

If any of these cannot be run, say so explicitly in the handoff under a heading `## Unrun closure gates`, naming each gate and why. The documentation step reads that heading and fails the task so the closure re-proof re-runs, instead of letting `ms-final` close the spec on a lapsed "green at HEAD".

Fix every validation failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). Capture exit codes with a logfile and `$?`, not `| tail`.

Apply approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline. They are metadata, so apply them regardless of the code-fix path. Use the two-step pattern for a new lesson: write `lessons/{id}.md`, then edit `lessons/index.yaml` and increment `total_lessons`. Update `templates/composition-diagram.md` if any template file was added, renamed, or removed.

## Output

**Do not write a progress session or edit `progress/index.yaml`.** The review-fix template's output section describes writing a session file; in this pipeline the documentation step owns the closure session (`last_session + 1`). Your output is the handoff file `handoffs/review-fix-result-1.md`, plus the working-tree edits.

Return the review-fix handoff per the template's output format, minus the progress session. Include each approved item and what was done, the per-repository changed-files list, the quoted AVL row diff if a row changed, the coordination-note flips (`file:line` before and after), the `## New register tokens for documentation` section (new tokens verbatim plus the expected post-fix sweep list), validation results, and a re-review recommendation. A re-review is usually unnecessary for documentary-only fixes and recommended for any nested-repo source change or escalated defect. All remediation must land before the spec leaves `active.yaml`; `ms-final` is the next task and records the spec as completed in place.

After completing all work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`.

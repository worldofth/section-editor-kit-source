# Audit Procedure — cef-3-1

This is the concrete runbook for the showcase.yaml round-trip audit. Execute the steps in order. Do not skip steps. Do not modify any file outside `.claude/specs/config-editor-fixes/findings.md` (and throw-away `/tmp/` snapshots).

## Prerequisites

Verify before starting:

1. `git status` shows a clean working tree. If uncommitted changes exist, stop and surface to the human — you do not want to contaminate the audit with unrelated edits.
2. `make ps` shows the WordPress Docker containers running. If not, run `make up` (per `.claude/config/commands.json` `wordpress.docker-start`) and wait for the site to be reachable.
3. `make isAccessible` (or equivalent `site-check`) returns success.

## Step 1 — Snapshot pre-save state

Copy the showcase fixture to a throw-away path:

```bash
cp site/web/app/themes/sage/resources/views/blocks/showcase.yaml /tmp/showcase-pre.yaml
```

Also capture the SHA for an integrity check:

```bash
sha256sum site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-pre.sha256
```

Note the line count — you will cite pre-save line numbers in `findings.md`:

```bash
wc -l /tmp/showcase-pre.yaml
```

## Step 2 — Drive the WordPress save through the config editor

Use `agent-browser` per the patterns defined in [.claude/templates/evaluator/prompt.md](.claude/templates/evaluator/prompt.md) (Phase 2 "Browser Testing" section), even though you are the generator — the same agent-browser patterns apply. Read `.claude/config/commands.json` for `wordpress.login-url`, `wordpress.credentials`, and `browser-testing.wp-login-flow`.

The concrete flow:

1. `agent-browser --help` — refresh your knowledge of the current CLI.
2. `agent-browser set viewport 1280 900` — avoid overlay clipping.
3. `agent-browser open <login-url>` where `<login-url>` is `wordpress.login-url` from commands.json.
4. `agent-browser snapshot -i` to capture form refs.
5. Fill username + password using the `@ref` values from the snapshot (credentials come from `wordpress.credentials`). Submit.
6. Navigate directly to the edit page — do NOT click through the admin menus (unreliable). Use:
   `agent-browser navigate https://<domain>/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`
   where `<domain>` is `wordpress.domain` from commands.json.
7. Wait for the editor form to load. `snapshot -i` again to confirm the editor rendered.
8. Locate the Save button via `@ref` from the latest snapshot. Do NOT use label text. Click it.
9. Wait for the save success notice. `snapshot -i` and confirm the notice is present.
10. Take one checkpoint screenshot to the task's handoff screenshots directory — create `handoffs/screenshots/` first if it does not exist: `mkdir -p .claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/screenshots && agent-browser screenshot .claude/specs/config-editor-fixes/tasks/cef-3-1/handoffs/screenshots/save-success.png`.
11. `agent-browser close`.

If the save produces a 500 error or any other crash, STOP. Do not try to fix it. Record the crash details in your handoff deviations section and surface to the human — Phase 1 may need to be re-opened. In that case, findings.md should record a single entry noting the save path is still broken and the audit could not complete.

## Step 3 — Capture the round-trip diff

Once the browser save has landed, inspect what changed on disk:

```bash
git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff.patch
```

Also compute the post-save SHA for the report:

```bash
sha256sum site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-post.sha256
```

If the diff is empty, the round-trip is byte-identical — this is unlikely given known drifts, but if it happens, `findings.md` says so plainly and lists only the Cosmetic section's header saying "no cosmetic changes" and "Out-of-scope observations" if any. Do not fabricate findings.

## Step 4 — Categorise each difference

Walk the diff top-to-bottom. For every hunk, decide:

- **Data Loss** — a key, value, or nested structure present in `/tmp/showcase-pre.yaml` is absent in the saved version. Check carefully for silent drops: `children.sections[].fields`, `triggersPreviewRefresh: true`, `_id` fields (these SHOULD be stripped — that is expected, note it once in Cosmetic), option lists inside select/radio/checkbox fields, nested validation rules.
- **Shape Drift** — structure is preserved but the form changed. Scalar↔array coercion, object↔handle-string coercion (watch for `children.sections` being flattened to a handle-string array — this is the known Phase-4 fix target), key renames (e.g., `showWhen` object becoming `showWhenField`+`showWhenValue`), ordering changes inside a map that affect schema interpretation.
- **Cosmetic** — quote style, whitespace, blank lines, YAML-comment loss, key re-ordering within a map, flow vs block style of empty arrays.

If a single diff hunk mixes categories, split it across sections.

For each non-cosmetic finding, locate the suspected transformer code path:

- Save-direction drifts: look inside `buildTypeOptionsForConfig` and siblings in [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php). The `case 'post-object':` around line 527 and the `children` save path around lines 607-620 are primary candidates, but do not assume — read the file and match the key you saw drift to the `case` statement that handles it.
- Load-direction drifts: look inside `unflattenTypeOptionsToEditor` (around line 955 onward) and the children load path around lines 871-883.
- Common-options flattening (`showWhen`, `adornment`): lines 674-694 region — but verify in the live file.

Cite the file by path + line range or by function name. When in doubt, write "Unknown — to be located during Phase 4 triage" rather than speculate.

## Step 5 — Write findings.md

Create `.claude/specs/config-editor-fixes/findings.md` using the structure defined in the generator prompt. One finding per subsection under Data Loss and Shape Drift. Group cosmetic changes by category with counts, not per-line bullets.

## Step 6 — Restore the fixture

Revert the browser-save mutation so the working tree contains no code changes:

```bash
git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml
```

Verify:

```bash
git status
```

The only modified/new file reported should be `.claude/specs/config-editor-fixes/findings.md`. Screenshots under the task's `handoffs/screenshots/` directory are expected — those are task artifacts and will be committed with the rest of the task folder.

If `git status` shows anything else modified, STOP. Do not silently `git checkout` other files. Surface to the human — something unexpected happened during the browser session.

## Step 7 — Self-check before handoff

Before writing your handoff:

- `findings.md` exists and is non-empty.
- Every Data Loss and Shape Drift finding has a "Suspected transformer location" line.
- The file is readable — headings resolve, tables are well-formed.
- `git status` reports only `.claude/specs/config-editor-fixes/findings.md` (and any screenshot files under `handoffs/screenshots/`).
- `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml` is empty.

If any of these fail, fix before handing off — but only by editing `findings.md`, never by editing code.

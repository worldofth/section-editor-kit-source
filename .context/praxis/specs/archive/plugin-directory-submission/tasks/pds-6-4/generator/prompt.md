# Generator: pds-6-4 — Land the [ms-6-2] README wp.org URL swap and regenerate the starter-kit ZIP

You are a generator making a small edit in the **nested marketing-site repository** and regenerating its committed starter-kit ZIP. The free plugin is now listed on WordPress.org (pds-6-3), so the starter kit's README can point at the real listing instead of a placeholder. Regenerating the ZIP also ships pds-2-2's Sage opt-in filter inside the packaged `starterkit` theme. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/plugin-directory-submission`.

Follow `.context/praxis/templates/generator/general.md` for working discipline: predecessor handoff runtime reads, the runtime-read list (empty `context` array by design), Read-before-Edit, and § Shell (zsh) hazards. This prompt adds the task specifics.

Every codebase fact in this prompt was true at authoring time (2026-10-07) and is a hypothesis at dispatch time. Verify each against the live tree before relying on it.

**Scratch convention.** Create one scratch dir outside the repo with `mktemp -d`, print its path, and use that literal path (written `<scratch>` below) in every later Bash call.

## Two repositories (lesson `nested-repo-extraction-inheritance-breaks`, prescribed)

`marketing-site/` is its own git repository inside the monorepo working tree, ignored by the monorepo. Three things follow:

- **Search it with an explicit path.** Whether a search from the monorepo root sees the nested repo depends on ignore files (a tracked root `.ignore` currently re-includes it), so never rely on that. Write `rg -n '<pattern>' marketing-site/kit` (or run from inside it), and pair every search with a positive control.
- **Its state is `git -C marketing-site …`.** The monorepo's `git status` cannot see your edit.
- **Its gates are its own** (`cd marketing-site && npm run build`, `npm run test`). The monorepo's root lint and test do not cover it.

You do not commit in either repository. The documentation step writes a commit message for each, and the orchestrator makes both commits.

## Step 0 — Runtime reads

- The listing URL: `.context/praxis/specs/plugin-directory-submission/tasks/pds-6-3/handoffs/`. Read the latest `submission-result-<n>.md`. It starts with machine-readable lines, and must have `decision: listed`; take the `slug:` and `listing_url:` lines from it. That handoff is the only source of the URL. Confirm it yourself: `curl -sS -o /dev/null -w '%{http_code}' -L '<listing URL>'` must print 200. If no `listed` result exists, stop, and write a generator result whose first line is `blocked: pds-6-3 not listed`, changing nothing.
- `spec.md` § Inbound Coordination Notes, the `[ms-6-2]` entry: the file, the placeholder, and the regeneration procedure.
- `marketing-site/kit/README.md`, in full. At authoring time, lines 16-23 read "Download the plugin from WordPress.org:", a fenced block holding `https://wordpress-org.example.invalid`, then the sentence "(This URL is a placeholder: swap it for the real WordPress.org listing once the plugin is published there.)"
- `marketing-site/scripts/build-kit-zip.mjs`: its header comment (maintenance and determinism) and the README pin (around :75-79). It reads the starter themes from the monorepo's `site/web/app/themes/`, so it runs only inside the monorepo tree. `npm run build:kit` always rebuilds (it calls the builder with `force: true`). The "ZIP is fresh" skip applies only to the non-forced hook that marketing-site's `npm run build` runs, so do not expect it here. It self-checks that the monorepo theme trees are byte-clean afterwards. It copies `kit/README.md` to the ZIP root as `README.md`.
- `marketing-site/.gitignore` around its `public/downloads` lines: the ZIP is committed, and the comment says to run `build:kit` inside the monorepo tree.
- `.context/praxis/specs/marketing-site/progress/session-028.md`, the live register copy of `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` (around line 87). **It names the placeholder as `https://wordpress.org/plugins/`, but the README actually carries `https://wordpress-org.example.invalid`.** Trust the README. Your sweeps cover both strings.
- This spec's open notes addressed here: `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-4' .context/praxis/specs/plugin-directory-submission/progress/` (at authoring time, `[pds-2-2 → pds-6-4]`: the ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s `sek/render_mode` opt-in).

## Step 1 — The README edit

In `marketing-site/kit/README.md`, replace `https://wordpress-org.example.invalid` with the listing URL, and delete the "(This URL is a placeholder …)" sentence. Change nothing else. Then sweep the whole kit directory for any other placeholder, with a positive control:

```bash
cd /data/projects/wp-component-editor/ && rg -n -e 'example\.invalid' -e 'placeholder' -e 'wordpress\.org/plugins/\s*$' marketing-site/kit; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -c -F '<listing URL>' marketing-site/kit/README.md
```

The first must end `exit=1` with no hit; the second must print `1`. `marketing-site/src/config/urls.ts`'s `WP_ORG_URL` default is **out of scope**: it is a Netlify environment setting owned by the marketing-site live-wiring follow-up (spec § Inbound Coordination Notes, "Related, not part of this note"). Mention it in your handoff; do not edit it.

## Step 2 — Regenerate the ZIP

Run it from the monorepo tree, never by hand:

```bash
cd /data/projects/wp-component-editor/marketing-site && npm run build:kit > <scratch>/kit-1.log 2>&1; echo "exit=$?"
```

It must exit 0, rebuild, and print its byte-clean confirmation for the monorepo theme trees. Never hand-edit or hand-assemble the ZIP. Then prove determinism. Record `sha256sum marketing-site/public/downloads/starterkit-kit.zip`. Run `npm run build:kit` again (a forced rebuild), confirm from its log that it rebuilt, and check that the sha256 is identical.

## Step 3 — Verify the ZIP's contents

```bash
cd /data/projects/wp-component-editor/ && unzip -p marketing-site/public/downloads/starterkit-kit.zip README.md | rg -n -e 'example\.invalid' -e 'placeholder'; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && unzip -p marketing-site/public/downloads/starterkit-kit.zip README.md | rg -c -F '<listing URL>'
cd /data/projects/wp-component-editor/ && unzip -l marketing-site/public/downloads/starterkit-kit.zip | rg 'starterkit/app/filters\.php'
cd /data/projects/wp-component-editor/ && unzip -p marketing-site/public/downloads/starterkit-kit.zip '*starterkit/app/filters.php' | rg -n -F 'sek/render_mode'
```

The first ends `exit=1`, the second prints `1`, the third lists exactly one `starterkit/app/filters.php` (not `starterkit-classic`), and the fourth finds the filter. Read the matched lines: the filter must return `'sage'`, as pds-2-2 wrote it in `site/web/app/themes/starterkit/app/filters.php`. That closes `[pds-2-2 → pds-6-4]`. Also confirm `starterkit-classic` carries no `sek/render_mode` filter (D2 removed it): `unzip -p … '*starterkit-classic/functions.php' | rg -c -F 'sek/render_mode'` prints nothing or 0.

## Step 4 — Gates

```bash
cd /data/projects/wp-component-editor/marketing-site && npm run build > <scratch>/build.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/marketing-site && npm run test > <scratch>/test.log 2>&1; echo "exit=$?"
```

Both must exit 0. marketing-site's no-em-dash test covers `src/` only, not `kit/`, so check the README yourself. `rg -c '—' marketing-site/kit/README.md; echo "SWEEP_DONE exit=$?"` must end `exit=1` (no em dash). As a positive control, the same command on a scratch file containing one em dash prints `1`. A red gate is never out of scope (lesson `test-failures-never-out-of-scope`). Then confirm scope:

- `git -C marketing-site status --porcelain` shows exactly ` M kit/README.md` and ` M public/downloads/starterkit-kit.zip`;
- `git status --porcelain -- site/web/app/themes/` (the monorepo) is empty;
- `git -C marketing-site diff -- kit/README.md` shows only the URL line and the removed sentence.

## Boundaries

Edit only `marketing-site/kit/README.md`, and regenerate `marketing-site/public/downloads/starterkit-kit.zip` through `npm run build:kit`. Do not edit the themes, the build script, `urls.ts`, any monorepo file, either progress register, or `spec.md`. Do not commit.

## Output

Write the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Its first line is `decision: none` or `blocked: pds-6-3 not listed`. Acceptance Reasoning gives:

- the listing URL, where you read it, and its curl status;
- the README diff;
- the two `build:kit` logs' key lines, with both sha256 values;
- every Step 3 command with its output;
- both gate exit codes and the test count;
- both `git status` outputs;
- a `## Coordination-note evidence` block: `[ms-6-2, re-carried → plugin-directory-submission]` (closed by the README swap and the regenerated ZIP; note the register's wrong placeholder text) and `[pds-2-2 → pds-6-4]` (closed by the filter check).

Record any departure in Deviations with `pre_approved`/`budget_counted`. In "Lessons applied", enumerate `nested-repo-extraction-inheritance-breaks` by id (prescribed), plus any others.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

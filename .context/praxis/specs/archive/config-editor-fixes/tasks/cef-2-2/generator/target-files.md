# Target Files — cef-2-2 Dev Harness Removal

This list is authoritative. Files in the "Remove" column must be deleted (for directories, the entire subtree). Entries in the "Remove" section of multi-purpose files must have only the listed lines/keys removed. Everything in "Stays" must be left untouched.

## Remove

### Files and directories

- `src/dev/` — entire directory, including:
  - `src/dev/DevApp.tsx`
  - `src/dev/loadConfigs.ts`
  - `src/dev/main.tsx`
  - `src/dev/sampleData.ts`
  - `src/dev/configs/` — all contents (this is the `project_dev_configs_obsolete.md` memory's target)
- `dev.html` — at repo root

### Partial removals inside multi-purpose files

- `package.json` — remove these two npm scripts only:
  - `"dev:harness": "vite --open /dev.html"`
  - `"lint:config:dev": "node scripts/lint-config.js src/dev/configs"`
  - Keep every other script (`dev`, `build`, `lint`, `test`, `lint:config`, `lint:config:field-types`, etc.)
- `.claude/config/commands.json` — remove this entry from the `validation` block only:
  - `"lint-config-dev": "npm run lint:config:dev"`
  - Keep every other command (`type-check`, `lint`, `test`, `build`, `php-test`, `lint-config`, `lint-config-field-types`, `build:free`, `build:premium`)
- `ARCHITECTURE.md` — delete the entire `## Dev Harness` section (the `## Dev Harness` header at line 127 and the single paragraph at line 129 describing `src/dev/`, `js-yaml`, sample data, and `npm run dev:harness`). The sections before (`## …` ending at line 125) and after (`## Type System` at line 131) stand on their own — no stitching prose needed. After deletion, verify the two surrounding sections join cleanly with a single blank line between them.
- `README.md` — locate the Testing section's npm-script table (currently around line 45–54). Remove the single line `npm run lint:config:dev     # validate dev harness configs` (currently line 53). Keep every other script line (`npm test`, `npm run test:ui`, `npm run type-check`, `npm run lint`, `npm run lint:config`). Do not rewrite the surrounding prose or table structure.
- `.claude/templates/composition-diagram.md` — the PHP evaluator description bullet at line 144 ("A fixture-path callout distinguishing …") ends with a clause that compares the admin-route target to the dev-harness mirror. Rewrite the bullet so it no longer references the dev-harness mirror — keep the admin-route target reference. Suggested replacement: `A fixture-path callout naming the WordPress admin-route target (\`site/web/app/themes/sage/resources/views/blocks/*.yaml\`) as the authoritative path for admin round-trip verification`. Keep every other bullet in the surrounding list.
- `.claude/templates/evaluator/php-evaluator.md` — delete the entire `### Fixture Path: WordPress Admin Route vs Dev-Harness Mirror` subsection. This is lines 133–140 inclusive (the header, the intro sentence, the two bullet items distinguishing authoritative from mirror, and the closing paragraph about not letting dev-harness scenario text carry over). After deletion, verify the surrounding sections (`### … PHP unit tests` prose above and `For all other command syntax …` below) join cleanly.

## Verify clean after removal (grep discipline)

After the deletions, grep the repo for these patterns and confirm zero hits outside the allow-list below:

- `dev\.html`
- `dev:harness`
- `lint:config:dev`
- `src/dev`
- `lint-config-dev`

**Allow-list** (hits inside these paths are expected historical artefacts and are fine):

- `.claude/specs/` — spec handoffs, reviews, and progress sessions are frozen records.
- `.claude/lessons/` — lesson text referencing the harness as history.
- `.claude/memory/` — memory files deferred to cef-final.
- `skill-analysis/` — timestamped analysis snapshots.
- `dist/` — build output directory (not checked in, but may exist locally).
- `node_modules/` — third-party dependencies.
- `site/` — WordPress plugin/theme tree; nothing here references the harness, but excluded defensively.
- `.git/` — git internals.

**Deny-list** (hits inside these paths are findings and must be fixed or flagged):

- Production source under `src/` (excluding the now-deleted `src/dev/`).
- Root-level HTML / TS / JSON / JS config files: `index.html`, `vite.config.ts`, `tsconfig.*.json`, `eslint.config.js`, `package.json`, `dev.html` (after deletion).
- `scripts/` — build / lint scripts.
- `ARCHITECTURE.md`, `README.md`, and any other root-level docs.
- `.claude/config/commands.json`.
- `.claude/templates/` — the two files listed above (`composition-diagram.md`, `php-evaluator.md`) are being edited; post-edit grep should find zero hits anywhere in `.claude/templates/`. If hits exist in other template files, flag them.

If any hits appear in the deny-list, flag them and halt — they belong to the out-of-scope-validation lesson's "flag to human and wait" pattern rather than the generator's own scope.

## Stays (do NOT touch)

- `site/` — entire tree. This is the WordPress plugin/theme path; nothing in it references the dev harness.
- `src/` production code except `src/dev/` — all field components, contexts, hooks, utilities, the main entry (`src/main.tsx`), the preview entry (`src/preview/preview.ts`), tests, CSS, types.
- `scripts/lint-config.js` — the script is path-agnostic (takes the directory as a CLI arg). Removing the `lint:config:dev` npm script is sufficient; no rewrite of `lint-config.js` is needed.
- `vite.config.ts` — inspect for any explicit mention of `dev.html` or `src/dev/`. None are expected (Vite picks up `dev.html` because it sits at the root when the dev server opens it). If no mentions exist, leave the file alone. If mentions exist, flag them before editing.
- `index.html` at repo root — this is the **main** entry (loads `src/main.tsx`), unrelated to the dev harness. Keep it.
- Memory files — `project_dev_configs_obsolete.md`, `feedback_no_dev_harness_testing.md`, the "Dev Harness" and "Browser Testing" sections of `MEMORY.md`. These will be cleaned up by `cef-final` during spec closure. Leave them alone here.
- `skill-analysis/` — historical analysis snapshots containing references to the harness. These are timestamped records; leaving them accurate to their moment in time is the point.
- `.claude/specs/` and `.claude/lessons/` — references inside spec handoffs, reviews, and lesson text are historical artefacts and remain accurate.

## Why this task exists

Context: `cef-2-review` (human-decision handoff at `.claude/specs/config-editor-fixes/tasks/cef-2-review/handoffs/human-decision-result-1.md`) skipped two lesson candidates (L2a out-of-scope-mirror trap and L2b validation-array drift) in favour of removing the dev harness entirely. The harness shadowed live fixtures at `site/web/app/themes/sage/resources/views/blocks/` via its mirror at `src/dev/configs/`, and was the root cause of the trap both candidate lessons described. Delete the cause, skip the lessons.

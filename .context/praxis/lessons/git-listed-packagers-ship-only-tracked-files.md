# Git-listed packagers ship only tracked files

**What we learned**: A packager that builds its include-set from `git ls-files` ships only what git tracks. A gitignored build output and a new file that is not yet tracked are both silently left out, and every gate that judges the packaged artefact stays green, because no gate checks that a file it never saw should have been there. Prove every shipped artefact by listing the archive (`unzip -l <zip>`, or `unzip -l <zip> | rg -F <path>` for each new or regenerated file the task added), and track the file before packaging: commit it, remove it from `.gitignore` if it is meant to ship, or `git add -N <path>` (intent-to-add, which `git ls-files` lists) for a new file the orchestrator has not committed yet.

**Origin story**: go-live gl-4-6, codified at phase-4-review (Section 2 Suggested Action 1). Two instances in one task:
- `marketing-site/scripts/build-kit-zip.mjs` packs the two kit themes with `git ls-files -- <theme>`. The Sage theme's `public/icons/` was gitignored, so the kit ZIP shipped the Sage theme with no icon sprite. gl-4-6 removed the ignore entry and committed `public/icons/sprite.svg`.
- The free plugin's release packager (`npm run release:free`, `scripts/package-free.mjs` over `git ls-files -- site/web/app/plugins/section-editor-kit`) works off tracked files too. In gl-4-6 generator iteration 1, the new class `includes/SvgPathResolver.php` was untracked, so the release artifact lacked it, while `release:free` (every rule PASS) and Plugin Check both passed. Only listing the artifact showed the gap; iteration 1's sha `fef1016e…` is void. After the orchestrator ran `git add -N` on the new class and the new sprite, iteration 2's artifact (`b555d853…3da0`) holds the class.

**When it applies**:
- Any task that adds a new file under a tree a git-listed packager reads: the free and Pro plugin trees (`scripts/package-free.mjs`, `scripts/package-pro.mjs`, `scripts/check-package.mjs`) and the kit theme trees (`marketing-site/scripts/build-kit-zip.mjs`).
- Any task that regenerates a build output inside such a tree (a sprite, a compiled bundle, a schema): check the tree's `.gitignore` first, because an ignored output is never listed.
- Evaluating such a task: list the archive and look for each new or regenerated path by name; a green gate is not inclusion evidence.

**Counter-examples**:
- A packager that copies a directory or reads the working tree (rsync, `cp -a`, a glob walk) ships untracked files too; there the hazard is the opposite one (stray local files ship), and the remedy is an explicit exclude list plus the same archive listing.
- A file that is deliberately not shipped (tests, dev config): its absence from the archive is correct; record it as an expected absence rather than tracking it.

**Validation**: Two instances in one task (go-live gl-4-6: the gitignored Sage sprite, and the untracked `SvgPathResolver.php` in iteration 1's void release artifact), both found by listing the artefact rather than trusting gates. The gate-side improvement (fail when a PHP file under `includes/` is absent from the artifact) is carried by `[gl-4-6 → gl-final]` (go-live session-024). Weight 3, category platform. Mirrored in `templates/generator/general.md` § Boundaries (the `git add -N` sanctioned exception) and `.frameworks/praxis/routes/work-next/SKILL.md` (the orchestrator runs `git add -N` before dispatch), go-live phase-4-review Section 3 Rec 6.

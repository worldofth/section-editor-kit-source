# composer install with a lock follows the lock, not composer.json

**What we learned**: `composer install` with a lock file installs path repositories from the lock's `dist.url` and `transport-options` (`symlink`, `relative`), not from `composer.json`. A packaging step that needs a mirrored (real-file) path repository must rewrite the staged lock as well as the staged `composer.json`, or set `COMPOSER_MIRROR_PATH_REPOS=1`. Do both. It must never run `composer update`, because the locked versions are the contract. The "lock file is not up to date" warning after a `repositories` rewrite is expected: the `repositories` key is part of the lock's content hash. Prove the outcome on the produced tree, not on the inputs:
- `find -type l` is empty;
- `lstat` shows the package directory (and its `src/`) is a real directory;
- `vendor/composer/installed.json` shows `transport-options.symlink: false`.

**Origin story**: plugin-directory-submission pds-3-1 (`scripts/package-free.mjs`). The plan said to rewrite only the staged `composer.json` path repository to `symlink: false`. The task-creation probe found that `FREE/composer.lock`'s `section-editor-kit/sek-core` entry carries a relative `dist.url` and `transport-options.symlink: true`. A `composer.json`-only rewrite would therefore still have symlinked `sek-core` into `vendor/`, and a symlink in the wp.org ZIP is fatal on activation. The packager rewrites both staged files (`stageComposerFiles`), passes `COMPOSER_MIRROR_PATH_REPOS=1`, and `assertVendor` proves the result. The shipped `installed.json` shows `symlink:false` with the container-canonical `dist.url`. The pds-3-review reviewer confirmed `sek-core/src` is a real directory, `diff -r`-identical to `packages/sek-core/src`.

**When it applies**:
- Any build or packaging step that runs `composer install` against a project whose `composer.json` declares a `path` repository, and needs the result to be self-contained (a release ZIP, a Docker image layer, an SVN tree).
- Any plan line of the form "rewrite composer.json so Composer does X" when a `composer.lock` exists: confirm which file Composer actually reads for that property.
- The same question for any tool with a manifest and a lock (npm `package-lock.json` `resolved`/`link`, pnpm workspace links): the lock usually wins at install time.

**Counter-examples**:
- No lock file: `composer install` resolves from `composer.json`, and the `options.symlink` rewrite alone is honoured.
- Development installs, where a symlinked path repository is the point (live edits to `packages/sek-core` without reinstalling).
- `composer update` is never the fix in a release step: it re-resolves versions and silently changes the shipped dependency set.

**Related**: `host-vs-container-path-discipline` covers the other half of the same step. The rewritten `dist.url` must be the container-canonical path (`/var/www/packages/sek-core`), valid inside the container that runs Composer, not the host path.

**Validation**: One application (plugin-directory-submission pds-3-1, verified at pds-3-review). Weight 2, category platform.

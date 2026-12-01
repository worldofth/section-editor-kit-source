## Session 14 - 2026-03-05T09:00:00Z

### Task: ti-3.5-1 - Move CLI to top-level cli/ directory with its own package.json
**Status**: passed
**Complexity**: 1hr

### What was done

Relocated the entire CLI tool from its previous home inside the plugin directory (`site/web/app/plugins/wp-component-editor/cli/`) to a top-level `cli/` directory at the project root. All six source files (`bin.js`, `lib/config.js`, `lib/sections.js`, `commands/add-section.js`, `commands/add-type.js`, `commands/edit-type.js`) were moved using `git mv` to preserve version history.

A new `cli/package.json` was created with the three CLI-specific dependencies that previously lived in the root: `js-yaml`, `ajv`, and `@inquirer/prompts`. Running `npm install` in the CLI directory produced a self-contained `cli/node_modules` and `cli/package-lock.json`. The `@inquirer/prompts` dependency was removed from the root `package.json` since it is only needed by the CLI.

The `pluginDir` resolution in `cli/lib/config.js` was updated from `resolve(import.meta.dirname, '../..')` to `resolve(import.meta.dirname, '../../site/web/app/plugins/wp-component-editor')` to account for the new directory depth. The Sage theme's `wce` npm script in `site/web/app/themes/sage/package.json` was updated from `node ../../plugins/wp-component-editor/cli/bin.js` to `node ../../../../../cli/bin.js` to reflect the new path.

### Decisions Made

The CLI was given its own `package.json` rather than relying on the root project's dependencies. This is the first step toward making the CLI independently packageable, which is the goal of Phase 3.5. Keeping `js-yaml` and `ajv` in the CLI package avoids pulling them into the plugin bundle or requiring the root project to carry CLI-only dependencies.

Using `git mv` preserved file history, which matters for the six files that have been evolving since Phase 3 tasks. The alternative of deleting and re-creating would have severed blame history.

### Validations

No formal validation checks (type-check, lint, tests, build) were defined for this task since the CLI files are plain Node.js without TypeScript or a build step. Manual verification confirmed `node cli/bin.js --help` prints usage correctly from the project root.

### Learnings

The relative path from the Sage theme to the new CLI location (`../../../../../cli/bin.js`) is quite deep. This will become cleaner once a later task in Phase 3.5 adds a proper npm bin entry or global install mechanism. For now the path works because the Bedrock directory structure has a fixed depth.

### Next action

Proceed with the remaining Phase 3.5 tasks, which will add Ajv-based config validation inside the CLI, a `validate` command, and npm packaging with a bin entry to replace the fragile relative path.

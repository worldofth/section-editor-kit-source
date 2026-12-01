## Session 10 - 2026-03-04T12:00:00Z

### Task: ti-3-1 - Create CLI entry point and .wce.yml resolver
**Status**: passed
**Complexity**: 1hr

### What was done

This session marks the beginning of Phase 3, the Node.js CLI scaffolding tool. Two files were created under `site/web/app/plugins/wp-component-editor/cli/` to establish the CLI foundation.

`cli/bin.js` (40 lines) is the entry point, declared with a `#!/usr/bin/env node` shebang. It parses `process.argv` for one of three subcommands (`add-section`, `add-type`, `edit-type`), shows a usage banner when invoked with `--help` or no arguments, and dispatches to command handler modules via dynamic `import()`. When a command module does not yet exist, the `ERR_MODULE_NOT_FOUND` catch prints a friendly "not implemented yet" message and exits cleanly with code 0. Exit codes are well-structured: 0 for success, 1 for user error (unknown command), 2 for unexpected errors.

`cli/lib/config.js` (61 lines) exports a single `resolveConfig()` function. It walks upward from `process.cwd()` looking for `.wce.yml`, parses the file with `js-yaml`, validates the required `postTypes` and `sections` keys, then resolves all paths relative to the config file's directory. The `pluginDir` is resolved via `import.meta.dirname` relative to the config module itself, providing a stable reference to the plugin root regardless of where the CLI is invoked from.

### Decisions Made

- Used dynamic `import()` for command dispatch rather than eagerly requiring all command modules. This keeps the entry point fast and allows commands to be added incrementally without touching `bin.js`.
- Chose `ERR_MODULE_NOT_FOUND` detection as the mechanism for unimplemented commands rather than pre-checking with `existsSync`. This is idiomatic for ESM and avoids duplicating the module resolution logic.
- Resolved `pluginDir` via `import.meta.dirname` rather than `__dirname` or a relative path calculation. This is the correct ESM approach and ensures stability across different invocation contexts.

### Validations

No formal validation commands are defined for this task (it has no type-check, lint, or test entries). Manual testing confirmed correct behavior for `--help`, unknown commands, unimplemented commands, and config resolution from the theme directory.

### Learnings

- The CLI directory lives inside the plugin at `wp-component-editor/cli/`, not in the theme. This is the right location since the CLI is distributed with the plugin and the `.wce.yml` config file bridges the gap to the theme.
- The `resolveConfig()` return shape (`themeRoot`, `postTypesPath`, `sectionsPath`, `pluginDir`) provides everything the upcoming `add-section`, `add-type`, and `edit-type` commands will need to locate templates in the plugin and write scaffolded files into the theme.

### Next action

The next task (ti-3-2) will implement the `add-section` command that uses this CLI entry point and config resolver to scaffold new section components.

---

# Code Review: theme-integration - Phase 3 (CLI Scaffolding Tool)

## Summary

Phase 3 introduced a Node.js CLI scaffolding tool for the wp-component-editor plugin. The CLI provides three commands (`add-section`, `add-type`, `edit-type`) that create and modify YAML configuration files and Blade template stubs for the theme. The tool reads `.wce.yml` to resolve theme paths, validates all generated output against JSON Schemas, and supports both interactive (inquirer checkbox prompts) and non-interactive (`--sections` flag) modes.

The phase comprises four tasks across four commits (b03c201, 6410b1f, 9684381, 00f7541), adding 460 lines of new JavaScript across six files in the `cli/` directory, plus a one-line `wce` script entry in the theme's `package.json`.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/.../cli/bin.js` | +40, new file: CLI entry point with dynamic import dispatch | PASS |
| `site/.../cli/lib/config.js` | +61, new file: `.wce.yml` resolver with upward traversal | PASS |
| `site/.../cli/lib/sections.js` | +37, new file: section discovery from YAML files | WARN |
| `site/.../cli/commands/add-section.js` | +109, new file: section scaffolding with schema validation | PASS |
| `site/.../cli/commands/add-type.js` | +106, new file: post-type creation with interactive section picker | PASS |
| `site/.../cli/commands/edit-type.js` | +107, new file: post-type editing with pre-checked selections | PASS |
| `site/.../themes/sage/package.json` | +1: `wce` npm script added | WARN |
| `package.json` (root) | +1: `@inquirer/prompts` added to dependencies | WARN |

## Issues by Severity

### Critical

None.

### High

**H1: CLI dependencies resolve from monorepo root, will fail in production deployment**

The CLI at `site/web/app/plugins/wp-component-editor/cli/bin.js` imports `js-yaml`, `ajv`, and `@inquirer/prompts`. None of these packages exist in the plugin directory or the theme directory. They resolve only because Node.js walks up from the file's location through six parent directories to eventually reach the monorepo root's `node_modules/`.

In a production WordPress deployment, the plugin directory (`wp-content/plugins/wp-component-editor/`) is typically not nested inside a monorepo with a shared `node_modules`. The CLI would fail with `ERR_MODULE_NOT_FOUND` for any of its three dependencies. The `@inquirer/prompts` package was added to the root `package.json`'s `dependencies` (not `devDependencies`), which is itself incorrect since it is a CLI-only dependency that should not be bundled with the browser application.

The CLI needs its own `package.json` inside the plugin's `cli/` directory (or at the plugin root) that declares its runtime dependencies, with an `npm install` step as part of the setup process. Alternatively, the CLI could be bundled into a single file with its dependencies inlined, though that is more complex.

**H2: Root `lint:config` script references deleted plugin paths**

The root `package.json` at line 20 defines:

```
"lint:config": "node scripts/lint-config.js site/web/app/plugins/wp-component-editor/configs/components && ..."
```

The `configs/components` and `configs/post-types` directories inside the plugin were removed in deviation-2. Running `npm run lint:config` now either fails with an error or lints zero files, silently passing when it should not. This script needs to be updated to point to the theme paths (`site/web/app/themes/sage/resources/views/blocks` for components, `site/web/app/themes/sage/config/post-types` for post-types).

### Medium

**M1: `discoverSections()` only matches `.yaml` files, not `.yml`**

In `cli/lib/sections.js` at line 21, the `discoverSections()` function filters entries with `entry.name.endsWith('.yaml')`. This is inconsistent with the PHP `ConfigLoader.loadSections()` which was explicitly fixed (commit `7705029`) to accept both `.yaml` and `.yml` extensions. If a developer manually creates a section file with a `.yml` extension, the PHP config loader would discover it but the CLI's `add-type` and `edit-type` commands would not list it in the interactive section picker.

In practice this is low-risk because the `add-section` command generates `.yaml` files exclusively, but the inconsistency between the PHP and JS discovery mechanisms could cause confusing behavior.

**M2: `parseSectionsFlag()` duplicated between `add-type.js` and `edit-type.js`**

The `parseSectionsFlag()` function (approximately 10 lines) appears identically in both `add-type.js` (lines 23-34) and `edit-type.js` (lines 23-34). The session notes acknowledge this duplication and justify it as acceptable given the small size. This is a reasonable trade-off for two files, but the function also involves argument parsing logic that could subtly diverge if modified in only one location. A shared `cli/lib/args.js` utility would eliminate this risk.

**M3: `@inquirer/prompts` is in root `dependencies` instead of `devDependencies`**

The root `package.json` has `@inquirer/prompts: ^8.3.0` under `dependencies` (line 27). This is a CLI tool dependency that should never be shipped to the browser. While Vite tree-shakes unused imports, placing a CLI-only package in `dependencies` conflates the browser application's runtime requirements with the CLI tool's requirements. This reinforces the H1 finding that the CLI should have its own `package.json`.

**M4: No unit tests for CLI commands**

The CLI introduces 460 lines of functional code across six files with zero test coverage. The `add-section` command includes schema validation, path resolution, duplicate detection, template generation, and label derivation. The `add-type` and `edit-type` commands add interactive prompt handling and flag parsing. None of these code paths have automated tests.

The session notes indicate manual verification was performed, which confirms the code works. However, the CLI handles user-facing error cases (malformed handles, missing configs, duplicate files) that are exactly the kind of behavior that benefits from regression tests.

### Low

**L1: `bin.js` exits with code 0 for unimplemented commands**

At line 36 of `bin.js`, when a command module is not found (`ERR_MODULE_NOT_FOUND`), the CLI prints a friendly message and exits with code 0 (success). This means scripts or CI pipelines that invoke an unimplemented command would not detect the failure. The exit code should be non-zero (e.g., 1) to indicate that the requested operation was not performed. The friendly message is fine, but the process should signal failure.

**L2: VS Code YAML schema associations only match `*.yaml`**

The `.vscode/settings.json` configures schema associations for `site/web/app/themes/sage/resources/views/blocks/**/*.yaml` and `site/web/app/themes/sage/config/post-types/*.yaml`. Files with a `.yml` extension in these directories would not get schema validation in the editor. This is consistent with the CLI generating `.yaml` exclusively, but inconsistent with the PHP side accepting `.yml`.

**L3: `edit-type` overwrites all non-sections keys in existing config**

At line 84 of `edit-type.js`, the updated config is constructed as `{ sections: selectedHandles }`, discarding any other keys that might exist in the existing YAML file. If a post-type config has additional metadata beyond `sections` (which the current schema allows), `edit-type` would silently strip it. The current schema only defines `sections`, so this is not an active problem, but it is fragile if the schema evolves.

**L4: Handle validation is absent**

The `add-section` command accepts any string as a handle without validating it against the kebab-case convention mentioned in the usage text. Handles containing spaces, uppercase letters, or special characters would be accepted and could produce invalid file names or Blade template paths. Similarly, `add-type` accepts any string as a post-type name.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| PHP tests (PHPUnit) | Not impacted | No PHP changes in Phase 3 |
| JS tests (Vitest) | Not impacted | No test files created for CLI |
| Type-check (TypeScript) | Not impacted | CLI is plain JavaScript |
| lint-config | WARN | Script references deleted paths (H2) |
| Manual testing | PASS | Per session notes, all commands verified manually |

## What's Good

The CLI architecture is clean and well-structured. The separation between the entry point (`bin.js`), shared utilities (`lib/config.js`, `lib/sections.js`), and command handlers (`commands/*.js`) follows a conventional CLI pattern that is easy to navigate and extend. Adding a new command requires only a new file in `commands/` and a string in the `COMMANDS` array.

The dynamic `import()` dispatch in `bin.js` is an elegant use of ESM that keeps the entry point fast and avoids loading command code that will not be executed. The `ERR_MODULE_NOT_FOUND` detection for unimplemented commands is a clever way to support gradual implementation without maintaining a registry of implemented-vs-planned commands.

The dual-mode pattern (interactive prompts vs `--sections` flag) is a good design for tools that serve both human users and AI agents. The `@inquirer/prompts` package is only loaded when interactive mode is needed, keeping the non-interactive path dependency-free.

Schema validation of generated output is a strong choice. Every scaffolded file is guaranteed to pass the same schema validation used by the VS Code extension and the config linter, which means developers start with valid configs from day one. The Ajv validation in each command catches potential issues at generation time rather than leaving them for a downstream linting step.

The `resolveConfig()` upward traversal for `.wce.yml` means the CLI works regardless of the current working directory within the theme, which is a good UX decision.

The Blade template generated by `add-section` uses the Relume CSS class conventions (`padding-global`, `container-large`) established in Phase 2, maintaining consistency between scaffolded output and the rendering pipeline.

## Recommendations

1. (H1) Create a `package.json` inside the plugin's root (`site/web/app/plugins/wp-component-editor/`) with `js-yaml`, `ajv`, and `@inquirer/prompts` as dependencies, and a `bin` entry pointing to `cli/bin.js`. Remove `@inquirer/prompts` from the root `package.json`. This makes the CLI self-contained and deployable. Add an install step to the project's setup documentation.

2. (H2) Update the root `lint:config` script to point to the theme's config directories: `site/web/app/themes/sage/resources/views/blocks` for components and `site/web/app/themes/sage/config/post-types` for post-types. This was likely missed during the deviation-2 cleanup that removed the plugin's `configs/` directory.

3. (M1) Update `discoverSections()` in `sections.js` to also match `.yml` files, consistent with the PHP side's behavior.

4. (M2) Extract `parseSectionsFlag()` to `cli/lib/args.js` to eliminate the duplication between `add-type.js` and `edit-type.js`.

5. (M3) Addressed by recommendation 1.

6. (M4) Add at least basic unit tests for the CLI commands. The `add-section` command's `toLabel()` and `toTemplatePath()` functions are pure and trivially testable. The command handlers themselves could be tested by providing a temporary directory with `.wce.yml` and verifying output files.

7. (L1) Change exit code for unimplemented commands from 0 to 1.

8. (L4) Add basic handle/name validation (alphanumeric + hyphens, lowercase) before proceeding with file generation.

## Recommendation: REQUEST_CHANGES

The H1 finding (CLI dependencies resolve only through monorepo structure) and H2 finding (broken `lint:config` script) represent real functional issues that should be addressed before proceeding to Phase 4. H1 means the CLI tool cannot work in any deployment context other than the current monorepo, which limits its usefulness as a developer tool. H2 means a validation command that should catch config errors is silently doing nothing.

The medium-severity items (M1-M4) are worth addressing but are not blocking. They represent inconsistencies and missing test coverage that could be folded into Phase 4 work or a dedicated cleanup pass.

The CLI code itself is well-written and architecturally sound. The issues are primarily about packaging and deployment rather than code quality.

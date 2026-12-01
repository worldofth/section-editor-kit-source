---
id: ti-3.5-3
title: "Fix lint:config paths and .yml extension consistency"
phase: 3.5
status: passed
complexity: 30min
dependencies: [ti-3.5-1]
validations: [lint-config]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Fix the broken `lint:config` npm script and inconsistent `.yml` extension handling across the CLI and VS Code config.

### What to do

**H2 fix — lint:config paths**:

Update the root `package.json` `lint:config` script. The old paths reference deleted directories (`site/web/app/plugins/wp-component-editor/configs/components` and `configs/post-types`). The correct theme-side paths are:

```json
"lint:config": "node scripts/lint-config.js site/web/app/themes/sage/resources/views/blocks && node scripts/lint-config.js --schema=post-type site/web/app/themes/sage/config/post-types"
```

**M1 fix — .yml extension in discoverSections()**:

Update `cli/lib/sections.js` line 21 to match both `.yaml` and `.yml`:
```js
if (!entry.isFile() || (!entry.name.endsWith('.yaml') && !entry.name.endsWith('.yml'))) continue;
```

This matches the PHP `ConfigLoader.loadSections()` behavior fixed in commit `7705029`.

**L2 fix — VS Code schema associations**:

Update `.vscode/settings.json` YAML schema associations to also match `.yml` files:
- Add `site/web/app/themes/sage/resources/views/blocks/**/*.yml` for component schema
- Add `site/web/app/themes/sage/config/post-types/*.yml` for post-type schema

### Files to examine
- `package.json` (root — lint:config script at line 20)
- `cli/lib/sections.js` (discoverSections function — after move from ti-3.5-1)
- `.vscode/settings.json` (YAML schema associations)
- `scripts/lint-config.js:28` (readdirSync filter also only matches .yaml — update to match .yml too)

### Testing considerations
- Run `npm run lint:config` — should now find and validate the theme's config files
- Create a `.yml` test file and verify it's picked up by both `discoverSections()` and `lint-config.js`

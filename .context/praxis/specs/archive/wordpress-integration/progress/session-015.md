## Session 15 - 2026-02-25T15:30:00Z

### Task: wi-5-1 - Create ConfigLoader PHP class
**Status**: passed
**Complexity**: 1hr

### What was done

Created `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`, a new PHP class in the `WCE` namespace that implements the YAML config resolution system described in the spec. The class takes a base directory path in its constructor and provides four public methods that together handle the full config loading pipeline: resolve a post type to its config file (with `main.yaml` fallback), parse individual post-type and component YAML files via `Symfony\Component\Yaml\Yaml::parseFile()`, and assemble a final config array by iterating section handles and loading each referenced component.

The `loadForPostType` method is the main entry point. It attempts to load `configs/post-types/{$postType}.yaml` first, and if that file does not exist, falls back to `configs/post-types/main.yaml`. A guard clause `$postType !== 'main'` prevents infinite recursion when the requested post type is already 'main'. The assembled output uses the `['sections' => [...]]` shape that matches the `PageTypeConfig` structure the React editor expects.

Error handling wraps every `Yaml::parseFile()` call in a try/catch for `ParseException`. Failed parses log an admin notice via `add_action('admin_notices', ...)` with `esc_html()` escaping, then return null so the caller can gracefully skip that file. The `assembleConfig` method silently drops any component whose YAML fails to parse, producing a partial but usable config rather than failing entirely.

### Decisions Made

- The constructor normalizes the base directory with `rtrim($baseDir, '/')` so all path concatenation can safely use a leading slash without worrying about double slashes. This is a small defensive measure that avoids a class of path-related bugs.
- The `assembleConfig` method uses `$postTypeConfig['sections'] ?? []` to handle post-type configs that lack a sections key entirely, returning an empty sections array instead of throwing. This makes the class tolerant of minimal or in-progress config files.
- Error reporting uses WordPress admin notices rather than exceptions or `wp_die()`, keeping the admin functional even when config files are malformed. This aligns with the spec's emphasis on graceful degradation.

### Validations

No automated validations were defined for this task. The class will be exercised by `MetaBox` integration in wi-5-2 and by PHPUnit tests in the testing phase.

### Learnings

- The config resolution chain (specific post type, then main.yaml fallback, then null) mirrors the pattern established in the React-side config loading, keeping the mental model consistent across PHP and TypeScript boundaries.
- Making all four methods public gives future tasks flexibility to call `loadComponent` or `loadPostTypeConfig` independently, which will be useful when MetaBox needs to pass config data to the React app via `wp_localize_script`.

### Next action

Task wi-5-2 will integrate ConfigLoader into the MetaBox class, calling `loadForPostType` with the current post type and passing the assembled config to the React editor via localized script data.

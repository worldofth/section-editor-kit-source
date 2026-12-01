# Config Editor — Browser Test Fixtures

This directory holds isolated YAML fixtures for browser-driven tests of the
config editor's save path. Tests that exercise `ConfigFileManager::writeFile()`
via the WordPress admin UI must operate on these fixtures rather than on
`site/web/app/themes/sage/config/post-types/` or any other live theme data.

## Why fixture isolation matters

During the ce-4-1 Phase 4 review, a browser test drove a real save against
`site/web/app/themes/sage/config/post-types/main.yaml` and mutated it
(bool→string coercion, flow-style collapse, verbose sequence layout). The
damage was reverted manually before commit, but relying on human vigilance to
undo production-data corruption is not a scalable safety net.

See phase-4 review finding **H2** and the fix in
`tasks/ce-4-review/review/review-fix.md`.

## Layout

```
tests/fixtures/
├── .wce.yml         # Scoped config — treats this directory as a mini theme root
├── post-types/
│   ├── main.yaml    # Copy of themes/sage/config/post-types/main.yaml
│   └── post.yaml    # Copy of themes/sage/config/post-types/post.yaml
├── sections/        # Empty — satisfies ConfigFileManager's sections scope
└── README.md
```

`main.yaml` is the tabbed, nested variant (5+ levels deep) and is the canonical
fixture for save-path hardening tests. `post.yaml` is the flat variant.

## Scoped `.wce.yml`

`ConfigFileManager` looks for `.wce.yml` in whatever directory is passed as its
`$themeDir` constructor argument. In production that is `get_template_directory()`
(the Sage theme). For browser tests, point `ConfigFileManager` at
`.claude/specs/config-editor/tests/fixtures/` so it picks up the scoped config
here instead.

The scoped `.wce.yml` uses relative paths:

```yaml
postTypes: post-types
sections: sections
```

So `post-types/main.yaml` and `post-types/post.yaml` resolve within this
directory and cannot escape it.

## How to point browser tests at this fixture

The plugin entry file (`wp-component-editor.php`) instantiates
`ConfigFileManager` with `get_template_directory()` as the theme dir. Browser
tests that need fixture isolation have two viable options:

1. **Filter hook (preferred, not yet implemented):** introduce a WordPress
   filter in the plugin bootstrap that allows the theme dir to be overridden,
   then set it from a test-only mu-plugin that points at this fixture. This
   leaves production discovery untouched and is the cleanest option.
2. **Temporary rename:** back up `themes/sage/.wce.yml`, copy this directory's
   `.wce.yml` and fixture `post-types/` contents into the theme, run the test,
   then restore the backup. Brittle; only use if option 1 is unavailable.

Whichever approach is used, the invariant is: **browser tests that save must
not touch `themes/sage/config/post-types/`**. The fixture is the source of
truth for any such test.

## Refreshing the fixture

When the theme's `main.yaml` or `post.yaml` changes shape in a way that the
editor needs to round-trip, re-copy them verbatim:

```bash
cp site/web/app/themes/sage/config/post-types/main.yaml \
   .claude/specs/config-editor/tests/fixtures/post-types/main.yaml

cp site/web/app/themes/sage/config/post-types/post.yaml \
   .claude/specs/config-editor/tests/fixtures/post-types/post.yaml
```

Do not edit the fixture copies by hand — keep them byte-identical to the
theme sources so tests catch real-world regressions.

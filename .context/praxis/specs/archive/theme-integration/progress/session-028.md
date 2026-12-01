## Session 28 - 2026-03-05T22:00:00Z DEVIATION SESSION

### Task: ti-5-3 - Create post-type config for test page and verify editor loads
**Status**: passed
**Complexity**: 30min -> actual: 30min (3 attempts due to config mismatches)

### What was done

Created `page.yaml` post-type config at `site/web/app/themes/sage/config/post-types/page.yaml` listing all eight sections (the four original sections plus the four new Relume blocks). Updated `main.yaml` to also include the four Relume section references (`header-5`, `cta-1`, `content-22`, `feature-layout-3`) so that the `post` post type picks them up via the fallback config. Fixed all four Relume section YAML configs to use hyphenated handles instead of underscored handles, aligning `handle` values with the filenames and `templatePath` references that already used hyphens.

Files changed:
- `site/web/app/themes/sage/config/post-types/page.yaml` (new file, 8 sections)
- `site/web/app/themes/sage/config/post-types/main.yaml:6-9` (added 4 Relume section refs)
- `site/web/app/themes/sage/resources/views/blocks/header-5.yaml:2` (`header_5` to `header-5`)
- `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml:2` (`cta_1` to `cta-1`)
- `site/web/app/themes/sage/resources/views/blocks/content-22.yaml:2` (`content_22` to `content-22`)
- `site/web/app/themes/sage/resources/views/blocks/feature-layout-3.yaml:2` (`feature_layout_3` to `feature-layout-3`)

### Deviations from Plan

**Deviation 1: Handle naming convention mismatch**

**Expected approach:** The section configs created in ti-5-1 would have consistent handles that the post-type config could reference directly.

**Reality required:** The four section YAML files from ti-5-1 used underscored handles (`header_5`, `cta_1`, `content_22`, `feature_layout_3`) while their filenames and `templatePath` values already used hyphens. The post-type config naturally referenced them with hyphens to match the filename convention. This mismatch caused the config resolver to fail silently, and the sections never appeared in the editor.

**What assumption was wrong:** That the handles created in ti-5-1 were consistent with the naming convention used elsewhere. The Blade filenames use hyphens (`header-5.blade.php`), so the YAML handles should too.

**What this teaches us:** Handle values in section configs must match the reference style used in post-type configs. Since filenames universally use hyphens in this project, handles should also use hyphens. This is a retroactive fix to ti-5-1 output discovered during integration.

**Deviation 2: Post type mismatch requiring main.yaml update**

**Expected approach:** The task plan called for creating `page.yaml` targeting the test post, which was assumed to be of post type `page`.

**Reality required:** The test post (post 46) has `post_type: post`, not `page`. The config resolution system falls back to `main.yaml` when no matching post-type config exists. The Relume sections had to be added to `main.yaml` to appear in the editor for post 46.

**What assumption was wrong:** That the test post would be a page. The task title itself says "test page" but the actual WordPress content was created as a regular post.

**What this teaches us:** Always verify the actual post type of test content before creating type-specific configs. The fallback to `main.yaml` is the safe default path for the `post` type.

**Impact on remaining tasks:** None significant. Both `page.yaml` and `main.yaml` now include all sections, so the editor works for both post types. The E2E validation in ti-6-1 should proceed without issues since the config is now correct.

### Disposition Shifts

**Reinforced patterns:** The config resolution fallback chain (`{post-type}.yaml` -> `main.yaml`) works as designed. Browser testing caught both issues that would have been invisible in unit tests.

**Challenged patterns:** Creating section configs with handles that differ from filenames is fragile. The naming convention should be enforced more explicitly, perhaps via the CLI scaffolding tool or a validation step.

**New patterns emerged:** When browser tests fail on config resolution, check the handle naming convention first and the post-type mapping second. These are the two most common integration failure modes.

### Validations
- Browser test (attempt 1): FAIL (handle mismatch, sections not found in selector)
- Browser test (attempt 2): FAIL (post type mismatch, page.yaml not loaded for post type `post`)
- Browser test (attempt 3): PASS (all 4 Relume sections appear in selector, Feature Layout renders 3 fields correctly)

### Issues encountered and fixed
- Handle mismatch: Section YAML configs used underscores while post-type configs referenced hyphens
  - Why it happened: ti-5-1 generated handles with underscores from the Relume block names without normalizing to the project's hyphen convention
  - How fixed: Changed all four section config `handle` values from snake_case to kebab-case
  - Learning: Handle values should match filenames; both use hyphens in this project

- Post type mismatch: page.yaml was created but test post is type `post`
  - Why it happened: Task title says "test page" but post 46 is actually a regular post
  - How fixed: Added Relume sections to main.yaml (the fallback config for all post types)
  - Learning: Verify actual post_type before creating type-specific configs

### Learnings
- Integration point: Config resolution chain is `{post-type}.yaml` -> `main.yaml`. The `post` type has no dedicated config, so it always falls through to `main.yaml`.
- Gotcha found: YAML handle values are not validated against filenames anywhere in the pipeline. A handle/filename mismatch fails silently.
- Pattern discovered: Browser testing is essential for config integration tasks because the failure modes are silent (missing sections, wrong config loaded) and only visible in the rendered UI.

### Next action
- This task has `requires_human_review: true` marking the Phase 5 boundary. All four Relume blocks are now converted and wired into the editor. After human review, proceed to ti-6-1 for end-to-end validation.

---

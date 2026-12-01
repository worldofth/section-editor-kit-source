# Task Briefs Must Include Config Enablement Steps

**What we learned**: When a feature depends on a config flag being set (e.g., `preview: true` in YAML), the task brief must explicitly call out adding that flag if it doesn't already exist. Assuming the config "will be there" leads to wasted browser-testing cycles when the feature doesn't activate.

**Origin story**: live-preview spec (2026-03-09), task lp-2-1. The task brief said "When `preview: true` in the post-type config..." but didn't mention adding `preview: true` to `main.yaml`. The first browser test failed because the config flag was absent. An entire browser-testing agent cycle (~4 minutes) was wasted diagnosing a config issue, not a code bug. After manually adding `preview: true` to the YAML and rebuilding, the retest passed immediately.

**Resolvable-coordinate clause** (lpl-1-1): it is not enough that the flag exists somewhere — the cited enablement coordinate must resolve to the actual runtime handle the verification step will drive: a registered post-type slug (confirm with `wp post-type list`), an existing post id, or a reachable URL. A config file named as the enablement target is NOT automatically a browsable slug, and an internal config-registry key or a config applied only indirectly via fallback is not a navigable target. In lpl-1-1 the brief cited `main.yaml` / `main` as a `main` post-type entry, but `main` is a `ConfigLoader` fallback config key (`ConfigLoader.php:80-93`), not a registered post-type slug — `?post_type=main` 404s. The browser-smoke had to detour through the 404 before landing on the real slug (`page`, which inherits `main.yaml`'s `preview: true` via the same fallback). Verify the coordinate resolves to a real slug / id / URL before authoring the verification step; pre-state the fallback (config-registry fallback keys are not browsable slugs) so the smoke step names a target the browser can actually reach.

**When it applies**:
- When a task depends on a feature flag, config value, or environment setting
- When browser testing will verify feature-flagged behavior
- When the planning phase adds new config fields but doesn't enable them in any config file
- When a browser-smoke or verification step names a config coordinate (post-type, post, URL) as its navigation target — confirm it resolves to a registered slug / existing id / reachable URL, not a config-registry fallback key

**Counter-examples**:
- When the config flag was already set in a prerequisite task
- When the task is testing the disabled state (flag absent)

**Validation**: 2 validations — (1) lp-2-1 browser test false failure (flag absent); (2) lpl-1-1 `evaluator-result-1.md` tool_friction #1 (`post_type=main` 404 detour; `main` is a `ConfigLoader` fallback key, not a registered slug), resolved by validating the equivalent `page` type that inherits the same fallback config.

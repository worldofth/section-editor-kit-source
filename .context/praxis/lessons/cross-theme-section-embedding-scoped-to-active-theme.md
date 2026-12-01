# Cross-Theme Section-Embedding Is Scoped to the Active Theme

**What we learned**: `ConfigLoader` discovers sections only under `get_template_directory()` — the currently active theme. A `sections:`/`children:` field that restricts its allowlist to a section handle owned by a *different* theme resolves to `[]`, and the editor's Add-section control silently returns `null` (never renders). There is no error, no log, and no compile-time signal — the control just isn't there. So a section can only embed a handle that lives in its own theme; verify a restriction resolves under the active theme before assuming the control is reachable.

**Origin story**: starterkit-themes Phase 5, skt-5-6. The task-creation reasoning baked in that the fieldwork `callout` block's `embeddedCta` field could restrict to sage's existing `cta-1` section ("embeds the existing theme cta-1 section"). Iteration 1's static analysis pattern-matched kitchen-sink and returned "held as designed", but the evaluator re-drove the exact Add-CTA path through the real editor UI and found the control never rendered — ConfigLoader scopes discovery to the active theme (fieldwork), so the sage `cta-1` handle was unreachable. The fix was to author a theme-local `cta` section in fieldwork and point `embeddedCta` at it — not to reach cross-theme. This cost a full iteration; a five-minute source read of `ConfigLoader::getSection()` (no browser) would have caught it at authoring time. Evidence: skt-5-6 generator-result-2 + session-025.

**When it applies**:
- Any task authoring a `sections:` or `children:` field with a handle restriction (an allowlist of section handles the control may embed)
- Task-creation reasoning that assumes a section can embed a handle defined in another theme or plugin
- Multi-theme specs where one theme is authored by copying-from another (the copy-from theme's handles are NOT reachable from the active theme)
- Directly reusable for starterkit-themes Phase 6: the classic theme's `callout` must author its own theme-local embed target, not reach into sage or fieldwork.

**Counter-examples**:
- A `sections:`/`children:` restriction to a handle defined in the *same* theme — reachable, no concern.
- Unrestricted embed fields (no handle allowlist) — discovery returns all active-theme sections; no cross-theme premise to invalidate.

**Validation**: One confirmed instance (skt-5-6, cost one iteration). Generalises `spec-assumption-verification` to a concrete platform invariant. Authored ahead of Phase 6's callout, whose identical cross-theme trap this pre-empts.

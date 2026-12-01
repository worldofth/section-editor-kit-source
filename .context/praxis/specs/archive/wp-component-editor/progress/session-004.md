## Session 4 - 2026-01-27T16:27:00Z ⚠️ DEVIATION SESSION

### Task: phase-1-3 - Configure Tailwind CSS (correction)
**Status**: passed
**Complexity**: 15min → actual: 20min (correction required)

### What was done
- Added @source "../src" directive to src/index.css:2 to specify content scanning paths
- Replaced @tailwindcss/postcss package with @tailwindcss/vite package (33 packages removed, 32 added)
- Updated vite.config.ts:3,10 to import and use tailwindcss() plugin from @tailwindcss/vite
- Removed tailwind.config.js (not needed in Tailwind CSS v4)
- Removed postcss.config.js (not needed with Vite plugin)
- Verified build works: 182.09 kB CSS (25.91 kB gzip), 194.00 kB JS (61.01 kB gzip)
- Verified dev server starts: ready in 195ms on localhost:5173

### Decisions Made
- Used @source directive in CSS file instead of JavaScript config, following Tailwind CSS v4's CSS-first architecture. This centralizes all Tailwind configuration in one place (src/index.css).
- Chose @tailwindcss/vite over @tailwindcss/postcss because Vite's plugin integration is cleaner and doesn't require a separate postcss.config.js file.
- Removed tailwind.config.js completely rather than using @config directive, since we don't need any JavaScript-based configuration. All theme and content configuration lives in CSS.

### 🔄 Deviations from Plan

**Expected approach:**
Session 3 implemented Tailwind CSS v4 using:
- postcss.config.js with @tailwindcss/postcss plugin
- tailwind.config.js with content paths
- @import and @theme directives in CSS

**Reality required:**
Tailwind CSS v4 actually uses:
- @tailwindcss/vite plugin in vite.config.ts
- @source directive in CSS for content paths
- No tailwind.config.js or postcss.config.js files needed

**Why the deviation:**
- Tailwind CSS v4 represents a paradigm shift to CSS-first configuration
- Content paths should be specified with @source directive in CSS, not in tailwind.config.js
- The @tailwindcss/vite plugin is the recommended approach for Vite projects, not PostCSS integration
- Documentation was misread in Session 3, leading to v3-style configuration

**What assumption was wrong:**
Assumed Tailwind v4 still required JavaScript config files for content paths, when in fact v4 moves everything possible into CSS using directives like @source, @theme, @config.

**What this teaches us:**
- Major version changes can fundamentally alter tool architecture, not just APIs
- CSS-first configuration in Tailwind v4 makes the system more portable and reduces build-time dependencies
- Framework-specific plugins (@tailwindcss/vite) provide better integration than generic PostCSS plugins
- Always verify the exact implementation pattern for new major versions, even if they look similar

**Impact on remaining tasks:**
- No impact on phase-1-4 or later tasks
- The correct v4 setup is now in place and working
- Build warnings about `<custom-property>` placeholders are expected (Tailwind generates documentation examples) and harmless

### Disposition Shifts

**Reinforced patterns:**
- Importance of consulting framework-specific documentation carefully during setup
- Value of verifying both build and dev server after configuration changes
- CSS-first approaches reduce configuration complexity

**Challenged patterns:**
- Previous experience with Tailwind v3 created false assumptions about v4 configuration
- Assumption that content/source paths must be in JavaScript config files

**New patterns emerged:**
- Tailwind v4's @source directive pattern for content scanning
- Vite plugin approach is cleaner than generic PostCSS for framework integrations
- Major version migrations may require unlearning old patterns, not just learning new APIs

### Validations
- Type-check: PASS (tsc -b --noEmit completed)
- Build: PASS (182 KB CSS, 194 KB JS generated successfully)
- Dev server: PASS (started in 195ms)

### Issues encountered and fixed
- **Issue**: Build failed with "Cannot find module '@tailwindcss/vite'"
  - Why it happened: @tailwindcss/postcss was installed instead of @tailwindcss/vite
  - How fixed: Uninstalled @tailwindcss/postcss, installed @tailwindcss/vite, updated vite.config.ts
  - Learning: Package names in Tailwind v4 ecosystem are specific to integration method

### Learnings
- Tailwind CSS v4 uses @source directive in CSS to specify content scanning paths (e.g., @source "../src")
- @tailwindcss/vite is the correct package for Vite projects, not @tailwindcss/postcss
- tailwind.config.js is completely optional in v4 and only needed if using @config directive for legacy JavaScript configs
- postcss.config.js is not needed when using @tailwindcss/vite plugin
- CSS-first configuration is a fundamental architectural shift in v4, moving away from JavaScript-based configuration

### Next action
- Task phase-1-4: Initialize shadcn/ui configuration (create components.json, add cn utility, install button/input/label/accordion/dialog components)

---

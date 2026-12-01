## Session 8 - 2026-02-25T14:00:00Z — DEVIATION SESSION

### Task: wi-3-1 - Install Sage theme
**Status**: passed
**Complexity**: 30min

### What was done

Installed the Sage v11.0.1 theme into the Bedrock WordPress installation at `site/web/app/themes/sage/` using `composer create-project roots/sage sage` inside the php-cli Docker container. This pulled in 91 PHP dependencies including Acorn v5.0.5, the Laravel-based WordPress framework that Sage relies on. The Node.js dependencies (177 packages including Vite v6, Tailwind CSS v4, and `@roots/vite-plugin`) were installed via `npm install` on the host machine rather than inside the container, since the php-cli container does not have Node.js installed.

The only tracked file change was adding `web/app/themes/sage/` to `site/.gitignore`. The entire Sage theme directory is git-ignored, consistent with how Bedrock treats themes as managed dependencies rather than version-controlled source.

### Deviations from Plan

**Expected approach:**
The task brief called for running `npm install` inside the Docker container, and assumed that `site/.gitignore` already had a wildcard pattern `web/app/themes/*` that would cover the new theme.

**Reality required:**
npm had to run on the host machine because the php-cli container does not include Node.js. The gitignore file uses specific per-theme entries rather than a wildcard, so `web/app/themes/sage/` was added as an explicit entry alongside the existing `web/app/themes/twentytwentyfive/` line.

**Why the deviation:**
The Docker environment was designed for PHP tooling (Composer, WP-CLI, PHPUnit) and does not bundle Node.js. Since `site/` is volume-mounted into the container, running npm on the host produces identical results in the shared filesystem. The gitignore pattern is simply how the file was structured in wi-2-3 — using specific entries gives more control than wildcards.

**What assumption was wrong:**
The plan assumed the php-cli container would have a full JavaScript toolchain available, and that gitignore used glob patterns for themes. Neither assumption was correct, but neither affected the outcome.

**What this teaches us:**
Future tasks involving Node.js tooling (like `npm run build` for Sage assets in wi-3-2) should assume host execution rather than container execution. The container separation is PHP-only by design.

**Impact on remaining tasks:**
Task wi-3-2 (build Sage assets and verify theme activation) should note that `npm run build` will run on the host, not in the container.

### Validations

No automated validation commands were defined for this task. Manual verifications confirmed:

- `site/web/app/themes/sage/composer.json` exists with `"roots/acorn": "^5.0"` dependency
- `site/web/app/themes/sage/package.json` exists with `vite ^6.2.0`, `tailwindcss ^4.0.9`, `@roots/vite-plugin ^1.0.2`
- `site/.gitignore` includes `web/app/themes/sage/` entry
- Sage's own `.gitignore` excludes `/node_modules`, `/vendor`, `/public/*`, `.env`

### Learnings

- The php-cli container is a PHP-only environment. Any Node.js tooling (npm, npx, node) must run on the host machine, relying on the volume mount for filesystem sharing.
- Sage v11 uses Acorn v5 (Laravel-based) with Vite v6 as its build tool, replacing the older Webpack-based Sage v10 setup.
- The gitignore strategy for `site/` uses explicit per-directory entries rather than wildcards, which is worth maintaining for clarity.

### Next action

Proceed with wi-3-2 to build the Sage theme assets and verify theme activation in the WordPress admin.

---

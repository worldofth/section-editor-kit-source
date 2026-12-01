## Session 2 - 2026-01-27T10:15:00Z

### Task: phase-1-2 - Install all required dependencies
**Status**: passed
**Complexity**: 15min

### What was done
- Installed Immer 11.1.3 and dnd-kit packages: @dnd-kit/core 6.3.1, @dnd-kit/sortable 10.0.0, @dnd-kit/utilities 3.2.2 (56 new packages)
- Installed Tailwind CSS 4.1.18 with PostCSS 8.5.6 and Autoprefixer 10.4.23 as devDependencies (4 new packages)
- Installed Vitest 4.0.18 with React Testing Library 16.3.2, jest-dom 6.9.1, user-event 14.6.1, jsdom 27.4.0 as devDependencies (90 new packages)
- Installed js-yaml 4.1.1 with @types/js-yaml 4.0.9 as devDependencies for YAML config loading in dev harness (1 new package)
- Installed Radix UI components as devDependencies: @radix-ui/react-accordion 1.2.12, @radix-ui/react-dialog 1.1.15, @radix-ui/react-label 2.1.8, @radix-ui/react-slot 1.2.4 (34 new packages)
- Installed shadcn/ui utility dependencies: lucide-react 0.563.0, clsx 2.1.1, tailwind-merge 3.4.0, class-variance-authority 0.7.1 (4 new packages)
- Added test scripts to package.json:14-15: "test": "vitest", "test:ui": "vitest --ui"
- Total packages: 365 (189 new packages added)

### Decisions Made
- Installed Radix UI components as devDependencies because they're primarily used during development with shadcn/ui pattern (components copied into project). This keeps production dependencies lean.
- Installed js-yaml early even though it's for Phase 12 (dev harness), because it's listed in the spec and avoids another npm install later.
- Added both "test" and "test:ui" scripts immediately to match CLAUDE.md development commands section.
- Chose Vitest 4.x (latest) which has better React 19 support and improved performance over v3.

### Validations
- Type-check: PASS (tsc -b --noEmit completed with no errors)

### Issues encountered and fixed
None. All packages installed cleanly with no peer dependency conflicts or vulnerabilities.

### Learnings
- React Testing Library 16.x has native React 19 support, avoiding compatibility issues.
- Tailwind CSS 4.x was released recently (major version), which includes performance improvements and new features. This is the latest stable version.
- dnd-kit@10.x is the latest major version, includes improvements for React 19 compatibility.
- No security vulnerabilities found in any of the installed packages (npm audit clean).

### Next action
- Task phase-1-3: Configure Tailwind CSS (initialize, configure content paths, add CSS variables for shadcn theming)

---

## Session 3: 2026-01-27 - Task phase-1-3: Configure Tailwind CSS

### What was done
- Installed @tailwindcss/postcss package (33 new packages) to enable Tailwind CSS 4 PostCSS integration
- Created postcss.config.js with @tailwindcss/postcss plugin and autoprefixer
- Created tailwind.config.js with content paths for index.html and all src/**/*.{js,ts,jsx,tsx} files
- Replaced src/index.css with Tailwind CSS 4 syntax using @import "tailwindcss" and @theme directive
- Defined shadcn/ui color theme using --color-* CSS variables in @theme block (background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, ring)
- Added dark mode color overrides in .dark selector
- Set --radius variable to 0.5rem for consistent border radius
- Updated src/App.tsx to use Tailwind utility classes instead of custom CSS, demonstrating theme integration
- Removed dependency on App.css (still exists but unused)

### Decisions Made
- Used Tailwind CSS 4's @theme directive for defining design tokens, which automatically generates utility classes like bg-background, text-foreground, etc. This is the new v4 approach replacing the old tailwind.config.js theme extension pattern.
- Prefixed all color variables with --color- namespace (e.g., --color-background) to work with Tailwind v4's theme system and generate proper utility classes.
- Used HSL color format with hsl() function wrapper for theme colors, as recommended by shadcn/ui and Tailwind CSS 4 documentation.
- Kept tailwind.config.js minimal with only content paths, since theme configuration now lives in CSS with @theme directive.
- Applied body styling directly in CSS rather than using @layer base, following Tailwind v4 best practices.

### Validations
- Type-check: PASS (tsc -b --noEmit completed with no errors)
- Build: PASS (vite build completed successfully, generated dist/index.html 0.47 kB, dist/assets/index-*.css 13.09 kB, dist/assets/index-*.js 194.00 kB)

### Issues encountered and fixed
- Initial build failed with error "It looks like you're trying to use tailwindcss directly as a PostCSS plugin". Fixed by installing @tailwindcss/postcss package and updating postcss.config.js to use '@tailwindcss/postcss' instead of 'tailwindcss'.
- Second build failed with "Cannot apply unknown utility class border-border". This was because Tailwind CSS 4 uses @theme directive with --color-* namespace for generating utilities, not @layer base with plain --variable names. Fixed by restructuring CSS to use @theme with --color-* prefixed variables.

### Learnings
- Tailwind CSS 4 represents a major architectural shift to CSS-first configuration. The traditional JavaScript config for theme is replaced by the @theme directive in CSS.
- Theme variables in @theme must use proper namespaces (--color-*, --font-*, --radius, etc.) to automatically generate corresponding utility classes.
- PostCSS integration in Tailwind v4 requires the separate @tailwindcss/postcss package, not the base tailwindcss package.
- HSL values in theme should be wrapped with hsl() function in Tailwind v4, unlike v3 which used space-separated values.
- Dark mode theming in Tailwind v4 is done by overriding the same CSS variables inside a .dark selector, not through a separate @theme block.
- The @layer base directive is less commonly needed in v4, as most base styles can be applied directly.

### Next action
- Task phase-1-4: Initialize shadcn/ui configuration (create components.json, add cn utility, install button/input/label/accordion/dialog components)

---

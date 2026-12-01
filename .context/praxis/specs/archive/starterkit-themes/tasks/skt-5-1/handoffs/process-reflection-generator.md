agent_step: generator
predecessor_reads:
  - task_id: "skt-5-1 (own task-creation)"
    handoff: "tasks/skt-5-1/handoffs/task-creation-result.md"
    notes: "Read for the boundary framing and the prompt-review resolution on the twelve-handle allowlist ownership; load-bearing for deciding scope of config/post-types/main.yaml."
  - task_id: "skt-4-1"
    handoff: "vocabulary/fieldwork-vocabulary.md"
    notes: "Read for the twelve handles/templatePaths and icon-field usage per block; confirmed which blocks actually need icon() (hero, feature-highlights)."
  - task_id: "skt-4-2"
    handoff: "playground/src/icons/manifest.json + scripts/build-icons.mjs"
    notes: "Read as live source (not a handoff doc) — reused the exact 12-icon manifest and mirrored the svgstore build shape into a theme-local script."
  - task_id: "skt-4-4"
    handoff: "conventions/commented-template-convention.md"
    notes: "Skimmed for the icon() call-shape expectation the convention names for downstream section templates; confirmed the helper signature should stay simple."
tool_friction:
  - pattern: "@tabler/icons package.json has no './package.json' export"
    detail: "require.resolve('@tabler/icons/package.json') 404'd because the package's exports field only maps './*' -> './icons/*'. Fixed by anchoring on a known outline glyph (require.resolve('@tabler/icons/outline/arrow-right.svg')) instead."
    count: 1
  - pattern: "site/.gitignore silently swallows new theme directories"
    detail: "git status showed zero changes for the entire new theme after writing ~40 files, because site/.gitignore excludes web/app/themes/* with only sage negated. Diagnosed via git check-ignore -v; fixed by adding !web/app/themes/fieldwork/ following the existing sage precedent."
    count: 1
  - pattern: "Makefile SITE variable defaults and container-not-running races"
    detail: "make composer-theme failed once with 'service php-cli is not running' immediately after 'make up SITE=free' (health-check race); a retry a few seconds later succeeded. make test defaults to SITE=premium (not free) and needed an explicit SITE=free/SITE=premium override each time."
    count: 2
  - pattern: "Missing app/View/Composers/Post.php caused a blog-index fatal"
    detail: "Copied only App.php's siteName() composer initially; index.blade.php's page-header partial needed $title/$pagination() supplied by sage's Post composer. Diagnosed by curling the live site and reading the Ignition JSON error payload's stack trace."
    count: 1
clean_runs:
  - "composer install, npm install, npm run build, and npm run build:icons all succeeded first-try once dependencies/paths were correct."
  - "Copying sek-sections.blade.php and sek-section.blade.php verbatim (the recursive-descent walker) required zero adaptation — read once, wrote once, confirmed working via wp eval and a live page render."
  - "wp eval was an effective, fast way to smoke-test PHP helper functions (icon(), sek_static_map()) without needing a full browser session."
suggestions:
  - "For future new-theme-scaffold tasks in this repo: name the site/*.gitignore theme-allowlist pattern explicitly in the prompt's Predecessor Output section (e.g., 'site/.gitignore line 7 only allowlists sage — you will need the equivalent negation for your new theme'). This is a first-time-for-every-new-theme trap that cost real diagnosis time and will recur for Phase 6's classic-PHP theme."
  - "Name the Makefile's SITE default (premium) explicitly when a task's validation touches both free and premium Docker stacks — 'make test' alone silently targets premium; a generator scaffolding the free site's theme needs SITE=free for composer-theme but can validate PHPUnit against either site's already-populated wp_tests_lib volume."

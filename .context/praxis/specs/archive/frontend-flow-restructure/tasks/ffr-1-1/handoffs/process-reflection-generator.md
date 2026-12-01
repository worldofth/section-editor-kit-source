agent_step: generator
predecessor_reads: []  # Phase 1 first task; progress/index.yaml had zero prior sessions
tool_friction:
  - pattern: "npm install ERESOLVE requiring --legacy-peer-deps retry"
    detail: "`npm install --save-dev astro@…` exited ERESOLVE on a pre-existing @types/node@^20 (from @wordpress/e2e-test-utils-playwright) vs @types/node@^24 conflict; retried with --legacy-peer-deps per the prompt's prescribed fallback and it succeeded. The prompt anticipated this exact case."
    count: 2  # once for astro@7.2.2, once for astro@6.4.8 after the version pivot
  - pattern: "Version-pivot install churn to align a transitive on the repo's pinned Vite"
    detail: "First installed astro@7.2.2 (latest), then discovered it depends on vite ^8 while the repo pins vite ^7; uninstalled/reinstalled astro@6.4.8 (vite ^7.3.2) to share the single hoisted Vite. Two full install cycles."
    count: 1
  - pattern: "Determinism-rule regex mismatch chased through two failed config attempts"
    detail: "First build minified the CSS and collapsed ::before→:before (regex miss). Set vite.build.cssMinify:false → still collapsed (multi-line but still :before). Root-caused to @tailwindcss/vite's unconditional lightningcss optimize() by reading node_modules/@tailwindcss/vite/dist/index.mjs; fixed with tailwindcss({ optimize:false }). Required grepping the plugin bundle + comparing against the retired dev server's ?direct output to establish the correct baseline."
    count: 2
clean_runs:
  - "astro build --root playground succeeded first try and emitted the exact dist/<target>/<page>/<variant>.html direct-URL shape via build.format:'file'."
  - "agent-browser set viewport / open / screenshot ×2 ran clean first time with absolute scratchpad paths (per MEMORY guidance); both md5 hashes equal on the first attempt."
  - "astro preview served the built page on the pinned port 5173 with a served-body md5 matching the on-disk build on the first probe."
  - "Node one-liner regex harnesses (DETERMINISM_RULE_RE / STYLESHEET_LINK_RE / token checks) against the built CSS worked first try and gave unambiguous pass/fail signal."
suggestions:
  - "For the ERESOLVE friction: the prompt already flags the retry; adding the specific culprit (@wordpress/e2e-test-utils-playwright peers @types/node@^20 vs repo's ^24) to the task static-context would save the diagnostic read of the npm error log."
  - "For the version-pivot churn: the task-author could pre-pin the Astro major to one whose Vite dependency matches the repo's pinned Vite (Astro 6 → Vite 7), converting a discover-at-iter-1 into a task-author decision (cf. pre-pinned-server-side-resolution-for-cross-boundary-fields)."
  - "For the determinism-regex friction: name the @tailwindcss/vite optimize()/lightningcss ::before-downlevel hazard in the ffr-1-1 prompt (or ffr-1-3/1-4 briefs), since 'confirm the build does not reshape it out of matchability' understates that the DEFAULT build actively breaks it and the fix is a specific plugin option."

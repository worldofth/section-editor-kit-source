agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "npm install ERESOLVE on first attempt"
    detail: "Plain `npm install --save-dev @material/material-color-utilities@0.4.0` failed with ERESOLVE against a pre-existing @wordpress/e2e-test-utils-playwright / @types/node peer conflict unrelated to the new package. The task prompt explicitly pre-authorized the --legacy-peer-deps retry path, so this was a single clean retry, not a discovery loop."
    count: 1
  - pattern: "Published-package ESM resolution bug required a multi-step discovery loop"
    detail: "@material/material-color-utilities@0.4.0's index.js barrel transitively imports files with an extension-less relative specifier (../dynamiccolor/dynamic_scheme), which fails Node's strict ESM resolver the instant the bare package specifier is imported. Diagnosing this took four probe steps: (1) bare import failed with ERR_MODULE_NOT_FOUND; (2) tried the --experimental-specifier-resolution=node flag, confirmed it does NOT fix ESM barrel resolution in Node 24; (3) tried a package-specifier deep subpath import, confirmed it's blocked by the package's exports map (ERR_PACKAGE_PATH_NOT_EXPORTED); (4) landed on importing each needed submodule directly by resolved file path via pathToFileURL + dynamic import(), which bypasses both problems. None of this was anticipated by the task prompt or research file (which assumed a plain `import { Hct } from '@material/material-color-utilities'` would work) — it's a genuine defect in the published npm package, not a research gap."
    count: 1
  - pattern: "Bash -e heredoc with $-prefixed JS identifiers ($value) misfired"
    detail: "An inline `node -e \"...\"` prototype script referencing tokens.sek.color.green.20.$value inside a double-quoted bash -c string got mangled by shell $-expansion (the literal $value and escaped \\$ sequences did not survive correctly), producing a runtime error unrelated to the actual logic. Switched to writing the prototype to a scratch .mjs file and running `node <file>` instead, which resolved it immediately."
    count: 1
  - pattern: "Edit tool 'file has been modified since read' on package.json"
    detail: "First Edit attempt on package.json (to add the two npm scripts) was rejected because `npm install` had touched package.json's devDependencies block (adding the new package) after the initial Read but before the Edit call. Re-read the file (confirmed the diff was exactly the expected devDependencies addition) and retried the Edit successfully."
    count: 1
  - pattern: "Self-authored JSDoc comment terminated early by a literal */ in prose"
    detail: "A JSDoc comment used the shorthand 'on-*/base pairing' to describe the on-<name>/<name> naming convention; the literal */ sequence inside the comment text closed the block comment early, producing a SyntaxError on the very first script run. Caught and fixed on the first execution attempt (renamed to 'on-<name>/<name>' in prose)."
    count: 1
clean_runs:
  - "TonalPalette / Hct / Contrast / string_utils API calls matched the research file's verified surface exactly once the import mechanism was fixed — no signature surprises."
  - "The text-surgery write-back (fixed-length #RRGGBB replacements, block-scoped regex per palette) worked correctly on the first attempt against the real file, including the notes[0] provenance swap."
  - "Idempotence verification (second script run, diff against a saved copy of the first run's output) was clean on the first check — no ordering, floating-point, or note-restamping drift."
  - "The negative-path freshness check (corrupt one hex, run check:tokens, confirm exit 1 + correct message, restore, confirm exit 0 again) worked exactly as designed on the first attempt."
  - "Iteration 2 (evaluator-driven pin fix): single-line Edit (caret -> exact pin) plus `npm install --legacy-peer-deps` reproduced the identical pre-existing ERESOLVE conflict and identical clean fallback resolution as iteration 1's original install — no new discovery loop, confirming the conflict is genuinely dependency-independent as iter-1 hypothesized. Post-fix `git diff | sha1sum` taken immediately before and after a `node scripts/generate-tokens.mjs` re-run matched exactly, confirming the pinning fix introduced zero pipeline drift on the first check."
suggestions:
  - "For future tasks pinning an exact devDependency version from a research file, add a one-line caveat to the research-authoring process: verify the package's published dist actually resolves under plain Node ESM (not just under a bundler's more permissive moduleResolution), since bundler-verified APIs can still ship broken barrel exports. This would have surfaced the MCU defect at research time instead of generator time — see tool_friction entry 2."
  - "For inline Node one-liners referencing object properties named $value/$type (DTCG's own dialect), prefer writing a scratch file over `node -e \"...\"` from the start — the $-escaping friction in tool_friction entry 3 is avoidable by never using -e for DTCG-shaped prototypes."
  - "For future exact-pin devDependency instructions, consider having the generator prompt spell out the manifest string form explicitly (e.g. '`\"0.4.0\"`, no caret, no tilde') rather than prose ('install 0.4.0 exactly') — iteration 1 installed via `npm install --save-dev pkg@0.4.0`, which npm defaults to a caret range in the manifest even though the requested version is exact; an explicit string-form instruction would have prevented the iterate round entirely."

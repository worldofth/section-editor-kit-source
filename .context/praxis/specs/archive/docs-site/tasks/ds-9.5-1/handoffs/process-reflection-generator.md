agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "npm invocation-model discovery loop"
    detail: "The task prompt framed 'npm run sek -- <command> [args] (from the repo root)' as one of two straightforward documented forms. Live-testing against this repo's real themes (not just --help) surfaced that npm always pins its script's cwd to the owning package.json's directory (confirmed both for plain npm run and npm --prefix <root> run), which collides with resolveConfig()'s upward-only .sek.yml search once a theme sits below the repo root — true for all three shipped themes. Took five Bash calls (npm run sek -- --help; npm run sek -- add-section from a nested dir with its own package.json; npm --prefix test; node cli/bin.js from inside the theme with a relative path) to pin down the exact working invocation before writing a single line of docs prose.
    count: 1
  - pattern: "test-artefact cleanup after live CLI verification"
    detail: "Verifying add-section end-to-end (required by the truthfulness pin — can't just trust --help) wrote real scaffold files into site/web/app/themes/starterkit-classic/blocks/ three separate times across the discovery loop above. Each had to be rm'd and confirmed clean via git status before proceeding, since the fixture-isolation-for-round-trip-tests lesson's spirit (don't leave test writes in committed fixture trees) applies even though this wasn't a formal round-trip test."
    count: 3
clean_runs:
  - "Reading all seven cli/ source files (bin.js, lib/strings.js, lib/config.js, package.json, and the three commands/*.js) up front in one parallel batch gave a complete, accurate picture before touching any docs prose — no re-reads needed mid-write."
  - "The residue self-check sweeps (rg -n 'build:cli|test:cli' and rg -Fn 'plugins/section-editor-kit/cli/sek.js') and the docs-site build both ran clean on the first attempt after the rewrite."
suggestions:
  - "For future CLI-invocation-documentation tasks, the task prompt's 'canonical shape' framing should flag explicitly that the two named invocation forms may not compose (npm-run cwd-pinning vs. an upward-search resolver) and instruct the generator to live-test the full command (not just --help) against a real fixture before drafting — this task's prompt only required --help verification, and the deeper mismatch would have shipped undocumented if the truthfulness pin hadn't independently pushed toward fuller verification."

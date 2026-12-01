agent_step: generator
predecessor_reads:
  - task_id: "ds-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Latest iteration (iter-2), per cross-category-schema-parity-via-predecessor-read's latest-iteration extension — iter-1 fixed a type-check gap but the fragment shape/extension/output-dir facts were unchanged from iter-1, so iter-2 was the correct authoritative read even though its own delta was unrelated to the include mechanism."

tool_friction:
  - pattern: "MDX JSX-comment block self-terminated early because it quoted its own delimiter"
    detail: >
      First attempt at the include-recipe artefact wrote it as a `{/* ... */}`
      JSX comment at the bottom of the worked page (mirroring the fragment's
      own do-not-edit header style). The recipe prose needed to describe that
      same delimiter as an example (referencing "a JSX comment (`{/* ... */}`)"
      inline), and that literal substring inside the outer comment's text
      closed the outer `{/* ... */}` early at the first `*/`, leaving a stray
      `}` and unbalanced trailing content. `npm run build` failed with
      `mdx-jsx:unexpected-character` / "Unexpected end of file in expression,
      expected a corresponding closing brace for `{`" pointing at the file's
      last line — the error location was the end of the block, not the
      self-reference, so diagnosing the exact cause took a manual read of the
      whole comment for stray `*/` substrings rather than the error message
      pointing at it directly.
    detail_fix: "Rewrote the recipe as visible Markdown prose (headings + a fenced ```mdx code block for the one import line) instead of a source comment — sidesteps the delimiter-collision class of bug entirely and is a better artefact for ds-6-1/ds-8-1 to read anyway (visible docs beat page-source archaeology)."
    count: 1

clean_runs:
  - "Installed-source verification of the include mechanism (rg for 'astrojs/mdx' in node_modules/@astrojs/starlight/dist/index.js) resolved cleanly on the first search — found the exact not-already-present check plus mdx({ optimize: true }) injection in one grep, confirming MDX-component-import was viable without needing a WebFetch round-trip."
  - "cd docs-site && npm run build / npm run type-check / npm test all ran clean on first invocation after the recipe rewrite — no flag discovery loop, no working-directory correction needed."
  - "Reading ds-3-1's generator-result-2.md handoff surfaced the exact fragment extension (.mdx), directory (_generated/), and internal shape (do-not-edit JSX comment + one ### heading + one table) in a single read — no need to grep generate.mjs source separately to learn the emitted shape."

suggestions:
  - "For prompts asking a generator to author a recipe/comment block that documents JSX-comment syntax, call out explicitly that the recipe should be authored as regular prose (fenced code samples), not as a same-syntax comment block, to avoid the self-quoting delimiter collision found here."

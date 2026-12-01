agent_step: generator
predecessor_reads:
  - task_id: "sba-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing per cross-category-schema-parity-via-predecessor-read — read in full plus the canonical deliverable src/strings/editor.ts before drafting any of the four new modules. Shaped the flat-object shape, meaning-based naming, cross-call-site-reuse-collapses-to-one-entry rule, and short-literal-glyph discipline."
tool_friction:
  - pattern: "JSX-whitespace-collapse ambiguity for multi-line bare-text fragments"
    detail: "Two spots (MassMigrationPage.tsx's failures-list <li> and pending-changes-count <p>) had bare JSX text spanning multiple source lines mixed with inline elements. Hand-computing the exact rendered string (JSX collapses embedded newlines/indentation to a single space, but only under specific line-boundary rules) was too risky to eyeball for a byte-identity contract, so I wrote small throwaway esbuild --loader=jsx transform scripts via node -e to get the exact string Babel/esbuild would produce, then extracted that exact string into the store. Ran this three times across the session (mass-migration failures banner, pending-changes count, and a verification pass on the preview-dialog title fragments which turned out to already use explicit {' '} tokens and needed no verification)."
    count: 3
clean_runs:
  - "Reading all four islands' component files plus their .test.tsx files in large parallel batches up front (before any edits) meant every extraction decision was made against full context, and zero Edit calls needed retries for missing-Read errors."
  - "Straightforward literal replacements (button labels, aria-labels, single-line JSX text, catch-block fallback strings) needed no verification tooling — direct 1:1 Edit swaps worked first try across all four islands."
  - "Final validation (type-check, lint, vitest scoped to src/admin, vitest full-repo) all passed clean on the first run after all edits landed — no iteration needed to fix a regression."
suggestions:
  - "For any future strings-extraction task touching JSX with bare multi-line text mixed with inline elements, the task prompt could pre-emptively note the esbuild-transform verification technique (node -e with esbuild's loader:'jsx' + jsxFactory) as a standard tool for resolving whitespace-collapse ambiguity — it would have saved the ~5 minutes spent re-deriving the technique from scratch when the first ambiguous fragment (the Rule-column <li>) appeared."

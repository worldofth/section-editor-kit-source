agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Wide-net rg pipeline timed out once, then succeeded instantly on retry with the same command"
    detail: "A single Bash call chaining three canonical headline-count rg invocations with file-redirection and awk sums (via three separate temp files) hit the 120s tool timeout (exit 143). Re-running the exact same three commands individually with awk piped directly (no temp-file redirection) completed in ~0.01s each. Root cause unclear (likely an unrelated shell/redirection hiccup in that specific multi-command batch, not the rg invocation itself) — the commands were not actually slow in isolation."
    count: 1
  - pattern: "Quoted-string rg -F miss on a bare-attribute form"
    detail: "rg -F \"data-wce-sections\\\"\" (quoted, expecting the pattern followed by a closing quote as it appears when the attribute carries a value) returned 0 hits and was initially read as 'form absent'. The actual DOM usage is the bare boolean attribute `<div data-wce-sections>` (no `=value` in the free-plugin's blade partial), so the quote-anchored pattern never matched. Re-running with the unquoted literal `-F 'data-wce-sections'` found it immediately in `src/preview/preview.ts`, `preview.test.ts`, and the blade partial."
    count: 1
  - pattern: "Word-boundary env-var check masking a class-name false-adjacency"
    detail: "rg -w 'WCE_E2E' returned 0 hits, correctly indicating no bare env var by that name exists — but a broader unquoted rg -F 'WCE_E2E' pass was needed to discover the actual reason a naive reader might expect hits: the mu-plugin's WCE_E2E_Post_Search_Handler class name shares the WCE_E2E prefix. Not a tool failure, but the two-pass (word-boundary then broad) pattern was necessary to produce an auditable absence claim rather than a bare zero."
    count: 1
clean_runs:
  - "Per-form rg -c / rg -F verification loop (dozens of individual checks across constants, hooks, meta keys, REST routes, tables, nonces, slugs, handles) worked cleanly on first attempt for the large majority of forms — the research inventory's file:line hints were accurate enough to anchor each targeted grep without iteration."
  - "Broad token-enumeration sweep (rg -oi '[A-Za-z_$.\\/-]*wce[A-Za-z_.\\/-]*' | sort -u) surfaced the full long tail (Traefik labels, __WCE_BUNDLED__, WCEDATA_A/B, schema base-URI) in a single pass with no retries — effective as a completeness check after the targeted per-form sweeps."
  - "Third-party cf- verification (rg -F 'cf-' over the wordpress-seo and contact-form-7 plugin trees, then a confirmation sweep of project-owned code for references to those classes) resolved cleanly and directly overturned the plan's stated gotcha location with concrete evidence."
suggestions:
  - "For the 'quoted-string rg -F miss' friction: when a DOM/CSS form sweep returns zero hits for a specific-looking token, always follow up with an unquoted/looser variant before recording absence — boolean HTML attributes (no `=value`) are a recurring shape that quote-anchored patterns miss silently."

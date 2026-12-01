agent_step: generator
predecessor_reads:
  - task_id: "ms-2-review"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the Lightbox-hoist fact (M1) and the current no-emdash.test.ts allowlist line numbers (27/32 post line-shift), which the task brief flagged as having moved since ms-2-5's original handoff."
  - task_id: "ms-2-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for the astro:assets + lightbox-trigger-button conversion pattern precedent (ProductShowcase.astro), and for the residual-path-sweep comment-prose false-positive precedent (Deviation 2) that this session's own checkbox-hack sweep hit in the same shape."
  - task_id: "ms-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read for the Lightbox trigger-contract origin and the 'one instance per page' id-collision rationale, cross-checked against the live Lightbox.astro header comment rather than trusted as paraphrase."
tool_friction:
  - pattern: "Line-number drift in BANNED_TERM_ALLOWLIST after a mid-session comment edit"
    detail: "Added two allowlist entries keyed to lines 59/69, then a subsequent Edit to reword a comment (fixing the checkbox-hack-sweep false positive) shifted every line below it down by one, invalidating the just-added entries. Caught immediately by re-running the checkbox-hack sweep clean but the voice gate test was not yet re-run between the two edits, so the invalidation window was short but real."
    count: 1
  - pattern: "IDE diagnostic noise on Tailwind arbitrary-value class syntax"
    detail: "Every Edit/Write touching a Tailwind arbitrary-value class (`font-[family-name:var(...)]`, `text-[length:var(...)]`, `rounded-[4px]`, etc.) triggered a 'suggestCanonicalClasses' IDE warning suggesting the newer `font-(family-name:--x)` shorthand syntax. Correctly ignored — every sibling Phase-2 component uses the bracket idiom exclusively (confirmed by reading SiteHeader.astro, MechanismGrid.astro, etc. live), and the project's own font-idiom memory note flags this exact bracket-vs-shorthand distinction as load-bearing (the shorthand silently compiles to font-weight, not the intended property)."
    count: 1
clean_runs:
  - "Reading all Phase-2 component sources up front (SiteHeader, CtaBand, ProseBand, ProseCardDark, MechanismGrid, ArticlesTeaser, Footer, ProductShowcase, Lightbox, BaseLayout) in two parallel batches before writing any code resolved every slot-API and prop question without a single guess-and-check Edit cycle."
  - "agent-browser road-test (navigate → snapshot -i → eval-based assertions for image decode / dialog state / focus / aria-current / computed animation-duration → screenshot → close → port-probe cleanup) ran cleanly end-to-end on the first attempt, no retries."
  - "npm run type-check / test / build all passed on the very first run after fixing the two voice-gate hits found by the first `npm run test` call — no iteration needed beyond that one pass."
suggestions:
  - "For tasks that add BANNED_TERM_ALLOWLIST entries AND expect to make a later comment-prose edit in the same file (e.g. fixing a sweep false positive), author the allowlist entries LAST, after all comment prose is finalized — this session's line-shift friction (tool_friction entry 1) would not have occurred if the comment reword had preceded the allowlist authoring."

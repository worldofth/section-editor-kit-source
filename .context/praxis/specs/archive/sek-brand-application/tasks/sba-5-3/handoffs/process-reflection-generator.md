agent_step: generator
predecessor_reads:
  - task_id: "sba-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration. Re-verified the live @theme inline block matched this handoff's slot-mapping table exactly before editing — no drift."
  - task_id: "sba-5-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "Highest-numbered iteration (2 of 2). Also skimmed generator-result-1.md for the mapping-table ADDENDUM section (lines 63-70), since iter-2's own text only carries iter-1's state forward by pointer, not by re-quoting it — needed the actual selection-var addendum text to know exactly where in the file to append the new ease/animation vars."
tool_friction:
  - pattern: "eslint react-hooks/refs rejected the ref-based mounted-guard pattern the prompt/research file implied"
    detail: "Wrote the straightforward hasAnimatedRef = useRef(false); shouldStagger = !hasAnimatedRef.current pattern (read during render) for both InactiveFieldsPanel.tsx and ComponentList.tsx, matching the research file's own snippet style. `npm run lint` failed with 8 errors ('Cannot access refs during render', react-hooks/refs) across both files. Had to redesign around a useState lazy-initializer (Map computed once, setter never called) instead — a stronger pattern (zero extra re-renders, correctly keyed by id rather than boolean+index) but not what either the prompt or the research file's example code implied."
    count: 1
  - pattern: "grep-based verification sweep self-matched explanatory comments"
    detail: "The prompt's own sweep #1 (rg -n 'ease-in-out' src --glob '*.tsx' --glob '*.css', expect exit=1) initially returned exit=0 with 3 hits, all inside my own newly-written CSS comments describing the eviction/fix in prose (e.g. 'the approved global ease-in-out eviction'). Reworded the three comments to avoid the literal substring and re-ran; clean on the second pass."
    count: 1
clean_runs:
  - "Reading node_modules/tw-animate-css/dist/tw-animate.css directly (via rg on the minified single-line file) to get the exact --animate-accordion-down/-up and --animate-in/-out fallback-chain formulas was fast and unambiguous — one rg call surfaced the whole @theme block."
  - "npm run build:premium / build:free both succeeded first try after the @theme addendum, and a second time after the full diff landed; no arbitrary-value or var()-resolution surprises."
  - "Full test suite (131 files / 2053 tests) ran clean on the first attempt after the react-hooks/refs fix was applied — no other test in the suite depended on the removed ref-based mechanism or the changed class strings."
suggestions:
  - "For future motion/animation tasks in this repo: name the react-hooks/refs (no-ref-reads-during-render) constraint explicitly in the task prompt or research file when suggesting a 'mounted ref' guard pattern — the useRef(false) + effect-flip idiom is extremely common in React generally but is specifically disallowed by this repo's lint config, and the research file's own code snippet models the disallowed pattern."
  - "When a task prescribes literal grep sweeps against strings the generator's OWN new comments are likely to also contain (here, 'ease-in-out' as the thing being evicted), note in the sweep instruction that comment self-matches are expected and should be worded around, the way sba-5-1's handoff already did for a different sweep target — would have saved one sweep-fix-resweep cycle."

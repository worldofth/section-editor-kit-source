```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ms-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read to confirm live element file paths (marketing-site/src/components/elements/{Button,Card,ContentCard,ArrowLink,Icon}.astro), the sibling-directory import form ('../elements/X.astro'), and that Icon/ContentCard/ArrowLink's internal wiring was already lifted and voice-gate-clean, before composing any of the 8 sections that import them."
  - task_id: "playground (not a praxis task, live source tree)"
    handoff: "playground/src/components/sections/{Footer,CtaBand,ConvertBand,ProseBand,ProseCardDark,CardGrid,MechanismGrid,ArticlesTeaser,SiteHeader}.astro"
    notes: "Read all 8 source sections plus SiteHeader.astro's is:global style block directly (Mode-B self-contained brief instructs runtime-read of live playground/ and marketing-site/ trees over any prompt excerpt)."
tool_friction:
  - pattern: "Voice-gate banned-term collision discovered only after writing all 8 files"
    detail: "Wrote all 8 section files first (carrying the playground's own em-dash + 'component'/'block' comment-prose conventions verbatim), then ran the repo's rg-based banned-term/em-dash sweep and npm test, which surfaced 8 em-dash hits and 12 banned-term hits ('component' in 6 files, 'block' in CardGrid.astro) across the batch. Fixed with a Python one-pass em-dash substitution across all 8 files, then per-line Edit calls for the banned-word reworks, then re-swept to confirm zero hits before re-running npm test."
    count: 1
  - pattern: "Edit tool string-not-found on the second attempt at the same line"
    detail: "One Edit call on Footer.astro's 'reuse-by-reference component' line failed with 'String to replace not found' because a prior Edit in the same batch had already normalized adjacent whitespace on a nearby line, shifting what I expected the file to contain; re-read the file, confirmed the actual live content, and retried the Edit successfully."
    count: 1
clean_runs:
  - "Parallel Read of all 9 playground source files (8 sections + SiteHeader.astro) plus the 4 marketing-site element files in one batched tool-call message — all resolved cleanly on the first attempt."
  - "npm run type-check, npm run build, and npm test each ran clean on the first invocation after the voice-gate fix pass, with no framework-specific surprises (Astro check / build / vitest all behaved exactly as ms-2-1's and ms-1-x's precedent described)."
  - "The global.css edit (appending the vertical-rhythm block after the existing @theme map) applied cleanly in one Edit call with no whitespace or ordering conflicts against the existing token-import / font-wiring / @theme content."
suggestions:
  - "For future lift-and-supersede tasks pulling playground component prose into marketing-site's src/components tree, run the voice-gate sweep (rg em-dash + the 19-term banned-word regex) immediately after drafting each file, not after the full batch — would have caught the collision per-file instead of requiring a second full-batch fix pass. This is a direct instance of the pattern ms-2-1 already flagged as a deviation; the task prompt could save a step by naming the voice gate explicitly in its Verify section rather than leaving it to be independently rediscovered per task."
```

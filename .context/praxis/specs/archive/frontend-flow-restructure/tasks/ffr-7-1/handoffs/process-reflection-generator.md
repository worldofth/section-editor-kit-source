agent_step: generator
predecessor_reads:
  - task_id: ffr-1-2
    handoff: "scripts/generate-playground-nav.mjs (in-file COORDINATION-NOTE blocks) + progress/session-003.md context"
    notes: "The two open coordination notes addressed to ffr-7-1 lived inline in the real nav generator; read them there for the human-approved dispositions (lockstep close + unstyled-index accept) rather than a separate handoff file."
  - task_id: ffr-3-1
    handoff: "composition-model.md § 'Altitude as a folder dimension' + design/SKILL Element 4"
    notes: "Confirmed the settled altitude vocabulary (page/section/element; folder collection dirs pages/sections/elements) and that init creates only the three empty collection folders, subfolders being runtime-created downstream."
tool_friction:
  - pattern: "Mirror over-genericisation caught only by post-hoc diff"
    detail: "First pass condensed/genericised the astro.config and nav-generator descriptive comments (dropping ffr-1-1/ffr-1-2/research refs). The anchor mandates verbatim reproduction for those shared mirrors; the divergence surfaced only when I extracted each code block and diffed it against the real source, then required three follow-up Edits to restore verbatim text (including text INSIDE the nav generator's emitted dist/index.html HTML comment, which is functional output not just a source comment)."
    count: 2
  - pattern: "grep filter accidentally hid a matching line"
    detail: "A `grep -vE` used to strip comment lines from playground.css for a rules-only comparison contained `.*token`, which also removed the legitimate `@import \"../src/styles/tokens.generated.css\";` rule line and briefly looked like a missing import; re-checked with a comment-fence-aware awk filter instead and confirmed the import was present."
    count: 1
clean_runs:
  - "Extract-and-diff parity verification via awk block extraction + `diff` against the real sources returned IDENTICAL for all functional-code mirrors once verbatim was restored."
  - "type-check / lint / targeted vitest gates all passed first try after the vite.config.ts deletion + tsconfig include removal."
  - "git rm for the inert file + git status containment check (exactly nine intended paths) worked cleanly with no commit."
suggestions:
  - "For inline-mirror rework tasks, the anchor should state up front which mirrors are VERBATIM vs which permit genericisation, and remind the generator that template-literal text emitted by a generator (e.g. the nav shell's HTML comment) counts as functional output for parity — this would have avoided the two over-genericisation round-trips."
  - "The grep-before-delete preflight in the prompt predicted a clean grep; it should note the known tsconfig.node.json include entry as an expected co-deletion so the generator doesn't have to adjudicate the 'surface-and-stop vs co-remove' call at runtime."

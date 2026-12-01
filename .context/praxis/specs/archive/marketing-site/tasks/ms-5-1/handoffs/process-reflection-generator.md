agent_step: generator
predecessor_reads:
  - task_id: ms-5-1
    handoff: "handoffs/task-creation-result.md"
    notes: "Task framing, validations rationale, and the self-contained-astro sub-profile shape for this authoring task."
  - task_id: ms-3-2
    handoff: "src/pages/starter-kit.astro, src/pages/how-it-works.astro (live source, not a handoff)"
    notes: "House page-composition pattern reproduced for the two new legal pages; read live rather than from the prompt excerpt."
  - task_id: ms-3-3
    handoff: "src/config/urls.ts (live source)"
    notes: "External-URL export shape; informed the decision not to add a maker-contact export."
# Research / brand files read (the voice + content contract):
#   - .context/praxis/research/marketing-site-research.md (§4 privacy/terms checklist, §5 MIT/GPL split)
#   - .context/brand/subjects/wp-component-editor/system/voice.yaml (persona, terminology bank, 19 banned terms, do/don't pairs)
#   - .context/brand/subjects/wp-component-editor/system/voice-rulebook.md (hard mechanical rules H1-H8)
#   - marketing-site/src/layouts/BaseLayout.astro (Props contract)
#   - marketing-site/src/components/sections/Footer.astro (edited; static-subset idiom)
#   - marketing-site/src/lib/__checks__/no-emdash.test.ts (gate scan roots + regex + allowlist mechanics)
#   - marketing-site/src/styles/global.css + tokens.generated.css (section/background-strip classes, font-size/colour/mono tokens)
tool_friction:
  - pattern: "zsh array-subscript parse of $var[...] in rg patterns"
    detail: "The per-stem sweep `rg -oi \"$stem[a-z-]*\"` failed with `(eval): bad math expression` because zsh parsed `$stem[a-z-]` as an array subscript. Fixed by using `pat=\"${stem}[a-z-]*\"` (brace-delimited name) and passing $pat to rg."
    count: 1
  - pattern: "zsh no-word-split on unquoted $FILES"
    detail: "An unquoted `$FILES` variable holding three space-separated paths was passed to rg as a single argument (zsh does not word-split unquoted expansions like bash), producing a 'No such file or directory' on the concatenated string. Fixed by using separate F1/F2/F3 variables, each quoted."
    count: 1
clean_runs:
  - "Read of all runtime-read-list files (research, brand, five live source files, gate, tokens) in two parallel batches — no re-reads needed."
  - "type-check / test / build all passed first run; the rendered-dist spot-check confirmed footer + legal content without a second build."
  - "Edit of Footer.astro (comment + structural wrapper) landed first try; the static-subset invariant was preserved without needing an {expr}."
suggestions:
  - "For the enumerate-then-reconcile sweep, the prompt's example `rg -oi '\\bsimpl[a-z]*' <files>` is bash-shaped; a note that this project's shell is zsh (brace the variable as `${stem}` and quote every path, since zsh does not word-split) would save the two friction retries above. Relevant to both tool_friction entries."

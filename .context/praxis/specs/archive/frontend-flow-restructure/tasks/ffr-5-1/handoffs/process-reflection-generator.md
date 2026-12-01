agent_step: generator
predecessor_reads:
  - task_id: "ffr-4-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "content-hierarchy route — read the live content-hierarchy/SKILL.md (its shipped deliverable) directly for the sibling shape wireframe reads as soft input and mirrors in house style; artefact path pages/{page}/content-hierarchy.md and the pre-Phase-7 ad-hoc directory pattern confirmed from the live SKILL."
  - task_id: "ffr-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "pin-schema graph migration — consumed via the live design/SKILL.md Element 4 (the pin schema this route must NOT restate); used to confirm which field tokens to keep out of the wireframe SKILL."
tool_friction:
  - pattern: "Background preview-server stop returns a non-zero shell exit that surfaces as a tool error"
    detail: "The pkill + port-probe loop and the final curl both exited non-zero (144 / 7) because curl exit 7 = connection-refused is the SUCCESS signal here (server stopped), not a failure. Had to re-run a bare curl in a fresh call to read the 000/exit=7 cleanly. No retry of the actual work — only the exit-code framing was noisy."
    count: 2
  - pattern: "Large context-file reads truncated at the 25k-token cap"
    detail: "lessons/index.yaml and skill-implementation.md both exceeded the read cap and returned PARTIAL views; for this task the needed content (relevant lessons; the empty-context + live-read variant, the conversational-SKILL sub-pattern) was within the returned page, so no second page was needed — but the truncation notice required a judgement call rather than an automatic continue."
    count: 2
clean_runs:
  - "Batched context reads (design/SKILL.md, composition-model.md, content-hierarchy/SKILL.md in one call; then templates + routes.md + handoff templates in one call; then Astro surface + lessons in one call) — every Read resolved first try, no path-not-found."
  - "agent-browser road-test ran clean end-to-end: set viewport, open by direct URL, snapshot -i, screenshot to absolute path, eval computed-styles, two determinism captures, close — no CLI discovery loop, no stale-session collision (agent-browser close issued before the first open per house pattern)."
  - "npm run design:build picked up the throwaway .astro and emitted the direct-URL route first try; rebuild after cleanup restored dist to the single real target with no residue."
  - "Path-reference preflight loop (11 paths) and the git-status scope check both passed first run; the pin-field parity grep surfaced the one borderline enumeration (render-link/eight-key on L147) which was softened in a single follow-up Edit."
suggestions:
  - "For tasks whose cleanup step deliberately relies on a connection-refused probe (curl exit 7 / http 000) as the success signal, the prompt could note that the port-probe command is EXPECTED to exit non-zero, so the generator does not read the non-zero exit as a cleanup failure and re-run it. Pairs with the existing MEMORY note about probing the port rather than pgrep."
  - "The prompt's runtime-read list was accurate and complete; no friction there. The one authoring judgement that benefited from reading the LIVE design/SKILL.md (rather than the prompt paraphrase) was the reuse-vs-lighter Astro decision — design's SKILL still describes the stale flat playground model. Worth a one-line prompt flag that design/SKILL.md's render-surface prose is itself Phase-6-stale, so a future generator does not mirror it."

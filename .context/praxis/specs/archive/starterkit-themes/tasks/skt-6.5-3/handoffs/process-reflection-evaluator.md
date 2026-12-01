agent_step: evaluator
predecessor_reads:
  - task_id: "skt-6.5-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "read in full before starting; generator flagged Docker was down at their task time and substituted a git-diff-only render-equivalence argument, explicitly inviting the evaluator to spin up the stack and confirm live — did so."
  - task_id: "skt-6.5-2"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "used as the format/rigor template (phase structure, _sek_data envelope shape as page_tabs.content_tab.content[], plain-string-not---format=json wp eval gotcha, post-5 seed/cleanup pattern, tag-stripped-text-diff parity method) rather than rediscovering the envelope schema from scratch."
tool_friction:
  - "Several older task handoffs in this spec (skt-5-6, skt-6-2, skt-6-3, skt-6-5) describe the _sek_data envelope shape in prose as `page_tabs.n.content[]`, using a bare 'n' for the tab handle. Took that literally on the first attempt (`{\"page_tabs\":{\"n\":{\"content\":[...]}}}`), wrote it, activated fieldwork, and got an empty <main> with zero fatal/warning (silent no-op, not a crash — page.php just found no sections under the wrong key). Reading `content-page.blade.php` directly (`$sek['page_tabs']['content_tab']['content']`) and `config/post-types/main.yaml` (the tab's real handle is `content_tab`) resolved it in one correction. The skt-6.5-2 evaluator handoff I was using as a template actually had this right (`page_tabs.content_tab.content[]`) — I should have pattern-matched on that one specifically instead of the older `...n...` phrasing that turned out to be shorthand/imprecise prose in other handoffs, not a literal key."
clean_runs:
  - "rg anti-pattern gate, php -l via sek_free_php_cli, make up/isAccessible SITE=free, wp theme activate/list, agent-browser open+screenshot+close, and the final make down SITE=free all worked first-attempt with no retries once the envelope key was corrected."
  - "Verifying the team `Section` shape's `id` convergence decision against `src/types/index.ts`'s actual `Section` interface (line 1395-1399) took one direct read and settled the question cleanly: `id` is a genuine key, so the generator's convergence-on-more-complete-shape call was a real accuracy improvement, not a fact invented to pad the shape."
  - "Python tag-stripped text-extraction diff between the two curl'd renders produced a clean MATCH on the first attempt, giving mechanical (not just visual) confirmation of byte-identical rendered output across both engines."
suggestions:
  - "Fix forward: when a future evaluator/generator in this spec needs the _sek_data envelope shape, read `content-page.blade.php` (or the current live template) directly rather than trusting prose in older sibling-task handoffs — at least four of them describe the tab key as a bare 'n', which is wrong/imprecise and cost one write-render-diagnose cycle here. The skt-6.5-2 evaluator handoff has the correct key; worth normalizing the older handoffs' wording if anyone revisits them, though that's out of this task's scope."

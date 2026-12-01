# Process Reflection — review-fix (bsh-3-review)

- **Initial Read of the named template path failed.** The prompt named
  `templates/generator/react-component.md`, which I Read as an absolute path against cwd — it did
  not exist there. One `find` located it under `.context/praxis/templates/generator/`. Minor;
  resolved in one extra call. The prompt's path was repo-relative-from-`.context/praxis`, not
  repo-root-relative.

- **The named guidance was not where the prompt/review said it was.** Two targeted `rg` sweeps over
  the generator template returned zero hits for road-test / agent-browser / bundle-rebuild /
  bundle-hash / `massMigration` / `main-*.js`. A broader sweep over all templates showed the
  guidance lives in `templates/evaluator/prompt.md`. This forced a judgement call: follow the
  human's literal file scope (generator template) vs. the guidance's actual home (evaluator). I
  followed the recorded scope and grafted the notes onto the closest generator hooks, flagging the
  discrepancy in the handoff rather than silently retargeting. No retries lost — the upfront grep
  before editing prevented editing a non-existent section.

- **No CLI-discovery loops or repeated-search churn beyond the two location probes above.** The two
  Edits and the composition-diagram sync each landed on first attempt (unique anchor strings chosen
  from the prior Read).

- **One avoidable round-trip pattern worth noting for future template-fix tasks:** when a
  review/human-decision handoff cites a template path for a finding, a single `rg -l <key-term>
  templates/` up front confirms the path before any Read/Edit planning. I did this only after the
  Read-by-name failed; doing it first would have collapsed the location-verification into one step.

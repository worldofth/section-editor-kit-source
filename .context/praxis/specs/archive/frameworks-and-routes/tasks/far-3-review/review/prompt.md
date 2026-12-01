# Review Prompt — far-3-review: Phase 3 (routes.md authoring)

You are conducting a single-phase review of Phase 3 of the `frameworks-and-routes` spec. Phase 3 consists of one implementation task — far-3-1, which authored `frameworks/praxis/routes.md` as a grouped index of all 13 praxis routes. Your output is a structured review report with findings categorised by severity.

## Context

Spec: `frameworks-and-routes`. Phase: 3. Spec path: `.claude/specs/frameworks-and-routes/`.

### Context Loading Procedure

Load in this order:

1. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Identify Phase 3 tasks (far-3-1 and far-3-review). Note status, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Filter `sessions` for `task_id: far-3-1`. Read every matching session `.md` file for the full narrative.

3. **Task-creation handoff (far-3-1)**: Read `.claude/specs/frameworks-and-routes/tasks/far-3-1/handoffs/task-creation-result.md` in full. This is the authoritative record of what the task author intended — template choice and adaptation rationale, structural contract (preamble + six groups + init placeholder), disambiguation approach, information-loss check rationale, prescribed lesson (`acceptance-criteria`) with application guidance, concerns and risks the author flagged. The Task Design Assessment section of your report (see below) anchors directly against this document: you compare intentions recorded here against execution outcomes recorded in the handoffs loaded at Step 4. Do not paraphrase this into a summary — carry the specific claims forward so the comparison is concrete.

4. **Task-creation handoff (far-3-review)**: Read `.claude/specs/frameworks-and-routes/tasks/far-3-review/handoffs/task-creation-result.md` for the review task's own template-selection record and the semantic-drift note carried forward from Phase 1 and Phase 2 review tasks. This lets you assess whether the review step itself was designed correctly.

5. **Generator/evaluator/documentation handoffs**: Read the latest `generator-result-{iteration}.md`, `evaluator-result-{iteration}.md`, and `documentation-result-{iteration}.md` under `.claude/specs/frameworks-and-routes/tasks/far-3-1/handoffs/`. Read their process reflections too.

6. **Previous review reports**: Read `.claude/specs/frameworks-and-routes/reviews/phase-1-review.md` and `.claude/specs/frameworks-and-routes/reviews/phase-2-review.md` — Phase 3 is the third review in this spec, so check whether any Template Catalogue Recommendations from prior reviews (particularly Phase 2's Recommendations 1 and 3, which Phase 1 surfaced and Phase 2 confirmed) are now at third-confirmation threshold or whether Phase 3 provides contrary evidence. Also check whether any carry-over findings from Phase 1 (M1, M2, M3) are repeated.

7. **Previous review check**: Glob `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` and `.claude/specs/frameworks-and-routes/reviews/phase-3-re-review.md`. If a previous Phase 3 review exists, this is a re-review — read the previous report to understand what was raised and scope your diff to remediation commits only.

8. **Git history**: Run `git log --oneline` to find commits for Phase 3. Identify the phase start and end commits.

9. **Git diff**: Run `git diff [phase-3-start-commit]..HEAD` to see all Phase 3 changes. For a re-review, scope to the review-fix commit through HEAD.

10. **Lessons**: Read `.claude/lessons/index.yaml` and all `.claude/lessons/*.md` detail files. Pay particular attention to `acceptance-criteria` (the prescribed lesson for far-3-1).

11. **Config**: Read `.claude/config/commands.json` for validation commands.

12. **The authored file**: Read `frameworks/praxis/routes.md` end to end. This is the primary artefact under review.

13. **Skills reference for cross-check**: Read `.claude/docs/skills-reference.md` for the information-loss audit.

14. **Live route SKILL.md frontmatters**: Read the frontmatter of each route at `frameworks/praxis/routes/<name>/SKILL.md` to verify description fidelity.

## How to Work

### Analysis Dimensions

Analyse Phase 3's output across these dimensions:

- **Preamble clarity in Claude's voice**: Is the preamble written for Claude-reading-the-file or for a human user? The file's job is to teach Claude the lazy-loading routing contract. A preamble that reads as user-onboarding prose misses the point. Flag any addressee drift.

- **Disambiguation quality**: The routes.md file must help Claude resolve natural-language user intent to a single route. For each of the named adjacent-route pair sets, assess whether descriptions actually disambiguate or whether both entries could plausibly answer the same user intent:
  
  1. create-spec / create-plan / create-tasks — each must indicate *when in the authoring sequence* it applies.
  2. create-next-task / work-next — authoring task-folder content vs executing the pipeline.
  3. manage-tasks / manage-progress — CRUD on tasks/index.yaml vs CRUD on progress/index.yaml.
  4. manage-tasks / manage-progress / review-progress — the two CRUD routes vs the read-only dashboard.
  5. pause / review-spec — reflection-without-mutation vs iterating on spec.md itself.
  6. generate-diagram / mermaid-diagram — user-facing conversational scoping vs internal CRUD surface.
  
  Report each pair's disambiguation status. A pair where descriptions overlap plausibly is a Medium finding.

- **Init Bootstrap placeholder**: Verify the init entry exists under Bootstrap, links to `routes/init/SKILL.md`, and explicitly flags that Phase 4 (far-4-2) will replace the placeholder. An init entry that claims functionality not yet built is a High finding. A missing init entry is also a High finding (routes.md must account for all 13 routes).

- **Stale-path independence check**: Run the grep sweep yourself — do not trust the evaluator's output:
  ```bash
  cd /data/projects/wp-component-editor && rg -n --pcre2 "\.claude/(lessons|templates|skills|config|specs(?!/archive)|references|docs|diagrams|context/research|scripts)" frameworks/praxis/routes.md
  ```
  Expected: zero hits. Any hit is a High finding — the whole point of this migration is that `frameworks/praxis/` content does not reference `.claude/` paths. Report the exact lines if found.

- **Frontmatter-description fidelity**: Spot-check at least four routes (cover at least one from each of the larger groups: Authoring, Maintenance, Diagrams, plus one more of your choice). Compare `frameworks/praxis/routes/<name>/SKILL.md` frontmatter `description` against the routes.md entry. The entry is a refinement, not a copy — literal divergence is fine. But a description that *misrepresents* what the SKILL.md says the route does is a High finding.

- **Information-loss audit against skills-reference.md**: The existing `.claude/docs/skills-reference.md` is the artefact routes.md partially replaces. Skim skills-reference.md and verify routes.md captures at least the same signal for each route. If skills-reference.md mentions a non-obvious capability or constraint that routes.md silently drops, that is a Medium finding — note whether the generator flagged it as a deliberate omission (acceptable) or missed it silently (not acceptable).

- **Structural correctness**: Run these checks and verify the output matches expectations:
  ```bash
  cd /data/projects/wp-component-editor && rg "^## " frameworks/praxis/routes.md
  ```
  Expected: six `##` headings in order — Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap.
  ```bash
  cd /data/projects/wp-component-editor && rg -c "^- \[" frameworks/praxis/routes.md
  ```
  Expected: 13 entries total.
  
  Verify route ordering within each group matches the inventory in `.claude/specs/frameworks-and-routes/tasks/far-3-1/generator/route-inventory.md`.

- **Verb and phrasing quality**: Descriptions using strong, specific verbs are preferred over generic framings. A description whose lead sentence is visibly weak (generic verb, unclear outcome) is typically a Low finding — unless the weakness causes disambiguation failure, in which case it compounds with the disambiguation finding.

- **Trigger-phrase preservation**: Each route's SKILL.md frontmatter lists trigger phrases the user might say. The routes.md description should preserve at least one representative trigger per route. Zero preserved triggers on a route is a Medium finding.

- **Assumption Validation Log**: Phase 3 does not explicitly validate any assumption in spec.md's Assumption Validation Log, but this review should still spot-check that no log row that should have been updated was left stale. If nothing applies, note "no log rows in scope for Phase 3" in your process observations.

### Task Design Assessment

Read `tasks/far-3-1/handoffs/task-creation-result.md`. Compare the task author's intentions against execution outcomes:

1. **Prompt effectiveness**: Did the generator produce what the task-creation reasoning intended? The task-creation-result promised a Claude-facing preamble, six groups with strict ordering, the init placeholder under Bootstrap, and descriptions tested against disambiguation pairs. Did each of those land?

2. **Prompt issues**: Were any generator struggles traceable to ambiguous or missing instructions in the prompts? Cite specific friction from `process-reflection-generator.md`.

3. **Template catalogue usage**: The task used `generator/skill-implementation.md` as its starting point, adapted to strip YAML-frontmatter guidance (routes.md has no frontmatter) and substitute routes.md-specific structural contract. Was the adaptation right, or was skill-implementation.md a poor fit? This is the first use of skill-implementation.md in this spec — if it needed heavy adaptation, note whether that signals a catalogue gap (e.g., a new "infrastructure-index.md" or "human-readable-catalogue.md" template).

4. **Validations accuracy**: far-3-1's validations array was empty and the stale-path grep sweep lived inside the evaluator. Was that the right shape, or did the evaluator miss anything a declared validation would have caught?

### Process Observations

Read all `process-reflection-*.md` files from `tasks/far-3-1/handoffs/`. Aggregate friction patterns. Compare against Phase 1 and Phase 2 process observations — did Phase 1's Edit-before-Read friction, or Phase 2's zsh-glob-expansion friction, recur? Were there new friction patterns unique to Phase 3?

### Template Evolution Analysis

For far-3-1, read `manifest.yaml`. Record the base pipeline and step templates used. Note `customisations` entries — these are explicit signals the template did not fully fit.

Compare plan vs execution (task folder `index.yaml` pipeline vs handoff artefacts). Were any pipeline steps skipped? Were handoff formats followed?

Look for template-quality signals in the progress session(s). Any deviations flagged? Any retries caused by template gaps?

Identify recurring patterns across Phases 1, 2, 3:

- **Customisation candidates**: evaluator/prompt.md has now been heavily adapted three phases in a row (Phase 1, Phase 2, Phase 3). Phase 1 and Phase 2 reviews both recommended promoting `evaluator/migration.md` to the catalogue. Phase 3 is the third data point — does it strengthen that recommendation to third-confirmation? Or does Phase 3's adaptation shape differ enough that it argues for a different catalogue split?
- **Generator-template split candidates**: If `generator/skill-implementation.md` required heavy adaptation for routes.md (an infrastructure-index file), this may be the first data point for a new catalogue entry (e.g., `generator/infrastructure-index.md`). Flag as a single-confirmation candidate for future consideration.
- **Context-file patterns**: Static context files paired with the generator prompt have now been used in Phases 1, 2, 3. Is the pattern stabilising? Does Phase 3's single-context-file approach (route-inventory.md) continue the trend or deviate?

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data-loss risks, fundamental failures. None plausible for routes.md authoring; if one appears, surface it anyway.
- **High** (`H{n}`): Stale-path hits in routes.md, init entry missing or misrepresenting functionality, route count wrong, group ordering wrong, description misrepresenting the SKILL.md.
- **Medium** (`M{n}`): Disambiguation failures on named pairs, preamble addressed to user not Claude, information-loss gaps against skills-reference.md without deliberate-omission rationale, trigger-phrase preservation gaps.
- **Low** (`L{n}`): Weak verbs that do not cause disambiguation failure, minor prose quality, cosmetic inconsistencies.

## Output

Write your review report to `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` (or `phase-3-re-review.md` if this is a re-review). Structure:

1. **Recommendation** — APPROVE / REQUEST_CHANGES / BLOCK as your recommendation to the human. APPROVE means no findings or only Lows; REQUEST_CHANGES means Mediums or Highs worth fixing; BLOCK for Criticals.
2. **Report location** — the path to this report.
3. **Scope reviewed** — Phase 3's scope, commit under review.
4. **Findings summary** — counts by severity.
5. **Independent verification re-runs** — every check you ran independently (stale-path sweep, structural checks, fidelity spot-checks).
6. **Code findings** — each finding with ID, severity, description, affected lines or entries, and proposed remediation.
7. **Lesson recommendations** — new lessons or weight adjustments based on Phase 3 patterns. Be specific.
8. **Template catalogue recommendations** — new patterns, modifications, or deprecations. Include priority (high / medium / low) and evidence (which tasks / phases exhibit the pattern).
9. **Phase 1 and Phase 2 review carry-over verification** — did Phase 3 repeat M1/M2/M3 patterns from Phase 1? Did Phase 3 strengthen Phase 2 catalogue recommendations?
10. **Process observations** — aggregated friction patterns; recurrence or new patterns.
11. **Items for human-decision gate** — a bulleted summary of everything the human will be asked to rule on.
12. **Next step** — pointer to the human-decision step.

Also return a concise summary handoff at the path the orchestrator provides (using `.claude/templates/handoff/evaluator-result.md` shape adapted for review output). The detailed report lives at the path in item 2; the handoff is a pointer plus the recommendation and finding counts.

Your APPROVE / REQUEST_CHANGES / BLOCK is a recommendation. The human's verdict at the human-decision step is authoritative.

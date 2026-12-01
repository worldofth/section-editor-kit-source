# Task Creation Result — far-3-1

## Task overview

far-3-1 ("Author frameworks/praxis/routes.md as grouped route index") is the sole implementation task of Phase 3 and the third implementation task of the `frameworks-and-routes` spec overall. It authors a new first-class markdown file at `frameworks/praxis/routes.md` that indexes all 13 praxis routes in six workflow-stage groups (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap), opens with a preamble that teaches Claude the lazy-loading routing contract, and includes a placeholder entry for `init` under Bootstrap (the real init route is authored in Phase 4 far-4-1; Phase 4 far-4-2 replaces this placeholder). The file is the primary signal Claude uses to disambiguate natural-language user intent into a specific route, so description quality — strong verbs, specific outcomes, adjacent-pair disambiguation — is the task's load-bearing acceptance criterion, not "file exists and has 13 entries".

The task exists because Phase 4 (init route) and Phase 7 (frameworks/README.md authoring) depend on routes.md being present and coherent. Phase 7 specifically points at this file from the framework registry. If the routes.md preamble muddles the lazy-loading contract, or if route descriptions fail to disambiguate under ambiguous intent, Phase 8's end-to-end routing exercise fails and the spec's user-facing benefit is undermined. Sole predecessor is far-2-1, which populated `frameworks/praxis/routes/` with the 13 migrated route directories. The generator prompt directs the generator to read each route's live SKILL.md frontmatter at runtime rather than trusting the inventory's snapshot — this guards against drift from frontmatter-description refinements far-2-1 may have applied.

## Template catalogue patterns referenced

The task draws from `generator/skill-implementation.md`. The catalogue's "Suited for" list includes "Writing or modifying template files or reference documentation that is part of the praxis system" and "Tasks whose primary output is markdown or YAML prompt content rather than application code" — routes.md is the first-of-its-kind human-readable infrastructure index rather than a skill or agent file, but it is unambiguously praxis infrastructure and the template's structural-conventions guidance (role statement, clear section headings, explicit boundaries, concrete examples, self-containment) maps cleanly.

Sections of `skill-implementation.md` stripped as non-applicable:

- The YAML-frontmatter conventions section (routes.md has no frontmatter; it is a human-readable index, not a Claude-Code-discovered skill or agent).
- The "skill or agent file" framing in the role statement.

Substituted task-specific sections:

- An explicit structural contract showing the full file skeleton (preamble → six group headings in order → 13 route entries in named order → init placeholder). This replaces the generic "section headings" guidance with a concrete shape.
- A "Predecessor Output" section summarising far-2-1's output — all 13 route directories present, frontmatter byte-identical except mermaid-diagram's description-field path rewrite, source `.claude/skills/` preserved.
- A "Writing Descriptions That Disambiguate" section with strong-verb guidance, a disambiguation-pair map reference, and a "Disambiguation Testing Methodology" subsection that prescribes explicit test steps (write descriptions in isolation, imagine ambiguous user inputs per pair with concrete examples like *"let's design this feature"* for create-spec/create-plan/create-tasks, ask whether inputs route to one or more routes, rewrite until unambiguous, record per-pair reasoning in the handoff). The test examples make the abstract directive executable and aligned with the evaluator's Phase D independent re-verification.
- A "Writing the Preamble" section emphasising Claude-facing framing over user-onboarding prose — load-bearing because the plan's Gotchas call this out specifically. Includes an "Example framing" subsection with a concrete Claude-facing preamble example and a contrasting user-facing example the generator should NOT produce, so the addressee distinction is exemplified rather than just described.
- An "Information-Loss Check Against skills-reference.md" section — the plan's Context files reference `.claude/docs/skills-reference.md` as the artefact routes.md partially replaces; the prompt makes this explicit so the generator does not silently drop signal the existing reference carries.
- A prescribed lesson (`acceptance-criteria`) with task-specific application guidance: description disambiguation is the acceptance criterion, not the file-existence checklist. The Disambiguation Testing Methodology subsection is where the lesson's guidance becomes executable work.

The evaluator prompt is a heavy adaptation of `evaluator/prompt.md`, carrying forward the migration-sweep-style structure from Phase 1 and Phase 2 but retuned for a single-file markdown authoring task rather than a many-file rewrite. The Phase 1 mechanical checks block (type-check/lint/test/build) is stripped entirely — pure markdown has none of those gates. Phase 2 browser is stripped. The stale-path grep sweep survives as a lightweight mechanical gate (Phase A), now targeting the single file routes.md rather than a whole directory. Phase B (Structural Correctness) encodes the routes.md-specific checks (six group headings in order, 13 entries, route ordering within groups backed by an executable `rg -n "^(## |- \[)"` command that surfaces all headings and entries with line numbers in file order, path-format convention, init placeholder presence and wording). Phase C (Qualitative Review) replaces the generic code-review phase with routes.md-specific dimensions — preamble framing, per-pair disambiguation, frontmatter fidelity, information-loss audit, verb quality, trigger-phrase preservation. Phase D audits `acceptance-criteria` application in two passes: first pass verifies the handoff contains a substantive Disambiguation Notes section (not boilerplate), second pass independently re-verifies the notes against the actual descriptions in routes.md — a handoff assertion that does not hold up against a fresh reading of the file is a Medium finding even if the section is structurally present. This two-pass audit is the Phase 3 refinement of the lesson-application check; Phase 1 and Phase 2 only checked handoff structure, Phase 3 adds independent verification.

The documentation prompt is near-verbatim from `documentation/standard.md`, specialised with this spec's paths, the far-3-1 task identifier, and explicit references to the prescribed `acceptance-criteria` lesson for the Lessons Applied section. The documentation agent autonomously switches to the deviation format if the generator handoff reports one — no orchestrator-level switching needed.

One static context file was authored for the generator: `generator/route-inventory.md`. It contains the authoritative grouping, SKILL.md paths, frontmatter-description seed text per route, disambiguation-pair map, path-format convention, and preamble contract. Pairing it with the prompt lets the prompt body stay focused on methodology while the inventory carries the detail. This follows the Phase 1 and Phase 2 pattern of generator-prompt + static-context-inventory, though with a lighter inventory (one file here vs two in Phase 2) because routes.md is a single deliverable with narrower scope than the 18-file route migration.

## Validations rationale

The `validations` array is empty. Each possible validation:

- `type-check` — omitted. No TypeScript source changes.
- `lint` — omitted. No TypeScript source.
- `test` — omitted. No test coverage for markdown content.
- `build` — omitted. Build output unaffected.
- `php-test` — omitted. No PHP.
- `browser` — omitted. No UI.

The stale-path grep sweep lives inside the evaluator prompt as a lightweight mechanical gate (Phase A), not as a declared `validations` entry. Reason: there is no named command in `.claude/config/commands.json` for this sweep, and it is highly specific to the migration's cross-tree discipline. This mirrors the Phase 1 and Phase 2 shape.

## Prompt design choices

The generator prompt is optimised for a single-file authoring task where the correctness surface is narrow in file count (1 new file) but wide in description space (13 descriptions × adjacent-route pairs). The acceptance criterion is qualitative — does each description disambiguate under the named pairs — so the prompt makes the pairs explicit and directs the generator to test each description against them. Without this explicit directive, a generator might produce plausible-looking but vague descriptions that fail in the field.

The prompt also surfaces judgement points that would otherwise pass silently:

- The preamble's audience — Claude-reading-the-file, not user onboarding. The prompt states this explicitly with examples of each framing.
- The init placeholder — explicitly under Bootstrap, explicitly noting Phase 4 far-4-2 as the replacement, explicitly avoiding claimed functionality. Without this explicit rule, the generator might either omit init entirely (breaking the 13-route count) or write a full description for a route that does not yet exist (breaking Phase 4 expectations).
- The skills-reference.md cross-check — the existing reference is not a verbatim-copy source, but it is a completeness sanity check. The prompt frames it as "fold non-obvious signal the SKILL.md frontmatter omits" rather than "copy everything", so the generator does not over-absorb implementation detail that belongs in the SKILL.md itself.

The prescribed `acceptance-criteria` lesson is weight 4 — one of the stronger lessons in the index. The prompt applies it by naming disambiguation as the acceptance criterion (not file existence), by providing an executable testing methodology (isolate descriptions, imagine ambiguous user inputs with concrete examples per pair, test for single vs multiple routing, rewrite until unambiguous, record per-pair reasoning), and by requiring the per-pair testing notes in the handoff. The evaluator's Phase D audits whether this application genuinely happened in two passes: first checking that the Disambiguation Notes section exists and is substantive rather than boilerplate, then independently re-reading the actual descriptions in routes.md to verify the notes' assertions hold up against the file. The two-pass audit prevents a failure mode where a generator writes plausible-sounding notes that do not match what the file actually says — a risk Phase 1 and Phase 2 evaluators did not explicitly guard against.

Context files selected:

- `generator/route-inventory.md` (authored for this task) — the authoritative inventory, disambiguation-pair map, preamble contract. One file instead of two because the task's scope is narrower than Phase 2's 18-file sweep.
- `.claude/specs/frameworks-and-routes/spec.md` — the data-model section describes routes.md's shape; the Requirements section sets acceptance.
- `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 3 description, Gotchas, alternative ordering discussion.
- `.claude/docs/skills-reference.md` — the existing reference that routes.md partially replaces; cross-check source.
- Each route's live SKILL.md frontmatter — directed at runtime rather than as a static context file, because frontmatter may have drifted since authoring time.

Not included (and why):

- The lesson detail file for `acceptance-criteria` — the dynamic lessons-path injection in the pipeline supplies this at execution time; embedding statically would be redundant.
- The Phase 1 / Phase 2 task-creation-result handoffs — the generator does not need the full authoring history; the predecessor-output summary in the prompt captures the load-bearing facts (routes present, frontmatter mostly byte-identical, sources preserved).

## Concerns and risks

The primary risk is vague descriptions that pass the mechanical and structural gates but fail disambiguation in the field. The prompt and evaluator both target this: the prompt names the adjacent-pair map explicitly and requires the generator to write per-pair notes in its handoff; the evaluator's Phase C re-runs the disambiguation assessment independently. A generator that writes competent but generic descriptions will be caught at Phase C by the evaluator, not at Phase A or B. This is the intended shape — the gates are tuned to the failure mode.

A secondary risk is preamble addressee drift — a generator that defaults to user-onboarding framing because most markdown documentation they have seen is user-facing. The prompt front-loads the Claude-facing directive with concrete examples of each framing ("Read this file when praxis-framework signal is recognised" vs "This guide helps you understand praxis"). The evaluator's Phase C checks addressee framing explicitly. If the generator produces a user-facing preamble on iteration 1, expect iteration 2 to correct after evaluator feedback.

The init placeholder convention is a candidate deviation point. The plan notes that an alternative ordering (Phase 4 before Phase 3) would avoid the placeholder entirely. If the generator decides the placeholder feels wrong and tries to defer the entire Bootstrap group until Phase 4, that is a deviation from plan and would require Phase 4's scope to absorb. The prompt is explicit about including the placeholder so this deviation is unlikely, but the evaluator's structural-correctness Phase B would catch it (13 entries required; missing init entry fails the count).

The information-loss audit against `skills-reference.md` is partially subjective. The generator has latitude on what constitutes "non-obvious signal the SKILL.md frontmatter omits" vs "implementation detail belonging in the SKILL.md itself". The prompt frames it as a completeness sanity check rather than a copy exercise, and directs the generator to note deliberate omissions in the Deviations section. The evaluator's Phase C cross-checks with its own spot-read of skills-reference.md. A generator that drops a genuinely non-obvious signal silently will be caught; a generator that drops implementation detail by design with a noted rationale is fine.

The task uses `generator/skill-implementation.md` as its template base — the first use of this template in this spec. Phase 1 used `generator/general.md`, Phase 2 used `generator/coordinated-fix.md`. If the adaptation surfaces friction that skill-implementation.md does not handle well for infrastructure-index files (e.g., the YAML-frontmatter strip was awkward, or the conventions section did not translate cleanly), that would be a new catalogue signal for Phase 3 review to consider. The manifest's customisations entry captures what was adapted and why, so the review can assess whether the adaptation was reasonable or whether a new `generator/infrastructure-index.md` template would serve better.

The 1-hour complexity estimate is the smallest in the spec so far. The narrow file scope and the rich pre-existing frontmatter seeds (via the 13 routes' SKILL.md files) justify this. If the generator's first iteration lands the structural contract correctly, the main work is description-tuning for disambiguation — a pass-and-refine cycle the evaluator's qualitative feedback supports cleanly.

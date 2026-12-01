# Task Creation Result — far-4-2

## Task overview

far-4-2 ("Update frameworks/praxis/routes.md to insert init entry under Bootstrap group") is the second implementation task of Phase 4 and the smallest implementation task of the spec. It modifies one existing file (`frameworks/praxis/routes.md`) at one location (the init placeholder under `## Bootstrap`) plus one structural fix (adding a Bootstrap group preamble to match the pattern of the other five groups).

The task exists because Phase 3's `far-3-1` deliberately authored routes.md with an init placeholder rather than blocking on Phase 4's init route authoring (the alternative ordering would have inverted Phase 3 and Phase 4 dependencies). The placeholder was always temporary; this task replaces it. Without this task, routes.md ships with a placeholder line containing the literal word "Placeholder" and a reference to "Phase 4 (far-4-2)" — neither of which belongs in a finished route index that Claude reads to disambiguate user intent.

Predecessors are far-3-1 (which authored routes.md with the placeholder) and far-4-1 (which authored the init SKILL.md whose frontmatter description and lifecycle preamble are the seed text for the routes.md entry). The generator must read both at runtime — line numbers in this prompt are informational only since the placeholder line position can drift if any prior edit happens, and far-4-1's SKILL.md may evolve across iterations.

The task is small (15min complexity) but has two distinct sub-goals (replace placeholder, add group preamble), so it cannot be reduced to a one-line "find and replace" instruction. The Bootstrap group preamble specifically is a structural fix — far-3-1's evaluator noted in its handoff that Bootstrap was the only group lacking a descriptive sentence; far-4-2 closes that gap.

## Template catalogue patterns referenced

The task draws from `generator/general.md`. The catalogue's "Suited for" list includes "TypeScript utilities, configuration files, build scripts" and "Non-component tests" — neither matches a single-file markdown edit precisely, but the template's general-purpose framing is the right shape for this work. Sections retained from the template's catalogue contribution: "Read before writing" (the generator must read both routes.md and the SKILL.md at runtime), "Prefer surgical edits" (the task is exactly a surgical edit, with explicit "what NOT to change" boundaries), the predecessor-handoff-runtime-read pattern (cited explicitly).

Sections of `general.md` adapted or stripped:

- The schema-extraction guidance (jq, type-const markers) is non-applicable; the file is markdown.
- The build-step-before-browser guidance is non-applicable; no browser validation.
- The fixture-isolation guidance is non-applicable; no fixtures.
- The cross-cutting capability change discipline is non-applicable; no capability strings or auth predicates.
- The general "ESLint directive verification" is non-applicable; no TypeScript.

The substantive task-specific content added to the prompt:

- Two distinct edit instructions (replace init placeholder, add Bootstrap group preamble).
- A "What NOT to Change" section that explicitly preserves the 13 existing route entries, the file preamble, and the other group headings — scope-containment is the primary correctness gate.
- A handoff-runtime-read directive for both far-3-1's routes.md and far-4-1's SKILL.md, with the rationale (placeholder line drift, SKILL.md iteration evolution).
- Description-format guidance: match the other entries' shape, include trigger phrases in the same style.
- A confirmatory grep instruction for stale-path sweep, mirroring the discipline carried through Phase 1, Phase 2, and Phase 3.

The evaluator prompt is a light adaptation of `evaluator/prompt.md`, structured as a three-phase qualitative + structural assessment: Phase A (diff scope — only routes.md modified, only the placeholder block + Bootstrap preamble changed), Phase B (entry quality — shape match, trigger phrases, fidelity to far-4-1's SKILL.md), Phase C (stale-path sweep — no `.claude/` reference introduced). The standard four mechanical checks (type-check, lint, test, build) and the browser phase are stripped — pure markdown editing has none of those gates. The qualitative-review phase is condensed compared to far-4-1's evaluator because the surface is much smaller.

The documentation prompt is near-verbatim from `documentation/standard.md`, specialised with this spec's paths, the far-4-2 task identifier, and a note about the `next_task` recomputation (far-4-2 passing should advance `next_task` to `far-4-review`, the third and final Phase 4 task). No lessons are prescribed for this task; the documentation prompt notes this explicitly and instructs the documentation agent to record the empty `lessons_applied` array.

No static context files were authored. The task is small enough that the runtime-read of routes.md and the SKILL.md (both small files) is sufficient — adding a static context file would add ceremony without improving correctness. This contrasts with far-4-1, which has a substantial seed-set inventory that warrants a static context file.

## Validations rationale

The `validations` array is empty. Each possible validation:

- `type-check` — omitted. No TypeScript source changes.
- `lint` — omitted. No TypeScript source.
- `test` — omitted. No test coverage for markdown content.
- `build` — omitted. Build output unaffected.
- `php-test` — omitted. No PHP.
- `browser` — omitted. No UI.

The Phase A diff-scope check, Phase B entry-quality assessment, and Phase C stale-path sweep live inside the evaluator prompt as the substantive gates, not as named `validations` entries.

## Prompt design choices

The generator prompt is optimised for a small, surgical edit where scope-containment is the primary correctness gate. The two edits are described concretely (with the placeholder text quoted verbatim so the generator can structurally locate it), the format guidance is anchored to the existing 13 entries (reading them is the calibration), and the "What NOT to Change" section is explicit so the generator does not feel licence to "improve" the surrounding content.

The handoff-runtime-read directive is the load-bearing process discipline. Both predecessor files (routes.md and SKILL.md) can drift between far-3-1's authoring and this task's execution: routes.md if any other edit happens (unlikely in this spec but the directive is cheap), and SKILL.md if far-4-1 went through multiple iterations. The directive prevents the failure mode where the generator works from this prompt's quoted placeholder text rather than the file's actual current state.

The description-format guidance points the generator at the existing entries as the calibration source rather than describing the format from scratch. This works because routes.md is consistent enough (far-3-1's authoring discipline) that "match the other entries' shape" is a meaningful directive. Trigger phrases are called out specifically because they are the natural-language signal Claude uses to route — without them, init's entry would be functional but weaker for disambiguation.

The Bootstrap group preamble addition is treated as a separate edit rather than bundled with the init entry replacement. Two distinct correctness checks (the line replacement is right; the group preamble is added in the right place with the right shape) are easier to evaluate than one combined check.

The stale-path sweep is the lightest version of the discipline carried through Phase 1, Phase 2, and Phase 3 — single file, single grep, expected zero hits. The discipline is included not because the failure mode is likely (the generator is editing one file with explicit boundaries) but because the cost is essentially nil and the benefit is catching a copy-paste accident from SKILL.md if SKILL.md happened to include any `.claude/` reference (which it should not, per far-4-1's project-agnostic discipline).

No lessons are formally prescribed for this task. The `handoff-runtime-read` lesson is implicitly applied via the runtime-read directive, but is not formally listed in the task's `lessons` array because the task is small and a single-lesson application would dominate the handoff narrative without much signal. If the generator chooses to apply other lessons on its own initiative (e.g., `fix-all-errors` if it notices a pre-existing issue elsewhere in routes.md), it should report that in its handoff.

Context files: none. The runtime-read directive is the access path.

## Concerns and risks

The primary risk is scope creep — the generator deciding to "improve" the file beyond the two specified edits (e.g., refining one of the 13 existing entries because it noticed a phrasing it would do differently). The "What NOT to Change" section is explicit about this, and the evaluator's Phase A diff-scope check catches it directly. If the generator's diff includes any change outside the two edit zones, the evaluator iterates.

A secondary risk is the description format drifting from the established shape. routes.md's 13 entries follow a consistent format (single line, purpose verb, lifecycle context, trigger phrases) and the init entry needs to match. The risk is the generator copying SKILL.md's lifecycle preamble verbatim (which would be multi-paragraph and shaped for inside-the-route framing rather than cross-route disambiguation framing). The prompt addresses this by directing the generator to refine the SKILL.md text for routes.md readability rather than copy verbatim, and by anchoring the format to the existing entries. The evaluator's Phase B.1 audits format consistency.

A tertiary risk is the Bootstrap group preamble being either omitted (the generator focuses on the init entry and forgets the group preamble) or added in the wrong place (e.g., before the `## Bootstrap` heading rather than after). The prompt names both edits as Edit 1 and Edit 2 separately so neither is forgotten, and the evaluator's Phase B.2 audits the preamble's presence and placement.

The dependency on far-4-1's iteration count is worth noting. If far-4-1 iterates multiple times, the latest `generator-result-{N}.md` is authoritative — the prompt directs the generator to read the latest, not iteration 1. If the generator misses this and reads iteration 1's SKILL.md description while the file on disk reflects iteration 2's, the routes.md entry could end up describing init in a way that does not match what init actually does. The runtime-read directive (read the SKILL.md file directly, not just the handoff) protects against this — the file on disk is always authoritative.

The 15-minute complexity estimate is honest. A single-file edit with two clearly specified changes is small. If the generator needs more than one iteration, it is most likely a format-match issue with the init entry (description drifted from the other entries' shape) or a missing trigger-phrase set — both quickly fixable.

The task uses `generator/general.md` as its template base — the third use of this template in this spec (Phase 1 was the first, Phase 2 used `coordinated-fix.md`, Phase 3 used `skill-implementation.md`). general.md fits the surgical-edit shape; no significant adaptation friction is expected.

## Post-review revisions

After the prompt-set review (Step R1), a "Sequencing pre-check" subsection was added under "Context — Read at Runtime" in the generator prompt. The revision addresses a defensive-language concern raised by the reviewer about the orchestration dependency between far-4-1 and far-4-2.

The pre-check directs the generator to halt and surface an out-of-scope blocker if either (a) `frameworks/praxis/routes/init/SKILL.md` does not exist when this task runs or (b) `tasks/far-4-1/handoffs/index.yaml` shows far-4-1 with no passed iteration. Both halt cases would indicate the orchestrator dispatched far-4-2 out of dependency order or far-4-1 has not yet succeeded — situations the generator should not work around (e.g., by inventing an init description from the routes.md placeholder text or from the spec). An invented description that does not match what init's SKILL.md actually instructs would be worse than no entry at all.

The pre-check is framed as an `out-of-scope-validation` lesson application (surface the blocker; do not work around it). The directive is cheap to honour when the dependency is satisfied (a single existence check) and prevents a confusing failure mode when it is not.

# Task Creation Result: disc-3-1

## Task overview

disc-3-1 authors a single new skill file: `.frameworks/discovery/routes/init/SKILL.md`. This is the bootstrap route for the discovery framework — running it on a project that has not yet adopted discovery must produce a complete-but-empty `.context/discovery/` tree ready for the four category skills to consume in later phases. The SKILL.md is large (target ~300-600 lines) because its Step 3 inlines the content of 9 scaffold files using praxis's `File N of M` convention plus describes two template-copy steps that pull Phase 2's seed content (13 framework directories and 13 framework-definition markdowns) from `.frameworks/discovery/templates/` into `.context/discovery/`. The route's shape mirrors praxis's init exactly: pre-flight idempotence check with refusal message, directory creation (6 directories parent-before-child), Step 3 scaffold-plus-copy, three-part verification, success report, and closing "Does NOT Do" scope. The route is the load-bearing piece of Phase 3 — every subsequent phase's skills assume the context tree exists; if init is broken, those skills have no base to stand on.

## Template catalogue patterns referenced

The generator uses `generator/skill-implementation.md` adapted for this task's specifics. The template's predecessor-artefact existence check applies directly (the generator must `ls .frameworks/discovery/templates/questions/` and `ls .frameworks/discovery/templates/frameworks/` to verify the 13 subdirectories and 13 markdown files exist before drafting the template-copy step). The template's Acceptance Reasoning Enumeration section is directly relevant because `acceptance-criteria` and `two-pass-acceptance-audit` are both prescribed and the deliverable has a strong enumerable contract.

The evaluator uses `evaluator/prompt-markdown-only.md` because the task's `validations` array is empty and the deliverable is a single markdown file. The variant's conditional phases apply: Phase A (two-pass acceptance audit) is enabled because both prescribing lessons are present and the contract is enumerable; Phase C (source-citation spot-check) is skipped because `spec-assumption-verification` is not prescribed. The template's Phase Po portability grep is the layer-3 enforcement of the three-layered-portability-discipline.

The documentation uses `documentation/standard.md` — no deviation variant needed at creation time because the documentation agent switches autonomously based on the generator's handoff.

Template approach: **adapting**. The skill-implementation.md template is the structural spine for the generator prompt; the evaluator adapts prompt-markdown-only.md with explicit Phase A activation and a content-shaped Phase P (pattern-parity against praxis init specifically); the documentation prompt is a direct adaptation of the standard template with task-specific commit-message wording.

## Validations rationale

`validations: []` — the deliverable is a single markdown file and no automated runtime check applies. Specifically:

- `type-check` — not applicable (no TypeScript modified)
- `lint` — no markdown lint is configured in `.context/praxis/config/commands.json`
- `test` — no test would exercise a skill markdown file
- `build` — not applicable (no code to compile)
- `browser` — not applicable (no UI to exercise)

The evaluator's Phases S, P, Po, A, Q collectively provide the assurance that a mechanical-check array would provide for a code task: structural verification of file presence and shape, pattern-parity against the canonical praxis init, confirmatory portability grep, two-pass acceptance audit against an enumerable contract, and qualitative review of internal coherence and YAML inline validity.

## Prompt design choices

The generator prompt is optimised for a fresh agent producing a large structured SKILL.md that mirrors praxis's init without copying its content. Key design decisions:

- **Predecessor Output section** names the 13-framework count as load-bearing, cites the human's Option A decision in disc-2-review with the rationale (deliberate contrast between `three-word-brief` and `three-word-brief-voice`), and provides the full authoritative framework-ID list with category mapping so the generator copies from a known-correct source rather than re-deriving from disk search (which would work but costs a round of tool calls).

- **Step-by-step scaffolding instructions** describe what each of the 9 inline files must contain without reproducing full file bodies in the prompt. The generator still has to author the canonical content — this keeps the prompt at an authoring-instruction level rather than becoming a verbose transcription source. The prompt does cite the specific YAML shape for the registry (File 1) and the question-ledger (File 5) because those are critical invariants (13-entry count, category mapping, enum values).

- **Static context file** `generator/context-references.md` carries the runtime-read pointers, the 13-framework authoritative list, and the portability strip-list. This separates structural prompt content (in prompt.md) from reference material (in context-references.md) so the prompt stays readable while the reference material remains available for targeted lookups.

- **Acceptance Reasoning enumeration** is described at the end of the prompt with a specific minimum list of facts the section must contain. The evaluator's Phase A relies on this section being enumerable rather than suggestive — the prompt names each required enumeration point explicitly so the generator does not produce boilerplate.

- **Portability discipline** is stated twice: once as a bullet list of identifiers to strip in the "Portability Discipline" section, once as a concrete directive in the context-references' "Portability discipline" section. This is layer 1 of the three-layered-portability-discipline.

The evaluator prompt is tuned for this task's domain specifically. Phase P lists the exact structural checks against praxis init (five steps, 9 File-N-of-M headings, three verification sub-steps, closing section). Phase Po's grep pattern includes `wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app` — the full authoring-project identifier set. Phase A's Pass 1 enumerates the specific facts the handoff's Acceptance Reasoning must cover; Pass 2 enumerates the specific structural checks to re-verify against the file.

Context file rationale: only `generator/context-references.md` is provided. No additional static context files are needed because the prompt is self-contained and the runtime reads (praxis init SKILL.md, the spec, the 13-framework-tree on disk, disc-2-review handoffs) are named explicitly.

## Concerns and risks

The SKILL.md's length is a risk. A fresh agent may under-author the inline scaffold files (producing skeletons so thin the init route fails when executed) or over-author (drifting into prose that isn't useful). The prompt's content-shape descriptions for each of the 9 files are intended to calibrate the right depth, but the first iteration may land too thin — the evaluator's Phase Q must catch empty-skeleton findings. The Phase A two-pass audit against an enumerable Acceptance Reasoning section is the second backstop.

The framework-registry hardcode is sensitive. If the generator produces 12 entries (silently merging `three-word-brief` and `three-word-brief-voice`) or 14 entries (inventing a 14th framework), Phase A's framework-ID enumeration check and Phase Q's category-count breakdown catch it. But if both checks are bypassed or glossed, the bug reaches disc-3-2 (the audit will surface it) or worse, reaches a future phase running init against a clean context tree. The prompt names this specifically and cites the human's Option A decision — this is layer-1 protection; layer-2 is the authoritative list in context-references.md; layer-3 is the evaluator's Pass 2 framework-ID enumeration.

The inline YAML validity is subtle. A malformed YAML block inside a code fence will not trip Phase P's heading counts or Phase Po's portability grep — only Phase Q's inline-YAML-syntactic-validity check catches it. A generator that drafts YAML from memory may introduce subtle indentation errors that render the scaffold unusable at runtime. The prompt directs the generator to verify its YAML inline by re-reading, but this is soft; Phase Q must enforce it with `python -c` or equivalent parsing.

One predecessor coupling risk: the template-copy step relies on `.frameworks/discovery/templates/questions/` and `.frameworks/discovery/templates/frameworks/` being present on disk with exactly 13 subdirectories and 13 files. Phase 2 completed and disc-2-review passed, but a future change to the framework templates (e.g., renaming a framework id, adding a 14th framework) would silently disagree with the SKILL.md's registry hardcode. This is out of scope for disc-3-1 but should be flagged in Phase 3 review as a coupling to watch. The SKILL.md's `total_frameworks: 13` is a point-in-time assertion; later framework-count changes would require updating the SKILL.md's registry in lockstep.

No blocking concerns. The task is well-scoped, the patterns are strongly precedented by praxis init, and the evaluator's five-phase structure provides layered protection against the most likely failure modes.

# Task Creation Result: disc-1-2

## Task overview

disc-1-2 is the final implementation task of Phase 1. It registers the discovery framework in `.frameworks/README.md` by appending a `### discovery` entry modelled on the existing `### praxis` entry, so the routing protocol (described in the same file) can direct readers to `.frameworks/discovery/routes.md` when the user signals that discovery is the active framework. It is a single-file edit task with a 15-minute complexity estimate. Its dependency on disc-1-1 is load-bearing: the Routes index line must link to `discovery/routes.md`, which disc-1-1 produced. Once disc-1-2 passes, Phase 1's review (disc-1-review) becomes the next task.

## Template catalogue patterns referenced

The prompt adapts `generator/skill-implementation.md`. The deliverable is praxis-adjacent infrastructure markdown (the framework registry is a praxis convention being extended to a sibling framework), and the template's conventions around self-containment verification, minimal-change discipline, and concrete examples all apply. The generator prompt uses an explicit "Files to Change" list naming the single file in scope, a preservation list naming every section of `.frameworks/README.md` that must NOT be touched, and a structural pseudo-diff showing where the new section slots in.

The evaluator adapts `evaluator/prompt.md`. The mechanical-check phase is skipped (validations array is empty — markdown-only single-file edit) and is replaced by Phase 2 (Structural Verification including a predecessor-artefact existence check for `discovery/routes.md`), Phase 3 (Pattern-Parity and Portability Grep — shape parity against the praxis entry, line-ordering confirmation that `### discovery` sits between `### praxis` and `## Routing Protocol`, preserved-sections check via `git diff` hunk location, and the three-layered-portability grep), and Phase 4 (Qualitative Review — description paragraph scope, prose-not-bullets, link syntax parity, project-specific-phrasing check).

The three-layered-portability-discipline lesson is the structural backbone. Layer 1 is the Portability Discipline section of the generator prompt with a concrete strip list. Layer 2 (canonical placeholder content) is satisfied by directing the generator to model on the existing praxis entry, which is already project-agnostic. Layer 3 is the evaluator's Phase 3c grep.

Documentation uses `documentation/standard.md`. No deviation is expected — the task is a well-specified one-paragraph append.

## Validations rationale

The validations array is `[]`. The deliverable is a single markdown-file edit with no TypeScript, React, PHP, or YAML data-shape implications. None of `type-check`, `lint`, `test`, `build`, `php-test`, `browser`, `lint-config`, or `lint-config-field-types` apply — all target code or field-type YAML shapes. The evaluator's structural verification, parity comparison, portability grep, and qualitative review carry the verification weight. This matches the plan's Phase 1 note that markdown changes have no automated test coverage.

## Prompt design choices

The generator prompt is optimised for minimal-change discipline and portability. The two critical instructions are: touch exactly one file, and write a project-agnostic description paragraph. The prompt includes a pseudo-diff showing the target insertion point between `### praxis` and `## Routing Protocol`, which removes ambiguity about where to place the new section. The Routes-index-line format is pinned exactly (`` [`discovery/routes.md`](discovery/routes.md) ``) so the generator does not vary it stylistically.

`generator/context-references.md` carries two pointers: the target file and its pattern source (the existing praxis entry in the same file, so the generator reads its shape directly) and the content source (the spec's Problem Statement, which supplies the framework's purpose without re-derivation). It also names the predecessor artefact (`discovery/routes.md`) the Routes index link must resolve to, with an explicit instruction to verify its existence before writing the link — a defensive check in case disc-1-1 did not complete as expected.

Context files considered but excluded: the full spec (Problem Statement is sufficient; exposing the whole spec invites over-long description paragraphs that restate the requirements), the project-plan.md (phase-1 gotcha about portability is already embedded in the prompt), and the praxis routes.md (the pattern for the registry entry lives in `.frameworks/README.md` itself, not in the routes index; passing the praxis routes.md would confuse the shape the generator is mirroring).

## Concerns and risks

The description paragraph's portability is the most likely failure mode. A generator drawing from the spec's Problem Statement could unconsciously pull in framing like "this project's wp-component-editor" or "used here to do X" that the spec itself avoids but that might creep in during paraphrase. The evaluator's Phase 3c grep catches explicit identifiers, but subtler project-specific phrasing ("for this project") is caught only by Phase 4's qualitative review, which relies on human-style judgement. If the first iteration produces a paragraph with subtle project-voice, iteration 2 will need to re-write it.

The predecessor dependency on disc-1-1 is real: if disc-1-1 produced `discovery/routes.md` at a slightly different path (for example, because of a typo or a directory-structure decision that differed from the plan), disc-1-2's Routes index link would resolve to a nonexistent file. The generator prompt instructs a pre-write `ls` check to catch this, but if the file is truly missing, the correct response is to fail the task, not invent a path. The prompt says to "fail loudly" — in practice this means the generator should report the missing predecessor artefact in its handoff rather than write a broken link.

Scope discipline is tight: exactly one file, one new section, no other edits. The evaluator's git-diff-hunk-location check enforces this, but it is worth flagging that even whitespace normalisation at the end of file or line-ending conversions would show up in the diff. The generator prompt addresses this by instructing minimal changes only; if the generator's editor introduces incidental whitespace changes, those will fire as findings.

A post-phase-review revision aligned the description-paragraph length guidance between the generator and evaluator prompts. Both now state the target as 4–8 sentences — fewer than four is too terse, more than eight fires as a qualitative finding. The prior phrasing ("roughly 4–6 sentences" in the generator, ">8 sentences is a finding" in the evaluator) was technically consistent (4–8 is acceptable) but could have produced spurious iterations on 7–8 sentence paragraphs. The same revision added explicit runtime-read pointers to `generator/context-references.md` naming the three files the generator must open with the Read tool before authoring — `.frameworks/README.md` (the file being edited), the spec (content source), and `.frameworks/discovery/routes.md` (predecessor artefact). The prompt previously directed these reads inline; the explicit runtime-read block at the top of context-references.md makes the surface area clearer.

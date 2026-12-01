# Task Creation Result — ds-4-1

## Task overview

ds-4-1 is the first task of Phase 4 (Screenshot manifest + capture) and authors the two small contracts
that make the docs site's screenshots a first-class, drift-resistant deliverable: the capture
`manifest.yaml` (a two-way index between each image and the docs pages that consume it) and `RECIPE.md`
(the reproducible capture procedure that sits beside it). It depends only on ds-1-1 (the scaffold);
`docs-site/src/assets/` does not yet exist and is created here. Its output is inherited by ds-4-2, which
consumes the manifest as its authoritative capture list and produces the actual PNGs, and by the content
phases (ds-5-1, ds-6-1, ds-7-1, ds-8-1), which read the manifest's `consumedBy` index to know which shots
each page embeds. No images are captured in this task.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a manifest-schema + reproducible-recipe authoring brief
(YAML + markdown, no code): it enumerates the per-capture record schema verbatim from the spec's Data
Models section and directs the draft-set enumeration to plan §6 and the confirmed premium surfaces in
research §2 at runtime. The evaluator uses `evaluator/prompt-markdown-only.md` (the deliverable is
YAML/markdown, `validations: []`), with a standalone YAML-parse check and a draft-set coverage check
folded into Phase S, and Phase Po skipped with a documented project-bound rationale. The documentation
step uses `documentation/standard.md` because the schema and recipe are well-specified, so no divergence
from plan is expected.

## Validations rationale

The validations array is `[]`, and this is correct: the deliverable is a YAML manifest plus a markdown
recipe, neither of which any built page imports yet, so no `docs-build`/`docs-test` gate exercises them,
and there is no source to type-check/lint/test. The YAML must nonetheless parse — that verification lives
inside the evaluator's Phase S as a standalone parse check (adapting to whatever YAML parser is available
under `docs-site/node_modules` or the system), rather than as a mechanical validation-array gate. The
root suites and the docs-site build/test tokens are all not-applicable and are marked so.

## Prompt design choices

The prompt is optimised for a reproducible, drift-resistant contract. The manifest record schema is
stated verbatim in the prompt (id / description / source{url,viewport,selector,reducedMotion} / path /
consumedBy) so the generator does not reverse-engineer it, while the draft entry set is read at runtime
from plan §6 (the named capture families) and research §2 (the three confirmed premium admin surfaces —
Section Usage, Mass Migration, Global Sections — resolving the plan's "if confirmed present" caveat to
YES). The recipe is required to lead with the two load-bearing reproducibility guards that have bitten
this project before: the determinism rule (`set media reduced-motion` first) and the absolute-path /
`--full` screenshot discipline (repo-relative paths and `--full-page` both fail silently), citing
`commands.json` `browser-testing.screenshot` as the source of truth rather than re-deriving the flags.
The field-UX "representative shot per type" family is deliberately scoped to a small representative set
plus a documented top-up convention, so the reference pages (ds-6-1/ds-8-1) extend it mechanically rather
than this task silently omitting 40 shots. No static context files are staged — the schema is embedded in
the prompt and the draft set is authoritative only at its source files.

## Concerns and risks

The main risk is an **unreproducible record** — an entry missing a `source` field (url/selector/
reducedMotion) or `path`, which would make the shot impossible to reshoot from its record; the Phase S
six-field completeness check guards it. The second is **silent family omission** — a planned capture
family (e.g. nesting, or a premium surface) with no manifest entry, which would surface only when a
content phase reaches for a shot that was never planned; the draft-set coverage check against plan §6
guards it. The third is **tier-mechanics leakage** in a premium surface's description; the leakage grep
guards it. The fourth is **schema drift from the spec's Data Models contract** — the manifest is the
first of its kind in the repo, so Phase P checks the record shape against the spec's described contract
rather than a sibling file. The recipe deliberately does NOT duplicate ds-4-2's docker/demo-seed/premium
-build operational detail (that is staged for ds-4-2), keeping this task's recipe focused on the capture
procedure and the manifest schema.

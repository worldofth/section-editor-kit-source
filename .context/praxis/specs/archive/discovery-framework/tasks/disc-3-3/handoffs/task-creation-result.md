# Task Creation Result: disc-3-3

## Task overview

disc-3-3 is the smallest task in Phase 3: a targeted edit to `.frameworks/discovery/routes.md` that updates its Status paragraph and init entry now that init is authored (disc-3-1) and validated (disc-3-2). The file currently claims "no routes are currently authored"; the revision should state that init is now available and that the other eight routes remain target-only. The init entry's trigger phrases should also be reconciled against the init SKILL.md's frontmatter description so the two sources agree.

The task is small but load-bearing: the routes.md Status paragraph is what protects readers of routes.md from attempting to dereference unauthored route files. A stale Status paragraph defeats the routing protocol — readers see "init is available" when it isn't, or the reverse. The task also exercises a quiet honesty-check by reading disc-3-2's findings before committing to "init is usable" language; if the audit surfaced critical findings, the wording must acknowledge them rather than over-claim.

## Template catalogue patterns referenced

Generator template: `generator/skill-implementation.md`. The task is a narrow markdown edit against praxis-adjacent infrastructure — exactly what the template's "Writing or modifying template files or reference documentation" suited-for clause describes. The template's predecessor-artefact existence check applies (the generator must `ls .frameworks/discovery/routes/init/SKILL.md` before committing an edit that claims init exists). The template's "Keep it minimal" instruction is directly relevant — the task is at most a two-region edit and the prompt's Boundaries section reinforces scope containment explicitly.

Evaluator template: `evaluator/prompt-markdown-only.md`. The task's `validations` array is empty and the deliverable is a markdown-file edit. Phases S, P, Po, Q are always-on; no Phase A (`acceptance-criteria` not prescribed); no Phase C (`spec-assumption-verification` not prescribed). Phase S's scope-containment check is tight — this task should touch exactly one file and at most two regions of that file.

Documentation template: `documentation/standard.md`. No special adaptations.

Template approach: **adapting**. The task is small enough that no context-references.md static file is needed; the prompt embeds the two edit regions inline, cites the pattern source (praxis init entry), and names the runtime-read for disc-3-2's findings.

## Validations rationale

`validations: []` — single-file markdown edit, no automated runtime check applies.

- `type-check` — not applicable
- `lint` — no markdown lint configured
- `test` — not applicable
- `build` — not applicable
- `browser` — not applicable

The evaluator's Phase S (scope containment — diff size, file allowlist), Phase P (pattern parity against the praxis init entry and the SKILL.md description), Phase Po (portability grep), Phase Q (prose quality, internal coherence, honesty against disc-3-2's findings) collectively provide the assurance.

## Prompt design choices

The generator prompt is optimised for a quick, honest, scope-contained edit. Key design decisions:

- **Two regions stated inline.** The prompt embeds the current Status paragraph and init entry verbatim. The generator reads them directly from the prompt rather than having to search the file. This keeps the prompt self-contained for a small task and avoids a static context-references file that would add more tokens than it saves.

- **Honesty-check against disc-3-2's findings.** The prompt directs the generator to read `disc-3-2/generator/findings.md` before writing the Status paragraph. If disc-3-2 surfaced critical findings, the Status paragraph should reflect that rather than claiming init is usable unconditionally. This is an optional layer of protection — in the typical case disc-3-2 passes with no critical findings and the generator writes the straightforward "init is authored and usable" language; in the edge case (critical findings surfaced) the generator writes qualified language. Either way, routes.md stays honest.

- **Trigger-phrase reconciliation** between the SKILL.md description and the routes.md entry. The prompt instructs the generator to read the SKILL.md's frontmatter and compare trigger phrases. This is a concrete sync check rather than a vague "make them consistent". If they diverge, the generator documents which source was authoritative and why.

- **Scope containment stated multiple times.** Boundaries (no edits to other files, no edits to other regions of routes.md, no patching init), On Retry (targeted fixes, not re-edits), and the Generator prompt's opening paragraph all reinforce scope discipline. The evaluator's Phase S diff-size check is the backstop.

- **No static context-references file.** The task is small; the prompt embeds everything the generator needs. Adding a context-references file here would split structure across files for no benefit. This differs from disc-3-1 and disc-3-2, which use context-references files because their scope is broader.

The evaluator prompt is tuned for targeted-edit detection:

- **Diff-size sanity check** (Phase Q) expects a small diff (under ~30 lines of +/-). A larger diff indicates the generator broadened scope.
- **Trigger-phrase consistency check** (Phase P) compares the SKILL.md description's phrases against the routes.md entry's phrases. Divergence is a finding unless the generator's Deviations section documents the judgement call.
- **Honesty check against disc-3-2** (Phase Q) reads disc-3-2's findings and verifies the Status paragraph's claim about init aligns. An over-optimistic claim against critical findings is a coherence finding.

## Concerns and risks

The honesty-check coupling to disc-3-2 is unusual. Most disc-N-3-style tasks don't need to read a sibling task's deliverable to write their own prose. This coupling exists because disc-3-3 is the task that externalises "init is usable" to routes.md readers — the claim is load-bearing for the routing protocol, so it cannot be written optimistically. The risk is that a first-iteration generator skips the disc-3-2 read and writes an over-claim. The evaluator's Phase Q honesty check catches it on iterate, but the cost is a wasted iteration. Future refinement: the prompt could move the disc-3-2 read from "additional runtime-read" to a more prominent opening step.

The "target-only routes" count in the revised Status paragraph depends on how many routes are authored. Currently init is the only authored route (Phase 3 outcome); the other 8 remain target-only. If disc-3-review authors additional routes before the routes.md update (unlikely — the phase review's remediation flow is downstream, not upstream), the count would be wrong. The prompt uses "eight remaining target-only routes" as the default and directs the generator to adjust if the actual state differs. Low risk.

The SKILL.md frontmatter description is a single line; the routes.md init entry has a richer structure (description + Refuses clause + Trigger phrases). Syncing trigger phrases is clean; syncing any prose drift between the SKILL.md's "what init does" sentence and the routes.md description is discretionary. The prompt allows minor wording tightening but cautions against a rewrite — "consistency, not a rewrite" is the Phase P discipline. Risk of a generator over-editing: low with the stated boundaries.

Generator model choice: `sonnet`. The task is mechanical; sonnet is right-sized. Opus would be over-spec'd; haiku might under-author the honesty-check prose.

No blocking concerns. The task is tightly scoped, patterns are well-precedented, and the evaluator has specific structural checks for the small-diff shape.

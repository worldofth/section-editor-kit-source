# Task Creation Result: disc-5-4

## Task overview

disc-5-4 is the housekeeping task at the end of Phase 5's implementation work: update `.frameworks/discovery/routes.md` to reflect that all four category-session skills are now authored (joining init), and align each Workshop-section route entry's trigger phrases with the actual SKILL.md frontmatter descriptions. This is a small focused edit — 30min complexity — that runs after disc-5-3 produces the third sibling SKILL.md.

The task does not touch any SKILL.md. The orchestrator entry in the Workshop section remains as-is (it will be updated when disc-8-1 authors the orchestrator).

## Template catalogue patterns referenced

Generator template: **adapting** `generator/skill-implementation.md`. The work is praxis-style markdown editing on framework infrastructure. The full session-skill template would be overkill for a small Status-paragraph + trigger-phrase-alignment edit; the parent template carries the right discipline (no project-specific bleed, faithful-edit constraint, scope containment).

Evaluator template: **adapting** `evaluator/prompt-markdown-only.md`. Phases S, P, Po, Q only — no `acceptance-criteria` prescribed (the deliverable is too small to have an enumerable contract worth two-pass-auditing) and no `spec-assumption-verification` prescribed.

Documentation template: `documentation/standard.md`.

Template approach: **adapting** the lighter parent template since the work is a focused edit, not a full skill authoring pass.

## Validations rationale

`validations: []` — single-file markdown edit, no automated runtime check applies. The evaluator's S (scope containment via `git diff --stat`), P (structure preservation), Po (portability grep), Q (Status paragraph accuracy + trigger-phrase alignment + link-target existence + scope-contained diff) collectively provide assurance.

## Prompt design choices

- **Specific edit guidance with replacement-paragraph proposal.** The prompt names the current Status paragraph (lines 8-9) and proposes a substantive replacement that names the five authored routes and the four remaining target-only routes. The generator may refine the prose, but the substantive claims are pinned.

- **Trigger-phrase alignment as runtime read.** The prompt instructs the generator to read each of the four category SKILL.md frontmatters and align the routes.md entries against them. This is the correct order: the SKILL.md descriptions (authored in disc-4-1 and disc-5-1/2/3) are the source of truth; routes.md is the index that summarises them. The pre-existing routes.md entries pre-date the SKILL.md authoring and may carry trigger phrases that differ from what the SKILL.md descriptions actually surface.

- **Orchestrator entry frozen.** The prompt explicitly excludes the orchestrator entry from this task. disc-8-1 will author the orchestrator SKILL.md and disc-8-2 will update routes.md to mark it authored. Touching the orchestrator entry now would either (a) require predicting the trigger phrases disc-8-1 will produce, or (b) create stale state that disc-8-2 would need to undo.

- **Scope containment as evaluator backstop.** The evaluator runs `git diff --stat` and `git status` to confirm only routes.md is modified. A generator that accidentally touches a SKILL.md or another framework file would surface as a finding immediately.

## Concerns and risks

The trigger-phrase alignment is a faithful-summary call. The SKILL.md descriptions carry full trigger-phrase sets (typically 8-15 phrases per skill). The routes.md entries should be a representative subset, not a verbatim copy — too long and routes.md becomes unreadable, too short and the routing-protocol cannot discriminate. The generator's judgement on what to keep vs trim is the qualitative call. The evaluator reads for consistency rather than verbatim equality.

The Status-paragraph wording is a substantive prose edit. The generator may produce a paragraph that drifts from the canonical voice of the praxis routes.md Status paragraphs. The evaluator's Phase Q reads the result against the parallel `.frameworks/praxis/routes.md` for tonal alignment.

The orchestrator entry stays unchanged. A generator that reads the prompt carelessly might update the orchestrator entry too (since the Workshop section header is "Workshop" and the orchestrator is in that section). The prompt is explicit; the evaluator's `git diff` reading catches it.

Generator model choice: `sonnet`. The work is a focused edit; haiku might under-produce the Status paragraph prose; opus is unnecessary.

No blocking concerns. The task is small, the constraints are explicit, and the evaluator's scope-containment checks are direct.

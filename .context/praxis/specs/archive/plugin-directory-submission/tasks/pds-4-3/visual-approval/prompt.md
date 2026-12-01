# Visual approval — pds-4-3 (maker gate)

This step pauses the pipeline for the maker. The orchestrator runs it in the main conversation thread, not in a subagent, and it runs only after the evaluator returned `pass`. If the evaluator did not pass, do not open this gate. An `iterate` routes back to the generator under the normal retry rules. A `not-ready` result is not a retry: do not open this gate and do not count it; follow its `## Routing` section (for a pending capture: run the newest `capture-runbook-<n>.md` on the main thread, then dispatch the generator's capture-completion pass; for an undetermined generator result: show it to the human and wait).

Brand visuals are maker-owned (project-plan § pds-4-3, pipeline note). The evaluator has already certified that the assets are mechanically sound and follow the brand's hard rules. This gate is for the judgement only the maker can make: do the icon, banner and screenshots look right?

## Before you present

1. Read the latest `handoffs/evaluator-result-*.md` (its "for the maker" paragraph and verdict) and the `## For the visual-approval gate` block in the latest `handoffs/generator-result-*.md`.
2. Put the images in front of the maker: send each path in the block with SendUserFile when it is available, otherwise list the absolute paths so the maker can open them. View each one yourself with the Read tool, so you can describe it if asked.

## Present, in this order

- **Icon**: `wporg-assets/icon-256x256.png` and `icon-128x128.png`, plus the alternative candidate `wporg-assets/source/icon-alternative-256.png`, with the generator's one-line reason for its choice.
- **Banner**: `wporg-assets/banner-1544x500.png` and `banner-772x250.png`. Point out that wp.org overlays the plugin name at the lower left.
- **Screenshots**: each `wporg-assets/screenshot-N.png` next to its readme caption.
- **Docs shot**: the new `docs-site/src/assets/screenshots/<id>.png` and where it is embedded.

Ask inline in the conversation (do not use a question-picker tool), and wait for the answer. The maker replies with one of:

- **`approve`**: the visuals ship as they are.
- **`revise: <notes>`**: name what to change (for example "use the green-ground icon", "more space around the wordmark", "retake screenshot 2 with the hero expanded"). The notes go to the generator as feedback. A revision request is a maker decision, not a failure: do not increment `failure_count`.
- **`abort: <reason>`**: stop the task. Documentation records it as `failed` with the reason.

## Record

Write `handoffs/visual-approval-result-<n>.md` (n = 1 for the first gate, then 2, and so on) containing:

- the decision (`approve`, `revise`, or `abort`);
- the maker's words verbatim;
- the images presented, with paths;
- for `revise`, the notes as a numbered list of concrete changes the generator must make;
- `routing`: `documentation` for approve; `generator` for revise (the generator runs its § Revise round with these notes, the evaluator runs again, then this gate again); `documentation` for abort, with `task_status_intent: failed` (`failure_count: 3`, the maker's reason as `last_failure_reason`) so the documentation step marks the task failed. Approve and revise carry no `task_status_intent`: the documentation step sets `passed` only after an approve.

Register it in `handoffs/index.yaml`.

On `revise`, the orchestrator re-dispatches the generator with this result as its feedback; the generator's prompt has a § Revise round section that limits it to the notes. A revise request is a maker decision, so the generator's revise-round re-run does not count toward the three-failure guardrail. The evaluator run that follows counts normally: if it returns `iterate` or `fail`, that is a real failure. Pass the evaluator this visual-approval result as well as the new generator result, so it can check each note was answered. If the maker chose the alternative icon, the generator swaps `icon.svg` and `icon-alternative.svg` and regenerates.

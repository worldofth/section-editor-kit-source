# Task Creation Result Handoff Format

When create-next-tasks finishes generating a task, return a clear summary in the following structure. Write it as flowing prose, not as a structured data format.

## Task overview

Describe the task that was created: its ID, title, phase, and what it needs to accomplish. Explain why this task exists in the context of the broader phase — what gap it fills, what capability it builds, or what problem it resolves. Keep this grounded in the task's concrete deliverables rather than restating the phase goal abstractly.

## Template catalogue patterns referenced

Describe which patterns from the composition diagram / pattern catalogue were drawn from when constructing this task's prompt. Explain how they were adapted or combined for this specific context. If the prompt departed from catalogue patterns entirely, explain the reasoning — what was unusual about this task that made the standard patterns a poor fit.

If multiple patterns were combined, explain how they interact in this prompt: which pattern forms the structural backbone and which provide supporting conventions.

## Validations rationale

Explain what checks were included in the task's `validations` array and why each was chosen. For each validation type, note whether the relevant config exists in the project (e.g., "lint config is present at `.eslintrc.json`, so lint is included") or is absent ("no markdown lint config found, so lint is omitted for this task"). If a validation was excluded despite a relevant config existing, explain why.

## Prompt design choices

Describe what the prompt is optimised for — what the executing agent most needs to succeed at this task. Explain key instructions included and why they matter for this particular task. Identify which context files were selected for the agent to read and explain why each was chosen: what does it contribute to the agent's understanding that it could not infer from the prompt text alone? Note any context files that were considered but excluded, and why.

## Concerns and risks

Surface any worries about this task's prompt quality, missing context, or areas where the executing agent might struggle. Be candid: if the task scope is broader than a single-session agent can reliably handle, say so. If a context file the agent needs does not yet exist (because a predecessor task hasn't run), flag it. If the validation suite is thin relative to the task's complexity, note it. This section exists to give the evaluator and orchestrator visibility into prompt weaknesses so they can compensate.

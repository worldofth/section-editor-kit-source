# Process Reflection — review-fix (fr-6-review)

Focus: tool-call friction and target-resolution overhead, not a restatement of the deliverable.

## Tool-call friction

- **No friction on the edits themselves.** All four `Edit`/append operations landed first-try with unique anchors; no retries, no failed reads. Reads were batched (four context files in one turn, then the two template-location probes in one turn).
- **Grep-first target discovery paid off.** Rather than trusting the review's named section labels, I ran a single `rg -l`/`rg -n` sweep to locate where "portability" and "behavioural-validation" guidance *actually* lived across the generator/evaluator templates. This surfaced the two target-fidelity mismatches (below) before any edit was written, so no edit had to be undone.

## Target-resolution overhead (the substantive friction)

The review's Section 3 named `templates/generator/session-skill.md` as the home for **both** the portability-check guidance (Rec 1) and the behavioural-validation section (Rec 3). Neither section exists in `session-skill.md`:

- Portability discipline is **inherited** from `generator/skill-implementation.md`; `session-skill.md` carries none directly.
- The behavioural-validation authoring discipline lives in **`generator/general.md`'s "Conversational-vs-Autonomous Validation"** section — the section fr-6-1's generator actually combined with `session-skill.md`.

This is the same class of loose section-naming the review itself exhibits (it also named a "Phase Po guidance" that is really split across `prompt-markdown-only.md` and `sweep-verification.md`). The review-fix prompt anticipated exactly this ("if the report leaves the target ambiguous or the edit would be speculative, record it as a documented recommendation") and gave the escape hatch. Here the *intent* was unambiguous even though the *named file* was slightly off, so I landed concrete minimal edits in the true homes and recorded a target-fidelity note against each — rather than either (a) fabricating a non-existent section in `session-skill.md` or (b) demoting a clearly-intended edit to a mere recorded recommendation. For Rec 1 I did *also* add a new self-contained section to `session-skill.md` (the generator-side home the reviewer clearly wanted for future infra-driving routes), since that landing is neither speculative nor duplicative.

## Prompt-improvement observation

A recurring low-grade cost: reviewers reference template *sections by descriptive label* ("portability-check guidance", "behavioural-validation section") rather than by file+heading. When the label doesn't map 1:1 to an existing heading, the review-fix agent must reconstruct the true home. A cheap mitigation for future review templates: ask the reviewer to cite the concrete `file.md` + `## Heading` (or explicitly "no such section exists; add one") for each Section 3 recommendation, the way findings cite file+line. That would remove the grep-to-locate step and the target-fidelity notes entirely.

## Scope discipline

Held the "approve all, zero code findings" boundary cleanly: no SKILL/evidence/spec/pin-template edit, no agent-browser or scenario re-run (nothing behaviour-bearing changed), no `git add`/`commit`, no progress-session write (documentation step owns it). The one judgment call — MEMORY.md is out-of-repo — was expected and flagged in the handoff so the documentation/commit step isn't surprised by an edit absent from `git diff`.

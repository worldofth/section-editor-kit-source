# Task Creation Result — scd-3-3

## Task overview

scd-3-3 is the third task in Phase 3 of the slash-command-dispatch spec. It sweeps stale bare-form slash-command references inside seven discovery route SKILL.md files — the discovery analog of scd-3-1 (praxis docs) and scd-3-2 (praxis route SKILL.md files). The references are refusal-message examples and inline-prose mentions of the form `/synthesise-foundation {subject-id}` or `/category-retrospective {subject-id} {category}` that were authored before the discovery dispatch surface (`.claude/skills/discovery.md`, authored by scd-1-2) existed. The rewrite converts each to the namespaced `/discovery <route> <args>` form that the dispatch skill actually responds to.

The verified hit count at task-creation time is 13 references across seven files. Discovery references appear in three form variations — code-block, unbackticked inline-prose, and backticked inline-prose — and all three must be swept. This is a deliberate departure from scd-3-1's "backtick-anchored only" rule because discovery's refusal-message bare-form examples are user-facing invocation text in all three contexts, not just inside backticks. The form discrimination is encoded in the static context (`generator/sweep-targets.md` lists hits by form per file) and reinforced in the prompt's "Form Discrimination" section.

This task is the canonical surface for the spec's A3 assumption (args-relay-verbatim for discovery's multi-positional routes). After the sweep lands, the namespaced examples should still display the verbatim arg shapes (`{subject-id}`, `{subject-id} {category}`, `<operation> <framework-id> [question-id]`), demonstrating that the namespacing doesn't disturb arg shapes. The documentation step is wired to advance A3 from `Pending` to `Confirmed` if the handoff supports it.

## Template catalogue patterns referenced

The generator prompt adapts `generator/skill-implementation.md` with the same sweep discipline shape as scd-3-1 and scd-3-2 — frozen route catalogue, frozen file inventory, per-file grep verification, confounder fallback. The major departure is the form discrimination: discovery references appear in three forms, not just backtick-anchored, so the prompt explicitly enumerates all three and instructs the generator to sweep each form with appropriate preservation of surrounding context (code-block fences, backtick delimiters, prose flow).

The evaluator prompt uses the markdown-only variant. Phase Sw runs the discriminator-aware sweep grep — the `(^|[^/a-z])` prefix discriminates against path tokens like `routes/discovery-identity/SKILL.md` so the grep does not return false positives. Phase Po skipped with documented discovery-framework rationale.

The documentation prompt uses `standard.md`. Mechanical sweep, no exploratory latitude.

## Validations rationale

The validations array is empty. The deliverable is markdown-only; no source code is touched. The standard validation commands gate against TypeScript/PHP/YAML source, none of which scd-3-3 modifies. Empty validations matches every Phase 1, Phase 2, scd-3-1, and scd-3-2 task in this spec.

The verification surface is grep-based, executed inside Phase Sw. The discriminator-aware bare-form grep must drop to zero (or surface only out-of-scope path tokens that the discriminator could not exclude — those are observations, not findings). The namespaced-form grep must show non-zero hits across all seven files.

## Prompt design choices

The prompt is optimised for **mechanical rewrite correctness in the face of form variation**. The executing agent's main risk is missing a reference because its form is unfamiliar — a backtick-wrapped reference inside a sentence might be missed if the agent treats only unbacktick'd code-block references as in-scope, or vice versa. The "Form Discrimination" section explicitly enumerates all three forms with examples and instructs the generator to sweep each.

A secondary risk is over-sweeping into out-of-scope references. Two specific confounders are flagged in the prompt: (a) path tokens like `.frameworks/discovery/routes/discovery-identity/SKILL.md` contain `/discovery-identity/` as a path segment, not a slash command — the verification grep's `(^|[^/a-z])` discriminator handles this; (b) the interpolation pattern `discovery-{category}` at `routes/discovery/SKILL.md:114, :136` is template prose, not a slash command — the plan explicitly excluded it. The prompt's "Confounders to Avoid" section calls out both.

The static context files address the form-variation risk directly. `generator/route-catalogue.md` enumerates all discovery route names plus the three-form rewrite examples. `generator/sweep-targets.md` lists every known hit by file and line with its form classification (code-block / unbackticked / backticked), so the generator has a verifiable per-form baseline.

The prompt's step-by-step ends with a verification grep that uses the same discriminator as the evaluator's Phase Sw. The generator and evaluator both run the discriminator-aware grep, so a regression caught at either layer is the same regression.

## Concerns and risks

The primary risk is grep discriminator brittleness. The `(^|[^/a-z])` prefix is designed to exclude path tokens (where the character before the slash is a lowercase letter or a slash). If the discovery files contain bare references in unusual contexts (e.g., a slash command at the start of a list item with a single-character indent), the discriminator might over- or under-match. The prompt instructs the generator to manually verify a sample of grep output at step 3 to catch this. If false positives or false negatives appear, the generator is expected to refine the discriminator and re-run before sweeping.

A secondary risk is incomplete form coverage. Discovery files contain three forms of bare reference and the prompt enumerates all three, but a Sonnet-class generator might develop a per-file pattern (e.g., "this file's references are all unbackticked, so I'll only sweep unbackticked") and miss a backticked outlier. Phase Sw's per-file grep is the regression net — if a backticked reference survives, the post-sweep grep returns a hit and the evaluator surfaces it.

A tertiary risk is A3 assumption advancement. The documentation prompt instructs the documentation step to advance A3 from `Pending` to `Confirmed` if the generator's handoff supports it. If the handoff is silent on arg-shape survival, the documentation step might over- or under-advance the assumption. The documentation template's Step 3a (Assumption Log Audit) is the discipline that handles this; the prompt names A3 explicitly so the documentation step does not have to infer relevance.

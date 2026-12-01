# Task Creation Result — ftc-2-2: Update react-component.md template to point at new diagram

## Task overview

ftc-2-2 is the second of Phase 2's two implementation tasks. The deliverable is a single surgical Edit to `.context/praxis/templates/generator/react-component.md` that replaces the existing "When introducing a new field type" five-touchpoint inline checklist + the after-touchpoint-5 validation block (project-plan-named lines 111–125 of the live file) with a pointer at the ftc-2-1 diagram plus a ten-step summary paragraph.

Four KEEP regions remain unchanged: (a) the wrapper-component-bridging section that explains how to bridge components whose props don't conform to `TextFieldProps`; (b) the type-check + lint + test discipline directive; (c) the feature-flag-constants-live-in-two-places section; (d) the component-file-export-hygiene section. The project-plan's Gotchas section explicitly names not-deleting the wrapper-bridging guidance and the feature-flag-constants section; the prompt makes this discipline explicit.

This task closes the second half of Spec Acceptance Criterion #2 ("the prevention diagram exists, describes the full touchpoint surface, and is referenced from `templates/generator/react-component.md`"). The first half (the diagram itself) is owned by ftc-2-1; this task closes the "is referenced from" clause.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/skill-implementation.md`. The advisory template in the global tasks index is also `generator/skill-implementation.md`, matching the deliverable's shape (praxis-framework template content authored AT this project FOR this project's framework workflow).

Strip-and-substitute decisions for skill-implementation.md:

- **Kept**: the predecessor-artefact existence check (verifying the ftc-2-1 diagram exists at the path the pointer references); the working-directory literal substitution discipline; the on-retry-attempts guidance; the Bash-probe batch-isolation guidance (used implicitly — the existence check is its own turn before the Edit).

- **Stripped**: the cross-source-schema-parity three-layer defence (NOT prescribed — ftc-2-2's lessons array is empty; the parity work is owned by ftc-2-1's diagram authoring, not by this pointer-edit task); the paired-phase Edit pattern (this is a single Edit, not two paired phase-section edits to a SKILL.md); the per-agent manifest-append checklist (no reality-test-bearing pipeline procedure); the delete-md-then-edit-index variant (no lesson deletion); the Acceptance Reasoning enumeration discipline's heavy-weight enumerable-contract framing — replaced with a surgical-edit-specific Acceptance Reasoning shape (block boundary verification, pointer resolution, summary fidelity, KEEP regions intact, catalogue entry preserved, net diff scope).

- **Substituted**: the prompt's "Deliverable" section names the specific Edit target file and the surgical-Edit framing; the prompt's "The Anchor Block" section embeds the verbatim `old_string` anchor (so the Edit's match is byte-stable across line-number drift); the prompt's "The Replacement Block" section embeds the verbatim `new_string` text; the prompt's "Pre-Authoring Checks" section adds an anchor-uniqueness check and an anchor-boundary verification step; the prompt's "Pre-Publish Verification" section embeds the four `rg -F` checks the evaluator's Phase S will mirror.

The evaluator prompt adapts `templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is `[]`; Phase 1 (Mechanical Checks) dropped. Always-on phases S/P/Q run. Conditional Phase A NOT prescribed (no two-pass-acceptance-audit lesson on this task). A task-specific **Phase E (Edit-Scope Containment)** is added because the deliverable is a surgical Edit, not a new-file authoring — Phase E's E1 (diff scope audit via `git diff --stat`), E2 (pointer-target resolution audit), E3 (summary fidelity vs. diagram H2 sections), and E4 (catalogue entry preservation) are the load-bearing scope-containment audit. Phase Po skipped with the codified default-skip-for-praxis-framework-markdown rationale.

The documentation prompt adapts `templates/documentation/standard.md`. Step 4 (Evaluate Diagrams) is skipped because the task's `diagrams` array is empty (the diagram is ftc-2-1's deliverable, not ftc-2-2's). Step 3a includes explicit "no rows applicable" handling for the Assumption Validation Log. Step 3c is skipped (deliverable is git-tracked).

## Validations rationale

The task's `validations` array is `[]` (recorded in `tasks/index.yaml`). The deliverable is a markdown template edit with no automated runtime check. No TypeScript, no source-code lint, no test suite, no build, no browser-rendered surface. The evaluator's Phase E (Edit-Scope Containment) is the load-bearing scope check; it runs via `rg -F` and `git diff`, not via an automated runtime command.

The `lint:config` commands do not apply — the deliverable is not a YAML config file.

## Prompt design choices

The generator prompt is optimised for **a surgical-edit Edit tool call against a praxis template, with byte-stable anchors and verified surrounding-section preservation**. Key instructions:

- **Working-directory literal substitution** — `/data/projects/wp-component-editor/` substituted verbatim; Bash commands carry the `cd <wd> &&` prefix.

- **Static-context declined** — pattern references and the predecessor diagram are short canonical files read at runtime. Embedding their content as static context would force snapshots that go stale; the prompt directs the agent to runtime-read them.

- **The Anchor Block embedded verbatim** — the prompt's "The Anchor Block" section quotes the live-file text of the five-touchpoint block + after-touchpoint-5 validation block verbatim, so the generator's `old_string` is byte-stable and the Edit's match-uniqueness contract is reliable. The prompt acknowledges the live-files-win override case: if the file has drifted between task-creation and task-execution, the live file's text wins and the divergence is flagged.

- **The Replacement Block embedded verbatim** — the prompt's "The Replacement Block" section gives the exact prose to insert. The replacement is a single dense paragraph naming the ten high-level steps and pointing at the diagram. It allows minor wording drift to align with the diagram's actual H2 section names (the generator runtime-reads the diagram to confirm the H2 headings before authoring the summary).

- **Pre-Authoring Checks** — three explicit checks: (1) the predecessor diagram exists at the path the pointer will reference; (2) the heading anchor (`**When introducing a new field type.**`) appears exactly once in the file; (3) the lines immediately AFTER the anchor block are the wrapper-bridging heading. Each check has a specific `rg -F` or `ls` command with expected output.

- **Edit Execution** — one Edit tool call with the verbatim `old_string` and `new_string`. After the Edit lands, the generator runs `git diff` and verifies four properties (block removed, pointer added, KEEP regions intact, net delta in expected range). If the diff shows unexpected changes, the generator does NOT run state-changing git commands — it re-does the Edit with a more specific `old_string` until the diff settles to the intended scope.

- **Pre-Publish Verification** — five `rg -F` / `ls` / `rg -c` checks the generator runs before writing the handoff. The first four are the same checks the evaluator's Phase S will mirror; running them at generator time pre-empts an evaluator iterate round. The fifth check confirms the composition-diagram catalogue entry for `### `generator/react-component.md`` still resolves (using the backtick-aware grep pattern from the `evaluator/prompt-markdown-only.md` template's "Backtick-Wrapped H3 Path Convention" section).

- **Acceptance Reasoning structure** — six sub-blocks: (a) block boundary verification, (b) pointer resolution, (c) summary fidelity, (d) KEEP regions intact, (e) catalogue entry preserved, (f) net diff scope. Each sub-block is the structural map for one Phase E or Phase S sub-check.

- **Lessons array empty — state explicitly** — the task's `lessons` array in `tasks/index.yaml` is empty. The prompt's Lessons Applied section directs the generator to state this explicitly per the Enumeration Discipline in `generator/general.md` and `generator/skill-implementation.md` ("If the array is empty, state the array is empty explicitly"), avoiding the auditable wording mismatch the Enumeration Discipline guards against.

The evaluator prompt is optimised for **catching scope-containment violations on a surgical Edit at the diff level**. Phase E is the load-bearing audit: E1 audits `git diff --stat` and the full diff for files-touched containment and within-file region containment; E2 verifies the pointer-target path resolves to the actual diagram filename; E3 spot-checks the summary's ten clauses align with the diagram's ten H2 section headings; E4 confirms the catalogue entry's H3 anchor survives.

Context files staged in the task folder: **none**. The generator's prompt declines static context; all sources are read at runtime. The diagram (predecessor's deliverable), the template file (Edit target), and the composition-diagram catalogue (sanity-check target) are all cited by path in the prompt body for runtime read.

## Concerns and risks

The Edit's success depends on the anchor block's verbatim match against the live file. If a sibling task or unrelated maintenance edit has touched the five-touchpoint block between task-creation and task-execution, the prompt's Anchor Block section will be stale and the Edit's `old_string` won't match. The prompt handles this case explicitly: the agent is directed to read the live file, identify the anchor's current text, and use THAT as `old_string` while flagging the divergence in the handoff. The risk is low but non-zero — `react-component.md` is a frequently-consulted template and adjacent maintenance is plausible.

The summary paragraph in the replacement is a navigation aid, not a substitute for the diagram. The prompt explicitly bounds the summary's length ("Keep the summary to a single dense paragraph") and instructs the generator NOT to reproduce diagram content verbatim — readers who need detail follow the pointer. If the generator over-expands the summary, the Phase Q balance finding catches it.

The ten-step summary's wording must align with the diagram's actual H2 section names (because the diagram is the canonical source). The prompt allows minor wording drift but requires the generator to runtime-read the diagram before writing the summary. The Phase E3 check is qualitative (9-of-10 alignment is acceptable; 3-or-more misalignments is a finding); judgement applies.

The four KEEP regions are anchored in the prompt's Pre-Authoring Checks (anchor-uniqueness + anchor-boundary verification) and verified at generator-side Pre-Publish (KEEP-regions-intact grep) AND at evaluator Phase S5 (same greps). The double-layer verification is intentional — the cost of accidentally removing one of the four KEEP regions is high (the template loses load-bearing guidance), so two independent checks cost little and de-risk the failure mode.

The lessons array is empty for this task. The task-creation reasoning chose not to prescribe `cross-source-schema-parity` (Layer 2/3 of the parity defence) because the parity work is concentrated on the ftc-2-1 side — the diagram is the canonical source whose identifiers must match the coverage table and react-component.md, not the other way around. ftc-2-2's Edit is a pointer at the diagram, not a parallel authoring of identifier-bearing content; the parity surface is effectively zero. Re-prescribing cross-source-schema-parity here would be a per-task-spec doubling that doesn't add a check the evaluator's Phase E2 (pointer-target resolution) doesn't already cover.

The complexity estimate is 30min per the project-plan; the prompt's structure (Anchor Block verbatim + Replacement Block verbatim + Pre-Authoring Checks + Pre-Publish Verification + Acceptance Reasoning spec) is dense enough that the generator's wall-clock should land near or under estimate.

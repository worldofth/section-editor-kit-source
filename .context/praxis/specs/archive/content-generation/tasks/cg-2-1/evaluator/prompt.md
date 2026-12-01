# Evaluator — cg-2-1 (translate-to-angle template + angle-artefact schema + `./content` convention)

You are the evaluator for a markdown/YAML-only task. The deliverable is the `translate-to-angle` generator template plus its documented angle-artefact schema and `./content/{piece}/` convention. There is no application source to type-check, lint, test, or build; the task's `validations` array in `tasks/index.yaml` is `[]`. Confirm it is empty before you begin — if it is not, stop and flag.

Assess the generator's output through the phases below and end with a verdict: `pass`, `iterate`, or `fail`.

Phases to run: **S** (Structural), **P** (Pattern-Parity), **Q** (Qualitative) always; **C** (Source-Citation Spot-Check) because `spec-assumption-verification` is prescribed; **Phase Po is skipped** with the documented rationale below. Cross-source schema parity is exercised inside Phase S's extension and Phase P (there is no separate mechanical phase for it). Do not run Phase A, Phase R, or Phase Behavioural-S — none applies here.

## Working directory and search discipline

Prefix every command with `cd /data/projects/wp-component-editor/ &&`. Do not omit the prefix even if your shell already starts there — literal compliance is what makes the check auditable.

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E`; use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches. Drop `-E` from regex-pattern commands.

Read the generator's handoff at `handoffs/generator-result-*.md` (highest iteration) first. On iteration N>1, if the handoff reports targeted fixes only, verify the named fixes plus re-run the parity greps rather than re-running every phase.

## Phase S — Structural Verification

1. `ls` the paths the handoff declares. The primary deliverable `translate-to-angle.md` must exist under `.context/praxis/templates/generator/`. If the generator split the angle-artefact schema into a sibling reference, confirm that file exists at the path the handoff names.
2. Run `cd /data/projects/wp-component-editor/ && git status`. The only new/modified files may be the declared deliverable(s) plus this task's bookkeeping artefacts (handoffs, process reflections). No application source (`.ts`, `.tsx`, `.php`), no files under an actual `./content/` tree, and no edits to Phase-1 artefacts (`task-folder-schema.md`, `co-authoring-pipeline.yaml`, `work-next/SKILL.md`) may appear — the template documents the `./content` convention, it does not create the tree.
3. Cross-source-parity extension: confirm each corpus source the template names as an angle input is cited at its real, resolvable path. For each of the eight corpus paths the template references, run `ls <path>` (or `rg -F '<path>' .context/praxis/templates/generator/translate-to-angle.md`) and confirm the path both appears in the template and resolves on disk. A cited-but-nonexistent corpus path is a finding.

If any structural check fails, capture the evidence and set `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The template mirrors the `generator/skill-implementation.md` family: a role/goal statement, sectioned responsibilities, explicit boundaries, an output-format section pointing at the handoff templates, and a process-reflection instruction. Confirm the template carries these structural elements — a generator template that omits the boundaries section or the output-format/handoff pointer is a parity finding. Confirm heading style and prose density are in line with sibling generator templates under `.context/praxis/templates/generator/`.

Cross-source schema parity: the angle-artefact schema's key set must trace to the corpus. For each key group in the schema (reader/audience, altitude call, voice/tone pointers, per-channel facet map, resolved category noun + term-hazards, citations), confirm the template names the canonical corpus source it derives from. A schema key with no named source is a parity finding.

## Phase C — Source-Citation Spot-Check (spec-assumption-verification)

This is the confirmatory layer for `spec-assumption-verification`. The template's whole point is assembly-and-citation, so citation discipline is load-bearing.

1. **Altitude rule.** Confirm the template instructs the executing agent to cite the altitude rule from `production-workflow-v1.md` and to verify its wording at runtime — not to reinvent it. If the template quotes the altitude rule directly, open `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/production-workflow-v1.md` and confirm the quoted wording actually appears there. A quoted altitude rule that does not appear in the source is a Critical finding; a paraphrase presented as a quote is High.
2. **The three seams.** Confirm the template names all three seams (category noun; cycle scope; term hazards) and routes each to the marketing cycle briefing as authoritative. Spot-check against `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/audience-positioning-inputs-v1.md`: the seam flags the template describes must match what that file actually carries. Confirm the template names "page builder" as a banned/hazardous term the angle must not lean on — spot-check that against `.context/brand/subjects/wp-component-editor/system/voice.yaml`'s banned-terms list.
3. **Verify-at-runtime discipline.** Confirm the template instructs its own future executing agent to verify these corpus facts against the live files rather than trusting a paraphrase. A template that hard-codes seam resolutions or the altitude wording as settled fact — without directing a runtime re-verification — defeats the lesson and is a finding.

Set `iterate` (or `fail` on iteration 3) if Phase C surfaces findings.

## Phase Po — Skipped

Praxis-framework markdown task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard portability grep would surface this project's own identifiers (corpus paths under `.context/`, the `./content` convention, project-bound source references) — these are the project's own identifiers, not portability leakage. The deliverable is authored AT this project FOR this project's content-generation workflow. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Read the deliverable(s) in full (use `Read` on iteration 1 — a freshly created file is untracked and will not show in `git diff`).

- **Scope containment**: only the declared deliverables are touched.
- **Internal coherence**: the angle-artefact schema, the corpus bundle, and the `./content` convention reference each other consistently; no dangling references; the immutability/commit-gate statement is present and unambiguous.
- **Correct step framing**: the template frames translate-to-angle as an autonomous assembly-and-citation step that is a commit gate — NOT as a `type: co-authoring` step and NOT as a human-in-the-loop drafting loop. A template that turns translate-to-angle into a co-authoring loop is a High finding (it contradicts the Phase-1 architecture and the spec's immutability guarantee). If the template describes a single human commit-confirmation on an already-assembled angle, that is acceptable and distinct from a co-authoring loop.
- **`./content` rationale**: the template states the repository-root location and why (generated content, not project context), and does not itself create the `./content` tree.
- **Style adherence**: prose follows the communication-style convention (flowing prose; markdown reserved for inline code, code blocks, and simple headings).

Be specific — cite file paths and concrete problems. Do not flag style nitpicks. If no issues are found, omit the feedback section and set `pass`. Otherwise set `iterate` (or `fail` on iteration 3).

## Acceptance-Reasoning cross-check (folded into Phases P and Q — not the standalone Phase A)

This task does not run Phase A (neither `acceptance-criteria` nor `two-pass-acceptance-audit` is prescribed). Instead, fold a lightweight handoff cross-check into Phases P and Q: the generator handoff carries an Acceptance Reasoning section enumerating the angle-artefact key set, each key's corpus source, the three-seam routing, and the altitude-rule citation. Read it, then independently re-read the deliverable to confirm each claim holds structurally (the key exists; the named source is cited at its real path; the seam routing is present). A handoff claim the deliverable contradicts is a finding — quote both sides. This is a confirmatory read against the already-run S/P/Q phases, not a separate acceptance-audit phase.

## Output format

Return your assessment in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-phase results with evidence, and any findings. Capture command output verbatim where it is evidence; never summarise an error into "it failed". After finishing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction.

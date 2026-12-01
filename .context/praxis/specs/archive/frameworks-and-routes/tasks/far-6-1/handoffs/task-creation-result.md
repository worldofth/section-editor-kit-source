# Task Creation Result — far-6-1

## Task Overview

- **ID**: far-6-1
- **Title**: Populate context/praxis with lessons, diagrams, live indexes, scaffold templates, project-bleed templates, config
- **Phase**: 6
- **Pipeline**: Standard (generator → evaluator → documentation)

Phase 6 is the second major copy-with-path-rewrite phase of the frameworks-and-routes spec. Phase 1 copied framework-classified content to `frameworks/praxis/` and Phase 2 copied the thirteen skills to `frameworks/praxis/routes/`. Phase 5 validated that init scaffolds the context tree correctly against an empty target. Phase 6 now populates the scaffolded `context/praxis/` tree with real project content from `.claude/` — lessons, project diagrams, live spec indexes, scaffold templates, the three project-bleed generator templates, the three browser-testing scenario templates, and the config file. This closes the context side of the three-tree split so Phase 7 can write CLAUDE.md and frameworks/README.md against a complete context tree.

## Template Catalogue Patterns

- **Generator**: `generator/general.md` — adapted for bounded content copy at Phase-1 scale. Stripped the template's React / backend / build-script framing; embedded an explicit nine-family scope manifest, a ten-family path-rewrite table (reusing the families proven in Phase 2's route migration), an archive-preservation carve-out, a stub-overwrite discipline note, a runtime-read directive for the lesson count and active/completed-spec classifications, and the sweep-table-in-handoff requirement per the prescribed lesson.

- **Evaluator**: `evaluator/prompt.md` — heavily adapted, similar in shape to Phase 5's adaptation. Stripped ALL mechanical checks (type-check/lint/test/build/browser) because Phase 6 touches no runtime code. Replaced the standard three-phase structure with a four-phase structure: Phase A file-presence audit against the scope manifest, Phase B path-rewrite grep sweep with archive-preservation carve-out, Phase C YAML/JSON parse integrity on the overwritten live indexes, Phase D qualitative review of stub-overwrite cleanliness and sweep-table discipline. Retained verdict rules, out-of-scope-validation discipline, error-capture-verbatim language, and process reflection.

- **Documentation**: `documentation/standard.md` used as-is through a thin wrapper. Bounded deterministic copy with rewrites is the modal standard case, no deviation expected. The documentation agent can switch autonomously to `deviation.md` if the generator reports a substantive deviation — explicit guard in the prompt against escalating a runtime-read count drift into a deviation entry.

## Validations Rationale

Validations array is empty (`[]`). Phase 6 modifies markdown, YAML, and JSON only — no TypeScript, no PHP, no build output. Running `type-check`, `lint`, `test`, or `build` would produce pass results unrelated to the task's actual work. The evaluator runs `rg` grep sweeps and YAML / JSON parse checks inline as part of its Phase B and Phase C work — these are the real validations for this task's surface and they sit in the evaluator's prompt, not in the validations array that the orchestrator gates on.

Confirmed against `.claude/config/commands.json`: no command family in commands.json applies to markdown-only copy with path rewrites. The equivalent precedent is Phase 1 (far-1-1) which also had empty validations.

## Prompt Design Choices

The generator prompt is optimised for bounded correctness with audit-trail discipline:

- **Scope manifest up front** rather than buried. Nine families enumerated, each with source path, destination path, and file list. The agent can work linearly through the list and mark off rows. This also makes the sweep table's shape obvious (one row per source file).
- **Runtime reads named explicitly** — the plan's counts (29-30 lessons) are already out of date (disk shows 31); the prompt instructs the agent to read `.claude/lessons/index.yaml` at execution rather than trust any number in the prompt. Same pattern for active vs archive spec classification.
- **Archive preservation as a carve-out, not buried language**. `.claude/specs/archive/...` references must NOT be rewritten. Called out in its own section with three concrete places where it applies.
- **Stub overwrite discipline** — init wrote eleven placeholder files in Phase 5 that Phase 6 fully replaces. Eleven destinations listed explicitly with placeholder-marker examples so the agent knows exactly what "clean overwrite" looks like.
- **Sweep table required in handoff** — operationalises `sweep-table-in-handoff`. Schema specified: source path, destination path, family, rewrites applied, init-stub overwrite.
- **Fix-all-errors discipline scoped** — applies to path-rewrite misses discovered during validation in files the task already copied; does NOT expand to out-of-scope misses in Phase 1 / Phase 2 content, which get flagged but not fixed.

No static context files. The generator runtime-reads the three authoritative sources (`.claude/lessons/index.yaml`, `.claude/specs/active.yaml`, `.claude/specs/completed.yaml`) directly. Duplicating those lists into the prompt would create a drift risk.

The evaluator prompt is optimised for independent re-verification:

- **Phase A explicitly tells the evaluator not to trust the generator's sweep table** — re-derive the counts from `.claude/lessons/index.yaml` and the filesystem. Applies the two-pass-acceptance-audit pattern (read handoff claims + independently verify).
- **Phase B runs canonical grep commands verbatim** — same rules applied against source content (`.claude/specs/active.yaml` vs `completed.yaml`) and destination content, with archive-preservation as a separate explicit check (more-than-zero expected hits on archive references; zero expected elsewhere).
- **Phase C names the four files to parse** — prevents evaluator drift onto secondary targets. Each file has a concrete "not stub" smell-test criterion to distinguish real content from init's placeholders.
- **Phase D pulls from the handoff** — sweep-table completeness, stub-overwrite cleanliness, path-rewrite coverage, archive-acknowledgment, deviations, acceptance-reasoning substantiveness. Exercises the two-pass audit: handoff assertion plus independent re-read.

## Concerns and Risks

- **Scope size**: 31 lessons + 5 architecture diagrams + 2 preview diagrams + 1 README + 9 scaffold templates + 3 project-bleed templates + 3 browser-testing templates + 2 spec indexes + 1 config = 57 destination files. Large enough that sweep-table discipline is a real defence, not ceremony. Small enough that it fits in one task (consistent with far-1-1's scale).
- **Drift from plan's lesson count**: Plan estimated 29-30, disk shows 31. Addressed by runtime-read directive. Risk if the count drifts again between now and execution: the agent reads live so this is robust.
- **Archive-preservation subtlety**: The live `completed.yaml` has many archive entries and one non-archive entry (`config-editor-fixes` at a non-archive path). The path-rewrite rule handles this correctly — `path: .claude/specs/<name>` rewrites, `path: .claude/specs/archive/<name>` preserves. Explicitly guarded in both generator and evaluator prompts.
- **No spec folder physical relocation**: Only index-path-field rewrites. The generator prompt and evaluator prompt both explicitly forbid creating `context/praxis/specs/<name>/` subdirectories. This matches the plan; spec folder relocation is a separate future operation and outside Phase 6's scope.
- **Phase 7 dependency ordering**: Phase 7's CLAUDE.md rewrite points at `context/praxis/config/commands.json`. A stub at that destination would break Phase 7's pointer. Phase C's YAML/JSON parse integrity check on the overwritten config/commands.json directly defends against this.
- **Validation coverage**: The only validations are grep and YAML/JSON parse. There is no runtime-code test that would catch content-equivalence bugs (e.g., a lesson copied with accidental truncation). The evaluator's spot-check of stub-overwrite cleanliness partially defends, but a malicious or buggy generator could produce files that parse cleanly but are substantively wrong. This is the same risk Phase 1 and Phase 2 ran and both passed, so the mitigation (careful prompt + sweep table + Phase D spot-checks) is considered adequate.

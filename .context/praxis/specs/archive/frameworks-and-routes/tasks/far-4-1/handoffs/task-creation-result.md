# Task Creation Result — far-4-1

## Task overview

far-4-1 ("Author init route with polish (scaffolds context/praxis idempotently)") is the first implementation task of Phase 4 and the fourth implementation task of the `frameworks-and-routes` spec overall. It authors a single new file at `frameworks/praxis/routes/init/SKILL.md` — the bootstrap route that, when invoked by Claude in a future session, produces a fresh `context/praxis/` directory tree matching the documented seed set.

The task exists because Phase 5 cannot run until init exists to be validated, Phase 6 cannot populate `context/praxis/` until init has scaffolded its skeleton, and Phase 7's CLAUDE.md / frameworks/README.md authoring depends on init being a real route in the route index. Sole predecessor is far-1-1, which built `frameworks/praxis/templates/` with the framework-classified scaffolds. far-1-1's classification choice has direct downstream consequences for this task: the context-scaffold templates (`lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `lesson-detail.md`, `session.md`, plus the four placeholder markdowns) were classified as CONTEXT and remain only in `.claude/templates/`. They do not exist in `frameworks/praxis/templates/`. This validates the project plan's recommendation that init embed scaffold content inline within the SKILL.md rather than copy from any framework path — both because the framework path doesn't have these files and because copying from `.claude/templates/` would make init unusable in any other project.

The user committed to "polish, no corner-cutting" for this route specifically. The prompt embeds this commitment as concrete design constraints: refusal-message specificity (list existing entries, name two safe resolutions), inline `#` comments in scaffolded YAML files (orient a future reader), the placeholder `_comment` markers in `commands.json` (signal intentionally-empty), an enumerated verification step (concrete paths, not vague "verify the output"), and a self-containment check the generator must run on its own output.

## Template catalogue patterns referenced

The task draws from `generator/skill-implementation.md`. The catalogue's "Suited for" list explicitly includes "Creating or editing skill files or agent definitions under `.claude/`" and "Tasks whose primary output is markdown or YAML prompt content rather than application code". The init route is markdown prompt content authoring praxis infrastructure — the template fits cleanly. Sections retained from the template's catalogue contribution: prompt-structure conventions (role statement, section headings, explicit boundaries, concrete examples, output format), self-containment verification, the "keep it minimal" discipline, and the runtime YAML-frontmatter-conventions guidance (the route file does carry frontmatter even if the spec treats it as inert documentation rather than functional skill metadata).

Sections of `skill-implementation.md` adapted for this task's specifics:

- The generic "skill or agent file" framing in the role statement is replaced with init-route-specific framing: a self-contained bootstrap route that emits a documented seed set.
- The standard template's predecessor/context-loading guidance is augmented with an explicit "Predecessor Output" section naming far-1-1's classification choice (context-scaffold templates not in framework tree) and its consequence (must embed inline). This is the task's load-bearing design constraint and surfaces it before the generator starts work.
- A "Project-Agnostic Discipline" section is added that the standard template does not carry — init's portability across projects is non-negotiable for this spec, and the prompt makes the constraint explicit with examples of what to strip from `.claude/config/commands.json` when authoring the placeholder commands stub.
- A "Polish Commitments" section captures the user's directive as enforceable design choices (refusal-message specificity, inline comments, `_comment` markers, enumerated verification).
- The prescribed lesson `acceptance-criteria` is applied not by paraphrasing it into the SKILL.md but by directing the generator to design the verification step and refusal logic such that the lesson is observable in the SKILL.md's structure. The generator handoff must include an "Acceptance Reasoning" section mapping seed-set items to verification checks; the evaluator's two-pass audit verifies this against the file.

The evaluator prompt is a heavy adaptation of `evaluator/prompt.md`, structured as a four-phase qualitative + structural assessment: Phase A (lightweight stale-path sweep — single file rather than directory), Phase B (structural correctness against `seed-set-manifest.md` covering directory creation, file authoring, idempotence check, and verification step), Phase C (project-agnostic discipline including a confirmatory grep, refusal-message quality, and self-containment), and Phase D (two-pass acceptance-criteria audit — handoff section substantive, file content matches handoff assertions). The standard four mechanical checks (type-check, lint, test, build) and the browser phase are stripped entirely — pure markdown authoring has none of those gates and Phase 5 will execute init for real, so this evaluator's job is the SKILL.md's authored quality only.

The two-pass audit in Phase D is the design refinement carried forward from Phase 3's task-creation-result. Phase 1 and Phase 2 evaluators only checked handoff structure for lesson application. Phase 3's far-3-1 introduced an independent verification pass against the actual file. Phase 4 adopts the same pattern — the generator must write substantive Acceptance Reasoning, and the evaluator must independently re-read the SKILL.md to verify the assertions hold. The failure mode the audit catches is plausible-sounding handoff notes that do not match what the file actually says; for `acceptance-criteria` specifically, this is the failure mode where the generator claims the verification step covers everything when it actually covers a subset.

The documentation prompt is near-verbatim from `documentation/standard.md`, specialised with this spec's paths, the far-4-1 task identifier, and an explicit reference to `acceptance-criteria` for the Lessons Applied section. The documentation agent autonomously switches to the deviation format if the generator handoff reports a deviation — most likely candidates for deviation are the embed-inline-vs-copy decision (the prompt is explicit about embed-inline, but the plan flagged this as a real choice point) or the idempotence-check semantics (the prompt is explicit about existence-AND-non-emptiness, but this could be implemented several ways).

One static context file was authored for the generator: `generator/seed-set-manifest.md`. It carries the authoritative inventory: 10 directories to create, 12 files to write (each with verbatim inline content), the idempotence contract, and the project-agnostic discipline. Pairing it with the prompt lets the prompt body stay focused on methodology and design constraints while the manifest carries the load-bearing detail. This follows the Phase 1, Phase 2, and Phase 3 pattern of generator-prompt + static-context-inventory. The manifest is also the evaluator's source of truth — it audits the SKILL.md against the manifest, not against any other reference.

## Validations rationale

The `validations` array is empty. Each possible validation:

- `type-check` — omitted. No TypeScript source changes.
- `lint` — omitted. No TypeScript source.
- `test` — omitted. No test coverage for markdown content.
- `build` — omitted. Build output unaffected.
- `php-test` — omitted. No PHP.
- `browser` — omitted. No UI.

The Phase A stale-path grep sweep and the Phase B–D structural / qualitative assessments live inside the evaluator prompt as the substantive gates, not as named `validations` entries. Reason: there is no named command in `.claude/config/commands.json` for any of these audits, and they are tightly specific to the migration's cross-tree discipline and this task's seed-set contract. This mirrors the Phase 1, Phase 2, and Phase 3 shape.

## Prompt design choices

The generator prompt is optimised for a single-file authoring task with three load-bearing constraints: (1) the embed-inline architectural decision, (2) project-agnostic content discipline, and (3) the polish bar set by the user's "no corner-cutting" directive. The prompt makes each constraint explicit rather than implicit, with concrete examples of what each constraint means in practice.

The embed-inline decision is surfaced in the "Predecessor Output" section so the generator understands *why* the choice exists (far-1-1's classification, plus portability), not just that it must follow the choice. Without this framing, a generator that wanted to be helpful might invent a third option (e.g., reading from a generated framework path that doesn't exist, or copying from `.claude/templates/` against the spec's portability constraint). The framing closes the door on those alternatives.

The project-agnostic constraint is enforced through three mechanisms:

1. The prompt explicitly states the constraint with examples of what to strip from `.claude/config/commands.json`.
2. The seed-set-manifest provides the canonical placeholder shape for `commands.json`, removing the need for the generator to invent a placeholder structure (and possibly leak WP-specific content while doing so).
3. The evaluator's Phase C runs a confirmatory grep specifically for project bleed (`wp-component-editor`, `wce-config`, `wordpress`, `npm run`, `make up`, `docker`).

The polish constraint translates into specific design choices the generator must make: refusal-message structure (list existing entries + name two resolutions), inline `#` comments in scaffolded YAML, `_comment` markers in JSON, and enumerated verification rather than vague "verify the output". Each polish choice is concrete — the prompt does not say "make it polished" without saying what polish means here.

The prescribed `acceptance-criteria` lesson is weight 4 — one of the stronger lessons in the index. The prompt applies it by:

1. Naming the acceptance criterion explicitly: "produces the documented seed set exactly + refuses gracefully on populated target", not "SKILL.md was written" or "init runs without errors".
2. Directing the generator to design the verification step in the SKILL.md to enumerate every directory and every file from the seed set, not just check tree depth or file count.
3. Directing the generator to design the idempotence check to test both *existence* AND *non-emptiness* — the lesson's edge-case discipline applied to this specific failure mode.
4. Requiring an "Acceptance Reasoning" section in the handoff that maps seed-set items to verification checks, so the evaluator can independently audit the application.

The two-pass audit in Phase D is the Phase 4 refinement of the lesson-application check. Phase 3 introduced the pattern; Phase 4 carries it forward and applies it to the seed-set acceptance criterion specifically. The pattern catches the failure mode where a generator writes plausible-sounding notes that do not match what the file actually says.

Context files selected:

- `generator/seed-set-manifest.md` (authored for this task) — the authoritative inventory, idempotence contract, project-agnostic discipline. The single source of truth for what init produces.
- `.claude/specs/frameworks-and-routes/spec.md` — Requirements and Acceptance Criteria sections.
- `.claude/specs/frameworks-and-routes/project-plan.md` — Phase 4 description with Gotchas and polish commitments.
- `frameworks/praxis/routes/create-spec/SKILL.md` — structural-conventions reference for SKILL.md frontmatter and section shape.
- `.claude/lessons/index.yaml` — supplied at runtime via dynamic lessons-path injection (not statically embedded).

Not included (and why):

- The other 12 migrated routes' SKILL.md files — `create-spec` is sufficient as a structural reference; reading 13 routes is noise.
- The full `.claude/templates/lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `lesson-detail.md`, `session.md`, `spec.md`, etc. — the seed-set-manifest carries verbatim inline content for each, so the generator does not need to re-read the originals.
- The full `.claude/config/commands.json` — the generator needs the placeholder shape (in the manifest) but explicitly must NOT carry the WP-specific values into the scaffold.
- Phase 1, Phase 2, Phase 3 task-creation-result handoffs — the predecessor-output summary in the prompt captures the load-bearing facts (far-1-1's classification, far-3-1's placeholder under Bootstrap).

## Concerns and risks

The primary risk is the embed-inline-vs-copy decision being silently re-litigated by the generator. The plan flagged this as an honest design choice ("The embed-inline-vs-copy-from-framework question for `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`, `lesson-detail.md`, `session.md` is a real design choice"). The prompt resolves it explicitly toward embed-inline with two reasons (far-1-1's classification + project portability), and the evaluator's Phase B audits the inline content against the manifest. If the generator chooses to copy from `frameworks/praxis/templates/` for the files that DO exist there (none of the context-scaffold templates do — but a confused generator might invent paths), Phase B catches it via the inline-content-not-present check. If the generator chooses to direct Claude to copy from `.claude/templates/`, Phase A's stale-path sweep catches it.

A secondary risk is project-bleed in the placeholder `commands.json` — the generator might inadvertently copy WP-specific values from `.claude/config/commands.json` while authoring the placeholder. The prompt explicitly directs stripping back to placeholders, the seed-set-manifest provides the canonical placeholder shape, and the evaluator's Phase C runs a confirmatory grep. Three layers; should catch the failure mode.

A tertiary risk is the idempotence check being implemented as a simple existence test (`if [ -d context/praxis ]`) without the non-emptiness distinction. An empty `context/praxis/` directory should not block init — a user might `mkdir -p context/praxis` before running init out of habit. The prompt names this edge case explicitly; the evaluator's Phase B.3 audits it.

The polish discipline is partially subjective. "List existing entries" in the refusal message is verifiable (does the SKILL.md instruct Claude to enumerate or just say "exists"?), but "specific enough that the user understands what to do next" is harder to audit mechanically. The evaluator's Phase C.1 will make a judgement call here. If the iteration produces a refusal message that lists entries and names the two resolutions but feels stilted, the evaluator may pass it on iteration 1 with a Low finding for tone — or may iterate. The prompt's "Polish Commitments" section gives the generator enough direction to produce something reasonable on iteration 1.

The 2-hour complexity estimate accounts for the polish bar. A bare-minimum init that just creates the directories and writes empty files would be 30min; the polish commitments (refusal-message specificity, inline comments, `_comment` markers, enumerated verification, self-containment check on own output) push it to 2hr. If the generator's first iteration lands the structural correctness without polish, expect the evaluator to iterate on Polish Commitments specifically.

The task uses `generator/skill-implementation.md` as its template base — the second use of this template in this spec (Phase 3 was the first). If the adaptation surfaces friction the template does not handle well for self-contained route authoring (e.g., the YAML-frontmatter section did not translate cleanly because routes have inert frontmatter, or the "self-containment verification" guidance needed expansion for the inline-content embedding case), that becomes a Phase 4 review signal. The manifest's customisations entry captures what was adapted.

## Post-review revisions

After the prompt-set review (Step R1), the generator prompt was trimmed from ~151 lines to ~95 lines per a navigability concern surfaced by the reviewer. Three consolidations were applied without removing any directive:

- The nine-section "What to Author" block (YAML Frontmatter, Role Statement, Lifecycle Preamble, Pre-Flight, Directory Creation, File Authoring, Verification Step, Reporting, Boundaries) was collapsed into a single numbered list. Each item retains its original guidance; the change reduces section-heading overhead.
- The three independent "Project-Agnostic Discipline", "Polish Commitments", and "Self-Containment Check" sections were merged into a single "Quality Bar" section with three named constraints. Each constraint preserves its original directive and rationale.
- The two trailing "Boundaries" sections (one route-scoped, one task-scoped) were renamed to disambiguate (the route-scoped one now sits as the ninth item under "What to Author"; the task-scoped one remains as a separate "Task Boundaries" section at the end).

The directives were not relaxed. Every load-bearing rule from the original prompt — embed-inline mandate, idempotence existence-AND-non-emptiness check, project-agnostic placeholder shape from the manifest, polish-element specifics, self-containment self-check, acceptance-criteria lesson application via structural design plus handoff Acceptance Reasoning — survives in the trimmed version. The change improves navigability without changing behaviour.

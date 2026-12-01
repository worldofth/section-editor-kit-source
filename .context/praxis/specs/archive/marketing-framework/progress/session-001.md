## Session 1 - 2026-07-20T12:20:09Z

### Task: mf-1-1 - Dispatch skill, routes catalogue, docs, communication-style, framework registration (+ brand registry backfill)
**Status**: passed
**Complexity**: 1hr

### What was done

The generator authored five deliverables that establish the marketing framework's foundational infrastructure. A dispatch skill was created at `.claude/skills/marketing/SKILL.md` with the standard three-section structure (Dispatch, Empty Arg, Unknown Route) mirroring the praxis and brand donors' contract verbatim. The routes catalogue at `.frameworks/marketing/routes.md` enumerates all 11 routes from the spec's Data Models tree, grouped into seven H2 categories (Bootstrap, Workshop, Living Documents, Cycle, Synthesis, Ad-hoc, Evolution), with each route entry carrying description, classification, "when to use" guidance, and trigger phrases. The framework docs README at `.frameworks/marketing/docs/README.md` narrates the SOSTAC×RACE spine with Action-stage absorption, the six categories, and the 17/2 framework surface, drawing directly from the spec's Problem Statement and Architecture Overview. A communication-style reference was placed at `.frameworks/marketing/references/communication-style.md` as a byte-identical copy of the brand donor (no adaptation needed per the spec's permission). Finally, the `.frameworks/README.md` registry was edited to backfill a missing `### brand` entry and add a new `### marketing` entry between the existing discovery entry and the Framework and Context Convention section, preserving all other lines.

Git status shows exactly the expected changes: `.frameworks/README.md` modified (12 insertions), and new untracked directories `.claude/skills/marketing/` and `.frameworks/marketing/` containing the four framework files.

### Decisions Made

- **Dispatch skill structure**: Mirrored the brand donor's three-section contract verbatim (Dispatch, Empty Arg, Unknown Route) rather than adapting it, because the brand donor already embodies the proven pattern and no marketing-specific logic should reside in the skill itself. This separation enforces the deterministic-dispatch-vs-dynamic-execution lesson: route-specific knowledge lives in routes.md, not in the dispatch skill.
- **Routes catalogue grouping**: Organized the 11 routes into seven H2 groups that correspond to the task prompt's specified categories and the spec's phase breakdown, making the catalogue self-documenting and traceable to requirements.
- **Communication-style copy approach**: Chose byte-identity over adaptation because the donor file contains only generic prose-style guidance (avoid excessive lists/bold, use flowing sentences) with zero project-specific or brand-specific content. No adaptation was needed or made.
- **Registry edit ordering**: Inserted brand and marketing entries between discovery and the Framework and Context Convention section, preserving git history and avoiding any other line disruption. The brand backfill was human-approved scope explicitly named in the task prompt.

### Validations

- **Route count**: Grep confirmed exactly 11 H3 route entries in routes.md
- **Per-route uniqueness**: Each of the 11 route IDs resolves to exactly one entry (literal-bracket search disambiguates `[marketing]` from `[marketing-framework]`)
- **Registry headings**: Four H3 headings in `.frameworks/README.md` in correct order: praxis, discovery, brand, marketing
- **Portability audit**: Grep across `.frameworks/marketing/` and project-surface files returned zero matches for the five forbidden identifiers (sek, section-editor-kit, wp-component-editor, tom-hopkins, wce-config) and zero matches for project-specific tooling references (npm run, make up, docker, wordpress domain, localhost)
- **File status**: `git status --porcelain` confirms only the expected changes: M `.frameworks/README.md`, ?? `.claude/skills/marketing/`, ?? `.frameworks/marketing/`

### Lessons Applied

**`deterministic-dispatch-vs-dynamic-execution`**: The dispatch skill at `.claude/skills/marketing/SKILL.md` contains zero route-specific logic. Its three sections only resolve paths, check file existence, read files, and relay arguments verbatim. Every piece of route-specific description — argument shapes, classification (conversational / deterministic / mechanical), trigger phrases, "when to use" guidance — lives in `routes.md`, the dynamic-execution-adjacent catalogue. This separation was enforced by design: I confirmed that no route name appears in the dispatch skill's prose except inside the generic path-resolution pattern `.frameworks/marketing/routes/<route>/SKILL.md`.

**`three-layered-portability-discipline`**: Layer 1 (prompt directive) was honored by using only generic placeholders in prose — `{subject-id}`, `{channel}`, `{campaign}`, `{idea}`, `{category}` — with no concrete subject names. Layer 2 (canonical placeholder content from donor) was honored by drafting routes.md, the docs README, and the communication-style file directly from brand donor files, never from `.context/marketing/` state (which does not yet exist). Layer 3 (evaluator confirmatory grep) was implemented as a self-check during the task: I ran the same forbidding-identifier grep pre-emptively and confirmed zero hits across the full `.frameworks/marketing/` tree and project-surface files, plus a supplementary sweep for project tooling references, all returning no matches.

### Next action

Task mf-1-1 is complete and passed. The five deliverables (dispatch skill, routes catalogue, docs README, communication-style reference, and registry edit including brand backfill) are ready for the evaluator. The next task in queue is mf-1-2 (six category guidance files), which is dependency-free and pending.

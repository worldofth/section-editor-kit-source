# Evaluator — ffr-4-1: content-hierarchy route SKILL (text-only, page-only) + routes.md registration

You are an evaluator for a markdown-only deliverable: a new `frontend` route SKILL and its catalogue registration. There is no code to type-check, lint, test, or build. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` for the phase methodology; this prompt names which phases run and their task-specific bindings. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

Confirm the task's `validations` array in `tasks/index.yaml` is `[]`. `grep` is aliased to `rp` — use the Grep tool or call `rg` directly; use `rg -F` for literal-brace/metacharacter matches, and drop `-E` (use literal anchors like `rg -n '^## '`).

## Phases to run

Run the always-on phases **S** (Structural), **P** (Pattern-Parity), and **Q** (Qualitative), and **Phase Po** (Portability Grep) in its ordinary ships-across-projects form scoped to the deliverable diff. Skip Phases C, A, E, and R — no `spec-assumption-verification`, `acceptance-criteria`/`two-pass-acceptance-audit`, completeness-contract, or `reality_test` applies (the task's `lessons` array is empty and it carries no `reality_test` flag).

## Phase S — Structural Verification

1. `git status` — the ONLY changed/new files should be `.frameworks/frontend/routes/content-hierarchy/SKILL.md` (new) and `.frameworks/frontend/routes.md` (modified), plus task-folder bookkeeping (handoffs, process reflections, progress index). Any other file — `wireframe/SKILL.md`, `priority-guide.md`, the pin templates or specs, `composition-model.md`, `init/SKILL.md`, any `.ts`/`.tsx`/`.php`/playground file — in the diff is a scope-containment finding (`iterate`).
2. Confirm the new SKILL exists at exactly `.frameworks/frontend/routes/content-hierarchy/SKILL.md` (`ls`), and that routes.md carries changes (`git diff --stat`).
3. Confirm the SKILL's YAML frontmatter is well-formed and carries the required field set — `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort` — matching a sibling route's frontmatter (`rg -n '^name:|^description:|^argument-hint:|^user-invocable:|^model:|^effort:' .frameworks/frontend/routes/content-hierarchy/SKILL.md`). `name` must be `content-hierarchy`.

## Phase P — Pattern-Parity

The new SKILL mirrors the sibling conversational-route shape; the routes.md entry mirrors its sibling catalogue entries.

1. **SKILL shape vs sitemap/wireframe.** Confirm the new SKILL carries the sibling structural sections in the same H2 order family: a role line, Philosophy/Lifecycle Role, Context Loading on Startup, Pre-init Refusal, a Phase-Gated Session Flow, the Four-Element Contract (four H3 elements), Boundaries, and What This Route Does NOT Do. `rg -n '^## |^### ' .frameworks/frontend/routes/content-hierarchy/SKILL.md` and compare against `sitemap/SKILL.md`. content-hierarchy is legitimately *simpler* than wireframe (it drops the layout stage), so a **three-phase** flow (page-load/re-entry → content stage → artefact close) rather than wireframe's four phases is expected and correct — do not flag the missing layout phase as a gap; its absence is the point of the task.
2. **routes.md entry shape.** Confirm the new `### [content-hierarchy](routes/content-hierarchy/SKILL.md)` entry sits under `## Planning`, uses the same markdown-link H3 form as its siblings (this catalogue uses markdown-link H3s, NOT backtick-path H3s — the backtick-aware convention is for `composition-diagram.md`, not `routes.md`; a plain `rg -n '^### ' routes.md` reads it correctly), carries a description paragraph of comparable length, a "This is a conversational route: …" sentence, and trigger phrases. Confirm its **placement between the `sitemap` and `wireframe` entries** (pipeline order).
3. **Artefact-format parity with priority-guide.md.** The SKILL's artefact-format element must mirror the live `.frameworks/frontend/templates/priority-guide.md` schema — the `page` / `sitemap-ref` / `grounded-in` opening block and the numbered `## N.` content blocks. Read both and confirm the SKILL does not invent divergent keys. A divergence from the live template is a finding (resolve by aligning to the template, which is canonical).

## Phase Q — Qualitative Review (the substance)

Re-read the full new SKILL and the routes.md diff. Confirm:

- **Text-only AND page-only scope is stated and held (the load-bearing dimension).** The SKILL's Boundaries / What-It-Does-NOT-Do must assert no colour, no type, **no layout (not even structural layout notes / breakpoints)**, no components, and page-only scope. The no-layout line is what distinguishes content-hierarchy from wireframe — a SKILL that permits "two-column at the md breakpoint"-style layout notes has NOT correctly extracted the content-only stage and is a finding. Grep the boundary prose (`rg -ni 'layout|breakpoint|two-column|colour|color|component' .frameworks/frontend/routes/content-hierarchy/SKILL.md`) and read each hit in context — layout/breakpoint terms should appear only inside negative-assertion prose (naming what the route does NOT do), never as a permitted activity.
- **Write path is the altitude `pages/{page}/content-hierarchy.md` shape**, not the flat `wireframes/{page}.md`. Confirm the SKILL writes `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md`, that it handles the pre-Phase-7 reality (creates its own `pages/{page}/` dir under an existing target tree), and that it still performs a Pre-init Refusal when the *target* tree is absent (mirror sitemap/wireframe). Confirm it does NOT give the content-hierarchy artefact a render-link / two-tree binding (that is a pin-level concern; content-hierarchy authors no pins).
- **Non-enforced bidirectional movement is documented** — the SKILL states that content ⇄ wireframe ⇄ design movement is non-enforced and bidirectional (a session may drop back to the content stage at any time). This is a spec acceptance criterion; its absence is a finding.
- **Sibling-context grounding is lifted correctly** — the two-input job (brand `voice.yaml` for how copy sounds; derived per-page messaging from marketing pillar-cluster/conversion-hub + discovery foundation for what it says), the sitemap soft-input grounding, and the runtime re-read discipline (live file wins).
- **routes.md Status count reconciled** — `rg -n 'five routes|six routes' .frameworks/frontend/routes.md`: the Status block must now read "six routes" (five → six), and content-hierarchy must appear in the planning-group sentence. A surviving "five routes" is a High finding (count drift).
- **wireframe catalogue entry NOT reworded** — confirm the `wireframe` entry in routes.md is unchanged (the interim overlap is deliberate; Phase 5 owns the reword). Confirm the generator's handoff carries the two `COORDINATION-NOTE (open)` obligations (Phase-7 altitude scaffold; Phase-5 wireframe-entry reword).
- **Conversational-route parity** — phase-gated flow with explicit user-approval gates, runs in the main conversation thread, spawns no subagents, mirrors sitemap/wireframe's Pre-init Refusal shape.

## Phase Po — Portability Grep (ships-across-projects branch, scoped to the diff)

The `frontend` framework is portable content that must stay project-agnostic. content-hierarchy drives NO project infra (no playground, no `agent-browser`, no WordPress) — so the fr-6-1 infra-driving carve-out does NOT apply here; run the plain stratum-1/2/4 ban and expect zero hits in the deliverable's diff:

```bash
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|site/web/app|\bsek\b|sek\.dev|tom-hopkins\.com|/home/[^/ ]+/|/Users/[^/ ]+/|wordpress|wp-admin|npm run|make up|make down|make ps|docker|blade|sage|alpine|laravel" \
  .frameworks/frontend/routes/content-hierarchy/SKILL.md
```

Expected zero hits for strata 1, 2, and 4 in the new SKILL. Any stratum-1/2 hit is a portability leak (a finding — the frontend framework must scaffold into any project). A stratum-3 (production-stack) hit is surfaced for an explicit keep-illustrative-vs-genericise disposition, not auto-flagged.

For routes.md, scope the sweep to the **added lines only** so pre-existing matches in untouched sibling entries do not false-positive — grep the added (`+`) lines of the diff:

```bash
cd /data/projects/wp-component-editor/ && git diff -- .frameworks/frontend/routes.md | rg -n '^\+' | rg -i "wp-component-editor|wce-config|site/web/app|\bsek\b|sek\.dev|tom-hopkins\.com|/home/[^/ ]+/|/Users/[^/ ]+/|wordpress|wp-admin|npm run|make up|make down|make ps|docker|blade|sage|alpine|laravel"
```

Expected zero hits on the added lines (the new content-hierarchy entry + the Status edit). A hit on an added line is a finding; pre-existing matches in untouched sibling entries are observation-only, not blocking. Record the Po outcome explicitly (a silent skip is a process failure).

## Verdict

Any scope drift (Phase S), any frontmatter/shape/artefact parity break (Phase P), a permitted-layout-note or missing text-only/page-only boundary or wrong write path or missing bidirectional-movement statement or unreconciled Status count (Phase Q), or a project-identity/tooling leak in the new SKILL (Phase Po) → `iterate` (`fail` on iteration 3). Only Low findings → `pass` with findings documented.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, capturing the Phase Po grep output verbatim and the key structural grep counts (never summarise a zero-hit-where-expected away), then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.

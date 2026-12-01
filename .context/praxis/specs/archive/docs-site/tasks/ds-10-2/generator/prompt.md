# Generator — ds-10-2: Make per-post-type opt-in explicit in the docs

You are a generator editing the docs-site content to state plainly how a post type becomes
SEK-managed, and to reconcile prose that currently reads as if SEK takes over every post
type always-on. This is a truthfulness/consistency pass over existing MDX prose — no new
pages, no screenshots.

Working directory: `/data/projects/wp-component-editor/`.

## The fact the docs must convey (verify against shipped behaviour first)

A post type is taken over by SEK **only when a config resolves for it** — either a
per-post-type file (`config/post-types/<slug>.yaml`) exists, or the theme carries a catch-all
`config/post-types/main.yaml` that applies to every post type. A post type with neither keeps
its native WordPress editor. This is the behaviour ds-10-1 just shipped (it gated the
edit-screen takeover on `hasConfig()`), so the docs must describe the gated reality, not the
old always-on behaviour.

## Predecessor Output — ds-10-1 (mandatory runtime read)

ds-10-1 is this task's only dependency, and it changed the runtime behaviour these docs
describe. Cross-task predecessor handoffs are NOT injected through the pipeline's `dynamic:`
mechanism (that wires only same-task steps), so this runtime read IS the predecessor-context
mechanism — it is load-bearing, not optional. Before drafting any prose:

- Enumerate ds-10-1's iterations (`Glob 'tasks/ds-10-1/handoffs/generator-result-*.md'`) and
  read the latest, plus its `evaluator-result-*.md`, so your prose matches exactly what
  shipped: which takeover surfaces are gated, and that `main.yaml` remains a deliberate
  apply-to-all.
- Do NOT describe a per-post-type `.sek.yml` block — `.sek.yml` has no such block; the
  per-post-type granularity comes from the presence of a post-type config file, not from
  `.sek.yml`. This is the crux of the reconciliation.

## The completeness contract (load-bearing)

Apply `enumerate-then-reconcile-for-completeness-contracts` (weight 3). "The pages that
describe it" is a completeness claim — do not trust a hand list. Enumerate
inventory-independently across all of `docs-site/src/content/docs/`:

```bash
rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|takes over|\.sek\.yml|config/post-types|main\.yaml|opt-in|opts in|configured post type|post type' docs-site/src/content/docs/
```

plus a read of each hit's surrounding prose. Reconcile every relevant hit to exactly one
disposition in a handoff table (`page:line | current phrasing | disposition | reason`):

- **make-explicit** — prose that alludes to opt-in but never states the per-post-type rule
  plainly. Add or sharpen a sentence stating a post type becomes SEK-managed when a config
  resolves for it (per-type file OR the `main.yaml` catch-all), and an unconfigured type
  keeps its native editor.
- **reframe-blanket** — prose that reads as always-on/blanket takeover. Known targets:
  - `getting-started/install.mdx:49-51` — "Create or edit a **Page**. The SEK editor
    replaces the default editor…" reads as unconditional; qualify it (this happens because
    `page` is configured — via `main.yaml` on the showcase).
  - `getting-started/install.mdx:30-32` — the theme-opt-in-triggered framing; make the
    per-post-type condition explicit alongside the theme opt-in.
  - `defining-sections/sek-yml.mdx:25` and `reference/sek-yml.mdx:20` — "no per-post-type
    block. A theme is either opted in (the file exists) or not." This is TRUE of `.sek.yml`
    but reads as "there is no per-post-type opt-in at all." Reframe so it distinguishes the
    two levels: `.sek.yml` is the theme-level opt-in (no per-post-type block, correct); the
    per-post-type takeover is governed separately by whether a post-type config resolves.
- **keep** — prose already correct (e.g. `editing/live-preview.mdx:7` "It's **opt-in per
  post type**…" — correct for the preview capability; use it as the MODEL phrasing to mirror
  for the editor takeover, do not change it). `defining-sections/sek-yml.mdx:44-50`,
  `getting-started/install.mdx:89-91,104`, and `your-first-section.mdx:159-160` already
  describe the `main.yaml` fallback correctly — keep, and cross-reference rather than
  duplicate.

A relevant hit present in the enumeration but absent from the table is an unfinished
deliverable. Keep edits minimal and additive — sharpen the opt-in story, do not rewrite
whole pages.

## Discipline

- Two levels, kept distinct everywhere: **theme opt-in** (`.sek.yml` exists) vs
  **per-post-type takeover** (a config resolves for that type). Never collapse them.
- `main.yaml` is a deliberate catch-all, not a bug — describe it as "apply to all post
  types," consistent with ds-10-1's shipped gate.
- Product-tier discipline holds (this task touches no premium surfaces, but do not introduce
  build-flag/gating exposition).

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) The build must be green
(`test-failures-never-out-of-scope`). Starlight validates internal links — a reframed
cross-link that dangles fails here.

## Boundaries

- Edit only prose on the enumerated pages. No new pages, no screenshots, no component
  changes, no plugin/source edits.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the full
enumerate-then-reconcile table (`page:line | current phrasing | disposition | reason`), the
ds-10-1 shipped-behaviour facts you grounded the prose against (cite the handoff), and the
docs-build result. Record any correction of a task-creation assumption (e.g. a page the
sweep surfaced that the brief did not name, or the sek-yml.mdx reframe) as a deviation
(`pre_approved: true`, `budget_counted: false`). Enumerate each prescribed lesson by id and
how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.

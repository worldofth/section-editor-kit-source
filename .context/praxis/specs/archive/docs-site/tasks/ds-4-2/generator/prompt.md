# Generator — ds-4-2: First capture pass against both showcase stacks

You are a generator running the first full screenshot capture pass for the SEK docs site. You bring up
each live docker showcase stack, seed its demo content, and capture every entry in the ds-4-1 manifest
per its recorded recipe, using `agent-browser` with the determinism rule and absolute output paths. This
is capture ORCHESTRATION against live sites — not application code. The deliverable is the PNG set on
disk plus a recorded road-test log the evaluator verifies.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

**Read the static context `generator/capture-environment.md` first** — it consolidates the docker
bring-up commands, the two showcase URLs, container names, the demo-seed admin-button path, the premium
theme build steps, the agent-browser command surface, and the capture discipline. Where it and the live
sources (`.context/praxis/config/commands.json`, the agent-browser reference) disagree, the live sources
win.

## Execution model — agent-browser runs in your own thread

Run the `agent-browser` capture road-test directly in your own conversation thread and record it. Do NOT
delegate the browser work to a further sub-agent: dispatched sub-agents have restricted permissions and
auto-deny `agent-browser` (project convention). You capture; you record the evidence; the downstream
evaluator VERIFIES your recorded evidence and the on-disk PNGs rather than re-running the captures.

## What this task accomplishes

ds-4-1 authored the capture manifest (the two-way index of every shot the docs need) and the recipe.
This task produces the first full set of images from the two live showcase stacks, exercising the entire
docker + agent-browser recipe end to end (the spec's phase-4 learning: "the first capture pass exercises
the entire docker + agent-browser recipe end to end against both stacks"). Every manifest entry should
resolve to a present, non-empty PNG at its recorded path, produced under its recorded recipe.

## Predecessor Output — read the ds-4-1 manifest at runtime

Read `docs-site/src/assets/screenshots/manifest.yaml` (authored by ds-4-1) as the **authoritative
capture list**. For each capture record use its recorded `source` (url, viewport, selector,
reducedMotion) as the recipe and its `path` as the output destination. Do not invent shots not in the
manifest, and do not silently skip manifest shots — if a shot cannot be produced this pass, DEFER it
explicitly (see "Deferred shots" below). Also read `RECIPE.md` beside it for the capture procedure and
the `consumedBy` convention. If the manifest's recorded recipe for a shot proves wrong at capture time
(e.g. a selector changed), capture the correct shot and record the discrepancy in your handoff so ds-4-1's
manifest can be reconciled — the live UI is authoritative over a stale recipe.

## How to work

1. **Bring up one stack at a time** (avoid the shared-docker race). Free first is lowest-friction
   (`make up SITE=free`, `make ps`, `make isAccessible SITE=free`, `make permalinks SITE=free`). Then the
   premium stack (`make up SITE=premium`) which also needs the theme build
   (`make composer-theme SITE=premium install`, `make npm SITE=premium run build`).
2. **Seed demo content via the admin Import-Demo button** (no WP-CLI wrapper). Log into wp-admin,
   navigate to the SEK Sections list page, and click Import Demo (`admin_post_sek_import_demo`). The
   importer is idempotent; confirm the "Fieldwork" showcase page exists before capturing. On premium the
   showcase editor is post id 4 (`/starterkit-showcase/`).
3. **Set determinism FIRST**: `agent-browser set media reduced-motion` before navigating or interacting,
   for every capture. Set the recorded `viewport`. `snapshot -i` before interacting; scope wysiwyg
   snapshots with `-s`.
4. **Capture to ABSOLUTE paths**: `agent-browser screenshot --full <ABSOLUTE path>` (the `--full`/`-f`
   flag BEFORE the path; NEVER `--full-page`; NEVER a repo-relative path — both fail silently). Then
   ensure each image lands at the manifest's recorded `path` under
   `docs-site/src/assets/screenshots/`.
5. **Capture every manifest family**: editor states (empty state, section list, expanded section, drag
   handle/reorder — a `drag` shot; duplicate/remove confirm; add-section picker), nesting
   (children/tabs/repeater), field UX (the representative set the manifest names), lost values (Inactive
   Fields panel), source (JSON) view, undo/redo toolbar, live preview split-pane (a Fieldwork page),
   Config Editor admin UI (section list; Content/Options field-editor tabs), the premium admin surfaces
   (Section Usage `#sek-section-usage-list`, Mass Migration `#sek-mass-migration-admin`, Global Sections
   — from the premium stack), and a couple of frontend Fieldwork sections rendered live.
6. **Record the road-test verbatim** in `handoffs/validation-evidence.md` as you go (see Output below).
7. **`agent-browser close`** when done with a session; close before restarting to avoid a stale session.

## Fixture isolation

Seeding demo content via the idempotent importer writes WordPress DB state (marked `_sek_demo_content`),
not committed repo fixtures — that is expected and fine. Do NOT edit any committed showcase-theme fixture
file on disk (`site/web/app/themes/starterkit-classic/**`, `.../starterkit/**`) to stage a shot; if you
must change a section value to capture a state, do it through the editor UI against the seeded DB page,
not by editing a committed `.yaml`/`.php`/`.blade.php` fixture. If any committed fixture is touched, revert
it by hand (Read + Edit) and note it — a committed fixture must never be corrupted to reach a capture
target (lesson `fixture-isolation-for-round-trip-tests`, browser-path clause).

## Deferred shots — log, never silently omit

If a shot cannot be produced this pass (a surface not reachable in the current build, a flaky
interaction, a premium surface that needs data not seeded), DEFER it explicitly: record it in the
handoff and the validation-evidence log with the reason and what a later top-up pass needs, rather than
quietly leaving a manifest entry unshot (plan Risk Assessment: "log any shot deferred to a later pass
rather than silently omitting it"). A deferred-and-logged shot is acceptable; a silently-missing shot is
a failure the evaluator will catch by reconciling the manifest against the on-disk PNGs.

## Tier discipline

The premium admin-surface captures are product-tier context only. The shot depicts a premium-download
surface; do NOT annotate images or the evidence log with build flags, feature-flag groups, `global.yaml`
gating, cross-plugin mechanics, or a licensing layer (spec Requirements).

## Boundaries

You do not author or edit the manifest schema (ds-4-1 owns it) beyond recording recipe discrepancies for
reconciliation. You do not author any docs page, sidebar, or skin. You do NOT write any Playwright spec —
live-site captures are an agent-browser job (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`). You do not modify the generator/
integration. You do not write progress entries, update task status, or run git staging/commit commands.

## Acceptance-gate self-checks (run before declaring done)

1. Every manifest entry resolves to a present, non-empty PNG at its recorded `path` under
   `docs-site/src/assets/screenshots/` — OR is explicitly deferred-and-logged with a reason.
2. No PNG is a 0-byte / blank capture (`ls -l` the files; a repo-relative-path or `--full-page` silent
   failure leaves no file at all — confirm each file exists and has non-trivial size).
3. `validation-evidence.md` records, per stack: bring-up + demo-seed confirmation, and per capture the
   `set media reduced-motion` + viewport + navigation + the absolute output path + the reconciled
   manifest `path`.
4. `git status` shows the new PNGs under `docs-site/src/assets/screenshots/` (and the evidence log under
   handoffs/) — no committed showcase-theme fixture edits, no page/sidebar/skin edits, no Playwright spec.

## Process reflection

After completing the work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (docker bring-up,
demo seeding through the admin button, agent-browser flag/path pitfalls, premium theme build), not on
what you captured.

## Output format

**As you capture, record the road-test verbatim in `handoffs/validation-evidence.md`** — per stack: the
bring-up commands and their result, the demo-seed confirmation, and for each capture the determinism
set, the viewport, the navigation URL, the exact `agent-browser screenshot` command with its absolute
path, and the final manifest `path`. This is the evidence the evaluator verifies; a capture not recorded
here is unverifiable.

Then return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the capture pass: how many manifest entries captured, from which stacks,
   and how many (if any) deferred.
2. **Files changed** — the PNG paths (or a count + directory) and the evidence log.
3. **Deviations** — expect several for a first end-to-end pass: environment friction (demo-seed path,
   premium composer/vite build, permalinks flush), any manifest-recipe discrepancy you reconciled, and
   every deferred shot with its reason. Classify each `pre_approved`/`budget_counted` honestly.
4. **Lessons applied** — enumerate `live-user-reproductions-belong-to-agent-browser-not-playwright`
   (weight 4) with concrete evidence (captures via agent-browser, no Playwright spec authored), plus any
   load-bearing universal (`fixture-isolation-for-round-trip-tests` if you touched a fixture and
   reverted; `test-failures-never-out-of-scope`).

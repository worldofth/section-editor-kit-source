# Generator Prompt — sba-5-4: Field-Edge Treatment

You are a generator implementing the field edge: where the cream field begins against the WordPress admin chrome. In the shared metabox arena, the cream begins INSIDE the postbox — WordPress's header chrome stays as the doorframe. On the hosted config-editor pages, the field extends to fill the content area. The edge must be self-contained: it holds against non-default admin colour schemes, because the frame is variable and the field's warmth cannot depend on the default grey. This is browser-led design work — expect to iterate against the live sites.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

sba-5-1, sba-5-2, and sba-5-3 have all edited `src/index.css` before you (`handoff-runtime-read`, weight 5):

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-5-1/handoffs/generator-result-*.md` and read the highest iteration — its slot-mapping table names the cream surface slots you build the edge from (`--color-background` → `--sek-color-surface` and the card/nesting judgement cells).
2. Read the live `src/index.css` and `src/css/wp-overrides.css` — the current state after three predecessor tasks. The live files win over anything this prompt assumes.

## Step 1 — Read These Files (runtime-read list; context staging declined)

Locate by identifier, never by line number (line refs advisory).

- `.context/brand/subjects/wp-component-editor/system/index.md` — the four distilled principles and the field-and-moments visual direction. **The four principles are this task's acceptance gate**: the edge you produce must pass each one; name them in your handoff with a one-line verdict per principle.
- `.context/praxis/research/sek-current-styling-surface.md` — § 9 (the mount/DOM contract: how `.sek-editor` sits inside the postbox and the config-editor page shell).
- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — the metabox arena's mount markup. Locate the `echo '<div class="sek-editor" data-post-type=…'` wrapper (~line 40) and the `sek-editor__root` node (~line 77).
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the free config-editor pages. Locate the render method emitting `<div class="sek-editor">` (~line 313) and `sek-editor__root` (~line 440).
- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — the pro admin pages. Locate the `.sek-editor` wrapper (~lines 399–409) and the comment noting `initSectionEditors()` detects the `.sek-editor` container (~line 279) — that detection is the mount contract you must not break.
- `src/index.css` — the scoped theme (post-predecessors). Your edge styling joins the `.sek-editor` scope here.
- `src/css/wp-overrides.css` — the unlayered override layer. Note the existing `#post-body-content:has(.sek-editor--preview-active)` width overrides — the preview-active layout must keep working with your edge.

## The Three-Arena Contract (spec Architecture Overview — the boundary law)

1. **Shared metabox (post-edit screens)**: assert ONLY within the field boundary. The cream begins inside the postbox; the postbox title bar, screen chrome, and everything outside `.sek-editor` stays WordPress. No styling of `.postbox`, `#poststuff`, or admin chrome beyond what the existing wp-overrides pattern already does (width breakouts) — the edge is expressed ON the `.sek-editor` container (background, padding, border/outline where cream meets the frame), not on its ancestors.
2. **Hosted config-editor pages**: the field fills the content area — the cream extends to the page shell's working region so the editor reads as the page, not as a widget in a grey sea. Ancestor adjustments here may be slightly more assertive (it is OUR page), but stay within the existing wrapper markup where possible.
3. **Foreign preview iframe**: ZERO assertion. The edge work stops at the iframe element. Nothing under `src/preview/` changes; no styles reach into the iframe interior.

## The Work

1. **Metabox edge** (`src/index.css` + `src/css/wp-overrides.css`): style the `.sek-editor` container boundary — cream background (the mapped surface slot, not a raw hex), interior padding so fields don't touch the edge, and the treatment where cream meets the wp-admin frame (a hairline `--color-border` outline, a soft radius from the 0/2/4 band, or a clean flush edge — your design call, justified against the four principles). Verify against the live MetaBox markup: the wrapper you style is the one MetaBox.php actually emits.
2. **Config-editor edge**: on the free `sek-config`/`sek-config-edit` pages (and the pro admin pages hosting the editor), extend the field to the content area. Read the actual page-shell markup the AdminPages render methods emit before deciding whether CSS alone reaches it.
3. **Wrapper markup (only if CSS cannot express the edge)**: MetaBox.php / AdminPages.php may gain a modifier class or a minimal structural wrapper. PHP changes are last-resort and minimal; the mount contract is inviolable — `initSectionEditors()` detects `.sek-editor`, and the `sek-editor__root` mount node and `data-*` attributes must survive byte-identical. No renames, no restructuring of existing nodes.
4. **Self-containment against variable frames**: the check that drives iteration — switch the admin colour scheme (Profile → Admin Color Scheme) to a dark-chrome scheme (e.g. Midnight) and confirm the field still reads warm, edged, and legible. If the edge only works against default grey, that is a fix, not a note. (Restore the profile's scheme when you finish testing.)
5. **Layout invariants**: the preview-active width breakout (`wp-overrides.css`) still works; the editor's internal layout is unchanged (this task is the boundary, not the interior).

You may drive the live sites with agent-browser during implementation (browser-led iteration is the intended shape): always `snapshot -i` before `@ref`, re-snapshot after scrolls, `agent-browser close` before restarting, and rebuild (`npm run build:free && npm run build:premium`) after every source edit before looking — a stale bundle makes your own iteration loop lie to you (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5).

## What Stays

- The preview iframe element and everything inside it.
- The mount contract: `.sek-editor` class name, `sek-editor__root`, `data-post-type`/`data-field-id` attributes, `initSectionEditors()` detection.
- The `@theme inline` mapping and addenda from sba-5-1/5-2/5-3 — consume slots; do not add colour slots for the edge (the edge speaks the existing vocabulary; if you genuinely need a new slot, document it as a mapping addendum with rationale).
- `src/strings/*.ts`; dnd-kit; motion values (sba-5-3's).

## Verification (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'sek-editor__root|data-post-type|data-field-id' site/web/app/plugins/section-editor-kit/includes/MetaBox.php; echo "SWEEP_DONE exit=$?"   # expect exit=0 — mount contract intact
cd /data/projects/wp-component-editor/ && rg -n 'postbox|poststuff' src/index.css src/css/wp-overrides.css; echo "SWEEP_DONE exit=$?"  # any hit must be justified in the handoff (ancestor styling is suspect in the metabox arena)
cd /data/projects/wp-component-editor/ && git diff --stat src/preview/ ; echo "SWEEP_DONE exit=$?"  # expect empty — zero preview assertion
```

## Lessons to Apply (prescribed; enumerate by id in your handoff)

- `bundle-rebuild-precondition-for-typescript-regressions` — rebuild both profiles between every source edit and every browser look, yours and the evaluator's.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — agent-browser against the live docker sites is the browser-gate for this task; author NO Playwright spec here.

Also binding (universal): `handoff-runtime-read` (Step 0), `test-failures-never-out-of-scope`.

## Boundaries

You do not run the validation suite (the evaluator runs `npm run test --`); your in-loop builds and agent-browser sessions are implementation tooling, not the verdict. No progress entries, no status updates, no git staging/commits, no sub-agents.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) a four-principles verdict table (principle | how the edge satisfies it), (b) an arena table (metabox / config-editor / preview: what changed, what was deliberately left), (c) the colour-scheme self-containment result (which scheme you tested, what you saw, what you fixed), (d) any PHP wrapper changes with the mount-contract confirmation.
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — design calls that departed from the pins, any PHP markup that proved necessary, any new slot addendum.
4. **Lessons applied** — enumerate each prescribed lesson by id (verbatim from the task's `lessons` array) with concrete evidence.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

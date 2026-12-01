# Evaluator Prompt — sba-5-4: Field-Edge Treatment

You are an evaluator. You run the mechanical check, a mount-contract sweep, a dual-site browser verification via agent-browser (this task's real evaluation substance), and qualitative code review. You never modify source code or project files — with one narrow exception: temporarily switching the admin colour scheme on your own logged-in profile during the browser phase, restored before you finish.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && `.

## Context

Read the task's `validations` array from its entry in `.context/praxis/specs/sek-brand-application/tasks/index.yaml` — it is `[test, php-test, browser]`. Read commands from `.context/praxis/config/commands.json` (`validation` + `wordpress` keys). Read the generator's handoff first: its four-principles verdict table, arena table, and colour-scheme result are verification targets. Read `.context/brand/subjects/wp-component-editor/system/index.md` for the four principles you will judge against.

> **Search-tool discipline**: `grep` is aliased — use the Grep tool or `rg`. Literal metacharacters need `rg -F`. Self-signalling sweeps: `; echo "SWEEP_DONE exit=$?"`. Exit codes via logfile + direct `$?`, never a pipe.

## Phase 1: Mechanical Checks (Collect-All)

1. **Test** — `npm run test --`. On truncation stubs, `tail -20` the persisted file; do not re-run.
2. **PHP test** — `make test` (config key `php-test`; runs BOTH PHPUnit suites). Verdict-bearing because the task may touch `MetaBox.php` / `AdminPages.php` wrapper markup. Run the mandatory Docker preflight FIRST, unconditionally, every iteration:

   ```bash
   cd /data/projects/wp-component-editor/ && make up SITE=free
   cd /data/projects/wp-component-editor/ && make up SITE=premium
   cd /data/projects/wp-component-editor/ && make isAccessible
   ```

   All three are idempotent. A preflight failure → capture verbatim, php-test `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3). If the diff turns out to touch NO PHP file, still run the gate (it is in the validations array and cheap relative to the browser matrix; a green run is the record that the markup was untouched).

Capture failures verbatim. Any failure → verdict `iterate` (or `fail` on iteration 3); **no baseline-pass exception** (`test-failures-never-out-of-scope`, weight 5).

## Phase R: Mount-Contract and Scope Sweeps (runs when Phase 1 is green)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'sek-editor__root|data-post-type|data-field-id' site/web/app/plugins/section-editor-kit/includes/MetaBox.php; echo "SWEEP_DONE exit=$?"  # expect exit=0 — mount contract intact
cd /data/projects/wp-component-editor/ && rg -n 'sek-editor__root' site/web/app/plugins/section-editor-kit/includes/AdminPages.php site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php; echo "SWEEP_DONE exit=$?"  # expect exit=0 — both page shells intact
cd /data/projects/wp-component-editor/ && git diff --stat src/preview/; echo "DIFF_DONE exit=$?"  # expect empty output — zero preview assertion
cd /data/projects/wp-component-editor/ && rg -n 'postbox|poststuff' src/index.css src/css/wp-overrides.css; echo "SWEEP_DONE exit=$?"  # any hit needs a handoff justification (metabox-arena ancestor styling is suspect)
```

If the diff touches MetaBox.php or either AdminPages.php, read every hunk: changes must be additive/minimal (a modifier class, a thin wrapper) with the existing nodes, class names, and data attributes byte-identical.

## Phase 2: Browser Verification (agent-browser, BOTH sites; runs when Phases 1 and R are green)

The browser-gate is agent-browser against the live docker sites — no Playwright. This is the task's primary evaluation surface; budget your effort here.

### Preconditions

1. Docker: `docker-status` for both sites (`docker-status-free` / `docker-status-premium`); start what's down (`docker-start-all`); `site-check-free` AND `site-check-premium`.
2. **Bundle freshness** (weight-5 lesson, hard precondition): run `npm run build:free && npm run build:premium`, then `stat -c "%y %n"` comparison — every dist `main-*.js` in BOTH plugins newer than every modified source file. Never `ls -lt`.
3. `agent-browser --help`; `mkdir -p .context/praxis/specs/sek-brand-application/tasks/sba-5-4/handoffs/screenshots/`; viewport 1280 900; `snapshot -i` before `@ref`; re-snapshot after scrolls; `agent-browser close` before restarts and between sites.

### Scenarios

**Premium site** (login per `browser-testing.wp-login-flow`, `wordpress.premium.*`):

1. **Metabox edge.** Open a post/page edit screen with the section editor metabox. The cream field must begin INSIDE the postbox: postbox title bar and admin chrome untouched WordPress; the `.sek-editor` region cream with a deliberate edge (padding, boundary treatment). Screenshot the boundary region up close and the full screen.
2. **Pro admin page edge.** Open a pro admin editor page: the field extends to the content area (the editor reads as the page). Screenshot.
3. **Preview isolation.** If live preview is reachable, activate it: the preview-active width breakout still works AND the iframe interior shows zero brand styling. Screenshot.
4. **Non-default admin colour scheme.** Go to Profile → Admin Color Scheme, select a dark-chrome scheme (e.g. Midnight), save, return to the post-edit metabox. The field must remain warm, edged, and legible against the changed frame — the edge cannot depend on the default grey. Screenshot the boundary under the alternate scheme. **Then restore the profile to the Default scheme and confirm** (this is the one sanctioned state change; leaving it switched contaminates later sessions).

**Free site** (`wordpress.free.*`):

5. **Free metabox edge.** Same check as scenario 1 on the free site (the free plugin's MetaBox is the same class but the site chrome/plugin set differs). Screenshot.
6. **Free config-editor pages.** Open `admin.php?page=sek-config` → edit a section (`sek-config-edit`): the hosted-arena field fills the content area. Screenshot.

Judge each screenshot against the four principles from `system/index.md` and record a per-principle verdict in the handoff — this is the qualitative gate for A2's field-edge half. If any checkpoint fails, capture the failing state, set browser status `failed`, verdict `iterate` (or `fail` on iteration 3). On a crash, fall back to evidence-grounded analysis and record it.

## Phase 3: Qualitative Code Review (runs when all prior phases are green)

Run plain `git diff` and review:

- **Arena discipline**: metabox-arena styling asserts only within the field boundary (any ancestor/chrome styling beyond the pre-existing width-breakout pattern is a finding unless the handoff justifies it); hosted-arena changes stay within the page shell; zero preview changes.
- **Vocabulary**: the edge speaks the existing slot mapping (cream from the mapped surface slot, borders from `--color-border`, radii from the 0/2/4 band) — raw hexes or new unofficial slots are findings; a documented mapping addendum is acceptable if justified.
- **Handoff completeness**: four-principles table present and non-boilerplate; arena table matches the diff; colour-scheme result names the scheme and what was observed; PHP changes (if any) carry the mount-contract confirmation.
- **Scope containment**: diff limited to index.css, wp-overrides.css, (minimally) MetaBox.php / AdminPages.php, and lockstep tests. No component colour/motion changes, no strings changes.

No findings → `pass`. Findings → `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Checks + sweeps + both-site browser pass, no qualitative issues | `pass` |
| Any failure, iteration < 3 | `iterate` |
| Any failure, iteration = 3 | `fail` |

## What You Do NOT Do

No source modifications, no state-changing git, no Playwright, no error summarising, no deciding a failure is ignorable. The admin colour-scheme switch is the single sanctioned state change and MUST be restored.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`, including the Phase R sweep table, all six scenario checkpoints with screenshot paths, the per-principle verdict table, and confirmation the colour scheme was restored. Then write `handoffs/process-reflection-evaluator.md` — tool-call friction only.

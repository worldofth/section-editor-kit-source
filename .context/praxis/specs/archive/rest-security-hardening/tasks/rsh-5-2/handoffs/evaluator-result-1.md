# Evaluator Result: rsh-5-2

## Status

```yaml
status:
  typecheck: not-applicable   # no TypeScript/JSX touched (assumption A5; Blade/PHP template edits only)
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: passed
  overall: passed

verdict: pass
iteration: 1
```

No `errors` section — every check that ran (`php-test`, `browser`) passed. No `feedback` (defect) entries — see "Advisory notes (non-blocking)" below for two process observations surfaced for phase-review awareness, neither of which requires iteration.

## Phase 1 — Mechanical check (`php-test`)

Docker preflight (both stacks were down at task start; brought up fresh, idempotent):

```
make up SITE=free       -> containers created + started clean
make up SITE=premium    -> containers created + started clean
make isAccessible        -> OK: https://sek.dev.tom-hopkins.com returned HTTP 200
make isAccessible SITE=free -> OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200
```

`make test` (both suites, unconditional):

- **Free-plugin suite**: `OK, but incomplete, skipped, or risky tests! Tests: 662, Assertions: 3288, Skipped: 1.` — matches the handoff's reported count exactly; the 1 skip is pre-existing/unrelated to this diff.
- **Premium-plugin suite**: `OK (313 tests, 1647 assertions)` — matches the handoff's reported count exactly.

Both suites green. No baseline-red pass-through needed — genuinely green.

## Phase 2 — Browser spot-check (`browser`)

Ran a real `agent-browser` session (not curl, not Playwright) against the live demo page ("Fieldwork", post ID 4, slug `starterkit-showcase`) on both sites, per `classic-theme-testing.sek-data-manual-seed`. Seeded `_sek_data` via `wp eval` (full envelope preserved, only two leaf values mutated): `hero.primaryCta.url` → `javascript:alert(1)//#work`, and the **popular** pricing plan's `accentColor` → `red; background-image:url(javascript:alert(1))`. Then loaded the actual front-end page in the browser and inspected the rendered DOM directly (`agent-browser eval`), not the raw HTTP response text.

**Blade / premium (`sek.dev.tom-hopkins.com/starterkit-showcase/`):**
- `href` on the "See our work" CTA rendered as `href=""` — `esc_url()` rejected the `javascript:` scheme outright. Confirmed via live DOM `getAttribute('href')`, not eyeballing.
- The popular pricing card's `style` rendered as `background-color: ;` — `sanitize_hex_color()` returned null for the non-hex payload, no attribute breakout, no CSS injection.
- `.sek-demo-newsletter` shortcode sink still rendered full markup (`<p>`, `<input type="email">`, `<button>`) — confirms the raw `sek_text()` → `do_shortcode()` sink was NOT over-escaped.

**Classic-PHP / free (`free.sek.dev.tom-hopkins.com/starterkit-showcase/`):** identical three checks, identical results (`href=""`, `background-color: ;`, full shortcode markup rendered).

Screenshots (full-page, both sites, malicious payloads still live at capture time):
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-01-premium-full.png`
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-02-free-full.png`

```yaml
browser_checkpoints:
  - description: "Blade/premium: javascript: URL in hero primaryCta neutralized by esc_url() (live DOM href attribute inspected)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-01-premium-full.png"
  - description: "Blade/premium: malicious color payload on popular pricing plan neutralized by sanitize_hex_color() (live DOM style attribute inspected)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-01-premium-full.png"
  - description: "Blade/premium: raw sek_text() shortcode sink (newsletter form) still renders full legitimate markup — wpi-6-4 regression check"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-01-premium-full.png"
  - description: "Classic-PHP/free: javascript: URL in hero primaryCta neutralized by esc_url() (live DOM href attribute inspected)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-02-free-full.png"
  - description: "Classic-PHP/free: malicious color payload on popular pricing plan neutralized by sanitize_hex_color() (live DOM style attribute inspected)"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-02-free-full.png"
  - description: "Classic-PHP/free: raw sek_text() shortcode sink still renders full legitimate markup — wpi-6-4 regression check"
    status: passed
    screenshot: ".context/praxis/specs/rest-security-hardening/tasks/rsh-5-2/handoffs/screenshots/checkpoint-02-free-full.png"
```

After the checks, both sites' `_sek_data` for post 4 were restored to the canonical values (`hero.primaryCta.url = "#work"`, pricing `accentColor` = `#f4efe6` / `#e8e2d4` / `#f4efe6` for Starter/Studio/Partner), cross-checked against the project's own demo-content source of truth (`site/web/app/plugins/section-editor-kit/demo-content/fixtures/starterkit-showcase.json`) and reconfirmed live (`href="#work"` renders again on both sites). `agent-browser close` was run. Docker stacks were brought down after (`make down SITE=free`, `make down SITE=premium`).

## Phase 3 — Qualitative review

**Completeness across all three themes and both dialects.** Independently re-ran the enumeration exactly as prescribed:

```
rg -n 'sek_text|href=|src=|style=' -g '*.blade.php' site/web/app/themes/sage/resources/views/blocks/        -> 22 matches
rg -n 'sek_text|href=|src=|style=' -g '*.blade.php' site/web/app/themes/starterkit/resources/views/blocks/  -> 97 matches
rg -n 'sek_text|href=|src=|style=' -g '*.php'       site/web/app/themes/starterkit-classic/blocks/          -> 97 matches
```

Every code-level match (as opposed to the collapsed docblock-prose / incidental-`esc_html` rows, which the handoff explicitly and correctly notes are grouped) traces to a row in the handoff's sweep table with a disposition. The table uses the pinned header verbatim: `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |`. The `starterkit-classic` tree (13 files) is fully present in the table — this was not silently dropped in favor of the plan's Blade-only named-file list.

**Correct fixes, dialect-aware.** Cross-checked the full `git diff` against every row claiming `fix`:
- All url-in-`href`/`src` sites in Blade now use `esc_url()` (verified via `rg 'href="\{\{'` / `'src="\{\{'` across sage + starterkit — every remaining bare-`{{ }}` href is already wrapped in `esc_url(...)`, none left raw).
- All url-in-`href`/`src` sites in the classic theme were corrected from the `esc_html($url)`/`esc_html(($x)?:($y))` anti-pattern to `esc_url()` (verified via `rg 'esc_html\('` across starterkit-classic — the only remaining `esc_html()` calls are on genuinely non-url/non-color values: CSS-class conditionals, plain labels, computed percentages, dates; every href/src is now `esc_url()`).
- All color-in-`style` sites use `sanitize_hex_color()` in both dialects (sage/kitchen-sink, starterkit/pricing, starterkit-classic/pricing) — confirmed live: an injected non-hex payload renders as an empty declaration (`background-color: ;`), not the injected string.

**Intentional sinks left intact (wpi-6-4 guard).** Every `{!! sek_text(...) !!}` / `<?= sek_text(...) ?>` call in the diff is byte-identical to pre-sweep — only a backstop comment was added around it, never kses/`esc_html`/`wp_kses_post`. Confirmed `helpers.php`'s `sek_text()` (line 85, `site/web/app/plugins/section-editor-kit/includes/helpers.php`) is unchanged — no diff against it. Live browser check confirms the newsletter-shortcode sink and wysiwyg content both still render full, unescaped markup (`<input>`, `<button>` present) on both dialects — the sweep did not reintroduce wpi-6-4.

**@foreach shape confirmation.** For every row classifying a loop/compound variable as safe by shape, the table names a concrete source of truth — `LinkField.tsx` (confirmed `url: string` regardless of `.type`), `RepeaterField.tsx`/`ChildrenField.tsx` (flat-vs-values-nested access), or `SectionDataSanitizer::URL_SUBFIELD_KEYS` (confirmed `url`/`thumbnail` sub-keys of any compound object get `esc_url_raw()` at save time, independently verified by reading `SectionDataSanitizer.php` lines 86 and 322-324). All three referenced React field components exist at the claimed paths (`src/components/fields/LinkField.tsx`, `RepeaterField.tsx`, `ChildrenField.tsx`) and their claimed shapes were spot-checked against source.

**No scope creep.** `git status`/`git diff --stat` confirm only the 31 theme template files (5 sage, 13 starterkit, 13 starterkit-classic) plus this task's own `handoffs/index.yaml` bookkeeping changed. Zero `.ts`/`.tsx`, zero plugin PHP, zero `helpers.php` (in any of the three theme `app/`/`inc/` directories, nor the plugin's), no Playwright spec.

**The two computed-percentage / mailto-scheme `n/a` classifications** (`job-listing.blade.php`/`.php`'s `$leftPct`/`$widthPct` inline style, and the `mailto:` hardcoded-scheme hrefs in `team`/`find-us`) were independently verified as correct: `$leftPct`/`$widthPct` are always `round(max(0, min(...)), 2)` PHP floats with no path for attacker-controlled string content; the `mailto:` prefix is a literal string concatenation, not attacker-controlled scheme.

## Advisory notes (non-blocking, for phase-review awareness)

1. **Generator's own browser verification used `wp eval-file` + `curl`, not `agent-browser`.** The task's `validations` array requires `browser`, and the applicable lesson (`live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4) calls for agent-browser specifically. The generator's handoff explains the substitution (reaching nested field values without driving the admin config-editor UI) and the curl-based check was methodologically sound, but it is a deviation from the prescribed tool. Not blocking here because this evaluator independently ran a true `agent-browser` session against both sites and reproduced identical results (see Phase 2) — the underlying fix is verified through the correct channel regardless of what the generator did internally.
2. **`hero.blade.php`/`hero.php`'s `<style>`-element CSS-injection-adjacent surface** (block-padding `start`/`end` values interpolated into a `padding-block:` CSS declaration) was correctly identified by the generator as outside this sweep's literal grep surface (`<style>` element, not a `style=` attribute) and outside the two named fix patterns. It is a genuine finding worth a follow-up task, but the generator's call to flag-rather-than-fix is consistent with the task's "keep edits surgical" boundary and does not constitute an incomplete sweep against this task's own contract.

## Lessons observed as applied correctly

- `enumerate-then-reconcile-for-completeness-contracts` — re-verified independently; the classic-PHP tree and the `esc_html`-in-href anti-pattern were genuinely surfaced by inventory-independent grep, not assumed from the plan.
- `sweep-table-in-handoff` — table present, pinned header verbatim, foreach loop-vars traced to a named React component or file docblock.
- `test-failures-never-out-of-scope` — both suites genuinely green, no baseline pass-through needed.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — evaluator ran the prescribed tool even though the generator's internal check used a substitute (see advisory note 1).

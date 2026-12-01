# Task Creation Result — ds-2-2

## Task overview

ds-2-2 is the second Phase 2 task. It delivers one reusable documentation primitive: a consistent `Premium` marker with an inline-badge shape (to tag a heading/item) and a block-aside shape (to wrap a premium feature's prose), plus a demo page that exercises both. The docs document premium features in-context and label them uniformly; this task provides that idiom once so the content phases (Defining Sections, Schema Evolution, Reference, and the Global Sections concept page) drop it in rather than each inventing its own badge. It is a standard generator/evaluator/documentation task. It depends on ds-1-1 only and is an independent sibling of ds-2-1 — it delivers the in-content idiom, while ds-2-1 independently uses Starlight's native per-item sidebar badge; the two share no code.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a single-component brief. Astro components (`.astro`) are not React/JSX, so the general.md backbone fits without the React-component template's hook/prop machinery. The recommended approach is a thin wrapper over Starlight's built-in `<Badge>`/`<Aside>` so the marker inherits the ds-1-2 brand skin and Starlight's light/dark handling automatically. The evaluator adapts `evaluator/prompt.md` to a docs-build-only shape with component-specific follow-ups. The documentation step uses `documentation/standard.md`.

## Validations rationale

The validations array is `[docs-build]`, confirmed present in `.context/praxis/config/commands.json`. Root type-check/lint/test/php-test/build/browser tokens are stripped (none cover the isolated docs package); `docs-test` is excluded because a presentational component carries no unit-testable logic. Because the build compiles the component but does not prove it renders, the evaluator adds a rendered-output check (the `Premium` label must appear in the built HTML in both shapes) — a slot mis-wire or missing text would otherwise pass the build silently.

## Prompt design choices

The prompt is optimised around the task's one hard constraint: the marker is a product-tier label only. The generator prompt names the forbidden topics explicitly (build flags/profiles, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, licensing/activation) and gives the generator a self-audit grep; the evaluator makes that same grep the primary High-severity gate. This is a direct application of the spec Requirements, which forbid tier-mechanics exposition in the badge. The Predecessor Output section reflects the live state: the ds-1-2 skin is light-mode-only and the built-in Starlight components already inherit it, so the prompt steers the generator away from hand-rolled colours or a fabricated dark ramp. Sibling independence is called out so the generator does not assume ds-2-1's stub tree exists and does not edit ds-2-1's `astro.config.mjs` sidebar. The demo page is required to sit at a routed slug (no `_`-prefixed segment) and the generator must state whether it survives or is superseded by the ds-9-1 consistency sweep, to avoid leaving a silent orphan.

## Concerns and risks

The dominant risk is tier-mechanics leakage in the badge/aside copy — mitigated by the explicit forbidden-topics list, the generator self-audit grep, and the evaluator's High-severity grep gate. A secondary risk is scope collision with ds-2-1: both tasks touch "Premium" labelling, but they are cleanly separated (ds-2-1 = native sidebar badge in `astro.config.mjs`; ds-2-2 = in-content component under `src/components/`), and the prompt forbids ds-2-2 from editing the sidebar. The demo page could become an orphan in the shipped nav; this is handled by requiring the generator to state its fate and by routing the decision to the ds-9-1 consistency sweep rather than wiring it into the sidebar (which would collide with ds-2-1's file). No prescribed lessons apply. Build-only validation is appropriate for a presentational component; the evaluator's render check compensates for what the build exit code does not exercise.

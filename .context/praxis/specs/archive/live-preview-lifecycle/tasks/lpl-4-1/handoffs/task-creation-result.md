# Task Creation Result — lpl-4-1

## Task overview

lpl-4-1 is Phase 4's single implementation task in the live-preview-lifecycle spec: the
reference `window.sekInit`/`window.sekDestroy` implementation in Sage's `app.js`, an
interactive measuring widget landed as a second top-level root in `kitchen-sink.blade.php`
(deliberately creating the repo's first multi-root section), and the agent-browser road test
that is the spec's named reality check for A1 (multi-root sets), A3 (temp-wrapper measurement
sanity), A6 (double-invocation idempotency via the post-load rider + marker), and A7
(deliberate-unmark fallback + warning, restored byte-identical). The road test is framed as the
deliverable's other half, not as validation ceremony: the spec's "How We'll Learn" section
names this road test as the reality test for the temp-container, lifecycle-ordering, and
measurement assumptions, and lpl-5-1's theme-author guide documents whatever this task proves.
A spec Review Trigger hangs off it — an A3 or A7 challenge must be resolved by the human at
lpl-4-review before Phase 5.

## Template catalogue patterns referenced

The backbone is `generator/general.md`, adapted: vanilla theme JavaScript plus one Blade edit,
net-new reference code — the plan's explicit template call, upheld (no refactor discipline
needed, nothing removed; no React patterns, `app.js` has no JSX/hooks/apiFetch). The
challenge-vs-defect discipline is carried over from the three-outcome family
(lpl-3-2's A8/Outcome-B honesty rules) in lightweight form rather than composing the full
`three-outcome-categorisation-context.md` shape — the assumptions here are four independent
binary verdicts (validated/CHALLENGED per AVL row) rather than one mutually-exclusive A/B/C
outcome decision, so per-row `Verdict:` lines in titled handoff subsections carry the same
honesty contract with less machinery. The evaluator adapts `evaluator/prompt.md` (full-suite +
browser with the Playwright-Dispatch Variant); documentation adapts
`documentation/deviation.md` with mechanical per-row AVL rules following the lpl-3-1
precedent.

## Validations rationale

The array is `[type-check, lint, test, build:free, build:premium, php-test, browser]`,
unchanged from the tasks index and all confirmed present in
`.context/praxis/config/commands.json`. The diff touches only theme files (JS + Blade), so
every TS/PHP gate is expected green — they run anyway because a red gate proves surface
leakage (`test-failures-never-out-of-scope`). `browser` carries three evidence layers: the
generator's ten-leg agent-browser road test (the primary evidence, per
`live-user-reproductions-belong-to-agent-browser-not-playwright` — agent-browser is the
browser-gate and no Playwright is authored in this task), the evaluator's independent
spot-verification of the decisive legs with its own wrap-not-replace instrumentation, and the
sequential re-run of all four value-asserting e2e specs (free/premium kitchen-sink,
mass-migration-admin, spot-check-live-preview) — those specs render their own committed
single-root e2e fixture sections, untouched by this task, so the re-runs are leakage detection
against the final contract; the two-root theme fragment is load-tested only by the
agent-browser road test, and both prompts forbid recording a "Playwright exercised the
multi-root shape" claim. The
load-bearing freshness signal is the THEME bundle: `app.js` compiles through Sage's own Vite
pipeline (verified at task creation: `npm run build` in the theme dir, hashed output under
`public/build/assets/`, pre-task hash `app-l0sNRNKZ.js`, gitignored), so the plugin
`main-*`/`preview-*` chunks are expected NOT to move and the `app-*.js` hash transition is
what the browser evidence stands on.

## Prompt design choices

The prompt is optimised for three things. First, contract fidelity to what Phase 3 actually
shipped: the Predecessor Output section quotes the as-built lifecycle semantics from lpl-3-1's
iter-2 handoff (temp-wrapper container on both sides, unconditional CustomEvents,
destroys→inserts→inits→reorder ordering, post-load once per mutated batch, reorder
zero-lifecycle) plus two facts that would otherwise burn iterations: the Phase 3 review's L3
empty-container obligation (the reference `sekInit` MUST no-op on containers with no expected
roots — a High finding if absent) and the iter-2 dirty-tracking consequence (identical
re-saves produce no fragment update, so every road-test edit must change a real value). Step 0
forces runtime re-reads and points explicitly at `generator-result-1.md`'s "Shipped lifecycle
semantics" subsection (iter-2's handoff is a delta-only file with no lifecycle subsection) so
the handoffs stay authoritative. Second, pre-pinned road-test mechanics where discovery would
burn browser cycles: a no-save discipline governing the entire road test (all edits are
client-only editor state — the preview POSTs carry live values — so `_sek_data` stays
byte-untouched and restoration reduces to a verification read), wrap-don't-replace
instrumentation (the hooks are now real theme functions in the iframe realm — Phase 3's stub
pattern would destroy the thing under test), the dnd-kit manual mouse sequence for reorder,
docker-db-query fallbacks for fixture-state capture, fixture discovery by property with page 5
pre-named as candidate (and its Field Showcase render issue pre-named as not-a-regression),
the A6 branch decided by `typeof w.jQuery` INSIDE the iframe realm with an honest
repeated-init fallback when the rider is structurally inert, the screenshot-directory fallback
(agent-browser's own tmp dir → copy into the task folder), and the runtime-only injected-style
approach for the sibling-selector CSS check (no file changes). Third, handoff quality as the
Phase 4/5 contract: the output format requires one titled subsection per assumption row with
an explicit `Verdict:` line, because lpl-4-review's Review-Trigger decision and the
documentation step's mechanical AVL rules consume those subsections by title, and lpl-5-1's
guide documents the reference implementation from the as-built subsection.

## Concerns and risks

Four worth naming. First, the theme-bundle-to-preview chain is this task's biggest unknown:
the road test assumes the preview iframe loads the theme's built `app.js` (the preview is a
byte-faithful page render), but if the Docker site serves a stale or differently-enqueued
theme bundle, instrumentation finds `w.sekInit` undefined — the prompt makes that a hard STOP
with the freshness proof as the diagnostic, but a Vite-manifest/enqueue subtlety could still
cost an iteration. Second, A6's evidence quality depends on whether the preview page loads
jQuery at all; the prompt pre-names two honest fallback variants (manual trigger, repeated
init) rather than letting the generator improvise, but the Confirmed-vs-Refined call on a
fallback variant lands with the documentation step and review. Third, the second-root
kitchen-sink change makes a shipped template multi-root for everyone downstream — and the
Playwright layer structurally cannot see it (the four specs render committed single-root e2e
fixtures), so the multi-root regression net is the agent-browser road test alone until a
downstream task adds synthetic multi-root coverage; the prompts keep that evidence boundary
honest rather than papering over it. Fourth,
the ten-leg road test is long for a single generator session; the legs are ordered so the
expensive setup (login, instrumentation, section-add) amortises, but an early A3 challenge
could tempt evidence-shading on later legs — the challenge-is-pass-eligible framing plus the
evaluator's independent spot-verification are the guards.

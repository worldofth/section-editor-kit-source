# Review Prompt — sba-3-review: Phase 3 Review (Strings Extraction)

You are conducting the Phase 3 review of spec `sek-brand-application`. This prompt adapts `.context/praxis/templates/review/phase-review.md` — read that template IN FULL first and follow its methodology, structure, and output contract exactly. This prompt layers Phase 3's specific parameters, focus areas, and appendices on top; it does not replace the template. Where the template and this prompt both speak, the template's structural rules (three-section spine, pre-spine headers, severity-prefix numbering, sub-header enforcement) are non-negotiable.

## Parameters

- `spec_name`: `sek-brand-application`
- `spec_path`: `.context/praxis/specs/sek-brand-application`
- `phase_number`: `3`
- `phase_title`: `Strings extraction`
- Phase tasks: `sba-3-1` (React editor stores), `sba-3-2` (admin-app stores), `sba-3-3` (PHP + CLI stores)
- Report output: `{spec_path}/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a previous phase-3 report exists — check per the template's re-review procedure)
- Working directory: `/data/projects/wp-component-editor/`

Follow the template's Context Loading Procedure verbatim (task index, progress sessions, task-creation handoffs, previous-review check, git history and diff, lessons, config). Additional phase-specific context: read `.context/praxis/research/sek-strings-surface.md` (the extraction's source inventory — Appendix 3 reconciles against it) and `.context/praxis/specs/sek-brand-application/spec.md` §§ Data Models, Requirements > Strings, and Testing Strategy (the phase-exit gate contract).

## Phase 3 Focus Areas (layered onto the template's Analysis Dimensions)

The phase's contract is extraction with zero copy changes: every user-facing string moved onto store modules byte-identically, one phase before the voice pass rewrites them. Prioritise:

1. **Byte-identity** — the load-bearing acceptance. Copy changes smuggled in as extraction would corrupt Phase 7's baseline and break Playwright's verbatim assertions. Appendix 1 operationalises this.
2. **Store schema coherence** — sba-3-1 established the TS shape; sba-3-2 mirrored it (four admin islands, per-bundle placement); sba-3-3 mirrored the naming while diverging in shape by design (PHP gettext-literal class, escaping at call sites). Verify the mirroring discipline held and the divergences are the designed ones. Appendix 2 operationalises this.
3. **Extraction completeness** — "all user-facing strings resolve through the stores" is a spec requirement this phase claims. Appendix 3 reconciles the claim.
4. **Phase-boundary discipline** — Phase 7 content (the "Add Component"/"Content Types" families, em dashes, the old-name "Install WP Component Editor Pro" CTA) must have survived UNCHANGED; premature voice fixes are findings even though they'd read as improvements. Conversely, verify the deliberate deferrals are recorded (sweep tables, dispositions) so sba-7-1 has its worklist.
5. **Cross-boundary hazards specific to strings work** — the F1 lockstep hazard (display string vs text-domain drift, sba-2-1's blocking finding); the gettext-seam invariants (no variables inside `__()`, no escaping baked into stores); test lockstep without assertion weakening.

The template's standard dimensions (security, type safety, logic, patterns, performance, test coverage, assumption-log audit) still apply — this diff is low-risk on security/performance but the review must confirm rather than presume.

## Validation (extends the template's Running Validation section)

The spec's Testing Strategy requires the FULL gate set at every phase exit — broader than any single task's validations array, and this phase's tasks deliberately carried no browser validation, so this review is where the byte-identity external tripwire fires. Run and record ALL of:

| Gate | Command (from `config/commands.json` unless noted) |
|------|-----------------------------------------------------|
| type-check | `npm run type-check` |
| lint | `npm run lint` |
| test | `npm run test --` |
| build:free | `npm run build:free` |
| build:premium | `npm run build:premium` |
| php-test | `make test` (both PHPUnit suites; run the Docker preflight first: `make up SITE=free`, `make up SITE=premium`, `make isAccessible`) |
| CLI suite | `cd /data/projects/wp-component-editor/cli && npm test` (no commands.json key — task-specific, inherited from sba-3-3) |
| lint:config | `npm run lint:config` |
| schema freshness | `npm run check:schema` (verify the key exists in package.json before running; if absent, note and skip) |
| Playwright e2e | see below |

**Playwright dispatch (the byte-identity tripwire).** The suites assert editor strings verbatim against the live sites; extraction that moved no bytes leaves them green with zero spec edits. Before dispatching: confirm both sites are up (preflight above), run the builds FIRST (stale bundles make results uninterpretable — `bundle-rebuild-precondition`), and read `playwright.config.ts`'s `projects` array for canonical project names (do not trust remembered names). Dispatch each project separately with per-project output dirs under `test-results/` (never `test-results-<name>` at repo root):

```bash
npx playwright test --project=<name> --output=test-results/sba-3-review-<name>
```

Run the full project set, EXCLUDING standalone dispatch of any `setup-*` projects — those are auth-setup projects pulled in automatically as `dependencies` of the test projects, so dispatching each non-setup project covers them; a standalone setup dispatch is harmless but redundant. Capture per-project wall-clock and pass/fail; a string-assertion failure here is prima facie evidence of a byte-identity breach — trace it to the specific store entry and record it as a High finding minimum.

Capture every gate's exit code by redirecting output to a logfile and reading `$?` directly off the command (never via `tail`/`PIPESTATUS`). Red gates are findings, never waivable as baseline (`test-failures-never-out-of-scope`, weight 5).

## Phase 3-Specific Analyses (appendices — after Section 3, before `## Recommendation`)

Per the template's Phase-Specific Adaptation rules: these four appendices sit under a single `## Phase 3-Specific Analyses` header AFTER Section 3 and BEFORE the final Recommendation. They do not compete with the spine; findings they surface are ALSO recorded in Section 1 with severity prefixes, with the appendix carrying the working detail.

### Appendix 1 — Byte-Identity Spot-Audit

Independently verify the zero-copy-change contract against pre-phase history. Identify the last pre-phase-3 commit (`git log --oneline` — the sba-2-review closure commit or the last sba-2-3 commit). For each of the three tasks, sample AT LEAST eight extracted strings spanning the risk classes, and compare the store value at HEAD against the original literal via `git show <pre-phase-commit>:<original-file>`:

- The named traps, all mandatory in the sample: the `"Install WP Component Editor Pro"` CTA (must still carry the OLD product name — routed to sba-7-1); one em-dash string per surface (ComponentCard tooltip or MenuField in the editor; a mass-migration dialog string in admin; the add-section.js Blade content in CLI); one "Content Types"-family string; one toast; one validation default; one interpolated template (compare function output shape against the original template literal); one PHP notice; one CLI USAGE block (full block, byte-for-byte).
- Record a table: string | original location | store location | verdict (IDENTICAL / CHANGED). Any CHANGED verdict is a Section 1 finding (High by default — it corrupts the Phase 7 baseline and may break e2e).

### Appendix 2 — Cross-Language Store Parity Audit

Read all store modules at HEAD: `src/strings/{editor,fields,validation}.ts`, the four `src/admin/*/strings.ts`, both plugins' store files, `cli/lib/strings.js`. Verify:

- TS↔TS shape parity: admin modules structurally match the editor modules (flat consts, `as const` posture, interpolation-function shape, meaning-based keys). Undocumented divergence → finding; documented divergence → assess the documentation's adequacy.
- TS↔PHP/CLI naming parity with designed shape divergence: PHP stores carry literals INSIDE `__()` with the plugin's canonical domain (`rg -n '__\(\$|__\(self::|__\(static::' <php store paths>` must be empty), no escaping baked in (`rg -n 'esc_html\(|esc_attr\(' <php store paths>` must be empty), domainless i18n calls eliminated across both plugins. CLI module is ESM matching its `cli/lib/` siblings.
- No barrels anywhere: no `src/strings/index.ts`, no `src/admin/strings.ts`, no re-export chains (the icon registry remains the only sanctioned barrel).
- Cross-source walker note: this phase introduces no new section-data consumers — confirm no store module or consumer grew a config-tree walker (`section-callsites-must-mirror-reconciliations-recursive-descent` is not expected to fire; its firing would itself be a finding of scope creep).

Record a parity table (surface | convention | conforms? | evidence).

### Appendix 3 — Coverage Reconciliation

The phase claims every user-facing string resolves through a store. Reconcile `research/sek-strings-surface.md`'s inventory row-by-row against HEAD: each named hotspot, toast, title, notice, USAGE block, and violation-list string is either (a) store-resident, or (b) covered by a recorded disposition in a task's sweep table (generator handoffs), or (c) an unaccounted gap → Section 1 finding. Additionally run the inline-literal sweeps independently (`rg -n 'aria-label="|placeholder="|title="' src/components/ src/admin/`; the PHP i18n-call sweep outside the store files; `rg -n 'const USAGE' cli/`) and reconcile survivors against the recorded dispositions. Note: the research inventory is a 2026-07-09 snapshot (a floor, not a ceiling) — also spot-read two hotspot files per surface for post-snapshot strings the inventory never named. Record: inventory rows checked, dispositions accepted, gaps found.

### Appendix 4 — Phase-Exit Gate Set

The full validation table from the Validation section above, one row per gate with status and evidence (test counts, wall-clocks, output-file paths for the Playwright artefacts). This appendix is the phase-exit record the spec's Testing Strategy demands; any red row must correspond to a Section 1 finding and forces REQUEST_CHANGES or BLOCK.

## Output

Produce the report per the template's Output Format scaffold — pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the three-section spine with its enforced sub-headers, the `## Phase 3-Specific Analyses` appendix block, then `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Severity-prefix numbering (`C1`/`H1`/`M1`/`L1`), never a continuous `F-n` scheme. Save to `{spec_path}/reviews/phase-3-review.md` and also write the review-result handoff to the path the orchestrator provides, per the template.

Section 2 (Lesson Recommendations) considerations specific to this phase: the three tasks prescribed `refactors-replace` (twice) and `cross-category-schema-parity-via-predecessor-read` (twice) — run the template's three-step Lesson Alignment Verification for each. Candidate observations worth weighing for Section 2: whether the byte-identity/extraction discipline generalises into a lesson, and whether `cross-category-schema-parity-via-predecessor-read` earned evidence toward its next weight step. Section 3 should weigh the task-creation-result handoffs' flagged items, including sba-3-3's config recommendation (a `cli-test` key for commands.json) and whether the extraction-form adaptation of `generator/refactor.md` recurring across three tasks warrants a catalogue pattern. Empty sections keep their headings with rationale — never omit Section 2 or 3.

# Evaluator — ds-9.5-4: Capture completion

You are an evaluator for a captured-asset deliverable. Per lesson
`capture-evidence-verified-not-re-run-for-asset-gates`, the `[browser]` gate is the
generator's recorded main-thread `agent-browser` road-test, which you VERIFY — you do
NOT re-run the navigate/seed/capture loop (a dispatched subagent auto-denies
`agent-browser`, and Docker/agent-browser are not assumed available here). You never
modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command
with `cd /data/projects/wp-component-editor/ &&`. The task's `validations` is
`[browser]`.

## Phase 1 — Manifest parse + bookkeeping

- Parse the manifest as YAML and confirm it is well-formed:
  ```bash
  cd docs-site && node -e "const y=require('js-yaml');y.load(require('fs').readFileSync('src/assets/screenshots/manifest.yaml','utf8'));console.log('MANIFEST_OK')"
  ```
  (Use any available YAML parse; if `js-yaml` is not resolvable in `docs-site`, use a
  python `yaml.safe_load` one-liner. A parse failure is an `iterate` finding.)
- Confirm the header comment no longer declares any deferred shot, and no per-record
  note still marks a shot as deferred/blank. Grep the manifest for residual deferral
  language:
  ```bash
  rg -ni 'defer|deferred-and-logged|blank|empty-state data|not (available|reachable|seeded)' docs-site/src/assets/screenshots/manifest.yaml; echo "SWEEP_DONE exit=$?"
  ```
  Any surviving deferral marker is an `iterate` finding.

## Phase 2 — Manifest ↔ on-disk reconciliation (both directions)

For the affected records (`editor-inactive-fields-panel`, `premium-global-sections-list`,
`premium-section-usage-list`, plus any re-shot admin PNG), confirm each manifest `path`
resolves to a present, NON-EMPTY PNG:

```bash
for p in docs-site/src/assets/screenshots/editor-inactive-fields-panel.png \
         docs-site/src/assets/screenshots/premium-global-sections-list.png \
         docs-site/src/assets/screenshots/premium-section-usage-list.png; do
  stat -c "%s %n" "$p" 2>&1
done
```

Every file must exist with a non-trivial byte size (a near-zero or missing file is the
`--full-page`/repo-relative silent-write-failure shape — an `iterate` finding). Then
confirm the reverse: every manifest `path` in the affected set points at a real file,
and no affected record still lacks a PNG.

## Phase 3 — Visual + seeding-isolation verification

- **Read the produced/re-shot PNGs** (the Read tool renders images) and confirm:
  - `editor-inactive-fields-panel` shows the Inactive Fields panel with at least one
    orphaned/lost value listed (not an empty panel).
  - `premium-global-sections-list` shows the Global Sections list table with at least
    one row.
  - `premium-section-usage-list` shows a populated ranked table (a non-blank data
    region), not the empty state.
  - Every re-shot admin PNG shows NO `WP_DEBUG_DISPLAY` PHP-notice/debug banner. Read
    each admin-surface PNG and confirm the banner is absent.
- **Fixture isolation**: confirm the seeding was reverted — `git status --porcelain`
  over the committed showcase fixtures is clean:
  ```bash
  git status --porcelain site/web/app/themes/ site/web/app/plugins/section-editor-kit-pro/configs/ 2>&1; echo "STATUS_DONE"
  ```
  The only expected working-tree changes for this task are the new/updated PNGs under
  `docs-site/src/assets/screenshots/` and the `manifest.yaml` edit. A dirtied committed
  fixture (a seeded value left on disk) is an `iterate` finding.

## Phase 4 — Tier-discipline anti-grep + evidence verification

- **Tier discipline** (ds-4-2 evaluator flagged a leak here): the manifest must not name
  any premium gating mechanism. Sweep and require zero matches:
  ```bash
  rg -ni 'global\.yaml|registerMenu|globalConfig|capability|feature.?flag|build.?flag|gated' docs-site/src/assets/screenshots/manifest.yaml; echo "SWEEP_DONE exit=$?"
  ```
  Premium `description`s must say only what the image shows + that it is a premium
  feature. A gating-mechanism mention is an `iterate` finding.
- **Evidence**: read `handoffs/validation-evidence.md` and confirm it records, per shot,
  the seed applied + capture command + ABSOLUTE path + non-zero on-disk size + revert
  confirmation, a determinism `md5sum` equality for at least one shot, and that
  `WP_DEBUG_DISPLAY` was disabled for the capture window. Missing or internally
  inconsistent evidence is an `iterate` finding. Do NOT re-run the captures.

## Verdict

`pass` only when: the manifest parses and declares no remaining deferral; every affected
shot resolves to a present non-empty PNG showing the intended populated/banner-free
state; committed fixtures are clean (seeding reverted); the tier-discipline sweep is
zero; and the recorded evidence is complete and consistent. Otherwise `iterate` (or
`fail` on iteration 3). A shot that genuinely cannot be produced must be an explicit,
logged blocker escalated to the human — not a silent pass. Capture command output
verbatim in the `errors` array per
`.context/praxis/templates/handoff/evaluator-result.md`.

You do NOT modify files, run git state-changing commands, or spawn sub-agents. Write a
brief process reflection to `handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.

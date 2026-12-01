# Task Creation Result — rsh-5-1

## Task overview

- **ID**: rsh-5-1
- **Title**: CSRF confirmation table on admin_post handlers + readme host/edge DoS-responsibility docs
- **Phase**: 5 (CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene)
- **What it accomplishes**: Confirms — with an auditable per-handler evidence table — that the free plugin's non-REST `admin_post`/admin-action handlers each verify a nonce and a capability (they already do; this is a confirmation, not a fix), and documents in the free-plugin `readme.txt` that network-level DoS is a host/edge (WAF/CDN) responsibility, naming the `sek_migrations_sweep_chunk_size` operator-tuning filter with its `[1, 200]` clamp. Optionally normalizes the direct `$_POST` nonce reads (three, not two — see the design note below) to the unslash+sanitize idiom the sibling handlers use. Depends on rsh-2-2 (passed) and rsh-3-2 (passed). Server-only (A5).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator**: `templates/generator/general.md`, **adapted** to Mode-B (empty `context[]` + annotated runtime-read list). All touched files are cited by structural marker (handler method name, nonce action string, capability call) with advisory line numbers; readme.txt is read live (canonical short project file — static-context-declined pattern).
- **Evaluator**: `templates/evaluator/prompt.md`, **adapted** — stripped `type-check`/`lint`/`build` (A5, no TS) and `browser` (confirmation + prose, no UI flow). Retained `php-test` (both suites) as a non-regression gate for the at-most-cosmetic `$_POST` normalization. Qualitative review tuned to evidence-table completeness (independent enumeration surfacing the un-planned fifth handler), readme filter-doc accuracy, and normalization-preserves-semantics. `{working-directory}` substituted with the literal absolute path.
- **Documentation**: `templates/documentation/standard.md` — well-specified confirmation table + targeted readme addition against named handlers; not exploratory.

## Predecessor output incorporated (rsh-3-2)

The generator prompt carries a Predecessor Output section stating the exact operator-tuning filter rsh-3-2 built (verified against current pro source): filter `sek_migrations_sweep_chunk_size`, applied by `SEKPro\RestController::migrationsSweepChunkSize()`, default `100` (`MIGRATIONS_SWEEP_CHUNK_SIZE`), clamp `[1, 200]` (`MIGRATIONS_SWEEP_MAX_BATCH`). rsh-3-2 added the filter but no readme documentation for it (grep-confirmed absent from both readmes) — so documenting it here is unambiguously open work and closes the rsh-3-review L3 coordination note. The prompt instructs the generator to re-verify the filter string/default/clamp against live source before writing the readme prose (do not trust the briefing snapshot alone).

## Validations rationale

- **`[php-test]`** — the only possible code change (a cosmetic `$_POST` nonce-read normalization in two free-plugin handlers) is production PHP; `make test` runs as a non-regression gate across both suites. Confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`).
- **No `type-check`/`lint`/`build`** — zero TypeScript touched (A5).
- **No `browser`** — the deliverable is a confirmation table + a readme section; there is no user-facing UI flow to drive. Phase 6 owns the end-to-end role matrix. No new PHPUnit test is required (the existing handler tests already exercise the nonce paths; the normalization is read-hygiene only).

## Prompt design choices

- **The CSRF sweep is framed as an independent enumeration, not a transcription.** The plan named four `admin_post` handlers; live source shows a fifth, un-planned GET-nonce delete-config action at `AdminPages.php:~1094`. The prompt directs the generator to sweep the handler surface (`admin_post_`, `admin_action_`, `wp_verify_nonce`, `check_admin_referer`) and reconcile every hit to a disposition, applying `enumerate-then-reconcile-for-completeness-contracts` to the handler surface (the plan's four are a floor, not a ceiling). The evaluator independently re-runs the sweep and flags omission of the fifth handler as a completeness finding.
- **The evidence table is the load-bearing deliverable** (lesson `sweep-table-in-handoff`, weight 3) — it lives in the generator-result handoff and makes CSRF coverage auditable by structure rather than by careful prose reading.
- **The readme section closes a specific open coordination note** (rsh-3-review L3). The prompt requires the exact filter name, default, and clamp, verified against live pro source; the documentation step is told to emit the closure as a greppable closed-token line if this spec carries coordination notes as tokens (the durable-greppable half of the enumerate-then-reconcile contract).
- **The code change is genuinely optional.** The prompt frames the `$_POST` normalization as hygiene matching the sibling `DemoContentHandler` idiom, with an explicit instruction to skip and record the rationale if it risks any behavioural change — the nonce action strings and verification semantics must be byte-identical after.
- **The normalization surface is three reads, not two (phase-review L1 fix).** The plan named only `ConfigFormHandler::handleSubmission` (~24) and `AdminPages::handleCreateConfig` (~912); `PostMeta::save` (~36) reads `$_POST['sek_data_nonce']` directly and un-normalized as well. Both Step 1 (the PostMeta read line) and Step 4 (the normalization list) now name it as a third candidate and tell the generator not to treat the count as fixed — whatever the sweep surfaces as an un-normalized nonce read is a candidate. This keeps the task's own "inventory is a floor, not a ceiling" ethos consistent with its optional-normalization scope.

## Dependency-graph correction (phase-review M1 fix)

The task originally declared `dependencies: [rsh-2-2]`. But the load-bearing readme deliverable documents rsh-3-2's `sek_migrations_sweep_chunk_size` filter and closes the rsh-3-review L3 coordination note about rsh-3-2's work — so `rsh-3-2` is now added to the dependency array (`[rsh-2-2, rsh-3-2]`), encoding the edge the deliverable actually needs. The generator prompt's Predecessor Output section states this explicitly. The prompt's live-re-read-the-filter-source instruction remains as the backstop regardless.
- **Context files: none.** All sources are read live at runtime (Mode-B). readme.txt is short and canonical; the handlers are relocated by structural marker.

## Predecessor deviations (from rsh-3-2, incorporated into the prompt)

rsh-3-2 landed Outcome B: the migration sweeps process internally in bounded chunks; the single-request wire contract is byte-identical when the optional `offset`/`batch_size` params are absent (they deliberately omit the `default` key so absence is distinguishable from a supplied value). This is relevant to rsh-5-1 only in that the readme's "bound per-request work, not throttle" framing must describe the *internal* chunking accurately — the client contract did not change. The filter is the operator knob over that internal chunk size. No deviation of rsh-3-2's affects the CSRF surface.

## Concerns and risks

- **Confirmation, not fix — low blast radius.** The expected outcome is that every handler is `covered`; the deliverable's value is the auditability, not a discovered gap. If the sweep *does* surface a genuinely un-nonced state-changing handler, that becomes a real fix and should be surfaced prominently (the prompt and evaluator both call for `GAP` disposition with specifics).
- **Readme-target ambiguity.** The plan places the DoS docs in the free-plugin `readme.txt`; the filter itself lives in the pro plugin. The prompt resolves this to the free-plugin readme per the plan's Phase 5 file list, and tells the generator to confirm the target. A reviewer may prefer the pro readme or both — flagged for the phase review to weigh.
- **Optional-change ambiguity for the evaluator.** Because the `$_POST` normalization is optional, the evaluator is told that a skip (with rationale) is pass-eligible and that no new test is required — this prevents a spurious `iterate` for "missing test coverage" on a cosmetic change.

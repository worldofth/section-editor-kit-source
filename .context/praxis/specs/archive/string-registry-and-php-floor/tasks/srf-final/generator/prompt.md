# Generator — srf-final: Spec Completion (remove from active, add to completed)

You are a generator implementing a trivial closure-bookkeeping task: migrate the `string-registry-and-php-floor` spec's index entry from the active-specs index to the completed-specs index. This is a two-file YAML edit and nothing else. There is no source, no diagram, and no spec-prose work.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What to do

Two surgical edits, in this order.

### Edit 1 — remove ONLY the `string-registry-and-php-floor` entry from `.context/praxis/specs/active.yaml`

Read `.context/praxis/specs/active.yaml` live first (do not assume its contents from this prompt — a predecessor may have touched it).

**CRITICAL — this file holds MORE THAN ONE spec entry.** At authoring time `active.yaml` contains two entries: `rest-security-hardening` (first) and `string-registry-and-php-floor` (second/last). You remove ONLY the `string-registry-and-php-floor` list item. The `rest-security-hardening` entry MUST survive intact. The result is a `specs:` list with exactly one remaining entry — it is **NOT** `specs: []`. (Do not carry over the `ffr-final` precedent's `specs: []` outcome — that was correct only because `frontend-flow-restructure` was the last active spec; here a second spec remains active.)

Remove the entire `- name: string-registry-and-php-floor` list item — the `- name:` line and every indented line beneath it (its `path`, `status`, and the full folded `summary: >-` block) through to just before the next top-level construct or end of file. Preserve the file's leading comment block verbatim and preserve the `rest-security-hardening` entry exactly as it stands.

The current shape of the entry to remove (verify against the live file; the summary wrapping may differ slightly):

```yaml
  - name: string-registry-and-php-floor
    path: .context/praxis/specs/string-registry-and-php-floor/
    status: draft
    summary: >-
      Reshape the Strings (108 free + 28 pro) and DocsLinks (15) registries from
      one-static-method-per-value into keyed arrays behind a single variadic
      strict getter (loud on unknown key), with the parameterized/plural minority
      as closures and role-based key renaming governed by a naming convention.
      Array-plus-closure shape proven make-pot extraction-safe (incl. _n plurals)
      and lazy-eval-safe under WP 6.7's _doing_it_wrong enforcement. Rides with an
      independent must-fix: declare Requires PHP 8.2 + Requires at least 6.7 in
      both plugin headers + net-new readme.txt, closing the latent "7.4 activates
      and fatals" gap. Guarded by a byte-identical .pot before/after diff plus
      value/render tests; both PHPUnit suites run by default. 6 phases.
```

If the live file's block does not byte-match the shape above (wrapping differs, `status` changed, an extra blank line), reconcile by structural marker: locate the `- name: string-registry-and-php-floor` list item and remove exactly that item, leaving `rest-security-hardening` and the header comments untouched. After the edit, the file must still be valid YAML: a `specs:` key whose value is a sequence containing the single `rest-security-hardening` entry.

### Edit 2 — append the completed entry to `.context/praxis/specs/completed.yaml`

Read `.context/praxis/specs/completed.yaml` live first. It is a flat top-level list of completed-spec entries (each a `- name: ... / path: ... / status: completed / completed: ... / summary: >- ...` block). Read the last lines of the file to find the final current entry. Append the new entry below it, after the final line, matching the sibling entries' shape and indentation exactly (two-space list indent, `>-` folded summary), separated from the previous entry by a single blank line consistent with the spacing between existing entries:

```yaml
- name: string-registry-and-php-floor
  path: .context/praxis/specs/string-registry-and-php-floor
  status: completed
  completed: 2026-09-24
  summary: >-
    Six-phase reshape of the two user-facing-string registries from a
    method-per-value class into a keyed array behind one variadic strict getter,
    plus a rider PHP 8.2 / WP 6.7 compatibility floor. The transformation was
    applied at two scales: Strings (108 free + 28 pro entries, i18n-constrained)
    and DocsLinks (15 entries, no i18n) each moved from a public-static-function
    per value to per-domain grouped array methods retrieved through
    Strings::get('key', ...$args) / DocsLinks::get('key', ...$args) via a shared
    ArrayRegistry strict-getter trait that throws under WP_DEBUG and logs
    otherwise on an unknown key (never silent-empty into the 93 escaped-echo call
    sites). Constant entries are stored as 'roleKey' => __('literal', DOMAIN);
    the parameterized sprintf(__()) family and the _n() plural family are stored
    as closures whose bodies keep the gettext literal inline, so make-pot still
    extracts them and evaluation still defers past init (WP 6.7's _doing_it_wrong
    enforcement). Keys were renamed to flat camelCase role names governed by a
    naming-convention artefact (global key uniqueness), with a rename ledger per
    plugin; the class names Strings and DocsLinks were retained.

    Phase 1 declared the compatibility floor — Requires PHP: 8.2 and Requires at
    least: 6.7 in both plugin main files, net-new readme.txt for both plugins
    (Stable tag free 1.1.0 / pro 1.0.0), and reconciled the stale free Version
    header against SEK_VERSION, closing the latent "7.4 activates and fatals"
    gap. Phase 2 built the shared ArrayRegistry strict-getter trait, authored the
    make-pot script and committed the first .pot baseline for both domains, and
    wrote the role-key naming-convention doc. Phase 3 converted DocsLinks (the
    small no-i18n pattern-setter, fieldTypeAnchor as a closure entry). Phase 4
    reshaped the free Strings (largest slice; certified A4 — 108-key global
    uniqueness). Phase 5 mirrored the transformation for the pro plugin
    (section-editor-kit-pro domain, including the versionGuardNotice closure).
    Phase 6 added a check-pot freshness guard (regenerate-to-temp + fail-on-drift
    through make-pot's own bin/generate-pot.sh recipe), confirmed the default
    test gate runs both PHPUnit suites unconditionally (premium under the default
    SITE, no pro phpunit.xml), and added targeted output-text coverage for the
    permission/notice/error message family.

    Two guards protected the reshape: the .pot msgid/msgid_plural SET before/after
    the whole Phases 3-5 reshape stayed net-zero against the Phase 2 baseline (the
    reshape relocates literals, churning #: source-location lines, but changed no
    extracted literal), and both PHPUnit suites stayed green at every phase gate,
    with the strict getter as a runtime third layer. The spec ran within its
    deviation budget (3 counted deviations across srf-2-2 make-pot flags and
    srf-4-3 completeness-sweep test coverage). One i18n-polish coordination note
    (make-pot audit warnings — missing translators comments and unordered
    placeholders) was consolidated open and handed off to a future out-of-spec
    i18n-polish task, since its byte-changing fix would desync the guarded .pot
    baseline. The full-spec review (srf-review-full) preceded closure and closed
    AVL row A5. Spec folder retained at
    .context/praxis/specs/string-registry-and-php-floor (physical archive move to
    archive/ deferred as separate housekeeping).
```

Before appending, confirm the file ends cleanly (read its last lines) so the new entry is separated from the previous entry by a single blank line, consistent with the spacing between existing entries. You may lightly refine the summary wording for accuracy against the shipped work if you spot a discrepancy while reading spec.md, but keep it faithful and in the sibling `>-` folded style — do not expand its scope.

## How to work

Follow `.context/praxis/templates/generator/general.md` — in particular, read each YAML file with the Read tool before editing it (a `cat` in Bash does not satisfy the Edit read precondition), prefer surgical Edit calls over Write, and keep the change minimal (these two edits and nothing else). Do not remove the spec folder, do not run `git mv`, do not touch spec.md, the diagrams, the plugins, or any registry file — the physical archive move to `archive/` is deliberately a separate post-closure housekeeping step per this task's Option-1 scoping.

`grep` is aliased to `rp` in this shell — use the Grep tool or `rg` directly, never `grep`.

## Boundaries

You do not run tests or validation checks — a separate evaluator handles that (this task has `validations: []`). You do not write progress entries or update task status — a separate documentation agent handles that, and it (not you) is what marks the spec's terminal task complete. You do not run git staging or commit commands — the orchestrator commits after all agents finish. You do not spawn sub-agents.

The task's `lessons` array is empty — state that explicitly in your handoff's "Lessons applied" section rather than opening with a mismatched "No lessons were prescribed" against a non-empty array.

## Output

Return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented (the two YAML edits), files changed (`active.yaml` — `string-registry-and-php-floor` entry removed, `rest-security-hardening` retained; `completed.yaml` — entry appended, with a one-line description of each), deviations (expected: none — this is a mechanical migration), and lessons applied (the array is empty). After completing the edits, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

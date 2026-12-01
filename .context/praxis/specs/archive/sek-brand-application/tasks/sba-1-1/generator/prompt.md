# Generator — sba-1-1: Author the rename ledger (target-name mapping table, live-grep verified)

You are a generator working in the **auditor shape**: your deliverable is a single named markdown document and you modify nothing else. Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted there.

This is Phase 1 of the `sek-brand-application` spec. The product currently runs under three legacy identity strata — `wce`/`WCE`, `wpce`/`WPCE`, and the `cf-` mount-class fossil — and Phase 2 renames all of them to the single `sek` identity. Your ledger is the **authorisation contract** for that rename: every distinct identifier form mapped old → new, verified against live greps, flagged for cross-boundary hazards, and assigned to one of the three Phase 2 execution tasks. Nothing gets renamed in Phase 2 unless a ledger row authorises it, so a missed form here becomes a missed rename there.

## What you produce

Exactly one file: `.context/praxis/specs/sek-brand-application/rename-ledger.md`.

Its required shape is defined in `generator/deliverable-structure.md` in your task folder (provided as static context). Follow that shape — it overrides the audit template's default deliverable structure.

## The no-rename discipline

**You MUST NOT begin the rename.** Not one identifier, not one comment, not one "obvious quick fix". Every temptation to correct a stale string, patch a config, or rename a variable while you are in the file must be refused — the rename is Phase 2's scope, executed against this ledger under full validation gates. If you rename anything now, it happens outside the authorisation contract and outside the gates.

The only file you create or modify is the deliverable (plus your handoff artifacts under the task folder). `git status` showing anything else at handoff is a task failure. Throw-away scratch files go under `/tmp/` only.

## Runtime-read list (read these at session start)

Beyond the static context file, read these live files. Locate content by identifier and section heading, not by any line number quoted below — snapshot references drift.

- `.context/praxis/research/sek-rename-surface-inventory.md` — the raw inventory you are expanding. Every identifier form it names must end up covered by at least one ledger row (or an explicit exclusion entry). Its counts are a 2026-07-09 snapshot: re-verify everything with live greps, do not copy counts forward.
- `.context/praxis/specs/sek-brand-application/spec.md` — read `## Decisions Register` (item 2 is the authoritative target-name scheme — targets are DECIDED, you do not invent them), `## Data Models` (the ledger row columns and their enums), and the excluded-paths list in the Problem Statement / research inventory.
- `.context/praxis/specs/sek-brand-application/project-plan.md` — Phase 1's task description (your own brief, including the dev-domain rows and gotchas) and Phase 2's three task descriptions (sba-2-1 runtime identity, sba-2-2 infrastructure/e2e, sba-2-3 docs prose) — these define the row-assignment boundaries. Two details of the plan are explicitly superseded by this prompt: the second Phase 1 gotcha's location claim about the third-party `cf-` classes (see the yoast entry below and step 5) and the headline-count command's glob set (step 8).
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — the proven coverage-table artefact shape you are mirroring (frontmatter conventions, column glossary discipline, per-row status).
- `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` — the free↔pro handshake file. Read it in full before writing the handshake atomic-change group: the custom header fields, the version guard duplicated by design at two priorities, and the explanatory comment block are all rows or hazard notes.
- `src/integrations/yoast/index.ts` — read this as a mount-class RENAME CONSUMER, not as a keep-forever source. It queries `.cf-section-editor` six times (MutationObserver root lookup, retry lookup, and comments); the plan's sba-2-1 mount-class consumer list omits it, so your `.cf-section-editor` row must record it in `locations_sample`/notes or Phase 2 silently breaks the Yoast integration. Note: the plan's Phase 1 gotcha claims the third-party `cf-` classes (`cf-analysis` etc.) are "referenced from" this file — that location claim is wrong and is explicitly superseded here. The third-party classes are not referenced from this file at all; they live in the excluded third-party plugin trees (`site/web/app/plugins/wordpress-seo/`, `site/web/app/plugins/contact-form-7/`), which is where keep-forever verification happens (step 5). The gotcha's conclusion (they are NOT ours; mark keep-forever) stands — only its cited location is superseded.

## Search-tool discipline

`grep` is aliased to `rp` in this shell — never invoke `grep` or `grep -E`; use `rg` (or the Grep tool). Use `rg -F` for forms containing regex metacharacters (`.wce.yml`, `cf-`, `$prefix . 'wce_...'`). Use `-g '!path'` globs for exclusions, brace expansion for multi-extension filters. Case-insensitive sweeps use `-i`; form-enumeration sweeps benefit from `-o` plus `sort -u`.

## Procedure

**1. Sweep the three strata separately.** The `wpce` stratum (hooks, `packages/wpce-core`, `WPCE requires at least:` header fields) is invisible to a `wce`-only sweep, and `cf-` is invisible to both. Run per-stratum enumeration greps over the included paths and derive the set of distinct identifier forms. Included paths are everything EXCEPT: `.context/`, `.frameworks/`, `.claude/`, `node_modules`, `dist`, `vendor`, `.git`, `site/web/wp/` (WP core), `site/web/app/cache/`, and third-party plugins (`wordpress-seo`, `contact-form-7`).

**2. One row per distinct identifier form.** For every form: live-verify existence with an `rg` command before recording the row (lesson `spec-assumption-verification` — an unverified row is an assumption, and assumptions silently fail). Fill all eight columns per the static-context glossary. `locations_sample` cites two or three representative locations, not an exhaustive list.

**3. Targets come from the Decisions Register.** Map each `old_form` to its `new_form` using spec.md Decisions Register item 2, including the dev domains (`wp-component-editor.dev.tom-hopkins.com` → `sek.dev.tom-hopkins.com`, `free.wp-component-editor.dev...` → `free.sek.dev...`). If you encounter a form whose target is genuinely not derivable from the Register (a naming decision the maker has not made), do NOT invent one — record the row with `new_form` as `OPEN` and a note explaining the gap. Open rows are findings for the phase review, not licenses to improvise.

**4. Flag the atomic-change groups.** Three groups must be flagged in row notes AND summarised in the dedicated section: the free↔pro handshake (every identifier in `wp-component-editor-pro.php`'s header/guard complex plus the `packages/wpce-core` autoload maps — read the file, enumerate the members), the three-layer env vars (`WCE_E2E_FIXTURES*`, `WCE_E2E` — Playwright config, docker-compose environment, FPM pool conf), and every PHP↔JS pair (localised globals, mount class, data attributes, REST namespace). Use the `boundary` column per its enum for each row; the groups section names which rows move together and why splitting them breaks a running system.

**5. Record the keep-forever exclusions.** Third-party `cf-` classes are verified against the third-party plugin trees where they actually live — `rg -F 'cf-'` over `site/web/app/plugins/wordpress-seo/` and `site/web/app/plugins/contact-form-7/` (e.g. the turnstile module) — paired with a confirmation grep that no project-owned code in the included paths references those third-party classes (if any does, that is a finding to record, not a rename row). Also record the excluded history paths, and note that lockfile occurrences are NOT keep-forever — Phase 2's package renames regenerate them. These entries exist so sba-2-1 knows what NOT to touch. This step supersedes the plan's Phase 1 gotcha wherever the two conflict: the gotcha wrongly locates the third-party classes in `src/integrations/yoast/index.ts`, which is actually a mount-class rename consumer (see the runtime-read list).

**6. Record the scope boundary for user-facing "component" vocabulary.** Per the research inventory's final section: user-facing strings saying "component" change in Phase 7 (voice pass), and React code identifiers (`ComponentCard`, `AddComponentButton`, `src/components/`, etc.) keep their names permanently. This is a boundary section in the ledger, not rename rows — it prevents sba-2-1 from over-reaching into identifier renames the spec explicitly exempts.

**7. Run the target-prefix collision check.** Assumption A1 says a single `sek` prefix absorbs all three strata without collisions. Provide the ledger half of that evidence: sweep the included paths for existing `sek` identifier occurrences (e.g., `rg -i -n '\bsek' <included paths>` plus a `-F 'sek'` sample pass) and record the command(s), the hits, and a verdict (clean / collisions found, with each collision listed). Also scan your own new_form column for duplicate targets — two old forms mapping to the same new form is a collision the grep cannot see.

**8. Record the headline counts.** Run and record (command + count) one aggregated `wce` sweep plus per-stratum equivalents for `wpce` and `cf-section-editor`. The exclusion globs MUST match step 1's included-paths definition — the plan quotes a narrower three-glob command, but a baseline that counts vendored/generated/WP-core occurrences is not the number Phase 2 drives to zero. Canonical shape (rg skips `.git` by default):

```
rg -i -c wce --glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!**/dist/**' --glob '!**/vendor/**' --glob '!site/web/wp/**' --glob '!site/web/app/cache/**' --glob '!site/web/app/plugins/wordpress-seo/**' --glob '!site/web/app/plugins/contact-form-7/**'
```

These are the baseline the Phase 2 zero-grep sweep drives to zero; record the exact commands so the evaluator and sba-2-3 can re-run them verbatim.

**9. Assign every row.** Each rename row gets exactly one `assigned_task`: `sba-2-1` (runtime identity — everything the build and test suites touch), `sba-2-2` (infrastructure/e2e — docker, Makefile, env vars, Playwright, CLI identity, domains), or `sba-2-3` (docs prose and residual comment/log stragglers). Keep-forever rows get `none`. Use the plan's Phase 2 task descriptions as the boundary authority; when a form straddles tasks (e.g., `.wce.yml` loaders in sba-2-1 but the e2e fixture copy in sba-2-2), assign to the primary task and record the split in notes — the plan already documents this exact case.

## Lessons applied

`spec-assumption-verification` is prescribed. Its application here: every row's existence claim is live-verified before recording (step 2); the third-party `cf-` exclusion is verified by reading the integration source, not assumed from the inventory (step 5); inventory snapshot counts are re-derived, never copied (runtime-read list); and target names are taken from the maker's Decisions Register rather than derived from convention (step 3). Enumerate how you applied it in your handoff's Lessons Applied section.

## Boundaries

You do not run validation suites — there are none for this task; the evaluator independently re-verifies your greps. You do not write progress entries or update task status. You do not run state-changing git commands (`git diff`/`status`/`log` are fine and encouraged for the git-status confirmation section). You do not spawn sub-agents.

## Output

Return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): What was implemented (headline row counts per stratum, open rows if any, collision-check verdict), Files changed (the deliverable only — plus an explicit `git status` confirmation), Deviations ("None" if the procedure was followed exactly), and Lessons applied. After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (failed commands, search-pattern refinement loops), not what you found.

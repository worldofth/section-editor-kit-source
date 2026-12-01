# Review Fix: Phase 3 (wpi-3-review iter-1)

## Scope (from human-decision handoff)

- Decision 1 (code): **APPROVE** — no code remediation, no inline fixes, no task creation.
- Decision 2 (lessons): **no recommendations** — no lesson index edits.
- Decision 3 (templates): **4 approvals (T1, T2, T3, T4)** — apply as written.

This review-fix iteration is template/file remediation only.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (none — code path APPROVE) | — | — | No code findings in scope. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1 — `predecessor-output.md` briefing inaccuracy | Low | Code path APPROVE; addressed at template level via T1 below. |
| L2 — `docker exec` permission denials recurring | Low | Code path APPROVE; addressed at project-Makefile level via T3 below. |
| L3 — wpi-3-2 handoff lacks explicit "runtime read" header | Low | Code path APPROVE; presentational gap deferred per human-decision (no template change scoped). |
| L4 — `header-5.yaml` / Blade handle mismatch | Low | Pre-existing schema drift; the human reverted the working-tree migration block per the human-decision handoff's "Note on header-5.yaml" — not in this fix step's scope. |

## Lesson Changes Applied

None. Decision 2 explicitly recorded "no lesson recommendations".

## Template Catalogue Changes Applied

### T1 — predecessor-output briefing template

- **Status**: Applied.
- **File**: `/data/projects/wp-component-editor/.context/praxis/templates/generator/predecessor-output.md`
- **Edit**: Appended a new subsection `### WP-core behaviour assertions: prefer runtime-verification over confident claim` immediately after the `VERIFY-AT-RUNTIME claims` counter-example paragraph. The new subsection names the failure mode (WP-core behaviour drifts across major versions; the canonical `<form>` / `<input>` stripping in WP 5.0.1+), prescribes a one-line `docker exec wce_free_php_cli php -r '...'` runtime-verification call at briefing-authoring time, and notes composition with the existing `static-context-briefing-inaccuracy-as-iter-1-signal` lesson. Cites wpi-3-1 L1 as the originating finding.
- **Location note**: T1 named "static-context/predecessor-output.md" — the canonical predecessor-output template in this repo lives under `.context/praxis/templates/generator/predecessor-output.md` (the project does not have a `templates/static-context/` directory; generator-template-namespaced predecessor-output is the canonical home, confirmed via Glob search for `predecessor-output` across all template directories).

### T2 — evaluator rg single-quote guidance

- **Status**: Applied (both files).
- **File 1**: `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md`
- **Edit 1**: Inserted a new `> **Shell quoting for `{` `}` `[` `]` in rg patterns**:` blockquote line inside the Search-Tool Discipline section, between the Literal-brace search note and the PCRE look-ahead note. The new line states the single-quote requirement (Bash brace-expansion and parameter-expansion interpret `{{` and `${...}` inside double quotes), gives correct (`'{{ $data['`) and wrong (`"{{ \$data\["`) examples, and instructs prompt-authors to name the single-quote requirement inline when prescribing patterns with these metacharacters.
- **File 2**: `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/php-evaluator.md`
- **Edit 2**: Same blockquote inserted in the parallel Search-Tool Discipline section, between the Literal-brace search note and the Leading-dash flag-collision note.

### T3 — Project Makefile `wp-cli` target

- **Status**: Applied.
- **File**: `/data/projects/wp-component-editor/Makefile`
- **Edit**: Added a new `wp-cli` target immediately after the existing `wp` target. The new target requires `CMD='...'` as a variable (errors out with usage hint if missing), routes through `cd $(COMPOSE_DIR) && docker compose exec -T -w /var/www/html php-cli wp $(CMD) --allow-root`, and honours the `SITE` variable through the existing `$(COMPOSE_DIR)` parameterisation. Usage example in the help string: `make wp-cli SITE=free CMD='post meta get 100 _wce_data'`. The existing `wp` target uses `$(filter-out $@,$(MAKECMDGOALS))` for trailing-args; the new `wp-cli` target uses a `CMD` variable instead so that multi-word commands with quoted args (e.g., `wp post create --post_title='Hello World'`) survive intact without Make's MAKECMDGOALS interception.
- **Location note**: T3 instructed to detect the correct Makefile location (check site/, docker/, repo root). Glob enumerated three candidate Makefiles inside the project (excluding `node_modules` and `vendor`): `Makefile` at repo root, `site/vendor/roots/wp-config/Makefile` (vendor, not editable), `.claude/parallel-worktrees/wt-discovery/Makefile` (worktree copy). The repo-root Makefile is the project's canonical entry point — it already owns the `make up`, `make test`, `make wp`, `make isAccessible`, `make ps` targets cited throughout the praxis evaluator templates and the Phase 3 review report. Edit applied there.

### T4 — MEMORY.md Agent-Browser Patterns wysiwyg snapshot scoping

- **Status**: Applied.
- **File**: `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`
- **Edit**: Appended a new bullet at the end of the existing `## Agent-Browser Patterns` section (after the four pre-existing bullets, no separate sub-file needed). The bullet prescribes `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` for TinyMCE / wysiwyg editor interaction, names the failure mode (common labels Code/Visual/Insert matching multiple elements), and notes when it is required (Code/Visual tab toggles and content edits inside wysiwyg fields).
- **Location note**: T4 hinted the agent-browser patterns might live in a sub-file referenced from MEMORY.md, but a Glob enumeration of `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/**/*.md` showed all sub-files there are `feedback_*.md` topic-specific feedback notes; the `## Agent-Browser Patterns` section lives inline in MEMORY.md itself (lines 18–22 pre-edit). Direct inline edit applied; no new sub-file needed.

### Composition diagram sync

Reviewed, no changes needed. T1 / T2 modified existing template files (predecessor-output.md, prompt.md, php-evaluator.md) without changing their purpose, name, or applicability; the composition-diagram catalogue lists these templates by name and selection guidance, neither of which has shifted. T3 modified the project Makefile (not a praxis template) and T4 modified MEMORY.md (not a praxis template). No template file was created, renamed, or removed; no template's catalogue position changed. The composition diagram is unaffected.

## Files Changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/predecessor-output.md` — appended WP-core behaviour assertions guidance subsection (T1).
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md` — inserted single-quote rg pattern blockquote in Search-Tool Discipline (T2).
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/php-evaluator.md` — inserted single-quote rg pattern blockquote in Search-Tool Discipline (T2 mirror).
- `/data/projects/wp-component-editor/Makefile` — added `wp-cli` target with `CMD=` variable for arbitrary WP-CLI dispatch (T3).
- `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` — appended TinyMCE/wysiwyg snapshot-scoping bullet to Agent-Browser Patterns section (T4).

## T1–T4 Application Status

| Item | Status | File(s) | Notes |
|------|--------|---------|-------|
| T1 — predecessor-output.md guidance | **Applied** | `.context/praxis/templates/generator/predecessor-output.md` | Canonical predecessor-output template found under `generator/`; no `static-context/` directory exists, no inversion. |
| T2 — evaluator rg single-quote guidance | **Applied** (both files) | `.context/praxis/templates/evaluator/prompt.md`, `.context/praxis/templates/evaluator/php-evaluator.md` | Both canonical evaluator prompts updated identically. |
| T3 — project Makefile `wp-cli` target | **Applied** | `Makefile` (repo root) | Repo-root Makefile is the project entry point; no separate site/ or docker/ Makefile exists. |
| T4 — MEMORY.md Agent-Browser Patterns | **Applied** | `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` | Section lives inline in MEMORY.md (no sub-file); direct edit applied. |

## Files That Could Not Be Located

None. All four target surfaces resolved cleanly to canonical locations on first search. No graceful-degradation skip was required.

## Validation

No code was changed in this fix step (Decision 1 = APPROVE). Validation gates (`make test`, `npm run lint:config`, browser re-verification) are unchanged from the Phase 3 review's HEAD state — all `PASS` per `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md` and `handoffs/review-result-1.md`.

Template/Makefile/MEMORY.md changes are inert with respect to runtime gates:

- T1 / T2 edits are guidance-only inside markdown templates; no template execution path consumes them at task-creation or runtime gate-checking time without a new generator/evaluator dispatch.
- T3 adds a new Make target; existing targets (`make up`, `make test`, `make isAccessible`, `make wp`) are unchanged. The new target's body uses the same `cd $(COMPOSE_DIR) && docker compose exec` pattern as the pre-existing `wp` target, so no syntactic risk.
- T4 is a MEMORY.md note; no runtime gate consumes MEMORY.md.

No re-validation run was triggered or required.

## Recommendation

The `wpi-3-review` task is ready to flip to `status: passed` by the documentation step. Phase 3 implementation closure stands; the four template/file changes recorded here close out the low-priority prompt-improvement recommendations from the Phase 3 review without re-opening any code surface.

No re-review needed. The template/Makefile/MEMORY edits are low-risk metadata changes whose effect surfaces in future tasks (Phase 4 Yoast, Phase 5 TanStack, Phase 6 premium shortcode field) rather than re-validating Phase 3.

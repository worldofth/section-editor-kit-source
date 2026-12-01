# Evaluator: psl-4-3 — Public README, `operations/publish-source.md`, `accounts.md` Block J2

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for three markdown deliverables: the public README source, a new runbook chapter and a new `accounts.md` block. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S (structural), P (pattern parity: the new chapter against `release-free.md` and `accounts.md` Block J), Q (qualitative), A (two-pass acceptance audit; lesson `two-pass-acceptance-audit`), C (source-citation spot-check; lesson `spec-assumption-verification`) and **Rb (runbook-chapter checks)** apply as written; Phase Po is default-skipped (project-bound content), and the Behavioural and R phases do not apply. **Named departure** (recorded in the manifest): the task's `validations` are `[check-prefix]`, not empty, because the spec's completeness gate now sweeps `release-source/` and `operations/` (Phase 3 Rec 4); run it as a Phase 0 mechanical gate, the way the template's single-trivial-gate preamble sanctions a single build gate. A bespoke phase re-runs the README's non-Docker instructions in a fresh export clone. The Docker part is proven at the maker's gate after you, not by you.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-3/`. The host has no `php`. One scratch dir from `mktemp -d`, printed and reused; every growing output to a file first.

Read first: the newest `handoffs/generator-result-<n>.md` (claims you re-derive); `release-source/README.md`, `operations/publish-source.md` (new, untracked: Read tool), `git diff -- operations/accounts.md operations/README.md`; `handoffs/free-stack.sh`; `operations/README.md` § The block contract; `spec.md` D11, D13, D14, D15 and § Public source snapshot; `project-plan.md` § Phase 4 psl-4-3 and psl-4-4 (the verifier's expectations); psl-4-1's and psl-4-2's newest generator-results (the CLI, flags and printed keys the chapter must use).

## Phase 0: Mechanical gate

`npm run check:prefix > <scratch>/prefix.log 2>&1; echo "exit=$?"` (exit 0; it reads tracked files only, so it covers `release-source/README.md` and the edited `operations/accounts.md` and `operations/README.md` but not the new untracked `operations/publish-source.md`), then the in-process sweep of all three deliverables: `node -e 'import("./scripts/check-prefix-sweep.mjs").then(({loadContract,findLineHits})=>{const fs=require("fs");const {rows,rules}=loadContract();for(const f of process.argv.slice(1)){let n=0;fs.readFileSync(f,"utf8").split("\n").forEach(l=>{n+=findLineHits(l,rows,rules).length});console.log(f+": "+n+" hits")}})' operations/publish-source.md release-source/README.md operations/accounts.md` (each `0 hits`), then `npm run test -- --run scripts/check-prefix-sweep.test.ts > <scratch>/sweep-test.log 2>&1; echo "exit=$?"` (exit 0: the allowlist's content anchors into `operations/` still hold).

## Phase S: Structure

- `operations/publish-source.md`: frontmatter `status: unproven`, `unrun_blocks: [A, B, C, D, E, F]`; an H1 and the opening paragraph with the placeholder list; `## Block A` to `## Block F` in order, then `## Reference: Re-export`; each block has one Who, one Pass and one Record line (count each), and each Record line ends with "and any label or menu path that differed from this block" (or the contract's exact clause).
- `operations/accounts.md`: `## Block J2: …` directly after Block J's section, with Who, steps, Pass fence and Record; `unrun_blocks` gains `J2`; nothing else in the file changed (`git diff` shows only J2 and the frontmatter).
- `operations/README.md`: the chapter table has the `publish-source.md` row (unproven; A to F) and the `accounts.md` row's not-yet-run cell includes `J2`, each equal to its chapter's frontmatter; the repositories section names the source repo; the flow sentence and the table note are updated.
- `release-source/README.md` has every section the generator's Acceptance Reasoning maps.

## Phase A: Two-pass acceptance audit

Pass 1: the generator's Acceptance Reasoning maps every clause of spec § Public source snapshot's README and re-export bullets and D14 (the build story; praxis records as the history and why git history is absent; what is excluded and why; links to both sites and the mirror; the `live-preview-lifecycle` tour; build and test instructions from a clean clone; no wp.org submission details; the re-export procedure; one commit per run) to a section. Drive the enumeration from the spec text, not from the README's headings.

Pass 2: re-read the README and the chapter yourself and confirm each mapping against the file. Also: no excluded path is named (`rg -n -F -e 'operations/' -e '.context/jobs' -e 'plans/jobs' -e 'section-editor-kit-pro' -e 'wp-sections' -e 'premium-architecture' release-source/README.md`, each hit judged); no wp.org submission or Freemius detail; no personal email (shape sweep below); every relative link resolves to a path the export includes (re-check with the export's classifier and the manifest; list each link and its class); the tour's links open the files they name (`ls` each).

## Phase C: Sources and claims

Spot-check five README claims and five chapter commands against their sources (lesson `trace-docs-claims-per-execution-path`): the Make targets exist in the `Makefile` with the `SITE` behaviour stated; the npm scripts exist in `package.json`; the Playwright project names exist in `playwright.config.ts`; the export's flags and printed keys (`--dry-run`, `--keep-stage`, the publish-mode positional, `files`, `tree`, `git_tree`, `tracked`, `executables`, `dist_equal`, `wc_tree`, the privacy and ignore-parity lines) exist in `scripts/export-source.mjs` as psl-4-1 and psl-4-2 built it; the env variables the README tells a reader to set are exactly those `docker/free-site/docker-compose.yml` substitutes without a default and `site/.env.example` lists; the README names the Traefik network, the `shared_composer_cache` volume and the HTTPS proxy as prerequisites, and describes `WP_BASE_URL_FREE`, if at all, as an optional override (the default is `WP_HOME` from `docker/free-site/.env`, `tests/e2e/shared/site-config.ts:7-13`). Probe each absolute URL (`curl -sS -o /dev/null -w '%{http_code}\n' <url>`); the source repo's URL is a future state (it does not exist until psl-4-4): it must not be described as live in a way that a reader of the published README would find false after psl-4-4, and the generator recorded it as unprobed.

## Phase Rb: Runbook-chapter checks

Follow `prompt-markdown-only.md` § Phase Rb in full over `operations/publish-source.md` and Block J2: heading-named extraction to `<chapter>-<letter>-<n>.sh` with each file's first lines printed before use, never piping or executing a whole extracted file; `bash -n` after the placeholder swap; the `set -euo pipefail` and absolute-`cd` opening lines; no `&& ` check and no bare `!`; the unset-variable check with a planted control; `curl -g` on bracketed URLs; path-guard and read-only preamble probes from copied line ranges (run Block A's read-only checks and J2's Pass fence against the real tree where they can run today; J2's repo does not exist yet, so record its `404` as the expected pre-creation state, never as a failure); command truth both ways; the **irreversible-verb sweep** (`rg -n -w -i -e push -e commit -e publish -e delete -e Released operations/publish-source.md`: each irreversible step opens its own block; the push is Block E alone); and the secret shape sweep. Cross-check each Pass line against `project-plan.md` § psl-4-4's verifier list (`private:false`; a fresh clone whose tree equals the rehearsal's; the privacy re-scan; `README.md` and `LICENSE`; only the noreply address in `git log`; no `pro/`, `operations/`, `.context/jobs/`, `.env`).

## Bespoke phase: the README's non-Docker instructions, re-run

`npm run export:source -- --dry-run --keep-stage > <scratch>/export.log 2>&1; echo "exit=$?"` (timeout at least 1200000 ms; exit 0). Make a fresh clone of the kept stage (`git clone -q <stage_dir> <scratch>/clone`) and run, in it, every non-Docker command the README gives a reader, in the README's order, each with its exit read off the command and its output in a log. All exit 0; the test totals equal the generator's. A command that fails is an `iterate` finding against the README (or, if the export is at fault, a finding naming the export step). Delete the stage and clones afterwards (`realpath` under `/tmp`).

## Phase Q: Qualitative review

- **Voice**: `rg -n '\x{2014}' release-source/README.md operations/publish-source.md; echo "exit=$?"` (exit 1); the rulebook's banned stems enumerated with `rg -n -i -w` per stem (read the list from `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`), zero hits recorded. Story-led, plain, specific: a reader who has never seen praxis can follow the tour.
- **The gate fence** `handoffs/free-stack.sh`: `bash -n` exit 0; `set -euo pipefail`; the trap restores the monorepo free stack on every exit path (read the trap and the order: env-file copies removed, `make up SITE=free` from the monorepo, `make isAccessible SITE=free`, the HTTP probe); the clone path asserted outside the repo and Pro-free; the env files copied with `cp` only, never printed; one Playwright process; the header states the shared `sek-free` project, the two root-owned directories (`wp-component-editor-worktrees` beside the clone, `docker/free-site/nginx/worktrees/` inside it), the env-file limit and the host-prerequisites limit (`traefik` network, `shared_composer_cache` volume, the proxy); the trap's HTTP probe uses `curl -k` (the dev site's certificate expired 2026-10-13). Do not run it.
- **No secret or personal value** in any deliverable or handoff (self-match-proof patterns, control built at run time):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' "$T/control.md"; echo "control exit=$?"
rg -n -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' release-source/ operations/publish-source.md operations/accounts.md .context/praxis/specs/public-source-launch/tasks/psl-4-3/; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

  The control prints `3`; the sweep prints nothing with exit 1. A hit is `fail` (file and line only).

## Nothing else changed

`git status --porcelain` lists only the generator's intended files and this task's `handoffs/`; both nested repos clean; HEAD unchanged.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
check_prefix: <exit>
sweep_test: <exit; totals>
acceptance_pass2: <clauses n; held n>
rb: <fences n; bash -n all 0: yes|no; irreversible-verb sweep clean: yes|no>
clean_clone_rerun: <each command: exit>
voice: <em-dash exit; banned stems 0: yes|no>

Then the phase results, the findings (blocking first) and the verdict, plus a short note for the gate: the README's least-sure sentences (three to five, quoted in full) for the maker's copy review. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` against the monorepo or a nested repo, do not run Docker or Playwright, and do not edit any file outside this task's `handoffs/` and your scratch dir.

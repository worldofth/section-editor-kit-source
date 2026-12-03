# Review: psl-6-review — Phase 6 (Launch)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 6 of the `public-source-launch` spec, its last implementation phase.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `6`
- Phase title: Launch
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-6-review.md` (or `phase-6-re-review.md` if a prior report exists).
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `MKT` = `marketing-site`, `DOCS` = `docs-site` (both nested repos), `SRC` = the public repo `worldofth/section-editor-kit-source`.

The phase goal (`project-plan.md` § Phase 6): "Both sites are indexed, previews render, the snapshot is re-exported with this spec's records, and the follow-up records the DMARC watch and the hand-offs."

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-6-1** turned the noindex header off by `operations/launch.md` Block B: the precondition fence (both platform hosts redirect), `SITE_NOINDEX` off in Production on both Netlify sites (previews kept `true`), a redeploy of each by `site-deploys.md` Block E, and the check fence; its verifier read every sitemap URL.
- **psl-6-2** registered the Search Console Domain property and submitted both sitemaps (Block C), answered the spec's Search Console open question, and, if acceptance was pending, carried it to follow-up.md with an amendment to acceptance criterion 6 (maker decision at task creation, 2026-12-02).
- **psl-6-3** re-ran the share previews (Block D) and decided Block E: `quarantine` only on 2 to 4 weeks of clean reports (D17), else handed on with dates; `reject` always handed on.
- **psl-6-4** wrote `follow-up.md` from an inventory-independent enumeration of everything owed to it.
- **psl-6-5** re-exported the source snapshot (irreversible-operation pipeline) as a second signed commit on `b0365395`, with an address-free webmail-file guard (maker decision at task creation, 2026-12-02), and marked `operations/publish-source.md` proven.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including the out-of-pipeline-commit sweep with prefix `psl` in the monorepo **and in both nested repos** (`git -C marketing-site log`, `git -C docs-site log`; Phase 6 should add none there unless an empty-commit redeploy or an inserted fix ran), the open coordination-note sweep, the AVL terminal-state checkpoint, and each task folder's task-creation-review files.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 6 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator, runbook, execute, verify and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

1. Spec D15 (re-export runs), D16 (launch scope), D17 (DMARC does not hold the spec open); plan P7 (records after psl-6-5 ride the successor's re-export, so this task's own records and the later reviews are absent from the second snapshot by design).
2. Task-creation decisions (maker, 2026-12-02, in the manifests): `check-prefix` in psl-6-1, psl-6-2, psl-6-3 and psl-6-5 (their documentation steps edit `operations/`); psl-6-2's amendment of acceptance criterion 6 when acceptance was pending; psl-6-5's address-free webmail-file guard (paths and line counts only, new and risen files read by the maker before the push), with the maker's account address public in the first snapshot's 9 accepted records (psl-4-review C1, option 1) and never added to `EXPORT_PRIVACY_VALUES`; and `publish-source.md` Block C's unrun status as the maker decided it at psl-6-5's execute gate (`c_unrun_decision` in its execute record). If that line is missing, the Block C status is not a decision: judge it under "The chapters".
3. A handed-on DMARC `quarantine`, with its dates recorded, is D17's sanctioned path, not a gap; `reject` is always handed on.
4. A sitemap still pending in Search Console, recorded with dates and carried to follow-up.md, is the plan's sanctioned path (Block C's Pass is "submitted").

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** the free plugin's next release and every follow-up.md item's own work; the full-spec review's closure audit (psl-review-full); `psl-final`'s bookkeeping.

**Shell facts for every command below:**

- **Secrets:** never read or print the root `.env`, `site/.env` or either site's env files; never put a `.env`-touching command in a Bash call with another check; never write a value anywhere (lesson `secret-value-checks-run-in-process`). Your sweeps use self-match-proof patterns with a run-time positive control, including webmail shapes (`evaluator/prompt.md` § Bespoke Executable Phase "Secret checks"), and the Search Console verification value (`google-site-verification[=]`). Over the public source clone, judge webmail shapes by psl-6-5's file-set baseline (paths and counts only), never by printing a match.
- The nested repos need an explicit path; hidden trees need `rg --hidden`. One scratch dir from `mktemp -d`, printed, its literal path reused. Write every downloaded body to a file before reading it (never `curl -D - … | head`). Run a chapter fence by extracting it by heading and fence markers, asserting it is non-empty and ends with its expected last line (`evaluator/prompt.md` "Running a chapter fence verbatim"). Read DNS with `dig` when `command -v dig` succeeds, else DNS-over-HTTPS. A DNS-over-HTTPS answer is one JSON line, so split it into one record per line before any count or print, exactly as `dig +short` gives them: `curl -sS -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=<name>&type=TXT' > "$tmp/<stem>.json"`, then `jq -r '.Answer[]?.data' "$tmp/<stem>.json" > "$tmp/<stem>.txt"` when `command -v jq` succeeds, else `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).Answer||[];for(const r of a)console.log(r.data)' "$tmp/<stem>.json" > "$tmp/<stem>.txt"`; count and print only from the `.txt` file, and never print the `.json` file (it holds every apex record, the verification value included) (`<stem>` is `apex` for `sectioneditorkit.com` and `dmarc` for `_dmarc.sectioneditorkit.com`; the `dig` branch writes the same two files, `dig +short TXT sectioneditorkit.com > "$tmp/apex.txt"` and `dig +short TXT _dmarc.sectioneditorkit.com > "$tmp/dmarc.txt"`, so every count and print reads `$tmp/apex.txt`, and the `v=DMARC1` line comes from `$tmp/dmarc.txt`) (`$tmp` is your printed scratch directory: set `tmp=<its literal path>` at the top of the check file).
- Live hosts and DNS: read-only GETs and DNS reads only. GitHub: anonymous reads of public repos only (the two site repos are private and no authenticated GitHub client is used here). No push, deploy, DNS edit, Search Console or account action.
- A zero-expected count in a `set -euo pipefail` script is written `{ rg -o … <file> || true; } | wc -l`: a bare `rg -o … | wc -l` exits 1 on no match and stops the script on the first clean page. Never print the raw apex TXT list (it holds the verification value): print the google-record count and the SPF and DMARC lines.

## Phase 6 focus areas (fold into Section 1 findings and the appendix)

- **Noindex off, every page.** Re-run `launch.md` Block B's check fence and precondition fence. Enumerate both sitemaps from the served bytes and read every URL plus `robots.txt`, the sitemaps, `security.txt` and one asset per host: no `x-robots-tag`, no robots noindex meta (quote-tolerant); `/article/` keeps its own meta noindex while `SHOW_ARTICLES` is `false`; both platform hosts still answer `301` (deep path, `:splat` kept). Compare with psl-6-1's verifier table. Record whether Deploy Previews still carry noindex only as psl-6-1's record states it (an agent cannot read Netlify's variables).
- **Search Console and DNS.** The apex TXT list has a google verification record and exactly one SPF record equal to `accounts.md`'s; the Block C fence passes; every sitemap URL answers `200`. Search Console statuses come from psl-6-2's record only; judge the record and whether the spec's open-question bullet and, if acceptance was pending, the dated amendment to acceptance criterion 6 say what the record says (quote the `spec.md` lines).
- **Share previews and DMARC.** Re-run Block D's image fence; each of the four pages carries `og:title`, `og:description` and an `og:image` whose pixel size, read from the bytes, equals its declared `og:image:width` and `og:image:height`. `_dmarc` has one record at the policy psl-6-3 recorded, `rua` kept; the DMARC open-question bullet records the counts and dates; D17's bar is met by the record (weeks since 2026-11-18, clean reports) if `quarantine` was applied. If `quarantine` was applied, `accounts.md`'s reference row was corrected.
- **follow-up.md.** Re-derive what it owes independently (the open notes ever addressed to `psl-6-4 (follow-up.md)` across all of `progress/`, matched with a suffix-tolerant tag pattern such as `\[[^]]*→ psl-6-4[^]]*\]`, including the four left open only in `session-023.md` at :110, :124, :128 and :154; every carry-forward line, matched with `^(\s*[-*]\s*)?For psl-6-4\b` so that `- For psl-6-4:` and `For psl-6-4 (follow-up.md):` count; the spec's last acceptance bullet by clause, the plan's Phase 6 task 4 items, `spec.md`'s deferral mentions) and reconcile both ways with its items; every owner is one that can act (no `psl-final` or other task of this spec; `database-config-mode` items cite a line of that spec that covers them); the DMARC dates equal psl-6-3's record; the file holds no private value (it is now public in the second snapshot). Lesson `defer-to-a-successor-owner-not-the-closure-task`.
- **The closure re-export.** From a fresh anonymous clone of `SRC`: two commits, the newest psl-6-5's `e_remote_main` with parent `b0365395…`, both signed and noreply-only; the clone's tree equals psl-6-5's rehearsal `git_tree` and the parent's tree `a1efd763…`; the change counts (`git diff --no-renames --name-status HEAD^ HEAD`) equal the rehearsal's and every change is explained in `reexport-changes.md`; the Phase 1 to 6 records present and the post-export records absent by design (P7); `npm run export:source -- --privacy-scan <clone>` exit 0; the webmail-file guard re-run (parent and head path sets, paths only) gives the same new-file list psl-6-5 recorded as read by the maker. Run `npm run export:source -- --dry-run` (the validation) at HEAD and explain every difference between today's `tree`/`files` and psl-6-5's values commit by commit (the self-including-snapshot rule: they must differ only by records committed after psl-6-5's `e_head`).
- **The chapters** (lesson `runbook-corrections-follow-the-record`). `operations/launch.md`, `operations/publish-source.md` (and `site-deploys.md` and `accounts.md` if named) as the documentation steps left them: every `## Chapter corrections` line and `D{n}` in Phase 6's runbook- and execute-results is applied (compare each record line with the chapter's current text); each frontmatter follows `operations/README.md`'s unrun rule (B and C in `launch.md` removed only if run as written; E kept until `reject` runs; `publish-source.md` `proven`, with B and D removed only if followed, and C as psl-6-5's `c_unrun_decision` recorded; if no decision was recorded, judge C against the README's general rule, its psl-4-4 clause ("C stays listed until the existing-working-copy branch is followed") and the `[psl-4-4 → psl-6-5]` note ("clear C")); each chapter's `status` is justified by the README's rule that a `proven` chapter is proven only for the blocks it does not list; the README table equals every frontmatter; the block contract holds (`evaluator/prompt-markdown-only.md` § Phase Rb: extraction, `bash -n` with placeholders swapped, the irreversible-verb sweep, no early-exit reader). Run `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts` and `npm run check:prefix`.
- **Nothing private.** A self-match-proof shape sweep (tokens, `@tom[-]hopkins`, webmail shapes, the verification value) with a planted control over every Phase 6 task folder, the progress sessions Phase 6 wrote, `follow-up.md`, `spec.md`, the `operations/` chapters Phase 6 edited and the served text you fetched. A hit in a published page, the public clone (outside the accepted baseline) or a committed record is Critical (presented first at the gate).
- **AVL — closure readiness** (lesson `flip-avl-row-at-validating-phase-not-closure`). No row was planned to flip in Phase 6. Confirm every row A1 to A8 has a terminal status with substantive Validated When, Validation Method and Outcome cells, and that every deferral target a row names now exists (A4's follow-up.md item). A non-terminal row is a High finding: the full-spec review blocks on it.
- **Coordination notes.** When this review was authored (2026-12-02) the newest register (`progress/session-037.md`) held 13 open notes: four to psl-6-1 (three overlapping `[psl-5-3 → psl-6-1]` and `[psl-5-review → psl-6-1]` on the first `@v5` purge run), three to psl-6-5 (Block C's existing-working-copy branch, the rehearsal-against-Block-D drift, the C1 guard), five to `psl-6-4 (follow-up.md)`, and `[psl-4-4 → maker (render owed)]` for `release-pipeline.md`. Four more were open only in `session-023.md` (:110, :124, :128, :154, addressed to follow-up.md and deliberately not re-carried at `session-024.md:87`); psl-6-4 was told to carry and close them. Phase 6 may add or re-address notes. Run the base template's step 9 sweep over the whole register, in its bounded form: `rg -n -o '^COORDINATION-NOTE \([^)]*\): \[[^]]*\]' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md`, then group the copies by tag and body, read each distinct open note's full line once by number at its newest copy, and record each note's disposition as found, without assuming a state. Stale `(open)` copies whose newer copy is closed, and open copies addressed to an owner that has passed, are dispositioned too. Confirm every note addressed to a Phase 6 task is closed or re-addressed to an owner that can act, and that **no open note is left addressed to `psl-final` or `psl-review-full`** without a reason the full-spec review can act on (lesson `defer-to-a-successor-owner-not-the-closure-task`).
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every Phase 6 task's `deviations`. State whether the review trigger "three or more tasks deviate from plan" fired in this phase, and the spec-level total against the plan's band (6-12).

## Phase 6-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 6-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Phase 6 closure under the AC Domain Rule

Give MET, UNMET or MET-PROVISIONALLY for each, enumerating the domain from the live hosts, DNS, the public clone or the tree, with the command and member count beside each verdict:

- **(a) The Phase 6 goal**, clause by clause.
- **(b) Spec § Requirements → "Sites and launch"** bullet 4 ("Both sites serve without the noindex header, both sitemaps are accepted in Search Console, and share previews render for the representative pages"), and bullets 1 to 3 re-checked live.
- **(c) Spec acceptance criteria 6, 7 and 8** (the sites; "The closure re-export ran and carries this spec's records"; `follow-up.md` records …), as written in `spec.md` today (including any psl-6-2 amendment, with its date and basis), and criterion 5's README clauses re-checked on the second snapshot.
- **(d) Spec Testing Strategy items for Phase 6**: "Live checks for the 1.0.1 release, the first push, and each launch block, reading served bytes", applied to Blocks B to E and the re-export. Name the handoffs that prove each.
- **(e) The spec's open questions** answered in Phase 6 ("How long Search Console takes to accept both sitemaps, and whether the docs subdomain needs its own property beyond the Domain property"; "Whether the DMARC reports will be clean by the launch phase"): the answer each `spec.md` bullet now records, with its evidence. A bullet left unanswered is a Low finding with the exact wording to add, so review-fix applies it.

### Appendix B: The launched state, read live

A table of every public fact Phase 6 changed or relies on (each host's headers on the home page, the sitemap URL counts, robots.txt, the platform hosts' 301s, the four `og:image`s, the apex TXT counts, the `_dmarc` record, the source repo's two commits and trees, the README links, the "Source on GitHub" links), each with the probe you ran today and its result, so the full-spec review has one place to read them.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a secret or personal value on a live page, in the public clone outside the accepted baseline, or in a committed Phase 6 record;
- any sitemap URL still sending `x-robots-tag` or a robots noindex meta;
- a platform host not answering `301`;
- the second snapshot's tree differing from its rehearsal, or its records missing;
- an owed follow-up.md item missing, or one addressed to a task of this spec;
- a chapter correction or `D{n}` from Phase 6's records left unapplied, or a frontmatter that contradicts the README rule;
- a non-terminal AVL row.

A fix to a live site is a site change plus a deploy (a task-creating answer: an `<id>a` change and an `<id>b` deploy, rule (i)'s pair shape), never a direct edit on a host; a fix to the public snapshot is a new snapshot commit through `publish-source.md`, never a force-push.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **Search Console acceptance** (if psl-6-2 recorded it pending): read it now at the gate and record it, or leave it with follow-up.md (record-only).
- **The DMARC decision** as psl-6-3 recorded it: confirm (record-only).
- **The `release-pipeline.md` render** (`[psl-4-4 → maker (render owed)]`): run it at the gate in the main thread (`npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg`) and record its exit, or carry the note to a named post-spec owner.
- **Readiness for the full-spec review.** State whether anything must land first; a hold is a task-creating answer (a fractional phase 6.5 with its own review, which psl-review-full then depends on).

## Section 2 and Section 3 considerations

Weigh these; recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2): whether "a check that answers 'is it everywhere' enumerates the domain from served sitemaps, not from a fence's sample" (psl-6-1's verifier) is a facet of `enumerate-then-reconcile-for-completeness-contracts`; whether "an accepted exposure is guarded by a baseline file-set comparison, never by its value" (psl-6-5's webmail guard) generalises past this spec, and belongs with `secret-value-checks-run-in-process`; whether a third-party acceptance that outlives the task (Search Console) is a facet of `flip-avl-row-at-validating-phase-not-closure`'s split-evidence disposition for acceptance criteria.
- **Template catalogue candidates** (Section 3): whether `irreversible-operation-pipeline.yaml` rule (d) should name the source-snapshot repeat run (start tree asserted, `start + added - removed = files`, a commit-by-commit change file) beside the release case; whether `human-gate-pipeline.yaml` rule (i) should name a "decision block" variant (a runbook block whose precondition the maker judges, run or handed on with dates, as Block E was); whether create-next-tasks' inbound-note sweep should match owner tags with a suffix (`→ psl-6-4 (follow-up.md)]`), which the bare `→ <id>\]` form misses.

Save the report to the output path above.

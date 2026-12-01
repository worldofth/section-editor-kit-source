# Maker-run fences keep their guards

**What we learned**: When a maker asks for a paste-ready form of a guarded chapter fence, give one line that runs the fence itself: write the placeholder-substituted fence verbatim to a file, then hand over `bash <file> > <file>.log 2>&1; echo "exit=$?"`. Never hand-rewrite the fence into an `&&` chain. A rewrite silently drops `set -euo pipefail` and the fence's guards, and it leaves no captured output, so the step's exit has to be inferred from the end state instead of read.

**Origin story**: go-live gl-8.5-3, codified at phase-8.5-review (Section 2 Suggested Action 2; finding L3; Section 3 Rec 1). Midway through the maker's production deploys of both sites through `operations/site-deploys.md`, the maker asked "these are bash scripts, can i have something i can just copy into the command line?" (`runbook-result-1.md:46`). From Block B step 2 on, the orchestrator gave each maker-run fence (Block B steps 2 and 3, Block C step 3, Block D2 step 2, both sites) as an orchestrator-written `&&`-chained line. Those lines dropped `set -euo pipefail` and, in D2, the uncommitted-changes and still-on-origin guards (`runbook-result-1.md:338`). The maker did not paste D2 step 2's output on the docs site, so `docs_d2_exit` was inferred from the resulting state (`verify-result-1.md:42`). The rewrite was disclosed in prose but recorded as no `D{n}`, and the run was recorded `done`. The same plain-command question had come up at the gl-8-review gate.

**When it applies**:
- Any runbook step where the maker runs a chapter fence by hand and asks for something to paste: write the substituted fence to a scratch file and give the one `bash <file> > <file>.log 2>&1; echo "exit=$?"` line; read the log afterwards, or ask the maker to paste it.
- A maker-requested change to a fence's commands (not its form): run it, and record it as a `D{n}` in the runbook-result.
- Pairs with `templates/base/human-gate-pipeline.yaml` rule (i) (the "Maker-run fences" bullet) and `runbook-corrections-follow-the-record`.

**Counter-examples**:
- A fence that is a single read-only command with no guards: the command itself is the paste-ready form, and nothing is dropped.
- A fence the chapter itself offers in an interactive form: follow the chapter, and record which form ran.
- If the maker's shell would close on `set -e` failures when sourced, that is a reason to run the file with `bash` (a child shell), never a reason to strip the `set` line.

**Validation**: One instance (go-live gl-8.5-3, both sites, six fences), found by phase-8.5-review L3 and its Section 3 Rec 1; the gl-8-review gate's plain-command question is the precursor. Weight 2, category process.

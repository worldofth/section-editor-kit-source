# Pipefail early-exit reader

**What we learned**: Under `set -o pipefail`, a pipeline that ends in an early-exit reader (`head`, `rg -q`, `grep -q`, or any reader that stops before its input ends) fails once the writer's output passes one buffer: the writer takes SIGPIPE, the pipeline's status is 141, and `set -e` stops the script. Inside `if`, the same shape reads as "no match" instead. Write the output to a file, then read the file (`cmd > "$tmp/out"; head -n 20 "$tmp/out"`, or `if ! rg -q PAT "$tmp/out"`). When a correction fixes one instance in a chapter or script, sweep that file for the class (`rg -n '\|\s*(head|rg -q|grep -q)'`), not only the line the departure named.

**Origin story**: go-live, codified at phase-7-review (Section 2 Suggested Actions; finding M1; Section 3 Rec 1).

- gl-5-3 already wrote the rule into project prose, at `operations/launch.md:410` ("`tr … | rg -q …` under `set -o pipefail` can report failure when `rg` exits early").
- gl-7-2 D1 hit it anyway, in `operations/release-free.md` Block D: a `| head` at the end of a pipe exited 141 and stopped the block. The documentation step fixed that one line.
- phase-7-review M1 found the same defect latent in Block I of the same chapter (`git -C "$wc" status --short | head -n 20`). 1.0.0 passed because the status listed 14 collapsed lines; the next release's ~74 content-hashed `dist/` lines pass the 4 KB pipe buffer, so `head` can exit while git is still writing.
- `handoffs/rehearse-mirror.sh:66` (`git status --porcelain --ignored | rg -q '^!!'` inside `if`) has the false-negative form (phase-7-review O2); sound only because its output is normally empty.

The rule recurred across two phases despite being written down once, because it lived in one chapter's prose rather than in a lesson or shared hazard the steps read.

**When it applies**:
- Any `set -euo pipefail` script or runbook fence: chapters, rehearsal scripts, evaluator and verifier probe files.
- Pipelines whose writer output can grow between runs (`git status`, `git ls-files`, `find`, `unzip -Z1`, `curl` bodies): passing today proves nothing about a larger input.
- Documentation and review-fix steps applying a pipefail-related correction: sweep the whole file for the class and fix or record each hit.

**Counter-examples**:
- Inputs that are a single small write, for example `sed … | head -n 1` over one line, `sort -V | head -n 1` over a short list, or `git cat-file … | rg -qF` over one commit object (phase-7-review O1): the writer finishes before the reader exits, so they cannot take SIGPIPE in practice. File-first is still the uniform form if a task wants it.
- Scripts without `pipefail`: the pipeline's status is the last command's, so an early `head` is harmless (but the script then also hides real writer failures).

**Validation**: Three instances across two phases (go-live gl-5-3 `launch.md:410`, gl-7-2 D1, phase-7-review M1) plus one `if`-form instance (O2). Paired with `shared/shell-hazards.md` hazard 12 and `base/irreversible-operation-pipeline.yaml` rule (b) (phase-7-review Section 3 Rec 1). Weight 3, category platform.

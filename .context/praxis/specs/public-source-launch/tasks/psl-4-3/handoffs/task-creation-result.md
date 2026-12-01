# Task Creation Result: psl-4-3

## Task overview

psl-4-3 writes the public text of the source snapshot:

- `release-source/README.md`, which the export copies to the repo's `README.md`. It is story-led, explains that the praxis records are the history, lists what is excluded, links both sites, the mirror, `LICENSE` and `THIRD-PARTY.md`, gives a guided tour of the `live-preview-lifecycle` spec, and has build and test instructions that work from a clean clone.
- `operations/publish-source.md`, the publish and re-export chapter (Blocks A to F plus a re-export reference).
- `operations/accounts.md` Block J2, which creates the empty public source repo.

It proves the README's instructions in a fresh export clone. The Docker half, PHPUnit and the free-only `spot-check-free` run happen at a maker gate. psl-4-4 then runs J2 and the chapter.

## Template catalogue patterns referenced

The base is `base/human-gate-pipeline.yaml`, not the plan's standard pipeline. The maker moved the free-only Playwright run here. A clean clone can only boot the free stack on the dev database with two untracked env files copied in, and that must be a maker-run fence (rule (i)). The same gate takes the README copy approval (rule (h)), because the README is public, maker-voiced copy.

The generator adapts `generator/markdown-content-authoring.md`: predecessor runtime read, the Schema-Conformance Contract filled for the block contract, and the Runbook-chapter self-checks (a) to (e).

The evaluator adapts `evaluator/prompt-markdown-only.md` with a named departure. The validations hold `check-prefix`, so it runs as Phase 0, together with the sweep test whose content anchors point into `operations/` (Phase 3 Rec 3). It keeps Phases S, P, Q, A, C and Rb, and adds a bespoke phase that re-runs the README's non-Docker instructions in a fresh clone. Documentation is `documentation/standard.md`.

## Validations rationale

`[check-prefix]` replaces the plan's `[]` under Phase 3 Rec 4: the task edits `operations/` and the swept `release-source/`. The README's instruction runs and the Docker proof are task-specific proofs (the generator's clean-clone run, the evaluator's re-run, the maker's fence), not `commands.json` tokens.

## Prompt design choices

The chapter's commands, flags and printed keys come from psl-4-1's and psl-4-2's actual results, read live, because neither had run when this was authored.

Every README claim is traced to the code that makes it true. Every URL is probed. The source repo's URL is a future state, recorded as unprobed (Step R1 item 11).

The README's relative links are checked against the export's own classifier, so none dangles in the export.

`free-stack.sh`'s contract was built from facts probed at authoring:

- The free compose project is `sek-free`, with `../../site` bind mounts, so the clone's stack replaces the dev containers until the trap restores them.
- Docker creates a root-owned worktrees directory beside the clone.
- Four compose variables have no default.

Its limit is stated: the env files are copied, so the README's env instructions are judged against the compose keys and `site/.env.example`, not run from scratch.

Block J2 follows Block J, without a tag ruleset or release immutability, because the source repo has no releases.

## Concerns and risks

- **The Docker proof disrupts the dev site** while it runs. The trap restores the stack, and the gate confirms with `isAccessible` and an HTTP probe.
- **A README instruction can fail in a clean clone**, for example a missing Composer step for Bedrock's `web/wp`. That failure is the point of the proof: it routes `revise` to the generator.
- **The README is the maker's public face** for job hunting, so the copy gate shows it in full along with the least-sure sentences.

## Revisions after review

Round 1 (`task-creation-review-1.md`; fix all until APPROVE): H5 the new deliverables are swept in process, because `check:prefix` reads tracked files only; H7 the dev-site probes use `curl -k` (the certificate expired on 2026-10-13); H10 Block A uses the publish mode's rule (staged bytes refused, working-tree changes listed); H11 the suites now pass in a free-only clone (psl-4-1, psl-4-2); M3 Block F re-scans with `--privacy-scan`; M4 the host prerequisites (the `traefik` network, the `shared_composer_cache` volume, the HTTPS proxy) go into the README and become a second stated limit of the Docker proof; L1 retitled, `requires_human_review: true`; L3 the gate shows the generator's and the evaluator's least-sure sentences (a named departure from rule (h)); L9 the gate's clone carries the committed placeholder README; L10 the second root-owned directory named; L11 key reads print key names only.

Round 2 (`task-creation-review-2.md`; fix all until APPROVE): H7 completed at the gate prompt (`curl -k`); R2-M2 `WP_BASE_URL_FREE` is an optional override (the e2e default is `WP_HOME` from `docker/free-site/.env`), so it left the prerequisites, the stated limit and the announcement; R2-M1 the README run is the first run of the committed tree as a whole; R2-L3 the in-clone worktrees directory goes with the clone.

Round 3 (`task-creation-review-3.md`, delta): recommendation APPROVE. Low R3-L5 carried as a reviewer note in the generator prompt.

Review rounds: see `task-creation-review-<n>.md` in this folder.

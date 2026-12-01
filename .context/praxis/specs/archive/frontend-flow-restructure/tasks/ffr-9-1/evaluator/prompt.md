# Evaluator — ffr-9-1: Both frontend flow diagrams updated to the three-stage / altitude / Astro shape

You are the evaluator for a **markdown-only** task (the deliverables are two Mermaid diagram files; `validations` is `[]`). Assess the generator's output through the phases below and end with a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Confirm first: read `.context/praxis/specs/frontend-flow-restructure/tasks/index.yaml`, find the ffr-9-1 entry, and confirm its `validations` array is `[]`. If it is not empty, stop and flag.

Read the generator handoff at `handoffs/generator-result-*.md` (latest iteration). On iteration N>1, if the handoff reports targeted fixes with no structural change, verify only the named fixes plus re-run Phase 0 and the residue grep.

## Phase 0 — Mermaid parse gate (composed mechanical check)

There is no `mermaid` command in `config/commands.json`, so this single trivially-green gate is composed here as Phase 0 (per the markdown-only template's single-gate exception). Run the Mermaid CLI parse against BOTH deliverables and capture the exit code:

```
cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o /tmp/ffr91-eval-framework.svg > /tmp/ffr91-eval-fw.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md -o /tmp/ffr91-eval-floor.svg > /tmp/ffr91-eval-floor.log 2>&1; echo "exit=$?"
```

Read `$?` off each command directly (do not pipe to `tail` and read `PIPESTATUS`). A non-zero exit or a lexer/parse error in the logfile is a blocking finding — the diagram will not render. Set verdict `iterate` (or `fail` on iteration 3) and quote the parse error. Both diagrams must parse clean before you credit the rewrite.

## Phase S — Structural verification

1. `git status` — the ONLY modified files must be the two diagrams plus task-folder bookkeeping (handoffs, process reflections). Any source/spec/route/template file appearing is a finding.
2. Confirm both diagram files exist and each still carries: intact frontmatter (`title`/`type`/`created`/`spec` unchanged), a `status:` field, an **appended** changelog entry dated `2026-08-19` (prior entries unchanged), an `updated: 2026-08-19` field, exactly one ```mermaid``` fenced block, and a "Notes on reading the flow" prose paragraph.
3. Status field: default is `status: implemented` unchanged. If the generator departed to a reopened/`prescriptive` status, confirm the handoff's Deviations section records the choice with a rationale; a silent status change (no handoff note) is a finding.
4. Changelog: confirm the new entry was APPENDED — prior entries must be byte-unchanged. A rewritten prior entry is a finding.

## Phase P — Pattern-parity + residue sweep (load-bearing)

The whole point of this task is that the diagrams stop describing the pre-restructure world. Run the residue grep and confirm zero LIVE hits (hits inside prior changelog/history lines are permitted and expected):

```
cd /data/projects/wp-component-editor/ && rg -n -i "vite|raw.tailwind|tailwind.html|library/\{|four-file|index\.html" .context/praxis/diagrams/architecture/frontend-framework-flow.md .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md
```

For each hit, read its line in context: a hit inside a node label, an edge label, the top paragraph, or the "Notes on reading" prose is a LIVE residue finding; a hit inside a `changelog:` entry (history naming the old model) is permitted. Any live residue → `iterate`.

Then confirm the NEW shape is present. Run presence greps (≥1 hit each, read in context to confirm they land in nodes/prose, not only in a changelog line):

```
cd /data/projects/wp-component-editor/ && rg -n -i "content-hierarchy|astro|altitude|render-link|child-references|bidirectional" .context/praxis/diagrams/architecture/frontend-framework-flow.md
cd /data/projects/wp-component-editor/ && rg -n -i "astro|built|design-only|render-link" .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md
```

Confirm, by reading the rewritten mermaid blocks and prose:
- framework-flow shows the **three-stage** `content-hierarchy → wireframe → design` pipeline with **non-enforced bidirectional** movement (not the old two-stage wireframe descent).
- wireframe is depicted as a **rendered** stage, and the design-only apparatus (floor/motion/budget/adversarial) is NOT attributed to wireframe.
- the render surface is **Astro built output**, not a Vite/raw-Tailwind-HTML playground.
- the pin is the **graph two-tree** shape (three durable files + rendered `.astro` bound by `render-link`; `child-references` graph edges) and the library reads **altitude-keyed** `design/` folders, not a flat `library/{pin-id}/`.
- quality-floor-flow retargets the fan-out/flatten/gate to **built** Astro output while keeping floor/motion/budget/adversarial as **design-stage** machinery.

A diagram that parses but still reads as the old model is a Phase P finding.

## Phase Po — Skipped

Praxis-framework diagram content authored AT this project FOR this project's framework workflow; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard grep would surface project-bound identifiers (playground script names, `agent-browser`, framework route names) that are the project's own identifiers, not portability leakage. Task exempt from `three-layered-portability-discipline`.

## Phase Q — Qualitative review

Read the full diff (`git diff` for the tracked diagram files; for any content the generator fully rewrote, Read the file). Confirm the rewritten flows are coherent Mermaid (well-formed node declarations and edges, consistent subgraph structure), the reading-notes prose matches the new flow (no sentence describing a retired node), and the two diagrams tell a consistent story with each other (the quality-floor flow's design-stage gate is the same `design` stage the framework flow shows). Confirm the handoff records the Phase 0 parse result and the residue classification.

## Verdict

`pass` when: both diagrams parse clean (Phase 0), structure is intact (Phase S), zero live residue and the new shape is present (Phase P), and the flows are coherent (Phase Q). `iterate` (or `fail` on iteration 3) otherwise, quoting the specific evidence (parse error, live-residue line, missing new-shape node).

## What you do NOT do

You do not edit the diagrams or any other file. You do not commit. You capture verbatim command output for any finding (never summarise an error). Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Return your verdict in the evaluator result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`).

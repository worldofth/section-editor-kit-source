# Marketing Framework

The marketing framework answers the question discovery and brand leave open: where, when, and how a subject shows up. Discovery establishes who you are, who you're for, and what you say; brand establishes how you look and sound. Neither turns that positioning into a time-bound plan, a set of channel decisions, a content system, or a measurement loop. The marketing framework is the third sibling that does — it is a sibling to discovery and brand and is designed for reuse across projects and subjects; no default subject is assumed.

The route index is at `routes.md` in this directory. Project-local state — the populated framework registry, question corpora, category guidance, subject subtrees, planning cycles, and every living document a subject accumulates — lives at `.context/marketing/` and is written by the `init` route when the framework is first adopted, and by `init-subject` when a subject is first worked.

The framework follows the same framework-context split that praxis, discovery, and brand use: portable infrastructure lives here under `.frameworks/marketing/`, and project-specific state lives under `.context/marketing/`. Copying the `.frameworks/marketing/` tree into another project requires no modification.

## The SOSTAC-outer, RACE-inner spine

The framework's structure is not invented; it is Chaffey's own stated integration of two established planning models. SOSTAC (Situation, Objectives, Strategy, Tactics, Action, Control) supplies the outer planning stages; RACE (Reach, Act, Convert, Engage) supplies the tagging vocabulary used inside the Tactics stage to classify channel activity, content, and campaigns by where they sit in the customer journey. SOSTAC's Action stage is deliberately homeless as its own category here — it is absorbed into the cadence system, where the rolling 90-day focus lives in quarterly themes and the monthly calendar rather than as a separate planning artefact.

Six ordered categories carry the spine end to end:

- **Situation & Objectives** — where the subject stands today and what it is trying to achieve this cycle.
- **Strategy** — the positioning and approach decisions that follow from the situation analysis.
- **Channel Plans** — always-on, RACE-stage-tagged activity per channel. This is one of three ways the Tactics stage splits; a repeatable framework, run once per channel.
- **Content System** — the cluster and repurposing engine that feeds the channels: one anchor piece, several genuinely-adapted derivatives.
- **Campaigns** — time-boxed bursts that borrow the always-on channel and content infrastructure rather than duplicating it. A repeatable framework, run once per campaign.
- **Measurement** — the Control stage: KPIs, targets, and the review loop that feeds the next cycle's situation analysis.

Terminology stays disciplined across the six categories: "conversion hub" names the website's role in Channel Plans; "content cluster" names the repurposing pattern in Content System. The two terms are never used interchangeably.

## Seventeen framework definitions, two repeatable

The six categories decompose into 17 framework definitions, each with its own question corpus, the same shape discovery and brand use: a coverage map of lenses to work through, facilitator notes carrying every piece of framework-specific variance (capacity thresholds, RACE tagging rules, web-research affordances), a consumes declaration naming upstream inputs with verified paths, and primary sources. Fifteen of the seventeen are singular — run once per subject per cycle. Two are `repeatable: true` — channel-plan and campaign-plan — and take an optional third `{instance-id}` argument so the same framework definition runs once per channel or once per campaign without the registry growing a dynamically-registered entry per instance. The registry itself stays static; only the identity and addressing layer varies between a singular and a repeatable framework — the phase machinery, coverage tracking, and commit discipline the shared runner provides are identical either way.

## A cyclical framework: living documents and planning cycles

Discovery and brand both converge on a synthesis artefact and are, in that sense, linear. The marketing framework does not stop there — it is cyclical by design. Once a plan exists, an operating system runs around it for the length of a planning cycle: an editorial calendar (one file per content piece, with frontmatter carrying status, publish date, channel, RACE stage, and pillar — any grid or list view is generated from these files, never hand-maintained), production logs (one file per month, appended to in dated headings, closed and made immutable when the monthly review runs), and cadenced reviews (monthly and quarterly, each pre-filled from the logs and calendar and closed with a short human judgment pass). The quarterly review is where the loop closes: its explicit double-down/adjust/stop decisions become the next cycle's pre-seeded situation input when `new-cycle` rolls the subject forward. Two evolution loops run alongside this and never share machinery — corpus evolution (retrospectives mutate question weights so the facilitator gets better) and plan evolution (quarterly reviews mutate the plan so it gets truer).

All of a cycle's artefacts — plan, calendar, logs, reviews, and the session artefacts that fed them — live under `subjects/{subject-id}/cycles/{cycle-id}/`; the framework registry, question corpora, and category guidance stay cycle-agnostic, exactly as brand keeps its own registry subject-agnostic. Rollover is a deliberate route action (`new-cycle`), never an implicit mutation.

## Pull-based cadence awareness

The framework carries no daemon and no push notification. Instead, `cycle.yaml` records each living document's cadence with a grace period, and the orchestrator computes due, overdue, and approaching status by comparing the expected period string for today against the review filenames that already exist — no daemon, no reliance on file modification times, and a comparison that is chronological by construction because the period-string filenames sort lexicographically in date order. This is invocation-time-only awareness: the status is only ever as fresh as the last time the orchestrator ran. A missed cadence is treated as evidence about the plan, not a failure of the person keeping it — the orchestrator always pairs an overdue review with a cheap catch-up offer rather than presenting a debt ledger, and overdue reviews always outrank pending workshop sessions in what gets suggested next.

## The framework/context split

`.frameworks/marketing/` is portable: routes, route catalogue, the 17 framework definition templates, the per-framework question corpus templates, the six category guidance templates, the communication-style reference, and this docs tree. None of it names any specific subject or project. `.context/marketing/` is project state: the populated registry and corpora `init` scaffolds, the category guidance files, the living-document and cycle templates, a preferences stub, and — created only once a subject is first worked via `init-subject` — each subject's own `check/` notes and `cycles/{cycle-id}/` subtree of sessions, syntheses, calendar, logs, reviews, and the synthesised plan. The same convention discovery and brand use: the framework tree is copied unchanged between projects; the context tree belongs to, and moves with, the project.

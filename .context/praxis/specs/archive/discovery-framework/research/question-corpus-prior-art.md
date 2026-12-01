# Research: Question Corpus Prior Art

Source: Phase 2 research agent during create-spec for discovery-framework. Prior art on question-corpus-driven conversational systems across UX research, psychometrics, coaching, and LLM prompt ops.

## Headline finding

No existing system combines framework-scoped pools, purpose and expectation as first-class metadata, weight evolution driven by session usage, and coverage-with-emergence selection. Discovery is in novel territory as a whole. However, every mechanic needed has been solved in at least one adjacent field — this is assembly from prior art, not invention from scratch. The `purpose` plus `expectation` pair that encodes "what a good answer surfaces" is the genuinely distinctive contribution and should be the schema centrepiece.

## Five bodies of practice worth borrowing from

### Maze Question Bank (UX research, closest analog)

A Notion database of roughly 350 research questions with a two-level taxonomy: tags (broad subject-matter nouns) and scenarios (finer-grained description of what the question surfaces). Each question carries sample responses, follow-up questions, suggested test-type fit, and template linkage. Static — no weight evolution or usage tracking — but the closest thing to what we are building. Steal the two-level taxonomy pattern (framework plus lens) for our question hierarchy.

### Item Response Theory and psychometric item banks

Educational assessment has spent 60 years solving "which questions produce signal." Items are calibrated against real response data producing discrimination (a — does the item separate depth from surface), difficulty (b — how much effort to answer well), and guessing (c) parameters. Items carry identifier, author, source, content area, depth-of-knowledge, item-type, IRT params, classical test theory stats, and usage/exposure counts. Standard exchange formats exist (QTI, LRMI, CEDS). Item-Writing Flaw rubrics let you pre-score quality before deployment without needing response data yet.

We skip the full IRT math (overkill for conversational use) but borrow the concepts: discrimination translates to "does this question reliably produce depth differentiation across respondents", the rich lifecycle metadata maps directly to our status field (draft, active, retired, merged-into), and the Item-Writing Flaw rubric is a cheap admission gate for the draft-to-active transition.

### Motivational Interviewing OARS and Socratic taxonomies

Coaching and therapy do not maintain versioned question banks with rich metadata, but they do classify questions by purpose — exactly what our purpose field captures. Richard Paul's Socratic taxonomy has six types: clarification, probing assumptions, probing reasons and evidence, viewpoints and perspectives, probing implications, and question-the-question. CBT question categories include clarifying, challenging assumptions, and exploring consequences — each with a deployment rule ("use X when Y is happening"). Motivational Interviewing OARS treats question-class itself as a structural category with sub-types for reflection.

The key idea to borrow: every question carries a deploy-when rule. Therapists do not pick questions by topic; they pick by session state. Worth adding as an optional deployment-hint field on questions.

### LLM prompt ops (Langfuse, PromptLayer, Braintrust, Maxim, Traceloop)

This is where feedback-loop mechanics live. Conventions to borrow include versioning everything (prompts are versioned with prod-a/prod-b labels), storing multiple scores per invocation with quality rubrics, keeping examples alongside prompts (selected text, context-of-use, average score, example outputs, model and params version), using evaluation-driven iteration loops (define, test, diagnose, fix), employing LLM-as-judge for automated quality scoring at scale, and applying tags to prompt-response pairs for diversity monitoring. We borrow version-on-every-revision, rolling aggregate quality scores, and the LLM-as-judge pattern for automated depth scoring during retrospectives.

### Computerized Adaptive Testing (CAT)

CAT solves the coverage-versus-emergence tension that we face in session flow. Every item pick balances three forces: content balance (the blueprint says test must cover domains proportionally), information gain (pick the item most diagnostic for this respondent's current estimated state), and exposure control (do not overuse strong items). Selection algorithms combine these into a single index.

Translated to discovery: maintain a coverage vector per session tracking which lenses have been touched and to what depth, then on each turn score candidate questions by `α · coverage_need + β · emergence_fit + γ · weight − δ · recent_exposure`. The α and β coefficients are tunable — higher α early in session to drive coverage, β dominates once threshold coverage is reached. Stopping criteria from CAT translates to framework-complete signal: when all lenses have been sufficiently probed, session can close.

## Consolidated metadata fields

Across item banks, Maze, prompt libraries, and coaching taxonomies, the established field set is:

Identity: id (universal), text (question wording), version or revision history, author or source, created_at, updated_at.

Semantic classification: framework or content area, tags array (broad subject matter), scenarios or sub-taxonomy array (finer grain), purpose or lens or question type (Socratic or MI pattern — clarification versus challenge versus reframe), expected answer type or depth of knowledge.

Deployment hints: deploy_when or precondition (CBT pattern), follow_up_questions array, sample_responses array, adjacent_questions array, enemy_items (items that should not co-appear).

Quality and performance: weight or quality score, discrimination (does this question separate surface from depth), difficulty, usage_count or exposure, last_used_at, avg_depth_score (rolling average), flaw_flags array (leading, double-barreled, vague, assumption-laden).

Lifecycle: status (draft, active, under_review, retired, merged-into:{id}), review_due_at.

## What discovery will carry in v1

The question corpus schema for v1 will carry: id, text, purpose (what angle or lens it opens), expectation (what a good answer surfaces — the rubric), weight (1-5 matching praxis's scale), lens (from the framework's coverage map), status (draft, active, retired, merged-into), summary, created_at, plus history array tracking weight changes with reason.

Deployment hints, discrimination metrics, recent-exposure tracking, and LLM-as-judge automated scoring are deferred to post-v1 — we start with manual weight assignment during retrospectives and earn the more sophisticated machinery when corpus usage data warrants it. Item-Writing Flaw rubric is deferred but worth documenting as a future addition.

## Feedback-loop pattern chosen

Three feedback-loop patterns exist in prior art: IRT calibration (rigorous statistics requiring closed-form correctness), evaluation-driven iteration from prompt ops (metrics, test variants, diagnose, fix with versioning), and rubric-first pre-scoring (Item-Writing Flaw checklist). Discovery adopts evaluation-driven iteration as the primary loop — retrospectives read structured session-artefact signal, promote weights based on rolling usage evidence, version questions on revision. Rubric-first pre-scoring enters later as a draft-admission gate. IRT's concept (discrimination) informs how we think about weight promotion without bringing the full math.

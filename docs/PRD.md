# PilotDeck PRD

## Document Info

- Product: `PilotDeck`
- Version: `0.1`
- Status: `Drafted for MVP kickoff`
- Owner: `Omar Trkzi`
- Date: `2026-04-21`

## One-Line Summary

PilotDeck turns customer discovery material into a prioritized GenAI backlog, recommended pilot, architecture brief, evaluation plan, and rollout narrative.

## Why This Matters

Many portfolio projects show how to call a model.

Far fewer show how to identify the right GenAI opportunities in the first place, qualify them with business stakeholders, and frame them as a deployment program instead of a novelty demo. That upstream work is central to AI deployment, solutions engineering, and technical success roles.

PilotDeck is meant to make that upstream work visible and tangible.

## Problem Statement

When enterprise teams begin exploring GenAI, they often have:

- scattered interview notes
- partial process documentation
- conflicting stakeholder goals
- unclear success metrics
- too many candidate use cases
- no clear way to compare feasibility against business value

The result is predictable:

- teams start with the loudest idea instead of the best one
- pilots are chosen without enough data-readiness or workflow clarity
- executives get vague slideware instead of a credible implementation path
- engineering inherits weak requirements and unclear evaluation criteria

PilotDeck solves that by converting raw discovery inputs into structured decisions.

## Product Vision

PilotDeck should feel like the operating system for the first phase of enterprise GenAI adoption.

By the end of a session, a user should be able to say:

- these are the best candidate use cases
- this is the one we should pilot first
- this is why
- this is the technical shape of the solution
- these are the risks and guardrails
- these are the KPIs we will use to determine if the pilot worked

## Target Users

### Primary User

`AI Deployment Engineer / Solutions Lead`

Needs:

- a structured way to move from discovery to recommendation
- a tool that helps bridge business and technical conversations
- reusable outputs for customer workshops and follow-ups

### Secondary User

`Business Sponsor / Operations Leader`

Needs:

- clear prioritization instead of abstract AI brainstorming
- visibility into ROI, risk, and operational fit
- an executive summary that can be shared internally

### Tertiary User

`Technical Stakeholder / Engineering Manager`

Needs:

- a concrete view of data dependencies and system boundaries
- an evaluation plan before implementation begins
- a phased rollout path instead of a fuzzy prototype request

## Jobs To Be Done

- When I finish customer discovery, I want a qualified GenAI backlog so I can recommend next steps confidently.
- When executives ask which pilot to fund first, I want a defensible prioritization model instead of intuition.
- When engineering asks what to build, I want a solution brief with data, tooling, and guardrail requirements already framed.
- When we prepare a pilot, I want KPIs, risks, and evaluation criteria defined before rollout.

## Product Principles

1. `Structured over clever`
   The product must turn ambiguity into structured output, not just produce persuasive prose.

2. `Business-first, technically credible`
   Every recommendation must be understandable to business stakeholders and defensible to engineers.

3. `Comparative, not absolute`
   The product is most useful when it compares candidate opportunities against each other.

4. `Pilot-ready by default`
   Every top-ranked use case should naturally lead into an implementation path.

5. `Exportable outputs matter`
   The value is not just in the interface. It is in what the user can carry into workshops, follow-ups, and decisions.

## Goals

### MVP Goals

- Turn uploaded discovery material into structured candidate use cases
- Score use cases across value, feasibility, risk, and data readiness
- Recommend one pilot candidate with justification
- Generate a technical solution brief
- Generate a basic evaluation and guardrails plan
- Generate an executive-ready summary view

### Success Criteria

- A first-time user can go from uploaded notes to recommended pilot in under 15 minutes
- The generated backlog feels concrete enough to discuss in a real stakeholder meeting
- The recommended pilot includes clear reasons, dependencies, and rollout phases
- The outputs are strong enough to sit alongside `ResolveOps` as the next-step implementation artifact

## Non-Goals

- Full workflow automation across enterprise systems
- Actual deployment orchestration of the pilot workload
- Deep CRM / ERP / ticketing integrations in MVP
- Real-time multi-user collaboration in MVP
- Production-grade spreadsheet editing or slide-building

## MVP Scope

## 1. Intake Workspace

Users can create a workspace and upload or paste:

- customer interview notes
- SOPs
- process descriptions
- KPI targets
- pain point summaries
- business constraints

The system should normalize this input into:

- business objectives
- workflow steps
- known bottlenecks
- available data signals
- compliance / policy constraints

## 2. Use-Case Backlog Board

The model generates candidate use cases as structured cards.

Each card includes:

- title
- workflow stage
- user persona
- problem statement
- expected business outcome
- suggested AI pattern
  Examples:
  - retrieval assistant
  - draft generation
  - classification / routing
  - summarization
  - agentic workflow
- required systems or data

## 3. Prioritization Matrix

Each use case is scored on:

- business value
- implementation feasibility
- data readiness
- operational risk
- stakeholder clarity
- time-to-value

The UI should support:

- weighted scoring
- quadrant visualization
- filtering by team, function, or workflow stage
- selecting one candidate as the recommended pilot

## 4. Solution Brief

For the recommended pilot, the system generates:

- recommended system shape
- likely model/tooling approach
- required data sources
- human-in-the-loop points
- risks and guardrails
- dependencies and assumptions
- implementation phases

The brief must feel like a deployment engineer’s working document, not a generic AI suggestion.

## 5. Evaluation and Guardrails Planner

The system proposes:

- quality dimensions to evaluate
- sample eval cases
- failure taxonomy
- operational guardrails
- escalation criteria
- rollout KPIs

This is the bridge from `PilotDeck` into `ResolveOps`.

## 6. Executive Memo

The product produces an exportable summary with:

- business problem
- shortlisted use cases
- selected pilot
- why this pilot won
- expected ROI / operational benefit
- major risks
- phased rollout recommendation

## Post-MVP Expansion

- Scenario comparison across multiple departments
- Portfolio-level roadmap planning across quarters
- Cost modeling
- Role-based commenting and approvals
- Live connectors to CRM / ticketing / analytics sources
- Slide and PDF export
- Reusable industry templates
- Red-team review mode for weak assumptions
- Direct handoff into a working prototype generator

## Representative Scenarios

The MVP should ship with seeded examples so the portfolio demo is understandable immediately.

Suggested scenario packs:

- E-commerce support and returns
- Airline disruption communications
- Insurance claims intake
- Internal knowledge operations for SaaS support

## Functional Requirements

### FR1: Workspace Creation

Users can create a named workspace and choose an industry template or start from scratch.

### FR2: Artifact Ingestion

Users can upload files or paste text notes into the workspace.

### FR3: Structured Discovery Extraction

The system extracts standardized discovery entities from the artifacts.

### FR4: Candidate Use-Case Generation

The system generates a set of structured use-case candidates with evidence references.

### FR5: Scoring Engine

The system assigns model-generated baseline scores and allows manual weighting.

### FR6: Recommendation Engine

The system recommends one pilot candidate and explains why alternatives ranked lower.

### FR7: Solution Brief Generation

The system generates a detailed recommended architecture and rollout brief.

### FR8: Evaluation Planner

The system generates an initial eval and guardrails plan for the recommended pilot.

### FR9: Exportable Summary

The system generates an executive summary that can be copied or exported.

## AI System Design

## Model and API Strategy

The app should use the `Responses API` as the primary interaction surface.

### Planned OpenAI Features

- `File search` for uploaded discovery artifacts and supporting evidence
- `Structured outputs` for use-case cards, scoring objects, and solution briefs
- `Background mode` for longer-running ingestion and analysis steps
- `Webhooks` for asynchronous job completion
- `Evals` for measuring output quality and recommendation consistency

### Why This Matters

This architecture keeps the product aligned with real deployment patterns instead of brittle synchronous prompt chaining.

## High-Level AI Workflow

1. User creates workspace
2. User uploads notes and docs
3. Files are indexed for retrieval
4. Model extracts structured discovery entities
5. Model generates candidate use cases
6. Scoring layer ranks candidates
7. Model generates solution brief for the selected pilot
8. Model generates eval and guardrails plan
9. Product renders exportable executive memo

## Data Model

Core entities:

- `workspace`
- `artifact`
- `extracted_signal`
- `use_case`
- `score_profile`
- `pilot_recommendation`
- `solution_brief`
- `eval_plan`
- `executive_memo`

## UX Requirements

- The product should feel deliberate and enterprise-grade, not playful or consumer-chat oriented.
- The main motion should reinforce flow progression from discovery to decision.
- Every major output should show provenance:
  - user input
  - extracted signals
  - recommendation
- The prioritization matrix should be visually legible in under 10 seconds.
- Export surfaces must read cleanly without explanation from the product author.

## Technical Architecture

Suggested implementation shape:

- Next.js app router frontend
- Route handlers for workspace and analysis APIs
- Postgres for persisted workspace metadata
- OpenAI file-backed retrieval for uploaded artifacts
- Background job table for long-running ingestion / analysis stages
- Vercel preview and production environments

## Deployment Plan

### Environments

- `local`
- `preview`
- `production`

If available on the plan, add a dedicated `staging` custom environment on Vercel for demo rehearsal and smoke validation before production promotion.

### Environment Variables

- `OPENAI_API_KEY`
- `OPENAI_WEBHOOK_SECRET`
- `DATABASE_URL`
- `NEXT_PUBLIC_APP_ENV`
- `APP_BASE_URL`

### Deployment Workflow

1. Develop locally
2. Push to branch for preview deployment
3. Review seeded scenario behavior
4. Validate recommendation outputs and exec memo quality
5. Promote to production

## Risks

- AI outputs may overstate feasibility without enough hard operational evidence
- Business value scoring can appear more certain than it really is
- Poorly structured uploads can degrade recommendation quality
- The product can drift into “fancy summarizer” territory if the comparative backlog view is weak

## Mitigations

- Use structured outputs everywhere critical
- Show evidence references next to use-case cards
- Make scoring dimensions explicit and adjustable
- Build evals that test recommendation consistency and unsupported claims
- Seed the MVP with strong scenario packs for portfolio demos

## Metrics

Product metrics:

- time from workspace creation to recommended pilot
- number of shortlisted use cases reviewed per session
- frequency of manual score adjustments
- executive memo export rate

Quality metrics:

- recommendation agreement with rubric-based human review
- unsupported-claim rate
- extraction completeness score
- eval pass rate for generated solution briefs

## Why This Project Strengthens the Portfolio

PilotDeck shows a different part of the same professional muscle:

- `ResolveOps` shows how to deploy an AI workflow
- `PilotDeck` shows how to decide which workflow should exist in the first place

That combination is much stronger than shipping multiple similar AI demos.

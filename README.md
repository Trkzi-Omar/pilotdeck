# PilotDeck

PilotDeck is a GenAI roadmap and use-case prioritization studio for enterprise teams.

It is designed to demonstrate the part of AI deployment work that happens before implementation: turning messy discovery artifacts into a qualified backlog, a technical recommendation, and a rollout plan that both engineers and executives can act on.

## Why This Project Exists

PilotDeck is the third pillar of the portfolio:

- `Orbital Window` proves product taste, external data integration, and user-facing interaction design
- `ResolveOps` proves AI application deployment, guardrails, evals, and operations thinking
- `PilotDeck` proves discovery, prioritization, solution design, and executive communication

Together, those three projects tell a more complete story for AI deployment, solutions engineering, and technical success roles.

## Product Thesis

Most GenAI demos skip the hardest upstream problem: choosing the right use cases.

PilotDeck exists to help a deployment engineer or solutions lead:

- ingest customer interviews, SOPs, KPIs, and pain points
- generate a structured backlog of candidate AI use cases
- score each use case for value, feasibility, risk, and data readiness
- recommend which pilot should happen first
- generate an architecture brief, evaluation plan, and rollout path
- export an executive-ready summary for stakeholder review

## Core Surfaces

- Intake workspace
- Use-case backlog board
- Prioritization matrix
- Solution brief view
- KPI and guardrails planner
- Executive memo export

## Documentation

- [docs/PRD.md](/Users/trkzi.omar/side/pilotdeck/docs/PRD.md)
- [docs/delivery-plan.md](/Users/trkzi.omar/side/pilotdeck/docs/delivery-plan.md)
- [docs/portfolio-rationale.md](/Users/trkzi.omar/side/pilotdeck/docs/portfolio-rationale.md)
- [project-assets/portfolio-summary.md](/Users/trkzi.omar/side/pilotdeck/project-assets/portfolio-summary.md)

## Live App

- Production: [pilotdeck.vercel.app](https://pilotdeck.vercel.app)
- Studio: [pilotdeck.vercel.app/studio](https://pilotdeck.vercel.app/studio)
- Repository: [github.com/Trkzi-Omar/pilotdeck](https://github.com/Trkzi-Omar/pilotdeck)

## MVP Features

- Scenario-driven discovery intake for e-commerce, airline disruption, and insurance claims teams
- Weighted prioritization engine that ranks candidate AI use cases by value, feasibility, data readiness, risk control, and time-to-value
- Recommended pilot brief with phased rollout, dependencies, guardrails, evaluation dimensions, and KPI suggestions
- Executive memo export and Markdown report download
- Local workspace saving for demo flows, with stale analysis intentionally discarded across deployments for safer reloads

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- Postgres
- OpenAI Responses API
- OpenAI file search
- OpenAI evals
- OpenAI background mode
- OpenAI webhooks
- Vercel

## Status

PilotDeck is now a deployed MVP on Vercel. The current version is intentionally deterministic and works without external credentials so it remains reliable as a portfolio demo.

Next expansion points are already defined in the PRD:

- add OpenAI-assisted artifact synthesis and solution-brief enrichment
- persist workspaces in Postgres instead of browser local storage
- introduce collaborative review, versioning, and export templates for customer-facing use

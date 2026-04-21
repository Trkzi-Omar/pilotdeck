# PilotDeck

Live demo: [pilotdeck.vercel.app](https://pilotdeck.vercel.app)
Repository: [github.com/Trkzi-Omar/pilotdeck](https://github.com/Trkzi-Omar/pilotdeck)

## Summary

PilotDeck is a GenAI roadmap and prioritization studio built for the part of deployment work that happens before implementation. It turns discovery notes, workflow context, pain points, constraints, systems, and success metrics into a ranked backlog of AI use cases, a recommended first pilot, and an executive-ready rollout memo.

## Why It Matters For AI Deployment Roles

Most portfolio projects jump directly to the model call. PilotDeck shows the earlier work that strong deployment engineers and technical success leads actually do: framing the business problem, qualifying candidate use cases, reasoning about feasibility and risk, and turning messy discovery into a pilot that can be defended with both engineering teams and senior stakeholders.

## MVP Scope

- seeded industry packs for e-commerce support, airline disruption communications, and insurance claims operations
- weighted scoring across value, feasibility, data readiness, risk control, time-to-value, and stakeholder clarity
- backlog board and prioritization matrix
- recommended pilot brief with dependencies, phased rollout, guardrails, evaluation dimensions, and KPI suggestions
- executive memo copy/export and Markdown report download

## Technical Notes

- Built with Next.js 16, React 19, TypeScript, Tailwind CSS, Zod, and Vercel
- Uses a deterministic analysis engine so the app is useful without secrets and stays stable as a portfolio demo
- API validation returns structured field errors, and the client surfaces them as actionable messages
- Saved local workspaces intentionally preserve only draft state across deploys to avoid stale analysis crashes after schema changes

## Screenshots

- Home: `project-assets/screenshots/pilotdeck-home.png`
- Studio: `project-assets/screenshots/pilotdeck-studio.png`

## Suggested Portfolio Angle

PilotDeck complements ResolveOps and Orbital Window by showing upstream product and advisory work: use-case qualification, prioritization, solution design, and executive communication. Together, the three projects tell a fuller story for AI deployment, solutions engineering, and technical success roles.

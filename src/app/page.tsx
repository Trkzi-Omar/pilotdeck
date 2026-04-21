import Link from "next/link"
import {
  ArrowRight,
  ClipboardList,
  Radar,
  Rows3,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import { scenarioPacks } from "@/lib/pilotdeck/scenario-packs"

const pillars = [
  {
    title: "Ingest discovery material",
    body: "Capture workshop notes, SOP fragments, constraints, metrics, and systems without pretending they are implementation-ready.",
    icon: Rows3,
  },
  {
    title: "Compare candidate opportunities",
    body: "Generate and score multiple use cases so the first pilot is chosen deliberately instead of politically.",
    icon: Radar,
  },
  {
    title: "Bridge into deployment",
    body: "Produce the solution brief, KPI frame, and guardrails that turn a fuzzy idea into a real build plan.",
    icon: ClipboardList,
  },
]

const differentiators = [
  "Not a chatbot surface",
  "Not a slide generator",
  "Comparative prioritization built in",
  "Designed to hand off into ResolveOps",
]

export default function HomePage() {
  return (
    <main className="pilotdeck-home">
      <section className="pilotdeck-home-shell">
        <div className="pilotdeck-masthead">
          <div className="pilotdeck-brandmark">
            <span>PD</span>
          </div>
          <div className="min-w-0">
            <p className="pilotdeck-label">PilotDeck // strategic studio</p>
            <h2 className="mt-2 font-display text-3xl leading-none font-semibold tracking-[-0.05em] text-slate-950 sm:text-4xl">
              A decision room for qualifying GenAI bets before implementation starts.
            </h2>
          </div>
          <div className="pilotdeck-ledger">
            <span>Opportunity archive</span>
            <span>Pilot shortlist</span>
            <span>Executive memo</span>
          </div>
        </div>

        <div className="pilotdeck-home-hero">
          <div className="pilotdeck-chip-row">
            <span className="pilotdeck-chip">GenAI roadmap studio</span>
            <span className="pilotdeck-chip">Portfolio pillar 03</span>
          </div>

          <div className="mt-7 grid gap-8 xl:grid-cols-[1.08fr_0.92fr] xl:items-start">
            <div>
              <h1 className="max-w-5xl font-display text-5xl leading-[0.88] font-semibold tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-7xl">
                Decide what the first AI pilot should be before the build even starts.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-700 sm:text-xl">
                PilotDeck is built for the part of deployment work that most demos skip:
                discovery, prioritization, solution framing, guardrails, and executive
                communication.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link className="pilotdeck-button-primary" href="/studio">
                  <Sparkles size={18} />
                  <span>Open the studio</span>
                </Link>
                <a
                  className="pilotdeck-button-secondary"
                  href="https://github.com/Trkzi-Omar/pilotdeck"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ArrowRight size={18} />
                  <span>View the repo</span>
                </a>
              </div>
            </div>

            <div className="pilotdeck-home-summary">
              <p className="pilotdeck-label">What a hiring manager should infer</p>
              <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-700">
                <li>- You can translate ambiguous business input into structured technical decisions.</li>
                <li>- You know how to qualify a backlog instead of chasing the loudest use case.</li>
                <li>- You treat evaluation and guardrails as part of the plan, not an afterthought.</li>
              </ul>
              <div className="mt-6 rounded-[1.4rem] border border-slate-200 bg-white/80 p-4">
                <p className="pilotdeck-label">Seeded scenarios</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {scenarioPacks.map((scenario) => (
                    <span key={scenario.id} className="pilotdeck-pill">
                      {scenario.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-5 md:grid-cols-3">
          {pillars.map(({ title, body, icon: Icon }) => (
            <article key={title} className="pilotdeck-card pilotdeck-card-subtle">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                <Icon size={18} />
              </div>
              <h2 className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">{body}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
          <div className="pilotdeck-card pilotdeck-card-hero">
            <p className="pilotdeck-label">Product thesis</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-slate-950">
              The missing step between customer workshops and a real AI deployment plan.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
              Orbital Window proves product range. ResolveOps proves deployment. PilotDeck
              fills the upstream gap: choosing the right pilot, explaining why it should
              exist, and framing the rollout before engineering starts building.
            </p>
          </div>

          <div className="pilotdeck-card">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} />
              <p className="pilotdeck-label">Differentiators</p>
            </div>
            <div className="mt-5 grid gap-3">
              {differentiators.map((item) => (
                <div key={item} className="rounded-[1.15rem] border border-slate-200 bg-white/80 px-4 py-3 text-sm font-medium text-slate-800">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      </section>
    </main>
  )
}

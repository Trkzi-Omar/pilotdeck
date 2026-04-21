"use client"

import {
  startTransition,
  useDeferredValue,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"
import {
  ArrowRight,
  BriefcaseBusiness,
  ClipboardList,
  Copy,
  Download,
  Factory,
  FileUp,
  Gauge,
  LoaderCircle,
  Radar,
  Save,
  Sparkles,
  Target,
} from "lucide-react"

import { DEFAULT_WEIGHTS, scenarioPacks } from "@/lib/pilotdeck/scenario-packs"
import type { PilotAnalysis } from "@/lib/pilotdeck/types"

type FormDraft = {
  workspaceName: string
  companyName: string
  scenarioPackId: string
  primaryObjective: string
  discoveryNotes: string
  workflowNotes: string
  painPoints: string
  successMetrics: string
  constraints: string
  systemsText: string
  dataAssetsText: string
  stakeholdersText: string
  weights: typeof DEFAULT_WEIGHTS
}

type SavedWorkspace = {
  id: string
  savedAt: string
  draft: FormDraft
  analysis: PilotAnalysis | null
}

const STORAGE_KEY = "pilotdeck-workspaces"
const STORAGE_EVENT = "pilotdeck-workspaces-updated"
const DISCOVERY_NOTES_LIMIT = 8000

const initialScenario = scenarioPacks[0]

function draftFromScenario(scenarioId: string): FormDraft {
  const scenario = scenarioPacks.find((pack) => pack.id === scenarioId) ?? initialScenario

  return {
    workspaceName: scenario.starterDraft.workspaceName,
    companyName: scenario.starterDraft.companyName,
    scenarioPackId: scenario.id,
    primaryObjective: scenario.starterDraft.primaryObjective,
    discoveryNotes: scenario.starterDraft.discoveryNotes,
    workflowNotes: scenario.starterDraft.workflowNotes,
    painPoints: scenario.starterDraft.painPoints,
    successMetrics: scenario.starterDraft.successMetrics,
    constraints: scenario.starterDraft.constraints,
    systemsText: scenario.starterDraft.systems.join("\n"),
    dataAssetsText: scenario.starterDraft.dataAssets.join("\n"),
    stakeholdersText: scenario.starterDraft.stakeholders.join("\n"),
    weights: { ...DEFAULT_WEIGHTS },
  }
}

function parseLines(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function buildMarkdownReport(analysis: PilotAnalysis) {
  const alternatives = analysis.alternatives
    .map((item) => `- ${item.title} (${item.score.total}/100)`)
    .join("\n")

  return `# ${analysis.workspaceName}\n\n${analysis.headline}\n\n## Summary\n\n${analysis.summary}\n\n## Recommended pilot\n\n- Title: ${analysis.recommendedPilot.title}\n- Pattern: ${analysis.recommendedPilot.aiPattern}\n- Persona: ${analysis.recommendedPilot.persona}\n- Total score: ${analysis.recommendedPilot.score.total}/100\n- Band: ${analysis.recommendedPilot.recommendationBand}\n\n## Why now\n\n${analysis.recommendedPilot.whyNow}\n\n## Dependencies\n\n${analysis.recommendedPilot.dependencies
    .map((item) => `- ${item}`)
    .join("\n")}\n\n## Guardrails\n\n${analysis.recommendedPilot.guardrails
    .map((item) => `- ${item}`)
    .join("\n")}\n\n## KPIs\n\n${analysis.recommendedPilot.kpis
    .map((item) => `- ${item}`)
    .join("\n")}\n\n## Alternatives\n\n${alternatives}\n\n## Executive memo\n\n${analysis.executiveMemo}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isFormDraft(value: unknown): value is FormDraft {
  if (!isRecord(value) || !isRecord(value.weights)) {
    return false
  }

  const keys: Array<keyof Omit<FormDraft, "weights">> = [
    "workspaceName",
    "companyName",
    "scenarioPackId",
    "primaryObjective",
    "discoveryNotes",
    "workflowNotes",
    "painPoints",
    "successMetrics",
    "constraints",
    "systemsText",
    "dataAssetsText",
    "stakeholdersText",
  ]

  const hasValidScenario = scenarioPacks.some((pack) => pack.id === value.scenarioPackId)
  const weightKeys = Object.keys(DEFAULT_WEIGHTS) as Array<keyof typeof DEFAULT_WEIGHTS>
  const weights = value.weights as Record<string, unknown>
  const hasValidWeights = weightKeys.every((key) => {
    const weight = weights[key]
    return typeof weight === "number" && weight >= 0 && weight <= 5
  })

  return hasValidScenario && hasValidWeights && keys.every((key) => typeof value[key] === "string")
}

function isPilotAnalysis(value: unknown): value is PilotAnalysis {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.workspaceName === "string" &&
    typeof value.headline === "string" &&
    typeof value.summary === "string" &&
    typeof value.executiveMemo === "string" &&
    Array.isArray(value.prioritySignals) &&
    Array.isArray(value.backlog) &&
    Array.isArray(value.alternatives) &&
    isRecord(value.recommendedPilot)
  )
}

function isSavedWorkspace(value: unknown): value is SavedWorkspace {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === "string" &&
    typeof value.savedAt === "string" &&
    isFormDraft(value.draft) &&
    (value.analysis === null || isPilotAnalysis(value.analysis))
  )
}

function loadSavedWorkspaces(): SavedWorkspace[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY)
      return []
    }

    return parsed.filter(isSavedWorkspace).map((workspace) => ({
      ...workspace,
      analysis: null,
    }))
  } catch {
    window.localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

function subscribeSavedWorkspaces(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {}
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      onStoreChange()
    }
  }

  window.addEventListener("storage", handleStorage)
  window.addEventListener(STORAGE_EVENT, onStoreChange)

  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(STORAGE_EVENT, onStoreChange)
  }
}

function summarizeValidationIssues(issues: unknown) {
  if (!isRecord(issues) || !isRecord(issues.fieldErrors)) {
    return "Invalid workspace input."
  }

  const entries = Object.entries(issues.fieldErrors)
    .filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].length > 0)
    .slice(0, 3)

  if (!entries.length) {
    return "Invalid workspace input."
  }

  return entries
    .map(([field, messages]) => `${field}: ${messages[0]}`)
    .join(" | ")
}

function MetricTile({
  label,
  value,
  detail,
}: {
  label: string
  value: string
  detail: string
}) {
  return (
    <div className="pilotdeck-card pilotdeck-card-subtle">
      <p className="pilotdeck-label">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
    </div>
  )
}

function Matrix({
  analysis,
}: {
  analysis: PilotAnalysis
}) {
  const backlog = analysis.backlog

  return (
    <div className="pilotdeck-card overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="pilotdeck-label">Prioritization matrix</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            Value versus feasibility
          </h3>
        </div>
        <div className="pilotdeck-inline-note">Bubble size = weighted total score</div>
      </div>
      <div className="relative mt-8 rounded-[1.8rem] border border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.7),rgba(243,244,246,0.92))] p-6">
        <div className="grid h-[20rem] grid-cols-2 grid-rows-2 overflow-hidden rounded-[1.4rem] border border-slate-200">
          <div className="border-b border-r border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Design later
            </p>
          </div>
          <div className="border-b border-slate-200 bg-emerald-50/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Strong pilot zone
            </p>
          </div>
          <div className="border-r border-slate-200 bg-amber-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              Needs operating cleanup
            </p>
          </div>
          <div className="bg-slate-100/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Fast follower
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-6 bottom-3 flex justify-between px-4 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-slate-400">
          <span>Lower feasibility</span>
          <span>Higher feasibility</span>
        </div>
        <div className="pointer-events-none absolute inset-y-6 left-3 flex flex-col justify-between py-4 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-slate-400 [writing-mode:vertical-rl] [transform:rotate(180deg)]">
          <span>Higher value</span>
          <span>Lower value</span>
        </div>
        <div className="absolute inset-6">
          {backlog.map((item) => {
            const left = `${item.score.feasibility}%`
            const bottom = `${item.score.businessValue}%`
            const size = `${26 + item.score.total * 0.4}px`
            const isPrimary = item.id === analysis.recommendedPilot.id

            return (
              <div
                key={item.id}
                className="group absolute -translate-x-1/2 translate-y-1/2"
                style={{ left, bottom }}
              >
                <div
                  className={`pilotdeck-matrix-dot ${
                    isPrimary ? "pilotdeck-matrix-dot-active" : ""
                  }`}
                  style={{ width: size, height: size }}
                >
                  <span className="pilotdeck-matrix-tooltip">
                    {item.title} - {item.score.total}/100
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function UseCaseCard({
  item,
  primary,
}: {
  item: PilotAnalysis["backlog"][number]
  primary?: boolean
}) {
  return (
    <article className={`pilotdeck-card ${primary ? "pilotdeck-card-hero" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="pilotdeck-label">{item.workflowStage}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            {item.title}
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{item.summary}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="pilotdeck-pill">{item.recommendationBand}</span>
          <span className="pilotdeck-score">{item.score.total}/100</span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          ["Value", item.score.businessValue],
          ["Feasibility", item.score.feasibility],
          ["Data", item.score.dataReadiness],
          ["Risk", 100 - item.score.operationalRisk],
          ["Time", item.score.timeToValue],
          ["Clarity", item.score.stakeholderClarity],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[1.2rem] border border-slate-200 bg-white/80 p-3">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
              {label}
            </p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <div className="rounded-[1.4rem] border border-slate-200 bg-white/70 p-4">
            <p className="pilotdeck-label">Why this candidate</p>
            <p className="mt-2 text-sm leading-7 text-slate-700">{item.whyNow}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.3rem] border border-slate-200 bg-white/70 p-4">
              <p className="pilotdeck-label">Dependencies</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                {item.dependencies.map((dependency) => (
                  <li key={dependency}>- {dependency}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.3rem] border border-slate-200 bg-white/70 p-4">
              <p className="pilotdeck-label">Evidence from discovery</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                {(item.evidence.length ? item.evidence : [item.expectedOutcome]).map((evidence) => (
                  <li key={evidence}>- {evidence}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.4rem] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(239,246,255,0.85))] p-4">
            <p className="pilotdeck-label">Solution shape</p>
            <p className="mt-3 text-sm leading-7 text-slate-700">{item.solutionShape}</p>
          </div>

          <div className="rounded-[1.4rem] border border-slate-200 bg-white/70 p-4">
            <p className="pilotdeck-label">Phased rollout</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
              {item.phases.map((phase) => (
                <li key={phase}>- {phase}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  )
}

export function PilotDeckStudio() {
  const [draft, setDraft] = useState<FormDraft>(() => draftFromScenario(initialScenario.id))
  const [analysis, setAnalysis] = useState<PilotAnalysis | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [message, setMessage] = useState(
    "Select a scenario, tighten the inputs, then generate a pilot recommendation."
  )

  const savedWorkspaces = useSyncExternalStore(
    subscribeSavedWorkspaces,
    loadSavedWorkspaces,
    () => []
  )

  const deferredDiscoveryNotes = useDeferredValue(draft.discoveryNotes)

  const activeScenario = useMemo(() => {
    return scenarioPacks.find((item) => item.id === draft.scenarioPackId) ?? initialScenario
  }, [draft.scenarioPackId])

  const noteHealth = useMemo(() => {
    return {
      sentenceCount: deferredDiscoveryNotes
        .split(/(?<=[.!?])\s+/)
        .map((item) => item.trim())
        .filter(Boolean).length,
      systemsCount: parseLines(draft.systemsText).length,
      metricsCount: parseLines(draft.successMetrics).length,
    }
  }, [deferredDiscoveryNotes, draft.systemsText, draft.successMetrics])

  function persistWorkspaces(nextWorkspaces: SavedWorkspace[]) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextWorkspaces))
      window.dispatchEvent(new Event(STORAGE_EVENT))
    } catch {
      setMessage("Unable to write to local storage in this browser context.")
    }
  }

  function updateDraft<K extends keyof FormDraft>(key: K, value: FormDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function loadScenario(scenarioId: string) {
    const nextDraft = draftFromScenario(scenarioId)
    setDraft(nextDraft)
    setAnalysis(null)
    setMessage(`Loaded the ${scenarioPacks.find((item) => item.id === scenarioId)?.name} starter pack.`)
  }

  async function handleFileImport(fileList: FileList | null) {
    const file = fileList?.[0]
    if (!file) {
      return
    }

    const importedText = await file.text()
    const nextDiscoveryNotes = `${draft.discoveryNotes.trim()}\n\nImported artifact: ${file.name}\n${importedText}`.trim()
    const cappedDiscoveryNotes = nextDiscoveryNotes.slice(0, DISCOVERY_NOTES_LIMIT)

    updateDraft(
      "discoveryNotes",
      cappedDiscoveryNotes
    )
    setMessage(
      nextDiscoveryNotes.length > DISCOVERY_NOTES_LIMIT
        ? `Imported ${file.name}, then trimmed discovery notes to the ${DISCOVERY_NOTES_LIMIT}-character MVP limit.`
        : `Imported ${file.name} into discovery notes.`
    )
  }

  async function runAnalysis() {
    if (isPending) {
      return
    }

    setIsPending(true)
    setMessage("Running the prioritization engine and generating the pilot brief.")

    try {
      const payload = {
        workspaceName: draft.workspaceName,
        companyName: draft.companyName,
        industry: activeScenario.industry,
        scenarioPackId: draft.scenarioPackId,
        primaryObjective: draft.primaryObjective,
        discoveryNotes: draft.discoveryNotes,
        workflowNotes: draft.workflowNotes,
        painPoints: draft.painPoints,
        successMetrics: draft.successMetrics,
        constraints: draft.constraints,
        systems: parseLines(draft.systemsText),
        dataAssets: parseLines(draft.dataAssetsText),
        stakeholders: parseLines(draft.stakeholdersText),
        weights: draft.weights,
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = (await response.json().catch(() => null)) as
          | { error?: string; issues?: unknown }
          | null

        throw new Error(
          error?.issues
            ? summarizeValidationIssues(error.issues)
            : error?.error || "Unable to generate analysis."
        )
      }

      const nextAnalysis = (await response.json()) as PilotAnalysis
      startTransition(() => {
        setAnalysis(nextAnalysis)
      })
      setMessage("Pilot recommendation generated. Review the matrix, then save the workspace.")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to generate analysis.")
    } finally {
      setIsPending(false)
    }
  }

  function saveWorkspace() {
    const id = slugify(draft.workspaceName || draft.companyName || activeScenario.id) || "pilotdeck-workspace"
    const nextWorkspace: SavedWorkspace = {
      id,
      savedAt: new Date().toISOString(),
      draft,
      analysis: null,
    }

    const withoutCurrent = savedWorkspaces.filter((workspace) => workspace.id !== id)
    const next = [nextWorkspace, ...withoutCurrent].slice(0, 8)
    persistWorkspaces(next)
    setMessage(`Saved "${draft.workspaceName}" locally in this browser.`)
  }

  function loadWorkspace(id: string) {
    const workspace = savedWorkspaces.find((item) => item.id === id)
    if (!workspace) {
      return
    }

    setDraft(workspace.draft)
    setAnalysis(null)
    setMessage(`Loaded "${workspace.draft.workspaceName}". Run the analysis again to refresh the pilot recommendation.`)
  }

  async function copyMemo() {
    if (!analysis) {
      return
    }

    try {
      await navigator.clipboard.writeText(analysis.executiveMemo)
      setMessage("Executive memo copied to the clipboard.")
    } catch {
      setMessage("Clipboard access failed. Use the visible memo panel to copy manually.")
    }
  }

  function downloadReport() {
    if (!analysis) {
      return
    }

    downloadMarkdown(`${slugify(analysis.workspaceName)}-pilotdeck-report.md`, buildMarkdownReport(analysis))
    setMessage("Downloaded the pilot brief as Markdown.")
  }

  return (
    <div className="pilotdeck-shell">
      <section className="pilotdeck-panel">
        <div className="pilotdeck-masthead pilotdeck-masthead-compact">
          <div className="pilotdeck-brandmark">
            <span>PD</span>
          </div>
          <div className="min-w-0">
            <p className="pilotdeck-label">PilotDeck // working studio</p>
            <h2 className="mt-2 font-display text-3xl leading-none font-semibold tracking-[-0.05em] text-slate-950 sm:text-4xl">
              Shape the pilot before engineering inherits the ambiguity.
            </h2>
          </div>
          <div className="pilotdeck-ledger">
            <span>Discovery intake</span>
            <span>Scored backlog</span>
            <span>Rollout brief</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="pilotdeck-chip-row">
              <span className="pilotdeck-chip">PilotDeck studio</span>
              <span className="pilotdeck-chip">Strategy to implementation</span>
            </div>
            <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[0.92] font-semibold tracking-[-0.06em] text-slate-950 sm:text-6xl">
              Turn messy discovery into a pilot you can actually defend.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-700">
              This MVP is designed to answer the upstream deployment question: what should
              we build first, why, and what would the rollout actually look like?
            </p>
          </div>
          <div className="pilotdeck-side-note">
            <Sparkles size={18} />
            <span>{activeScenario.tagline}</span>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <MetricTile
            label="Scenario"
            value={activeScenario.name}
            detail={activeScenario.narrative}
          />
          <MetricTile
            label="Discovery notes"
            value={`${noteHealth.sentenceCount}`}
            detail="Sentence count used as a rough signal for discovery richness."
          />
          <MetricTile
            label="Systems mapped"
            value={`${noteHealth.systemsCount}`}
            detail="More concrete systems mean higher feasibility and better scoping."
          />
          <MetricTile
            label="Metrics named"
            value={`${noteHealth.metricsCount}`}
            detail="Explicit KPIs improve stakeholder clarity and pilot quality."
          />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
        <section className="pilotdeck-card pilotdeck-card-strong">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="pilotdeck-label">Workspace input</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                Discovery intake
              </h2>
            </div>
            <div className="pilotdeck-inline-note">
              <Factory size={16} />
              <span>{activeScenario.industry}</span>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <label className="pilotdeck-field">
              <span className="pilotdeck-field-label">Scenario pack</span>
              <select
                value={draft.scenarioPackId}
                onChange={(event) => loadScenario(event.target.value)}
              >
                {scenarioPacks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Workspace name</span>
                <input
                  value={draft.workspaceName}
                  onChange={(event) => updateDraft("workspaceName", event.target.value)}
                />
              </label>
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Company or team</span>
                <input
                  value={draft.companyName}
                  onChange={(event) => updateDraft("companyName", event.target.value)}
                />
              </label>
            </div>

            <label className="pilotdeck-field">
              <span className="pilotdeck-field-label">Primary objective</span>
              <textarea
                rows={4}
                value={draft.primaryObjective}
                onChange={(event) => updateDraft("primaryObjective", event.target.value)}
              />
            </label>

            <label className="pilotdeck-field">
              <span className="pilotdeck-field-label">Discovery notes</span>
              <textarea
                rows={7}
                value={draft.discoveryNotes}
                onChange={(event) => updateDraft("discoveryNotes", event.target.value)}
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Workflow notes</span>
                <textarea
                  rows={6}
                  value={draft.workflowNotes}
                  onChange={(event) => updateDraft("workflowNotes", event.target.value)}
                />
              </label>
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Pain points</span>
                <textarea
                  rows={6}
                  value={draft.painPoints}
                  onChange={(event) => updateDraft("painPoints", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Success metrics</span>
                <textarea
                  rows={5}
                  value={draft.successMetrics}
                  onChange={(event) => updateDraft("successMetrics", event.target.value)}
                />
              </label>
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Constraints and guardrails</span>
                <textarea
                  rows={5}
                  value={draft.constraints}
                  onChange={(event) => updateDraft("constraints", event.target.value)}
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Systems in scope</span>
                <textarea
                  rows={5}
                  value={draft.systemsText}
                  onChange={(event) => updateDraft("systemsText", event.target.value)}
                />
              </label>
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Available data assets</span>
                <textarea
                  rows={5}
                  value={draft.dataAssetsText}
                  onChange={(event) => updateDraft("dataAssetsText", event.target.value)}
                />
              </label>
              <label className="pilotdeck-field">
                <span className="pilotdeck-field-label">Stakeholders</span>
                <textarea
                  rows={5}
                  value={draft.stakeholdersText}
                  onChange={(event) => updateDraft("stakeholdersText", event.target.value)}
                />
              </label>
            </div>

            <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-white/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="pilotdeck-label">Artifact import</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Drag in a plain-text workshop summary, SOP excerpt, or interview note and
                    append it directly to discovery notes.
                  </p>
                </div>
                <label className="pilotdeck-upload">
                  <FileUp size={16} />
                  <span>Import text file</span>
                  <input
                    type="file"
                    accept=".txt,.md,.json"
                    onChange={(event) => {
                      void handleFileImport(event.target.files)
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,rgba(255,255,255,0.8),rgba(244,244,245,0.92))] p-4">
              <div className="flex items-center gap-2">
                <Gauge size={16} />
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
                  Prioritization weights
                </p>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {(
                  [
                    ["value", "Business value"],
                    ["feasibility", "Feasibility"],
                    ["dataReadiness", "Data readiness"],
                    ["risk", "Risk control"],
                    ["timeToValue", "Time-to-value"],
                    ["stakeholderClarity", "Stakeholder clarity"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="pilotdeck-slider">
                    <span>{label}</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={1}
                        max={5}
                        value={draft.weights[key]}
                        onChange={(event) =>
                          updateDraft("weights", {
                            ...draft.weights,
                            [key]: Number(event.target.value),
                          })
                        }
                      />
                      <strong>{draft.weights[key]}</strong>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                className="pilotdeck-button-primary"
                disabled={isPending}
                onClick={() => void runAnalysis()}
              >
                {isPending ? <LoaderCircle className="animate-spin" size={18} /> : <Radar size={18} />}
                <span>{isPending ? "Generating..." : "Generate pilot deck"}</span>
              </button>
              <button className="pilotdeck-button-secondary" onClick={saveWorkspace}>
                <Save size={18} />
                <span>Save locally</span>
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="pilotdeck-card pilotdeck-card-subtle">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="pilotdeck-label">Workspace shelf</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                  Saved sessions and next move
                </h2>
              </div>
              <div className="pilotdeck-inline-note">
                <BriefcaseBusiness size={16} />
                <span>{savedWorkspaces.length} saved locally</span>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {savedWorkspaces.length ? (
                savedWorkspaces.map((workspace) => (
                  <button
                    key={workspace.id}
                    className="pilotdeck-saved-workspace"
                    onClick={() => loadWorkspace(workspace.id)}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {workspace.draft.workspaceName}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {workspace.draft.companyName || workspace.draft.scenarioPackId}
                      </p>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                ))
              ) : (
                <div className="rounded-[1.3rem] border border-dashed border-slate-300 bg-white/70 p-4 text-sm leading-6 text-slate-600">
                  Save one good workshop state locally and use it as your live demo anchor.
                </div>
              )}
            </div>

            <div className="mt-5 rounded-[1.3rem] border border-slate-200 bg-white/70 p-4 text-sm leading-6 text-slate-700">
              {message}
            </div>
          </div>

          {analysis ? (
            <>
              <section className="pilotdeck-card pilotdeck-card-hero overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="pilotdeck-label">Recommended pilot</p>
                    <h2 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-slate-950">
                      {analysis.headline}
                    </h2>
                    <p className="mt-4 max-w-3xl text-base leading-7 text-slate-700">
                      {analysis.summary}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button className="pilotdeck-button-secondary" onClick={() => void copyMemo()}>
                      <Copy size={16} />
                      <span>Copy memo</span>
                    </button>
                    <button className="pilotdeck-button-secondary" onClick={downloadReport}>
                      <Download size={16} />
                      <span>Download report</span>
                    </button>
                  </div>
                </div>

                <div className="mt-8 grid gap-4 md:grid-cols-4">
                  <MetricTile
                    label="Pilot score"
                    value={`${analysis.recommendedPilot.score.total}/100`}
                    detail={analysis.recommendedPilot.recommendationBand}
                  />
                  <MetricTile
                    label="Feasibility"
                    value={`${analysis.recommendedPilot.score.feasibility}`}
                    detail="Scored using system coverage, complexity, and workflow fit."
                  />
                  <MetricTile
                    label="Data readiness"
                    value={`${analysis.recommendedPilot.score.dataReadiness}`}
                    detail="Raised when the required records and documents are already in scope."
                  />
                  <MetricTile
                    label="Risk control"
                    value={`${100 - analysis.recommendedPilot.score.operationalRisk}`}
                    detail="Higher numbers mean a safer pilot posture."
                  />
                </div>

                <div className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="rounded-[1.6rem] border border-slate-200 bg-white/80 p-5">
                    <p className="pilotdeck-label">Priority signals</p>
                    <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-700">
                      {analysis.prioritySignals.map((signal) => (
                        <li key={signal}>- {signal}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[1.6rem] border border-slate-200 bg-white/80 p-5">
                    <p className="pilotdeck-label">Executive memo</p>
                    <pre className="mt-4 max-h-[22rem] overflow-auto whitespace-pre-wrap font-body text-sm leading-7 text-slate-700">
                      {analysis.executiveMemo}
                    </pre>
                  </div>
                </div>
              </section>

              <Matrix analysis={analysis} />

              <UseCaseCard item={analysis.recommendedPilot} primary />

              <section className="pilotdeck-card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="pilotdeck-label">Backlog board</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
                      Candidate use cases
                    </h2>
                  </div>
                  <div className="pilotdeck-inline-note">
                    <ClipboardList size={16} />
                    <span>{analysis.backlog.length} candidates scored</span>
                  </div>
                </div>

                <div className="mt-6 grid gap-4">
                  {analysis.backlog.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="pilotdeck-label">{item.workflowStage}</p>
                          <h3 className="mt-2 text-xl font-semibold text-slate-950">{item.title}</h3>
                          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
                            {item.expectedOutcome}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="pilotdeck-pill">{item.recommendationBand}</span>
                          <span className="pilotdeck-score">{item.score.total}/100</span>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-4">
                        {[
                          ["Value", item.score.businessValue],
                          ["Feasibility", item.score.feasibility],
                          ["Data", item.score.dataReadiness],
                          ["Confidence", item.score.confidence],
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className="rounded-[1.1rem] border border-slate-200 bg-slate-50/90 p-3"
                          >
                            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-slate-500">
                              {label}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <section className="pilotdeck-card pilotdeck-empty-state">
              <Target size={28} />
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                Useful MVP, not vague slideware.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700">
                This studio already helps with a real deployment problem: comparing multiple AI
                opportunities against value, feasibility, and risk before any pilot is funded.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {[
                  [
                    "Intake",
                    "Capture messy workshop material without pretending it is implementation-ready yet.",
                  ],
                  [
                    "Prioritize",
                    "Score multiple candidates instead of letting the loudest stakeholder pick one.",
                  ],
                  [
                    "Bridge",
                    "Produce a solution brief and memo strong enough to hand off into ResolveOps.",
                  ],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-[1.4rem] border border-slate-200 bg-white/70 p-5">
                    <p className="pilotdeck-label">{title}</p>
                    <p className="mt-3 text-sm leading-7 text-slate-700">{body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>
      </div>
    </div>
  )
}

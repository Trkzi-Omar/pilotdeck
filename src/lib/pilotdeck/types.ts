import { z } from "zod"

export const weightProfileSchema = z.object({
  value: z.number().min(0).max(5),
  feasibility: z.number().min(0).max(5),
  dataReadiness: z.number().min(0).max(5),
  risk: z.number().min(0).max(5),
  timeToValue: z.number().min(0).max(5),
  stakeholderClarity: z.number().min(0).max(5),
}).refine(
  (weights) =>
    weights.value +
      weights.feasibility +
      weights.dataReadiness +
      weights.risk +
      weights.timeToValue +
      weights.stakeholderClarity >
    0,
  {
    message: "At least one prioritization weight must be greater than zero.",
  }
)

export const workspaceInputSchema = z.object({
  workspaceName: z.string().min(2).max(120),
  companyName: z.string().max(120).optional().default(""),
  industry: z.string().min(2).max(80),
  scenarioPackId: z.string().min(2).max(80),
  primaryObjective: z.string().min(16).max(500),
  discoveryNotes: z.string().min(60).max(8000),
  workflowNotes: z.string().min(24).max(4000),
  painPoints: z.string().min(24).max(4000),
  successMetrics: z.string().min(12).max(2000),
  constraints: z.string().min(12).max(2000),
  systems: z.array(z.string().min(1).max(80)).max(20),
  dataAssets: z.array(z.string().min(1).max(120)).max(20),
  stakeholders: z.array(z.string().min(1).max(120)).max(20),
  weights: weightProfileSchema,
})

export type WeightProfile = z.infer<typeof weightProfileSchema>
export type WorkspaceInput = z.infer<typeof workspaceInputSchema>

export type UseCaseTemplate = {
  id: string
  title: string
  workflowStage: string
  persona: string
  summary: string
  expectedOutcome: string
  aiPattern: string
  requiredSystems: string[]
  requiredData: string[]
  keywords: string[]
  objectiveSignals: string[]
  complexity: "low" | "medium" | "high"
  humanReview: boolean
  bases: {
    businessValue: number
    feasibility: number
    dataReadiness: number
    risk: number
    timeToValue: number
    stakeholderClarity: number
  }
  solutionShape: string
  dependencies: string[]
  phases: string[]
  guardrails: string[]
  evalDimensions: string[]
  kpis: string[]
}

export type ScenarioPack = {
  id: string
  name: string
  industry: string
  tagline: string
  narrative: string
  starterDraft: {
    workspaceName: string
    companyName: string
    primaryObjective: string
    discoveryNotes: string
    workflowNotes: string
    painPoints: string
    successMetrics: string
    constraints: string
    systems: string[]
    dataAssets: string[]
    stakeholders: string[]
  }
  useCases: UseCaseTemplate[]
}

export type UseCaseScore = {
  businessValue: number
  feasibility: number
  dataReadiness: number
  operationalRisk: number
  timeToValue: number
  stakeholderClarity: number
  total: number
  confidence: number
}

export type UseCaseResult = {
  id: string
  title: string
  workflowStage: string
  persona: string
  aiPattern: string
  summary: string
  expectedOutcome: string
  score: UseCaseScore
  recommendationBand: "Pilot now" | "Design next" | "Park"
  requiredSystems: string[]
  missingSystems: string[]
  requiredData: string[]
  missingData: string[]
  evidence: string[]
  whyNow: string
  solutionShape: string
  dependencies: string[]
  phases: string[]
  guardrails: string[]
  evalDimensions: string[]
  kpis: string[]
}

export type PilotAnalysis = {
  workspaceName: string
  industry: string
  companyName: string
  generatedAt: string
  headline: string
  summary: string
  backlog: UseCaseResult[]
  recommendedPilot: UseCaseResult
  alternatives: UseCaseResult[]
  prioritySignals: string[]
  workspaceReadiness: {
    objectivesPresent: number
    metricsPresent: number
    systemsMapped: number
    constraintsNamed: number
  }
  executiveMemo: string
}

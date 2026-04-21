import { scenarioPackMap } from "@/lib/pilotdeck/scenario-packs"
import type {
  PilotAnalysis,
  UseCaseResult,
  UseCaseTemplate,
  WeightProfile,
  WorkspaceInput,
} from "@/lib/pilotdeck/types"

const REGULATED_TERMS = [
  "compliance",
  "policy-sensitive",
  "legal",
  "pii",
  "privacy",
  "audit",
  "regulated",
  "approval",
  "fraud",
  "human review",
]

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value))
}

function normalize(value: string) {
  return value.trim().toLowerCase()
}

function splitSentences(value: string) {
  return value
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

function countMatches(text: string, terms: string[]) {
  return terms.reduce((count, term) => {
    return count + (text.includes(normalize(term)) ? 1 : 0)
  }, 0)
}

function countCoverage(available: string[], required: string[]) {
  if (required.length === 0) {
    return 1
  }

  const normalized = available.map(normalize)
  const covered = required.filter((item) =>
    normalized.some((candidate) => candidate.includes(normalize(item)))
  )

  return covered.length / required.length
}

function pickEvidence(input: WorkspaceInput, template: UseCaseTemplate) {
  const source = [
    input.discoveryNotes,
    input.workflowNotes,
    input.painPoints,
    input.constraints,
  ].join(" ")
  const sentences = splitSentences(source)

  const evidence = sentences.filter((sentence) =>
    template.keywords.some((term) => normalize(sentence).includes(normalize(term)))
  )

  return evidence.slice(0, 3)
}

function recommendationBand(total: number, risk: number, readiness: number) {
  if (total >= 72 && risk <= 52 && readiness >= 58) {
    return "Pilot now" as const
  }

  if (total >= 56) {
    return "Design next" as const
  }

  return "Park" as const
}

function summarizeWhyNow(useCase: UseCaseResult) {
  const strengths = [
    { label: "business value", score: useCase.score.businessValue },
    { label: "feasibility", score: useCase.score.feasibility },
    { label: "data readiness", score: useCase.score.dataReadiness },
    { label: "time-to-value", score: useCase.score.timeToValue },
    { label: "stakeholder clarity", score: useCase.score.stakeholderClarity },
  ]
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.label)

  if (useCase.missingSystems.length === 0 && useCase.missingData.length === 0) {
    return `This candidate scores highest because ${strengths.join(
      " and "
    )} are strong and the operating dependencies are already visible.`
  }

  return `This candidate still leads because ${strengths.join(
    " and "
  )} outperform the alternatives, even though some inputs still need to be tightened.`
}

function weightedTotal(
  dimensions: {
    value: number
    feasibility: number
    dataReadiness: number
    risk: number
    timeToValue: number
    stakeholderClarity: number
  },
  weights: WeightProfile
) {
  const numerator =
    dimensions.value * weights.value +
    dimensions.feasibility * weights.feasibility +
    dimensions.dataReadiness * weights.dataReadiness +
    dimensions.risk * weights.risk +
    dimensions.timeToValue * weights.timeToValue +
    dimensions.stakeholderClarity * weights.stakeholderClarity

  const denominator =
    weights.value +
    weights.feasibility +
    weights.dataReadiness +
    weights.risk +
    weights.timeToValue +
    weights.stakeholderClarity

  return clamp(Math.round(numerator / denominator))
}

function buildUseCaseResult(input: WorkspaceInput, template: UseCaseTemplate) {
  const combinedText = [
    input.primaryObjective,
    input.discoveryNotes,
    input.workflowNotes,
    input.painPoints,
    input.successMetrics,
    input.constraints,
  ]
    .join(" ")
    .toLowerCase()

  const systemsCoverage = countCoverage(input.systems, template.requiredSystems)
  const dataCoverage = countCoverage(input.dataAssets, template.requiredData)
  const keywordHits = countMatches(combinedText, template.keywords)
  const objectiveHits = countMatches(combinedText, template.objectiveSignals)
  const regulatedHits = countMatches(input.constraints.toLowerCase(), REGULATED_TERMS)
  const metricsPresent = splitSentences(input.successMetrics).length
  const stakeholderCount = input.stakeholders.length
  const complexityPenalty =
    template.complexity === "high" ? 16 : template.complexity === "medium" ? 8 : 2

  const businessValue = clamp(
    template.bases.businessValue + keywordHits * 5 + objectiveHits * 6
  )
  const feasibility = clamp(
    template.bases.feasibility +
      Math.round(systemsCoverage * 24) +
      keywordHits * 2 -
      complexityPenalty
  )
  const dataReadiness = clamp(
    template.bases.dataReadiness + Math.round(dataCoverage * 24) + metricsPresent * 2
  )
  const operationalRisk = clamp(
    template.bases.risk +
      regulatedHits * 5 +
      (template.complexity === "high" ? 10 : template.complexity === "medium" ? 4 : 0) -
      (template.humanReview ? 6 : 0)
  )
  const timeToValue = clamp(
    template.bases.timeToValue +
      Math.round(systemsCoverage * 10) +
      Math.round(dataCoverage * 8) -
      complexityPenalty
  )
  const stakeholderClarity = clamp(
    template.bases.stakeholderClarity +
      Math.min(14, stakeholderCount * 2) +
      Math.min(12, metricsPresent * 3)
  )
  const confidence = clamp(
    42 + keywordHits * 10 + Math.round(systemsCoverage * 18) + Math.round(dataCoverage * 12)
  )

  const total = weightedTotal(
    {
      value: businessValue,
      feasibility,
      dataReadiness,
      risk: 100 - operationalRisk,
      timeToValue,
      stakeholderClarity,
    },
    input.weights
  )

  const normalizedSystems = input.systems.map(normalize)
  const normalizedData = input.dataAssets.map(normalize)

  const missingSystems = template.requiredSystems.filter(
    (system) =>
      !normalizedSystems.some((candidate) => candidate.includes(normalize(system)))
  )
  const missingData = template.requiredData.filter(
    (asset) => !normalizedData.some((candidate) => candidate.includes(normalize(asset)))
  )

  const result: UseCaseResult = {
    id: template.id,
    title: template.title,
    workflowStage: template.workflowStage,
    persona: template.persona,
    aiPattern: template.aiPattern,
    summary: template.summary,
    expectedOutcome: template.expectedOutcome,
    score: {
      businessValue,
      feasibility,
      dataReadiness,
      operationalRisk,
      timeToValue,
      stakeholderClarity,
      total,
      confidence,
    },
    recommendationBand: recommendationBand(total, operationalRisk, dataReadiness),
    requiredSystems: template.requiredSystems,
    missingSystems,
    requiredData: template.requiredData,
    missingData,
    evidence: pickEvidence(input, template),
    whyNow: "",
    solutionShape: template.solutionShape,
    dependencies: template.dependencies,
    phases: template.phases,
    guardrails: template.guardrails,
    evalDimensions: template.evalDimensions,
    kpis: template.kpis,
  }

  result.whyNow = summarizeWhyNow(result)

  return result
}

function buildExecutiveMemo(
  input: WorkspaceInput,
  recommendedPilot: UseCaseResult,
  alternatives: UseCaseResult[]
) {
  const companyName = input.companyName || input.workspaceName
  const topAlternatives = alternatives.slice(0, 2)

  return `# Executive memo\n\n${companyName} should begin its GenAI roadmap with "${recommendedPilot.title}". This candidate is the strongest balance of business value, speed, and controllable risk for the current discovery inputs.\n\n## Business problem\n\nThe current operating pain is concentrated in ${input.painPoints.trim()}. Leadership is asking for improvement against ${input.successMetrics.trim()} while keeping within the constraints of ${input.constraints.trim()}.\n\n## Why this pilot wins\n\n${recommendedPilot.whyNow}\n\nExpected outcome: ${recommendedPilot.expectedOutcome}\n\n## Why the other candidates ranked lower\n\n${topAlternatives
    .map(
      (candidate) =>
        `- ${candidate.title}: strong candidate, but it currently trails on ${
          candidate.missingSystems.length > 0 || candidate.missingData.length > 0
            ? "dependency readiness"
            : "overall score profile"
        }.`
    )
    .join("\n")}\n\n## Recommended implementation shape\n\n${recommendedPilot.solutionShape}\n\nPhased rollout:\n${recommendedPilot.phases.map((phase) => `- ${phase}`).join("\n")}\n\n## Guardrails and evaluation\n\nGuardrails:\n${recommendedPilot.guardrails.map((item) => `- ${item}`).join("\n")}\n\nEvaluation dimensions:\n${recommendedPilot.evalDimensions
    .map((item) => `- ${item}`)
    .join("\n")}\n\n## KPI proposal\n\n${recommendedPilot.kpis.map((item) => `- ${item}`).join("\n")}`
}

export function analyzeWorkspace(input: WorkspaceInput): PilotAnalysis {
  const scenarioPack = scenarioPackMap.get(input.scenarioPackId)

  if (!scenarioPack) {
    throw new Error(`Unknown scenario pack: ${input.scenarioPackId}`)
  }

  const backlog = scenarioPack.useCases
    .map((template) => buildUseCaseResult(input, template))
    .sort((a, b) => b.score.total - a.score.total)

  const recommendedPilot = backlog[0]
  const alternatives = backlog.slice(1, 4)

  const prioritySignals = [
    `${recommendedPilot.title} is the strongest fit for the current discovery material.`,
    `${recommendedPilot.recommendationBand} is the right operating posture right now.`,
    recommendedPilot.missingSystems.length
      ? `Close the dependency gap on ${recommendedPilot.missingSystems.join(", ")} before expanding automation scope.`
      : "The required systems are already visible in the current workflow.",
  ]

  const summary = `PilotDeck reviewed ${backlog.length} candidate opportunities for ${input.workspaceName} and recommends ${recommendedPilot.title} as the first pilot.`

  return {
    workspaceName: input.workspaceName,
    industry: scenarioPack.industry,
    companyName: input.companyName,
    generatedAt: new Date().toISOString(),
    headline: `${recommendedPilot.title} should be the first pilot.`,
    summary,
    backlog,
    recommendedPilot,
    alternatives,
    prioritySignals,
    workspaceReadiness: {
      objectivesPresent: input.primaryObjective ? 1 : 0,
      metricsPresent: splitSentences(input.successMetrics).length,
      systemsMapped: input.systems.length,
      constraintsNamed: splitSentences(input.constraints).length,
    },
    executiveMemo: buildExecutiveMemo(input, recommendedPilot, alternatives),
  }
}

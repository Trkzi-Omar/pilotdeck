import type { ScenarioPack } from "@/lib/pilotdeck/types"

export const DEFAULT_WEIGHTS = {
  value: 5,
  feasibility: 4,
  dataReadiness: 4,
  risk: 3,
  timeToValue: 4,
  stakeholderClarity: 3,
}

export const scenarioPacks: ScenarioPack[] = [
  {
    id: "ecommerce-support",
    name: "E-commerce support operations",
    industry: "E-commerce",
    tagline: "Find the fastest pilot inside returns, delay handling, and support load.",
    narrative:
      "An online retailer wants to improve support operations without expanding headcount before peak season.",
    starterDraft: {
      workspaceName: "Peak season support roadmap",
      companyName: "Northstar Goods",
      primaryObjective:
        "Reduce avoidable support volume and accelerate first-response quality before the next peak season.",
      discoveryNotes:
        "Customer support leaders report rising contact volume around delayed shipments, refund eligibility confusion, and duplicate contacts after order status changes. Agents spend too much time checking order systems, return policies, and previous conversations before responding. Leadership wants a first pilot that saves queue time quickly without introducing brand risk. Existing transcripts show repeated questions about delivery delays, damaged items, and return windows.",
      workflowNotes:
        "Customers contact chat or email. Agents open Shopify, Zendesk, shipping status tools, and the internal return policy guide. They check order state, manually decide refund or replacement eligibility, draft a response, and sometimes escalate to operations when the case is ambiguous.",
      painPoints:
        "Long first response times, inconsistent refund decisions, duplicated tickets, manual order lookups, poor escalation hygiene, and weak visibility into why customers re-contact support.",
      successMetrics:
        "Lower handle time, lower repeat contact rate, faster first response, higher draft acceptance, reduced escalation volume, and better CSAT on refund-related conversations.",
      constraints:
        "Do not auto-issue refunds without approval. Keep agent review in the loop for sensitive or high-value orders. Preserve auditability for policy decisions.",
      systems: ["Zendesk", "Shopify", "Return policy docs", "Shipping events", "Email transcripts"],
      dataAssets: ["Ticket history", "Order status", "Policy articles", "Refund decisions", "CSAT scores"],
      stakeholders: ["Support director", "CX operations", "Engineering manager", "Finance"],
    },
    useCases: [
      {
        id: "delay-triage",
        title: "Shipment delay triage and draft response",
        workflowStage: "Inbound support",
        persona: "Support agent",
        summary:
          "Classify delivery-delay cases, pull order facts, and generate a grounded draft with next-step guidance.",
        expectedOutcome:
          "Reduce queue time on the highest-volume ticket category without removing agent control.",
        aiPattern: "retrieval plus draft generation",
        requiredSystems: ["Zendesk", "Shopify", "Shipping events"],
        requiredData: ["Ticket history", "Order status", "Policy articles"],
        keywords: ["delay", "shipment", "delivery", "where is my order", "tracking", "late"],
        objectiveSignals: ["response", "queue", "contact volume", "csat", "season"],
        complexity: "low",
        humanReview: true,
        bases: {
          businessValue: 78,
          feasibility: 74,
          dataReadiness: 76,
          risk: 32,
          timeToValue: 82,
          stakeholderClarity: 72,
        },
        solutionShape:
          "Use retrieval on order status, shipping events, and policy snippets to draft a response and recommended disposition for the agent.",
        dependencies: ["Reliable shipping event feed", "Ticket metadata access", "Approved escalation rules"],
        phases: ["Read-only assist", "Suggested dispositions", "Guided escalation path"],
        guardrails: ["Do not promise refunds automatically", "Cite latest order status", "Escalate if confidence is low"],
        evalDimensions: ["Grounded facts", "Correct policy application", "Helpful tone", "Escalation correctness"],
        kpis: ["Average handle time", "Draft acceptance rate", "Repeat contact rate"],
      },
      {
        id: "refund-eligibility",
        title: "Refund and replacement eligibility advisor",
        workflowStage: "Resolution",
        persona: "Support agent",
        summary:
          "Recommend the correct refund, replacement, or escalation path using policy and order context.",
        expectedOutcome:
          "Reduce inconsistent refund outcomes and speed up policy-heavy cases.",
        aiPattern: "policy retrieval plus decision support",
        requiredSystems: ["Zendesk", "Shopify", "Return policy docs"],
        requiredData: ["Refund decisions", "Policy articles", "Order status"],
        keywords: ["refund", "return", "damaged", "replacement", "window", "policy"],
        objectiveSignals: ["consistency", "quality", "audit", "decision", "refund"],
        complexity: "medium",
        humanReview: true,
        bases: {
          businessValue: 82,
          feasibility: 66,
          dataReadiness: 72,
          risk: 48,
          timeToValue: 68,
          stakeholderClarity: 70,
        },
        solutionShape:
          "Combine policy retrieval with explicit recommendation logic so agents see a rationale, not just an answer.",
        dependencies: ["Well-maintained policy content", "Historical refund outcomes", "Approval thresholds"],
        phases: ["Read-only advisor", "Suggested rationale", "Supervisor queue for edge cases"],
        guardrails: ["Never execute refund automatically", "Explain the rule used", "Route edge cases to supervisor"],
        evalDimensions: ["Policy accuracy", "Rationale quality", "Risk containment", "Escalation recall"],
        kpis: ["Refund decision consistency", "Supervisor intervention rate", "Average resolution time"],
      },
      {
        id: "duplicate-contact",
        title: "Duplicate contact detection and next-best action",
        workflowStage: "Queue management",
        persona: "Support lead",
        summary:
          "Detect when the customer is re-contacting on the same issue and recommend the best next action.",
        expectedOutcome:
          "Reduce duplicated handling and reveal where self-serve messaging fails.",
        aiPattern: "classification and routing",
        requiredSystems: ["Zendesk", "Email transcripts"],
        requiredData: ["Ticket history", "CSAT scores"],
        keywords: ["duplicate", "repeat", "again", "still waiting", "follow up", "no response"],
        objectiveSignals: ["repeat", "volume", "backlog", "visibility"],
        complexity: "low",
        humanReview: false,
        bases: {
          businessValue: 70,
          feasibility: 80,
          dataReadiness: 74,
          risk: 24,
          timeToValue: 78,
          stakeholderClarity: 64,
        },
        solutionShape:
          "Cluster ticket context and contact history to recommend merge, escalate, or respond with the latest known status.",
        dependencies: ["Stable ticket identifiers", "Transcript access"],
        phases: ["Alert-only", "Merge suggestions", "Lead dashboard"],
        guardrails: ["Do not close tickets automatically", "Surface prior context before merge"],
        evalDimensions: ["Duplicate detection precision", "Routing quality", "Agent trust"],
        kpis: ["Repeat contact rate", "Merged ticket rate", "Lead review time"],
      },
      {
        id: "policy-gap",
        title: "Support policy gap and documentation blind-spot review",
        workflowStage: "Operations improvement",
        persona: "CX operations manager",
        summary:
          "Analyze incoming support patterns to identify where policy or help content is failing.",
        expectedOutcome:
          "Create a roadmap of high-friction topics before scaling automation further.",
        aiPattern: "summarization and insight extraction",
        requiredSystems: ["Zendesk", "Return policy docs", "Email transcripts"],
        requiredData: ["Ticket history", "Policy articles", "CSAT scores"],
        keywords: ["confusion", "unclear", "policy", "article", "help center", "why"],
        objectiveSignals: ["roadmap", "root cause", "quality", "content"],
        complexity: "medium",
        humanReview: false,
        bases: {
          businessValue: 62,
          feasibility: 72,
          dataReadiness: 70,
          risk: 18,
          timeToValue: 64,
          stakeholderClarity: 76,
        },
        solutionShape:
          "Summarize recurring contact drivers and connect them to content or policy gaps for operations planning.",
        dependencies: ["Ticket tagging quality", "Content inventory"],
        phases: ["Monthly ops brief", "Topic dashboard", "Content refresh recommendations"],
        guardrails: ["Use trend signals, not automated policy changes", "Keep humans owning final policy updates"],
        evalDimensions: ["Signal usefulness", "Topic grouping quality", "Actionability"],
        kpis: ["Content gap count", "Ticket rate on known gaps", "Improvement cycle time"],
      },
    ],
  },
  {
    id: "airline-disruption",
    name: "Airline disruption communications",
    industry: "Airline",
    tagline: "Prioritize what to automate when delays and rebookings spike.",
    narrative:
      "An airline operations team wants faster customer communications during delay and cancellation events.",
    starterDraft: {
      workspaceName: "IROPs communication pilot shortlist",
      companyName: "SkyPath Airways",
      primaryObjective:
        "Improve customer communication quality during disruption events while reducing call center overload.",
      discoveryNotes:
        "Airport and call center teams see sharp spikes during delays, cancellations, gate changes, and missed connections. Customers receive inconsistent explanations across channels, while agents scramble to check flight status, rebooking policy, and compensation rules. Leadership wants a first pilot that reduces chaos during disruption windows and helps supervisors understand where escalation is still required.",
      workflowNotes:
        "Disruption event enters operations control. Call center and airport agents check flight systems, policy documents, and passenger profiles. They explain the issue, suggest rebooking or waitlist options, and sometimes route to specialist compensation teams.",
      painPoints:
        "Inconsistent disruption messaging, overloaded queues, slow rebooking guidance, unclear escalation rules, weak communication handoff between operations and customer support.",
      successMetrics:
        "Lower call volume during disruption peaks, faster response time, lower manual lookup time, higher containment for routine disruption cases, and better customer communication quality.",
      constraints:
        "Do not auto-book compensation or final itinerary changes without human confirmation. Keep audit logs for policy-sensitive communications.",
      systems: ["Passenger service system", "Flight status feed", "Knowledge base", "Call center CRM"],
      dataAssets: ["Flight events", "Passenger booking data", "Policy articles", "Historical disruption tickets"],
      stakeholders: ["Operations director", "Contact center lead", "Digital product", "Compliance"],
    },
    useCases: [
      {
        id: "irrops-draft",
        title: "Disruption update drafting by event type",
        workflowStage: "Customer communications",
        persona: "Call center agent",
        summary:
          "Generate grounded customer updates for delays, cancellations, gate changes, and missed connections.",
        expectedOutcome:
          "Reduce communication lag and improve consistency during peak disruption periods.",
        aiPattern: "retrieval plus draft generation",
        requiredSystems: ["Flight status feed", "Knowledge base", "Passenger service system"],
        requiredData: ["Flight events", "Passenger booking data", "Policy articles"],
        keywords: ["delay", "cancellation", "rebook", "connection", "gate", "airport"],
        objectiveSignals: ["communication", "peak", "call volume", "quality"],
        complexity: "medium",
        humanReview: true,
        bases: {
          businessValue: 84,
          feasibility: 68,
          dataReadiness: 74,
          risk: 42,
          timeToValue: 72,
          stakeholderClarity: 78,
        },
        solutionShape:
          "Ground message drafting in live disruption events and policy content, then present an editable draft with escalation cues.",
        dependencies: ["Reliable flight event feed", "Passenger context availability", "Approved message templates"],
        phases: ["Agent draft assist", "Channel-specific templates", "Supervisor triage"],
        guardrails: ["Do not invent itinerary options", "Escalate when compensation rules are uncertain", "Cite current flight state"],
        evalDimensions: ["Factual grounding", "Message clarity", "Escalation safety"],
        kpis: ["Average response time", "Call deflection during IROPs", "Draft acceptance rate"],
      },
      {
        id: "rebooking-guide",
        title: "Rebooking guidance advisor",
        workflowStage: "Resolution",
        persona: "Airport agent",
        summary:
          "Recommend likely rebooking paths and surface missing information before the agent acts.",
        expectedOutcome:
          "Speed up routine rebooking conversations while preserving control for complex itineraries.",
        aiPattern: "decision support",
        requiredSystems: ["Passenger service system", "Flight status feed"],
        requiredData: ["Passenger booking data", "Flight events"],
        keywords: ["rebook", "itinerary", "missed connection", "alternate", "seat"],
        objectiveSignals: ["speed", "queue", "resolution"],
        complexity: "high",
        humanReview: true,
        bases: {
          businessValue: 80,
          feasibility: 54,
          dataReadiness: 60,
          risk: 58,
          timeToValue: 54,
          stakeholderClarity: 66,
        },
        solutionShape:
          "Surface a next-best-action recommendation using booking context, event state, and policy constraints without executing the change automatically.",
        dependencies: ["Seat inventory visibility", "Policy logic", "High-confidence itinerary context"],
        phases: ["Read-only advisor", "Suggested alternatives", "Specialist handoff"],
        guardrails: ["Human approval for final changes", "Show missing data before recommendation", "Escalate complex itineraries"],
        evalDimensions: ["Recommendation correctness", "Policy compliance", "Human trust"],
        kpis: ["Time to next-best-action", "Supervisor assist rate", "Manual lookup time"],
      },
      {
        id: "compensation-routing",
        title: "Compensation eligibility triage",
        workflowStage: "Escalation routing",
        persona: "Specialist support team",
        summary:
          "Classify when a case needs compensation review and route it with relevant evidence.",
        expectedOutcome:
          "Reduce wasted specialist time and improve case quality on arrival.",
        aiPattern: "classification and routing",
        requiredSystems: ["Call center CRM", "Knowledge base"],
        requiredData: ["Historical disruption tickets", "Policy articles"],
        keywords: ["voucher", "compensation", "hotel", "meal", "claim", "policy"],
        objectiveSignals: ["specialist", "route", "efficiency", "quality"],
        complexity: "low",
        humanReview: true,
        bases: {
          businessValue: 72,
          feasibility: 78,
          dataReadiness: 70,
          risk: 34,
          timeToValue: 76,
          stakeholderClarity: 70,
        },
        solutionShape:
          "Classify compensation-sensitive cases and assemble relevant facts before routing to a specialist queue.",
        dependencies: ["Labeled specialist outcomes", "Policy mapping"],
        phases: ["Routing recommendation", "Evidence bundle", "Specialist queue view"],
        guardrails: ["Never promise compensation", "Keep routing explainable"],
        evalDimensions: ["Routing precision", "Evidence completeness", "Queue quality"],
        kpis: ["Specialist reopen rate", "Routing precision", "Queue handling time"],
      },
      {
        id: "event-brief",
        title: "Disruption event brief for supervisors",
        workflowStage: "Operations visibility",
        persona: "Operations supervisor",
        summary:
          "Create a live briefing view that summarizes inbound disruption patterns and unresolved issues.",
        expectedOutcome:
          "Help leads identify where human intervention is still necessary during a live event.",
        aiPattern: "summarization and monitoring",
        requiredSystems: ["Flight status feed", "Call center CRM"],
        requiredData: ["Flight events", "Historical disruption tickets"],
        keywords: ["brief", "trend", "surge", "supervisor", "incident", "summary"],
        objectiveSignals: ["visibility", "control", "operations"],
        complexity: "medium",
        humanReview: false,
        bases: {
          businessValue: 66,
          feasibility: 70,
          dataReadiness: 68,
          risk: 20,
          timeToValue: 66,
          stakeholderClarity: 80,
        },
        solutionShape:
          "Aggregate inbound issue patterns and open case clusters into a live supervisor-facing disruption brief.",
        dependencies: ["Live event normalization", "Queue tagging quality"],
        phases: ["Ops dashboard", "Cluster drilldowns", "Supervisor intervention alerts"],
        guardrails: ["Use summaries for supervision, not automated customer action"],
        evalDimensions: ["Summary usefulness", "Signal timeliness", "Operational clarity"],
        kpis: ["Time to intervention", "Case clustering accuracy", "Supervisor usage"],
      },
    ],
  },
  {
    id: "insurance-claims",
    name: "Insurance claims intake",
    industry: "Insurance",
    tagline: "Separate high-value intake automation from risky decisioning work.",
    narrative:
      "A claims organization wants to improve intake speed without automating regulated adjudication.",
    starterDraft: {
      workspaceName: "Claims intake pilot matrix",
      companyName: "Harbor Mutual",
      primaryObjective:
        "Reduce manual intake time and improve case completeness before adjuster review.",
      discoveryNotes:
        "Claims teams receive inconsistent first notices of loss through forms, email, and call center summaries. Adjusters report that early case packets are often missing documents, policy context, and structured incident details. Leaders want to avoid any pilot that looks like automated claims adjudication, but they are open to intake support, classification, and document preparation.",
      workflowNotes:
        "A claim is opened, support or intake teams gather incident details, attach documents, classify the claim, and route to the right adjuster or specialist. Missing documentation leads to repeated outreach and longer cycle times.",
      painPoints:
        "Incomplete first notice packets, repeated outreach for missing details, manual summarization, misrouted claims, slow intake triage, and policy-sensitive communication risk.",
      successMetrics:
        "Higher intake completeness, lower time to adjuster handoff, fewer repeated information requests, better routing precision, and lower manual prep effort.",
      constraints:
        "Do not automate settlement or adjudication. Keep strong human review for regulated decisions. Preserve auditability and explainability.",
      systems: ["Claims platform", "Document storage", "Email", "Call center notes", "Policy knowledge base"],
      dataAssets: ["First notice records", "Claim documents", "Policy articles", "Historical routing outcomes"],
      stakeholders: ["Claims operations", "Adjuster leads", "Compliance", "Platform engineering"],
    },
    useCases: [
      {
        id: "fnol-structuring",
        title: "First notice of loss structuring assistant",
        workflowStage: "Intake",
        persona: "Claims intake specialist",
        summary:
          "Turn raw first-notice inputs into a structured case packet before adjuster review.",
        expectedOutcome:
          "Improve intake completeness and reduce repeated outreach.",
        aiPattern: "summarization and extraction",
        requiredSystems: ["Claims platform", "Document storage"],
        requiredData: ["First notice records", "Claim documents"],
        keywords: ["fnol", "intake", "missing details", "documents", "incident", "claim packet"],
        objectiveSignals: ["completeness", "handoff", "prep", "adjuster"],
        complexity: "low",
        humanReview: true,
        bases: {
          businessValue: 82,
          feasibility: 76,
          dataReadiness: 74,
          risk: 28,
          timeToValue: 80,
          stakeholderClarity: 78,
        },
        solutionShape:
          "Extract structured incident details and missing-information flags from intake submissions and attached documents.",
        dependencies: ["Document text extraction", "Case field mapping"],
        phases: ["Packet generation", "Missing-detail prompts", "Adjuster-ready summaries"],
        guardrails: ["No coverage or settlement decisions", "Flag uncertainty explicitly", "Human validates packet"],
        evalDimensions: ["Extraction accuracy", "Completeness", "Missing-detail recall"],
        kpis: ["Intake completeness", "Repeated outreach rate", "Time to adjuster handoff"],
      },
      {
        id: "claims-routing",
        title: "Claims routing and specialist assignment support",
        workflowStage: "Routing",
        persona: "Claims operations lead",
        summary:
          "Classify incoming claims and recommend the right specialist queue or adjuster type.",
        expectedOutcome:
          "Reduce misrouting and speed up specialist assignment.",
        aiPattern: "classification and routing",
        requiredSystems: ["Claims platform"],
        requiredData: ["Historical routing outcomes", "First notice records"],
        keywords: ["route", "assign", "specialist", "triage", "queue"],
        objectiveSignals: ["routing", "assignment", "efficiency"],
        complexity: "medium",
        humanReview: true,
        bases: {
          businessValue: 76,
          feasibility: 70,
          dataReadiness: 72,
          risk: 36,
          timeToValue: 72,
          stakeholderClarity: 70,
        },
        solutionShape:
          "Use intake context to recommend the best queue while showing the attributes that drove the recommendation.",
        dependencies: ["Clean routing history", "Queue taxonomy"],
        phases: ["Recommendation only", "Confidence thresholds", "Lead override dashboard"],
        guardrails: ["Keep routing explainable", "Escalate low-confidence cases"],
        evalDimensions: ["Routing precision", "Coverage", "Lead override rate"],
        kpis: ["Misroute rate", "Time to assignment", "Override rate"],
      },
      {
        id: "document-gap",
        title: "Missing-document and missing-data follow-up generator",
        workflowStage: "Case completion",
        persona: "Claims intake specialist",
        summary:
          "Identify gaps in the case file and generate a grounded follow-up request.",
        expectedOutcome:
          "Reduce repeated back-and-forth and raise case completeness earlier.",
        aiPattern: "retrieval plus draft generation",
        requiredSystems: ["Claims platform", "Document storage", "Policy knowledge base"],
        requiredData: ["Claim documents", "Policy articles"],
        keywords: ["missing", "documents", "follow up", "needed", "attachment"],
        objectiveSignals: ["completeness", "outreach", "prep"],
        complexity: "low",
        humanReview: true,
        bases: {
          businessValue: 74,
          feasibility: 78,
          dataReadiness: 74,
          risk: 24,
          timeToValue: 82,
          stakeholderClarity: 74,
        },
        solutionShape:
          "Identify document gaps from the case packet and suggest a professional follow-up request for the customer.",
        dependencies: ["Checklist mapping by claim type", "Document parsing"],
        phases: ["Gap flags", "Suggested follow-up", "Templates by claim type"],
        guardrails: ["Do not imply coverage decisions", "Keep requests evidence-based"],
        evalDimensions: ["Gap detection quality", "Follow-up clarity", "Tone safety"],
        kpis: ["Missing-document rate", "Follow-up cycle time", "Case completeness"],
      },
      {
        id: "coverage-risk",
        title: "Coverage ambiguity early-warning review",
        workflowStage: "Risk spotting",
        persona: "Claims supervisor",
        summary:
          "Highlight cases likely to need early specialist or legal review without automating the decision.",
        expectedOutcome:
          "Help teams intervene sooner on ambiguous high-risk cases.",
        aiPattern: "risk flagging",
        requiredSystems: ["Claims platform", "Policy knowledge base"],
        requiredData: ["Policy articles", "First notice records"],
        keywords: ["coverage", "legal", "ambiguity", "fraud", "liability", "special review"],
        objectiveSignals: ["risk", "compliance", "review"],
        complexity: "high",
        humanReview: true,
        bases: {
          businessValue: 68,
          feasibility: 56,
          dataReadiness: 62,
          risk: 62,
          timeToValue: 52,
          stakeholderClarity: 68,
        },
        solutionShape:
          "Flag likely ambiguity signals so supervisors can review earlier, without attempting to decide the claim automatically.",
        dependencies: ["Policy interpretation rubric", "Risk review workflow"],
        phases: ["Signal detection", "Supervisor review queue", "Escalation analytics"],
        guardrails: ["No automated claims decisions", "Explain why the case was flagged", "Human-only resolution"],
        evalDimensions: ["Flag usefulness", "False-positive rate", "Supervisor trust"],
        kpis: ["Early review rate", "High-risk miss rate", "Supervisor handling time"],
      },
    ],
  },
]

export const scenarioPackMap = new Map(
  scenarioPacks.map((pack) => [pack.id, pack])
)

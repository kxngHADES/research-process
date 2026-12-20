export type ResearchStatus = "planned" | "in_progress" | "completed" | "archived";
export type ResearchTypeStatus = "available" | "planned";

export interface ResearchType {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  status: ResearchTypeStatus;
  icon: string;
  accent: string;
  highlights: string[];
  sortOrder: number;
  researchCount: number;
}

export interface DashboardResearch {
  id: number;
  slug: string;
  title: string;
  summary: string;
  status: ResearchStatus;
  location: string;
  typeName: string | null;
  typeSlug: string | null;
  typeStatus: ResearchTypeStatus | null;
  templateFile: string | null;
  updatedAt: string;
  progress: number;
  checklistDone: number;
  checklistTotal: number;
  stagesMapped: number;
  stagesTotal: number;
  systemsDocumented: number;
  systemsTotal: number;
  problemsLogged: number;
  observationsLogged: number;
  questionsAnswered: number;
  questionsTotal: number;
}

export interface DashboardData {
  types: ResearchType[];
  researches: DashboardResearch[];
  stats: {
    researchCount: number;
    activeCount: number;
    availableTypes: number;
    typeCount: number;
    evidenceTotal: number;
    checklistDone: number;
    checklistTotal: number;
    questionsAnswered: number;
    questionsTotal: number;
  };
  databaseError: string | null;
}

export type QuestionSection = "technology" | "information_flow" | "feasibility" | "advertising";

export type NoteSection =
  | "software"
  | "capabilities"
  | "integration"
  | "handovers"
  | "futureWorkflow"
  | "technicalNotes";

export type DepartmentKey = "reception" | "backroom" | "sewing_key";

export interface ResearchDetails {
  businessName: string;
  location: string;
  researchers: string;
  contactPerson: string;
  visitDate: string;
  permissionConfirmedBy: string;
  researchPurpose: string;
}

export interface ResearchPhase {
  id: number;
  phaseNumber: number;
  activity: string;
  suggestedDuration: string;
  output: string;
  done: boolean;
}

export interface InterviewRow {
  id: number;
  person: string;
  role: string;
  researchFocus: string;
  notes: string;
}

export interface BusinessProfile {
  businessName: string;
  locationArea: string;
  ownerManagerInterviewed: string;
  yearsInOperation: string;
  employeeCount: string;
  operatingHours: string;
  servicesOffered: string;
  ordersPerDay: string;
  busyQuietPeriods: string;
  customerTypes: string;
  existingSoftware: string;
  generalObservations: string;
}

export interface SystemRow {
  id: number;
  systemType: string;
  name: string;
  usedFor: string;
  usedBy: string;
  limitations: string;
}

export interface QuestionRow {
  id: number;
  section: QuestionSection;
  question: string;
  answer: string;
}

export interface WorkflowStage {
  id: number;
  stageNumber: number;
  stageName: string;
  prompt: string;
  actualNotes: string;
}

export interface ProcessObservation {
  id: number;
  processCode: string;
  processName: string;
  responsibleRole: string;
  input: string;
  action: string;
  toolUsed: string;
  output: string;
  nextPerson: string;
  timeTaken: string;
  issues: string;
  notes: string;
}

export interface ObservationLogEntry {
  id: number;
  observedTime: string;
  employeeRole: string;
  activity: string;
  observation: string;
  concernFollowup: string;
}

export interface DepartmentNote {
  id: number;
  department: DepartmentKey;
  observations: string;
}

export interface InformationFlow {
  id: number;
  information: string;
  createdBy: string;
  storedIn: string;
  sharedWith: string;
  sharedHow: string;
}

export interface ProblemRow {
  id: number;
  problemCode: string;
  processAffected: string;
  description: string;
  whoAffected: string;
  evidence: string;
  frequency: string;
  cause: string;
  operationalImpact: string;
  financialImpact: string;
  workaround: string;
  scoreFrequency: number;
  scoreSeverity: number;
  scoreFinancial: number;
  scoreTime: number;
  scoreEmployees: number;
  existingCapabilityChecked: string;
  potentialImprovement: string;
  integrationNeeded: string;
  feasibility: string;
}

export interface ImpactMeasure {
  id: number;
  measurement: string;
  prompt: string;
  finding: string;
}

export interface FutureWorkflowStage {
  id: number;
  stage: string;
  currentProcess: string;
  proposedProcess: string;
  expectedBenefit: string;
}

export interface SolutionAssessmentRow {
  id: number;
  area: string;
  findings: string;
}

export interface AdvertisingAngle {
  id: number;
  angle: string;
  whatToValidate: string;
  potentialSolution: string;
}

export interface AdvertisingStoryElement {
  id: number;
  element: string;
  details: string;
}

export interface ChecklistItem {
  id: number;
  item: string;
  done: boolean;
}

export interface Conclusions {
  finding1: string;
  finding2: string;
  finding3: string;
  problemsToValidate: string;
  nextActions: string;
  followUpContact: string;
  followUpDate: string;
}

export interface LaundryStats {
  progress: number;
  checklistDone: number;
  checklistTotal: number;
  stagesMapped: number;
  stagesTotal: number;
  systemsDocumented: number;
  systemsTotal: number;
  problemsLogged: number;
  problemsTotal: number;
  observationsLogged: number;
  questionsAnswered: number;
  questionsTotal: number;
}

export type ResearchRole = "owner" | "collaborator";

export interface ResearchMember {
  id: number;
  username: string;
  addedAt: string;
}

export interface ResearchAccess {
  owner: { id: number; username: string };
  members: ResearchMember[];
  role: ResearchRole;
  canManageAccess: boolean;
}

export interface LaundryResearch {
  access?: ResearchAccess;
  research: {
    id: number;
    slug: string;
    title: string;
    summary: string;
    status: ResearchStatus;
    location: string;
    templateFile: string | null;
    createdAt: string;
    updatedAt: string;
  };
  type: ResearchType | null;
  details: ResearchDetails;
  phases: ResearchPhase[];
  interviews: InterviewRow[];
  businessProfile: BusinessProfile;
  systems: SystemRow[];
  questions: QuestionRow[];
  notes: Record<NoteSection, string>;
  workflowStages: WorkflowStage[];
  processObservations: ProcessObservation[];
  observationLog: ObservationLogEntry[];
  departments: DepartmentNote[];
  informationFlows: InformationFlow[];
  problems: ProblemRow[];
  impactMeasures: ImpactMeasure[];
  futureWorkflow: FutureWorkflowStage[];
  solutionAssessment: SolutionAssessmentRow[];
  advertisingAngles: AdvertisingAngle[];
  advertisingStory: AdvertisingStoryElement[];
  checklist: ChecklistItem[];
  conclusions: Conclusions;
  stats: LaundryStats;
}

export const EMPTY_NOTES: Record<NoteSection, string> = {
  software: "",
  capabilities: "",
  integration: "",
  handovers: "",
  futureWorkflow: "",
  technicalNotes: "",
};

export const EMPTY_CONCLUSIONS: Conclusions = {
  finding1: "",
  finding2: "",
  finding3: "",
  problemsToValidate: "",
  nextActions: "",
  followUpContact: "",
  followUpDate: "",
};

export const NOTE_LABELS: Record<NoteSection, { label: string; placeholder: string }> = {
  software: {
    label: "Software names, providers and versions",
    placeholder: "Record the exact POS, CRM and other systems, including providers and versions.",
  },
  capabilities: {
    label: "Confirmed capabilities and limitations",
    placeholder: "What the current systems do well, what they cannot do, and what has been confirmed with staff or vendors.",
  },
  integration: {
    label: "Possible integration opportunities (not yet recommendations)",
    placeholder: "Ideas to validate later — APIs, exports, shared data, automation candidates.",
  },
  handovers: {
    label: "Observed handovers, system connections and gaps",
    placeholder: "How information moves between people and systems, where it is re-entered, and where it gets lost.",
  },
  futureWorkflow: {
    label: "Future-state workflow notes",
    placeholder: "Describe the improved process only after the current-state process and problem are understood.",
  },
  technicalNotes: {
    label: "Technical notes and items to verify with vendors",
    placeholder: "Questions, constraints, devices, connectivity and costs to confirm before recommending anything.",
  },
};

export const RESEARCH_OBJECTIVES = [
  { objective: "Business operations", establish: "How the business operates from opening to closing." },
  { objective: "Existing systems", establish: "What POS, CRM and other software or tools are used." },
  { objective: "Workflow", establish: "How an order moves through the business." },
  { objective: "Communication", establish: "How employees share information and coordinate work." },
  { objective: "Efficiency", establish: "Where time, effort or resources are wasted." },
  { objective: "Problems", establish: "What repeatedly goes wrong, and why." },
  { objective: "Financial impact", establish: "How problems affect costs, revenue or customer retention." },
  { objective: "Opportunities", establish: "What could realistically improve through software or automation." },
];

export const VISIT_SEQUENCE = [
  "Introduce ASG STUDIOS and explain the purpose and boundaries of the research.",
  "Interview the owner or manager about the business and its main challenges.",
  "Review the existing POS, CRM and other systems with permission.",
  "Interview the receptionist, cleaner and sewing / key employee separately where possible.",
  "Observe real work, following an order from customer arrival through processing and collection where practical.",
  "Record handovers, information exchanges, delays, exceptions and workarounds.",
  "Clarify observations with employees without interrupting their work.",
  "Thank participants and confirm whether follow-up questions are permitted.",
];

export const DEPARTMENT_GUIDANCE: Record<
  DepartmentKey,
  { title: string; person: string; prompts: string[] }
> = {
  reception: {
    title: "Reception",
    person: "Kabza",
    prompts: [
      "How customer profiles are retrieved and new customers registered.",
      "How orders, clothing items and requested services are recorded.",
      "How prices and payments are handled.",
      "How collection dates are estimated and communicated.",
      "How orders are handed over to the backroom.",
      "How order progress is checked and customer complaints are handled.",
    ],
  },
  backroom: {
    title: "Laundry backroom",
    person: "Ma Joyce",
    prompts: [
      "How incoming orders are received and identified.",
      "How clothing is labelled, grouped and kept with the correct order.",
      "How employees prioritise work and manage workload.",
      "How washing, drying, folding and preparation are scheduled.",
      "How completed work is recorded and communicated to reception.",
      "How damaged, missing, urgent or delayed items are handled.",
    ],
  },
  sewing_key: {
    title: "Sewing and key services",
    person: "Bra Josh",
    prompts: [
      "How sewing and key-cutting jobs are received and recorded.",
      "How requirements and customer instructions are captured.",
      "How jobs are prioritised and assigned.",
      "How progress and completion are communicated.",
      "How unfinished jobs, changes and rework are managed.",
      "Whether these services share systems or processes with laundry.",
    ],
  },
};

export const PROBLEM_CATEGORIES = [
  { category: "Operational", examples: "Bottlenecks, unnecessary steps, delays and rework." },
  { category: "Administrative", examples: "Repeated data entry, paperwork and manual reporting." },
  { category: "Communication", examples: "Information not reaching the right employee at the right time." },
  { category: "Customer experience", examples: "Waiting, incorrect orders and poor updates." },
  { category: "Financial", examples: "Avoidable costs, refunds, lost work or lost customers." },
  { category: "Management", examples: "Lack of reporting or visibility into operations." },
  { category: "Technology", examples: "Disconnected systems, poor configuration or missing functionality." },
  { category: "Security", examples: "Inappropriate access, weak controls or data-protection gaps." },
];

export const PRIORITY_BANDS = [
  { score: "20–25", priority: "Very high" },
  { score: "15–19", priority: "High" },
  { score: "10–14", priority: "Medium" },
  { score: "5–9", priority: "Low" },
];

export const PRIORITY_DIMENSIONS = [
  { key: "scoreFrequency", label: "Frequency" },
  { key: "scoreSeverity", label: "Severity" },
  { key: "scoreFinancial", label: "Financial impact" },
  { key: "scoreTime", label: "Time wasted" },
  { key: "scoreEmployees", label: "Employees affected" },
] as const;

export const REPORT_OUTLINE = [
  "Business overview and research scope.",
  "Existing technology and infrastructure.",
  "Current business workflows and employee responsibilities.",
  "Information-flow and system-connection diagrams.",
  "Identified problems with supporting evidence.",
  "Measured operational and financial impact.",
  "Prioritised problems and reasons for priority.",
  "Recommended software or process improvements.",
  "Proposed future-state workflows.",
  "Implementation requirements, risks and dependencies.",
  "Expected benefits and success measures.",
  "Advertising angle supported by the research.",
];

export const RESEARCH_PRINCIPLES = [
  { title: "Observe before recommending", detail: "Do not design a solution based on assumptions." },
  { title: "Measure before claiming", detail: "Do not advertise time or cost savings without evidence." },
  { title: "Understand before selling", detail: "Understand the business's processes before presenting a technology solution." },
  { title: "Improve before replacing", detail: "Check whether existing systems can be configured or integrated before proposing replacement." },
];

export function problemTotal(problem: Pick<ProblemRow, "scoreFrequency" | "scoreSeverity" | "scoreFinancial" | "scoreTime" | "scoreEmployees">): number {
  return (
    problem.scoreFrequency +
    problem.scoreSeverity +
    problem.scoreFinancial +
    problem.scoreTime +
    problem.scoreEmployees
  );
}

export function priorityForScore(total: number): string {
  if (total >= 20) return "Very high";
  if (total >= 15) return "High";
  if (total >= 10) return "Medium";
  if (total >= 5) return "Low";
  return "Not scored";
}

export function computeLaundryStats(
  doc: Pick<
    LaundryResearch,
    | "checklist"
    | "workflowStages"
    | "systems"
    | "problems"
    | "questions"
    | "processObservations"
    | "observationLog"
  >,
): LaundryStats {
  const checklistTotal = doc.checklist.length;
  const checklistDone = doc.checklist.filter((item) => item.done).length;
  const stagesTotal = doc.workflowStages.length;
  const stagesMapped = doc.workflowStages.filter((stage) => stage.actualNotes.trim() !== "").length;
  const systemsTotal = doc.systems.length;
  const systemsDocumented = doc.systems.filter(
    (system) => system.name.trim() || system.usedFor.trim() || system.usedBy.trim() || system.limitations.trim(),
  ).length;
  const problemsTotal = doc.problems.length;
  const problemsLogged = doc.problems.filter(
    (problem) =>
      problem.description.trim() ||
      problem.evidence.trim() ||
      problem.processAffected.trim() ||
      problem.frequency.trim() ||
      problemTotal(problem) > 0,
  ).length;
  const questionsTotal = doc.questions.length;
  const questionsAnswered = doc.questions.filter((question) => question.answer.trim() !== "").length;
  const observationsLogged =
    doc.processObservations.filter(
      (item) => item.processName.trim() || item.action.trim() || item.notes.trim(),
    ).length +
    doc.observationLog.filter((item) => item.observation.trim() || item.activity.trim()).length;

  const ratio = (done: number, total: number) => (total > 0 ? done / total : 0);
  const ratios = [
    ratio(checklistDone, checklistTotal),
    ratio(stagesMapped, stagesTotal),
    ratio(systemsDocumented, systemsTotal),
    ratio(problemsLogged, problemsTotal),
    ratio(questionsAnswered, questionsTotal),
  ];
  const progress = Math.round((ratios.reduce((sum, value) => sum + value, 0) / ratios.length) * 100);

  return {
    progress,
    checklistDone,
    checklistTotal,
    stagesMapped,
    stagesTotal,
    systemsDocumented,
    systemsTotal,
    problemsLogged,
    problemsTotal,
    observationsLogged,
    questionsAnswered,
    questionsTotal,
  };
}

export function classifyProblem(problem: ProblemRow): "very-high" | "high" | "medium" | "low" | "none" {
  const total = problemTotal(problem);
  if (total >= 20) return "very-high";
  if (total >= 15) return "high";
  if (total >= 10) return "medium";
  if (total >= 5) return "low";
  return "none";
}

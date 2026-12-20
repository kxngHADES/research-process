import { getDatabase, type Database, type D1Statement } from "./cloudflare";
import { getResearchAccessInfo } from "./research-access";
import {
  EMPTY_CONCLUSIONS,
  EMPTY_NOTES,
  type AdvertisingAngle,
  type AdvertisingStoryElement,
  type BusinessProfile,
  type ChecklistItem,
  type Conclusions,
  type DashboardData,
  type DashboardResearch,
  type DepartmentKey,
  type DepartmentNote,
  type FutureWorkflowStage,
  type ImpactMeasure,
  type InformationFlow,
  type InterviewRow,
  type LaundryResearch,
  type LaundryStats,
  type NoteSection,
  type ObservationLogEntry,
  type ProblemRow,
  type ProcessObservation,
  type QuestionRow,
  type QuestionSection,
  type ResearchDetails,
  type ResearchPhase,
  type ResearchStatus,
  type ResearchType,
  type ResearchTypeStatus,
  type SolutionAssessmentRow,
  type SystemRow,
  type WorkflowStage,
} from "./laundry";

type Row = Record<string, unknown>;

const RESEARCH_SLUG = "local-laundry-company-centurion";

const NOTE_KEY_TO_DB: Record<NoteSection, string> = {
  software: "software",
  capabilities: "capabilities",
  integration: "integration",
  handovers: "handovers",
  futureWorkflow: "future_workflow",
  technicalNotes: "technical_notes",
};

const NOTE_DB_TO_KEY: Record<string, NoteSection> = {
  software: "software",
  capabilities: "capabilities",
  integration: "integration",
  handovers: "handovers",
  future_workflow: "futureWorkflow",
  technical_notes: "technicalNotes",
};

export class ResearchInputError extends Error {}
export class ResearchNotFoundError extends Error {}

async function all<T>(db: Database, query: string, ...params: unknown[]): Promise<T[]> {
  const result = await db.prepare(query).bind(...params).all<T>();
  return result.results ?? [];
}

async function first<T>(db: Database, query: string, ...params: unknown[]): Promise<T | null> {
  return db.prepare(query).bind(...params).first<T>();
}

function str(row: Row | null | undefined, key: string): string {
  if (!row) return "";
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function num(row: Row, key: string): number {
  const value = row[key];
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function bool(row: Row, key: string): boolean {
  return num(row, key) === 1;
}

function parseHighlights(value: unknown): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mapType(row: Row): ResearchType {
  const status = str(row, "status") === "available" ? "available" : "planned";
  return {
    id: num(row, "id"),
    slug: str(row, "slug"),
    name: str(row, "name"),
    category: str(row, "category"),
    description: str(row, "description"),
    status: status as ResearchTypeStatus,
    icon: str(row, "icon"),
    accent: str(row, "accent"),
    highlights: parseHighlights(row.highlights),
    sortOrder: num(row, "sort_order"),
    researchCount: num(row, "research_count"),
  };
}

function computeProgress(input: {
  checklistDone: number;
  checklistTotal: number;
  stagesMapped: number;
  stagesTotal: number;
  systemsDocumented: number;
  systemsTotal: number;
  problemsLogged: number;
  problemsTotal: number;
  questionsAnswered: number;
  questionsTotal: number;
}): number {
  const ratio = (done: number, total: number) => (total > 0 ? done / total : 0);
  const ratios = [
    ratio(input.checklistDone, input.checklistTotal),
    ratio(input.stagesMapped, input.stagesTotal),
    ratio(input.systemsDocumented, input.systemsTotal),
    ratio(input.problemsLogged, input.problemsTotal),
    ratio(input.questionsAnswered, input.questionsTotal),
  ];
  const average = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
  return Math.round(average * 100);
}

const STATS_QUERY = `
  SELECT
    (SELECT COUNT(*) FROM laundry_checklist WHERE research_id = ?1) AS checklist_total,
    (SELECT COUNT(*) FROM laundry_checklist WHERE research_id = ?1 AND done = 1) AS checklist_done,
    (SELECT COUNT(*) FROM laundry_workflow_stages WHERE research_id = ?1) AS stages_total,
    (SELECT COUNT(*) FROM laundry_workflow_stages WHERE research_id = ?1 AND trim(actual_notes) <> '') AS stages_mapped,
    (SELECT COUNT(*) FROM laundry_systems WHERE research_id = ?1) AS systems_total,
    (SELECT COUNT(*) FROM laundry_systems WHERE research_id = ?1 AND (trim(name) <> '' OR trim(used_for) <> '' OR trim(used_by) <> '' OR trim(limitations) <> '')) AS systems_documented,
    (SELECT COUNT(*) FROM laundry_problems WHERE research_id = ?1) AS problems_total,
    (SELECT COUNT(*) FROM laundry_problems WHERE research_id = ?1 AND (trim(description) <> '' OR trim(evidence) <> '' OR trim(process_affected) <> '' OR trim(frequency) <> '' OR score_frequency > 0 OR score_severity > 0 OR score_financial > 0 OR score_time > 0 OR score_employees > 0)) AS problems_logged,
    (SELECT COUNT(*) FROM laundry_process_observations WHERE research_id = ?1 AND (trim(process_name) <> '' OR trim(action) <> '' OR trim(notes) <> '')) AS process_obs,
    (SELECT COUNT(*) FROM laundry_observation_log WHERE research_id = ?1 AND (trim(observation) <> '' OR trim(activity) <> '')) AS log_obs,
    (SELECT COUNT(*) FROM laundry_questions WHERE research_id = ?1) AS questions_total,
    (SELECT COUNT(*) FROM laundry_questions WHERE research_id = ?1 AND trim(answer) <> '') AS questions_answered
`;

async function loadResearchCounts(db: Database, researchId: number): Promise<LaundryStats> {
  const row = await first<Row>(db, STATS_QUERY, researchId);
  const checklistTotal = num(row ?? {}, "checklist_total");
  const checklistDone = num(row ?? {}, "checklist_done");
  const stagesTotal = num(row ?? {}, "stages_total");
  const stagesMapped = num(row ?? {}, "stages_mapped");
  const systemsTotal = num(row ?? {}, "systems_total");
  const systemsDocumented = num(row ?? {}, "systems_documented");
  const problemsTotal = num(row ?? {}, "problems_total");
  const problemsLogged = num(row ?? {}, "problems_logged");
  const questionsTotal = num(row ?? {}, "questions_total");
  const questionsAnswered = num(row ?? {}, "questions_answered");
  const observationsLogged = num(row ?? {}, "process_obs") + num(row ?? {}, "log_obs");

  return {
    progress: computeProgress({
      checklistDone,
      checklistTotal,
      stagesMapped,
      stagesTotal,
      systemsDocumented,
      systemsTotal,
      problemsLogged,
      problemsTotal,
      questionsAnswered,
      questionsTotal,
    }),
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

function emptyDashboard(error: string | null): DashboardData {
  return {
    types: [],
    researches: [],
    stats: {
      researchCount: 0,
      activeCount: 0,
      availableTypes: 0,
      typeCount: 0,
      evidenceTotal: 0,
      checklistDone: 0,
      checklistTotal: 0,
      questionsAnswered: 0,
      questionsTotal: 0,
    },
    databaseError: error,
  };
}

export async function getDashboardData(userId: number): Promise<DashboardData> {
  let db: Database;
  try {
    db = await getDatabase();
  } catch (error) {
    return emptyDashboard(error instanceof Error ? error.message : "Database unavailable.");
  }

  try {
    const [typeRows, researchRows] = await Promise.all([
      all<Row>(
        db,
        `SELECT rt.*,
                (SELECT COUNT(*) FROM researches r
                 WHERE r.research_type_id = rt.id
                   AND (r.created_by = ?1 OR EXISTS (
                     SELECT 1 FROM research_members m WHERE m.research_id = r.id AND m.user_id = ?1
                   ))) AS research_count
         FROM research_types rt ORDER BY rt.sort_order, rt.id`,
        userId,
      ),
      all<Row>(
        db,
        `SELECT r.id, r.slug, r.title, r.summary, r.status, r.location, r.template_file, r.updated_at,
                rt.name AS type_name, rt.slug AS type_slug, rt.status AS type_status
         FROM researches r
         LEFT JOIN research_types rt ON rt.id = r.research_type_id
         WHERE r.created_by = ?1 OR EXISTS (
           SELECT 1 FROM research_members m WHERE m.research_id = r.id AND m.user_id = ?1
         )
         ORDER BY CASE r.status
           WHEN 'in_progress' THEN 0
           WHEN 'planned' THEN 1
           WHEN 'completed' THEN 2
           ELSE 3
         END, r.updated_at DESC, r.id ASC`,
        userId,
      ),
    ]);

    const researches: DashboardResearch[] = [];
    for (const row of researchRows) {
      const id = num(row, "id");
      const counts = await loadResearchCounts(db, id);
      researches.push({
        id,
        slug: str(row, "slug"),
        title: str(row, "title"),
        summary: str(row, "summary"),
        status: str(row, "status") as ResearchStatus,
        location: str(row, "location"),
        typeName: row.type_name == null ? null : str(row, "type_name"),
        typeSlug: row.type_slug == null ? null : str(row, "type_slug"),
        typeStatus: row.type_status == null ? null : (str(row, "type_status") as ResearchTypeStatus),
        templateFile: row.template_file == null ? null : str(row, "template_file"),
        updatedAt: str(row, "updated_at"),
        progress: counts.progress,
        checklistDone: counts.checklistDone,
        checklistTotal: counts.checklistTotal,
        stagesMapped: counts.stagesMapped,
        stagesTotal: counts.stagesTotal,
        systemsDocumented: counts.systemsDocumented,
        systemsTotal: counts.systemsTotal,
        problemsLogged: counts.problemsLogged,
        observationsLogged: counts.observationsLogged,
        questionsAnswered: counts.questionsAnswered,
        questionsTotal: counts.questionsTotal,
      });
    }

    const types = typeRows.map(mapType);
    const stats = {
      researchCount: researches.length,
      activeCount: researches.filter((item) => item.status === "in_progress").length,
      availableTypes: types.filter((item) => item.status === "available").length,
      typeCount: types.length,
      evidenceTotal: researches.reduce((sum, item) => sum + item.observationsLogged + item.problemsLogged, 0),
      checklistDone: researches.reduce((sum, item) => sum + item.checklistDone, 0),
      checklistTotal: researches.reduce((sum, item) => sum + item.checklistTotal, 0),
      questionsAnswered: researches.reduce((sum, item) => sum + item.questionsAnswered, 0),
      questionsTotal: researches.reduce((sum, item) => sum + item.questionsTotal, 0),
    };

    return { types, researches, stats, databaseError: null };
  } catch (error) {
    return emptyDashboard(error instanceof Error ? error.message : "Unable to load dashboard data.");
  }
}

function defaultDetails(): ResearchDetails {
  return {
    businessName: "",
    location: "",
    researchers: "",
    contactPerson: "",
    visitDate: "",
    permissionConfirmedBy: "",
    researchPurpose: "",
  };
}

function defaultProfile(): BusinessProfile {
  return {
    businessName: "",
    locationArea: "",
    ownerManagerInterviewed: "",
    yearsInOperation: "",
    employeeCount: "",
    operatingHours: "",
    servicesOffered: "",
    ordersPerDay: "",
    busyQuietPeriods: "",
    customerTypes: "",
    existingSoftware: "",
    generalObservations: "",
  };
}

function computeStats(doc: Omit<LaundryResearch, "stats" | "type" | "access">): LaundryStats {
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
      problem.scoreFrequency +
        problem.scoreSeverity +
        problem.scoreFinancial +
        problem.scoreTime +
        problem.scoreEmployees >
        0,
  ).length;
  const questionsTotal = doc.questions.length;
  const questionsAnswered = doc.questions.filter((question) => question.answer.trim() !== "").length;
  const observationsLogged =
    doc.processObservations.filter(
      (item) => item.processName.trim() || item.action.trim() || item.notes.trim(),
    ).length +
    doc.observationLog.filter((item) => item.observation.trim() || item.activity.trim()).length;

  return {
    progress: computeProgress({
      checklistDone,
      checklistTotal,
      stagesMapped,
      stagesTotal,
      systemsDocumented,
      systemsTotal,
      problemsLogged,
      problemsTotal,
      questionsAnswered,
      questionsTotal,
    }),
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

export async function getLaundryResearch(slug: string, userId: number): Promise<LaundryResearch | null> {
  const db = await getDatabase();
  const researchRow = await first<Row>(
    db,
    `SELECT r.id, r.slug, r.title, r.summary, r.status, r.location, r.template_file, r.created_at, r.updated_at,
            rt.id AS type_id, rt.slug AS type_slug, rt.name AS type_name, rt.category AS type_category,
            rt.description AS type_description, rt.status AS type_status, rt.icon AS type_icon,
            rt.accent AS type_accent, rt.highlights AS type_highlights, rt.sort_order AS type_sort_order,
            (SELECT COUNT(*) FROM researches r2
             WHERE r2.research_type_id = rt.id
               AND (r2.created_by = ?2 OR EXISTS (
                 SELECT 1 FROM research_members m2 WHERE m2.research_id = r2.id AND m2.user_id = ?2
               ))) AS type_research_count
     FROM researches r
     LEFT JOIN research_types rt ON rt.id = r.research_type_id
     WHERE r.slug = ?1
       AND (r.created_by = ?2 OR EXISTS (
         SELECT 1 FROM research_members m WHERE m.research_id = r.id AND m.user_id = ?2
       ))`,
    slug,
    userId,
  );
  if (!researchRow) return null;

  const researchId = num(researchRow, "id");
  const access = await getResearchAccessInfo(db, researchId, userId);
  if (!access) return null;

  const [
    detailRows,
    phaseRows,
    interviewRows,
    profileRows,
    systemRows,
    questionRows,
    noteRows,
    workflowRows,
    processRows,
    logRows,
    departmentRows,
    infoFlowRows,
    problemRows,
    impactRows,
    futureRows,
    solutionRows,
    angleRows,
    storyRows,
    checklistRows,
    conclusionRows,
  ] = await Promise.all([
    all<Row>(db, "SELECT * FROM laundry_research_details WHERE research_id = ?", researchId),
    all<Row>(db, "SELECT * FROM laundry_phases WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_interviews WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_business_profile WHERE research_id = ?", researchId),
    all<Row>(db, "SELECT * FROM laundry_systems WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_questions WHERE research_id = ? ORDER BY section, sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_notes WHERE research_id = ?", researchId),
    all<Row>(db, "SELECT * FROM laundry_workflow_stages WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_process_observations WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_observation_log WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_department_notes WHERE research_id = ?", researchId),
    all<Row>(db, "SELECT * FROM laundry_information_flows WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_problems WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_impact_measures WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_future_workflow WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_solution_assessment WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_advertising_angles WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_advertising_story WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_checklist WHERE research_id = ? ORDER BY sort_order, id", researchId),
    all<Row>(db, "SELECT * FROM laundry_conclusions WHERE research_id = ?", researchId),
  ]);

  const detailRow = detailRows[0];
  const details: ResearchDetails = detailRow
    ? {
        businessName: str(detailRow, "business_name"),
        location: str(detailRow, "location"),
        researchers: str(detailRow, "researchers"),
        contactPerson: str(detailRow, "contact_person"),
        visitDate: str(detailRow, "visit_date"),
        permissionConfirmedBy: str(detailRow, "permission_confirmed_by"),
        researchPurpose: str(detailRow, "research_purpose"),
      }
    : defaultDetails();

  const profileRow = profileRows[0];
  const businessProfile: BusinessProfile = profileRow
    ? {
        businessName: str(profileRow, "business_name"),
        locationArea: str(profileRow, "location_area"),
        ownerManagerInterviewed: str(profileRow, "owner_manager_interviewed"),
        yearsInOperation: str(profileRow, "years_in_operation"),
        employeeCount: str(profileRow, "employee_count"),
        operatingHours: str(profileRow, "operating_hours"),
        servicesOffered: str(profileRow, "services_offered"),
        ordersPerDay: str(profileRow, "orders_per_day"),
        busyQuietPeriods: str(profileRow, "busy_quiet_periods"),
        customerTypes: str(profileRow, "customer_types"),
        existingSoftware: str(profileRow, "existing_software"),
        generalObservations: str(profileRow, "general_observations"),
      }
    : defaultProfile();

  const notes: Record<NoteSection, string> = { ...EMPTY_NOTES };
  for (const row of noteRows) {
    const key = NOTE_DB_TO_KEY[str(row, "section")];
    if (key) notes[key] = str(row, "body");
  }

  const departmentMap = new Map<DepartmentKey, DepartmentNote>();
  for (const key of ["reception", "backroom", "sewing_key"] as DepartmentKey[]) {
    departmentMap.set(key, { id: 0, department: key, observations: "" });
  }
  for (const row of departmentRows) {
    const department = str(row, "department") as DepartmentKey;
    if (departmentMap.has(department)) {
      departmentMap.set(department, {
        id: num(row, "id"),
        department,
        observations: str(row, "observations"),
      });
    }
  }

  const conclusionRow = conclusionRows[0];
  const conclusions: Conclusions = conclusionRow
    ? {
        finding1: str(conclusionRow, "finding_1"),
        finding2: str(conclusionRow, "finding_2"),
        finding3: str(conclusionRow, "finding_3"),
        problemsToValidate: str(conclusionRow, "problems_to_validate"),
        nextActions: str(conclusionRow, "next_actions"),
        followUpContact: str(conclusionRow, "follow_up_contact"),
        followUpDate: str(conclusionRow, "follow_up_date"),
      }
    : { ...EMPTY_CONCLUSIONS };

  const type: ResearchType | null =
    researchRow.type_id == null
      ? null
      : {
          id: num(researchRow, "type_id"),
          slug: str(researchRow, "type_slug"),
          name: str(researchRow, "type_name"),
          category: str(researchRow, "type_category"),
          description: str(researchRow, "type_description"),
          status: (str(researchRow, "type_status") === "available" ? "available" : "planned") as ResearchTypeStatus,
          icon: str(researchRow, "type_icon"),
          accent: str(researchRow, "type_accent"),
          highlights: parseHighlights(researchRow.type_highlights),
          sortOrder: num(researchRow, "type_sort_order"),
          researchCount: num(researchRow, "type_research_count"),
        };

  const phases: ResearchPhase[] = phaseRows.map((row) => ({
    id: num(row, "id"),
    phaseNumber: num(row, "phase_number"),
    activity: str(row, "activity"),
    suggestedDuration: str(row, "suggested_duration"),
    output: str(row, "output"),
    done: bool(row, "done"),
  }));

  const interviews: InterviewRow[] = interviewRows.map((row) => ({
    id: num(row, "id"),
    person: str(row, "person"),
    role: str(row, "role"),
    researchFocus: str(row, "research_focus"),
    notes: str(row, "notes"),
  }));

  const systems: SystemRow[] = systemRows.map((row) => ({
    id: num(row, "id"),
    systemType: str(row, "system_type"),
    name: str(row, "name"),
    usedFor: str(row, "used_for"),
    usedBy: str(row, "used_by"),
    limitations: str(row, "limitations"),
  }));

  const questions: QuestionRow[] = questionRows.map((row) => ({
    id: num(row, "id"),
    section: str(row, "section") as QuestionSection,
    question: str(row, "question"),
    answer: str(row, "answer"),
  }));

  const workflowStages: WorkflowStage[] = workflowRows.map((row) => ({
    id: num(row, "id"),
    stageNumber: num(row, "stage_number"),
    stageName: str(row, "stage_name"),
    prompt: str(row, "prompt"),
    actualNotes: str(row, "actual_notes"),
  }));

  const processObservations: ProcessObservation[] = processRows.map((row) => ({
    id: num(row, "id"),
    processCode: str(row, "process_code"),
    processName: str(row, "process_name"),
    responsibleRole: str(row, "responsible_role"),
    input: str(row, "input"),
    action: str(row, "action"),
    toolUsed: str(row, "tool_used"),
    output: str(row, "output"),
    nextPerson: str(row, "next_person"),
    timeTaken: str(row, "time_taken"),
    issues: str(row, "issues"),
    notes: str(row, "notes"),
  }));

  const observationLog: ObservationLogEntry[] = logRows.map((row) => ({
    id: num(row, "id"),
    observedTime: str(row, "observed_time"),
    employeeRole: str(row, "employee_role"),
    activity: str(row, "activity"),
    observation: str(row, "observation"),
    concernFollowup: str(row, "concern_followup"),
  }));

  const informationFlows: InformationFlow[] = infoFlowRows.map((row) => ({
    id: num(row, "id"),
    information: str(row, "information"),
    createdBy: str(row, "created_by"),
    storedIn: str(row, "stored_in"),
    sharedWith: str(row, "shared_with"),
    sharedHow: str(row, "shared_how"),
  }));

  const problems: ProblemRow[] = problemRows.map((row) => ({
    id: num(row, "id"),
    problemCode: str(row, "problem_code"),
    processAffected: str(row, "process_affected"),
    description: str(row, "description"),
    whoAffected: str(row, "who_affected"),
    evidence: str(row, "evidence"),
    frequency: str(row, "frequency"),
    cause: str(row, "cause"),
    operationalImpact: str(row, "operational_impact"),
    financialImpact: str(row, "financial_impact"),
    workaround: str(row, "workaround"),
    scoreFrequency: num(row, "score_frequency"),
    scoreSeverity: num(row, "score_severity"),
    scoreFinancial: num(row, "score_financial"),
    scoreTime: num(row, "score_time"),
    scoreEmployees: num(row, "score_employees"),
    existingCapabilityChecked: str(row, "existing_capability_checked"),
    potentialImprovement: str(row, "potential_improvement"),
    integrationNeeded: str(row, "integration_needed"),
    feasibility: str(row, "feasibility"),
  }));

  const impactMeasures: ImpactMeasure[] = impactRows.map((row) => ({
    id: num(row, "id"),
    measurement: str(row, "measurement"),
    prompt: str(row, "prompt"),
    finding: str(row, "finding"),
  }));

  const futureWorkflow: FutureWorkflowStage[] = futureRows.map((row) => ({
    id: num(row, "id"),
    stage: str(row, "stage"),
    currentProcess: str(row, "current_process"),
    proposedProcess: str(row, "proposed_process"),
    expectedBenefit: str(row, "expected_benefit"),
  }));

  const solutionAssessment: SolutionAssessmentRow[] = solutionRows.map((row) => ({
    id: num(row, "id"),
    area: str(row, "area"),
    findings: str(row, "findings"),
  }));

  const advertisingAngles: AdvertisingAngle[] = angleRows.map((row) => ({
    id: num(row, "id"),
    angle: str(row, "angle"),
    whatToValidate: str(row, "what_to_validate"),
    potentialSolution: str(row, "potential_solution"),
  }));

  const advertisingStory: AdvertisingStoryElement[] = storyRows.map((row) => ({
    id: num(row, "id"),
    element: str(row, "element"),
    details: str(row, "details"),
  }));

  const checklist: ChecklistItem[] = checklistRows.map((row) => ({
    id: num(row, "id"),
    item: str(row, "item"),
    done: bool(row, "done"),
  }));

  const base = {
    research: {
      id: researchId,
      slug: str(researchRow, "slug"),
      title: str(researchRow, "title"),
      summary: str(researchRow, "summary"),
      status: str(researchRow, "status") as ResearchStatus,
      location: str(researchRow, "location"),
      templateFile: researchRow.template_file == null ? null : str(researchRow, "template_file"),
      createdAt: str(researchRow, "created_at"),
      updatedAt: str(researchRow, "updated_at"),
    },
    details,
    phases,
    interviews,
    businessProfile,
    systems,
    questions,
    notes,
    workflowStages,
    processObservations,
    observationLog,
    departments: (["reception", "backroom", "sewing_key"] as DepartmentKey[]).map(
      (key) => departmentMap.get(key) ?? { id: 0, department: key, observations: "" },
    ),
    informationFlows,
    problems,
    impactMeasures,
    futureWorkflow,
    solutionAssessment,
    advertisingAngles,
    advertisingStory,
    checklist,
    conclusions,
  };

  return { ...base, type, access, stats: computeStats(base) };
}

function textOf(value: unknown, max: number): string {
  if (typeof value === "string") return value.trim().slice(0, max);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function short(value: unknown): string {
  return textOf(value, 400);
}

function long(value: unknown): string {
  return textOf(value, 8000);
}

function noteText(value: unknown): string {
  return textOf(value, 20000);
}

function scoreOf(value: unknown): number {
  const raw = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(raw)) return 0;
  return Math.min(5, Math.max(0, Math.round(raw)));
}

function boolOf(value: unknown): number {
  return value === true || value === 1 || value === "1" || value === "true" ? 1 : 0;
}

function requireRecord(value: unknown, label: string): Record<string, unknown> {
  if (!isRecord(value)) throw new ResearchInputError(`${label} must be an object.`);
  return value;
}

function requireArray(value: unknown, label: string, max: number): Record<string, unknown>[] {
  if (!Array.isArray(value)) throw new ResearchInputError(`${label} must be an array.`);
  return value.slice(0, max).map((item, index) => requireRecord(item, `${label}[${index}]`));
}

function requireText(value: unknown, label: string, max = 300): string {
  const text = textOf(value, max);
  if (!text) throw new ResearchInputError(`${label} is required.`);
  return text;
}

export async function saveLaundryResearch(
  slug: string,
  payload: unknown,
  userId: number,
): Promise<LaundryResearch> {
  const db = await getDatabase();
  const input = requireRecord(payload, "Payload");

  const existing = await first<Row>(
    db,
    `SELECT r.id, r.status FROM researches r
     WHERE r.slug = ?1
       AND (r.created_by = ?2 OR EXISTS (
         SELECT 1 FROM research_members m WHERE m.research_id = r.id AND m.user_id = ?2
       ))`,
    slug,
    userId,
  );
  if (!existing) throw new ResearchNotFoundError("Research not found.");
  const researchId = num(existing, "id");

  const researchInput = isRecord(input.research) ? input.research : {};
  const allowedStatuses: ResearchStatus[] = ["planned", "in_progress", "completed", "archived"];
  const statusRaw = typeof researchInput.status === "string" ? researchInput.status : str(existing, "status");
  const status = allowedStatuses.includes(statusRaw as ResearchStatus)
    ? (statusRaw as ResearchStatus)
    : (str(existing, "status") as ResearchStatus);

  const details = requireRecord(input.details, "details");
  const profile = requireRecord(input.businessProfile, "businessProfile");
  const notesInput = requireRecord(input.notes, "notes");
  const conclusionsInput = requireRecord(input.conclusions, "conclusions");

  const phases = requireArray(input.phases, "phases", 20);
  const interviews = requireArray(input.interviews, "interviews", 30);
  const systems = requireArray(input.systems, "systems", 30);
  const questions = requireArray(input.questions, "questions", 100);
  const workflowStages = requireArray(input.workflowStages, "workflowStages", 50);
  const processObservations = requireArray(input.processObservations, "processObservations", 100);
  const observationLog = requireArray(input.observationLog, "observationLog", 500);
  const departments = requireArray(input.departments, "departments", 10);
  const informationFlows = requireArray(input.informationFlows, "informationFlows", 50);
  const problems = requireArray(input.problems, "problems", 50);
  const impactMeasures = requireArray(input.impactMeasures, "impactMeasures", 30);
  const futureWorkflow = requireArray(input.futureWorkflow, "futureWorkflow", 50);
  const solutionAssessment = requireArray(input.solutionAssessment, "solutionAssessment", 30);
  const advertisingAngles = requireArray(input.advertisingAngles, "advertisingAngles", 30);
  const advertisingStory = requireArray(input.advertisingStory, "advertisingStory", 30);
  const checklist = requireArray(input.checklist, "checklist", 50);

  const questionSections: QuestionSection[] = ["technology", "information_flow", "feasibility", "advertising"];
  const departmentKeys: DepartmentKey[] = ["reception", "backroom", "sewing_key"];

  const statements: D1Statement[] = [];
  const add = (query: string, ...values: unknown[]) => {
    statements.push(db.prepare(query).bind(...values));
  };

  add("UPDATE researches SET status = ?, updated_at = datetime('now') WHERE id = ?", status, researchId);

  add(
    `INSERT INTO laundry_research_details
      (research_id, business_name, location, researchers, contact_person, visit_date, permission_confirmed_by, research_purpose, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(research_id) DO UPDATE SET
       business_name = excluded.business_name,
       location = excluded.location,
       researchers = excluded.researchers,
       contact_person = excluded.contact_person,
       visit_date = excluded.visit_date,
       permission_confirmed_by = excluded.permission_confirmed_by,
       research_purpose = excluded.research_purpose,
       updated_at = datetime('now')`,
    researchId,
    short(details.businessName),
    short(details.location),
    short(details.researchers),
    short(details.contactPerson),
    short(details.visitDate),
    short(details.permissionConfirmedBy),
    long(details.researchPurpose),
  );

  add(
    `INSERT INTO laundry_business_profile
      (research_id, business_name, location_area, owner_manager_interviewed, years_in_operation, employee_count,
       operating_hours, services_offered, orders_per_day, busy_quiet_periods, customer_types, existing_software,
       general_observations, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(research_id) DO UPDATE SET
       business_name = excluded.business_name,
       location_area = excluded.location_area,
       owner_manager_interviewed = excluded.owner_manager_interviewed,
       years_in_operation = excluded.years_in_operation,
       employee_count = excluded.employee_count,
       operating_hours = excluded.operating_hours,
       services_offered = excluded.services_offered,
       orders_per_day = excluded.orders_per_day,
       busy_quiet_periods = excluded.busy_quiet_periods,
       customer_types = excluded.customer_types,
       existing_software = excluded.existing_software,
       general_observations = excluded.general_observations,
       updated_at = datetime('now')`,
    researchId,
    short(profile.businessName),
    short(profile.locationArea),
    short(profile.ownerManagerInterviewed),
    short(profile.yearsInOperation),
    short(profile.employeeCount),
    short(profile.operatingHours),
    short(profile.servicesOffered),
    short(profile.ordersPerDay),
    short(profile.busyQuietPeriods),
    short(profile.customerTypes),
    short(profile.existingSoftware),
    long(profile.generalObservations),
  );

  add(
    `INSERT INTO laundry_conclusions
      (research_id, finding_1, finding_2, finding_3, problems_to_validate, next_actions, follow_up_contact, follow_up_date, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(research_id) DO UPDATE SET
       finding_1 = excluded.finding_1,
       finding_2 = excluded.finding_2,
       finding_3 = excluded.finding_3,
       problems_to_validate = excluded.problems_to_validate,
       next_actions = excluded.next_actions,
       follow_up_contact = excluded.follow_up_contact,
       follow_up_date = excluded.follow_up_date,
       updated_at = datetime('now')`,
    researchId,
    long(conclusionsInput.finding1),
    long(conclusionsInput.finding2),
    long(conclusionsInput.finding3),
    long(conclusionsInput.problemsToValidate),
    long(conclusionsInput.nextActions),
    short(conclusionsInput.followUpContact),
    short(conclusionsInput.followUpDate),
  );

  const tables = [
    "laundry_phases",
    "laundry_interviews",
    "laundry_systems",
    "laundry_questions",
    "laundry_notes",
    "laundry_workflow_stages",
    "laundry_process_observations",
    "laundry_observation_log",
    "laundry_department_notes",
    "laundry_information_flows",
    "laundry_problems",
    "laundry_impact_measures",
    "laundry_future_workflow",
    "laundry_solution_assessment",
    "laundry_advertising_angles",
    "laundry_advertising_story",
    "laundry_checklist",
  ];
  for (const table of tables) {
    add(`DELETE FROM ${table} WHERE research_id = ?`, researchId);
  }

  phases.forEach((row, index) => {
    add(
      `INSERT INTO laundry_phases (research_id, phase_number, activity, suggested_duration, output, done, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      num(row, "phaseNumber") || index + 1,
      requireText(row.activity, `phases[${index}].activity`),
      short(row.suggestedDuration),
      short(row.output),
      boolOf(row.done),
      index + 1,
    );
  });

  interviews.forEach((row, index) => {
    add(
      `INSERT INTO laundry_interviews (research_id, person, role, research_focus, notes, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.person, `interviews[${index}].person`),
      short(row.role),
      short(row.researchFocus),
      long(row.notes),
      index + 1,
    );
  });

  systems.forEach((row, index) => {
    add(
      `INSERT INTO laundry_systems (research_id, system_type, name, used_for, used_by, limitations, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.systemType, `systems[${index}].systemType`),
      short(row.name),
      long(row.usedFor),
      short(row.usedBy),
      long(row.limitations),
      index + 1,
    );
  });

  questions.forEach((row, index) => {
    const section = str(row, "section") as QuestionSection;
    if (!questionSections.includes(section)) {
      throw new ResearchInputError(`questions[${index}].section is invalid.`);
    }
    add(
      `INSERT INTO laundry_questions (research_id, section, question, answer, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      researchId,
      section,
      requireText(row.question, `questions[${index}].question`, 1000),
      long(row.answer),
      index + 1,
    );
  });

  (Object.entries(NOTE_KEY_TO_DB) as [NoteSection, string][]).forEach(([key, dbSection]) => {
    add(
      `INSERT INTO laundry_notes (research_id, section, body, updated_at)
       VALUES (?, ?, ?, datetime('now'))`,
      researchId,
      dbSection,
      noteText(notesInput[key]),
    );
  });

  workflowStages.forEach((row, index) => {
    add(
      `INSERT INTO laundry_workflow_stages (research_id, stage_number, stage_name, prompt, actual_notes, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      researchId,
      num(row, "stageNumber") || index + 1,
      requireText(row.stageName, `workflowStages[${index}].stageName`),
      short(row.prompt),
      long(row.actualNotes),
      index + 1,
    );
  });

  processObservations.forEach((row, index) => {
    add(
      `INSERT INTO laundry_process_observations
        (research_id, process_code, process_name, responsible_role, input, action, tool_used, output, next_person,
         time_taken, issues, notes, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.processCode, `processObservations[${index}].processCode`, 30),
      short(row.processName),
      short(row.responsibleRole),
      long(row.input),
      long(row.action),
      short(row.toolUsed),
      long(row.output),
      short(row.nextPerson),
      short(row.timeTaken),
      long(row.issues),
      long(row.notes),
      index + 1,
    );
  });

  observationLog.forEach((row, index) => {
    add(
      `INSERT INTO laundry_observation_log
        (research_id, observed_time, employee_role, activity, observation, concern_followup, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      short(row.observedTime),
      short(row.employeeRole),
      short(row.activity),
      long(row.observation),
      long(row.concernFollowup),
      index + 1,
    );
  });

  departments.forEach((row, index) => {
    const department = str(row, "department") as DepartmentKey;
    if (!departmentKeys.includes(department)) {
      throw new ResearchInputError(`departments[${index}].department is invalid.`);
    }
    add(
      `INSERT INTO laundry_department_notes (research_id, department, observations, updated_at)
       VALUES (?, ?, ?, datetime('now'))`,
      researchId,
      department,
      noteText(row.observations),
    );
  });

  informationFlows.forEach((row, index) => {
    add(
      `INSERT INTO laundry_information_flows
        (research_id, information, created_by, stored_in, shared_with, shared_how, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.information, `informationFlows[${index}].information`),
      short(row.createdBy),
      short(row.storedIn),
      short(row.sharedWith),
      short(row.sharedHow),
      index + 1,
    );
  });

  problems.forEach((row, index) => {
    add(
      `INSERT INTO laundry_problems
        (research_id, problem_code, process_affected, description, who_affected, evidence, frequency, cause,
         operational_impact, financial_impact, workaround, score_frequency, score_severity, score_financial,
         score_time, score_employees, existing_capability_checked, potential_improvement, integration_needed,
         feasibility, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.problemCode, `problems[${index}].problemCode`, 30),
      short(row.processAffected),
      long(row.description),
      short(row.whoAffected),
      long(row.evidence),
      short(row.frequency),
      long(row.cause),
      long(row.operationalImpact),
      long(row.financialImpact),
      long(row.workaround),
      scoreOf(row.scoreFrequency),
      scoreOf(row.scoreSeverity),
      scoreOf(row.scoreFinancial),
      scoreOf(row.scoreTime),
      scoreOf(row.scoreEmployees),
      long(row.existingCapabilityChecked),
      long(row.potentialImprovement),
      short(row.integrationNeeded),
      long(row.feasibility),
      index + 1,
    );
  });

  impactMeasures.forEach((row, index) => {
    add(
      `INSERT INTO laundry_impact_measures (research_id, measurement, prompt, finding, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.measurement, `impactMeasures[${index}].measurement`),
      short(row.prompt),
      long(row.finding),
      index + 1,
    );
  });

  futureWorkflow.forEach((row, index) => {
    add(
      `INSERT INTO laundry_future_workflow (research_id, stage, current_process, proposed_process, expected_benefit, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.stage, `futureWorkflow[${index}].stage`),
      long(row.currentProcess),
      long(row.proposedProcess),
      long(row.expectedBenefit),
      index + 1,
    );
  });

  solutionAssessment.forEach((row, index) => {
    add(
      `INSERT INTO laundry_solution_assessment (research_id, area, findings, sort_order)
       VALUES (?, ?, ?, ?)`,
      researchId,
      requireText(row.area, `solutionAssessment[${index}].area`),
      long(row.findings),
      index + 1,
    );
  });

  advertisingAngles.forEach((row, index) => {
    add(
      `INSERT INTO laundry_advertising_angles (research_id, angle, what_to_validate, potential_solution, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      researchId,
      requireText(row.angle, `advertisingAngles[${index}].angle`),
      long(row.whatToValidate),
      short(row.potentialSolution),
      index + 1,
    );
  });

  advertisingStory.forEach((row, index) => {
    add(
      `INSERT INTO laundry_advertising_story (research_id, element, details, sort_order)
       VALUES (?, ?, ?, ?)`,
      researchId,
      requireText(row.element, `advertisingStory[${index}].element`),
      long(row.details),
      index + 1,
    );
  });

  checklist.forEach((row, index) => {
    add(
      `INSERT INTO laundry_checklist (research_id, item, done, sort_order)
       VALUES (?, ?, ?, ?)`,
      researchId,
      requireText(row.item, `checklist[${index}].item`),
      boolOf(row.done),
      index + 1,
    );
  });

  await db.batch(statements);
  const updated = await getLaundryResearch(slug, userId);
  if (!updated) throw new Error("Research disappeared after saving.");
  return updated;
}

export const DEFAULT_RESEARCH_SLUG = RESEARCH_SLUG;

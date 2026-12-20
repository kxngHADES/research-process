CREATE TABLE IF NOT EXISTS research_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'planned')),
  icon TEXT NOT NULL DEFAULT 'sparkles',
  accent TEXT NOT NULL DEFAULT 'emerald',
  highlights TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

ALTER TABLE researches ADD COLUMN slug TEXT;
ALTER TABLE researches ADD COLUMN research_type_id INTEGER REFERENCES research_types(id) ON DELETE SET NULL;
ALTER TABLE researches ADD COLUMN location TEXT;
ALTER TABLE researches ADD COLUMN template_file TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_researches_slug ON researches(slug);
CREATE INDEX IF NOT EXISTS idx_researches_research_type_id ON researches(research_type_id);

INSERT INTO research_types (slug, name, category, description, status, icon, accent, highlights, sort_order) VALUES
('business-process-discovery', 'Business Process Discovery', 'Operations',
 'Shadow a real business end to end: map workflows, tools, handovers and bottlenecks, then validate problems and software opportunities with evidence.',
 'available', 'workflow', 'emerald', '["Workflow mapping","Systems audit","Problem validation","Software opportunities"]', 1),
('technology-systems-audit', 'Technology & Systems Audit', 'Technology',
 'Review existing POS, CRM, accounting and communication tools to see what they already do, where they disconnect and what can integrate.',
 'planned', 'cpu', 'sky', '["POS & CRM review","Integration map","API feasibility","Security checks"]', 2),
('customer-experience-study', 'Customer Experience Study', 'Customers',
 'Interview customers and map the journey from first contact to repeat visit, surfacing friction, wait times and retention drivers.',
 'planned', 'users', 'violet', '["Journey mapping","Customer interviews","Pain points","Retention signals"]', 3),
('employee-workflow-study', 'Employee Workflow Study', 'People',
 'Follow role-specific work, informal handovers and workarounds to understand where time is lost and where coordination breaks down.',
 'planned', 'people', 'amber', '["Role shadowing","Handover mapping","Workload analysis","Adoption readiness"]', 4),
('market-competitor-scan', 'Market & Competitor Scan', 'Market',
 'Compare local competitors, pricing, services and digital presence to find gaps and positioning opportunities.',
 'planned', 'radar', 'rose', '["Competitor matrix","Pricing signals","Service gaps","Positioning"]', 5),
('advertising-angle-research', 'Advertising Angle Research', 'Marketing',
 'Extract one verified, relatable problem from fieldwork and shape it into a credible advert angle with evidence to back it.',
 'planned', 'megaphone', 'orange', '["Evidence-backed angle","Story development","Message testing","Claim review"]', 6);

INSERT INTO researches (title, summary, status, created_by, slug, research_type_id, location, template_file)
SELECT
  'Local Laundry Company in Centurion',
  'Business process discovery research on an established local laundry business in Centurion: operations, systems, workflows, evidence, software opportunities and advertising angle.',
  'in_progress',
  NULL,
  'local-laundry-company-centurion',
  (SELECT id FROM research_types WHERE slug = 'business-process-discovery'),
  'Centurion, Gauteng, South Africa',
  'ASG_STUDIOS_Laundry_Business_Process_Discovery_Research_Template.docx'
WHERE NOT EXISTS (SELECT 1 FROM researches WHERE slug = 'local-laundry-company-centurion');

CREATE TABLE IF NOT EXISTS laundry_research_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL UNIQUE REFERENCES researches(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  researchers TEXT NOT NULL DEFAULT '',
  contact_person TEXT NOT NULL DEFAULT '',
  visit_date TEXT NOT NULL DEFAULT '',
  permission_confirmed_by TEXT NOT NULL DEFAULT '',
  research_purpose TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS laundry_phases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  phase_number INTEGER NOT NULL,
  activity TEXT NOT NULL,
  suggested_duration TEXT NOT NULL,
  output TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_interviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  person TEXT NOT NULL,
  role TEXT NOT NULL,
  research_focus TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_business_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL UNIQUE REFERENCES researches(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL DEFAULT '',
  location_area TEXT NOT NULL DEFAULT '',
  owner_manager_interviewed TEXT NOT NULL DEFAULT '',
  years_in_operation TEXT NOT NULL DEFAULT '',
  employee_count TEXT NOT NULL DEFAULT '',
  operating_hours TEXT NOT NULL DEFAULT '',
  services_offered TEXT NOT NULL DEFAULT '',
  orders_per_day TEXT NOT NULL DEFAULT '',
  busy_quiet_periods TEXT NOT NULL DEFAULT '',
  customer_types TEXT NOT NULL DEFAULT '',
  existing_software TEXT NOT NULL DEFAULT '',
  general_observations TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS laundry_systems (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  system_type TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  used_for TEXT NOT NULL DEFAULT '',
  used_by TEXT NOT NULL DEFAULT '',
  limitations TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  section TEXT NOT NULL CHECK (section IN ('technology', 'information_flow', 'feasibility', 'advertising')),
  question TEXT NOT NULL,
  answer TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  section TEXT NOT NULL CHECK (section IN ('software', 'capabilities', 'integration', 'handovers', 'future_workflow', 'technical_notes')),
  body TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (research_id, section)
);

CREATE TABLE IF NOT EXISTS laundry_workflow_stages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  stage_number INTEGER NOT NULL,
  stage_name TEXT NOT NULL,
  prompt TEXT NOT NULL,
  actual_notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_process_observations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  process_code TEXT NOT NULL,
  process_name TEXT NOT NULL DEFAULT '',
  responsible_role TEXT NOT NULL DEFAULT '',
  input TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL DEFAULT '',
  tool_used TEXT NOT NULL DEFAULT '',
  output TEXT NOT NULL DEFAULT '',
  next_person TEXT NOT NULL DEFAULT '',
  time_taken TEXT NOT NULL DEFAULT '',
  issues TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_observation_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  observed_time TEXT NOT NULL DEFAULT '',
  employee_role TEXT NOT NULL DEFAULT '',
  activity TEXT NOT NULL DEFAULT '',
  observation TEXT NOT NULL DEFAULT '',
  concern_followup TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_department_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  department TEXT NOT NULL CHECK (department IN ('reception', 'backroom', 'sewing_key')),
  observations TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (research_id, department)
);

CREATE TABLE IF NOT EXISTS laundry_information_flows (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  information TEXT NOT NULL,
  created_by TEXT NOT NULL DEFAULT '',
  stored_in TEXT NOT NULL DEFAULT '',
  shared_with TEXT NOT NULL DEFAULT '',
  shared_how TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_problems (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  problem_code TEXT NOT NULL,
  process_affected TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  who_affected TEXT NOT NULL DEFAULT '',
  evidence TEXT NOT NULL DEFAULT '',
  frequency TEXT NOT NULL DEFAULT '',
  cause TEXT NOT NULL DEFAULT '',
  operational_impact TEXT NOT NULL DEFAULT '',
  financial_impact TEXT NOT NULL DEFAULT '',
  workaround TEXT NOT NULL DEFAULT '',
  score_frequency INTEGER NOT NULL DEFAULT 0 CHECK (score_frequency BETWEEN 0 AND 5),
  score_severity INTEGER NOT NULL DEFAULT 0 CHECK (score_severity BETWEEN 0 AND 5),
  score_financial INTEGER NOT NULL DEFAULT 0 CHECK (score_financial BETWEEN 0 AND 5),
  score_time INTEGER NOT NULL DEFAULT 0 CHECK (score_time BETWEEN 0 AND 5),
  score_employees INTEGER NOT NULL DEFAULT 0 CHECK (score_employees BETWEEN 0 AND 5),
  existing_capability_checked TEXT NOT NULL DEFAULT '',
  potential_improvement TEXT NOT NULL DEFAULT '',
  integration_needed TEXT NOT NULL DEFAULT '',
  feasibility TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_impact_measures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  measurement TEXT NOT NULL,
  prompt TEXT NOT NULL,
  finding TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_future_workflow (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  current_process TEXT NOT NULL DEFAULT '',
  proposed_process TEXT NOT NULL DEFAULT '',
  expected_benefit TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_solution_assessment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  area TEXT NOT NULL,
  findings TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_advertising_angles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  angle TEXT NOT NULL,
  what_to_validate TEXT NOT NULL,
  potential_solution TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_advertising_story (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  element TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_checklist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL REFERENCES researches(id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS laundry_conclusions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  research_id INTEGER NOT NULL UNIQUE REFERENCES researches(id) ON DELETE CASCADE,
  finding_1 TEXT NOT NULL DEFAULT '',
  finding_2 TEXT NOT NULL DEFAULT '',
  finding_3 TEXT NOT NULL DEFAULT '',
  problems_to_validate TEXT NOT NULL DEFAULT '',
  next_actions TEXT NOT NULL DEFAULT '',
  follow_up_contact TEXT NOT NULL DEFAULT '',
  follow_up_date TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_laundry_phases_research_id ON laundry_phases(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_interviews_research_id ON laundry_interviews(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_systems_research_id ON laundry_systems(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_questions_research_id ON laundry_questions(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_workflow_stages_research_id ON laundry_workflow_stages(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_process_observations_research_id ON laundry_process_observations(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_observation_log_research_id ON laundry_observation_log(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_information_flows_research_id ON laundry_information_flows(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_problems_research_id ON laundry_problems(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_impact_measures_research_id ON laundry_impact_measures(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_future_workflow_research_id ON laundry_future_workflow(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_solution_assessment_research_id ON laundry_solution_assessment(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_advertising_angles_research_id ON laundry_advertising_angles(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_advertising_story_research_id ON laundry_advertising_story(research_id);
CREATE INDEX IF NOT EXISTS idx_laundry_checklist_research_id ON laundry_checklist(research_id);

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion')
INSERT INTO laundry_research_details (research_id, business_name, location, research_purpose)
SELECT r.id, '', 'Centurion, Gauteng',
  'Understand how an established laundry business operates, identify real operational challenges, document its existing technology and workflows, and discover where software, automation or system integration could improve the business.'
FROM r;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion')
INSERT INTO laundry_business_profile (research_id, location_area)
SELECT r.id, 'Centurion, Gauteng' FROM r;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion')
INSERT INTO laundry_conclusions (research_id)
SELECT r.id FROM r;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(department) AS (VALUES ('reception'), ('backroom'), ('sewing_key'))
INSERT INTO laundry_department_notes (research_id, department)
SELECT r.id, v.department FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(phase_number, activity, suggested_duration, output, sort_order) AS (
  VALUES
    (1, 'Preparation and permission', 'Before visit', 'Scope and visit arrangements', 1),
    (2, 'Owner / manager interview', '30–45 min', 'Business and management context', 2),
    (3, 'Existing systems review', '15–20 min', 'Technology inventory and limitations', 3),
    (4, 'Employee interviews', '15–20 min each', 'Role-specific experiences', 4),
    (5, 'Physical observation', '60–120 min', 'Observed workflow and evidence', 5),
    (6, 'Clarification', '10–15 min', 'Confirmed details and exceptions', 6),
    (7, 'Analysis', 'After visit', 'Problems, impact and opportunities', 7),
    (8, 'Recommendations', 'After analysis', 'Potential future workflow and solutions', 8)
)
INSERT INTO laundry_phases (research_id, phase_number, activity, suggested_duration, output, done, sort_order)
SELECT r.id, v.phase_number, v.activity, v.suggested_duration, v.output, 0, v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(person, role, research_focus, sort_order) AS (
  VALUES
    ('Owner', 'Owner', 'Profitability, expenses, growth, customer retention and strategic challenges.', 1),
    ('Manager', 'Manager', 'Daily operations, staff coordination, reporting and workload.', 2),
    ('Kabza', 'Receptionist', 'POS, CRM, customer service, order registration and collection.', 3),
    ('Ma Joyce', 'Laundry cleaner', 'Order handover, sorting, washing, drying and completion.', 4),
    ('Bra Josh', 'Sewing / key employee', 'Separate service workflows, job allocation and completion tracking.', 5)
)
INSERT INTO laundry_interviews (research_id, person, role, research_focus, notes, sort_order)
SELECT r.id, v.person, v.role, v.research_focus, '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(system_type, sort_order) AS (
  VALUES
    ('POS', 1),
    ('CRM', 2),
    ('Accounting', 3),
    ('Inventory', 4),
    ('Communication tools', 5),
    ('Spreadsheets / paper', 6),
    ('Other', 7)
)
INSERT INTO laundry_systems (research_id, system_type, name, used_for, used_by, limitations, sort_order)
SELECT r.id, v.system_type, '', '', '', '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(section, question, sort_order) AS (
  VALUES
    ('technology', 'What are the names of the POS and CRM applications?', 1),
    ('technology', 'Are they separate applications or one integrated platform?', 2),
    ('technology', 'Does the POS automatically update the CRM?', 3),
    ('technology', 'Can employees see order progress in either system?', 4),
    ('technology', 'Can employees access the systems from different devices?', 5),
    ('technology', 'Does the software support separate employee accounts and permissions?', 6),
    ('technology', 'What reports can management generate?', 7),
    ('technology', 'Can the systems integrate with third-party applications or expose an API?', 8),
    ('technology', 'Is information entered more than once in different systems?', 9),
    ('technology', 'What functionality do employees or management wish the current software had?', 10),
    ('information_flow', 'Where does each order originate?', 1),
    ('information_flow', 'Where is order information stored?', 2),
    ('information_flow', 'Who needs access to that information?', 3),
    ('information_flow', 'How does the information reach those people?', 4),
    ('information_flow', 'Is information transferred automatically or manually?', 5),
    ('information_flow', 'Does anyone re-enter the same information?', 6),
    ('information_flow', 'What happens if information is incorrect or incomplete?', 7),
    ('information_flow', 'How does the business know a task is complete?', 8),
    ('information_flow', 'How does management know which orders are outstanding?', 9),
    ('information_flow', 'Is there a central place to access operational information?', 10),
    ('feasibility', 'Does the current software already provide this functionality?', 1),
    ('feasibility', 'Can configuration or staff training solve the problem?', 2),
    ('feasibility', 'Does the existing platform provide an API or integration mechanism?', 3),
    ('feasibility', 'Can the required data be accessed and synchronised safely?', 4),
    ('feasibility', 'Would a small automation solve the problem?', 5),
    ('feasibility', 'Does the business need a new application or a new system?', 6),
    ('feasibility', 'What devices, connectivity or infrastructure would be required?', 7),
    ('feasibility', 'What would implementation, support and maintenance cost?', 8),
    ('feasibility', 'Who would own the process and maintain the solution?', 9),
    ('feasibility', 'How will the business measure whether the solution worked?', 10),
    ('advertising', 'What is the biggest verified problem?', 1),
    ('advertising', 'Who experiences it?', 2),
    ('advertising', 'When does it happen?', 3),
    ('advertising', 'What triggers it?', 4),
    ('advertising', 'What happens because of it?', 5),
    ('advertising', 'How is it currently handled?', 6),
    ('advertising', 'What could ASG STUDIOS improve?', 7),
    ('advertising', 'What would the improved experience look like?', 8),
    ('advertising', 'What evidence supports this story?', 9)
)
INSERT INTO laundry_questions (research_id, section, question, answer, sort_order)
SELECT r.id, v.section, v.question, '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(section) AS (
  VALUES
    ('software'),
    ('capabilities'),
    ('integration'),
    ('handovers'),
    ('future_workflow'),
    ('technical_notes')
)
INSERT INTO laundry_notes (research_id, section, body)
SELECT r.id, v.section, '' FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(stage_number, stage_name, prompt) AS (
  VALUES
    (1, 'Customer arrival', 'How is the customer received?'),
    (2, 'Customer lookup', 'How is an existing profile found or a new one created?'),
    (3, 'Order registration', 'How are items and requested services recorded?'),
    (4, 'Pricing and payment', 'How is pricing calculated and payment handled?'),
    (5, 'Receipt and due date', 'What receipt is given and how is the estimate determined?'),
    (6, 'Labelling and handover', 'How are items identified and sent to the correct area?'),
    (7, 'Processing', 'How are orders sorted, prioritised, washed and dried?'),
    (8, 'Preparation', 'How are clothes inspected, folded or prepared?'),
    (9, 'Completion', 'Who marks the order ready, and where?'),
    (10, 'Customer notification', 'How and when is the customer informed?'),
    (11, 'Collection', 'How is the order found and handed over?'),
    (12, 'Closure', 'How is collection confirmed and the order closed?')
)
INSERT INTO laundry_workflow_stages (research_id, stage_number, stage_name, prompt, actual_notes, sort_order)
SELECT r.id, v.stage_number, v.stage_name, v.prompt, '', v.stage_number FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(information, sort_order) AS (
  VALUES
    ('Customer details', 1),
    ('Laundry order', 2),
    ('Payment details', 3),
    ('Collection date', 4),
    ('Order status', 5),
    ('Employee tasks', 6),
    ('Stock levels', 7),
    ('Management reports', 8)
)
INSERT INTO laundry_information_flows (research_id, information, created_by, stored_in, shared_with, shared_how, sort_order)
SELECT r.id, v.information, '', '', '', '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(problem_code, sort_order) AS (
  VALUES ('PR001', 1), ('PR002', 2), ('PR003', 3), ('PR004', 4), ('PR005', 5)
)
INSERT INTO laundry_problems (research_id, problem_code, sort_order)
SELECT r.id, v.problem_code, v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(measurement, prompt, sort_order) AS (
  VALUES
    ('Time', 'Minutes spent on the task or delay', 1),
    ('Frequency', 'Times the issue occurs per day / week', 2),
    ('Employees', 'Number of people affected', 3),
    ('Cost', 'Additional expense or lost revenue', 4),
    ('Errors', 'How often mistakes or rework occur', 5),
    ('Customers', 'Number of customers affected', 6),
    ('Delay', 'Time added to the process', 7)
)
INSERT INTO laundry_impact_measures (research_id, measurement, prompt, finding, sort_order)
SELECT r.id, v.measurement, v.prompt, '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(stage, sort_order) AS (
  VALUES
    ('Customer / order registration', 1),
    ('Order handover', 2),
    ('Work allocation', 3),
    ('Processing and status updates', 4),
    ('Completion and notification', 5),
    ('Collection and closure', 6)
)
INSERT INTO laundry_future_workflow (research_id, stage, current_process, proposed_process, expected_benefit, sort_order)
SELECT r.id, v.stage, '', '', '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(area, sort_order) AS (
  VALUES
    ('Problem being solved', 1),
    ('Users affected', 2),
    ('Proposed software / automation', 3),
    ('Systems to integrate', 4),
    ('Implementation requirements', 5),
    ('Expected time savings', 6),
    ('Expected cost / revenue impact', 7),
    ('Risks and dependencies', 8),
    ('How success will be measured', 9),
    ('Information still needed', 10)
)
INSERT INTO laundry_solution_assessment (research_id, area, findings, sort_order)
SELECT r.id, v.area, '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(angle, what_to_validate, potential_solution, sort_order) AS (
  VALUES
    ('Order visibility', 'Can reception see current order progress without chasing staff?', 'Live order tracking', 1),
    ('Workflow coordination', 'How are incoming orders and workloads assigned?', 'Employee task / workflow management', 2),
    ('Customer communication', 'How often do staff handle status enquiries or manual updates?', 'Automated customer notifications', 3),
    ('Management visibility', 'Can the owner quickly see outstanding orders and performance?', 'Management reporting dashboard', 4)
)
INSERT INTO laundry_advertising_angles (research_id, angle, what_to_validate, potential_solution, sort_order)
SELECT r.id, v.angle, v.what_to_validate, v.potential_solution, v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(element, sort_order) AS (
  VALUES
    ('Problem shown', 1),
    ('Character affected', 2),
    ('Scene / location', 3),
    ('What happens before the solution', 4),
    ('ASG STUDIOS software solution', 5),
    ('What changes in the workflow', 6),
    ('Customer / employee benefit', 7),
    ('Main advertising message', 8)
)
INSERT INTO laundry_advertising_story (research_id, element, details, sort_order)
SELECT r.id, v.element, '', v.sort_order FROM r, v;

WITH r AS (SELECT id FROM researches WHERE slug = 'local-laundry-company-centurion'),
v(item, sort_order) AS (
  VALUES
    ('Permission to interview and observe was obtained.', 1),
    ('Owner or manager was interviewed.', 2),
    ('Employees from relevant departments were interviewed.', 3),
    ('Existing POS and CRM capabilities were documented.', 4),
    ('A real order was observed from beginning to end where possible.', 5),
    ('Information handovers between employees were documented.', 6),
    ('Actual process times were recorded where possible.', 7),
    ('Recurring problems were distinguished from isolated incidents.', 8),
    ('Facts, reported experiences and assumptions were kept separate.', 9),
    ('Operational and financial impacts were investigated.', 10),
    ('Existing software capabilities were checked before recommending replacements.', 11),
    ('Current-state workflows were mapped.', 12),
    ('Potential future-state workflows were documented.', 13),
    ('The advertising problem is supported by research evidence.', 14)
)
INSERT INTO laundry_checklist (research_id, item, done, sort_order)
SELECT r.id, v.item, 0, v.sort_order FROM r, v;


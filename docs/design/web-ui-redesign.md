# Web UI Redesign — Field Docket

## Purpose

Replace the current dark, glowing, Aceternity-style interface with a calm, specific visual system grounded in ASG STUDIOS' field research work. The redesign changes presentation only: no new routes, API behaviour, database fields, authentication changes, or research content.

## In scope

- Restyle the dashboard, site header, login/register screens, and full research workspace.
- Replace the existing visual tokens, typography, surfaces, buttons, tabs, progress indicators, form fields, status treatments, and feedback states.
- Replace decorative motion with functional motion only.
- Remove UI components that become unused after the redesign.
- Keep all existing data loading, editing, saving, keyboard shortcut, and validation behaviour intact.

## Out of scope

- Auth/session enforcement, user ownership checks, and account navigation changes.
- Schema changes, migrations, new API routes, or altered request/response contracts.
- New research capabilities, workflow features, auto-update, or desktop setup wizard work.
- Dark-mode toggle. This direction uses one light "cool paper" theme.

## Visual direction

**Concept:** a field docket on a cool worktable. The interface borrows from service tickets, carbon-copy forms, garment tags, ruled process sheets, and stamped case files — real materials from a laundry research project — without turning into skeuomorphic decoration.

**Calibration against references**

- From Google Labs: generous whitespace, clear product-first hierarchy, restrained surfaces, and colour used as a signal rather than atmosphere.
- From Figma's trend reports: bold editorial typography, expressive but useful navigation, and motion only where it clarifies a state change.
- Deliberately rejected: near-black backgrounds, emerald/cyan gradients, glow shadows, beams, meteors, spotlight cards, glass blur, animated borders, gradient text, and repeated rounded bento boxes.

### Tokens

| Token | Value | Use |
| --- | --- | --- |
| Cotton | `#F4F6F3` | Page background; cool paper, not warm cream |
| Sheet | `#FFFFFF` | Main content sheets and form surfaces |
| Ink | `#17212B` | Primary text and rules |
| Rule | `#C9D3D8` | Borders, dividers, form outlines |
| Cobalt | `#2557D6` | Primary actions, links, focus rings, active index |
| Stamp | `#E24A2A` | Attention, unsaved state, active stamp marks |
| Leaf | `#1F7A5A` | Completed, saved, verified |

Rules: no gradients, no glow shadows, no blur. Elevation is expressed with paper layering, 1px rules, and an occasional hard offset shadow on the active sheet only. Corners stay between 4px and 12px; pills are reserved for status stamps, not every label or button.

### Typography

| Role | Typeface | Treatment |
| --- | --- | --- |
| Display | Bricolage Grotesque | Large, tight headlines; used with restraint |
| Body / UI | Instrument Sans | Forms, navigation, descriptions, buttons |
| Utility / data | IBM Plex Mono | Case numbers, metadata, timestamps, statuses, progress figures |

Typography is content, not decoration: section numbers map to the real research method order, and metadata uses tabular figures.

### Layout

- **Dashboard:** opens like a working case index rather than a landing page. The hero is split between an oversized statement on the left and a "current docket" ticket for the active study on the right. Below it, one ruled summary strip replaces four KPI cards, a four-step method rail uses the real Observe → Map → Measure → Recommend sequence, capabilities become a numbered index of rows, and active research is a single full-width case file.
- **Workspace:** a case-file sheet. A ruled title block holds the project identity, status stamp, progress rule, and save state. On desktop, section navigation is a sticky numbered left index rail (`01 Plan` … `07 Report`); on mobile it becomes a horizontal scrollable index with an active underline. Content sits on flat sheets with ruled section headers rather than nested rounded glass cards.
- **Auth:** a plain form sheet paired with a short field-note panel explaining the shared web/desktop/mobile account. No marketing hero or decorative effects.
- **Signature element:** the **docket strip** — a narrow ruled margin in the workspace and project card carrying the case code, real section numbers, and a stamped status. It is the one memorable device; everything else stays quiet.

```text
DASHBOARD
┌─────────────────────────────────────────────────────────────────────────┐
│ ASG STUDIOS / Research Process          Capabilities  Studies  Sign in │
├─────────────────────────────────────────────────────────────────────────┤
│ FIELD RESEARCH · ASG STUDIOS                             [IN PROGRESS] │
│                                                                         │
│ Know the business                          ┌──────────────────────────┐ │
│ before you build for it.                  │ CURRENT DOCKET           │ │
│                                            │ Local Laundry Company    │ │
│ Field research workspace for mapping       │ Centurion, Gauteng       │ │
│ how work actually happens.                 │ ──────────────────────── │ │
│                                            │ 00%  [███░░░░░░░░░░░░░]  │ │
│ [Open workspace →]  [Browse capabilities]  │ Checklist 0/14           │ │
│                                            │ Stages 0/12   Problems 0 │ │
│                                            └──────────────────────────┘ │
│ 01 Observe ──── 02 Map ──── 03 Measure ──── 04 Recommend               │
├─────────────────────────────────────────────────────────────────────────┤
│ 1 active study · 1/6 capabilities available · 0 evidence · 0% complete  │
├─────────────────────────────────────────────────────────────────────────┤
│ RESEARCH CAPABILITIES                                                   │
│ 01  Business Process Discovery            [AVAILABLE]  Operations       │
│ 02  Technology & Systems Audit            [PLANNED]    Technology       │
│ ...                                                                     │
└─────────────────────────────────────────────────────────────────────────┘

WORKSPACE
┌─────────────────────────────────────────────────────────────────────────┐
│ ASG STUDIOS / Research Process                             Sign in      │
├─────────────────────────────────────────────────────────────────────────┤
│ ← Dashboard    CASE 01 · LAUNDRY         [UNSAVED]  [Save changes]      │
│ Local Laundry Company in Centurion                                      │
│ [In progress] [Centurion] [Business Process Discovery]                  │
│ Progress 00%  ───────────────────────────────────────────────────────   │
│ Checklist 0/14   Stages 0/12   Problems 0   Questions 0/39              │
├──────────────────┬──────────────────────────────────────────────────────┤
│ INDEX            │ 01 · RESEARCH PLAN                                   │
│ 01 Plan        ◀ │ Research details                                     │
│ 02 Systems       │ ──────────────────────────────────────────────────── │
│ 03 Workflow      │ BUSINESS NAME     [ ............................... ] │
│ 04 Analysis      │ LOCATION          [ ............................... ] │
│ 05 Solutions     │                                                    │
│ 06 Advertising   │                                                    │
│ 07 Report        │                                                    │
└──────────────────┴──────────────────────────────────────────────────────┘
```

### Form and feedback language

- Inputs are plain white fields with 1px Rule borders and an Ink label; focus uses a 2px Cobalt ring, never a glow.
- Primary buttons are solid Ink or Cobalt with square-ish 8px corners. Secondary buttons are outlined. Destructive actions use Stamp text/outline.
- Status is always text plus a border or stamp shape, never colour alone.
- Guidance content becomes a left-ruled margin annotation with a small mono label, not a filled gradient card.
- Saving, saved, unsaved, validation, load error, save error, empty, and loading states use plain direction in the interface voice.
- Motion is limited to 150–200ms tab-panel fades and progress width changes. `prefers-reduced-motion` disables all non-essential transitions.

### Accessibility floor

- AA contrast for all text and controls; minimum 44px touch targets on mobile.
- Visible focus on every interactive element.
- Logical heading order and form labels retained.
- Tabs use current button/`aria-selected` pattern with keyboard support preserved.
- No essential information is conveyed by motion, colour, or icon alone.

---

## State machine

```mermaid
stateDiagram-v2
    [*] --> DashboardLoading
    DashboardLoading --> DashboardReady: GET /api/dashboard 200
    DashboardLoading --> DashboardError: network or 500
    DashboardError --> DashboardLoading: Retry

    DashboardReady --> WorkspaceLoading: Open research
    WorkspaceLoading --> WorkspaceClean: GET /api/researches/:slug 200
    WorkspaceLoading --> WorkspaceError: 404 or 500 or network
    WorkspaceError --> WorkspaceLoading: Retry
    WorkspaceError --> DashboardReady: Back to dashboard

    WorkspaceClean --> WorkspaceDirty: edit field or change status
    WorkspaceDirty --> WorkspaceSaving: Save button or Ctrl/Cmd+S
    WorkspaceSaving --> WorkspaceClean: PUT 200, show saved time
    WorkspaceSaving --> WorkspaceDirty: PUT 4xx or 5xx or network, show save error
    WorkspaceDirty --> WorkspaceDirty: change active section tab
    WorkspaceClean --> WorkspaceClean: change active section tab
    WorkspaceDirty --> WorkspaceClean: leave confirmed page

    note right of WorkspaceDirty
      Active section tab is independent of save state.
      Dirty state survives failed saves and tab changes.
      Browser leave warning remains active while dirty.
    end note
```

Auth form states are unchanged by this redesign: `idle → submitting → success | error`, with client-side validation before submit.

## ERD

No tables, columns, indexes, or relationships change. The diagram records the existing read/write contract the UI must preserve.

```mermaid
erDiagram
    USERS ||--o{ RESEARCHES : creates
    RESEARCH_TYPES ||--o{ RESEARCHES : classifies
    RESEARCHES ||--|| LAUNDRY_RESEARCH_DETAILS : has
    RESEARCHES ||--o{ LAUNDRY_PHASES : contains
    RESEARCHES ||--o{ LAUNDRY_SYSTEMS : documents
    RESEARCHES ||--o{ LAUNDRY_QUESTIONS : stores
    RESEARCHES ||--o{ LAUNDRY_WORKFLOW_STAGES : maps
    RESEARCHES ||--o{ LAUNDRY_PROCESS_OBSERVATIONS : records
    RESEARCHES ||--o{ LAUNDRY_PROBLEMS : logs
    RESEARCHES ||--o{ LAUNDRY_CHECKLIST : gates

    RESEARCHES {
      INTEGER id PK
      TEXT title
      TEXT slug UK
      TEXT status
      INTEGER research_type_id FK
      INTEGER created_by FK
      TEXT location
      TEXT template_file
      TEXT updated_at
    }

    RESEARCH_TYPES {
      INTEGER id PK
      TEXT slug UK
      TEXT name
      TEXT category
      TEXT status
      TEXT accent
      TEXT highlights
    }

    LAUNDRY_RESEARCH_DETAILS {
      INTEGER id PK
      INTEGER research_id FK,UK
      TEXT business_name
      TEXT location
      TEXT researchers
      TEXT research_purpose
    }

    LAUNDRY_PROBLEMS {
      INTEGER id PK
      INTEGER research_id FK
      TEXT problem_code
      TEXT description
      REAL score_frequency
    }

    LAUNDRY_CHECKLIST {
      INTEGER id PK
      INTEGER research_id FK
      TEXT item
      INTEGER done
    }

    RESEARCHES ||--o{ LAUNDRY_OBSERVATION_LOG : records
    RESEARCHES ||--o{ LAUNDRY_INFORMATION_FLOWS : maps
    RESEARCHES ||--o{ LAUNDRY_ADVERTISING_ANGLES : tests
```

All entities above are **existing and unchanged**. Further laundry detail tables follow the same `research_id` foreign key and are untouched.

## Data flow

```mermaid
flowchart TD
    U[User in browser] --> D[Dashboard page /]
    U --> W[Workspace page /research/:slug]
    U --> A[Auth pages /login and /register]

    D -->|GET /api/dashboard| DH[Route handler: dashboard]
    W -->|GET /api/researches/:slug| WH[Route handler: research]
    W -->|PUT /api/researches/:slug| WH
    A -->|POST /api/auth/login or register| AH[Route handlers: auth]

    DH --> DB[(Cloudflare D1 binding DB)]
    WH --> DB
    AH --> DB

    WH --> PARSE{JSON body valid?}
    PARSE -->|no| E400[400 error JSON]
    PARSE -->|yes| SAVE[saveLaundryResearch validation and batch write]
    SAVE -->|ResearchInputError| E400
    SAVE -->|unexpected error| E500[500 error JSON]
    SAVE --> DB

    DB --> DH
    DB --> WH
    WH -->|GET missing| E404[404 error JSON]
    DH -->|DashboardData, Cache-Control no-store| D
    WH -->|LaundryResearch or error JSON| W
    E400 --> W
    E404 --> W
    E500 --> W
    AH -->|user or error JSON| A

    D -->|loading / ready / error| UI[Field Docket UI]
    W -->|loading / clean / dirty / saving / error| UI
    A -->|idle / submitting / success / error| UI
    UI -->|open, switch section, edit, save, retry| U
```

Validation stays in the same places: client-side field checks for auth and workspace forms, JSON parsing plus `ResearchInputError` inside the research PUT handler, and existing `Response.json({ error })` messages. Current API handlers do not enforce sessions; that limitation is unchanged and documented, not silently altered.

## Skeleton plan

No new endpoints, routes, or data shapes. Access points remain the same; only their presentation changes.

| Access point | Method | Request | Response | Redesigned surface |
| --- | --- | --- | --- | --- |
| `/` | GET | none | HTML shell; client requests `/api/dashboard` | Dashboard: loading, error + retry, ready, empty, database warning |
| `/api/dashboard` | GET | none | `DashboardData` or error JSON, `no-store` | Stats strip, current docket, capability index, active case file |
| `/research/[slug]` | GET | `slug` path param | HTML shell wrapped in `Suspense` | Workspace shell with loading fallback and error page |
| `/api/researches/[slug]` | GET | `slug` path param | `LaundryResearch` or `404/500` error | Workspace title docket and all seven section sheets |
| `/api/researches/[slug]` | PUT | full `LaundryResearch` JSON | saved `LaundryResearch` or `400/500` error | Save action, dirty/unsaved stamp, saved time, inline save error |
| `/login` | GET | none | HTML shell | Auth form · sign in |
| `/register` | GET | none | HTML shell | Auth form · register |
| `/api/auth/login` | POST | `{ username, password }` | `{ user }` or `{ error }` | Auth form feedback only; behaviour unchanged |
| `/api/auth/register` | POST | `{ username, password }` | `{ user }` or `{ error }` | Auth form feedback only; behaviour unchanged |

### Component skeleton order

1. `app/globals.css` — tokens, base typography, rules, focus styles, reduced-motion rules.
2. `app/layout.tsx` — load Bricolage Grotesque, Instrument Sans, IBM Plex Mono; set body shell.
3. Shared primitives — `Button`, `Sheet`/`Panel`, `StatusStamp`, `DocketStrip`, `ProgressRule`, `SectionIndex`, form field primitives, `GuidanceAnnotation`.
4. Shell — `SiteHeader`, `AuthForm`, login/register pages.
5. Dashboard — loading/error/ready states, current docket, method rail, capability index, active case file.
6. Workspace — loading/error, title docket, save feedback, section index, tab panel transitions.
7. Section components — apply primitives to plan, systems, workflow, analysis, solutions, advertising, report while preserving every handler and field binding.
8. Cleanup — remove unused spotlight/beam/meteor/card/bento/moving-border components and dead CSS.

## Build order

1. Add the approved tokens, fonts, and base CSS; verify the app still renders.
2. Create shared presentational primitives used by every screen.
3. Restyle `SiteHeader` and auth screens; verify login/register flows.
4. Rebuild dashboard from its existing API data, including loading, empty, error, and database-warning states.
5. Rebuild workspace shell and section index, preserving load/save/keyboard/leave-warning behaviour.
6. Restyle shared research inputs and `Panel`, then each of the seven section components without changing their state handlers.
7. Delete superseded UI components and style rules; verify no imports remain.
8. Run accessibility, responsive, and visual checks; fix before handoff.

## Test plan

The web app currently has no test script. Add a dev-only Playwright setup using the installed Chrome channel (no bundled browser download) and Node's built-in assertions via Playwright's test runner.

**Unit tests**

- Extract shared status label/tone and progress-percentage helpers into a small presentation module.
- Cover every research status (`planned`, `in_progress`, `completed`, `archived`), research type status (`available`, `planned`), percentage clamping (0, mid, 100, over/under range), and date formatting fallback.

**Browser integration tests** — real pages with mocked API responses for deterministic state coverage

- Dashboard: loading → ready; error → retry → ready; active study opens the correct workspace link; capability status stamps render both available and planned states.
- Workspace: loading → clean; 404 → error; edit field flips to dirty; Save calls PUT and returns to clean with saved time; failed PUT stays dirty and shows error; tab changes preserve edits.
- Auth: login/register validation messages, submit state, success and error rendering.
- Responsive: at mobile width, workspace section index is horizontally reachable and no page-level horizontal overflow occurs.
- Accessibility smoke: single `h1`, labelled form controls, visible focus on primary actions, status text present alongside colour.

**Commands**

- `npm run lint`
- `npm run build`
- `npx playwright test` (after adding the approved dev dependency and test script)

---

## Assumptions

- A single cool, light theme is the right replacement for the rejected dark neon theme; no theme toggle is added.
- Existing dashboard/workspace copy and all research template content remain intact, except replacing the footer credit "Aceternity-style UI" and trimming purely decorative hero copy where the docket layout needs tighter wording.
- The signature docket strip and stamped statuses are the primary visual risk; no additional illustration, icon animation, or decorative imagery is added.
- Adding `@playwright/test` as a dev dependency is acceptable for meaningful UI state tests. If not, testing falls back to lint, build, and manual browser checks.

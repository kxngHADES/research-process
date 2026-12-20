# Auth-gated research access + Field Collage UI redesign

Status: **Proposed — awaiting approval**
Feature branch: `feature/auth-access-field-collage`

## 1. Scope

### In scope

- Require a signed-in session for the dashboard, research workspace pages, and all dashboard/research API calls.
- Add cookie-based sessions with login, logout, expiry, and server-side route/API enforcement.
- Scope research visibility to the owner (`researches.created_by`) and users explicitly added as collaborators (`research_members`).
- Let the research owner add or remove collaborators by username; collaborators can view and edit the research but cannot manage access.
- Preserve existing research content, save behavior, keyboard shortcuts, and unsaved-change warnings.
- Replace the current Field Docket visual direction with a light/dark **Field Collage** design system that deliberately combines:
  1. CSS-only 3D and layered depth
  2. Experimental but usable folder-tab navigation
  3. Bold display typography
  4. Purposeful motion and animation
  5. Tactile neumorphic controls
  6. Collage: torn paper, tape, stickers, cutout photos/illustrations, halftone grain, hand-drawn annotations
  7. Sustainable web design constraints
- Add a no-flash light/dark theme toggle that persists locally and defaults to the operating-system preference.

### Out of scope

- New research creation, deletion, or full account administration screens.
- Viewer-only roles, invitations by email, email verification, password reset, or MFA.
- Replacing the existing password hashing scheme.
- Real-time collaboration, comments, or presence.
- WebGL/Three.js scenes, background video, or external stock-photo hotlinks.
- Changing desktop/mobile app behavior beyond keeping the login API backward compatible.

### Assumptions

- One research has one owner (`researches.created_by`) and zero or more collaborators in `research_members`.
- Collaborators are existing registered users added by username. They get edit access; only the owner manages collaborators.
- Authenticated users with no ownership or membership see no research rows and receive **404** for a direct research slug (do not reveal whether it exists).
- A migration assigns existing unowned research to the earliest existing user, if any. On a fresh database with no users, the **first registered account** adopts unowned legacy research; later registrations never claim unowned rows.
- Research-type catalogue rows remain visible to authenticated users; project counts and research lists are filtered to the signed-in user's accessible research.
- The web pages pass the signed-in user into client components for the header; APIs remain the enforcement point.

## 2. Access rules

| Actor | Dashboard research rows | GET/PUT `/api/researches/[slug]` | Manage collaborators |
| --- | --- | --- | --- |
| Anonymous | Redirected to `/login`; API 401 | Page redirects to login; API 401 | 401 |
| Authenticated, not owner/member | Not listed | 404 | 404 |
| Collaborator (`research_members`) | Listed | Allowed | 404/403 |
| Owner (`researches.created_by`) | Listed | Allowed | Allowed |

## 3. Diagrams

### 3.1 State machine — session lifecycle

```mermaid
stateDiagram-v2
    [*] --> Anonymous
    Anonymous --> Authenticating: submit login form / POST /api/auth/login
    Authenticating --> Authenticated: credentials valid + session row created + HttpOnly cookie set
    Authenticating --> Anonymous: invalid credentials / validation error / server error
    Anonymous --> Registering: submit registration
    Registering --> Anonymous: account created (sign in required) / validation or conflict error
    Authenticated --> Anonymous: logout / session row deleted + cookie cleared
    Authenticated --> Expired: protected request with missing, expired, or revoked session
    Expired --> Anonymous: clear cookie + redirect to /login?next=...
    Anonymous --> Authenticating: redirect back to original next path after login
```

### 3.2 ERD — new auth/access tables and relationships

```mermaid
erDiagram
    USERS {
        INTEGER id PK
        TEXT username UK
        TEXT password_hash
        TEXT created_at
        TEXT updated_at
    }

    AUTH_SESSIONS {
        INTEGER id PK "new"
        TEXT token_hash UK "new, SHA-256 of random cookie token"
        INTEGER user_id FK "new"
        TEXT expires_at "new, UTC datetime"
        TEXT created_at "new"
    }

    RESEARCHES {
        INTEGER id PK
        TEXT slug UK
        TEXT title
        TEXT summary
        TEXT status
        INTEGER created_by FK "owner, existing column"
        INTEGER research_type_id FK
        TEXT location
        TEXT template_file
        TEXT created_at
        TEXT updated_at
    }

    RESEARCH_MEMBERS {
        INTEGER research_id PK "new, FK to researches.id"
        INTEGER user_id PK "new, FK to users.id"
        INTEGER added_by FK "new, owner who added the collaborator"
        TEXT created_at "new"
    }

    RESEARCH_TYPES {
        INTEGER id PK
        TEXT slug UK
        TEXT name
        TEXT category
        TEXT description
        TEXT status
    }

    USERS ||--o{ AUTH_SESSIONS : owns
    USERS ||--o{ RESEARCHES : owns
    USERS ||--o{ RESEARCH_MEMBERS : is_added_as
    RESEARCHES ||--o{ RESEARCH_MEMBERS : grants_access_to
    RESEARCH_TYPES ||--o{ RESEARCHES : categorizes
```

Migration `0004_auth_sessions_and_members.sql` adds `auth_sessions` and `research_members`, indexes session expiry/member lookup, backfills existing `created_by` owners into `research_members` if desired for display, and assigns existing unowned research to the earliest existing user when one exists.

### 3.3 Data flow — protected requests, collaborator management, theme

```mermaid
flowchart TD
    subgraph Client["Browser"]
        Theme["Theme toggle"] --> ThemeStore[("localStorage + html data-theme")]
        AuthForm["Login / Register form"] -->|"POST /api/auth/login or /register"| LoginRoute
        Dash["Dashboard UI"] -->|"GET /api/dashboard"| DashRoute
        Work["Research workspace"] -->|"GET / PUT /api/researches/:slug"| ResearchRoute
        Work -->|"POST / DELETE members"| MemberRoute
        Logout["Sign out button"] -->|"POST /api/auth/logout"| LogoutRoute
    end

    subgraph Pages["Next.js page guards"]
        PageGuard["Protected pages"] -->|"read session cookie"| Session
        Session -->|"valid user"| Render["Render dashboard/workspace + current user"]
        Session -->|"missing/expired"| Redirect["Redirect /login?next=..."]
    end

    subgraph API["Next.js route handlers"]
        LoginRoute --> Validate["Validate JSON + credentials"]
        Validate --> Session
        Session -->|"valid"| SetCookie["Set HttpOnly SameSite=Lax cookie"]
        SetCookie --> Client

        LogoutRoute --> Session
        Session --> DeleteSession["Delete session row + clear cookie"]

        DashRoute --> Auth["requireUser()"]
        ResearchRoute --> Auth
        MemberRoute --> Auth
        Auth -->|"no user"| Err401["401 JSON"]
        Auth --> Session

        ResearchRoute --> Access["requireResearchAccess(slug, user)"]
        Access -->|"not owner/member"| Err404["404 JSON"]
        Access -->|"allowed"| ResearchData["Load/save research"]

        MemberRoute --> Owner["requireResearchOwner(slug, user)"]
        Owner -->|"not owner"| Err403["403 JSON"]
        Owner -->|"owner"| MemberOp["Validate username / add or remove member"]
    end

    Session --> DB[("Cloudflare D1")]
    DashRoute --> Filter["Filter research list by created_by OR research_members"]
    Filter --> DB
    ResearchData --> DB
    MemberOp --> DB
    DB --> Responses["JSON responses without stack traces"]
    Err401 --> Responses
    Err403 --> Responses
    Err404 --> Responses
```

## 4. UI direction — “Field Collage”

The goal is an authored, tactile research scrapbook rather than a clean card dashboard. It should feel like field notes pinned to a studio wall: oversized type, torn paper, cutouts, tape, marker notes, and controls that feel pressed into the page.

### 4.1 Trend application

| Requested trend | How it appears | Guardrail |
| --- | --- | --- |
| 3D and immersive | CSS `perspective` stacked-paper hero; layered collage pieces shift subtly with pointer movement; workspace folder tabs lift out when active; case-folder cards tilt a few degrees on hover/focus | CSS transforms only, no WebGL or heavy 3D dependency; disabled for touch and reduced motion |
| Experimental navigation | Workspace section index becomes protruding folder tabs down the page edge; active tab pulls forward; dashboard navigation is a pinned index strip; mobile uses horizontally snapping sticker tabs | All tabs keep `role="tab"`, keyboard focus, `aria-selected`, and clear text labels |
| Bold typography | Oversized `Bricolage Grotesque` 700–800 display headlines, tight tracking; small `IBM Plex Mono` labels; `Caveat` handwriting only for margin notes and step annotations | Maximum three self-hosted font families; body copy stays highly readable |
| Motion and animation | Staggered collage assembly on load; tape/stamp press on save; folder-tab pull; theme toggle press; section panel reveal | Short durations, no looping autoplay, no motion that blocks interaction; `prefers-reduced-motion` disables transforms |
| Neumorphism | Soft embossed inputs, primary buttons, theme toggle, score buttons, and status chips with inset pressed states | Used only on controls, never low-contrast text; focus-visible rings and 4.5:1 contrast remain |
| Collage | Torn-paper section edges, translucent tape strips, sticker stamps, cutout research photos/illustrations, halftone grain, hand-drawn arrows and scribbled notes | Maximum three local compressed cutout images; all assets self-hosted; no hotlinked stock images |
| Sustainable web design | CSS/SVG textures, local optimized images, system dark mode, no WebGL/video, no analytics, no runtime third-party asset requests, lazy-loaded decorative images | Target ≤ 100 KB per cutout image and keep motion/JS minimal |

### 4.2 Light and dark palette

| Token | Light | Dark |
| --- | --- | --- |
| Page paper | `#F3EDE0` | `#101210` |
| Sheet | `#FFFDF7` | `#191C19` |
| Ink | `#171614` | `#F2EBDD` |
| Muted ink | `#625D52` | `#B5AE9F` |
| Rule / torn edge | `#CFC5B2` | `#353A34` |
| Risograph orange | `#FF5A2A` | `#FF6B3D` |
| Blue ink | `#2748FF` | `#758BFF` |
| Leaf green | `#1F7A4D` | `#59C98B` |
| Sticker yellow | `#FFD447` | `#F4C542` |

Theme behavior: default to `prefers-color-scheme`; a header toggle (icon + accessible label) switches light/dark and writes `localStorage`; an inline pre-paint script sets `data-theme` to avoid flashing. Toggle is available on dashboard, workspace, and auth screens.

### 4.3 Screen-level composition

- **Site header:** floating torn-paper strip with oversized wordmark, sticker nav links, theme toggle, signed-in username, and sign-out control.
- **Auth pages:** scrapbook cover panel with cutout visual and handwritten annotation; taped neumorphic sign-in card; theme toggle visible.
- **Dashboard hero:** asymmetric poster headline with overlapping cutout photo cluster, taped “current case” folder card, sticker status and progress tape. Capability catalogue becomes staggered index cards rather than uniform rows.
- **Workspace header:** oversized torn title band, case metadata sticker, progress tape, project-status control, and an access strip showing owner/collaborators with an owner-only “Add researcher” control.
- **Workspace navigation:** experimental folder tabs with clear active state on desktop; horizontally scrollable sticker tabs on mobile.
- **Section sheets:** white/dark paper sheets with tape corners, handwritten margin prompts, and lightly embossed form controls. Existing content and field behavior remain unchanged.

## 5. Skeleton plan — access points first

| Area | Method + path | Access | Request | Response |
| --- | --- | --- | --- | --- |
| Page | `GET /` | Session, else redirect `/login?next=/` | — | Dashboard shell + current user |
| Page | `GET /research/[slug]` | Session, else redirect `/login?next=/research/[slug]` | — | Workspace shell + current user |
| Page | `GET /login`, `GET /register` | Guest; authenticated redirect `/` | — | Auth screen + theme toggle |
| Auth API | `POST /api/auth/login` | Public | `{ username, password }` | `200 { user }` + `Set-Cookie`; `400/401/500 { error }` |
| Auth API | `POST /api/auth/logout` | Any | — | `204` + clear cookie |
| Auth API | `POST /api/auth/register` | Public | `{ username, password }` | `201 { user }`; first user adopts unowned legacy research; `400/409/500` |
| Dashboard API | `GET /api/dashboard` | Session | — | Filtered `DashboardData`; `401 { error }` |
| Research API | `GET /api/researches/[slug]` | Session + owner/member | — | `LaundryResearch & { access: { owner, members, role, canManageAccess } }`; `401/404` |
| Research API | `PUT /api/researches/[slug]` | Session + owner/member | Existing `LaundryResearch` payload | Updated research + access; `400/401/404/500` |
| Members API | `POST /api/researches/[slug]/members` | Session + owner | `{ username }` | `201 { member }`; `400/401/403/404/409` |
| Members API | `DELETE /api/researches/[slug]/members/[userId]` | Session + owner | — | `204`; `400/401/403/404` |

## 6. Build order

1. Add migration `0004_auth_sessions_and_members.sql` and update D1 access/type helpers.
2. Add session library: token generation/hash, session create/read/delete, cookie flags, `requireUser`, `requireResearchAccess`, `requireResearchOwner`.
3. Add protected page guards and auth API changes (`login`, `logout`, `register` bootstrap).
4. Filter dashboard data and protect research GET/PUT; implement member add/remove endpoints.
5. Add collaborator access strip and owner-only add/remove UI; add signed-in header and sign-out.
6. Add Field Collage light/dark tokens, fonts, local collage assets, no-flash theme script/toggle, and shared tactile/3D/collage primitives.
7. Recompose header, auth, dashboard, workspace, navigation, and section sheets with the approved trend system while preserving behavior.
8. Add/update tests, run lint/build/tests, capture light/dark desktop/mobile visual checks, write docs/security report.

## 7. Test plan

### Unit tests

- Session token random generation/hash lookup shape; expired session rejected.
- Cookie parsing and `next` path sanitization (only local paths accepted).
- Username/collaborator payload validation and owner/self-removal rules.
- Theme preference resolution (stored light/dark vs system fallback).
- Existing research-view helpers remain covered.

### Integration tests (local D1 fixtures, never production)

- Migrations create `auth_sessions` and `research_members`; owner backfill and first-user bootstrap behave as specified.
- Login sets an HttpOnly session cookie; logout invalidates it; expired/revoked sessions return 401.
- Dashboard shows only owned or collaborated research and filtered counts/stats.
- Direct GET/PUT for another user's research returns 404.
- Added collaborator can load/save; non-owner collaborator cannot add/remove members (403/404); owner can add/remove.
- Anonymous requests to pages redirect to login; anonymous API calls return 401.
- Duplicate/unknown collaborator usernames return 409/404 and invalid JSON returns 400.

### Browser tests

- Unauthenticated `/` and `/research/[slug]` redirect to login; successful login returns to the original path.
- Dashboard displays signed-in user, scoped research, theme toggle, and sign-out.
- Owner sees access strip with add/remove; collaborator sees access list without management controls; failed add/remove shows an error.
- Theme toggles light/dark, persists across reload, and does not flash on first paint.
- Workspace tabs remain keyboard reachable; mobile section tabs scroll and no page-level horizontal overflow occurs.
- Reduced-motion preference disables tilt/assembly animations; decorative images are lazy-loaded.
- Light and dark screenshots checked at desktop and mobile widths.

### Commands

- `npm run lint`
- `npm run build`
- `npm test`

## 8. Security and privacy notes

- Session cookie: random 256-bit token, only SHA-256 hash stored in D1; `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production; 7-day expiry.
- Every API route performs server-side authentication and ownership/membership checks; no client-side-only hiding.
- Not-found and unauthorized research slugs both return 404 to avoid leaking existence.
- Mutation routes use JSON parsing with size/field limits already present in research validation; confirm `Origin`/`Host` on cookie-authenticated mutations where practical.
- No secrets in client bundles or logs; errors return generic messages without stack traces.
- Decorative cutout images are self-hosted and optimized; no third-party trackers or runtime image requests.

## 9. Suggestions (not built)

- Login/registration rate limiting or Cloudflare Turnstile.
- Password reset and email verification.
- Explicit admin role for assigning ownership of unowned research after migration.
- Create/archive/delete research workflows.

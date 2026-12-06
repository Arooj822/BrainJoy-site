# BrainJoy Teacher Portal — Week 1 Foundation Audit

Audit date: 6 December 2026  
Repository: `Arooj822/BrainJoy-site`  
Production-facing branch: `main`  
Foundation checkpoint branch created: `teacher-portal-foundation` (branched from the audited main commit)  
Scope: `teacher-portal-home.html` and new Teacher Portal support files only. Student Portal, existing backend files, homepage, other existing pages and GitHub workflows are outside this work's edit scope.

## 1. Executive status

The Week 1 design and foundation is now documented and a separate checkpoint branch exists. This is a repository and source-code audit, not a live production security audit. The main page is a standalone HTML teacher dashboard with a Supabase sign-in/RPC integration, existing tool links, browser-stored preferences, and local saved-work modules. A second local-only teacher workspace script is loaded at the bottom of the page. The repository also contains a separate React application with Firebase authentication code and a Supabase client, plus an isolated classroom staging flow.

**Critical integration finding:** these are not yet one demonstrated identity/data system. The live-facing teacher page expects `window.BRAINJOY_CONFIG` from `platform/app/config.js`, but that file is absent from the audited main tree. The page therefore intentionally remains in preview mode and cannot initialise its sign-in client. The React Firebase config contains placeholder values (`YOUR_API_KEY`, `YOUR_SENDER_ID`, `YOUR_APP_ID`). The staging classroom helper points to a different Supabase project and is explicitly labelled staging/test data. It must not be copied into production configuration.

No credentials, API keys, database schemas, production endpoints, or Student Portal internals have been guessed or fabricated.

## 2. Existing-feature inventory

### Main Teacher Portal page (`teacher-portal-home.html`)

Observed in source:
- Overview/dashboard with summary counts, class and assignment panels, recent activity and a preview state.
- Teacher sign-in form using Supabase JS and `auth.signInWithPassword`.
- Session adoption, sign-out, refresh and dashboard RPC call `bj_dashboard`.
- Teacher profile/preferences saved in browser localStorage, including name, subjects, year groups, curriculum and focus.
- First-week setup checklist saved in browser localStorage.
- Tool search across existing quick-tool and tool-card elements.
- Existing links to classroom, class, assignment, report, studio, lesson, quiz, resource and other BrainJoy pages.
- Existing quiz, slide, lesson, video and drawing storage scripts are loaded by the page.
- Current official brand mark is embedded in the page as a data URI. Its CSS sizing/background should preserve contrast and aspect ratio.

### New teacher workspace (`teacher-portal-hub.js`)

Observed in source:
- Local browser records for classes, learner notes, groups, timetable, lessons, assignments, review records, resource links, communication drafts, portfolio entries and teacher preferences.
- Local data export/import.
- CSV export for teacher-entered review records.
- AI request attempt to `/api/gemini-ai`; the endpoint/provider response has not been verified.
- Explicit local-only status messaging. These entries are not shared with student accounts.

### Existing support module (`teacher-portal-suite.js`)

Present in repository but not loaded by the audited `teacher-portal-home.html` script tags. It contains a second local workspace implementation (overview, classrooms, lesson planning, assignments, resources, communication, portfolio, marking and reports). It overlaps with the hub and should not be loaded alongside it without a deliberate consolidation decision.

### Other relevant existing systems (read-only inspection)

- `src/App.js` routes to React landing, auth, student, teacher, admin, parent and quiz-builder pages.
- `src/pages/TeacherDashboard.js` is currently a minimal welcome page with a quiz-builder link.
- `src/pages/StudentDashboard.js` is a separate React component.
- `src/supabaseClient.js` creates a Supabase client for the React app using a fallback URL/key.
- `src/utils/firebase.js` contains placeholder Firebase configuration values.
- `src/utils/auth.js` uses Firebase Authentication and stores a role string in localStorage.
- `auth.html` uses Supabase JS and `SignUp_LogIn_Form.js`; that script includes hardcoded test-account role shortcuts and local bypass logic. This must be reviewed by the authentication owner before production use.
- `class-teacher-staging.html`, `class-join-staging.html` and `class-common-staging.js` are explicitly staging/test files. The helper points to a different Supabase project from the main React Supabase client. The staging RPC names include `bj_dashboard`, `bj_create_class`, `bj_rotate_class_code`, `bj_class_roster`, `bj_close_assignment`, `bj_join_class`, `bj_set_age_band`, `bj_get_assignment` and `bj_submit`. These are observed staging references, not verified production contracts.

## 3. Teacher Portal architecture map

```text
BrainJoy website
└── teacher-portal-home.html  (this work's main owned page)
    ├── Existing dashboard / preview / profile / checklist / tool links
    ├── Existing local tool stores
    │   ├── quiz-store.js
    │   ├── slide-store.js
    │   ├── lesson-resources.js
    │   ├── lesson-store.js
    │   ├── video-store.js
    │   └── drawing-store.js
    ├── Supabase browser SDK
    │   └── expects window.BRAINJOY_CONFIG
    │       └── platform/app/config.js is missing in audited main
    └── teacher-portal-hub.js
        └── local-only teacher planning and record workspace

Separate existing application (read-only boundary)
└── React app
    ├── src/App.js routes
    ├── Firebase auth utility (placeholder Firebase config)
    ├── React Supabase client (separate client)
    └── minimal TeacherDashboard / separate StudentDashboard

Staging-only classroom prototype (do not promote without backend owner)
├── class-teacher-staging.html
├── class-join-staging.html
└── class-common-staging.js
    └── different Supabase project and test-only data

Student Portal
└── Owned by the other assistant; shared contracts must be agreed before integration.
```

## 4. Ownership and integration boundaries

| Area | Owner for this work | Integration rule |
|---|---|---|
| `teacher-portal-home.html` | Teacher Portal work | May update |
| New Teacher Portal support files | Teacher Portal work | May create |
| Existing Student Portal files | Other assistant | Do not edit |
| Existing auth/backend/database files | Backend owner / other assistant | Read-only until contract agreed |
| Existing homepage and unrelated pages | Existing site owner | Do not edit |
| GitHub workflows | Existing automation | Do not edit |

### Shared data contract required before live integration

The Teacher Portal and Student Portal need a documented, agreed contract for:
- authenticated user identity and role claims;
- teacher-to-class ownership and classroom membership;
- class join/invitation codes and enrolment;
- assignment definition, recipients and publication state;
- student attempts/submissions and evidence;
- assessment score, marking, rubric and feedback;
- notification events and delivery permissions;
- row-level access rules and teacher/student data visibility.

For each item, the backend owner must supply the production table/view or RPC name, input/output schema, role/permission rules, error behaviour and test account. No schema or RPC contract is inferred from staging code.

## 5. Design system foundation

### Visual direction

- Keep the official purple BrainJoy mark on a clean white/light surface so it remains legible.
- Use a distinct surrounding palette: deep teal/navy for navigation and text, warm coral for emphasis, muted mint for surfaces, and restrained golden accents.
- Keep the interface spacious, colourful and friendly without turning every card into a bright panel.
- Use Poppins for interface text and Baloo 2 for display headings, consistent with the current page.
- Maintain readable supporting text (target 14–16px), clear headings, visible focus rings, keyboard-accessible controls and responsive card/navigation layouts.
- Use illustrations where they explain a feature; do not use decorative placeholders to imply a connected service.

### Proposed tokens

| Token | Value | Use |
|---|---|---|
| Brand purple | `#5B239A` | Official mark / restrained brand accents |
| Deep teal | `#164E63` | Main headings and navigation |
| Teal | `#087E83` | Primary action |
| Coral | `#F47B67` | Secondary emphasis |
| Gold | `#F4BD50` | Small highlights |
| Mint surface | `#E2F3EF` | Soft panels |
| Warm surface | `#FFF6DC` | Supporting panels |
| Body text | `#183344` | Primary copy |
| Muted text | `#526B77` | Supporting copy |

## 6. Bugs, gaps and risks found in the audit

### Blocking / high priority
1. **Missing live-page configuration:** `platform/app/config.js` is referenced by the teacher page but absent from the audited repository tree. Without a valid owner-supplied configuration, the page remains preview-only.
2. **Multiple identity systems:** the standalone page uses Supabase Auth; the React app uses Firebase Auth in its utility; the React app also has a separate Supabase client. A single canonical identity/role system has not been demonstrated.
3. **Placeholder Firebase credentials:** `src/utils/firebase.js` contains placeholder values. The React app's Firebase login cannot be considered production-ready from this source.
4. **Authentication bypasses in legacy auth page:** `SignUp_LogIn_Form.js` contains hardcoded test accounts and local fallback/bypass logic. Do not treat it as a secure production role gate.
5. **Staging project separation:** staging class pages use a different Supabase project and are labelled staging-only. Do not point production pages at this project.
6. **Duplicate local workspace code:** `teacher-portal-hub.js` is loaded on the teacher page; `teacher-portal-suite.js` is present but not loaded. They overlap. Keep one deliberate user-facing workspace rather than loading both.
7. **Live data workflow unverified:** the main teacher page calls `bj_dashboard`, but class creation, invitations, assignment publication, submission review and marking are not proven against a production API contract.

### Navigation / discoverability
- The page links to multiple filenames that are absent from the audited repository tree, including `class-teacher.html`, `assignments.html`, `bjreports.html`, `teacher-studio.html`, `lesson-planner.html`, `quiz-builder.html`, `resource-library.html`, `classroom-tools.html`, `signup.html`, `class-create.html`, `lesson-studio.html`, `video-studio.html`, `drawing-studio.html`, `simulations.html`, `shared-library.html`, `game-modes.html`, `assign.html`, `quiz-library.html`, `lesson-library.html`, `collections.html` and `teacher-quick-start.html`. Some may be deployed or generated outside the checked tree; verify on the deployed host before treating each as broken.
- `teacher-studio.html#my-work` is also referenced and needs a real destination or an explicit redirect into the owned workspace.

### Verification still required
- Browser runtime test on the deployed domain.
- Desktop/tablet/mobile visual inspection.
- Keyboard-only navigation and screen-reader label review.
- Real teacher sign-in/sign-out with approved test accounts.
- RPC contract and RLS verification.
- End-to-end teacher creates class → student joins → assignment published → student submits → teacher marks → report reflects result.
- AI endpoint configuration, failure handling, usage limits and safe output validation.
- Backup restore test and local-storage quota/error handling.

## 7. Week 1 completion checklist

- [x] Repository tree inspected.
- [x] Existing teacher-related page and modules identified.
- [x] Existing local-only versus live-facing features inventoried.
- [x] Authentication and database clients reviewed at source level.
- [x] Student Portal ownership boundary recorded.
- [x] Separate `teacher-portal-foundation` checkpoint branch created from audited main.
- [x] Visual design direction and tokens documented.
- [x] Architecture map documented.
- [x] Integration dependencies and known defects documented.
- [ ] Branch protection settings enabled (requires repository administration settings; branch creation alone does not protect it).
- [ ] Backend owner confirms production auth, database, RPC and Student Portal contracts.
- [ ] Deployed-browser verification completed.

## 8. Week 2–6 implementation sequence

1. **Week 2:** after backend contract approval, connect teacher profile, class CRUD, student enrolment and groups; verify permissions.
2. **Week 3:** consolidate Teaching Studio entry points, verify AI provider, build lesson/resource CRUD and export/print.
3. **Week 4:** implement assignment lifecycle and submissions against the shared Student Portal contract; explicitly label external-link evidence limits.
4. **Week 5:** build reports from verified server data, feedback/notification delivery and teacher portfolio evidence.
5. **Week 6:** end-to-end integration, access-control review, responsive/accessibility QA, bug fixing, release notes and owner approval.

## 9. Release principle

A page is not accepted because its cards render. A feature is operational only when its intended user action succeeds against the approved service, permissions are enforced, errors are handled, and the result can be independently verified. Local drafts, demo data, staging RPCs and disconnected buttons must never be presented as live production functionality.

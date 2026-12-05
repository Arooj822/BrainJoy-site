# BrainJoy Teacher Portal — Build Plan & Verified Architecture

This document tracks the Teacher Portal work. The development branch is isolated from production. Existing pages and features are additive-only: do not delete, rename, silently replace, or disable existing routes or tools.

## Product direction

Build a globally useful teacher workspace that makes planning, teaching, assigning, assessing, communicating, and understanding learner progress feel like one coherent experience. The differentiator should be the complete teacher workflow, not a dashboard full of decorative statistics.

The portal should be:
- Fast to understand, calm and uncluttered, responsive on phones/tablets/desktops.
- Friendly and visually distinctive, with a consistent BrainJoy visual system.
- Useful across subjects, ages, curricula, and teaching settings.
- Accessible: keyboard operation, readable contrast, labels, focus states, reduced-motion support.
- Honest about data: never display invented counts, fabricated progress, or tracking that BrainJoy cannot observe.
- Safe by default: account ownership, role permissions, privacy, consent, and data minimisation must remain server-enforced.

## Live-site inspection (Pages artifact dated 2026-12-05)

The deployed Pages artifact was downloaded and extracted. The following are observations of the published files, not assumptions from the repository's source tree.

### Existing teacher entry points

| Published page | Verified role |
|---|---|
| `teacher-dashboard.html` | Minimal launcher with links to the consolidated classroom workspace, account-free practice, and Teacher Studio Live Games |
| `platform/app/classroom.html?view=teacher` | Consolidated account workspace with teacher, student, parent and separately authorised admin views |
| `class-teacher.html` | Legacy/established teacher portal with sign-in, classes, roster-related actions and quiz links |
| `assignments.html` | Assignment list, open/close dates, close/reopen controls and question-level results |
| `teacher-studio.html` | Teaching workspace and links to quiz, slides, lesson plan, video and drawing tools |
| `lesson-planner.html` | Lesson planning, editing, preview, import/export and browser-local saving |
| `resource-library.html` | Resource discovery/library page |
| `bjreports.html` | Device/practice reports, distinct from central classroom submissions |

### Verified classroom capabilities

The published `platform/app/classroom.js` calls these RPCs:
- `bj_dashboard`, `bj_create_class`, `bj_join_class`, `bj_publish`
- `bj_get_assignment`, `bj_submit`, `bj_close_assignment`
- `bj_class_roster`, `bj_rotate_class_code`
- Parent consent/link actions: `bj_parent_code`, `bj_link_parent`, `bj_approve_parent`, `bj_reject_parent`, `bj_unlink_parent`
- Admin summary: `bj_admin_summary`

The teacher view supports creating classes, publishing a quiz JSON export from Quiz Builder, filtering published assignments by class/status/title, previewing questions, closing/reopening assignments, and viewing/exporting visible submitted results. The UI explicitly describes submitted scores as submitted attempts, not proof of mastery.

The established `class-teacher.html` additionally uses RPCs for roster, student account creation, password reset, membership removal, class deletion and class-code rotation. These are sensitive actions and must retain explicit confirmation and server-side authorisation.

The `assignments.html` page uses `bj_dashboard`, `bj_assignment_results`, `bj_close_assignment`, and `bj_set_assignment_dates`. It shows assignment dates/status, submission counts where supplied, average submitted score and question-level result detail.

### Verified constraints and safety settings

The deployed config contains a publishable Supabase anon key (not a service-role key), `enabled:true`, `liveEnabled:true`, `sharedBankEnabled:true`, and `rosterEnabled:false`. The UI and configuration must not be bypassed. In particular:
- The consolidated workspace's roster UI checks the roster feature flag and ownership before requesting roster data.
- A teacher portal redesign must not switch on roster access or change any feature flags.
- Parent access requires a private time-limited code and the learner's explicit approval of the specific parent account.
- Account views are not permission grants; backend authorisation determines what data is returned.
- Do not expose answers, emails, real names, private class codes, or parent links in general dashboard summaries.
- Browser-local lesson plans and device reports are not the same as server-saved classroom data. Label their storage scope clearly.
- External websites cannot be reported as “completed” or have scores imported unless an integration or verifiable student evidence exists.

### Existing tool ecosystem (published paths verified)

The artifact contains the following destinations: Quiz Builder, Quiz Library, Shared Library, Lesson Studio, Lesson Planner, Lesson Library, Classroom Tools, Video Studio, Drawing Studio, Game Modes, Collections, Simulations, Resource Library, Assignments, Class Teacher, Class Create, and reports. The preview links these existing pages; it does not replace them.

## UX architecture to build

1. **Teacher Home** — next actions, class/assignment overview from authorised data, recent work, deadlines, and clear launch points. No fake stats.
2. **My Classes** — class list, subject/year/curriculum metadata when available, join-code controls, roster only when the backend flag and permissions permit it.
3. **Teaching Studio** — one entry point to existing quiz, lesson, slide, video, drawing and resource tools; recent/saved work with accurate storage labels.
4. **Assignments** — create from BrainJoy quiz/worksheet/lesson or external task; choose class/learners; instructions, dates, marks and attempts; publish and monitor only observable states.
5. **Assessment & Feedback** — review submitted work, score/criteria, rubric, feedback and resubmission where the underlying data model supports it.
6. **Reports & Insights** — class/learner/topic trends from real submitted data, clear denominators and time windows, downloadable reports, no unsupported mastery claims.
7. **Teacher Profile & Preferences** — subject, grade bands, curricula, language, accessibility and notification preferences, subject to existing profile model.
8. **Help & onboarding** — guided first class, first assignment, sample content, privacy explanation and support.

## Additive-only implementation rules

- Preserve all current files, routes, games, tools, question types, data, and user workflows.
- Prefer wrappers, new components and additive routes over destructive rewrites.
- Before changing an existing file, record its current behaviour and add regression checks.
- Keep the student portal owned by the separate Student Portal workstream. Agree shared interfaces before changing shared backend contracts.
- Never modify Supabase schema, RPC definitions, feature flags, auth configuration, secrets or production data without a separate reviewed migration and owner approval.
- Do not alter the GitHub Pages release workflow casually. The deployed site is reconstructed by hash-verified release workflows; a normal root-file edit is not necessarily what Pages publishes.
- All work stays on `teacher-portal/audit-foundation` until a reviewed pull request is ready. No production deployment is authorised by this plan.

## Delivery sequence

### Milestone 1 — Baseline and design foundation
- Finish the route/feature inventory and map each page to its underlying data source.
- Build the responsive Teacher Home shell and navigation.
- Verify all existing destinations and keep a route regression list.
- Define shared design tokens, empty/loading/error states and accessibility rules.

### Milestone 2 — Classes and teacher workspace
- Unify entry points to current class tools without duplicating or bypassing their auth.
- Show only authorised classes and counts returned by the existing dashboard API.
- Surface Teacher Studio work with explicit browser-local vs account-backed labels.
- Add helpful empty states and first-run guidance.

### Milestone 3 — Assignment lifecycle
- Improve the teacher flow for choosing a class, creating/selecting a resource, scheduling and publishing.
- Preserve the current quiz JSON publish path.
- Clearly separate BrainJoy-native assignments from external links.
- Track external work only through supported signals (for example, student confirmation or submitted evidence) unless a provider integration exists.

### Milestone 4 — Assessment and feedback
- Improve question-level results and submission review using existing server data.
- Add rubric/feedback only after confirming data-model support.
- Ensure closing/reopening and dates preserve existing score history.

### Milestone 5 — Reports and insights
- Define precise metrics, denominators and date ranges.
- Add filters and exports without expanding the viewer's permissions.
- Distinguish attempts, scores, participation and learning outcomes.

### Milestone 6 — Integration and release readiness
- Coordinate student-facing class/assignment contracts with the Student Portal workstream.
- Test desktop/mobile, keyboard accessibility, account switching, role isolation, privacy, error handling and legacy route regressions.
- Prepare release notes and a rollback plan.
- Obtain explicit owner approval before any production release.

## Current development assets

- `teacher-portal-preview.html`: visual concept of the teacher home. It is a design preview only and uses placeholder metrics; it does not access live classroom data.\n- `teacher-portal-home.html`: responsive Teacher Portal home and visible design preview. The page now opens in preview mode without exposing account data, provides mobile navigation, groups existing classroom/creation/report tools, and shows planned work honestly as in development. Sign-in reuses the existing Supabase browser session and `bj_dashboard` RPC; counts are limited to classes owned by the signed-in teacher, assignments attached to those classes, and visible submitted results for those assignments. Sign-out and account switching clear private dashboard values. It does not create or modify records, expose student roster details, or change feature flags. The release workflow has an additive overlay step to publish this page and add its entry link to the existing teacher dashboard when manually dispatched from the development branch. It is not live until that workflow succeeds.
- `TEACHER-PORTAL-AUDIT.md`: initial audit notes.
- This plan: verified deployed architecture and build constraints.

## Acceptance criteria

- Existing BrainJoy functionality remains accessible and unchanged unless an additive enhancement is explicitly reviewed.
- No fake stats, fake tracking, unsupported AI claims or false completion statuses.
- Teacher can navigate from home to class, teaching tools, assignments and reports without confusing duplicate entry points.
- Data shown is authorised, current enough for the stated purpose, and labelled with its source/scope.
- Responsive, accessible and tested on common screen sizes.
- Security/privacy safeguards and feature flags are unchanged unless separately approved.
- A reviewed pull request, test evidence, release notes and rollback plan exist before production publication.

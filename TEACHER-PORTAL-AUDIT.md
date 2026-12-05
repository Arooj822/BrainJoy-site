# BrainJoy Teacher Portal — Initial Repository Audit

Date: 2026-12-06
Branch: teacher-portal/audit-foundation
Base branch: main (read-only; no production changes made)

## Confirmed repository facts

- Repository: Arooj822/BrainJoy-site
- Default branch: main
- The connected GitHub account has repository push/admin permissions.
- The project contains a React 18 / Create React App codebase with Supabase and Firebase dependencies.
- `src/pages/TeacherDashboard.js` is currently only a minimal React page with a welcome heading and a link to the quiz builder. This file alone is not the full live Teacher Portal.
- The published website is assembled through a manual GitHub Actions release workflow. The workflow overlays hash-verified files from compressed content and release-data parts into the Pages build.
- The latest observed successful release run is workflow file `.github/workflows/11-wf356.yml`, run ID `47559548129`, completed 2026-12-05.
- The latest release produced a `github-pages` artifact (about 21.9 MB). The workflow is not a normal automatic deployment from arbitrary root-file edits.
- The repository release notes say staging class pages are test-only and not connected to live accounts. `class-teacher-staging.html` explicitly labels itself as staging and uses test data.
- The release process requires preserving prior workflow files and using the newest release workflow as the base for any future release. No release workflow has been changed or run as part of this audit.

## Safety rules for this project

1. Do not edit or deploy to `main` directly.
2. Do not delete or replace existing pages, tools, resources, games, or functionality.
3. Do not use staging credentials/data or connect test-only pages to real student accounts.
4. Do not change live database schema, authentication, child/student data, payments, or secrets without explicit owner approval.
5. Keep Student Portal-owned files separate; coordinate shared contracts before editing shared files.
6. A root-level file addition is not automatically published. A release overlay and manual workflow are required.
7. Do not run a production release until the owner has reviewed and approved the change.

## Initial findings / risks

- The minimal React TeacherDashboard component is not sufficient evidence of the current production teacher experience.
- The actual live Teacher Portal is represented in the generated Pages release output. It must be extracted/inspected from the latest successful Pages artifact or reconstructed from the verified release workflow before changes are made.
- The staging teacher classroom page is not production-ready and must not be treated as a live feature.
- Supabase/Firebase are dependencies, but the existence of dependencies does not prove that a given teacher feature is connected or secure.
- External website assignment tracking must be limited to data BrainJoy can genuinely observe (e.g. link dispatch/open events where supported, student evidence, provider integrations, or reported scores).

## Current status

- [x] Repository access verified
- [x] Main branch and latest release workflow identified
- [x] Separate development branch created
- [x] Initial safety and deployment constraints documented
- [ ] Extract latest Pages artifact / reconstruct the live release output
- [ ] Inventory all live teacher-facing pages and their links
- [ ] Inspect classroom and assignment data contracts
- [ ] Map existing teacher features to the six-week scope
- [ ] Identify safe first implementation slice

## Next action

Inspect the latest successful Pages artifact and the latest release overlay before modifying teacher-facing code. Keep all changes on this development branch and submit them for owner review before any production release.


## Live Pages artifact inspection (latest successful run)

The latest GitHub Pages artifact was downloaded and unpacked for read-only inspection. The artifact contains the actual published static site (including a tar archive), not merely source stubs.

### Teacher-facing pages found in the published artifact

- `teacher-dashboard.html` — very small launcher page. It links to `platform/app/classroom.html?view=teacher`, practice, and the Live games folder. It is not itself the full dashboard.
- `platform/app/classroom.html` and `platform/app/classroom.js` — the newer unified workspace with student, teacher, parent and admin views.
- `class-teacher.html` — an older, more traditional teacher portal. It has email/password sign-in, class overview, class codes, roster management, quiz assignment, results, class hide/show, join-code rotation and class deletion.
- `class-create.html` — separate class creation workflow.
- `assignments.html` — assignment list, status/closing, date windows, results-by-question and student results.
- `quiz-library.html`, `quiz-builder.html`, `assign.html` — quiz authoring/library/assignment workflow.
- `teacher-studio.html` — teaching workspace hub linking to lesson planning, resource library, simulations, quiz builder, worksheet tools, classroom tools, Live games and other experiences.
- `lesson-planner.html`, `lesson-studio.html`, `lesson-library.html` — lesson planning and authoring experiences.
- `resource-library.html`, `shared-library.html` and teacher resource packs — resource discovery and sharing.
- `bjreports.html` and `solo-reports.js` — solo practice/device reports, distinct from classroom assessment reporting.
- `teacher-quick-start.html`, `for-teachers.html`, `teach-profile-staging.html` — teacher guidance/profile-related pages; the staging profile page must not be treated as a live production profile feature.

### Confirmed existing teacher capabilities

From the published code inspection, the legacy teacher portal already supports:
- Teacher sign-in using the existing BrainJoy/Supabase auth session.
- Create classes and share private class join codes.
- View class rosters and add student accounts with nicknames/usernames/passwords.
- Reset student passwords and remove students.
- Hide/show classes without deleting their data.
- Rotate class join codes.
- Delete a class (with an explicit warning that class members and scores are also deleted).
- View class-level assignment/quiz counts, submissions and average score.
- View recent quiz results.
- Publish quiz assignments, view results and close/reopen assignments.

The newer unified classroom app supports:
- Student, teacher and parent views, with admin view gated by admin state.
- Teacher-owned classes and private join codes.
- Assignment publishing from a quiz JSON file.
- Previewing assignment questions.
- Closing/reopening assignments.
- Viewing submitted scores and filtering teacher results by class, status and search.
- CSV export of the currently visible result set.
- Student membership/submission overview when the roster feature is enabled.
- Parent linking with student approval before submitted scores are shared.

The separate assignments page supports:
- Assignment open/due date management.
- Closing/reopening assignments.
- Results by question and student score/submission time.

### Important gaps / limitations confirmed by code

- The current `teacher-dashboard.html` is only a launcher; the actual workspace is elsewhere. Navigation and entry points should be consolidated carefully, not replaced blindly.
- The existing assignment flow is quiz-centric. The inspected publishing path accepts a quiz JSON file with a title and questions. It does not establish a complete native workflow for assigning arbitrary worksheets, lesson plans, projects or external URLs.
- Current result reporting is primarily quiz score/submission data. The inspected code does not establish comprehensive time-on-task, link-open tracking, external-site activity, rubric marking, written feedback, or verified completion for third-party websites.
- The teacher studio is a hub to existing tools, not proof that every linked tool is integrated into one saved teacher workspace.
- Solo/device reports and classroom reports are different features and should remain clearly distinguished.
- There are multiple overlapping teacher entry points (launcher, legacy portal, unified classroom app, studio, class creation and assignment pages). A consistent navigation layer is needed, but all current pages and functionality must remain available.
- The modern classroom app explicitly gates roster display on feature flags (`enabled` and `rosterEnabled`). Do not bypass these gates or infer that a disabled feature is ready.
- Existing student-account handling includes nicknames and credentials. Preserve current privacy safeguards and never display passwords again after creation/reset.

### Recommended implementation order (after owner review)

1. Build a teacher navigation/dashboard layer that brings together existing destinations without removing them.
2. Improve the teacher landing experience and connect its cards to the real existing workflows.
3. Define an assignment model that distinguishes BrainJoy quiz assignments, BrainJoy resource/activity assignments, and external-link assignments.
4. Add evidence-based external assignment tracking states only (assigned/distributed, open event if instrumented, student confirmation/evidence, provider-reported result, verified integration result).
5. Expand reports only where supported by stored data; do not fabricate time spent, engagement or scores.
6. Integrate lesson plans/resources with teacher collections and class workflows where the existing data model safely supports it.
7. Coordinate any shared student-facing changes with the separate Student Portal owner before changing shared code or database contracts.

## Artifact inspection completion status

- [x] Latest Pages artifact downloaded
- [x] Actual published static output extracted
- [x] Teacher-facing pages inventoried
- [x] Existing teacher functionality and limits documented
- [ ] Inspect SQL/RPC definitions and database policies before touching data workflows
- [x] Inspect the published feature-flag configuration; broader shared dependency review remains open
- [x] Prepare a no-removal navigation and dashboard proposal
- [x] Implement first owner-reviewable UI slice (branch-only, read-only dashboard)


## Verified implementation update — 2026-12-06

The 2026-12-05 Pages artifact has now been extracted and inspected directly. The published `teacher-dashboard.html` is a small launcher, while the main authenticated workspace is `platform/app/classroom.html?view=teacher`. The published unified workspace uses the existing Supabase client/config and `bj_dashboard` RPC; teacher-side class, assignment and result views are filtered from the returned account-authorised state. The legacy `class-teacher.html` and `assignments.html` pages remain separate established routes and must not be removed.

A first additive implementation is committed on this development branch:
- `teacher-portal-home.html`: authenticated, read-only teacher overview using the existing Supabase browser session and only the existing `bj_dashboard` read RPC.
- The summary filters to classes the signed-in account owns, assignments attached to those classes, and visible submitted results for those assignments.
- It performs no class, roster, assignment, student or result mutations. It does not call roster RPCs or expose student account identifiers in the overview.
- `teacher-portal-preview.html`: visual layout preview, clearly labelled as placeholder-only.
- `TEACHER-PORTAL-BUILD-PLAN.md`: verified architecture, safeguards and additive delivery roadmap.

Basic source checks confirmed all fixed local destinations referenced by the new page exist in the extracted published artifact, and the new page calls only `bj_dashboard`. This is static/source validation, not a full browser or live-account integration test. The new page is not yet included in the production Pages release workflow. No production file, feature flag, database object, secret or live data was changed.

Still outstanding: inspect SQL/RPC definitions and database policies, test the new page in a browser with test accounts, review account-switch and error states, and determine the safe release-workflow integration path.

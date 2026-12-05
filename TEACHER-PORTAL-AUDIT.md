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

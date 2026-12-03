# Release process addendum, releases 276 to 279 (Dec 3 2026)

Read this together with `3-RELEASE-PROCESS.md`. Newest workflow to copy for the next release: `.github/workflows/2-wf279.yml` (PARTS ends at `1-part279.txt`). It no longer lists `6-part278.txt` because part 279 repeats those files.

Newest-per-release workflows after 275:
- 276: `2-wf276b.yml` (part `1-part276.txt`, Engineering)
- 277: `2-wf277b.yml` (part `1-part277.txt`, Physical Education / Sports)
- 278 (staging class pages, first version): `8-wf278c.yml` (part `6-part278.txt`). `7-wf278.yml` is an unused stale file pointing at a missing part; do not run it.
- 279 (staging class pages, shuffled quiz choices): `2-wf279.yml` (part `1-part279.txt`)

Lessons:
- The uploader prefix counter runs per browser session and per upload, so read the stored name from the repo listing after every upload and set PARTS to exactly that. Part 278 and its workflow were first built with the wrong names and had to be rebuilt.
- A file pushed to the repo root is NOT published. The site is deployed only by the release workflow, and only files in its OVERLAY list go live. New pages need a release (build with relbuild.build) and a manual run of the new workflow.
- When a later part repeats files from an earlier part with different content, drop the earlier part from PARTS, because each overlay hash must match.
- Several workflow files share the display name "BrainJoy release bx (client-local tools)". Open the run page by file name (`/actions/workflows/<file>`), not by display name.
- On the "Run workflow" dialog the green submit button has no stable ref; take a screenshot and click it by coordinates.
- Uploading a file named like an existing root file creates a numbered copy; the repo root then holds numbered staging copies (renamed since). Do not store secrets here.

Staging class portal (test data only, not linked from the site): `class-teacher-staging.html`, `class-join-staging.html`, `class-common-staging.js`. They call the existing classroom functions on the staging Supabase project only, with its public publishable key.

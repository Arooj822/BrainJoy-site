# BrainJoy release process (no secrets here)

How the live site is built: workflow `.github/workflows/brainjoy-release-bx.yml` (manual run only).
1. It downloads the base workflow `brainjoy-allowlisted-pages.yml`, checks its SHA-256, runs its build step.
2. It overlays files listed in the `OVERLAY` dict (file name -> SHA-256). File contents come from `BLOBS`
   (embedded, lzma+base64 JSON) and from each part in `PARTS`, stored in `.github/release-data/`. Later parts override earlier ones.
3. It checks the live config and that no private or archive files are present, then publishes to GitHub Pages.

To add a release (example: release 239):
1. Copy the current workflow. Build a new part: JSON {file name: new text}, lzma-compressed, base64. Add each file's new SHA-256 to `OVERLAY`, append the part name to `PARTS`.
2. Upload the part to `.github/release-data/`. The GitHub web uploader prefixes names ("1-", "2-"); use the final stored name in `PARTS`.
3. Rename the current active workflow to `brainjoy-release-bxNNN-preserved.txt` (old versions are kept, never deleted).
4. Upload the new workflow (the uploader adds a prefix, so rename it to `brainjoy-release-bx.yml` afterwards).
5. Compare the repo file with your local SHA-256, run the workflow from the Actions page, then check the live files' hashes and screenshots at 390 and 1200 px.
Rules: hide, never delete; no spend; no live database, signup, child-data or payment changes without the owner's specific approval.

History: 239 (Nov 25 2026) added canonical tags to 12 lab/post pages (part `1-1-bx239.txt`). 238 Question Bank settings, 237 CSV import review.
History 240-253 (Nov 25 2026): 240-242 earlier lab and library updates (see the commit history for detail). 243 projectile lab QA fixes. 244-245 orbit lab upgrade, then a science correction (apocentre and pericentre from v^2/(2-v^2), escape speed uses sqrt 2). 246-247 orbit lab labels and truncated-orbit wording. 248 starter-quizzes.html (6 quizzes, 48 questions). 249 K-12 Math filter fix for the Maths quiz card. 250 sorting-lab.html and computing-quizzes.html. 251 breakeven-lab.html. 252 source-analysis.html, Bitesize-based quiz wording fix, break-even edge cases. 253 colour-lab.html and break-even zero-fixed-cost wording. Each release added its part file to release-data and kept the previous workflow as `brainjoy-release-bxNNN-preserved.txt`.

History 254-258 (Nov 25 to 29 2026): 254 colour lab renamed Ink model (CMY) with RYB and dark-brown notes. 255 colour lab light mode starts at black, simulations and whats-ready cards. 256 five library cards and notes-to-questions.html (rule-based draft helper). 257 notes helper wrong-answer choice fix. 258 (Nov 29) notes-to-questions.html rewritten as fill-in-the-blank only (editable drafts, copy or download a text list, no wrong answers, not AI), whats-ready.html matching wording, scholarships.html Faculty for the Future window (next round estimated mid-September 2027) and Eiffel internal-deadline sentence. Scholarship checked date stays 25 Nov 2026 (not refreshed).


History 263-272 (Dec 1-2 2026): 263 signup.js and signup.html. 264 signup pages plus student-studio.html and student-join.html. 265 and 267 sitewide updates of the same ~80 shared pages (footer badges removed per owner instruction) plus team-challenge.html; 267 carries the final copy. 266 student-join.html. 268 scholarships.html. 269 quiz-play.html word cloud and brainstorm Send fix, quiz-builder.html wording. 270 platform/app/classroom.js remembers the teacher's last view (part stored as 3-bx270.txt, workflow 5-brainjoy-release-bx270b.yml). 271 legacy-entry.js and landing.html point legacy auth pages at signup.html. 272 signup.js and platform/app/classroom.js sign-out falls back to local scope on error, fixing failed sign-out for stale sessions.

History 259 (Nov 30 2026): figurative-language.html (English) and elements-of-art.html (Arts), hub-english and hub-arts links, sitemap entries.
History 262 (Dec 1 2026): law-basics.html and hub-law.html (Law & Criminology now open), counts now 11 of 19 open, sitemap entries.
History 261 (Nov 30 2026): psychology-methods.html and hub-psychology.html (Psychology & Sociology now open), counts now 10 of 19 open, sitemap entries.
History 260 (Nov 30 2026): accounting-equation.html and hub-accounting.html (Accounting & Finance now open), subjects/index/whats-ready counts (9 of 19 open), sitemap entries.

CURRENT STATE (updated Dec 2 2026) - read before the next release:
- The active release workflow is now `.github/workflows/2-wf272.yml` (manual run, release 272 fixed sign-out for stale sessions). Its PARTS list ends at part `1-bx272.txt`. Newest-per-release workflows: `2-wf269.yml` (269), `5-brainjoy-release-bx270b.yml` (270, points at stored part `3-bx270.txt`), `2-wf271.yml` (271), `2-wf272.yml` (272). Older ones stop earlier: `2-brainjoy-release-bx262.yml` stops at 262, `2-brainjoy-release-bx261.yml` at 261, `2-brainjoy-release-bx260.yml` at 260, `2-brainjoy-release-bx259.yml` at 259, `2-brainjoy-release-bx258.yml` at 258, `brainjoy-release-bx.yml` at 257. Always copy the NEWEST workflow (2-wf272.yml) when building the next release, or the later releases' files would be dropped.
- Why the naming changed: on Nov 26 to 29 the "rename the active workflow, then upload" steps half-ran, publishing broke for days, and the owner had to restore the file name by hand. Since 258 every workflow goes up under a NEW file name, nothing existing is touched, and only the new workflow is run.
- Uploader prefix lesson (release 270): the GitHub web uploader prefixes each file uploaded in one browser session with a counter ("1-", "2-", "3-"...). 270's first run 404'd because the part was uploaded second in its session and stored as `3-bx270.txt` while PARTS said `1-bx270.txt`; a corrected workflow pointing at the stored name fixed it. Upload the part FIRST in a fresh session so it lands as `1-bxNNN.txt`, or read the stored name from the commit page and set PARTS to that exact name before uploading the workflow.
- Safer route (used since 258, nothing existing touched): (1) build the part and the new workflow offline from the newest workflow; (2) upload the part to `.github/release-data/` first in a fresh session and check the stored name; (3) upload the new workflow under a NEW file name (the uploader adds a prefix such as "2-"); (4) compare both repo files byte for byte with the local files; (5) run only the new workflow from the Actions page; (6) check the live files byte for byte with a cache-busting query, plus screenshots at 390 and 1200 px. No rename or delete step, so a failed upload leaves the working release in place.
- Keep earlier workflow files; hide, never delete. Do not store raw transcripts or private notes in this repo.

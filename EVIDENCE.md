# StudyRescue | Codex Evidence Pack

**Vivek Karn**  ·  [Live app](https://studyrescue.web.app/)  ·  [Source](https://github.com/VIVEK-KARN/StudyRescue)  ·  [Download PDF](docs/StudyRescue-Evidence.pdf)

## Current release

The live page and service worker both reported release `1ac7e0c131df8217`. [Review this release](https://github.com/VIVEK-KARN/StudyRescue/commit/a01ea41). The PDF includes a release checklist on page 4.

[Watch the 90-second demo](https://studyrescue.web.app/docs/StudyRescue-Demo.mp4?v=tour3) · [Try the feedback exercise](https://studyrescue.web.app/feedback.html)

The 90-second walkthrough uses the current interface and sample data. Google authentication, cloud handoff, the lesson player and video position are simulated. The existing soundtrack is retained. The in-app player includes 13 jump points and a text walkthrough.

| Start | What to check |
|---|---|
| 0:00 | Galaxy dashboard, study budget and time remaining |
| 0:06 | Skip a day and recover 30 missing minutes |
| 0:19 | Custom topics and What if? preview |
| 0:27 | Guest access and optional sign-in |
| 0:31 | Split Study, notes and simulated lesson |
| 0:35 | Alarm limitations, calendar reminder, Zen and floating timer |
| 0:42 | Guest import, Cloud saved and phone handoff |
| 0:52 | Watch later and Continue watching at 2:17 |
| 0:56 | Private search, web search and bookmarks |
| 1:04 | Reading mode |
| 1:08 | Weekly report and streak calendar |
| 1:16 | Notifications, profile, guest backup and direct transfer |
| 1:24 | Updated dashboard and route to the interactive guide |


**Feedback protocol.** Ask independent testers to skip a day, recover the SQL plan and distinguish web search from private search. Record whether they completed recovery without help, their ease rating and their main suggestion. The form prepares replies for testers to share directly. No independent responses are claimed here. Include only summaries or quotations for which testers gave permission.

**Dashboard walkthrough and search.** The 90-second video plays in a dialog with chapter controls. The Edge suite checks playback, a jump to the sync chapter, pause on close and inline results with a Wikipedia test response at four widths. Enter now runs Google Programmable Search across [50 resources](docs/study-sites.html) with SafeSearch enabled. The first browser check caught the default Google overlay blocking the dashboard close control. Switching the engine to Results only resolved it. A real photosynthesis query returned National Geographic Education results at 1366, 390 and 320 pixels. The Wikipedia and Full web options remain separate. Browser checks intercept the destination with synthetic text, verify URL encoding and check that the feedback form defaults to private responses.

The [search update](https://github.com/VIVEK-KARN/StudyRescue/commit/9fb2359) connects scheduled topics, saved notes, HTTPS bookmarks, session history and app actions. Results are computed locally. Google and YouTube searches require a separate action. The participant confirmed the previous library update worked. This is participant feedback, not an independent usability study.

**Verification** · 37 Node tests passed, including a check that all 50 source patterns match the directory. The [Edge suite](browser-check.cjs) passed at 1366, 820, 390 and 320 CSS pixels, including note text, bookmark targets and encoded external queries. The [two-profile test](library-check.cjs) uses simulated Firebase services. [Latest workflow runs](https://github.com/VIVEK-KARN/StudyRescue/actions)

## Judging guide

| Criterion | Points | What to inspect |
|---|---:|---|
| Lifecycle coverage and depth | 30 | [Eight stages](#eight-stages-with-evidence) link the original recovery problem to the implementation and automation. |
| Codex capability use and fit | 25 | [Codex contributions](#how-codex-contributed) and [tour regression test](demo.test.js). During capture, Codex caught a reader contrast issue and a missing profile field, then tested the revised UI. |
| Model and reasoning effort | 20 | [Model record](#model-record-and-limitations). GPT-6 was used for the tour review. Per-task effort settings were unavailable. |
| Working result and engineering craft | 15 | [Browser checks](browser-check.cjs) cover playback, chapter jumps, timer recovery and offline use. |
| Problem worth solving and originality | 10 | [Missed-day example](#what-happens-when-you-miss-a-day) exposes a 30-minute shortfall and shows how to recover it. Independent learner feedback is pending. |

**Publication check.** The downloaded MP4 matched the local file byte for byte. Both streams decoded without errors. Edge opened the live tour at 390, 820 and 1366 CSS pixels, found 13 chapters and jumped to 0:42 and 1:24. After going offline, each browser reopened the planner and exercised Split Study, the timer and calendar export. The video requires a connection or a prior download. Physical lock-screen alarm delivery remains unverified.

## What happens when you miss a day?

**PROBLEM WORTH SOLVING AND ORIGINALITY   /   10 points**

StudyRescue helps a learner decide whether to add study time or change priorities. It measures the gap in minutes and previews which topics lose time before the learner changes the plan.

[Open the app](https://studyrescue.web.app/)  ·  [Review source](https://github.com/VIVEK-KARN/StudyRescue)  ·  [Commit history](https://github.com/VIVEK-KARN/StudyRescue/commits/main/)  ·  [Project instructions](https://github.com/VIVEK-KARN/StudyRescue/blob/main/AGENTS.md)

### A one-minute demonstration

Open **More → How to use**. The SQL interview example needs 150 minutes over three days. At 60 minutes per day, 30 minutes are spare. Select Skip today to see a 30-minute shortfall. Try 75 min/day to fit the work into the final two days. The demo does not overwrite the active plan.

### Why compare options?

A learner discussion illustrates the difficulty of prioritizing a backlog. Existing tools already reschedule tasks. The design choice here is to show both the minimum uniform increase and the cost to other topics. This is a product hypothesis. No user study or market-size claim is made.

[Learner discussion](https://www.reddit.com/r/GetStudying/comments/1rx3f3n/im_behind_by_2_3_weeks_how_do_i_catch_up_on/)  ·  [Autelos](https://autelosapp.com/study-planner)  ·  [Shovel](https://courses.shovelapp.io/lessons/ways-to-plan/)

## Eight stages, with evidence

**LIFECYCLE COVERAGE AND DEPTH   /   30 points**

The challenge graphic names Understand and Automate. The six intermediate labels below describe the work performed. The organizer’s exact intermediate labels were unavailable.

### 01   Understand  ·  [0e4fb01](https://github.com/VIVEK-KARN/StudyRescue/commit/0e4fb01)

A missed session can invalidate a timetable. The participant chose an adaptive study planner and broadened the audience beyond working professionals.

### 02   Define  ·  [762f72b](https://github.com/VIVEK-KARN/StudyRescue/commit/762f72b)

Preserve completed minutes, treat zero-budget days as unavailable and reserve exam day. Explicitly identify every minute that cannot fit.

### 03   Design  ·  [2cda4c6](https://github.com/VIVEK-KARN/StudyRescue/commit/2cda4c6)

Use a dated completion log. Rebuild remaining blocks in priority order. Separate scheduling logic from the interface so dates and capacity can be tested independently.

### 04   Build  ·  [dbf9042](https://github.com/VIVEK-KARN/StudyRescue/commit/dbf9042)

Build a local browser app with no installation. Add a pausable focus timer and partial logging so an interruption does not require claiming a full block.

### 05   Test  ·  [c10f8ba](https://github.com/VIVEK-KARN/StudyRescue/commit/c10f8ba)

Compare capacity against actual schedules for 60 availability patterns. Check minute conservation over 180 daily budgets and test leap day and weekend-only plans.

### 06   Review and fix  ·  [3a8d760](https://github.com/VIVEK-KARN/StudyRescue/commit/3a8d760)

A participant screenshot showed a reset dropdown. Remove the forced reset and check the selected label after saving and reopening all five examples.

### 07   Deliver  ·  [7bdbf92](https://github.com/VIVEK-KARN/StudyRescue/commit/7bdbf92)

The first release used GitHub Pages. [Firebase Hosting](https://studyrescue.web.app/) now serves the app. Add the interactive guide and editable plan names. Check that cancelling the tutorial leaves the original plan unchanged.

### 08   Automate  ·  [4b4c56b](https://github.com/VIVEK-KARN/StudyRescue/commit/4b4c56b)

On pushes and pull requests GitHub Actions runs the Node tests and packages the static app. Production releases use Firebase Hosting after node hosting.cjs stages the public files. Browser smoke checks are run separately.

## How Codex contributed

**CODEX CAPABILITY USE AND FIT   /   25 points**

### Participant direction and Codex execution

Vivek Karn selected the product, refined the audience, reported the dropdown problem and requested editable plans and an in-app example. Codex wrote and tested the app, documented changes and pushed the repository. The participant enabled Pages and authenticated GitHub.

### Planning and algorithm design  ·  [62595c2](https://github.com/VIVEK-KARN/StudyRescue/commit/62595c2)

Codex separated hard constraints from user choices. Binary search finds the smallest equal increase to active daily budgets. A separate preview compares per-topic shortfalls before and after a priority change. The browser runs these calculations without an AI service.

### Debugging from an observed failure  ·  [38c87c4](https://github.com/VIVEK-KARN/StudyRescue/commit/38c87c4)

Checking only topic contents missed the dropdown bug. Codex added assertions for the visible selection and draft retention when switching between a custom syllabus and examples.

### Visual iteration and accessibility  ·  [1209811](https://github.com/VIVEK-KARN/StudyRescue/commit/1209811)

A cropped screenshot exposed an unreliable mobile check. Codex switched to fixed-width frames. The final dashboard introduces the landscape and workload bars once and disables motion when the system requests reduced motion.

## Model and Reasoning-Effort Discipline / 20 points

### Model record and limitations

Codex used GPT-6 in this session. No per-turn reasoning-effort setting, token budget or model switch was verified. No claim of changing effort levels is made. This summary is a development record, not a raw session export.

### How work was scoped

For the dropdown defect, inspect the event handler and add a targeted regression check. For scheduling changes, compare two independent calculations across date and budget variations. For presentation changes, verify rendered layouts and reduced motion. These are choices about verification depth, not model effort telemetry.

| Work | Model record | Verification choice | Evidence |
|---|---|---|---|
| Recovery calculation | GPT-6 session | Check time conservation across varied budgets | [Tests](plan.test.js) |
| Form correction | GPT-6 session | Reopen each example and verify the selection | [Regression](smoke.js) |
| Cloud handoff | GPT-6 session | Simulate disconnected browsers and divergent revisions | [Handoff](handoff.test.js) |
| Search | GPT-6 session | Check ranking, topic filters and URL encoding | [Library tests](library.test.js) |

Effort settings were unavailable across these entries. Verification scope cannot establish a setting.

## Reproduce the checks

**WORKING RESULT AND ENGINEERING CRAFT   /   15 points**

### Automated verification

Run node --test from the repository root with Node 24. The current test count is in the verification summary above. The suite checks lost minutes, budget limits, unavailable dates, priority trade-offs and calendar text escaping.

[Node tests](https://github.com/VIVEK-KARN/StudyRescue/blob/main/plan.test.js)  ·  [Latest CI runs](https://github.com/VIVEK-KARN/StudyRescue/actions)  ·  [Firebase staging script](hosting.cjs)  ·  [Browser checks](https://github.com/VIVEK-KARN/StudyRescue/blob/main/smoke.js)

### Browser verification

Run node smoke.js followed by the quoted path to Edge. Append 390,844 reduce for the narrow reduced-motion check. Both runs passed. The checks cover the guide, draft cancellation, recovery, partial logging and undo. Browser frames simulate mobile widths.

[Mobile preview](https://github.com/VIVEK-KARN/StudyRescue/blob/main/docs/mobile.png)  ·  [Focus session](https://github.com/VIVEK-KARN/StudyRescue/blob/main/docs/focus.png)  ·  [Dashboard](https://github.com/VIVEK-KARN/StudyRescue/blob/main/docs/dashboard.png)

### Boundaries and provenance

Clearing browser data removes local copies. Signed-in users can recover successfully synced changes. The participant reported successful cross-device use. Independent physical device tests, external calendar import and a full timer countdown remain unverified. Before publication, Git author metadata was corrected to Vivek Karn. The original 12 file trees were verified unchanged. Commit references use the public history.

## Development milestones

The entries below describe earlier builds. Counts and limitations refer to the stage when each check ran. See the current release summary above for the latest results.

### Follow-up verification | mobile and offline

Codex added [timer recovery](https://github.com/VIVEK-KARN/StudyRescue/commit/8c48923) and [planning tools](https://github.com/VIVEK-KARN/StudyRescue/commit/0c9df48). The expanded Node suite passes 16 tests. The original CI run above records an earlier build.

[Browser checks](browser-check.cjs) exercised a desktop viewport and touch emulation at 390 and 320 pixels. Reloaded running and paused timers, simulated an expired deadline, checked the single 45-minute entry, inspected the activity chart, moved an essential topic first, rated a due review and reloaded offline. [Rescue preview](docs/rescue-390.png) · [Analytics preview](docs/analytics-390.png)

The service worker caches the app shell after an online visit. The timer measures elapsed time and reconciles on reopening. No continuous background process, phone installation, actual device lock, physical iOS/Android or cross-device synchronization is claimed.

## Interface and scheduling update

The expanded suite has 18 Node tests. Calendar moves reserve daily capacity before automatic allocation. A separate test covers streaks, duplicate entries and weekly resets. Edge at 1366 pixels and touch emulation at 390 and 320 pixels exercised navigation, onboarding, appearance persistence, calendar moves, Pomodoro completion, awards, recovery and offline use. The tests triggered all three audio choices without checking speaker output. They simulated timer expiry. No physical phone or native fullscreen guarantee is claimed.

[Midnight](docs/night-1366.png) · [Calendar](docs/month-390.png) · [Browser test](browser-check.cjs)

## Cross-device continuity

A learner switching from laptop to phone needs the active timer deadline as well as the final minutes. Codex implemented opt-in, encrypted browser pairing and a private file fallback. [Mobile pairing guide](docs/sync-390.png) · [Test script](sync-check.cjs) · [Implementation](sync.js)

The browser test linked isolated desktop and touch-emulated profiles through PeerJS. It compared timer deadlines, paused on the second profile, sent 17 logged minutes to the first and reversed the entry from the first. Reconnection restored the paused timer. A simulated conflicting offline edit required a choice and preserved the previous local copy. The browser suite also exercised backup download and import.

Both devices must overlap online for direct synchronization. This does not establish physical phone compatibility or connectivity across all networks. Profiles remain local and exported backups are plain JSON.

## Staggered device handoff and study tools

- **Need and design.** The learner may shut down a laptop before opening a phone. A shared store can retain a paused deadline and the log. Direct pairing still needs overlapping connectivity. The optional cloud path uses Google authentication, an owner-only Firestore document and transactions to check revisions. See [setup and constraints](docs/free-sync.md).
- **Implementation.** [Cloud reconciliation](cloud.js), [access rules](firestore.rules) and [study tools](studio.js). The time-budget preview reuses the deterministic scheduler. Notes remain local.
- **Verification.** 22 Node tests passed, including [revision decisions](cloud.test.js) and a [simulated sequential handoff](handoff.test.js) with offline divergence. The [Edge suite](browser-check.cjs) passed at 1366, 820, 390 and 320 CSS pixels. A keyboard test found Enter dismissed the newly opened preview. Preventing the default action fixed it. Checks included zero availability, minimizing and reopening the timer, notes, invalid video input and offline recovery.
- **Release boundary.** No Firebase project, credentials or payment account were provisioned. The real sign-in, Firestore rules, live handoff, embedded playback and physical phone still need verification. The included automation runs Node tests before packaging. No model or effort settings are inferred for this update.

### Firebase registration follow-up
The owner registered StudyRescue on Spark. The local build uses the public web config. All 22 Node tests passed and headless Edge showed Connect with Google for studyrescue at 390 and 1366 pixels. The Authentication endpoint returned CONFIGURATION_NOT_FOUND. Google sign-in, database rules and live handoff remain unverified.

### Firebase console setup and pre-deployment checks
The owner enabled Google sign-in and published the owner-only rules shown in firestore.rules for the default Firestore database on Spark. Firebase Authentication now returns the expected project number and lists vivek-karn.github.io as an authorized domain. All 22 Node tests passed again. Authenticated cloud writes and physical device handoff still require a live sign-in test.

### Study library and connected browsers
The owner reported a working laptop-to-mobile timer handoff on the previous release. This update addresses the next question of what else follows a learner across devices.

- The account library and browser roster share the existing owner document. Independent library revisions keep note edits from restarting timers. Changes queue locally and sync after a typing pause. Prior guest notes require explicit import. The Google profile can be overridden locally.
- History groups existing log entries by study day. The sync indicator distinguishes pending, offline and confirmed changes. Browser removal is cooperative on reconnect and does not revoke Google credentials.
- All 25 Node tests passed, including URL restrictions, browser removal and conflicting edits. Edge checks covered 1366, 390 and 320 CSS pixels. The two-profile library-check.cjs test used simulated Google and Firestore responses for profile display, notes in both directions including offline recovery, bookmark transfer and remote disconnect. No personal study data was used.
- New features still need verification with a real signed-in phone. The checks do not establish real Firebase quota capacity, real token revocation or physical device compatibility.

## YouTube lessons in StudyRescue

Learners asked to keep a lesson on the same page as their timer. Codex integrated explicit YouTube search, reusable URL parsing and a responsive embedded player. Direct links bypass the shared search quota. The browser key is limited by host and API. Other pages on that host can share quota.

Verification used node --test and browser-check.cjs in Edge at 1366, 390 and 320 pixels. Mock search and player responses exercise result selection, minimum player dimensions, repeated queries, rejected lookalike hosts, quota fallback, direct links and closing playback without another tab. These tests do not establish video availability on a specific device.

## Free Learning Hub

The shared YouTube search quota made repeated lookup expensive in requests. Codex added local filtering over 17 lessons, a bounded one-hour tab cache for repeated live queries and collection fallback. The initial version kept saved lessons and positions on the device. No backend, billing change or extra credentials were required.

In Edge, the browser checks exercised filtering without requests, saving and removing, simulated resume at 37 seconds, case and whitespace matching, and quota fallback across three screen widths. A separate 390 px real player check reached 9 seconds in The essence of calculus and reopened the embed with start=9. One biology embed returned unavailable despite valid metadata, so it was removed. Availability can still vary by viewer.

## Video handoff

Codex extended the account library with separate revisions for Watch later and playback seconds. This keeps a save or removal independent of edits to the playback position. Guest data requires explicit import. Pausing flushes queued progress. A network interruption before confirmation can delay a handoff.

In library-check.cjs, isolated Edge profiles with simulated Firebase and player events carried a saved calculus lesson from laptop to phone at 137 seconds and back to laptop at 182 seconds. The demo uses those profiles at 01:12 and 01:18. Actual Google account video handoff still needs a two-device check.

## Study modes and dashboard

The learner wanted lessons, notes and timing together on laptops and phones. Codex connected the existing topic notebook and timer to the Hub player. The two clocks remain independent so seeking in a video cannot credit study minutes. Daily goals, shortfalls and review prompts come from the local schedule. Weekly chart buttons show the sessions behind a selected day. Milestone feedback reuses the existing reduced-motion control.

- Edge checks at 1366, 390 and 320 px verified split geometry, note persistence on exit, Zen mode, weekday selection and the four theme choices. The checks caught an invalid link changing modes. Validation now stays on the link field.
- A separate browser pass loaded a real calculus embed in the Emerald layout and captured both sizes. Automated tests use simulated players and cloud accounts. Physical phone keyboards and real account handoff were not tested in this pass.
- The release keeps the same hosting, API configuration and Firestore document. No new subscriptions, endpoints or model calls are needed for the briefing or themes.

## Automatic release checks

After an existing tab showed the previous Learning Hub, Codex changed the service worker to verify the complete app shell before activation. The update client waits for an idle page before reloading. The offline release excludes online video and third-party services. update-check.cjs in Edge rejected an incomplete deployment, switched an idle tab, preserved an open phone-sized editor until dismissed, then reopened offline. browser-check.cjs passed at 1366, 390 and 320 px.

## Firebase Hosting migration

Production moved to https://studyrescue.web.app/ on the existing unbilled project. The deployment staged only the public site files and reused the existing database and rules. The demo, reminders and review links now use the new address.

30 Node tests passed. In temporary Edge profiles at 390 and 1366 px the published site installed its release cache, played the demo and opened Split Study offline. A live YouTube query returned HTTP 200. With simulated Google login, Firestore and player events against the hosted app, two profiles restored the same lesson at 137 and 182 seconds and exchanged notes and bookmarks. This did not exercise a real personal Google account. The local update test rejected an incomplete release and retained the open draft.

## Session-first galaxy dashboard

The previous phone layout put search and utility controls before the current task. Codex moved the session and Split Study into the first screen, grouped secondary actions under More and connected the bell, profile and personal cards to existing data. New learners can start a blank plan without changing the example until they save it.

Reproduce with `node browser-check.cjs <browser-path>` using Playwright and Chromium. The checks cover 320, 390, 820 and 1366 pixel viewports, profile access, notice acknowledgement, blank plan setup and offline recovery. These are emulated layouts. The library check uses simulated Google and Firestore responses for handoff. The refreshed video uses sample data. Notifications are in-app only and require no push service.

## Optional sign-in

A learner mistook the technical sync description for a Firebase account requirement. Codex separated guest use from Google sync and moved implementation details and direct transfer under Advanced options. The browser test compares the local plan before and after choosing guest, checks that pairing starts collapsed and exercises backup recovery. Simulated account tests check that the guest choice disappears during Google sync. Pairing and conflict resolution remain covered by sync-check.cjs.

## Guest migration

Previously learners had to import guest notes per topic and videos separately after signing in. Codex traced the browser storage keys and added a pending local snapshot before the account switch. The existing Firestore transaction combines eligible sessions and library entries. Revision tracking prevents repeated imports, and conflicting notes remain available separately. Incompatible plans require an explicit choice. Device preferences stay local.

- Run `node --test` for merge, duplicate, capacity and conflict cases.
- Run `node library-check.cjs <browser-path>` with Playwright for emulated 390, 820 and 1366 pixel screens. It uses simulated Google and Firestore responses. The tablet case interrupts the first transaction and retries from the pending backup. Verify a single log entry, two notes including a legacy note, a bookmark, Watch later and the playback position after repeat login.
- The public smoke check uses a signed-out browser. It does not write personal data to production.

## Weekly review and completion feedback

A partial week compared to seven complete days understated recent effort. Codex added a Monday-based report with matching comparison periods and a year-boundary test in plan.test.js. The monthly calendar and returning greeting use the existing log. Reading mode is read-only. The floating controls operate the existing timer without a second clock.

The browser check exercises the report, date grid, reader theme and type size, minimized pause and resume, expiry message and alarm test. It measures the three Web Audio signals in the browser, which cannot establish speaker volume or locked-device behavior. The sound setting is local and initially off. No additional hosted service is required.

## Background alerts

A learner asked about a locked phone and playback in another app. Focus can schedule its sound on the browser audio clock. An optional service worker notification and an independent calendar export provide additional routes. Browser suspension, device sound settings and calendar import behavior still affect delivery.

The unit test covers the UTC end event crossing midnight. The browser check downloads the calendar file, pauses and resumes, checks the stale-alert warning and exercises notification controls with a simulated permission and notification service. This does not verify a physical locked phone.

## Dashboard usability review and alarm timing

The dashboard repeated the next topic and hid private search below the learning panel. The updated design combines daily progress with weekly activity and the current streak. Search my studies sits next to web search. An automated overflow check covered 320, 390, 768, 820, 1024, 1210 and 1366 CSS pixels.

The [device check](https://studyrescue.web.app/feedback.html?test=1#device) uses the same audio scheduling code as focus mode without writing real study data. In three visible Edge windows, Web Audio analysis detected the first of three pulses 29.78 to 29.79 seconds after starting the 30-second check. This measures browser audio generation only. Physical speakers, app switching and screen locking were not tested. Both feedback paths were exercised with synthetic input. No responses were submitted and no independent participant results are claimed.

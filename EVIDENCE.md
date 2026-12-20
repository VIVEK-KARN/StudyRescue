# StudyRescue · Codex evidence draft

The workshop screenshot identifies Understand and Automate. Intermediate labels are provisional. This is a record of development, pending the official evidence format and the student's own experience.

1. Understand — The student selected an adaptive syllabus planner. The working assumption is that missed sessions force manual replanning. Collect personal feedback before claiming validation.
2. Define — 0e4fb01 documents priority order, capacity limits and privacy.
3. Design — Keep a dated log of completed minutes. Rebuild remaining blocks from today, reserving exam day. Use calendar dates to avoid daylight-saving drift.
4. Implement — 2cda4c6 covers scheduling. 375edd0 adds the offline interface.
5. Test — Five Node tests passed including leap day, duplicates, missed days and budget conservation for 180 budgets.
6. Verify — Edge headless passed. In the four-day example, changing 90 to 60 minutes left 120 unscheduled. Completing 45 minutes then skipping the remaining 15 increased the gap to 135. Restore and undo passed.
7. Package — StudyRescue.zip contains index.html, plan.js, app.js and README.md.
8. Automate — The GitHub workflow tests pushes and pull requests before packaging. Remote execution pending.

Codex used GPT-6 for requirements, implementation, tests and release preparation. Reasoning effort was not visible. No model comparison or effort settings are claimed. Keep the original chat and add real settings if available. Browser persistence across restarts, mobile layout and printing have not been tested.

## Revision for working professionals

The participant identified as a working professional. Certification study and overtime are illustrative scenarios selected by Codex. No interviews or workplace observations were conducted.

- 762f72b adds separate budgets and unavailable dates. 338cc76 implements the interface and calendar export.
- Eight tests passed including zero availability, a weekend recovery case and UTF-8 calendar folding.
- The first revised Edge test omitted the weekend and date inputs. After repairing the fixture, Edge confirmed the 60 to 75 minute shortfall change documented in README, undo and removal of a blocked date.
- Import into external calendars remains unverified. No public release or remote workflow run yet.

## Broader audience and recovery decisions

A learner [asked how to prioritize a backlog](https://www.reddit.com/r/GetStudying/comments/1rx3f3n/im_behind_by_2_3_weeks_how_do_i_catch_up_on/). [Autelos](https://autelosapp.com/study-planner) describes missed-session shifting and [Shovel](https://courses.shovelapp.io/lessons/ways-to-plan/) covers planning and time allocation. These are qualitative signals. They do not establish market size, willingness to pay or uniqueness.

Hypothesis for a pilot: when a plan overflows, learners can choose between increasing time and moving a topic up if the app shows the cost. Ask learners to recover a fictional missed day without guidance and explain what they traded away. Record completion, misunderstandings and whether they return after another missed day. No pilot has been run.

Codex added budget search and displacement calculations in 62595c2. Ten Node tests passed. Edge exercised all five examples, previewing a priority change, increasing 60 to 70 minutes without saving until confirmed, applying the budget, skipping and restoring a day, and undoing progress.

## Dashboard verification

Codex implemented a seven-day forecast of remaining scheduled minutes, an editable modal with cancel, and a separate view of today's tasks. The first narrow screenshot used a cropped desktop window. The browser test now embeds a fixed-width frame for accurate layout checks.

- Edge passed desktop and 320px and 390px frame checks for layout overflow, editor cancellation, chart presence, recovery, completion, undo and five examples.
- [Desktop](docs/dashboard.png) and [390px frame](docs/mobile.png) show synthetic data. These checks do not cover physical phones.
- Reproduce with node smoke.js followed by a quoted Edge path and optionally 390,844 for the narrow test.

## Focus workflow

A learner interrupted during a block needs credit for time already spent. The dashboard now shows the next topic, a focus countdown and per-topic totals. Codex implemented the timer and a locally drawn landscape, then inspected updated [desktop](docs/dashboard.png) and [mobile-width](docs/mobile.png) previews.

Edge smoke checks passed on desktop and in 320px and 390px frames. They opened a 45-minute timer, paused, resumed, recorded 12 minutes, verified the progress meter and undid the entry. The tests did not wait for an entire countdown or use physical mobile devices.

## Capacity and presentation

Codex replaced repeated schedule construction during recovery with a weekly capacity calculation. Twelve Node tests passed, including a comparison against the scheduler over 60 different availability patterns. A local Node benchmark averaged about 1.5 ms per schedule and recovery pair over 100 runs with 1,000 synthetic 45-minute topics, a 365-day window, 45-minute weekdays and 120-minute weekends. This excludes DOM rendering.

Edge desktop, 320px and 390px frame checks passed, including selection of a blocked day and the shortfall indicator. [Timer preview](docs/focus.png).

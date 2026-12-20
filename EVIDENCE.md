# StudyRescue · Codex evidence draft

The workshop screenshot identifies Understand and Automate. Intermediate labels are provisional. This is a record of development, pending the official evidence format and the student's own experience.

1. Understand — The student selected an adaptive syllabus planner. The working assumption is that missed sessions force manual replanning. Collect personal feedback before claiming validation.
2. Define — ba780d9 documents priority order, capacity limits and privacy.
3. Design — Keep a dated log of completed minutes. Rebuild remaining blocks from today, reserving exam day. Use calendar dates to avoid daylight-saving drift.
4. Implement — 06b7ca0 covers scheduling. 6821d44 adds the offline interface.
5. Test — Five Node tests passed including leap day, duplicates, missed days and budget conservation for 180 budgets.
6. Verify — Edge headless passed. In the four-day example, changing 90 to 60 minutes left 120 unscheduled. Completing 45 minutes then skipping the remaining 15 increased the gap to 135. Restore and undo passed.
7. Package — StudyRescue.zip contains index.html, plan.js, app.js and README.md.
8. Automate — The GitHub workflow tests pushes and pull requests before packaging. Remote execution pending.

Codex used GPT-6 for requirements, implementation, tests and release preparation. Reasoning effort was not visible. No model comparison or effort settings are claimed. Keep the original chat and add real settings if available. Browser persistence across restarts, mobile layout and printing have not been tested.

# StudyRescue

When a professional loses an evening to overtime, rewriting an exam timetable wastes time and can hide an impossible workload. StudyRescue rebuilds the remaining schedule and reports exactly how much work will not fit.

Open index.html locally in Edge or Chrome. Enter one topic per line, optionally followed by | minutes. Put important topics first. Set a target date and separate weekday and weekend budgets. The exam day is reserved. The example is fictional.

Design goals
- Keep completed work when availability changes.
- Show unscheduled minutes, even after the exam.
- Keep the syllabus on the device. No accounts or network calls.

## Using the planner

Select Start fresh to clear the example. Enter your syllabus and choose Update plan. Each block lasts up to 45 minutes. Done records a completed block today. Skip rest of today moves remaining work forward. Restore today reverses the skip. Open the planner on the next day to automatically reschedule unfinished work.

Progress follows exact topic names. Updating a plan keeps matching progress. Start fresh clears the active plan. One plan is stored in local browser storage where available. Use Print / PDF for a snapshot.

## Checks

Run node --test with Node 24. For the browser check run node smoke.js followed by the quoted path to Edge or Chrome. The check uses a temporary profile. GitHub Actions runs the Node tests and packages the app.


## Demo for working professionals

The fictional cloud certification plan needs 420 minutes. Five 45-minute evenings and two 120-minute weekend sessions give 465 minutes. To demonstrate recovery, set both budgets to 60 minutes, block tomorrow using Block date and select Update plan. The gap is now 60 minutes. Complete the first 45-minute block and skip the rest of today. The gap grows to 75 minutes.

Use zero minutes on weekdays for weekend-only study. Click a blocked date to remove it, then Update plan. Calendar export includes only remaining scheduled work as transparent all-day events. The file includes topic names. Import into a separate calendar and replace it when the plan changes to avoid stale entries. Use generic labels for confidential workplace topics.

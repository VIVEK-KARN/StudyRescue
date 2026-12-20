# StudyRescue

When a student loses a study day, rewriting an exam timetable wastes time and can hide an impossible workload. StudyRescue rebuilds the remaining schedule and reports exactly how much work will not fit.

Open index.html locally in Edge or Chrome. Enter one topic per line, optionally followed by | minutes. Put important topics first. Set an exam date and daily minutes. The exam day is reserved. The example is fictional.

Design goals
- Keep completed work when availability changes.
- Show unscheduled minutes, even after the exam.
- Keep the syllabus on the device. No accounts or network calls.

## Using the planner

Select Start fresh to clear the example. Enter your syllabus and choose Update plan. Each block lasts up to 45 minutes. Done records a completed block today. Skip rest of today moves remaining work forward. Restore today reverses the skip. Open the planner on the next day to automatically reschedule unfinished work.

Progress follows exact topic names. Updating a plan keeps matching progress. Start fresh clears the active plan. One plan is stored in local browser storage where available. Use Print / PDF for a snapshot.

## Checks

Run node --test with Node 24. For the browser check run node smoke.js followed by the quoted path to Edge or Chrome. The check uses a temporary profile. GitHub Actions runs the Node tests and packages the app.

# StudyRescue

[Launch StudyRescue](https://vivek-karn.github.io/StudyRescue/) · [Codex Evidence Pack](EVIDENCE.md) · [PDF](docs/StudyRescue-Evidence.pdf)

Select **How to use** to try the SQL interview demo without changing your saved plan.

When a learner misses a session, rewriting an exam timetable wastes time and can hide an impossible workload. StudyRescue rebuilds the remaining schedule and reports exactly how much work will not fit.

Open index.html in Edge or Chrome and select **Edit study plan**. Enter one topic per line, optionally followed by | minutes. Put important topics first. Set a target date and separate weekday and weekend budgets. The exam day is reserved. Choose a sample syllabus for school, university, competitive exams, certification or independent study. Estimates are fictional.

Design goals
- Keep completed work when availability changes.
- Show unscheduled minutes, even after the exam.
- Keep the syllabus on the device. No accounts or network calls.

## Dashboard

![Example dashboard showing study progress and seven days of planned minutes](docs/dashboard.png)

[View the narrow screen example](docs/mobile.png). The chart tracks remaining scheduled minutes. Completing a session reduces the scheduled minutes and increases overall progress.

## Using the planner

Select Start fresh to clear the example. Enter your syllabus and choose Update plan. Each block lasts up to 45 minutes. Done records a completed block today. Skip rest of today moves remaining work forward. Restore today reverses the skip. Open the planner on the next day to automatically reschedule unfinished work.

Progress follows exact topic names. Updating a plan keeps matching progress. Start fresh clears the active plan. One plan is stored in local browser storage where available. Use Print / PDF for a snapshot.

## Checks

Run node --test with Node 24. For the browser check run node smoke.js followed by the quoted path to Edge or Chrome. The check uses a temporary profile. GitHub Actions runs the Node tests and packages the app.


## Demo for working professionals

Each sample plan needs 420 minutes. Five 45-minute evenings and two 120-minute weekend sessions give 465 minutes. To demonstrate recovery, set both budgets to 60 minutes, block tomorrow using Block date and select Update plan. The gap is now 60 minutes. Complete the first 45-minute block and skip the rest of today. The gap grows to 75 minutes.

Use zero minutes on weekdays for weekend-only study. Click a blocked date to remove it, then Update plan. Calendar export includes only remaining scheduled work as transparent all-day events. The file includes topic names. Import into a separate calendar and replace it when the plan changes to avoid stale entries. Use generic labels for confidential workplace topics.


## Compare recovery options

With a 60-minute gap across six available days, Preview new hours fills in 70 minutes instead of 60. Select Update plan to save. Alternatively choose Prioritize on an unfinished topic to see which other topics lose minutes. Use this order stages the new syllabus for review. The preview uses the last saved plan, so apply any other edits first.

The calculator searches for the smallest whole-minute increase shared by all active day types. It respects zero budgets, skipped days and blocked dates. It measures available time, not the probability of passing.


## Focus sessions

Start focus opens a countdown for the next block today. Keep the page open. When the timer reaches zero the app logs that block automatically. It measures timer time, so pause for breaks. Background tabs may delay completion until the browser resumes. Time studied shows the current plan total, today, the last seven days and a consecutive-day streak through today or yesterday. Focus / log opens any other block scheduled today. Pause to see whole minutes elapsed, or enter your own time from 1 minute to the block length. Save progress records the minutes and recalculates remaining work. Done marks a full block complete. Undo last session reverses the latest entry.

Only saved progress persists. Closing the timer or refreshing the page discards unsaved timer time. Calendar downloads are snapshots.

## Reading the dashboard

Select a day in Next 7 days for its topic breakdown. Spare time is available study time before the target date minus all unfinished work. A shortfall means some work will not fit. Try skipping a busy day to compare the recovery options. Restore today to reverse the skip.

[Preview the focus timer](docs/focus.png)

## Try a custom plan

Open Edit study plan and choose Custom syllabus. You can also type directly over an example. Try these three lines.

    SQL basics | 45
    SQL joins | 60
    Practice questions | 45

Set the target three days from today, both daily budgets to 60 minutes and no blocked dates. Select Update plan. Starting with no previous sessions, you have 180 minutes for 150 minutes of study. Skip today and the 30 minutes of spare time become a 30-minute shortfall. Preview new hours suggests 75 minutes on each remaining day. Restore today to undo the skip.

## Personalize the dashboard

Choose Customize layout. Drag the grip or use the arrow buttons to reorder overview cards and charts within their groups. The grip also accepts keyboard arrows. Swap columns changes which group appears first. Reset layout restores the original order. Done hides the controls. This browser stores the layout separately from study progress.

Move the pointer over the scene to shift the background. Pause motion stops the decorative movement. The app also respects system reduced-motion preferences.

## Reminders

Open Reminders and choose a local start time. Download the ICS file and import it into a separate calendar. Each scheduled day has one timed event containing the remaining topics and a display alarm at the start. Some calendars ignore imported alarms. Check the first event and enable calendar notifications. StudyRescue itself does not send background pushes, track attendance or sync calendar changes. Replace old events after rescheduling. The all-day export remains available without alerts.

For work outside the timer, use Done or Save progress in the same browser. The planner recalculates automatically from the saved minutes.

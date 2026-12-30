# StudyRescue

[Launch StudyRescue](https://studyrescue.web.app/) · [Codex Evidence Pack](EVIDENCE.md) · [PDF](docs/StudyRescue-Evidence.pdf)

[Watch the 90-second walkthrough](https://studyrescue.web.app/docs/StudyRescue-Demo.mp4?v=tour3) · [Try the three-minute feedback exercise](https://studyrescue.web.app/feedback.html)

Choose **More → Watch demo** to play the walkthrough in the app. Use the chapter buttons or expand **Read the walkthrough**. Recovery starts at 0:06, Split Study at 0:31, the simulated device handoff at 0:42 and reports at 1:08. The lesson player and Google account use sample data. Video playback needs internet access on the hosted site.

Enter a topic and press **Search** to see Google results on the dashboard from [50 educational sites](https://studyrescue.web.app/docs/study-sites.html). SafeSearch is enabled. The free Google widget loads on demand and can show advertising. Google receives your submitted query. Linked sites may require registration or offer paid extras. Use **Wikipedia** to request a separate summary or **Full web ↗** to open unrestricted Google search in a new tab. Select **Search my studies** or press Ctrl/Cmd + K. Search topics, notes, bookmarks, study sessions and actions locally. Google opens a separate tab. YouTube shows lessons on the dashboard.

### Sign-in is optional

StudyRescue starts in guest mode on a new browser. Under **Sync devices**, **Continue as Guest** returns to the dashboard without signing in or uploading your plan. Clearing site data can erase local progress. Use **Advanced options → Offline transfer and recovery** for a backup. **Continue with Google** enables automatic cloud sync with the same account on other devices. No Firebase account is needed by learners.

### Moving from guest to Google

On your own device, open **Sync devices → Continue with Google** in the browser you used as a guest. Confirm the import and wait for **Cloud saved**. Guest notes, links and available video records transfer with the plan. A later sign-in skips previously imported revisions. Local appearance and browser preferences stay on the device. Google sign-in is optional.

For independent histories with matching settings, distinct timestamped study sessions can combine. Incompatible plans, ambiguous histories or running timers may require choosing a plan. Review the summaries first. Differing notes remain available as separate versions. The latest timestamp wins for video position. The existing 28-day retention policy still applies to video records.

**Advanced options → Download guest backup** exports the latest local migration snapshot as private JSON for reference. This includes library data and is separate from the plan-only restore format. Keep it private. If a save fails, check connectivity and available storage, then choose **Retry save**. Keep the original browser data until you verify the result on your other device.

### Your dashboard

Start focus or open Split Study directly on the galaxy panel. New learners can choose Create my plan to start with a blank syllabus. Swipe through the cards on a phone to resume a lesson, see unfinished work and check the deadline. More contains the tour, walkthrough, reminders, history, scenario planner and print options.

The bell shows in-app notices while you use StudyRescue. Read status stays on this browser. Open your avatar to manage sync, themes and sign-out. Disconnecting keeps the plan on this device.

### Weekly report and streak calendar

Open **Weekly report** below the daily briefing or inside Analytics. The week starts Monday. A partial week is compared with the same weekdays last week. Select a day for its sessions or browse earlier weeks. The report uses the study log, including manually recorded minutes. The **Streak calendar** groups the same log by local calendar day. Pick a date to see the breakdown. Returning learners see their last session below the greeting.

### Reading and the floating timer

Choose **Reading mode** in Study library or the focus workspace. Adjust text size or switch between Paper and Night. Reading does not edit the original note. Choose **Minimize** on a focus session to keep the countdown and Pause or Resume controls in StudyRescue while you browse. Press the countdown to return. It cannot float over other apps.

### Completion alarm

Choose **Test & enable** in a focus session to hear three short pulses and enable completion audio on this browser. Choose **Alarm on** to turn it off. The setting is separate from background sounds. Focus expiry records the planned minutes, displays a completion message and adds a notice for today. The five-minute Pomodoro break also sounds if enabled and the break panel stays open. Browser suspension, autoplay restrictions or a muted device can prevent sound. Focus time recovers on return. For study start reminders, use **More → Reminders** and import the calendar file.

### Lock screen and background alerts

During focus, expand **Lock screen & background alerts**. The finish time follows the countdown. Enable notifications to send a test notification on supported devices. The alert contains no topic or account information. Your browser and operating system decide whether it makes sound. The audio clock can play the enabled alarm while JavaScript timers are throttled, provided audio continues running.

A suspended or closed browser cannot reliably wake a phone. For an independent reminder, choose **Save end alert to calendar**, open the .ics file with your calendar, save it and check for a notification at the event start. The one-minute event begins at the focus deadline. Calendar apps may ignore imported reminders. For a stronger audible alarm, set Clock to the displayed finish time. If you pause or stop, remove or update external alerts manually. No push server or paid service is used.

### Study modes and daily briefing

Your briefing uses the current plan, logged minutes and upcoming recall checks. The ring measures today's logged minutes against logged plus scheduled minutes for today. Tap it to open Analytics, then select a weekday for its session breakdown. A shortfall takes priority over review prompts. The briefing runs locally.

- Select **Split Study** beside Learning Hub or above a video, or choose **Split study** during focus to select a featured or saved lesson, or paste a link. From a Hub video, the focus button uses your current or next scheduled topic. Notes belong to that topic. Video playback and the timer have separate pause controls. Minimize, Zen and Exit split unload the player.
- **Zen mode** keeps the timer and topic visible. Exit Zen before logging partial minutes.
- Swipe through lessons or use the arrow buttons. Progress bars appear when YouTube has reported a duration and playback position.
- Open **Settings**, choose Midnight Galaxy, Emerald, Ocean Blue or Rose Gold, then **Save settings**. Preferences are local to each browser. Pause motion or use your device’s reduced-motion preference to limit animation.

### Learning Hub

Select **Learning Hub** below search to filter 17 handpicked lessons by title, subject or channel. Filtering uses the bundled list and makes zero YouTube search calls. Thumbnails and playback require internet access. Live YouTube search reuses up to 30 recent results pages for an hour in the current tab. Unavailable, empty or quota-limited searches fall back to the local collection.

Choose **+ Watch later** to save a lesson. **Continue watching** resumes from a recent playback position when the embedded player reports it. When signed out, these lists stay in your browser. To move between devices, use **Sync devices** with the same Google account on both. New guest sign-ins import available videos automatically. Existing signed-in sessions may still see **Import local videos** for earlier guest saves.

Pause the lesson online and wait for **Cloud saved**. Open **Learning Hub → Continue watching** on the other device, select the lesson and press Play. The laptop can be off after confirmation. Playback may start near the saved second. Use one player at a time. An offline or abruptly closed tab can leave the other device with an earlier position.

The signed-in library stores video IDs, titles, channels, saved flags and playback seconds in the same owner-only Firestore document as notes. Records expire after 28 days without an update to that record. Playback samples locally every five seconds, with periodic cloud checkpoints and a flush on pause. Existing Firebase free quotas apply. Selecting another shelf closes the player. Playback alone never credits study time.

### Watch a lesson

Enter a topic such as “fractions” and choose **YouTube**. Select a result and press Play. Close stops the embedded player. Paste a YouTube watch, short, live or share link to skip search. For a running timer, minimize it before searching.

Search sends your query to the YouTube Data API and loads thumbnails from YouTube. Playback uses YouTube’s privacy-enhanced embed. Videos may have ads, sign-in or playback restrictions. See [YouTube Terms](https://www.youtube.com/t/terms) and [Google Privacy](https://policies.google.com/privacy). Search uses a shared [daily quota](https://developers.google.com/youtube/v3/getting-started). The public browser key is restricted to the YouTube Data API and approved StudyRescue hosts. Other deployments need their own key. Direct links skip the search quota but still require online playback.

Select **How to use** to try the SQL interview demo without changing your saved plan.

When a learner misses a session, rewriting an exam timetable wastes time and can hide an impossible workload. StudyRescue rebuilds the remaining schedule and reports exactly how much work will not fit.

Open index.html in Edge or Chrome and select **Edit study plan**. Enter one topic per line, optionally followed by | minutes. Put important topics first. Set a target date and separate weekday and weekend budgets. The exam day is reserved. Choose a sample syllabus for school, university, competitive exams, certification or independent study. Estimates are fictional.

Design goals
- Keep completed work when availability changes.
- Show unscheduled minutes, even after the exam.
- Keep the syllabus in this browser by default. Device pairing is opt-in and requires a network connection.

## Dashboard

![Galaxy dashboard with daily focus, weekly minutes and current streak](docs/dashboard.png)

[View the narrow screen example](docs/mobile.png). Weekly report shows logged minutes since Monday. Streak calendar shows recent active days. Select either card for details.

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

Start focus opens a countdown for the next block today. The timer stores its deadline in this browser. When the timer reaches zero the app logs that block automatically. It measures timer time, so pause for breaks. Background tabs may delay completion until the browser resumes. Time studied shows the current plan total, today, the last seven days and a consecutive-day streak through today or yesterday. Focus / log opens any other block scheduled today. Pause to see whole minutes elapsed, or enter your own time from 1 minute to the block length. Save progress records the minutes and recalculates remaining work. Done marks a full block complete. Undo last session reverses the latest entry.

Refreshing or reopening the app in the same browser restores a running or paused timer. Closing the timer intentionally discards it. Returning after expiry credits at most the original block to its start day. Timer time includes unattended time, so pause for breaks or undo an incorrect entry. Calendar downloads are snapshots.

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

## Study tools

- Rescue plan previews a priority order with a day-by-day breakdown, exact shortfall and deferred topics. Only Apply priority order changes the plan.
- Revision uses four in-app recall checks. Medium ratings on time give days 1, 3, 7 and 14. Hard halves the next gap (rounded, minimum one day). Easy increases it by half. Blocked and zero-budget days roll forward. Review prompts are separate from study minutes and calendar notifications.
- Analytics compares the last two seven-day periods, shows 28 days of activity, breaks down actual and estimated study by topic and groups timestamped entries by local finish time.
- Install app shows setup steps and offline readiness on the live site. Open online first. Install and start a timer in the same browser or installed copy you plan to use. Device storage is local and clearing site data removes it. There is no cloud sync or background push service.

## Extended checks

Run node --test, then node smoke.js with the Edge executable path. For reload and offline checks run node browser-check.cjs with that same path and Playwright available to Node. The script serves the app on loopback and checks desktop plus two touch-emulated widths in isolated profiles.

## Navigation and personalization

Use the sidebar on laptops or the bottom bar on phones. Start tour introduces the example, and Settings lets you replay it, choose an avatar, set a local nickname or select Light, Midnight or the system appearance.

- Calendar shows planned topic colours, completed dates, unfinished days from previously saved schedules and the target. Select a date, then drag a block or choose a destination and Move. Pinned work reserves time before flexible blocks. Unpin to return the block to automatic scheduling.
- Focus offers a timed block or a Pomodoro of up to 25 minutes followed by a five-minute break. Choose optional synthesized rain, ocean or soft keys. Audio is off by default. Full screen expands to the browser window where system fullscreen is unavailable.
- Awards calculates streaks, daily records and Monday-to-Sunday challenges from the active plan. Statistics reflect recorded minutes only.
- Browser verification uses Playwright to control Edge, including a fallback for browsers returning empty command-line output.

[Midnight dashboard](docs/night-1366.png) · [Phone calendar](docs/month-390.png)

## Continue on a second device

1. Open StudyRescue on both devices. Use one tab on each device. On the device with the plan, choose **Sync devices → Advanced options → Create pairing code**. This also works from an active timer.
2. Scan the QR with the other device or paste the private code into **Sync devices** on the second device. Choose **Connect**. Check the two summaries, then **Use other device** to adopt the original plan.
3. Wait for **Synced** on both devices. You can close the first device and continue on the second. Reopen both online when switching back. No server stores the plan for later retrieval.
4. Use **Disconnect & forget** on both devices to end pairing. Create a new code if the old one was exposed. Never post the code or QR. Anyone with the code can access and modify the plan while connected.

Paired browsers transfer the active plan, logs, revision history, calendar pins and timer deadline. Keep device clocks accurate. The settings avatar, appearance and dashboard layout remain local. A timer counts elapsed time and cannot verify attention. Only one device should edit at a time. When offline versions diverge, choose a version to keep on both devices. The app keeps one previous copy locally, not a merge history. Export a private backup before making important changes.

**Privacy and limits.** The free [PeerJS](https://peerjs.com/) service coordinates direct connections and sees network metadata. The plan is encrypted with Web Crypto AES-GCM before transport. The pairing secret and study state are stored in local browser storage, so use trusted devices. Public networks, firewalls and relay availability can prevent connection. For offline handoff use **Offline transfer and recovery**. Exported JSON contains unencrypted private study data. No subscription, cloud database or paid API is required.

The vendor directory contains PeerJS 1.5.5 and QR Code Generator 1.4.4 with MIT notices. The app loads them on demand. Run node sync-check.cjs with an Edge executable path to exercise two isolated browser profiles with synthetic data. This test contacts the signaling service.

## Study tools and handoff

Use **Quick actions** or Ctrl/Cmd + K to search. Try **What if?** to preview weekday and weekend time budgets without editing the plan. Analytics compares the last seven days with the prior seven. Settings includes six additional palettes.

Start a timer and open **Study workspace** for topic notes and an optional YouTube embed. Signed-in notes follow the topic name across your synced browsers. Guest notes stay local. Loading a video connects to YouTube. Some videos or local file previews restrict embeds. Minimize to browse the dashboard, then tap the floating timer to return. Pause before taking a break.

The web app is registered. Automatic cloud handoff requires the site owner to complete the [free Spark setup](docs/free-sync.md). Direct pairing remains available. Never rely on unsent offline edits being available on a second device.

## Library, identity and connected browsers

Open **Study library** to select a topic, write a note and save HTTPS bookmarks. Focus → Study workspace edits the same note and can save the lesson URL. Before switching devices, wait for **Cloud saved**. Edits are written locally and cloud updates are batched after a typing pause. Conflicting edits preserve a separate copy under the topic. For sessions connected before automatic migration, **Import local notes & links** remains available for earlier guest material. Saved resources survive plan resets and are separate from the plan-only file export and direct pairing.

**History** searches completed sessions by topic, grouped by study day with local finish times where available. Undo removes a session from the log. Settings lets you override your Google name and picture. Under **Sync devices**, rename this browser or disconnect a different registered browser. This is an app-level request honored on reconnection. It cannot wipe a local plan or cached data, revoke Google authorization or keep someone with account access from signing in again. Offline sign-out can leave a stale entry in this list.

Refresh all copies of the website after upgrading. Use one tab per device. The app uses the existing Firestore document and a 350,000-character library budget within the shared payload limit. Spark quotas still apply. When storage or quota is exhausted, keep a local copy and check the cloud status before switching.

For testing, run node --test and run browser-check.cjs and library-check.cjs using Node with Playwright and the browser executable path as the first argument. The library test substitutes local Google and Firestore responses.

### Automatic updates

Open the hosted app online once to get the updater. The app checks on startup, return to the foreground, reconnection and every five minutes while visible. Nearby checks are combined. A new release downloads in the background and replaces the page when idle. Close open dialogs and videos and finish your active timer to allow the switch. Offline devices keep their last complete version until connectivity returns. A static file preview does not receive updates.

For a release, run `node release.cjs` followed by `node --test` and commit the generated index.html and sw.js together with your edits. Add new offline files to the list in release.cjs. The release test checks for stale generated files. With Playwright available, run `node update-check.cjs /path/to/browser` for an isolated upgrade test.

### Firebase Hosting

The production address is https://studyrescue.web.app/. Use the same Google account under **Sync devices** to load existing cloud data. If prompted to choose a copy, review both and select the cloud copy to restore an existing saved plan. Local-only data, sign-in sessions and appearance settings are specific to the browser and origin.

After preparing the release, run `node hosting.cjs` and `firebase deploy --only hosting:studyrescue --project studyrescue` with the authorized Firebase CLI. Only the staged public files are deployed. GitHub stores source and runs checks. Pushing source alone does not publish a Firebase release. After deployment, client updates are automatic. Keep the project on Spark and monitor the shared hosting and database quotas.

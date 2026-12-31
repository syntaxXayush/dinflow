<p align="center">
  <img src="art/dinflow.svg" width="100%" alt="Dinflow — Four check-ins. One day at a time. Pip, a pink mini robot with tall ears and a silver visor." />
</p>

<p align="center">
  <a href="https://syntaxxayush.github.io/dinflow/"><b>Open Dinflow ↗</b></a> &nbsp; · &nbsp;
  <a href="#life-on-your-phone"><b>Life tools</b></a> &nbsp; · &nbsp;
  <a href="#meet-pip"><b>Meet Pip</b></a> &nbsp; · &nbsp;
  <a href="#review-your-week"><b>Weekly review</b></a> &nbsp; · &nbsp;
  <a href="#run-locally"><b>Run locally</b></a> &nbsp; · &nbsp;
  <a href="#install-on-iphone"><b>Install on iPhone</b></a> &nbsp; · &nbsp;
  <a href="#inside-the-app"><b>Inside the app</b></a>
</p>

## Dinflow 4.0

**Dinflow is an offline-first daily planner for workouts, movement, meals and coding.** Check off a habit, review your week or plan your monthly budget. The GitHub Pages version works without an account or API key. An [optional server](HOSTING.md) adds GitHub sign-in, manual backup sync and AI suggestions.

On your phone, the bottom bar switches between Today and the four habits. Tap the wallet at the top for Money, or the person icon for Profile. Use **Quick log** to enter steps, a run and several check-ins at once. Tap a card to open its tools, or use the circle to mark it complete.

Choose **Set up my day** to tell Pip your name, fitness goal, step target, diet and savings goal. You can skip setup and come back to it in Profile.

<p align="center">
  <img src="art/desktop.webp" width="72%" alt="Desktop dashboard showing the four habit cards and weekly review side by side">
  <img src="art/mobile.webp" width="24%" alt="Phone dashboard with a bottom navigation bar and the four check-ins">
</p>

### A closer look on mobile

<p align="center">
  <img src="art/training.webp" width="23%" alt="Training shows the next exercise, selected session length and rest timer">
  <img src="art/kitchen.webp" width="23%" alt="Kitchen with today's recipe, a swap button and ingredient search">
  <img src="art/practice.webp" width="23%" alt="Code practice with today's solves, minutes and a weekly total">
  <img src="art/money.webp" width="23%" alt="Monthly budget with remaining cash and an Add cost shortcut">
</p>

- **Training** keeps a record of the exercises in each session. Finish both movements in a quick workout and history shows **2/2**. For older logs with no saved plan, history shows how many you completed. Shorter sessions favour exercises you’ve done less recently in the same rotation.
- **Kitchen** lets you swap today’s dish without opening the weekly menu. The new choice repeats on that weekday for your selected diet.
- **Code practice and Money** keep unsaved notes, minutes, problem titles and costs in the current tab. Switch screens or reload to resume. Save or choose **Discard** to clear a draft. Practice and solve drafts expire when the local day changes. If session storage is unavailable, drafts only last until reload. Backups exclude drafts.

## Life on your phone

<p align="center">
  <img src="art/moments.webp" width="29%" alt="Write a thought, select a mood and add a photo">
  <img src="art/journey.webp" width="29%" alt="A private map with controls to add a place or record a walk">
  <img src="art/wrapped.webp" width="29%" alt="Pip presenting a monthly story in five cards">
</p>

Open **Today** and choose a tool below Pip. Tap the date to jump to any saved day, or choose the arrows to go back and forward. No paid membership, map token or installation package is required.

| Tool | What you can do |
| --- | --- |
| **Moments** | Save one thought a day with a mood and optional photo. Revisit an entry on the Memory Wall, edit it or share its saved text and date. Photos are resized to a maximum of 720 px and stored as JPEGs. Save before closing or refreshing. |
| **Journey** | Add places with arrival and departure times, optionally pin your current location, or record a walk. Review the last 30 days with visits and choose any older day by date. Split overnight visits at midnight. |
| **Health** | Import one day from a Shortcut, a small JSON file or pasted digits. Preview before saving. Copy steps to Move only if you want to replace the planner’s step count. |
| **Wrapped** | Flip through five monthly cards with check-ins, steps, runs, practice, places and memories. Step totals use the imported value for each day when present, otherwise Move. |

### Using Journey

**Track walk** requests location on demand. Keep the screen on and Dinflow visible. Leaving Journey or hiding the app ends recording. Each accepted GPS point is saved locally, up to 1,500 per walk. Low-accuracy fixes and small changes are filtered, so distance and end time are estimates. Tracking needs a secure origin such as HTTPS. You can also add a named place without GPS.

The private map plots your recorded paths without contacting a map service. Drag to pan, zoom with +/−, tap a timeline entry to centre a pin, or choose **Fit day**. Tap **Replay** to animate a path when motion is enabled. **Show streets** requests visible tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright) and reveals the approximate map area and IP address to the tile provider. This layer needs internet and is excluded from the offline app cache. Follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) when hosting your own copy.

### Importing Apple Health steps with an iPhone Shortcut

1. Sync the watch in NoiseFit. Check that NoiseFit appears in **Health → Steps → Data Sources & Access**.
2. In Shortcuts, create **Sync Dinflow**. Add **Find Health Samples** for **Steps** with **Start Date is today** and **Source is NoiseFit**. Leave the limit off. Grant read access only as needed.
3. Use **Get Details of Health Samples** for **Value**, then **Calculate Statistics → Sum**. Use **Copy to Clipboard** and tap **Dinflow → Health → Paste from Shortcut**. If the button is unavailable, paste the digits into the field. Check the selected day and preview the total before saving.
4. Compare against NoiseFit. A source-specific sum can differ from Apple’s combined daily total. If the data is missing or differs unexpectedly, type the daily total you trust. Avoid adding the phone and watch counts together.

For optional fields, paste JSON or open a UTF-8 text or JSON file up to 8 KiB. The local date defaults to the selected day. Any subset of the five numeric fields is accepted. Sleep is in hours, heart rate is in beats per minute and energy is in active kilocalories.

```json
{"date":"2026-12-29","steps":6500,"kcal":310,"bpm":72,"sleep":7.5,"workouts":1}
```

Repeat imports replace matching fields and keep omitted ones. This is a user-initiated transfer. Dinflow has no direct access to Apple Health or NoiseFit and never reads the clipboard in the background.

### Back up both parts

- **Profile → Export backup** saves planner data, including steps you explicitly copied to Move.
- **Life backups & privacy → Export Life**, below any Life tool, saves the separate IndexedDB records. This includes your journal, photos, health imports and GPS points. They are excluded from the optional hosted planner sync and AI suggestions.
- Keep both files private. They are plain text. Browser data may be cleared or evicted. Export before switching devices or browsers and restore the matching files separately. Deleting a Life import leaves any copy in Move intact.

## My guide

After setup or your first check-in, open **My guide** on Today. Pip suggests one next action based on your preferences, time of day and logs. Pip recognises a saved solve even when you haven’t logged any minutes. You decide when to tick Dev. Local recommendations also work offline.

Tap **Weekly challenge** to choose three active days, all four habits or twelve check-ins. Each check-in earns 10 XP. Badges reflect your history, including corrections. The challenge runs Monday through Sunday. Weekly review shows a rolling seven days.

## Meet Pip

Tap Pip for a tip. Open **Pip · Lv** on Today to pick a look. Each habit unlocks its matching outfit the first time you tick it. Every four check-ins adds a level. Seven unlock the night sky. Editing your history updates your rewards, so ticking the same habit twice never earns extra credit. Complete all four today to see the gold star.

<table>
  <tr>
    <td align="center" width="25%"><img src="art/power.webp" width="148" alt="Pip lifting purple dumbbells"><br><b>Power</b> · Gym</td>
    <td align="center" width="25%"><img src="art/sprint.webp" width="148" alt="Pip running in blue trainers"><br><b>Sprint</b> · Move</td>
    <td align="center" width="25%"><img src="art/chef.webp" width="148" alt="Pip holding a warm bowl"><br><b>Chef</b> · Food</td>
    <td align="center" width="25%"><img src="art/hacker.webp" width="148" alt="Pip at a laptop wearing headphones"><br><b>Hacker</b> · Dev</td>
  </tr>
</table>

| Check-in | Try it today |
| --- | --- |
| **Gym** | Choose a quick, goal-based or full session. Scrub through exercises, switch to half speed and use a rest timer. |
| **Move** | Enter steps or estimate them with **Count a walk** on a supported phone. Switch the seven-day graph between steps and kilometres. Tap a bar to edit a day. |
| **Food** | Search by ingredient or choose a dish for each weekday. Vegetarian and non-vegetarian plans are saved independently. |
| **Dev** | Log solves, practice time and notes. Connect public GitHub events. Tick Dev separately to count the day toward your streak. |

### Phone tools

- **Move → Count a walk** asks for motion access when you press Start. Keep the app visible. Pause and review the estimate before adding it to your daily total. Closing the sheet discards the unsaved walk. Raw motion samples stay on your phone.
- **Profile → Daily reminder** offers an in-app or browser reminder while the app is running. To receive reminders with the app closed, download the daily calendar event and import it once. Your calendar controls those alerts.

### Coding activity

In **Dev → GitHub activity**, enter a username to load up to 100 [recent public events](https://docs.github.com/en/rest/activity/events) from GitHub. The feed includes pushes, pull requests and reviews. It can lag and does not represent the full contribution graph. The browser contacts GitHub only when you connect this feature. Disconnect in Settings.

If you already save LeetCode solutions to a public repository under that username, enter the repository name to highlight its pushes. Record exact problems separately in **LeetCode**. A push may include more than one solution.

## Review your week

Open **Today → Weekly review** to see the last seven days of Gym, Move, Food and Dev check-ins, plus your total steps and running distance. Swipe sideways or use the arrows to browse all 14 weeks. Each column represents one day.

Missed a check-in? Select the day, tick the habits you completed, adjust steps or kilometres and choose **Save day**. Recording steps or a run leaves the Move tick up to you. **Cancel** discards your edits. Expand **14-week activity charts** for streaks and the longer view.

<img align="right" src="art/money.svg" width="102" alt="Pip with a rupee badge">

### A budget alongside your habits

Enter your monthly take-home pay in **Profile**. In **Money**, add a ₹20 metro fare and a ₹50 bike ride for 22 workdays. Dinflow totals **₹1,540** in monthly commuting costs and shows what's left alongside a 50/30/20 reference budget. Select a category to see its share of costs. Set a monthly savings goal to compare with your projected surplus. Use **Undo** to restore an expense just removed.

<br clear="right">

## Appearance and accessibility

Choose a light or dark theme in Profile or use the sun and moon button. Dinflow keeps the theme and motion preferences on this device.

Pip floats above the dashboard and leans towards your cursor. The navigation highlight slides between tabs, cards appear in sequence and a burst of confetti marks a completed goal. Use the pause button in the header to turn off motion. With **Reduce Motion** on, the app skips movement automatically. The illustrations in this README also respect your device’s motion preference.

## Run locally

No package installation or API keys needed. With Git and Python 3 installed, run

```sh
git clone https://github.com/syntaxXayush/dinflow.git
cd dinflow
python -m http.server 5173 --bind 127.0.0.1
```

Open [localhost:5173](http://localhost:5173). On Windows you can substitute `py` for `python`.

## Install on Android

Open [Dinflow](https://syntaxxayush.github.io/dinflow/) in Chrome, open the menu and choose **Add to Home screen**. Choose **Install** if offered. Open the app online and wait for **Offline ready**.

## Install on iPhone

1. For your own deployment, enable **Settings → Pages → Deploy from a branch → main → / (root)** on GitHub.
2. Once deployed, open the [Dinflow Pages address](https://syntaxxayush.github.io/dinflow/) or your own HTTPS URL in Safari.
3. Choose **Share → Add to Home Screen**, enable **Open as Web App** if shown, then tap **Add**.
4. Launch from the icon while online once so the app can cache its files.

**Your planner saves in this browser by default.** Use **Profile → Export backup** before changing browsers, moving devices or clearing site data. Only import your own trusted backup. It includes personal and financial information in plain text.

### Before restoring a backup

Dinflow checks the file before asking to replace your data. If the browser can’t read an existing save, open **Profile → Export backup** to keep a copy of the original. If you see a warning that another tab saved changes, reload the older tab before editing again.

### Updating an installed app

After a release, open Dinflow online. Save unfinished forms and tap **Update now** if offered. Reopen any other tabs before editing. Wait for **Offline ready** before going offline. On Pages, move data between devices by exporting and importing a backup. Theme, animation, reminder and public GitHub settings stay on the original device.

## Inside the app

| File | What it does |
| --- | --- |
| [life.js](life.js) and [life-store.js](life-store.js) | Validate local records, calculate monthly totals and store dated records separately in IndexedDB. |
| [life-view.js](life-view.js), [memories.js](memories.js) and [life-map.js](life-map.js) | Render the four Life screens, handle image resizing and draw routes. |
| [app.js](app.js) | Renders the planner, records check-ins and handles tips and celebrations. |
| [screens.js](screens.js) | Builds habit cards, weekly review, the four habit tools, Money and Profile. |
| [highlights.js](highlights.js) and [highlights.css](highlights.css) | Show the next exercise, dish of the day, step target, coding totals and budget shortcuts. |
| [catalog.js](catalog.js) | Defines the training schedule, exercise IDs and recipes. Keep IDs stable for saved sessions. |
| [drafts.js](drafts.js) | Restores unfinished forms and clears drafts after submission, discard or backup restore. |
| [studio.js](studio.js) and [studio.css](studio.css) | Render the wardrobe, setup sheet, calendar, meal planner and interactive charts. |
| [coach.js](coach.js) and [daily.js](daily.js) | Choose the next habit, calculate rewards and adjust workout length. |
| [connect.js](connect.js) | Handles phone motion, reminders, coding logs and public events. |
| [server.cjs](server.cjs) and [account.js](account.js) | Provide the [optional private host](HOSTING.md) and manual sync controls. |
| [journey.js](journey.js) | Calculates levels, menu selections, spending categories and remaining rest time. |
| [training.js](training.js) | Drives the exercise diagrams, session history and rest timer. |
| [planner.js](planner.js) | Matches ingredients, chooses greetings and totals expenses to the paise. |
| [activity.js](activity.js) | Calculates weekly totals and streaks and applies edits to a single local date. |
| [pip.js](pip.js) and [pip.css](pip.css) | Compose the same robot, badges and orbit for the planner and README. |
| [motion.js](motion.js) | Runs spring entrances, check-in effects, transitions and pause controls. |
| [storage.js](storage.js) | Validates backups and checks for changes from other tabs before saving. |
| [style.css](style.css) | Sets the responsive layout, section colors and motion preferences. |
| [sw.js](sw.js) | Caches the app for offline use. Bump the cache version when changing app assets. |

The app uses CSS and the Web Animations API with timing inspired by [Motion’s springs](https://motion.dev/docs/spring) and [staggered animations](https://motion.dev/docs/stagger). All runtime assets ship with the app.

### Development checks

Run these commands from the repository root with Node.js 22.13 or later.

```sh
node --test
node render-art.cjs --check
```

After editing Pip’s scene, run `node render-art.cjs` to regenerate the six self-contained illustrations. The app loads `pip.webp` and `poses.webp`. The four outfit images in `art/` are exported separately for GitHub. The README uses a PNG copy in `art/pip.png` so SVG renderers can display the robot without external requests.

For the optional browser checks, install Playwright locally. The tests start their own loopback server, use temporary browser contexts and check navigation, motion controls, check-ins, workout history, meal swaps, form drafts and offline reloads in Chromium at 1280, 390 and 320 pixels and WebKit at 390 pixels. These are simulated viewports. For a release, also test installation, updates and offline use on a physical phone.

```sh
npm install --no-save --no-package-lock playwright@1.58.2
npx playwright install chromium webkit
node browser-check.cjs
```

The locally bundled [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) typeface is distributed under the [SIL Open Font License](OFL.txt). The dashboard uses locally cached WebP art and makes no font or illustration requests to third-party services.

<details>
<summary><b>What is manual in this version?</b></summary>

Step counting is an estimate while the device is active. Health imports are manual and there is no direct LeetCode account sync. Gym and Dev check-ins are manual. The kitchen helper matches ingredients to local recipes. Protein estimates are illustrative. The budget is a planning aid. Dish photos are AI-generated illustrations. Exercise diagrams are simplified movement references. The timer runs in the current browser session and checks the deadline when the tab resumes. It does not send background alarms.

</details>

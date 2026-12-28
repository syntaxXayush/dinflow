<p align="center">
  <img src="art/dinflow.svg" width="100%" alt="Dinflow — Four check-ins. One day at a time. Pip, a pink mini robot with tall ears and a silver visor." />
</p>

<p align="center">
  <a href="https://syntaxxayush.github.io/dinflow/"><b>Open Dinflow ↗</b></a> &nbsp; · &nbsp;
  <a href="#meet-pip"><b>Meet Pip</b></a> &nbsp; · &nbsp;
  <a href="#review-your-week"><b>Weekly review</b></a> &nbsp; · &nbsp;
  <a href="#run-locally"><b>Run locally</b></a> &nbsp; · &nbsp;
  <a href="#install-on-iphone"><b>Install on iPhone</b></a> &nbsp; · &nbsp;
  <a href="#inside-the-app"><b>Inside the app</b></a>
</p>

## Dinflow 2.0

**Dinflow is an offline-first daily planner for workouts, movement, meals and coding.** Check off a habit, review your week or plan your monthly budget. Everything runs in your browser, with no account or API key.

On your phone, the bottom bar switches between Today and the four habits. Tap the wallet at the top for Money, or the person icon for Profile. Use **Quick log** to enter steps, a run and several check-ins at once. Tap a card to open its tools, or use the circle to mark it complete.

Choose **Set up my day** to tell Pip your name, fitness goal, step target, diet and savings goal. You can skip setup and come back to it in Profile.

<p align="center">
  <img src="art/desktop.webp" width="72%" alt="Desktop dashboard showing the four habit cards and weekly review side by side">
  <img src="art/mobile.webp" width="24%" alt="Phone dashboard with a bottom navigation bar and the four check-ins">
</p>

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
| **Gym** | Tap play beside an exercise. Drag through the movement, log exercises and start a 30–120 second rest timer. See your last seven logged sessions. |
| **Move** | Track daily steps and run distance. Switch the seven-day graph between steps and kilometres. Tap a bar to edit a day. |
| **Food** | Search by ingredient or choose a dish for each weekday. Vegetarian and non-vegetarian plans are saved independently. |
| **Dev** | Log a daily note and time spent coding. Select a square on the 14-week calendar to see minutes and notes. Tick Dev to count the day toward your streak. |

## Review your week

Open **Today → Weekly review** to see the last seven days of Gym, Move, Food and Dev check-ins, plus your total steps and running distance. Swipe sideways or use the arrows to browse all 14 weeks. Each column represents one day.

Missed a check-in? Select the day, tick the habits you completed, adjust steps or kilometres and choose **Save day**. Recording steps or a run leaves the Move tick up to you. **Cancel** discards your edits. Expand **14-week activity charts** for streaks and the longer view.

<img align="right" src="art/money.svg" width="102" alt="Pip with a rupee badge">

### A budget alongside your habits

Enter your monthly take-home pay in **Profile**. In **Money**, add a ₹20 metro fare and a ₹50 bike ride for 22 workdays. Dinflow totals **₹1,540** in monthly commuting costs and shows what's left alongside a 50/30/20 reference budget. Select a category to see its share of costs. Set a monthly savings goal to compare with your projected surplus. Use **Undo** to restore an expense just removed.

<br clear="right">

## Appearance and accessibility

Choose a light or dark theme in Profile or use the sun and moon button. Dinflow keeps the theme and motion preferences on this device.

Pip floats above the dashboard, cards appear in sequence, and a burst of confetti marks a completed goal. Use the pause button in the header to turn off motion. With **Reduce Motion** on, the app skips movement automatically. The illustrations in this README also respect your device’s motion preference.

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

**Your data stays in this browser.** Use **Profile → Export backup** before changing browsers, moving devices or clearing site data. Only import your own trusted backup. It includes personal and financial information in plain text.

### Before restoring a backup

Dinflow checks the file before asking to replace your data. If the browser can’t read an existing save, open **Profile → Export backup** to keep a copy of the original. If you see a warning that another tab saved changes, reload the older tab before editing again.

### Updating an installed app

After a release, open Dinflow online. Save unfinished forms and tap **Update now** if offered. Reopen any other tabs before editing. Wait for **Offline ready** before going offline. Switching devices or browsers requires exporting and importing a backup. Theme and animation settings stay on the original device.

## Inside the app

| File | What it does |
| --- | --- |
| [app.js](app.js) | Renders the planner, records check-ins and handles tips and celebrations. |
| [screens.js](screens.js) | Builds habit cards, weekly review, the four habit tools, Money and Profile. |
| [studio.js](studio.js) and [studio.css](studio.css) | Render the wardrobe, setup sheet, calendar, meal planner and interactive charts. |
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

Run these commands from the repository root with Node.js 22.

```sh
node --test
node render-art.cjs --check
```

After editing Pip’s scene, run `node render-art.cjs` to regenerate the six self-contained illustrations. The app loads `pip.webp` and `poses.webp`. The four outfit images in `art/` are exported separately for GitHub. The README uses a PNG copy in `art/pip.png` so SVG renderers can display the robot without external requests.

For the optional browser checks, install Playwright locally. The tests start their own loopback server, use temporary browser contexts and check navigation, motion controls, check-ins and offline reloads in Chromium at 1280, 390 and 320 pixels and WebKit at 390 pixels. These are simulated viewports. For a release, also test installation, updates and offline use on a physical phone.

```sh
npm install --no-save --no-package-lock playwright@1.58.2
npx playwright install chromium webkit
node browser-check.cjs
```

The locally bundled [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) typeface is distributed under the [SIL Open Font License](OFL.txt). The dashboard uses locally cached WebP art and makes no font or illustration requests to third-party services.

<details>
<summary><b>What is manual in this version?</b></summary>

Steps, gym sessions and developer check-ins are self-reported. There is no Apple Health, LeetCode or GitHub account sync. The kitchen helper matches ingredients to local recipes. Protein estimates are illustrative. The budget is a planning aid. Dish photos are AI-generated illustrations. Exercise diagrams are simplified movement references. The timer runs in the current browser session and checks the deadline when the tab resumes. It does not send background alarms.

</details>

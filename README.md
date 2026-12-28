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

**Dinflow is an offline-first daily planner for workouts, movement, meals and coding.** Check off a habit, review your week or plan your monthly budget. Everything runs in your browser, with no account or API key.

On your phone, the bottom bar switches between Today and the four habits. Tap the wallet at the top for Money, or the person icon for Profile. Use **Quick log** to enter steps, a run and several check-ins at once. Tap a card to open its tools, or use the circle to mark it complete.

## Meet Pip

Tap Pip, the pink mini robot, for a tip about your current screen. Look for a different badge in each section. Complete all four goals and return to **Today** to see Pip’s gold star.

<table>
  <tr>
    <td align="center" width="25%"><img src="art/gym.svg" width="144" alt="Pip with a dumbbell badge"><br><b>Gym</b></td>
    <td align="center" width="25%"><img src="art/move.svg" width="144" alt="Pip with a lightning bolt"><br><b>Move</b></td>
    <td align="center" width="25%"><img src="art/food.svg" width="144" alt="Pip with a steaming bowl"><br><b>Food</b></td>
    <td align="center" width="25%"><img src="art/dev.svg" width="144" alt="Pip with a coding badge"><br><b>Dev</b></td>
  </tr>
</table>

| Check-in | Try it today |
| --- | --- |
| **Gym** | Check off individual exercises in the Push / Pull / Legs rotation. Sunday is for recovery. |
| **Move** | Enter steps and running distance, see the last seven days, and set your daily target in Profile. |
| **Food** | Choose a vegetarian or non-vegetarian menu. Enter `paneer, onion` to find a matching recipe. |
| **Dev** | Save a daily note and time spent coding. LeetCode, GitHub and personal projects count toward one daily tick. |

## Review your week

Open **Today → Weekly review** to see the last seven days of Gym, Move, Food and Dev check-ins, plus your total steps and running distance. Use the arrows to browse all 14 weeks. Each column represents one day.

Missed a check-in? Select the day, tick the habits you completed, adjust steps or kilometres and choose **Save day**. Recording steps or a run leaves the Move tick up to you. **Cancel** discards your edits. Expand **14-week activity charts** for streaks and the longer view.

<img align="right" src="art/money.svg" width="102" alt="Pip with a rupee badge">

### A budget alongside your habits

Enter your monthly take-home pay in **Profile**. In **Money**, add a ₹20 metro fare and a ₹50 bike ride for 22 workdays. Dinflow totals **₹1,540** in monthly commuting costs and shows what's left alongside a 50/30/20 reference budget. Use **Undo** to restore an expense just removed.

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

After editing Pip’s scene, run `node render-art.cjs` to regenerate the six self-contained illustrations. The app loads `pip.webp`. The README uses a PNG copy in `art/pip.png` so SVG renderers can display the robot without external requests.

For the optional browser checks, install Playwright locally. The tests start their own loopback server, use temporary browser contexts and check navigation, motion controls, check-ins and offline reloads in Chromium at 1280, 390 and 320 pixels and WebKit at 390 pixels. These are simulated viewports. For a release, also test installation, updates and offline use on a physical phone.

```sh
npm install --no-save --no-package-lock playwright@1.58.2
npx playwright install chromium webkit
node browser-check.cjs
```

The locally bundled [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) typeface is distributed under the [SIL Open Font License](OFL.txt). The dashboard uses locally cached WebP art and makes no font or illustration requests to third-party services.

<details>
<summary><b>What is manual in this version?</b></summary>

Steps, gym sessions and developer check-ins are self-reported. There is no Apple Health, LeetCode or GitHub account sync. The kitchen helper matches ingredients to local recipes. Protein estimates are illustrative. The budget is a planning aid. Live market advice, AI chat, scheduled push reminders and exercise demos are outside this release.

</details>

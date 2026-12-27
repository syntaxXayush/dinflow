<p align="center">
  <img src="art/dinflow.svg" width="100%" alt="Dinflow — Four check-ins. One day at a time. Pip waves hello." />
</p>

<p align="center">
  <a href="#meet-pip"><b>Meet Pip</b></a> &nbsp; · &nbsp;
  <a href="#run-locally"><b>Run locally</b></a> &nbsp; · &nbsp;
  <a href="#install-on-iphone"><b>Install on iPhone</b></a> &nbsp; · &nbsp;
  <a href="#inside-the-app"><b>Inside the app</b></a>
</p>

Dinflow brings your workout, steps, meals and coding practice onto one screen. Tick a goal when you're done. Each check-in adds a square to that habit's 14-week activity chart.

## Meet Pip

Pip is the little robot in the corner of your planner. Tap for a tip, watch Pip lift a dumbbell on gym day, or finish all four goals and head back to **Today** for a gold star.

<table>
  <tr>
    <td align="center" width="25%"><img src="art/gym.svg" width="144" alt="Pip lifting a dumbbell"><br><b>Gym</b></td>
    <td align="center" width="25%"><img src="art/move.svg" width="144" alt="Pip holding a running shoe"><br><b>Move</b></td>
    <td align="center" width="25%"><img src="art/food.svg" width="144" alt="Pip serving a bowl of food"><br><b>Food</b></td>
    <td align="center" width="25%"><img src="art/dev.svg" width="144" alt="Pip holding a code sign"><br><b>Dev</b></td>
  </tr>
</table>

| Check-in | Try it today |
| --- | --- |
| **Gym** | Follow the six-day Push / Pull / Legs rotation, with recovery on Sunday. |
| **Move** | Enter steps and running distance, then tick your goal. Set your target in Profile. |
| **Food** | Choose a vegetarian or non-vegetarian menu. Enter `paneer, onion` to find a matching recipe. |
| **Dev** | Solve a LeetCode problem or make a GitHub contribution. Both count toward the same daily tick. |

### Review your week

Open **Today → Weekly review** to see the last seven days of Gym, Move, Food and Dev check-ins, plus your total steps and running distance. Use the arrows to browse all 14 weeks. Each column represents one day.

Missed a check-in? Select the day, tick the habits you completed, adjust steps or kilometres and choose **Save day**. Recording steps or a run leaves the Move tick up to you. **Cancel** discards your edits. Expand **14-week activity charts** for streaks and the longer view.

<img align="right" src="art/money.svg" width="102" alt="Pip holding a rupee coin">

### A budget alongside your habits

Enter your monthly take-home pay in **Profile**. In **Money**, add a ₹20 metro fare and a ₹50 bike ride for 22 workdays. Dinflow totals **₹1,540** in monthly commuting costs and shows what's left alongside a 50/30/20 reference budget.

<br clear="right">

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

## Inside the app

| File | What it does |
| --- | --- |
| [app.js](app.js) | Renders the planner, records check-ins and handles tips and celebrations. |
| [activity.js](activity.js) | Calculates weekly totals and streaks and applies edits to a single local date. |
| [pip.js](pip.js) | Draws Pip's eight poses with SVG. |
| [style.css](style.css) | Sets the responsive layout, section colors and motion preferences. |
| [sw.js](sw.js) | Caches the app for offline use. Bump the cache version when changing app assets. |

Pip uses CSS keyframes and the Web Animations API. Pause animations in the header or use your device's Reduce Motion setting. The illustrations are bundled locally.

To refresh the README illustrations after editing Pip, run `node render-art.cjs`.

To test the weekly review and streak calculations, run `node --test activity.test.cjs` with Node.js 18 or newer.

<details>
<summary><b>What is manual in this version?</b></summary>

Steps, gym sessions and developer check-ins are self-reported. There is no Apple Health, LeetCode or GitHub account sync. The kitchen helper matches ingredients to local recipes. Protein estimates are illustrative. The budget is a planning aid. Live market advice, AI chat, scheduled push reminders and exercise demos are outside this release.

</details>

# Meal-log prototypes: logging a meal by photo (PB Health, formerly Fitterfly)

Clickable, phone-sized prototypes of the same job: logging lunch from a photo. The repository now holds the final prototype, Flow 4. The three initial flows it was built from used the same scenario data and the same five test tasks; they were removed from `main` after Flow 4 was built and remain in the git history.

| Flow | The idea | Live link |
|---|---|---|
| Flow 1: Ask before saving | The photo is a draft. The app asks how much of each food you ate, then saves. | Removed (in the git history) |
| Flow 2: Show the estimate | The app shows what it found, what it assumed and how sure it is: outlines on the photo, grams, "Sure" or "Check this", ranges. | Removed (in the git history) |
| Flow 3: One meal card | Fewest steps. From the photo on, every screen is a state of one meal card, and each change updates the nutrition at once. | Removed (in the git history) |
| [Flow 4: Final prototype](flow-4-final/) | Built after the evaluation of Flows 1 to 3: Flow 3's card, Flow 1's question only for containers, household amounts for plates, tags about the amount, and the meal so far pinned above Save. | [flow-4-final](https://codewtirtha.github.io/meal-log-prototypes/flow-4-final/) |

The site root, <https://codewtirtha.github.io/meal-log-prototypes/>, is a plain link to the final prototype, so it can be shown to participants.

Flow 4's folder has its own README describing its screens.

## Test tasks (the same in every flow)

The tasks are written as detailed instructions; none is phrased as a question. This is the text participants see beside the phone (or under **Tasks** on a phone):

1. It is 1:20 PM on 10 October and you have just finished lunch. Before you started eating, at 12:45 PM, you took a photo of your lunch from above: a clear tub of biscuits holding 14 cream crackers and 6 glucose biscuits. The photo is saved on your phone. You ate all 6 glucose biscuits but only 10 of the 14 cream crackers. Record this lunch in the app so that it shows only what you ate.
2. Look at how this lunch compared with your lunch target. Find out whether you ate more or fewer calories than your target, which nutrients were above their targets and which were below them, and one thing to do differently at your next lunch.
3. A few minutes later, you remember that you ate 12 cream crackers, not 10. The 6 glucose biscuits were right. Change the lunch you have already saved so that it shows 12 cream crackers and 6 glucose biscuits.
4. You start to log another meal with a photo, then change your mind. Begin logging a meal with a photo and stop partway through, so that nothing new is saved and the lunch you logged stays as it is.
5. Yesterday, 9 October, you cooked lunch at home and ate it from one steel plate of rice, dal and a vegetable. You took a photo of the plate at 1:10 PM, before eating, and it is saved on your phone. The vegetable was aloo matar, not aloo gobi. You ate everything on the plate except half of the rice, and you also had a katori of curd that isn't in the photo. Record yesterday's lunch in the app so that it shows exactly what you ate.

What each task tests, and the right answer to check against:

| Task | Finding it tests | Correct result |
|---|---|---|
| 1 | Where to start (screens 1–3); everything in the frame is counted (4, 6); logging after eating, from a photo taken earlier | Lunch, 10 Oct, 12:45 PM: 10 cream crackers and 6 glucose biscuits, 396 kcal |
| 2 | Contradictory feedback; over and under shown with arrows, not red (7–9) | Calories within target; carbs over ("Eat less carbs"); protein and fibre under |
| 3 | No way to fix a saved entry (9) | 12 cream crackers and 6 glucose biscuits, 446 kcal |
| 4 | No way out of the analysis; fear of losing data (5–7) | Nothing saved |
| 5 | Multi-dish, home-cooked plates (survey: 68 % and 61 % found these hard); logging after eating; correcting a food the app named wrongly (Karthik's doughnut, Kabir's "combined two things") and adding a food missing from the photo (Kabir's "Add More") | Lunch, 9 Oct, 1:10 PM: 100 g rice, 150 g dal, 120 g aloo matar and 1 katori of curd, 512 kcal |

On a laptop the tasks sit beside the phone, with the line "Nothing leaves this page and nothing is stored." If the list is taller than the window, it scrolls on its own, so the phone always stays whole and centred. On a phone the prototype fills the screen and a slim bar at the top has **Tasks**.

## Scenario data

From the brief:

- User: Asha. Meal: Lunch, 10 Oct, 12:45 PM. Photo: a clear tub of mixed biscuits, seen from above.
- Detected: cream crackers, 14 pieces (about 84 g), 350 kcal; glucose biscuits, 6 pieces (about 36 g), 146 kcal.
- Totals: 496 of 443 kcal (112 %); carbohydrate 86 of 55 g (156 %, over); fat 14 of 15 g (93 %); protein 7 of 22 g (32 %, under); fibre 2 of 8 g (25 %, under).
- Food score 4 out of 10.

The per-piece values reproduce these totals exactly. When a participant changes an amount, everything is recalculated: task 1 asks for 10 crackers, which makes the saved lunch 396 kcal.

Added for tasks 1 and 5:

- Asha logs after eating. The phone's clock shows 1:20 PM; the tub photo in "Your photos" was taken at 12:45 PM, so the lunch is saved at 12:45 PM. A new photo from the camera is saved at 1:20 PM.
- Yesterday's lunch (task 5): one steel plate of rice, dal and aloo gobi, photographed at 1:10 PM on 9 Oct ([`shared/img/lunch-plate.svg`](shared/img/lunch-plate.svg)). The app finds rice, about 200 g (260 kcal, "Sure" in Flow 2); dal, about 150 g (160 kcal, "Sure"); aloo gobi, about 120 g (120 kcal, "Check this", with "Aloo matar" and "Mixed vegetable sabzi" as look-alikes). That is 540 kcal. Task 5's answer (half the rice, aloo matar instead of aloo gobi, and a katori of curd that is not in the photo) is 130 + 160 + 132 + 90 = 512 kcal of the same 443 kcal lunch target. Aloo matar is one of the look-alikes offered for aloo gobi in every flow, and curd is in every flow's "Add a food" list (1 katori, 150 g, 90 kcal).
- These foods are weighed, not counted: their amounts are in grams and their steppers move 25 g at a time.
- A meal logged for yesterday is saved on 9 Oct and is not listed on today's Home.

## One theme, sampled from the app screens

Every colour was sampled from the nine app screenshots and is defined once, as CSS variables in [`shared/theme.css`](shared/theme.css). The flows use only these variables.

| Variable | Value | Used for | Sampled from |
|---|---|---|---|
| `--navy` | `#0D1925` | header band, primary buttons | screen 1 header, screen 6 "Track meal" |
| `--blue` | `#0477F6` | icons, active tab, progress, selection, under-target bars | screen 1 Home tab, screen 5 progress |
| `--blue-ink` | `#0762D0` | blue text | `--blue` darkened to pass WCAG AA |
| `--pink` | `#DA0A78` | text links | screen 6 "Search here", screen 7 "Go back" (darkened for AA) |
| `--page` | `#F7F8FA` | Home background | screens 1 and 2 |
| `--card-grey` | `#F4F6FA` | light grey cards | screen 6 |
| `--line` | `#DCE2F1` | card outlines | screens 1 and 3 tiles |
| `--amber` / `--amber-ink` | `#FFB200` / `#8A4B00` | over target, always with an up arrow | screen 9 calorie ring |
| `--within` | `#5E6E86` | within target (neutral) | |
| `--green` | `#0CA122` | the "saved" seal | screen 7 |
| `--dot` | `#F80A8C` | the new-message dot on Flow 1's inbox | screen 8 |
| `--peach` | `#FFF2E6` | the suggestion card | screens 5 and 9 |
| `--score-bg` | pink to cyan gradient | the food score | screens 7 and 9 |

The brief's reference colours (navy `#0F1B2D`, blue `#2F6FED`) are within a few shades of these; the sampled values are used so the prototypes look like the app.

Type: Inter for text and Poppins for headings, as in the app screens. Both are embedded in [`shared/fonts.css`](shared/fonts.css) (SIL Open Font License), so the pages work offline. Frames are iPhone 15: 393 x 852 pt.

## Rules from the brief, as built

- Text is at least 16 px, food counts at least 20 px, tap targets at least 44 px. This was checked automatically on every screen.
- Amounts are in pieces or grams, never "Number".
- One filled (navy) primary button per screen.
- Every sheet and every process has a visible way out: a close (✕), Cancel, Stop or Retake.
- The analysis of a photo takes 10 seconds in every flow, so time on task can be compared.
- After saving, Undo lasts 10 seconds in every flow, and its button shows the seconds left: "Undo (10)".
- The nutrient bars on the insights use the same action labels in every flow: "Eat less carbs", "Eat more protein", "Eat more fibre".
- Photo tips show the same two examples in every flow: one good ("One plate, from above") and one to avoid ("Blurry or dark").
- Over target is amber with an up arrow; under target is blue with a down arrow; nothing is red.
- Bars can run past a marked, labelled target line.
- Praise and warnings never share a screen. There are no fun facts, no app-download banner, no floating chat button and no Fitgems.
- Home's tab bar is Home, Programs, [the flow's centre tab], Academy, Store. Chat is an icon in the header.

## Repository layout

```
index.html                     site root: a plain link to the final prototype
shared/
  theme.css                    the palette (CSS variables) and every shared component
  core.js                      scenario data, nutrition maths, food score, icons,
                               the small renderer, phone frame, task panel, shared screens
  fonts.css                    Inter and Poppins, embedded
  img/                         the biscuit-tub photo and two close-ups; yesterday's lunch plate
                               (rice, dal, aloo gobi) and three close-ups; example plate; breakfast
flow-4-final/                  the final prototype: index.html (page + styles), flow.js (screens),
                               README.md, preview.jpg
tools/take_screenshots.py      screenshots of every screen, start to end
```

There is no build step: edit a file, refresh the page.

## Open it on your computer

Download or clone the repository and double-click `flow-4-final/index.html`. Keep the `shared` folder next to the flow folder: the flow loads its theme, fonts and photos from there.

You can also serve the folder locally:

```bash
python3 -m http.server 8000
```

then open <http://localhost:8000/flow-4-final/>.

## Put it online with GitHub Pages

This repository is published with GitHub Pages from the `main` branch. To set it up, or to check the settings:

1. On GitHub, open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, then **Save**.
3. Wait a minute or two. The **Actions** tab shows a run called "pages build and deployment"; when it has a green tick, the site is live at <https://codewtirtha.github.io/meal-log-prototypes/>.
4. Share the Flow 4 link from the table above.

Every push to `main` republishes the site by itself. Browsers can keep an old copy for up to 10 minutes, so check changes in a private window.

Good to know:

- Links are case-sensitive, and the flow must stay in its folder with its `index.html`; the `shared` folder must stay at the top level.
- On a free GitHub account, Pages sites come from public repositories, so anyone can see every file here.
- To publish under another account: create a public repository, upload everything in this folder (keeping the folders), then do steps 1 to 3. The links become `https://<your-username>.github.io/<repository-name>/flow-4-final/`.

## Screenshots

[`tools/take_screenshots.py`](tools/take_screenshots.py) opens each flow in headless Google Chrome, steps from the first screen to the last, and saves every screen at 1179 x 2556 px (393 x 852 pt at 3x), plus a board with screens 1 to 9 left to right, labelled "Flow n - Screen m".

```bash
pip install websocket-client pillow
python3 tools/take_screenshots.py --flows 4 --previews
```

The pictures go to `~/Downloads/meal-log-prototype-screenshots/<flow folder>/`.

- Files named "Screen …" show the brief's data: all 14 cream crackers and 6 glucose biscuits are saved, so the insights read 496 of 443 kcal and a food score of 4 out of 10. These are the screens on the "Screens 1-9" board and in each flow's `preview.jpg`.
- Files named "Task 1 …" follow task 1 (10 of the 14 crackers: 396 kcal, score 5).
- Files named "Task 5 …" follow task 5 (yesterday's plate: half the rice, aloo matar instead of aloo gobi, a katori of curd added: 512 kcal, score 7).

`--previews` also refreshes each flow's `preview.jpg`. The script opens the pages with `#shots` in the address, which pauses the prototype's timers and animations so every screen is captured at a known moment.

## What is real and what is simulated

**Real:** every tap path; counts, grams, calories and nutrients recalculated as amounts change; the food score; Undo (10 seconds) and Edit; the meal's day and time taken from the photo; changing the meal (each meal has its own targets); adding one of five common foods.

**Simulated:** the camera always sees the biscuit tub; "Your photos" offers the tub (today, 12:45 PM), this morning's breakfast (already logged) and yesterday's lunch plate (1:10 PM); recognition always finds the brief's two foods in the tub, and rice, dal and aloo gobi on the plate; the analysis waits a fixed 10 s in every flow; the clock shows 1:20 PM on 10 Oct; Search and Talk are not part of these prototypes. Nothing is stored: reloading the page starts again.

## How the food score is worked out

The score starts at 10 and loses points, so the brief's lunch scores 4:

- 2 points off when three quarters or more of the calories come from refined flour (biscuits, crackers). The reason shown is "Mostly refined flour".
- 1 point off for every nutrient the insights mark over or under target (calories, carbs, protein, fat, fibre), so the score never disagrees with the arrows.

The first rule that applies is the reason shown with the score. The brief's lunch loses 2 + 4 points (calories, carbs over; protein, fibre under): 4. Task 1's lunch and task 3's lunch both score 5. Task 5's plate (half the rice, aloo matar, a katori of curd) loses 3 points (calories, carbs and fat over): 7, with the reason "More calories than your lunch target". A nutrient is "over" when it is above 105 % of its limit (calories, carbs, fat) and "under" when it is below 90 % of its goal (protein, fibre). Flow 2's ranges allow plus or minus 5 % for a food marked "Sure" (or checked by the person) and plus or minus 20 % for "Check this".

## Changes after the comparability review

So that the three flows can be compared fairly, these changes were made to all three at once:

- Task 1 now says the photo was taken before lunch, so the tub can still be full; the app takes the meal's time from the photo.
- Task 5 is new: yesterday's home-cooked plate of rice, dal and aloo gobi, weighed in grams.
- Fitgems were removed from every flow (toast, counter, chip and the "What are Fitgems?" sheet), and the Fitgems task with them.
- Flow 2's nutrient bars use Flow 1's action labels ("Eat less carbs", "Eat more protein") instead of "Over target" and "Under target".
- Undo after saving lasts 10 seconds in every flow, with a countdown (before: Flow 1 10 s, Flow 2 no limit, Flow 3 8 s).
- Flow 2's centre tab is now "Log a meal", the same name as its Home button (before: "Log food").
- Photo tips show the same one good and one bad example everywhere (Flow 3 used to show two bad examples).

And three changes to Flow 3 only, to close gaps the review found:

- "Klik" now appears in Flow 3, as a label on the Photo option, so the coach mark "Klik means logging by photo" explains a word that is on screen.
- The "Estimate" tag no longer disappears after saving: each saved food keeps "Estimate" or "Your count", and the insights carry an "Estimate" tag while any amount is still estimated.
- Flow 3 can now change a food's identity: "Not this food" under each found food opens its look-alikes, as Flow 1 and Flow 2 already could.

## Changes after the second review (11 Nov)

Made to all three flows at once; nothing else was changed:

- **Task list:** no task is phrased as a question any more. Each task is described in detail (the day and time, what was in the photo, what was eaten and what the saved meal should show). Because the list is longer, it now scrolls inside the window on a laptop (panel 420 px wide instead of 340 px), so the phone stays whole and centred.
- **Analysis wait:** 10 seconds in every flow (before: Flow 1 12 s, Flow 2 8 s, Flow 3 5 s). Flow 1's step 2 opens with "about 10 seconds left", as in the brief.
- **Flow 3's nutrient bars** use the same action labels as Flows 1 and 2: "Eat less carbs", "Eat more protein", "Eat more fibre" (before: "Over target", "Under target").
- **Task 5** now also asks the person to correct a food the app named wrongly (the vegetable was aloo matar, not aloo gobi) and to add a food that is not in the photo (a katori of curd). New correct answer: 100 g rice, 150 g dal, 120 g aloo matar and 1 katori of curd, 512 kcal.
- **Screenshots:** the "Screens 1-9" boards and the previews show the brief's numbers (496 kcal, food score 4/10) instead of task 1's (396 kcal, 5/10). Task 1 and task 5 have their own "Task …" screenshots.

## Earlier designs

The two earlier prototypes, Design 1 ("simplified") and Design 2 ("detailed"), were replaced by three flows. They are kept in the git history under the tag `designs-v1`. Flows 1 to 3 were then replaced by the final prototype, Flow 4, and are kept in the git history before the commit that removed them.

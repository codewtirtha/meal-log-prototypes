# Flow 4: Final prototype

The final, medium-fidelity prototype, built after the evaluation of Flows 1 to 3. It keeps Flow 3's single meal card, which participants preferred and rated highest on effort, on fixing a saved meal and on the next step, and adds what Flows 1 and 2 did better. It targets the three problems chosen for the second iteration.

**Live:** <https://codewtirtha.github.io/meal-log-prototypes/flow-4-final/>

![Flow 4, key screens](preview.jpg)

## What changed, and why

| Problem | What participants told us | In Flow 4 |
|---|---|---|
| A. Recording the amount eaten from a container or a plate | Grams did not match how people judge a home-cooked plate; Task 5 was the hardest task in every flow. Being asked helped for the tub but was slow for a plate. | A photo of a **container** asks "How many did you eat?" for each food (Flow 1's question), with "I ate all 14" as one tap. A **plate** is set in household amounts: **All, ¾, ½, ¼ or None** of what was served, with grams in small print. Added foods are in katori or pieces, so a meal never mixes grams and katori. |
| B. Showing which amounts the app is unsure of | Flow 2's "Sure" was read as "the amount is right"; Flow 3's "Estimate" on every food hid which one to check. | Tags describe the **amount**: **Check amount** only on container counts the person has not set, **As served** on plate foods left at All, **Your amount** once set, **Added** for added foods. A food the app is unsure of shows its look-alikes **inline** (Flow 2's chips): "Not sure these are glucose biscuits. Which is it?". Before saving, a short check lists only the container counts still unset. "How we worked this out" lists every assumption in a sheet, instead of on the insights. |
| C. Seeing the effect of each change, and one next step | Flow 3's suggestion worked, but its live total was below the foods, out of sight. | **Lunch so far** is pinned above Save and says what the last change did ("Rice to ½: −130 kcal"). After saving, the card opens with the confirmation, naming the day ("Lunch saved · Yesterday, 9 Oct, 1:10 PM"), **Undo (10)** on the card instead of a snackbar, and one suggestion for the next meal. |

Carried over from Flow 3: the raised "Log meal" tab and the "Klik" coach mark, the shared "Stop logging?" sheet, the 10-second Undo, "Edit foods" and "Tap a meal to edit". Small fixes: Home has **Today / Yesterday**, so a meal saved for 9 Oct can be found, and "Add a food" has **search**. The analysis shows its progress and the seconds left.

## The five tasks in Flow 4

1. Tub: change cream crackers to 10 (the pinned total shows 396 of 443 kcal, −100 kcal); confirm the 6 glucose biscuits with "I ate all 6", or answer the check before saving. Saved as Lunch, 10 Oct, 12:45 PM, 396 kcal.
2. The saved card opens with the suggestion "Next time, try fewer crackers or add some protein", then the score and the nutrient bars.
3. "Edit foods", crackers to 12 (+50 kcal), "Save changes": 446 kcal.
4. ✕ during the analysis, or ✕ then "Stop" on the card: nothing is saved.
5. Plate: Rice ½ (−130 kcal), "Not sure this is aloo gobi" → Aloo matar (+12 kcal), "Add a food not in the photo" → search "curd" → Add (+90 kcal). Saved as Lunch, Yesterday, 9 Oct, 1:10 PM, 512 kcal; "Done" opens Home on Yesterday.

## Files

- `index.html`: the page, Flow 3's styles and Flow 4's own.
- `flow.js`: Flow 4's screens and actions.
- Shared theme, data and screens: [`../shared`](../shared).

'use strict';
/* =====================================================================
   Flow 4: the final prototype
   Built on Flow 3's single meal card, after the evaluation of Flows 1-3.
   It targets the three problems chosen for the second iteration:

   A  Recording the amount actually eaten from a container or a plate
      - a photo of a container (the tub) asks "How many did you eat?" for
        each food (Flow 1's question, only where the photo counts more than
        was eaten), with "I ate all 14" as a one-tap answer
      - a plate is set in household amounts: All, 3/4, 1/2, 1/4 or None of
        what was served, with grams in small print; added foods are in
        katori or pieces, so one meal never mixes grams and katori
   B  Showing which amounts the app is unsure of
      - tags describe the amount, not the food: "Check amount" only on the
        container counts, "As served" on plate foods left at All, "Your
        amount" once the person sets it, "Added" for added foods
      - a food the app is not sure of shows its look-alikes inline (Flow 2's
        chips); "How we worked this out" lists every assumption in a sheet
   C  Seeing the effect of each change and one next step
      - "Lunch so far" is pinned above Save and says what the last change did
        ("Rice to 1/2: -130 kcal")
      - after saving, the card opens with the confirmation (naming the day),
        Undo, and one suggestion for the next meal

   Carried over unchanged: Flow 3's raised "Log meal" tab and "Klik" coach
   mark, the shared Stop sheet, 10-second Undo, Edit on every saved meal.
   Small fixes: Home has Today / Yesterday, so a meal saved for 9 Oct can
   be found; "Add a food" has search.
   ===================================================================== */

const ANALYSIS_MS = 10000;   /* 10 s, as in Flows 1-3 */
const ANALYSIS_S = ANALYSIS_MS / 1000;

/* ---------- extra foods for search in "Add a food" (per piece or portion) ---------- */
Object.assign(FOODS, {
  roti: { name: 'Roti', unit: 'roti', units: 'rotis', g: 40, kcal: 120, carbs: 18, protein: 3.5, fat: 3.5, fibre: 2.5 },
  papad: { name: 'Papad, roasted', unit: 'papad', units: 'papads', g: 12, kcal: 45, carbs: 7, protein: 3, fat: 0.4, fibre: 1.2 },
  salad: { name: 'Green salad', unit: 'katori', units: 'katoris', g: 100, kcal: 25, carbs: 5, protein: 1, fat: 0.2, fibre: 2 },
  chaas: { name: 'Buttermilk (chaas)', unit: 'glass', units: 'glasses', g: 200, gu: 'ml', kcal: 40, carbs: 4, protein: 2.5, fat: 1.5, fibre: 0 },
  raita: { name: 'Boondi raita', unit: 'katori', units: 'katoris', g: 150, kcal: 120, carbs: 10, protein: 5, fat: 6.5, fibre: 0.5 },
  pickle: { name: 'Mango pickle', unit: 'teaspoon', units: 'teaspoons', g: 10, kcal: 30, carbs: 1, protein: 0.1, fat: 3, fibre: 0.3 },
});
const OFTEN = ['curd', 'roti', 'dal', 'salad', 'tea'];
const SEARCHABLE = ['curd', 'raita', 'chaas', 'roti', 'papad', 'salad', 'pickle', 'dal', 'tea', 'egg', 'banana'];

/* which photos show a container (the photo counts everything in it) and which a served plate */
const PHOTO_KIND = { tub: 'container', thali: 'plate' };
const FRACS = [[1, 'All', 'All of it'], [0.75, '¾', 'Three quarters'], [0.5, '½', 'Half'], [0.25, '¼', 'A quarter'], [0, 'None', 'None of it']];
const fracLabel = f => (FRACS.find(x => x[0] === f) || [0, `${Math.round(f * 100)}%`])[1];

/* "Today, 10 Oct, 12:45 PM" / "Yesterday, 9 Oct, 1:10 PM" */
const dayWord = d => (d === DAY_LABEL ? 'Today' : d === YESTERDAY_LABEL ? 'Yesterday' : d);
const whenLong = m => `${dayWord(m.day || DAY_LABEL)}, ${m.day || DAY_LABEL}, ${m.time}`;

/* ---------- amounts and tags ---------- */
const isBox = it => it.src === 'container';
const isPlate = it => it.src === 'plate';
function amountTag(it) {
  if (it.added) return `<span class="tag mine">${icon('plus')}Added</span>`;
  if (it.amt === 'est') return `<span class="tag check">${icon('help')}Check amount</span>`;
  if (it.amt === 'mine') return `<span class="tag yours">${icon('check')}Your amount</span>`;
  return `<span class="tag served">${icon('plate')}As served</span>`;
}
const toCheck = items => counted(items).filter(i => i.amt === 'est');
/* the amount in the person's terms, grams second */
function amountWords(it) {
  if (isPlate(it)) return `${fracLabel(it.frac)} of what was served (about ${it.qty} g)`;
  const fd = FOODS[it.food];
  return `${it.qty} ${unitWord(fd, it.qty)} (${gramsText(it)})`;
}

/* ---------- 1-2 Home ---------- */
const screens = {};
const dayMeals = day => S.meals.filter(m => (m.day || DAY_LABEL) === day).sort((a, b) => MEALS.findIndex(x => x.key === a.meal) - MEALS.findIndex(x => x.key === b.meal));
function homeRowsHtml(day) {
  const logged = dayMeals(day);
  const rows = logged.map(m => `<button class="mealrow" data-act="openMeal" data-id="${m.id}">${photoHtml(m.photo, 'thumb')}<span class="grow"><span class="t">${esc(mealName(m.meal))}</span><span class="s">${esc(m.time)} · ${esc(mealSummary(m))}</span></span><span class="kc num">${r0(totals(m.items).kcal)} kcal</span>${icon('chevR', 'chev')}</button>`);
  if (day === DAY_LABEL) ['lunch', 'esnack', 'dinner'].filter(k => !logged.some(m => m.meal === k)).forEach(k => rows.push(`<div class="mealrow todo"><span class="ph" aria-hidden="true">${icon('plate')}</span><span class="grow"><span class="t">${esc(mealName(k))}</span><span class="s">Not logged yet</span></span></div>`));
  if (!rows.length) rows.push(`<p class="f4-empty">Nothing logged for ${esc(day)} yet.</p>`);
  return rows.join('');
}
screens.home = () => {
  const day = S.homeDay; const kc = r0(dayMeals(day).reduce((a, m) => a + totals(m.items).kcal, 0));
  return `<section class="screen" data-status="light">
  <div class="sbfill"></div>
  <div class="body">
    ${homeHeader(chatBtn())}
    <div class="home-sec">${essentialsHtml()}</div>
    <div class="home-grey f3-foot">
      ${segTabsHtml()}
      <section class="hcard" id="mealCard" aria-labelledby="mealH">
        <div class="hcard-h"><h3 id="mealH">Meal</h3><span class="kc"><b class="num">${kc}</b> kcal ${day === DAY_LABEL ? 'today' : 'on ' + esc(day)}</span></div>
        <div class="f4-day" role="tablist" aria-label="Day">${[DAY_LABEL, YESTERDAY_LABEL].map(d => `<button class="chip ${d === day ? 'on' : ''}" role="tab" aria-selected="${d === day}" data-act="homeDay" data-d="${d}">${dayWord(d)}, ${d}</button>`).join('')}</div>
        <p class="f3-tapnote">${icon('pencil')}Tap a meal to edit</p>
        <div style="margin-top:4px">${homeRowsHtml(day)}</div>
      </section>
      ${trackersHtml()}
      ${S.rebrandHidden ? '' : `<div class="f3-rebrand" role="note"><span class="grow"><b>Fitterfly is now PB Health.</b> Your progress is saved.</span><button class="iconbtn" data-act="hideRebrand" aria-label="Dismiss this note">${icon('x')}</button></div>`}
    </div>
  </div>
  ${tabBarHtml({ label: 'Log meal', icon: 'camera', act: 'openLog', raised: true })}
</section>`;
};

/* ---------- 3 Method sheet (Flow 3's) ---------- */
function methodSheet() {
  return () => `<div class="grab"></div>${sheetHead('Log a meal')}<div class="sheet-body">
    <div class="f3-pick" role="radio" aria-checked="true"><span class="mi">${icon('camera')}</span><span class="grow"><b>Photo <span class="f3-klik">Klik</span></b><span class="h">Works for a plate, a bowl or a box of food</span></span><span class="ok">${icon('check')}</span></div>
    ${S.coachSeen ? '' : `<div class="f3-coach" role="note"><span class="grow">Klik means logging by photo</span><button data-act="coachOk">Got it</button></div>`}
  </div><div class="sheet-foot"><button class="btn" data-act="takePhoto">${icon('camera')}Take photo</button>
    <div class="f3-or">Or use<button class="linkbtn" data-act="nip" data-what="Search">${icon('search')}Search</button>·<button class="linkbtn" data-act="nip" data-what="Talk">${icon('mic')}Talk</button></div></div>`;
}

/* ---------- 4 Camera ---------- */
screens.camera = () => `<section class="screen dark cam" data-status="light">
  ${viewfinderHtml()}
  <header class="camtop"><button class="iconbtn" data-act="closeCamera" aria-label="Close the camera">${icon('x')}</button><span class="camtitle">Photo</span><span class="iconbtn ghost"></span></header>
  <p class="caption">We find each food and its amount. If you didn’t eat all of it, you can say how much next.</p>
  <div class="camfoot">
    <div class="f3-camtools"><button class="camchip" data-act="tips">${icon('bulb')}Photo tips</button></div>
    <div class="camctl">${galleryBtn('Your recent photos')}${shutterBtn()}<span class="galbtn ghost"></span></div>
  </div>
</section>`;

/* ---------- 5-9 the meal card ---------- */
function unsureHtml(it) {
  if (it.added || it.foodSure) return '';
  const kinds = [it.detFood, ...it.alts];
  if (it.foodOk) return `<div class="f4-picked">${icon('check')}<span>${it.kept ? 'Saved as' : it.food === it.detFood ? 'You confirmed' : 'You picked'} ${esc(lowerName(it))}.</span><button class="linkbtn" data-act="reopenFood" data-id="${it.id}">Change</button></div>`;
  const what = byWeight(it) ? `this is ${esc(FOODS[it.detFood].name.toLowerCase())}` : `these are ${esc(FOODS[it.detFood].name.toLowerCase())}`;
  return `<div class="f4-unsure" role="group" aria-label="Which food is it?"><p>Not sure ${what}. Which is it?</p><div class="chips">${kinds.map(k => `<button class="chip ${k === it.food ? 'on' : ''}" data-act="pickFood" data-id="${it.id}" data-k="${k}" aria-pressed="${k === it.food}">${esc(FOODS[k].name)}</button>`).join('')}<button class="chip" data-act="nip" data-what="Searching for another food">${icon('search')}Other</button></div></div>`;
}
function reviewRowHtml(it) {
  const fd = FOODS[it.food];
  const swap = !it.added && it.foodSure ? `<div class="f3-swap"><button class="linkbtn" data-act="notThis" data-id="${it.id}">${icon('ban')}Not this food</button></div>` : '';
  if (isPlate(it)) {
    return `<div class="f3-row"><div class="f3-rtop"><span class="nm">${esc(fd.name)}<small>Served: about ${it.served} g</small></span><span class="side">${amountTag(it)}</span></div>
      ${unsureHtml(it)}
      <div class="f4-q">How much did you eat?</div>
      <div class="f4-fracs" role="radiogroup" aria-label="${esc(fd.name)}: how much you ate">${FRACS.map(([f, l, a]) => `<button class="chip ${it.frac === f ? 'on' : ''}" role="radio" aria-checked="${it.frac === f}" aria-label="${a}" data-act="frac" data-id="${it.id}" data-f="${f}">${l}</button>`).join('')}</div>
      <div class="f4-amt"><span>About ${it.qty} g</span><b class="num">${kcalOf(it)} kcal</b></div>${swap}</div>`;
  }
  if (isBox(it)) {
    return `<div class="f3-row"><div class="f3-rtop"><span class="nm">${esc(fd.name)}<small>In the photo: ${it.served} ${esc(unitWord(fd, it.served))}</small></span><span class="side">${amountTag(it)}</span></div>
      ${unsureHtml(it)}
      <div class="f4-q">How many did you eat?</div>
      <div class="f3-rctl">${stepperHtml(it, 'lg')}<span class="side"><b class="num">${kcalOf(it)} kcal</b><span>${it.qty ? esc(gramsText(it)) : 'Not counted'}</span></span></div>
      ${it.amt === 'est' ? `<div class="f4-all"><button class="linkbtn blue" data-act="ateAll" data-id="${it.id}">${icon('check')}I ate all ${it.served}</button></div>` : ''}${swap}</div>`;
  }
  /* added food: katori or pieces */
  return `<div class="f3-row"><div class="f3-rtop"><span class="nm">${esc(fd.name)}<small>Not in the photo</small></span><span class="side">${amountTag(it)}</span></div>
    <div class="f3-rctl">${stepperHtml(it, 'lg')}<span class="side"><b class="num">${kcalOf(it)} kcal</b><span>${it.qty ? esc(gramsText(it, '')) : 'Not counted'}</span></span></div></div>`;
}
function savedRowHtml(it) {
  return `<div class="f3-row"><div class="f3-rtop"><span class="nm">${esc(foodName(it))}<small>${esc(amountWords(it))}</small></span><span class="side">${amountTag(it)}<b class="num">${kcalOf(it)} kcal</b></span></div></div>`;
}
function noteHtml(d) {
  const kind = PHOTO_KIND[d.photo];
  if (d.editing) return '';
  if (kind === 'container') return `<div class="f4-note">${icon('info')}<p><b>This photo shows a whole tub.</b> We counted everything in it, so set how many of each you ate.</p></div>`;
  return `<div class="f4-note">${icon('info')}<p><b>${counted(d.items).length} foods on one plate.</b> If you left some, tap how much you ate. The rest stays as served.</p></div>`;
}
/* "Lunch so far", pinned above Save: the total, the bar, what the last change did, what is off target */
function pinHtml(d) {
  const R = rowsByKey(nutrientRows(d.items, d.meal)); const k = R.kcal; const mn = mealName(d.meal);
  const ch = S.lastChg;
  const chg = ch ? `<div class="chg">${icon(ch.d < 0 ? 'down' : ch.d > 0 ? 'up' : 'dash')}<span>${esc(ch.txt)}: <span class="d">${ch.d > 0 ? '+' : ch.d < 0 ? '−' : ''}${Math.abs(ch.d)} kcal</span></span></div>`
    : `<div class="chg none">Each change shows its effect here.</div>`;
  return `<section class="f4-pin" id="pin" aria-live="polite" aria-label="${esc(mn)} so far">
    <div class="pt"><b>${esc(mn)} so far</b><span class="pk"><b class="num">${r0(k.val)}</b> of ${k.target} kcal</span></div>
    ${barHtml(k, { tlabel: `Target ${k.target}` })}
    ${chg}
  </section>`;
}
function howSheet(items) {
  return () => `<div class="grab"></div>${sheetHead('How we worked this out')}<div class="sheet-body"><div class="f4-how-list">${counted(items).map(it => {
    const fd = FOODS[it.food]; const per = fd.byWeight ? `${r0(fd.kcal * 100)} kcal per 100 g` : `${r0(fd.kcal)} kcal a ${fd.unit}`;
    let src;
    if (it.added) src = `Added by you: ${it.qty} ${unitWord(fd, it.qty)}.`;
    else if (isBox(it)) src = `Counted ${it.served} in the photo. ${it.amt === 'est' ? 'You have not set how many you ate yet.' : `You ate ${it.qty}.`}`;
    else src = `About ${it.served} g served, judged from the plate’s size. ${it.amt === 'mine' ? `You ate ${fracLabel(it.frac)} (about ${it.qty} g).` : 'Counted as served.'}`;
    const food = it.added ? '' : it.foodSure ? ' The food was clear in the photo.' : it.kept ? ' We were not sure of the food, and it was saved as we found it.' : it.foodOk ? ' You chose the food.' : ' We were not sure of the food.';
    return `<div><b>${esc(fd.name)}: ${kcalOf(it)} kcal</b>${esc(src + food)} ${esc(per)}.</div>`;
  }).join('')}</div></div><div class="sheet-foot"><button class="btn secondary" data-act="closeSheet">Close</button></div>`;
}
function notThisSheet(it) {
  const wt = byWeight(it); const kinds = [it.detFood, ...it.alts];
  const kcalNote = k => (FOODS[k].byWeight ? `${r0(FOODS[k].kcal * 100)} kcal per 100 g` : `${r0(FOODS[k].kcal)} kcal a piece`);
  return () => `<div class="grab"></div>${sheetHead(wt ? 'What is it?' : 'What are they?')}<div class="sheet-body">
    <p class="small muted" style="margin:0 0 12px;line-height:1.4">${wt ? `We thought this was ${esc(FOODS[it.detFood].name.toLowerCase())}. Choose what it is.` : `We thought these were ${esc(FOODS[it.detFood].name.toLowerCase())}. Choose what they are.`}</p>
    <div class="rows">${kinds.map(k => `<button class="row ${k === it.food ? 'on' : ''}" data-act="swapFood" data-id="${it.id}" data-k="${k}" aria-pressed="${k === it.food}"><span class="radio"></span><span class="grow"><span class="t">${esc(FOODS[k].name)}</span><span class="s">${kcalNote(k)}</span></span></button>`).join('')}
      <button class="row" data-act="nip" data-what="Searching for another food"><span class="grow"><span class="t">Something else</span><span class="s">Search for it</span></span>${icon('search')}</button>
    </div></div><div class="sheet-foot"><button class="btn secondary" data-act="closeSheet">Cancel</button></div>`;
}
/* before saving: only the container counts the person has not set (the photo counts the whole tub) */
function checkSheet() {
  const left = toCheck(S.draft.items);
  return () => `<div class="grab"></div>${sheetHead(left.length === 1 ? 'Did you eat all of it?' : 'Did you eat all of these?')}<div class="sheet-body">
    <p class="p" style="margin:0 0 12px">The photo shows the whole tub. You have not set how many you ate of:</p>
    <ul class="loglist">${left.map(i => `<li><span class="nm"><b>${esc(foodName(i))}</b><span>${i.served} in the photo</span></span><span class="kc num">${kcalOf(i)} kcal</span></li>`).join('')}</ul>
  </div><div class="sheet-foot btnrow"><button class="btn secondary" data-act="closeSheet" data-autofocus>Change it</button><button class="btn" data-act="ateAllSave">Yes, I ate all</button></div>`;
}
/* add a food, with search */
function addListHtml() {
  const q = (S.addQuery || '').trim().toLowerCase();
  const keys = q ? SEARCHABLE.filter(k => FOODS[k].name.toLowerCase().includes(q)) : OFTEN;
  const head = q ? (keys.length ? `Foods matching “${esc(S.addQuery.trim())}”` : `No food matches “${esc(S.addQuery.trim())}”. Try another word.`) : 'Foods you often add to lunch';
  return `<p class="small muted" style="margin:0 0 10px">${head}</p><div class="rows">${keys.map(k => { const fd = FOODS[k]; return `<button class="row" data-act="addFood" data-k="${k}"><span class="grow"><span class="t">${esc(fd.name)}</span><span class="s">1 ${esc(fd.unit)} (${fd.g} ${fd.gu || 'g'}) · ${r0(fd.kcal)} kcal</span></span><span class="addpill">${icon('plus')}Add</span></button>`; }).join('')}</div>`;
}
function addSheet() {
  return () => `<div class="grab"></div>${sheetHead('Add a food')}<div class="sheet-body">
    <label class="f4-search">${icon('search')}<input type="search" data-input="foodSearch" placeholder="Search, e.g. curd or roti" value="${esc(S.addQuery || '')}" aria-label="Search foods" autocomplete="off" enterkeyhint="search"></label>
    <div id="addList">${addListHtml()}</div></div><div class="sheet-foot"><button class="btn secondary" data-act="closeSheet">Cancel</button></div>`;
}
function insightsHtml(m) {
  const items = m.items; const R = rowsByKey(nutrientRows(items, m.meal)); const mn = mealName(m.meal);
  const basis = toCheck(items).length ? `<span class="tag check">${icon('help')}Includes the app’s count</span>` : `<span class="tag yours">${icon('check')}Your amounts</span>`;
  return `<section class="f3-sec" id="insights" aria-labelledby="insH"><div class="f3-insh"><h3 class="h3" id="insH">How this ${mealLower(m.meal)} compares</h3>${basis}</div>
    <div class="f3-target"><span>${esc(mn)} target</span><b>${R.kcal.target} kcal</b></div>
    <div class="nlist">${['kcal', 'carbs', 'protein', 'fat', 'fibre'].map(key => { const r = R[key]; const unit = key === 'kcal' ? 'kcal' : 'g'; return `<div><div class="nrow-top"><span class="nl">${r.label}</span><span class="nv"><b class="num">${r0(r.val)}</b> of ${r.target} ${unit}</span></div>${barHtml(r, key === 'kcal' ? { tlabel: `${mn} target` } : {})}${statusHtml(r, 'act')}</div>`; }).join('')}</div>
  </section>`;
}
screens.card = () => {
  const st = S.cardState; const d = S.draft; const m = st === 'saved' ? savedMeal() : null;
  const left = st === 'saved' ? `<button class="iconbtn" data-act="done" aria-label="Back to Home">${icon('chevL')}</button>` : st === 'analysing' ? `<button class="iconbtn" data-act="stopCard" aria-label="Stop and go back">${icon('x')}</button>` : `<button class="iconbtn" data-act="discard" aria-label="${d && d.editing ? 'Stop changing this meal' : 'Stop logging'}">${icon('x')}</button>`;
  const title = st === 'analysing' ? 'New meal' : mealName((m || d).meal);
  const pic = st === 'analysing' ? curPhoto() : { key: (m || d).photo, day: (m || d).day, time: (m || d).time };
  let inner = '';
  if (st === 'analysing') {
    const done = clamp(ANALYSIS_S - S.anLeft, 0, ANALYSIS_S) / ANALYSIS_S * 100;
    inner = `<div class="f3-finding"><span class="spinner"></span>Finding foods and amounts…</div>
      <div class="f4-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r0(done)}"><span style="width:${done.toFixed(0)}%"></span></div>
      <p class="f4-left">About ${S.anLeft} seconds left. Nothing is saved until you press Save.</p>
      <div class="skel-row" aria-hidden="true"><span class="skel sq"></span><span style="flex:1;display:grid;gap:8px"><span class="skel" style="width:70%"></span><span class="skel" style="width:40%"></span></span></div>
      <div class="skel-row" aria-hidden="true"><span class="skel sq"></span><span style="flex:1;display:grid;gap:8px"><span class="skel" style="width:60%"></span><span class="skel" style="width:35%"></span></span></div>
      <div class="f3-retake"><button class="linkbtn" data-act="retake">${icon('retake')}Retake photo</button></div>`;
  } else if (st === 'review') {
    inner = `<div class="f3-meta"><button class="chip meal" data-act="changeMeal">${icon('clock')}<b>${esc(mealName(d.meal))}</b>${icon('chevD')}</button><span class="when">${esc(whenText(d))}</span></div>
      ${noteHtml(d)}
      ${d.items.map(reviewRowHtml).join('')}
      <button class="f3-add" data-act="addFoodOpen">${icon('plus')}Add a food not in the photo</button>
      <div class="f4-how" style="margin-top:6px"><button class="linkbtn blue" data-act="how">${icon('info')}How we worked this out</button></div>`;
  } else {
    const sc = foodScore(m.items, m.meal);
    inner = `<div class="f4-saved" id="savedBanner"><span class="okc">${icon('check')}</span><span class="grow"><b>${esc(mealName(m.meal))} saved</b><span>${esc(whenLong(m))}</span></span>${S.undo ? `<button class="btn secondary auto" data-act="undo">${icon('undo')}${undoLabel()}</button>` : ''}</div>
      <div class="advice f4-next"><span class="ai">${icon('bulb')}</span><div><b>For your next ${esc(mealLower(m.meal))}</b><p>${esc(suggestion(m.items, m.meal))}</p></div></div>
      <section class="f3-sec" id="score">${scoreHtml(sc)}</section>
      <div class="f4-sub">What you ate</div>
      ${m.items.map(savedRowHtml).join('')}
      <div class="f3-edit"><button class="linkbtn" data-act="editCard">${icon('pencil')}Edit foods</button></div>
      ${insightsHtml(m)}
      <div class="f4-how"><button class="linkbtn blue" data-act="howSaved">${icon('info')}How we worked this out</button></div>`;
  }
  const foot = st === 'review' ? `<div class="footer f4-foot">${pinHtml(d)}<button class="btn" data-act="save">${d.editing ? 'Save changes' : 'Save meal'}</button></div>` : st === 'saved' ? `<div class="footer"><button class="btn" data-act="done">Done</button></div>` : '';
  return `<section class="screen grey">
    <header class="topbar">${left}<span class="title">${esc(title)}<small>${esc(dayWord(pic.day || DAY_LABEL))}</small></span></header>
    <div class="body f3-page"><article class="f3-card ${st === 'review' ? 'f4-review' : ''}" aria-label="Meal card">${photoHtml(pic.key, 'photo', st === 'analysing' ? '<span class="scanline"></span>' : '', photoAlt(pic.key))}${inner}</article></div>
    ${foot}
  </section>`;
};

/* ---------- actions ---------- */
function startCard() {
  clearTimers(); App.sheet = null; S.draft = null; S.lastChg = null; S.cardState = 'analysing'; S.anLeft = SHOTS ? 6 : ANALYSIS_S; go('card');
  every(() => { S.anLeft = Math.max(1, S.anLeft - 1); if (S.screen === 'card' && S.cardState === 'analysing') render(); }, 1000);
  later(() => App.actions.finishAnalysis(), ANALYSIS_MS);
}
function pinFlash() { const el = $('#pin'); if (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }
/* the last change and what it did to the total; steps on the same food add up ("Cream crackers to 10: -100 kcal") */
function noteChange(txt, before, id = null) {
  const d = r0(totals(S.draft.items).kcal) - before;
  if (id && S.lastChg && S.lastChg.id === id) S.lastChg = { id, txt, d: S.lastChg.d + d };
  else S.lastChg = { id, txt, d };
}
const kcalNow = () => r0(totals(S.draft.items).kcal);
function startUndo() { startUndoCountdown(() => { if (S.screen === 'card' && S.cardState === 'saved') render(); }); }

const actions = A => {
  A.hideRebrand = () => { S.rebrandHidden = true; render(); };
  A.homeDay = d => { S.homeDay = d.d; render(); };
  A.openLog = () => openSheet(methodSheet());
  A.coachOk = () => { S.coachSeen = true; render(); };
  A.takePhoto = () => { S.coachSeen = true; App.sheet = null; go('camera'); };
  A.tips = () => openSheet(tipsSheet(TIP_KEYS));
  A.openMeal = d => {
    const m = S.meals.find(x => x.id === d.id);
    if (!m || !m.draft) { toast('In this prototype, only a meal you log by photo can be edited.'); return; }
    S.savedId = m.id; S.draft = draftFromMeal(m); S.lastChg = null; S.cardState = 'review'; go('card');
  };
  A.closeCamera = () => go('home', 'back');
  A.shoot = () => { useCamera(); startCard(); };
  A.pickPhoto = d => { usePhoto(d.k || 'tub'); startCard(); };
  A.retake = () => { clearTimers(); go('camera', 'back'); toast('Photo not saved. Take another one.'); };
  A.stopCard = () => { clearTimers(); S.draft = null; go('home', 'back'); toast('Stopped. Nothing was saved.'); };
  A.finishAnalysis = () => {
    clearTimers(); S.draft = newDraft(); const kind = PHOTO_KIND[S.draft.photo] || 'container';
    S.draft.items.forEach(i => {
      i.src = kind; i.served = i.det; i.foodSure = i.conf === 'sure'; i.foodOk = false;
      if (kind === 'plate') { i.frac = 1; i.amt = 'served'; } else { i.amt = 'est'; }
    });
    S.cardState = 'review'; render();
  };
  /* steppers: container counts and added foods */
  A.qty = d => {
    const it = draftItem(d.id); const before = kcalNow();
    stepQty(it, d.d); if (!it.added) it.amt = 'mine';
    noteChange(`${foodName(it)} to ${it.qty}${it.added ? ' ' + unitWord(FOODS[it.food], it.qty) : ''}`, before, it.id);
    render(); pinFlash();
  };
  A.ateAll = d => { const it = draftItem(d.id); const before = kcalNow(); it.qty = it.served; it.amt = 'mine'; noteChange(`${foodName(it)}: all ${it.served}`, before); render(); pinFlash(); };
  /* plate foods: a share of what was served */
  A.frac = d => {
    const it = draftItem(d.id); const before = kcalNow(); const f = Number(d.f);
    it.frac = f; it.qty = r0(it.served * f); it.amt = 'mine';
    noteChange(`${foodName(it)} to ${fracLabel(f)}`, before, it.id + 'f'); render(); pinFlash();
  };
  A.pickFood = d => { const it = draftItem(d.id); const before = kcalNow(); it.food = d.k; it.foodOk = true; it.kept = false; noteChange(`Changed to ${FOODS[d.k].name.toLowerCase()}`, before); render(); pinFlash(); };
  A.reopenFood = d => { const it = draftItem(d.id); it.foodOk = false; it.kept = false; render(); };
  A.notThis = d => openSheet(notThisSheet(draftItem(d.id)));
  A.swapFood = d => { const it = draftItem(d.id); const before = kcalNow(); it.food = d.k; noteChange(`Changed to ${FOODS[d.k].name.toLowerCase()}`, before); closeSheet(); pinFlash(); };
  A.how = () => openSheet(howSheet(S.draft.items));
  A.howSaved = () => openSheet(howSheet(savedMeal().items));
  A.addFoodOpen = () => { S.addQuery = ''; openSheet(addSheet()); };
  A.addFood = d => {
    const before = kcalNow(); const ex = S.draft.items.find(i => i.food === d.k && i.added);
    if (ex) ex.qty += 1; else S.draft.items.push({ id: uid(), n: S.draft.items.length + 1, food: d.k, qty: 1, det: 0, conf: 'added', alts: [], touched: true, added: true, src: 'added', amt: 'mine' });
    noteChange(`Added ${FOODS[d.k].name.toLowerCase()}`, before); closeSheet(); pinFlash();
  };
  A.discard = () => openSheet(discardSheet(S.draft && S.draft.editing));
  A.discardYes = () => {
    const editing = S.draft && S.draft.editing; S.draft = null; App.sheet = null;
    if (editing) { S.cardState = 'saved'; render(); toast('No changes made.'); } else { go('home', 'back'); toast('Stopped. Nothing was saved.'); }
  };
  function doSave() {
    S.draft.items.forEach(i => { if (!i.added && !i.foodSure && !i.foodOk) { i.foodOk = true; i.kept = true; } });
    App.sheet = null; saveDraft(); S.cardState = 'saved'; S.lastChg = null; startUndo(); render();
    const b = $('#screen .body'); if (b) b.scrollTop = 0;
  }
  A.save = () => {
    if (!counted(S.draft.items).length) { toast('Every amount is 0 or None, so there is nothing to save.'); return; }
    if (toCheck(S.draft.items).length) { openSheet(checkSheet()); return; }
    doSave();
  };
  A.ateAllSave = () => { toCheck(S.draft.items).forEach(i => { i.amt = 'mine'; }); doSave(); };
  A.undo = () => {
    if (!S.undo) return; stopUndoCountdown(); const wasEdit = S.draft && S.draft.editing; undoSave(); S.cardState = 'review'; S.lastChg = null; render();
    toast(wasEdit ? 'Undone. Your saved meal is back as it was.' : `Undone. Your ${mealLower(S.draft.meal)} is not saved yet.`);
  };
  A.editCard = () => { stopUndoCountdown(); S.undo = null; S.draft = draftFromMeal(savedMeal()); S.lastChg = null; S.cardState = 'review'; render(); };
  A.done = () => {
    stopUndoCountdown(); S.undo = null; const m = savedMeal(); S.homeDay = (m && m.day) || DAY_LABEL; go('home', 'back');
    if (m && m.day !== DAY_LABEL) toast(`Showing ${dayWord(m.day).toLowerCase()}, ${m.day}, where your ${mealLower(m.meal)} was saved.`);
  };
};

boot({
  title: 'Meal log — Flow 4',
  galleryTitle: 'Your recent photos',
  state: () => ({ cardState: 'analysing', coachSeen: false, rebrandHidden: false, homeDay: DAY_LABEL, lastChg: null, addQuery: '', anLeft: ANALYSIS_S }),
  screens,
  actions,
});

/* typing in "Add a food" filters the list without re-rendering the sheet, so the caret stays put */
$('#phone').addEventListener('input', e => {
  if (!e.target.matches('[data-input="foodSearch"]')) return;
  S.addQuery = e.target.value; const l = $('#addList'); if (l) l.innerHTML = addListHtml();
});

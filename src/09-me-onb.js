/* ===== 個人資料欄位（設定頁與初次設定共用）===== */
const PF = {
  age: {min: 10, max: 100, int: true}, height: {min: 100, max: 230}, weight: {min: 25, max: 300},
  bodyFat: {min: 3, max: 60, opt: true}, waist: {min: 40, max: 200, opt: true}, targetWeight: {min: 25, max: 300, opt: true},
  pcustom: {min: 0.6, max: 3, opt: true}, fatPct: {min: 15, max: 40, opt: true}, kcalCustom: {min: 800, max: 6000, opt: true}, waterCustom: {min: 500, max: 6000, opt: true}
};
function parsePF(key, raw) {
  const r = PF[key], x = num(raw);
  if (raw === '' || raw == null) return r.opt ? {ok: true, v: 0} : {ok: false};
  if (x == null || x < r.min || x > r.max) return {ok: false};
  return {ok: true, v: r.int ? Math.round(x) : r1(x)};
}
function optList(items, cur, act, key, rec) {
  return `<div class="opts" role="radiogroup">${items.map(o => `<button type="button" class="opt" role="radio" aria-checked="${cur === o.k}" data-act="${act}" data-k="${key}" data-v="${o.k}"><span class="dot"></span><span><b>${o.n}</b><span>${o.d}</span></span>${rec === o.k ? '<span class="tag mid rec">推薦</span>' : ''}</button>`).join('')}</div>`;
}
function resultHTML(p) {
  const t = calcTargets(p, p.weight);
  return `<div class="stats">
<div class="stat"><div class="k">每日熱量</div><div class="v">${f0(t.kcal)}<small>kcal</small></div><div class="s">消耗約 ${f0(t.tdee)} kcal</div></div>
<div class="stat"><div class="k">蛋白質</div><div class="v">${f0(t.pTarget)}<small>g</small></div><div class="s">最低 ${f0(t.pMin)} g・每公斤 ${f1(t.gkg)} g</div></div>
<div class="stat"><div class="k">碳水／脂肪</div><div class="v">${f0(t.carbs)}<small>g</small> ${f0(t.fat)}<small>g</small></div><div class="s">脂肪佔熱量 ${t.fatPct}%</div></div>
<div class="stat"><div class="k">喝水</div><div class="v">${f0(t.water)}<small>mL</small></div><div class="s">約體重 × 30 mL</div></div>
</div>${t.carbShort ? '<p class="note" style="margin-top:8px;color:var(--warn)">蛋白質和脂肪已超過目標熱量，碳水被壓到 0，建議調高熱量或降低蛋白質倍數。</p>' : ''}`;
}

/* ===== 我的 ===== */
function renderMe(v) {
  const p = S.profile;
  const pf = (key, label, unit, ph) => `<label class="field"><span>${label}</span><div class="unit"><input data-pf="${key}" inputmode="decimal" autocomplete="off" value="${p[key] > 0 ? p[key] : ''}" placeholder="${ph || ''}"><em>${unit}</em></div></label>`;
  const store = S.mode === 'cloud' ? '紀錄存在你的 Claude 帳號，只有你自己看得到，換手機或電腦打開同一個網址都會同步。'
    : '紀錄存在這個瀏覽器，只有這台裝置看得到。清除瀏覽器資料會不見，建議定期匯出備份；換裝置時用「匯入備份」搬過去。' + (window.claude ? '' : '手機用瀏覽器選單的「加入主畫面」，就能像 App 一樣從桌面打開。');
  v.innerHTML = `<h1 class="vtitle">我的設定</h1>
<p class="vsub">改完立即生效，所有目標會跟著重新計算。</p>
<div class="body-grid">
<div class="stack">
  <section class="card"><h2>基本資料</h2>
    <div class="stack" style="gap:12px">
      <label class="field"><span>暱稱（選填）</span><input class="input" data-pf="name" autocomplete="off" value="${esc(p.name || '')}" placeholder="柴柴會這樣叫你"></label>
      <div class="field"><span>生理性別（用於代謝公式）</span>${seg([['m', '男'], ['f', '女']], p.sex, 'pf-sex', '生理性別')}</div>
      <div class="grid3">${pf('age', '年齡', '歲')}${pf('height', '身高', 'cm')}${pf('weight', '體重', 'kg')}</div>
      <div class="grid3">${pf('bodyFat', '體脂率', '%', '選填')}${pf('targetWeight', '目標體重', 'kg', '選填')}${pf('waist', '腰圍', 'cm', '選填')}</div>
      <p class="note">有每日體重紀錄時，計算會改用趨勢體重（目前 ${f1(currentWeight())} kg）。</p>
    </div>
  </section>
  <section class="card"><h2>活動量</h2>${optList(ACT.map(a => ({...a, d: a.d + `・× ${a.f}`})), p.activity, 'pf-opt', 'activity')}</section>
  <section class="card"><h2>目標</h2>${optList(GOALS, p.goal, 'pf-opt', 'goal')}</section>
  <section class="card"><h2>蛋白質需求</h2>${optList(PMODES, p.pmode, 'pf-opt', 'pmode', recPmode(p))}
    <details class="more"><summary>進階：自訂倍數、計算基準、熱量</summary>
      <div class="stack" style="gap:12px;margin-top:8px">
        <div class="grid2">${pf('pcustom', '蛋白質（每公斤）', 'g', '不填用上面的建議')}${pf('fatPct', '脂肪佔熱量', '%', '預設 25')}</div>
        <div class="grid2">${pf('kcalCustom', '自訂每日熱量', 'kcal', '不填自動計算')}${pf('waterCustom', '自訂喝水量', 'mL', '不填自動計算')}</div>
        <div class="field"><span>蛋白質用哪個體重計算</span>${seg([['current', '目前體重'], ['target', '目標體重']], p.pbase === 'target' ? 'target' : 'current', 'pf-pbase', '計算基準')}</div>
        <p class="note">體重明顯過重時，用目標體重算蛋白質比較合理。</p>
        <div class="field"><span>基礎代謝公式</span>${seg([['auto', '自動（有體脂用 Katch）'], ['mifflin', 'Mifflin-St Jeor']], p.bmrFormula === 'mifflin' ? 'mifflin' : 'auto', 'pf-bmr', '公式')}</div>
      </div>
    </details>
  </section>
</div>
<div class="stack">
  <section class="result" aria-label="每日建議"><h2 class="h2">你的每日建議</h2><div id="meResult">${resultHTML({...p, weight: currentWeight()})}</div></section>
  <section class="card"><h2>我的食物<span class="right">${S.foods.length} 項</span></h2>
    ${S.foods.length ? `<ul class="results">${S.foods.map(f => `<li style="display:flex;align-items:center"><div class="food-row" style="cursor:default"><div><b>${esc(f.n)}</b><br><span>${esc(f.u)}</span></div><div class="kc">${f0(f.k)} kcal<span>蛋白質 ${f1(f.p)} g</span></div></div><button type="button" class="iconbtn" data-act="food-del" data-id="${esc(f.id)}" aria-label="刪除${esc(f.n)}"><svg aria-hidden="true"><use href="#i-trash"/></svg></button></li>`).join('')}</ul>` : '<p class="muted" style="margin:0">用「營養標示」或「快速輸入」時勾選儲存，常吃的東西就會出現在這裡。</p>'}
  </section>
  <section class="card"><h2>資料與備份</h2>
    <p class="note" style="margin-bottom:12px">${store}</p>
    <div class="grid2">
      <button type="button" class="btn" data-act="export-csv"><svg width="18" height="18" aria-hidden="true"><use href="#i-down"/></svg>每日摘要 CSV</button>
      <button type="button" class="btn" data-act="export-items"><svg width="18" height="18" aria-hidden="true"><use href="#i-down"/></svg>飲食明細 CSV</button>
      <button type="button" class="btn" data-act="export-json"><svg width="18" height="18" aria-hidden="true"><use href="#i-down"/></svg>完整備份 JSON</button>
      <label class="btn" style="cursor:pointer"><svg width="18" height="18" aria-hidden="true"><use href="#i-up"/></svg>匯入備份<input type="file" accept=".json,application/json" id="importFile" class="sr"></label>
    </div>
    <div id="importConfirm"></div>
    <hr class="divider">
    <button type="button" class="btn danger" data-act="wipe" id="wipeBtn">刪除所有資料</button>
  </section>
  <section class="card"><h2>計算依據</h2>
    <ul class="small muted" style="margin:0;padding-left:1.2em;display:grid;gap:6px">
      <li>基礎代謝：Mifflin-St Jeor 公式（1990）；有體脂率時用 Katch-McArdle（370 + 21.6 × 去脂體重）。每日消耗 = 基礎代謝 × 活動係數 1.2–1.9。</li>
      <li>蛋白質：成人建議攝取量 0.8 g/公斤（美國 IOM）；運動者 1.4–2.0 g/公斤（ISSN 2017）；重量訓練約 1.6 g/公斤後增肌效益趨緩、上限約 2.2（Morton 等 2018 統合分析）；65 歲以上 1.0–1.2 g/公斤（PROT-AGE 2013）；每餐約 0.4 g/公斤（Schoenfeld 與 Aragon 2018）。</li>
      <li>脂肪佔熱量 20–35%（預設 25%），碳水為剩餘熱量；膳食纖維每 1,000 kcal 14 g（IOM）。</li>
      <li>BMI 18.5／24／27 分界與腰圍男 ≥ 90、女 ≥ 80 cm 為國健署標準；腰高比 0.5 參考 Ashwell 2012。</li>
      <li>食物數值：USDA FoodData Central、衛福部食品營養成分資料庫、國健署食物代換表；外食為一般估計，以包裝標示為準。</li>
      <li>這是生活紀錄工具，不是醫療建議。有腎臟病、糖尿病、懷孕或其他疾病，熱量與蛋白質請依醫師或營養師建議。</li>
    </ul>
  </section>
</div></div>`;
}
function meInput(e) {
  const el = e.target, key = el.dataset.pf; if (!key) return;
  if (key === 'name') { S.profile.name = el.value.trim().slice(0, 20); saveProfileSoon(); return; }
  const r = parsePF(key, el.value.trim());
  el.setAttribute('aria-invalid', String(!r.ok));
  if (!r.ok) return;
  S.profile[key] = r.v; saveProfileSoon();
  const box = $('#meResult'); if (box) box.innerHTML = resultHTML({...S.profile, weight: currentWeight()});
}
let pfTimer = 0;
function saveProfileSoon() { clearTimeout(pfTimer); pfTimer = setTimeout(saveProfile, 500); }

/* ===== 匯出與匯入 ===== */
async function saveFile(name, text) {
  try {
    const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (dl) { await dl.save({filename: name, data: text}); return; }
  } catch (e) { if (e && e.code === 'declined') return; if (e && e.code !== 'unavailable' && e.code !== 'not_granted') { toast('這裡無法下載檔案，請在瀏覽器開啟後再試'); return; } }
  try {
    const url = URL.createObjectURL(new Blob([text], {type: name.endsWith('.json') ? 'application/json' : 'text/csv'}));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (e) { toast('無法下載檔案'); }
}
const csvCell = x => { const s = String(x ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function exportCSV(kind) {
  const dates = Object.keys(S.days).sort();
  let rows;
  if (kind === 'items') {
    rows = [['日期', '餐別', '食物', '份量', '熱量kcal', '蛋白質g', '碳水g', '脂肪g', '膳食纖維g']];
    for (const d of dates) for (const it of S.days[d].items || []) rows.push([d, (MEALS.find(m => m.k === it.meal) || MEALS[3]).n, it.n, qtyLabel(it), r1(it.k), r1(it.p), r1(it.c), r1(it.f), r1(it.fb)]);
  } else {
    rows = [['日期', '熱量kcal', '蛋白質g', '碳水g', '脂肪g', '膳食纖維g', '喝水mL', '體重kg', '體脂率%', '腰圍cm']];
    for (const d of dates) { const x = S.days[d], t = dayTotals(x); rows.push([d, r1(t.k), r1(t.p), r1(t.c), r1(t.f), r1(t.fb), x.water || '', x.weight || '', x.bf || '', x.waist || '']); }
  }
  saveFile(`柴柴手帳-${kind === 'items' ? '飲食明細' : '每日摘要'}-${todayStr()}.csv`, '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\n'));
}
function exportJSON() {
  saveFile(`柴柴手帳-備份-${todayStr()}.json`, JSON.stringify({app: 'shiba-notebook', v: 1, exportedAt: new Date().toISOString(), profile: S.profile, foods: S.foods, recent: S.recent, days: S.days}, null, 1));
}
let importData = null;
function importFile(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const d = JSON.parse(fr.result);
      if (!d || d.app !== 'shiba-notebook' || !d.profile || typeof d.days !== 'object') throw new Error('bad');
      importData = d;
      $('#importConfirm').innerHTML = `<div class="formula" style="margin-top:12px">這份備份有 ${Object.keys(d.days).length} 天的紀錄。匯入會取代目前所有資料。<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn primary" data-act="import-go">確定匯入</button><button type="button" class="btn" data-act="import-cancel">取消</button></div></div>`;
    } catch (e) { toast('這不是柴柴手帳的備份檔'); }
  };
  fr.readAsText(file);
}
function applyImport() {
  const d = importData; if (!d) return;
  const old = Object.keys(S.days);
  S.profile = d.profile; S.foods = d.foods || []; S.recent = d.recent || [];
  S.days = {};
  for (const [k, x] of Object.entries(d.days)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && x) S.days[k] = {date: k, items: x.items || [], water: x.water || 0, weight: x.weight || 0, bf: x.bf || 0, waist: x.waist || 0};
  saveProfile();
  for (const k of new Set([...old, ...Object.keys(S.days)])) saveDay(k);
  importData = null; toast('匯入完成'); render();
}
function wipeAll() {
  const dates = Object.keys(S.days);
  S.days = {}; S.foods = []; S.recent = []; S.profile = null;
  for (const k of dates) saveDay(k);
  if (S.mode === 'cloud') queueWrite(profPath, DEL); else writeLocalSoon();
  UI.onb = null; location.hash = ''; render(); toast('已刪除所有資料');
}

/* ===== 初次設定 ===== */
function renderOnboarding(v) {
  if (!UI.onb) UI.onb = {step: 1, d: {name: '', sex: '', age: '', height: '', weight: '', activity: 'light', goal: 'keep', pmode: '', bodyFat: '', targetWeight: ''}};
  const o = UI.onb, d = o.d;
  const says = ['汪！我是柴柴。先告訴我一些基本資料，我幫你算每天要吃多少。', '平常的活動量大概是哪一種？選最接近的就好。', '最後，你的目標是什麼？蛋白質我也幫你挑好了。'][o.step - 1];
  const paws = [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" style="color:${i <= o.step ? 'var(--shiba)' : 'var(--line)'}"><use href="#i-paw"/></svg>`).join('') + `<span>第 ${o.step} 步，共 3 步</span>`;
  const f = (k, label, unit, ph) => `<label class="field"><span>${label}</span><div class="unit"><input data-ob="${k}" inputmode="decimal" autocomplete="off" value="${esc(d[k])}" placeholder="${ph}"><em>${unit}</em></div></label>`;
  let body = '';
  if (o.step === 1) body = `<div class="card stack" style="gap:14px">
    <div class="field"><span>生理性別（代謝公式需要）</span>${seg([['m', '男'], ['f', '女']], d.sex, 'ob-sex', '生理性別')}</div>
    <div class="grid3">${f('age', '年齡', '歲', '例如 28')}${f('height', '身高', 'cm', '例如 172')}${f('weight', '體重', 'kg', '例如 68')}</div>
    <label class="field"><span>暱稱（選填）</span><input class="input" data-ob="name" autocomplete="off" value="${esc(d.name)}" placeholder="柴柴會這樣叫你"></label>
    <p class="note" id="obErr"></p></div>`;
  else if (o.step === 2) body = `<div class="card">${optList(ACT, d.activity, 'ob-opt', 'activity')}</div>`;
  else {
    const rec = recPmode({...d, age: +d.age});
    if (!d.pmode) d.pmode = rec;
    body = `<div class="card"><h2>目標</h2>${optList(GOALS, d.goal, 'ob-opt', 'goal')}</div>
    <div class="card"><h2>蛋白質需求</h2>${optList(PMODES, d.pmode, 'ob-opt', 'pmode', rec)}
      <details class="more"><summary>選填：體脂率、目標體重</summary><div class="grid2" style="margin-top:8px">${f('bodyFat', '體脂率', '%', '不知道可以不填')}${f('targetWeight', '目標體重', 'kg', '例如 65')}</div></details></div>
    <section class="result" style="margin-top:14px"><h2 class="h2">你的每日建議</h2><div id="obResult">${resultHTML(obProfile())}</div></section>`;
  }
  v.innerHTML = `<div class="onb">
<div class="onb-head">${dogSVG(o.step === 3 ? 'happy' : 'wait')}<p class="bubble">${says}</p></div>
<div class="paws">${paws}</div>
<h1 class="vtitle" style="margin-bottom:14px">${['先認識你', '你的日常', '你的目標'][o.step - 1]}</h1>
<div class="stack">${body}</div>
<div class="onb-actions">${o.step > 1 ? '<button type="button" class="btn" data-act="ob-back">上一步</button>' : ''}<button type="button" class="btn primary" data-act="ob-next" id="obNext">${o.step === 3 ? '開始記錄' : '下一步'}</button></div>
<p class="note" style="margin-top:14px">資料只用來計算你的建議量。${S.mode === 'cloud' ? '會存在你的 Claude 帳號，只有你看得到。' : '目前存在這個瀏覽器。'}</p>
</div>`;
  obValidate();
}
function obProfile() {
  const d = UI.onb.d;
  return {name: d.name.trim(), sex: d.sex, age: Math.round(+d.age), height: +d.height, weight: +d.weight, activity: d.activity, goal: d.goal,
    pmode: d.pmode || recPmode({...d, age: +d.age}), bodyFat: parsePF('bodyFat', d.bodyFat).v || 0, targetWeight: parsePF('targetWeight', d.targetWeight).v || 0, pbase: 'current'};
}
function obValidate() {
  const o = UI.onb, d = o.d, btn = $('#obNext'); if (!btn) return true;
  let msg = '';
  if (o.step === 1) {
    if (!d.sex) msg = '請選擇生理性別';
    else if (!parsePF('age', d.age).ok) msg = d.age ? '年齡請填 10–100' : '請填年齡';
    else if (!parsePF('height', d.height).ok) msg = d.height ? '身高請填 100–230 cm' : '請填身高';
    else if (!parsePF('weight', d.weight).ok) msg = d.weight ? '體重請填 25–300 kg' : '請填體重';
  }
  if (o.step === 3) { if (!parsePF('bodyFat', d.bodyFat).ok) msg = '體脂率請填 3–60%，或留空'; else if (!parsePF('targetWeight', d.targetWeight).ok) msg = '目標體重請填 25–300 kg，或留空'; }
  btn.disabled = !!msg;
  const err = $('#obErr'); if (err) err.textContent = msg;
  return !msg;
}
function obInput(e) {
  const k = e.target.dataset.ob; if (!k) return;
  UI.onb.d[k] = e.target.value;
  obValidate();
  const r = $('#obResult'); if (r && obValidate()) r.innerHTML = resultHTML(obProfile());
}
function obFinish() {
  S.profile = obProfile();
  const today = todayStr(), day = getDay(today, true);
  if (!(day.weight > 0)) day.weight = S.profile.weight;
  saveProfile(); saveDay(today);
  UI.onb = null; location.hash = '#today'; UI.view = 'today'; UI.date = today; render();
  toast('設定完成！從第一餐開始記錄吧');
}

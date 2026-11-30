/* ===== 新增／編輯食物（底部面板）===== */
let SH = null;
function openAdd(meal) {
  SH = {mode: 'add', tab: 'search', meal: meal || defaultMeal(), q: '', cat: S.recent.length ? 'recent' : 'pro', sel: null, qty: 1, gm: false, editId: null,
    lb: {n: '', basis: '100', k: '', p: '', c: '', f: '', amt: '', sg: '', save: true}, qk: {n: '', k: '', p: '', c: '', f: '', save: false}};
  showSheet();
  setTimeout(() => { const i = $('#shQ'); if (i && matchMedia('(min-width:720px)').matches) i.focus(); }, 60);
}
function openEdit(id) {
  const day = getDay(UI.date), it = (day.items || []).find(x => x.id === id); if (!it) return;
  SH = {mode: 'edit', meal: it.meal || 's', editId: id, q: '', cat: 'recent', lb: {}, qk: {n: it.n, k: it.k, p: it.p, c: it.c || '', f: it.f || '', save: false}};
  if (it.b) { SH.tab = 'detail'; SH.sel = {id: it.fid, n: it.n, u: it.b.u, g: it.b.g, k: it.b.k, p: it.b.p, c: it.b.c, f: it.b.f, fb: it.b.fb || 0, note: ''}; SH.qty = it.q; SH.gm = !!it.gm; }
  else SH.tab = 'quick';
  showSheet();
}
function showSheet() { renderSheet(); $('#sheet').hidden = false; document.documentElement.style.overflow = 'hidden'; }
function closeSheet() { $('#sheet').hidden = true; SH = null; document.documentElement.style.overflow = ''; }
function seg(items, cur, act, label) {
  return `<div class="seg" role="group" aria-label="${label}">${items.map(([k, n]) => `<button type="button" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
}
function fieldNum(id, label, val, unit, ph) {
  return `<label class="field"><span>${label}</span><div class="unit"><input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(val)}" placeholder="${ph || ''}"><em>${unit}</em></div></label>`;
}
function renderSheet() {
  if (!SH) return;
  const p = $('#panel'), meal = MEALS.find(m => m.k === SH.meal).n;
  const title = SH.mode === 'edit' ? '修改紀錄' : SH.tab === 'detail' ? '份量' : '記錄飲食';
  let body = seg(MEALS.map(m => [m.k, m.n]), SH.meal, 'sh-meal', '餐別');
  let foot = '';
  if (SH.mode === 'add' && SH.tab !== 'detail') body += seg([['search', '搜尋食物'], ['label', '營養標示'], ['quick', '快速輸入']], SH.tab, 'sh-tab', '輸入方式');
  if (SH.tab === 'search') {
    body += `<label class="field"><span class="sr">搜尋食物</span><div class="unit"><input id="shQ" class="input" type="text" enterkeyhint="search" autocomplete="off" placeholder="搜尋：雞胸、蛋、豆漿、便當…" value="${esc(SH.q)}"><em><svg width="18" height="18" aria-hidden="true"><use href="#i-search"/></svg></em></div></label>
<div class="chips" role="group" aria-label="分類">${CATS.map(c => `<button type="button" class="chip" data-act="sh-cat" data-v="${c.k}" aria-pressed="${!SH.q && SH.cat === c.k}">${c.n}</button>`).join('')}</div>
<ul class="results" id="shResults">${resultsHTML()}</ul>
<p class="note">找不到？用「營養標示」照包裝輸入，或用「快速輸入」直接填熱量和蛋白質。數值為一般估計，外食依店家差異很大。</p>`;
    foot = `<button type="button" class="btn" data-act="close-sheet">完成</button>`;
  } else if (SH.tab === 'detail') {
    const f = SH.sel, canG = f.g > 0;
    const presets = SH.gm ? [50, 100, 150, 200, 300] : [0.5, 1, 1.5, 2, 3];
    body += `<div><div class="h2" style="margin:0">${esc(f.n)}</div><p class="note">1 份 = ${esc(f.u)}${f.note ? '・' + esc(f.note) : ''}</p></div>
${canG ? seg([['u', '以份量計'], ['g', '以公克計']], SH.gm ? 'g' : 'u', 'sh-gm', '計量方式') : ''}
<div class="stepper"><button type="button" data-act="qty-dec" aria-label="減少">−</button><input id="shQty" inputmode="decimal" autocomplete="off" value="${esc(SH.qty)}" aria-label="數量"><button type="button" data-act="qty-inc" aria-label="增加">＋</button><span class="muted">${SH.gm ? '公克' : '份'}</span></div>
<div class="chips" role="group" aria-label="常用份量">${presets.map(x => `<button type="button" class="chip" data-act="qty-set" data-v="${x}" aria-pressed="${+SH.qty === x}">${SH.gm ? x + ' g' : '× ' + x}</button>`).join('')}</div>
<div class="preview" id="shPrev">${previewHTML(detailValues())}</div>`;
    foot = SH.mode === 'edit'
      ? `<button type="button" class="btn danger" data-act="sh-delete"><svg width="18" height="18" aria-hidden="true"><use href="#i-trash"/></svg>刪除</button><button type="button" class="btn primary" data-act="sh-save-detail">儲存</button>`
      : `<button type="button" class="btn" data-act="sh-back">返回</button><button type="button" class="btn primary" data-act="sh-save-detail">加入${meal}</button>`;
  } else if (SH.tab === 'label') {
    const l = SH.lb;
    body += `<label class="field"><span>食物名稱</span><input id="lb-n" class="input" autocomplete="off" value="${esc(l.n)}" placeholder="例如：某牌高蛋白優格"></label>
${seg([['100', '每 100 g（mL）'], ['serv', '每 1 份']], l.basis, 'lb-basis', '標示基準')}
<div class="grid2">${fieldNum('lb-k', '熱量', l.k, 'kcal')}${fieldNum('lb-p', '蛋白質', l.p, 'g')}${fieldNum('lb-c', '碳水化合物', l.c, 'g', '選填')}${fieldNum('lb-f', '脂肪', l.f, 'g', '選填')}</div>
<div class="grid2">${l.basis === '100' ? fieldNum('lb-amt', '吃了多少', l.amt, 'g', '例如 150') : fieldNum('lb-amt', '吃了幾份', l.amt, '份', '例如 1') + fieldNum('lb-sg', '每份幾公克', l.sg, 'g', '選填')}</div>
<div class="preview" id="lbPrev">${previewHTML(labelValues())}</div>
<label class="check"><input type="checkbox" id="lb-save" ${l.save ? 'checked' : ''}> 存到「我的食物」，下次直接搜尋</label>`;
    foot = `<button type="button" class="btn primary wide" data-act="sh-save-label" id="lbBtn">加入${meal}</button>`;
  } else {
    const q = SH.qk;
    body += `<label class="field"><span>名稱${SH.mode === 'edit' ? '' : '（選填）'}</span><input id="qk-n" class="input" autocomplete="off" value="${esc(q.n)}" placeholder="例如：公司樓下的便當"></label>
<div class="grid2">${fieldNum('qk-k', '熱量', q.k, 'kcal')}${fieldNum('qk-p', '蛋白質', q.p, 'g')}${fieldNum('qk-c', '碳水化合物', q.c, 'g', '選填')}${fieldNum('qk-f', '脂肪', q.f, 'g', '選填')}</div>
${SH.mode === 'edit' ? '' : `<label class="check"><input type="checkbox" id="qk-save" ${q.save ? 'checked' : ''}> 存到「我的食物」，下次一鍵加入</label>`}
<p class="note">只知道熱量也可以，蛋白質不確定就填 0。</p>`;
    foot = SH.mode === 'edit'
      ? `<button type="button" class="btn danger" data-act="sh-delete"><svg width="18" height="18" aria-hidden="true"><use href="#i-trash"/></svg>刪除</button><button type="button" class="btn primary" data-act="sh-save-quick">儲存</button>`
      : `<button type="button" class="btn primary wide" data-act="sh-save-quick">加入${meal}</button>`;
  }
  p.innerHTML = `<div class="panel-h"><h2 id="sheetTitle">${title}</h2><button type="button" class="iconbtn x" data-act="close-sheet" aria-label="關閉"><svg aria-hidden="true"><use href="#i-x"/></svg></button></div>
<div class="panel-b">${body}</div><div class="panel-f">${foot}</div>`;
}
function searchFoods() {
  const q = SH.q.trim().toLowerCase().replace(/\s+/g, '');
  const all = allFoods();
  if (q) {
    /* 排序：名稱或別名完全相同 > 名稱開頭相同 > 只是包含；同分時最近吃過的優先 */
    const score = f => {
      const words = (f.a || '').toLowerCase().split(/\s+/), name = f.n.toLowerCase();
      if (!(name + (f.a || '').toLowerCase()).replace(/\s+/g, '').includes(q)) return 0;
      return words.includes(q) || name === q ? 3 : name.startsWith(q) ? 2 : 1;
    };
    const rec = f => S.recent.indexOf(f.id) + 1 || 99;
    return all.map((f, i) => ({f, s: score(f), i})).filter(x => x.s > 0)
      .sort((a, b) => b.s - a.s || rec(a.f) - rec(b.f) || a.i - b.i).map(x => x.f);
  }
  if (SH.cat === 'recent') return S.recent.map(id => all.find(f => f.id === id)).filter(Boolean);
  return all.filter(f => f.cat === SH.cat);
}
function resultsHTML() {
  const list = searchFoods();
  if (!list.length) {
    if (SH.q) return `<li class="noresult">找不到「${esc(SH.q)}」。試試換個說法，或用「營養標示」「快速輸入」。</li>`;
    if (SH.cat === 'recent') return '<li class="noresult">還沒有最近吃過的食物，先從分類裡挑一個吧。</li>';
    if (SH.cat === 'mine') return '<li class="noresult">還沒有自訂食物。用「營養標示」或「快速輸入」時勾選儲存，就會出現在這裡。</li>';
    return '<li class="noresult">這個分類沒有資料。</li>';
  }
  return list.slice(0, 60).map(f => `<li><button type="button" class="food-row" data-act="pick" data-fid="${esc(f.id)}"><div><b>${esc(f.n)}</b><br><span>${esc(f.u)}${f.note ? '・' + esc(f.note) : ''}</span></div><div class="kc">${f0(f.k)} kcal<span>蛋白質 ${f1(f.p)} g</span></div></button></li>`).join('');
}
function previewHTML(v) {
  if (!v) return `<div style="grid-column:1/-1"><span>填好數字就會算出來</span></div>`;
  return `<div><b>${f0(v.k)}</b><span>kcal</span></div><div><b>${f1(v.p)}</b><span>蛋白質 g</span></div><div><b>${f1(v.c)}</b><span>碳水 g</span></div><div><b>${f1(v.f)}</b><span>脂肪 g</span></div>`;
}
function detailValues() {
  const f = SH.sel, q = num(SH.qty); if (!f || !(q > 0)) return null;
  const x = SH.gm ? q / (f.g || 100) : q;
  return {k: f.k * x, p: f.p * x, c: f.c * x, f: f.f * x, fb: (f.fb || 0) * x};
}
function labelValues() {
  const l = SH.lb, k = num(l.k), p = num(l.p), amt = num(l.amt);
  if (k == null || p == null || !(amt > 0)) return null;
  const x = l.basis === '100' ? amt / 100 : amt;
  return {k: k * x, p: p * x, c: (num(l.c) || 0) * x, f: (num(l.f) || 0) * x, fb: 0};
}
function sheetInput(e) {
  const t = e.target, id = t.id;
  if (id === 'shQ') { SH.q = t.value; $('#shResults').innerHTML = resultsHTML(); document.querySelectorAll('[data-act="sh-cat"]').forEach(b => b.setAttribute('aria-pressed', String(!SH.q && SH.cat === b.dataset.v))); return; }
  if (id === 'shQty') { SH.qty = t.value; $('#shPrev').innerHTML = previewHTML(detailValues()); return; }
  if (id.startsWith('lb-')) { const k = id.slice(3); SH.lb[k] = t.type === 'checkbox' ? t.checked : t.value; const pv = $('#lbPrev'); if (pv) pv.innerHTML = previewHTML(labelValues()); return; }
  if (id.startsWith('qk-')) { const k = id.slice(3); SH.qk[k] = t.type === 'checkbox' ? t.checked : t.value; }
}
function entryFrom(food, q, gm) {
  const x = gm ? q / (food.g || 100) : q;
  return {id: uid(), meal: SH.meal, fid: food.id || null, n: food.n, q: r1(q), gm: !!gm,
    b: {u: food.u, g: food.g || 0, k: food.k, p: food.p, c: food.c || 0, f: food.f || 0, fb: food.fb || 0},
    k: r1(food.k * x), p: r1(food.p * x), c: r1((food.c || 0) * x), f: r1((food.f || 0) * x), fb: r1((food.fb || 0) * x), t: Date.now()};
}
function commitEntry(entry, msg) {
  const day = getDay(UI.date, true);
  if (SH.mode === 'edit') {
    const i = day.items.findIndex(x => x.id === SH.editId);
    if (i >= 0) { entry.id = SH.editId; entry.t = day.items[i].t; day.items[i] = entry; }
  } else day.items.push(entry);
  saveDay(UI.date);
  if (entry.fid) { pushRecent(entry.fid); saveProfile(); }
  const m = MEALS.find(x => x.k === entry.meal).n;
  closeSheet(); render();
  toast(msg || (SH && SH.mode === 'edit' ? '已更新' : `已加入${m}：${entry.n}`));
}
function saveDetail() {
  const q = num(SH.qty);
  if (!(q > 0)) { toast('請輸入大於 0 的數量'); return; }
  const wasEdit = SH.mode === 'edit';
  commitEntry(entryFrom(SH.sel, q, SH.gm), wasEdit ? '已更新紀錄' : null);
}
function saveLabel() {
  const l = SH.lb, k = num(l.k), p = num(l.p), amt = num(l.amt);
  if (k == null || p == null) { toast('請填熱量和蛋白質（不知道就填 0）'); return; }
  if (!(amt > 0)) { toast(l.basis === '100' ? '請填吃了幾公克' : '請填吃了幾份'); return; }
  const sg = num(l.sg);
  const food = {id: null, n: l.n.trim() || '營養標示食物', u: l.basis === '100' ? '100 g' : (sg > 0 ? `1 份（${r1(sg)} g）` : '1 份'), g: l.basis === '100' ? 100 : (sg > 0 ? sg : 0),
    k, p, c: num(l.c) || 0, f: num(l.f) || 0, fb: 0};
  if (l.save) { food.id = 'my-' + uid(); S.foods.unshift({id: food.id, n: food.n, a: '', u: food.u, g: food.g, k, p, c: food.c, f: food.f, fb: 0}); saveProfile(); }
  const gm = l.basis === '100';
  commitEntry(entryFrom(food, amt, gm), null);
}
function saveQuick() {
  const q = SH.qk, k = num(q.k), p = num(q.p);
  if (k == null) { toast('請至少填熱量'); return; }
  const n = (q.n || '').trim() || '快速輸入';
  if (SH.mode === 'edit') {
    commitEntry({id: SH.editId, meal: SH.meal, fid: null, n, u: '自行輸入', k: r1(k), p: r1(p || 0), c: r1(num(q.c) || 0), f: r1(num(q.f) || 0), fb: 0, t: Date.now()}, '已更新紀錄');
    return;
  }
  if (q.save) {
    const food = {id: 'my-' + uid(), n, a: '', u: '1 份', g: 0, k, p: p || 0, c: num(q.c) || 0, f: num(q.f) || 0, fb: 0};
    S.foods.unshift(food); saveProfile();
    commitEntry(entryFrom(food, 1, false), null); return;
  }
  commitEntry({id: uid(), meal: SH.meal, fid: null, n, u: '自行輸入', k: r1(k), p: r1(p || 0), c: r1(num(q.c) || 0), f: r1(num(q.f) || 0), fb: 0, t: Date.now()}, null);
}
function deleteItem(id) {
  const date = UI.date, day = getDay(date, true), i = day.items.findIndex(x => x.id === id); if (i < 0) return;
  const [it] = day.items.splice(i, 1);
  saveDay(date); render();
  toast(`已刪除「${it.n}」`, () => { const d = getDay(date, true); d.items.splice(Math.min(i, d.items.length), 0, it); saveDay(date); render(); });
}
function copyYesterday(meal) {
  const date = UI.date, src = (getDay(addDays(date, -1)).items || []).filter(it => (it.meal || 's') === meal);
  if (!src.length) return;
  const day = getDay(date, true), ids = [];
  for (const it of src) { const c = clone(it); c.id = uid(); c.t = Date.now(); ids.push(c.id); day.items.push(c); }
  saveDay(date); render();
  toast(`已複製 ${src.length} 項`, () => { const d = getDay(date, true); d.items = d.items.filter(x => !ids.includes(x.id)); saveDay(date); render(); });
}

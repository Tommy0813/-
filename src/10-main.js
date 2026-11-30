/* ===== 事件 ===== */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, ds = b.dataset;
  switch (act) {
    case 'add': if (S.profile) openAdd(ds.meal); break;
    case 'close-sheet': closeSheet(); break;
    case 'undo': if (UI.undo) { const f = UI.undo; UI.undo = null; $('#toast').hidden = true; f(); } break;
    case 'go-local': clearTimeout(loadTimer); S.mode = 'local'; DB = null; startLocal(); break;
    case 'day-prev': UI.date = addDays(UI.date, -1); render(); break;
    case 'day-next': if (UI.date < todayStr()) { UI.date = addDays(UI.date, 1); render(); } break;
    case 'day-today': UI.date = todayStr(); render(); break;
    case 'goto-day': UI.date = ds.date; location.hash = '#today'; break;
    case 'edit': openEdit(ds.id); break;
    case 'del': deleteItem(ds.id); break;
    case 'copy-y': copyYesterday(ds.meal); break;
    case 'water': {
      const day = getDay(UI.date, true), i = +ds.i, filled = Math.floor((day.water || 0) / 250);
      day.water = i === filled ? (i - 1) * 250 : i * 250; saveDay(UI.date); render(); break;
    }
    case 'sh-meal': SH.meal = ds.v; renderSheet(); break;
    case 'sh-tab': SH.tab = ds.v; renderSheet(); break;
    case 'sh-cat': SH.cat = ds.v; SH.q = ''; renderSheet(); break;
    case 'pick': { const f = findFood(ds.fid); if (!f) break; SH.sel = f; SH.tab = 'detail'; SH.gm = false; SH.qty = 1; renderSheet(); break; }
    case 'sh-back': SH.tab = 'search'; SH.sel = null; renderSheet(); break;
    case 'sh-gm': {
      const toG = ds.v === 'g'; if (toG === SH.gm) break;
      const q = num(SH.qty) || 1, g = SH.sel.g || 100;
      SH.qty = toG ? Math.round(q * g) : r1(q / g); SH.gm = toG; renderSheet(); break;
    }
    case 'qty-dec': case 'qty-inc': {
      const st = SH.gm ? 10 : 0.5, q = num(SH.qty) || 0;
      SH.qty = r1(Math.max(SH.gm ? 10 : 0.5, q + (act === 'qty-inc' ? st : -st))); renderSheet(); break;
    }
    case 'qty-set': SH.qty = +ds.v; renderSheet(); break;
    case 'lb-basis': SH.lb.basis = ds.v; renderSheet(); break;
    case 'sh-save-detail': saveDetail(); break;
    case 'sh-save-label': saveLabel(); break;
    case 'sh-save-quick': saveQuick(); break;
    case 'sh-delete': { const id = SH.editId; closeSheet(); deleteItem(id); break; }
    case 'more-rows': UI.allRows = true; render(); break;
    case 'wrange': UI.chartRange = ds.v === 'all' ? 'all' : +ds.v; render(); break;
    case 'month': UI.trendMonth = ds.v; render(); break;
    case 'body-del': {
      const date = ds.date, day = getDay(date, true), prev = {weight: day.weight, bf: day.bf, waist: day.waist};
      day.weight = 0; day.bf = 0; day.waist = 0; saveDay(date); render();
      toast(`已刪除 ${mdLabel(date)} 的身體數據`, () => { Object.assign(getDay(date, true), prev); saveDay(date); render(); });
      break;
    }
    case 'pf-sex': S.profile.sex = ds.v; saveProfile(); render(); break;
    case 'pf-opt': S.profile[ds.k] = ds.v; saveProfile(); render(); break;
    case 'pf-pbase': S.profile.pbase = ds.v; saveProfile(); render(); break;
    case 'pf-bmr': S.profile.bmrFormula = ds.v; saveProfile(); render(); break;
    case 'food-del': {
      const i = S.foods.findIndex(f => f.id === ds.id); if (i < 0) break;
      const [f] = S.foods.splice(i, 1); saveProfile(); render();
      toast(`已刪除「${f.n}」`, () => { S.foods.splice(i, 0, f); saveProfile(); render(); });
      break;
    }
    case 'export-csv': exportCSV('daily'); break;
    case 'export-items': exportCSV('items'); break;
    case 'export-json': exportJSON(); break;
    case 'import-go': applyImport(); break;
    case 'import-cancel': importData = null; $('#importConfirm').innerHTML = ''; break;
    case 'wipe': {
      if (b.dataset.armed) { wipeAll(); break; }
      b.dataset.armed = '1'; b.textContent = '再按一次確認刪除（無法復原）';
      setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = '刪除所有資料'; } }, 5000);
      break;
    }
    case 'ob-sex': UI.onb.d.sex = ds.v; render(); break;
    case 'ob-opt': UI.onb.d[ds.k] = ds.v; if (ds.k === 'goal' && !UI.onb.pTouched) UI.onb.d.pmode = ''; if (ds.k === 'pmode') UI.onb.pTouched = true; render(); break;
    case 'ob-back': UI.onb.step--; render(); break;
    case 'ob-next': if (!obValidate()) break; if (UI.onb.step < 3) { UI.onb.step++; render(); window.scrollTo(0, 0); } else obFinish(); break;
  }
});
document.addEventListener('input', e => {
  if (SH && $('#panel').contains(e.target)) { sheetInput(e); return; }
  if (e.target.dataset.pf !== undefined) { meInput(e); return; }
  if (e.target.dataset.ob !== undefined) obInput(e);
});
document.addEventListener('change', e => {
  if (e.target.id === 'importFile' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = ''; }
  if (e.target.id === 'bDate') bodyFormDate(e.target.value);
  if (SH && e.target.type === 'checkbox' && $('#panel').contains(e.target)) sheetInput(e);
});
document.addEventListener('submit', e => {
  const form = e.target.closest('[data-form]'); if (!form) return;
  e.preventDefault();
  if (form.dataset.form === 'qweight') {
    const w = num($('#qWeight').value);
    if (!(w >= 25 && w <= 300)) { toast('體重請填 25–300 kg'); return; }
    const day = getDay(UI.date, true); day.weight = r1(w); saveDay(UI.date);
    document.activeElement && document.activeElement.blur(); render(); toast(`已記下 ${f1(w)} kg`);
  }
  if (form.dataset.form === 'body') {
    const date = $('#bDate').value || todayStr();
    if (date > todayStr()) { toast('不能記錄未來的日期'); return; }
    const w = num($('#bW').value), bf = num($('#bBf').value), wa = num($('#bWaist').value);
    if (w == null && bf == null && wa == null) { toast('至少填一項'); return; }
    if (w != null && !(w >= 25 && w <= 300)) { toast('體重請填 25–300 kg'); return; }
    if (bf != null && !(bf >= 3 && bf <= 60)) { toast('體脂率請填 3–60%'); return; }
    if (wa != null && !(wa >= 40 && wa <= 200)) { toast('腰圍請填 40–200 cm'); return; }
    const day = getDay(date, true);
    if (w != null) day.weight = r1(w); if (bf != null) day.bf = r1(bf); if (wa != null) day.waist = r1(wa);
    saveDay(date); document.activeElement && document.activeElement.blur(); render(); toast(`已儲存 ${mdLabel(date)} 的身體數據`);
  }
});
document.addEventListener('focusout', () => { setTimeout(() => { if (UI.renderDirty) { const a = document.activeElement; if (!(a && $('#view').contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) render(); } }, 0); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && SH) closeSheet(); });
window.addEventListener('hashchange', () => { if (S.loaded) { route(); window.scrollTo(0, 0); } });
/* 日期跨過午夜時，自動切到新的一天 */
setInterval(() => { const t = todayStr(); if (UI.lastToday && UI.lastToday !== t && UI.date === UI.lastToday) { UI.date = t; requestRender(); } UI.lastToday = t; }, 60000);
UI.lastToday = todayStr();

/* ===== 啟動 ===== */
(async function boot() {
  $('#brandDog').innerHTML = dogFace('normal');
  $('#bootDog').innerHTML = dogSVG('sniff');
  const c = window.claude;
  if (!c || typeof c.use !== 'function') { startLocal(); return; }
  const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  let u = null, d = null;
  try { [u, d] = await Promise.all([wait(c.use('user'), 9000), wait(c.use('db'), 9000)]); } catch (e) { /* 走本機模式 */ }
  if (S.mode !== 'boot') return;
  if (!u || !d) { startLocal(); return; }
  let id = null;
  try { id = await u.id(); } catch (e) { id = null; }
  if (S.mode !== 'boot') return;
  if (!id) { startLocal('沒有登入，紀錄先存在這台裝置。'); return; }
  startCloud(d, id);
})();

/* ===== 資料狀態與儲存 =====
   雲端模式：claude db，路徑 data/users/<id>/profile（個人設定）與 .../profile/days/<日期>（每日紀錄），只有本人讀得到。
   本機模式：沒有雲端時退回 localStorage。 */
const S = {profile: null, foods: [], recent: [], days: {}, mode: 'boot', uid: null, loaded: false};
const LS_KEY = 'shiba-notebook-v1';
const DEL = {del: true};
let DB = null, profPath = '', daysPath = '';
const pending = new Map();
const inflight = new Set();
let lsTimer = 0, loadTimer = 0, gotProf = false, gotDays = false;

function setSync(state, msg) {
  const el = $('#sync'); if (!el) return;
  const txt = {saving: '儲存中…', ok: '已存到雲端', local: '存在這台裝置', error: msg || '還沒存好', slow: '雲端連線較慢'}[state] || '';
  el.textContent = txt;
  el.title = state === 'local' ? '紀錄存在這個瀏覽器。換手機或電腦時，用「我的」裡的匯出／匯入備份搬資料。' : '';
}
function readLocal() {
  try { const raw = localStorage.getItem(LS_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function writeLocalSoon() {
  clearTimeout(lsTimer);
  lsTimer = setTimeout(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify({profile: S.profile, foods: S.foods, recent: S.recent, days: S.days})); setSync('local'); }
    catch (e) { setSync('error', '這個瀏覽器無法儲存'); }
  }, 250);
}
function startLocal(reason) {
  const saved = readLocal() || {};
  S.mode = 'local';
  if (!S.profile) S.profile = saved.profile || null;
  if (!S.foods.length) S.foods = saved.foods || [];
  if (!S.recent.length) S.recent = saved.recent || [];
  if (!Object.keys(S.days).length) S.days = saved.days || {};
  S.loaded = true;
  setSync('local');
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* 不支援就算了 */ }
  if (reason) toast(reason);
  ready();
}
function startCloud(db, id) {
  DB = db; S.uid = id; S.mode = 'cloud';
  profPath = `data/users/${id}/profile`;
  daysPath = `${profPath}/days`;
  loadTimer = setTimeout(() => {
    if (S.loaded) return;
    $('#bootMsg').textContent = '雲端連線比較慢，再等一下下…';
    $('#bootAlt').hidden = false;
    setSync('slow');
  }, 10000);
  DB.doc(profPath).onSnapshot(snap => {
    if (S.mode !== 'cloud') return;
    gotProf = gotProf || !(snap.metadata && snap.metadata.fromCache);
    if (!pending.has(profPath) && !inflight.has(profPath)) {
      const d = snap.exists ? clone(snap.data()) : null;
      S.profile = d && d.profile ? d.profile : null;
      S.foods = (d && d.foods) || [];
      S.recent = (d && d.recent) || [];
    }
    cloudArrived();
  }, err => cloudFailed(err));
  DB.collection(daysPath).orderBy('date', 'desc').limit(1000).onSnapshot(qs => {
    if (S.mode !== 'cloud') return;
    gotDays = gotDays || !(qs.metadata && qs.metadata.fromCache);
    const next = {};
    for (const doc of qs.docs) { const v = doc.data(); if (v && v.date) next[v.date] = clone(v); }
    for (const [path, data] of pending) {
      if (!path.startsWith(daysPath + '/')) continue;
      const key = path.slice(daysPath.length + 1);
      if (data === DEL) delete next[key]; else next[key] = clone(data);
    }
    S.days = next;
    cloudArrived();
  }, err => cloudFailed(err));
}
/* 兩個監聽都收到伺服器確認過的資料才開始，避免把舊快取誤認為「還沒建立資料」 */
function cloudArrived() {
  if (!S.loaded) {
    if (!(gotProf && gotDays)) return;
    clearTimeout(loadTimer); S.loaded = true; setSync('ok'); ready(); return;
  }
  requestRender();
}
function cloudFailed(err) {
  const code = err && err.code;
  if (S.mode !== 'cloud') return;
  S.mode = 'local'; clearTimeout(loadTimer);
  if (!S.loaded) startLocal(code === 'revoked' ? '' : '暫時連不到雲端，先把紀錄存在這台裝置。');
  else { setSync('local'); toast('雲端連線中斷，接下來的紀錄先存在這台裝置。'); writeLocalSoon(); }
}
function queueWrite(path, data) {
  pending.set(path, data);
  setSync('saving');
  setTimeout(() => flush(path), 400);
}
async function flush(path) {
  if (inflight.has(path) || !pending.has(path) || !DB) return;
  const data = pending.get(path); pending.delete(path); inflight.add(path);
  let ok = false;
  for (let attempt = 0; attempt < 2 && !ok; attempt++) {
    try {
      if (data === DEL) await DB.doc(path).delete(); else await DB.doc(path).set(data);
      ok = true;
    } catch (e) {
      const code = e && e.code;
      if ((code === 'unavailable' || code === 'resource_exhausted') && attempt === 0) { await new Promise(r => setTimeout(r, 800 + Math.random() * 1200)); continue; }
      if (code === 'quota_exceeded') { setSync('error', '雲端空間已滿'); toast('雲端空間已滿，請到「我的」匯出備份後刪除舊紀錄。'); }
      else if (code === 'invalid_argument' || code === 'not_granted' || code === 'revoked') {
        S.mode = 'local'; DB = null; writeLocalSoon();
        toast('你目前的權限無法存到雲端，紀錄改存在這台裝置。');
      } else setSync('error');
      break;
    }
  }
  inflight.delete(path);
  if (ok && !pending.size && !inflight.size) setSync('ok');
  if (pending.has(path)) flush(path);
}
function saveProfile() {
  if (S.mode === 'cloud') queueWrite(profPath, {profile: S.profile, foods: S.foods, recent: S.recent.slice(0, 24), v: 1});
  else writeLocalSoon();
}
function saveDay(date) {
  const d = S.days[date];
  const empty = !d || (!(d.items && d.items.length) && !(d.water > 0) && !(d.weight > 0) && !(d.bf > 0) && !(d.waist > 0));
  if (empty) delete S.days[date];
  if (S.mode === 'cloud') queueWrite(`${daysPath}/${date}`, empty ? DEL : {date, items: d.items || [], water: d.water || 0, weight: d.weight || 0, bf: d.bf || 0, waist: d.waist || 0});
  else writeLocalSoon();
}
function getDay(date, create) {
  if (!S.days[date] && create) S.days[date] = {date, items: [], water: 0, weight: 0, bf: 0, waist: 0};
  return S.days[date] || {date, items: [], water: 0, weight: 0, bf: 0, waist: 0};
}
function pushRecent(fid) {
  S.recent = [fid, ...S.recent.filter(x => x !== fid)].slice(0, 24);
}
function allFoods() { return [...S.foods.map(f => ({...f, cat: 'mine'})), ...FOODS]; }
function findFood(id) { return allFoods().find(f => f.id === id); }
/* 目前用來計算的體重：有體重紀錄就用趨勢體重，否則用個人資料 */
function currentWeight() {
  const s = weightSeries(S.days);
  return s.length ? r1(s[s.length - 1].t) : (S.profile && S.profile.weight) || 60;
}
function T() { return calcTargets(S.profile, currentWeight()); }

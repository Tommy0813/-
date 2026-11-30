/* ===== 畫面路由與「今天」 ===== */
const UI = {view: 'today', date: todayStr(), renderDirty: false, undo: null, onb: null, trendMonth: null, chartRange: 30};
const VIEWS = ['today', 'body', 'trend', 'me'];

function toast(msg, undoFn) {
  const el = $('#toast'); if (!el) return;
  el.innerHTML = `<span>${esc(msg)}</span>${undoFn ? '<button type="button" data-act="undo">復原</button>' : ''}`;
  el.hidden = false; UI.undo = undoFn || null;
  clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; UI.undo = null; }, undoFn ? 6000 : 3800);
}
function requestRender() {
  const a = document.activeElement;
  if (a && $('#view').contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) { UI.renderDirty = true; return; }
  render();
}
function ready() {
  const boot = $('#boot'); if (boot) boot.remove();
  route();
}
function route() {
  const h = (location.hash || '').replace('#', '');
  UI.view = VIEWS.includes(h) ? h : 'today';
  render();
}
function render() {
  UI.renderDirty = false;
  if (!S.loaded) return;
  const onb = !S.profile;
  document.body.classList.toggle('onboarding', onb);
  document.querySelectorAll('[data-tab]').forEach(a => {
    if (a.dataset.tab === UI.view && !onb) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const v = $('#view');
  if (onb) { renderOnboarding(v); return; }
  if (UI.view === 'body') renderBody(v);
  else if (UI.view === 'trend') renderTrend(v);
  else if (UI.view === 'me') renderMe(v);
  else renderToday(v);
}

function dogMood(t, tot) {
  if (!tot.n) return 'wait';
  if (tot.k > t.kcal * 1.1) return 'full';
  if (tot.p >= t.pTarget) return 'happy';
  if (tot.p < t.pMin) return 'hungry';
  return 'normal';
}
function dogSays(t, tot, isToday) {
  const hour = new Date().getHours();
  const name = S.profile.name ? S.profile.name + '，' : '';
  if (!tot.n) {
    if (!isToday) return '這天沒有飲食紀錄。可以按「＋」補記。';
    return hour < 10 ? `${name}早安！今天第一餐吃了什麼？` : `${name}今天還沒記錄喔，從剛剛吃的那一餐開始吧。`;
  }
  const gap = Math.ceil(t.pTarget - tot.p);
  if (tot.k > t.kcal * 1.1) return '今天吃得比較飽。明天照平常吃就好，不需要刻意少吃補回來。';
  if (gap <= 0) return tot.k < t.kcal * 0.7 && isToday ? '蛋白質達標了！熱量還很空，記得把正餐吃完整。' : `蛋白質達標！今天的${S.profile.name || '你'}很棒。`;
  if (tot.p < t.pMin) return `蛋白質還差 ${gap} g，下一餐多一份豆魚蛋肉就差不多。`;
  return `基本量已經夠了，再 ${gap} g 就到目標。`;
}

function renderToday(v) {
  const t = T(), date = UI.date, isToday = date === todayStr();
  const day = getDay(date), tot = dayTotals(day);
  const mood = dogMood(t, tot), remain = t.kcal - tot.k, over = remain < 0;
  const yd = getDay(addDays(date, -1));
  const perMeal = Math.round(0.4 * t.w);
  const pTag = tot.p >= t.pTarget ? '<span class="tag ok">達標</span>' : tot.p >= t.pMin ? '<span class="tag mid">已達最低量</span>' : '<span class="tag">還不夠</span>';
  const gap = t.pTarget - tot.p;
  const mac = (label, val, tgt, color) => `<div class="mac"><div class="k"><span>${label}</span></div><div class="v">${f0(val)}<small> / ${f0(tgt)} g</small></div><div class="track"><i style="width:${clamp(tgt ? val / tgt * 100 : 0, 0, 100)}%;background:${color}"></i></div></div>`;
  const cups = clamp(Math.ceil(t.water / 250), 4, 14), filled = Math.floor((day.water || 0) / 250);
  const ws = weightSeries(S.days), lastT = ws.length ? ws[ws.length - 1] : null;
  const meals = MEALS.map(m => {
    const items = (day.items || []).filter(it => (it.meal || 's') === m.k);
    const sub = tot.meals[m.k];
    const yItems = (yd.items || []).filter(it => (it.meal || 's') === m.k);
    const list = items.length ? `<ul class="items">${items.map(it => `<li class="item">
<button type="button" class="nm" data-act="edit" data-id="${esc(it.id)}"><b>${esc(it.n)}</b><span>${esc(qtyLabel(it))}</span></button>
<div class="kc">${f0(it.k)}<span>P ${f1(it.p)}</span></div>
<button type="button" class="iconbtn" data-act="del" data-id="${esc(it.id)}" aria-label="刪除${esc(it.n)}"><svg aria-hidden="true"><use href="#i-trash"/></svg></button></li>`).join('')}</ul>`
      : `<div class="empty-meal">還沒記錄。<button type="button" class="link" data-act="add" data-meal="${m.k}">＋ 新增</button>${yItems.length ? `<button type="button" class="link" data-act="copy-y" data-meal="${m.k}"><svg width="16" height="16" aria-hidden="true"><use href="#i-copy"/></svg> 複製前一天的${m.n}（${yItems.length} 項）</button>` : ''}</div>`;
    return `<section class="card meal" aria-label="${m.n}">
<div class="meal-h"><h3>${m.n}</h3>${sub.n ? `<span class="sum"><b>${f0(sub.k)}</b> kcal</span><span class="pchip ${sub.p >= perMeal ? 'ok' : ''}" title="每餐約 ${perMeal} g（0.4 g/公斤）最有利肌肉合成">蛋白質 ${f0(sub.p)} g</span>` : ''}
<button type="button" class="iconbtn addm" data-act="add" data-meal="${m.k}" aria-label="新增${m.n}"><svg aria-hidden="true"><use href="#i-plus"/></svg></button></div>${list}</section>`;
  }).join('');

  v.innerHTML = `<div class="today">
<div class="left stack">
  <div class="datebar">
    <button type="button" class="iconbtn" data-act="day-prev" aria-label="前一天"><svg aria-hidden="true"><use href="#i-left"/></svg></button>
    <div><span class="d">${isToday ? '今天' : mdLabel(date)}</span><span class="w">${isToday ? mdLabel(date) + ' ' : ''}${wdLabel(date)}</span></div>
    <button type="button" class="iconbtn" data-act="day-next" aria-label="後一天" ${isToday ? 'disabled style="opacity:.3"' : ''}><svg aria-hidden="true"><use href="#i-right"/></svg></button>
    ${isToday ? '' : '<button type="button" class="link back" data-act="day-today">回到今天</button>'}
  </div>
  <section class="hero" aria-label="今日總覽">
    <p class="bubble">${esc(dogSays(t, tot, isToday))}</p>
    <div class="hero-grid">
      <div class="scene">${sceneSVG(mood, t.kcal ? tot.k / t.kcal : 0)}</div>
      <div class="hero-nums">
        <div><div class="lab">${over ? '超過目標' : '還可以吃'}</div><div class="bignum ${over ? 'over' : ''}">${f0(Math.abs(remain))}<small>kcal</small></div></div>
        <div class="eq"><span>目標</span><b>${f0(t.kcal)}</b><span>已吃</span><b>${f0(tot.k)}</b><span>${over ? '超過' : '剩餘'}</span><b>${f0(Math.abs(remain))}</b></div>
      </div>
    </div>
  </section>
  <section class="card" aria-label="蛋白質與營養素">
    <h2>蛋白質<span class="right">${f1(t.gkg)} g × ${f1(t.pw)} kg${t.useTarget ? '（目標體重）' : ''}</span></h2>
    <div class="pro-top"><span class="v">${f0(tot.p)}<small> / ${f0(t.pTarget)} g</small></span>${pTag}</div>
    <div class="bone" id="bone"></div>
    <p class="fill-hint">${gap > 0 ? `還差 <b>${f0(Math.ceil(gap))}</b> g，大約是 ${esc(fillerText(gap))}。` : `已經吃到 <b>${f1(tot.p / t.w)}</b> g／公斤，記得每餐平均分配。`}</p>
    <p class="note" style="margin-top:4px">每餐 ${perMeal} g 以上（約 0.4 g／公斤）對肌肉合成最有效，綠色標籤代表這餐有吃到。</p>
    <hr class="divider">
    <div class="macros">${mac('碳水', tot.c, t.carbs, 'var(--carb)')}${mac('脂肪', tot.f, t.fat, 'var(--fat)')}${mac('膳食纖維', tot.fb, t.fiber, 'var(--fiber)')}</div>
  </section>
  <section class="card" aria-label="喝水">
    <h2>喝水<span class="right"><b class="num" style="font-size:16px;color:var(--ink)">${f0(day.water || 0)}</b> / ${f0(t.water)} mL</span></h2>
    <div class="water-row">${Array.from({length: cups}, (_, i) => `<button type="button" class="cup" data-act="water" data-i="${i + 1}" aria-label="喝了 ${(i + 1) * 250} mL" aria-pressed="${i < filled}">${cupSVG(i < filled)}</button>`).join('')}</div>
    <p class="note" style="margin-top:6px">一杯 250 mL，點杯子記錄；再點最後一杯可以取消。</p>
  </section>
</div>
<div class="right stack">
  ${meals}
  <section class="card" aria-label="體重">
    <h2>${isToday ? '今天' : mdLabel(date)}的體重${lastT ? `<span class="right">趨勢 ${f1(lastT.t)} kg</span>` : ''}</h2>
    <form class="quick" data-form="qweight">
      <label class="field"><span>體重</span><div class="unit"><input id="qWeight" name="w" inputmode="decimal" autocomplete="off" placeholder="例如 ${f1(currentWeight())}" value="${day.weight > 0 ? day.weight : ''}"><em>kg</em></div></label>
      <button class="btn primary" type="submit">${day.weight > 0 ? '更新' : '記下'}</button>
    </form>
    <p class="note" style="margin-top:8px">每天起床、上完廁所後量最準。腰圍、體脂到「身體」記錄。</p>
  </section>
</div></div>`;
  drawBone($('#bone'), tot.p, t.pMin, t.pTarget);
}
function qtyLabel(it) {
  if (it.b) return it.gm ? `${f0(it.q)} g` : `${f1(it.q)} × ${it.b.u}`;
  return it.u || '自行輸入';
}

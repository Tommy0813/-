/* ===== 身體 ===== */
function latestOf(key) {
  const ds = Object.values(S.days).filter(d => d[key] > 0).sort((a, b) => a.date < b.date ? 1 : -1);
  return ds.length ? {v: ds[0][key], date: ds[0].date} : null;
}
function renderBody(v) {
  const p = S.profile, t = T(), ws = weightSeries(S.days), rate = weeklyRate(ws);
  const w = t.w, bmi = bmiInfo(w, p.height);
  const waistL = latestOf('waist'), waist = waistL ? waistL.v : (p.waist || 0);
  const bfL = latestOf('bf'), bf = bfL ? bfL.v : (p.bodyFat || 0);
  const whtr = waist ? waist / p.height : 0;
  const abd = waist && (p.sex === 'm' ? waist >= 90 : waist >= 80);
  const lbm = bf ? w * (1 - bf / 100) : 0, hm = p.height / 100;
  const ffmi = lbm ? lbm / (hm * hm) : 0, ffmiN = ffmi ? ffmi + 6.1 * (1.8 - hm) : 0;
  const pin = clamp((bmi.b - 15) / 20 * 100, 0, 100);
  const today = todayStr(), td = getDay(today);
  const rows = Object.values(S.days).filter(d => d.weight > 0 || d.bf > 0 || d.waist > 0).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 30);
  const rateTxt = rate == null ? '記錄滿一週會算出每週變化' : `每週 ${rate > 0 ? '+' : ''}${f1(rate)} kg`;
  const sexAdj = p.sex === 'm' ? '+ 5' : '− 161';
  v.innerHTML = `<h1 class="vtitle">身體數據</h1>
<p class="vsub">體重每天會因為水分、鹽分上下 0.5–1 kg，看趨勢線比看單日數字準。</p>
<div class="body-grid">
<div class="stack">
  <section class="card" aria-label="體重趨勢">
    <h2>體重趨勢<span class="right">${seg([['30', '30 天'], ['90', '90 天'], ['all', '全部']], String(UI.chartRange), 'wrange', '期間').replace('class="seg"', 'class="seg" style="display:inline-flex"')}</span></h2>
    ${ws.length >= 2 ? '<div class="fig" id="wchart"></div>' : `<div class="empty-meal" style="padding:24px 4px;min-height:160px;align-content:center">${ws.length ? '再記錄一天體重，就會畫出趨勢線。' : '還沒有體重紀錄。在右邊（手機在下方）填今天的體重開始。'}</div>`}
    <div class="legend"><span><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4" fill="var(--shiba)" opacity=".45"/></svg>每日體重</span><span><svg viewBox="0 0 20 20"><path d="M2 10h16" stroke="var(--shiba)" stroke-width="3"/></svg>趨勢體重</span>${p.targetWeight ? '<span><svg viewBox="0 0 20 20"><path d="M2 10h16" stroke="var(--ok)" stroke-width="2" stroke-dasharray="4 3"/></svg>目標體重</span>' : ''}</div>
  </section>
  <div class="stats">
    <div class="stat"><div class="k">${ws.length ? '趨勢體重' : '體重'}</div><div class="v">${f1(w)}<small>kg</small></div><div class="s">${rateTxt}</div></div>
    <div class="stat"><div class="k">BMI</div><div class="v">${f1(bmi.b)}</div><div class="s">${bmi.c}（國健署標準）</div>
      <div class="scale-wrap"><div class="scale"><i style="width:17.5%;background:var(--water);opacity:.55"></i><i style="width:27.5%;background:var(--ok);opacity:.7"></i><i style="width:15%;background:var(--carb);opacity:.8"></i><i style="width:40%;background:var(--stamp);opacity:.6"></i></div><span class="pin" style="left:${pin}%"></span></div>
      <div class="scale-lab"><span>15</span><span>18.5</span><span>24</span><span>27</span><span>35</span></div></div>
    <div class="stat"><div class="k">腰圍</div><div class="v">${waist ? f1(waist) + '<small>cm</small>' : '—'}</div><div class="s">${waist ? `腰高比 ${(Math.round(whtr * 100) / 100).toFixed(2)}${whtr >= 0.5 ? '，超過 0.5 建議注意' : '，低於 0.5'}${abd ? `；${p.sex === 'm' ? '男性 ≥ 90' : '女性 ≥ 80'} cm 屬腹部肥胖` : ''}` : '量肚臍上緣一圈，吐氣後量'}</div></div>
    <div class="stat"><div class="k">體脂率</div><div class="v">${bf ? f1(bf) + '<small>%</small>' : '—'}</div><div class="s">${bf ? `去脂體重 ${f1(lbm)} kg・FFMI ${f1(ffmiN)}` : '有體脂率就能算去脂體重與 FFMI'}</div></div>
  </div>
  <section class="card" aria-label="熱量怎麼算">
    <h2>你的熱量怎麼算出來</h2>
    <div class="stats">
      <div class="stat"><div class="k">基礎代謝 BMR</div><div class="v">${f0(t.bmr)}<small>kcal</small></div><div class="s">躺著不動一天消耗的熱量</div></div>
      <div class="stat"><div class="k">每日總消耗 TDEE</div><div class="v">${f0(t.tdee)}<small>kcal</small></div><div class="s">BMR × ${t.act.f}（${t.act.n}）</div></div>
      <div class="stat"><div class="k">每日目標</div><div class="v">${f0(t.kcal)}<small>kcal</small></div><div class="s">${t.custom ? '你自訂的熱量' : `${t.goal.n}${t.goal.adj ? `（${t.goal.adj > 0 ? '+' : '−'}${Math.abs(t.goal.adj * 100)}%）` : ''}`}${!t.custom && t.goal.adj ? `，約每週 ${t.weekly > 0 ? '+' : ''}${f1(t.weekly)} kg` : ''}</div></div>
    </div>
    <p class="formula">${t.useKatch
      ? `Katch-McArdle：370 + 21.6 × 去脂體重 <b>${f1(t.lbm)}</b> = <b>${f0(t.bmr)}</b> kcal<br>（不用體脂時 Mifflin-St Jeor 為 <b>${f0(t.mifflin)}</b> kcal）`
      : `Mifflin-St Jeor：10 × <b>${f1(w)}</b> + 6.25 × <b>${f1(p.height)}</b> − 5 × <b>${p.age}</b> ${sexAdj} = <b>${f0(t.bmr)}</b> kcal`}
      ${t.floored ? '<br>減脂熱量已調整為不低於基礎代謝與安全下限。' : ''}</p>
  </section>
</div>
<div class="stack">
  <section class="card" aria-label="記錄身體數據">
    <h2>記錄身體數據</h2>
    <form class="stack" data-form="body" style="gap:12px">
      <label class="field"><span>日期</span><input class="input" type="date" id="bDate" name="date" value="${today}" max="${today}"></label>
      <div class="grid3">
        ${fieldNum('bW', '體重', td.weight || '', 'kg', '例如 70.2')}
        ${fieldNum('bBf', '體脂率', td.bf || '', '%', '選填')}
        ${fieldNum('bWaist', '腰圍', td.waist || '', 'cm', '選填')}
      </div>
      <button class="btn primary" type="submit">儲存</button>
    </form>
  </section>
  <section class="card" aria-label="最近紀錄">
    <h2>最近紀錄</h2>
    ${rows.length ? `<div class="scroll"><table class="loglist"><thead><tr><th>日期</th><th>體重</th><th>體脂</th><th>腰圍</th><th><span class="sr">刪除</span></th></tr></thead><tbody>
    ${rows.slice(0, UI.allRows ? 30 : 8).map(d => `<tr><td>${mdLabel(d.date)}</td><td>${d.weight ? f1(d.weight) : '—'}</td><td>${d.bf ? f1(d.bf) + '%' : '—'}</td><td>${d.waist ? f1(d.waist) : '—'}</td><td style="width:44px"><button type="button" class="iconbtn" data-act="body-del" data-date="${d.date}" aria-label="刪除 ${mdLabel(d.date)} 的身體數據"><svg aria-hidden="true"><use href="#i-trash"/></svg></button></td></tr>`).join('')}
    </tbody></table></div>${rows.length > 8 && !UI.allRows ? '<button type="button" class="link" data-act="more-rows">顯示更多（最近 30 筆）</button>' : ''}` : '<p class="muted" style="margin:0">還沒有紀錄。</p>'}
  </section>
</div></div>`;
  const box = $('#wchart');
  if (box) drawWeightChart(box, ws, p.targetWeight);
}
function bodyFormDate(date) {
  const d = getDay(date);
  const set = (id, val) => { const el = $('#' + id); if (el) el.value = val > 0 ? val : ''; };
  set('bW', d.weight); set('bBf', d.bf); set('bWaist', d.waist);
}
function drawWeightChart(box, series, target) {
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const end = todayStr();
    const start = UI.chartRange === 'all' ? series[0].date : addDays(end, -(+UI.chartRange) + 1);
    let pts = series.filter(s => s.date >= start);
    if (pts.length < 2) pts = series.slice(-2);
    const x0 = pts[0].date, span = Math.max(1, dayDiff(x0, pts[pts.length - 1].date));
    const vals = pts.flatMap(s => [s.w, s.t]);
    if (target > 0) { const lo = Math.min(...vals), hi = Math.max(...vals); if (target > lo - 4 && target < hi + 4) vals.push(target); }
    let lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5);
    if (hi - lo < 2) { hi += 1; lo -= 1; }
    const m = {l: 40, r: 56, t: 14, b: 28};
    const X = d => m.l + dayDiff(x0, d) / span * (W - m.l - m.r);
    const Y = v => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    const step = (hi - lo) > 8 ? 2 : (hi - lo) > 4 ? 1 : 0.5;
    let grid = '';
    for (let g = Math.ceil(lo / step) * step; g <= hi + 1e-9; g += step) grid += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(g) + 4}" text-anchor="end">${f1(g)}</text>`;
    const nT = W < 520 ? 3 : 5; let xt = '';
    for (let i = 0; i < nT; i++) { const d = addDays(x0, Math.round(span * i / (nT - 1))); const dd = parseD(d); xt += `<text x="${X(d)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === nT - 1 ? 'end' : 'middle'}">${dd.getMonth() + 1}/${dd.getDate()}</text>`; }
    const dots = pts.map(s => `<circle cx="${X(s.date)}" cy="${Y(s.w)}" r="3.6" fill="var(--shiba)" opacity=".45"/>`).join('');
    const line = pts.map((s, i) => `${i ? 'L' : 'M'}${X(s.date).toFixed(1)} ${Y(s.t).toFixed(1)}`).join('');
    const last = pts[pts.length - 1];
    const tl = target > 0 && target >= lo && target <= hi ? `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(target)}" y2="${Y(target)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 4"/><text x="${W - m.r + 6}" y="${Y(target) + 4}" style="fill:var(--ok)">目標</text>` : '';
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="體重趨勢圖">${grid}${tl}${dots}<path d="${line}" fill="none" stroke="var(--shiba)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(last.date)}" cy="${Y(last.t)}" r="5" fill="var(--shiba)" stroke="var(--paper)" stroke-width="2"/><text x="${X(last.date) + 9}" y="${Y(last.t) + 5}" style="fill:var(--ink);font-weight:800">${f1(last.t)}</text>${xt}</svg>`;
  };
  draw();
  if (box._ro) box._ro.disconnect();
  const ro = new ResizeObserver(draw); ro.observe(box); box._ro = ro;
}

/* ===== 趨勢與集點卡 ===== */
function stampKind(day, t) {
  if (!day || !(day.items && day.items.length)) return '';
  const p = dayTotals(day).p;
  return p >= t.pTarget ? 'full' : p >= t.pMin ? 'half' : 'none';
}
function renderTrend(v) {
  const t = T(), today = todayStr();
  const mStr = UI.trendMonth || today.slice(0, 7);
  const [yy, mm] = mStr.split('-').map(Number);
  const first = new Date(yy, mm - 1, 1), daysIn = new Date(yy, mm, 0).getDate();
  let cells = '', full = 0, half = 0;
  for (let i = 0; i < first.getDay(); i++) cells += '<div class="sday blank" aria-hidden="true"></div>';
  for (let d = 1; d <= daysIn; d++) {
    const ds = `${yy}-${pad(mm)}-${pad(d)}`, k = stampKind(S.days[ds], t);
    if (k === 'full') full++; if (k === 'half') half++;
    const lab = k === 'full' ? '蛋白質達標' : k === 'half' ? '達到最低量' : k === 'none' ? '有紀錄，蛋白質不足' : '沒有紀錄';
    cells += `<button type="button" class="sday ${ds === today ? 'today' : ''} ${ds > today ? 'future' : ''}" data-act="goto-day" data-date="${ds}" ${ds > today ? 'disabled' : ''} aria-label="${mm}月${d}日：${lab}"><span class="dn">${d}</span>${pawSVG(k)}</button>`;
  }
  const last = n => Array.from({length: n}, (_, i) => addDays(today, -(n - 1) + i));
  const wk = last(7).map(d => S.days[d]).filter(d => d && d.items && d.items.length).map(dayTotals);
  const avg = k => wk.length ? wk.reduce((s, x) => s + x[k], 0) / wk.length : 0;
  const prevM = mm === 1 ? `${yy - 1}-12` : `${yy}-${pad(mm - 1)}`, nextM = mm === 12 ? `${yy + 1}-01` : `${yy}-${pad(mm + 1)}`;
  v.innerHTML = `<h1 class="vtitle">趨勢與集點卡</h1>
<p class="vsub">蛋白質達標的日子蓋一個肉球章，點日期可以回去看那天的紀錄。</p>
<div class="body-grid">
  <section class="card" aria-label="蛋白質集點卡">
    <h2><button type="button" class="iconbtn" data-act="month" data-v="${prevM}" aria-label="上個月"><svg aria-hidden="true"><use href="#i-left"/></svg></button>${yy} 年 ${mm} 月<button type="button" class="iconbtn" data-act="month" data-v="${nextM}" aria-label="下個月" ${nextM > today.slice(0, 7) ? 'disabled style="opacity:.3"' : ''}><svg aria-hidden="true"><use href="#i-right"/></svg></button><span class="right">達標 <b class="num" style="font-size:18px;color:var(--stamp)">${full}</b> 天</span></h2>
    <div class="stampcard">${[...WD].map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>
    <div class="legend"><span>${pawSVG('full')}達到目標 ${f0(t.pTarget)} g</span><span>${pawSVG('half')}達到最低 ${f0(t.pMin)} g（${half} 天）</span></div>
  </section>
  <div class="stack">
    <div class="stats">
      <div class="stat"><div class="k">近 7 天平均熱量</div><div class="v">${wk.length ? f0(avg('k')) : '—'}<small>kcal</small></div><div class="s">目標 ${f0(t.kcal)}・${wk.length} 天有紀錄</div></div>
      <div class="stat"><div class="k">近 7 天平均蛋白質</div><div class="v">${wk.length ? f0(avg('p')) : '—'}<small>g</small></div><div class="s">${wk.length ? `每公斤 ${f1(avg('p') / t.w)} g` : '開始記錄後會出現'}</div></div>
    </div>
    <section class="card"><h2>近 14 天熱量<span class="right">虛線是目標</span></h2><div class="fig" id="kchart" style="min-height:200px"></div></section>
    <section class="card"><h2>近 14 天蛋白質<span class="right">虛線是目標</span></h2><div class="fig" id="pchart" style="min-height:200px"></div></section>
  </div>
</div>`;
  const days14 = last(14);
  drawBars($('#kchart'), days14, d => S.days[d] && S.days[d].items && S.days[d].items.length ? dayTotals(S.days[d]).k : null, t.kcal, 'kcal');
  drawBars($('#pchart'), days14, d => S.days[d] && S.days[d].items && S.days[d].items.length ? dayTotals(S.days[d]).p : null, t.pTarget, 'g');
}
function drawBars(box, dates, getter, target, unit) {
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const vals = dates.map(getter);
    const max = Math.max(target * 1.25, ...vals.filter(x => x != null)) || 1;
    const m = {l: 8, r: 8, t: 22, b: 26}, n = dates.length, bw = (W - m.l - m.r) / n;
    const Y = v => m.t + (1 - v / max) * (H - m.t - m.b);
    let bars = '', labels = '';
    dates.forEach((d, i) => {
      const x = m.l + i * bw, v = vals[i], dd = parseD(d);
      if (v != null) bars += `<rect x="${x + bw * 0.18}" y="${Y(v)}" width="${bw * 0.64}" height="${Math.max(2, H - m.b - Y(v))}" rx="${Math.min(6, bw * 0.2)}" fill="var(--shiba)" opacity="${v >= target * (unit === 'g' ? 1 : 0) ? 1 : .55}"/>`;
      else bars += `<rect x="${x + bw * 0.18}" y="${H - m.b - 3}" width="${bw * 0.64}" height="3" rx="1.5" fill="var(--line)"/>`;
      if (W >= 520 || i % 2 === (n - 1) % 2) labels += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${dd.getDate()}</text>`;
    });
    const lv = vals[n - 1];
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="近 14 天${unit === 'g' ? '蛋白質' : '熱量'}">
<line x1="${m.l}" x2="${W - m.r}" y1="${Y(target)}" y2="${Y(target)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>
<text x="${m.l}" y="${Y(target) - 6}">目標 ${f0(target)} ${unit}</text>${bars}${labels}
${lv != null ? `<text x="${W - m.r}" y="${Math.max(14, Y(lv) - 6)}" text-anchor="end" style="fill:var(--ink);font-weight:800">${f0(lv)}</text>` : ''}</svg>`;
  };
  draw();
  if (box._ro) box._ro.disconnect();
  const ro = new ResizeObserver(draw); ro.observe(box); box._ro = ro;
}

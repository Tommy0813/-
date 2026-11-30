/* ===== 食物資料（每 1 單位的數值）=====
   [id, 名稱, 搜尋別名, 類別, 單位, 單位重量g/mL, 熱量kcal, 蛋白質g, 碳水g, 脂肪g, 膳食纖維g, 備註]
   來源：單一食材多取自 USDA FoodData Central；白飯取自衛福部食品營養成分資料庫（每100g 183 kcal）；
   豆腐、豆漿、蛋、奶、水果份量參考國健署「食物代換表」；外食為常見估計值，店家間差異大。 */
const FOODS_RAW = [
  ['chk-breast','雞胸肉（熟，去皮）','雞胸 雞肉 雞 chicken','pro','100 g',100,165,31,0,3.6,0],
  ['chk-breast-raw','雞胸肉（生重）','雞胸 生 雞肉','pro','100 g',100,120,22.5,0,2.6,0],
  ['chk-sv','即食舒肥雞胸','舒肥 雞胸 超商 即食 雞肉','pro','1 包（約 100 g）',100,120,24,1,2,0,'依品牌不同'],
  ['chk-thigh','雞腿肉（熟，去皮）','雞腿 雞肉','pro','100 g',100,209,26,0,10.9,0],
  ['pork-loin','豬里肌（熟，瘦）','豬肉 里肌 豬排','pro','100 g',100,190,28,0,8,0],
  ['pork-tender','豬腰內肉（熟）','豬肉 腰內 小里肌','pro','100 g',100,143,26,0,3.5,0],
  ['beef-lean','牛肉（瘦，熟）','牛 牛排 牛肉片','pro','100 g',100,190,29,0,8,0],
  ['salmon','鮭魚（熟）','鮭魚 三文魚 魚','pro','100 g',100,206,22,0,12.4,0],
  ['mackerel','鯖魚（熟）','鯖魚 魚','pro','100 g',100,262,24,0,17.8,0],
  ['tilapia','鯛魚片（熟）','鯛魚 魚片 魚','pro','100 g',100,128,26,0,2.7,0],
  ['shrimp','蝦仁（熟）','蝦 蝦仁 海鮮','pro','100 g',100,99,24,0.2,0.3,0],
  ['tuna','水煮鮪魚罐頭（瀝乾）','鮪魚 罐頭 tuna','pro','100 g',100,116,25.5,0,0.8,0],
  ['egg','雞蛋（水煮、茶葉蛋、滷蛋）','蛋 雞蛋 茶葉蛋 滷蛋 水煮蛋','pro','1 顆',55,75,7,0.5,5,0],
  ['egg-fried','荷包蛋','煎蛋 荷包蛋 蛋','pro','1 顆',50,90,6.5,0.4,7,0],
  ['egg-white','雞蛋白（1 顆份）','蛋白 蛋清 蛋','pro','1 顆份',33,17,3.6,0.2,0.1,0],
  ['tofu-firm','板豆腐（傳統豆腐）','豆腐 板豆腐 傳統豆腐','pro','3 小格（約 80 g）',80,78,7,1.5,5,0.5],
  ['tofu-silk','嫩豆腐','豆腐 嫩豆腐 盒裝','pro','1 盒（約 300 g）',300,150,14.5,6,7.5,1],
  ['dougan','豆干','豆干 豆乾 五香 滷味','pro','100 g',100,170,17,4,9,2],
  ['edamame','毛豆仁（熟）','毛豆 豆','pro','100 g',100,121,11.9,8.9,5.2,5.2],
  ['soy-milk','無糖豆漿','豆漿 無糖 豆奶','milk','1 杯（240 mL）',240,85,8.5,3,4.5,0],
  ['milk-whole','全脂鮮奶','牛奶 鮮乳 鮮奶 全脂 奶','milk','1 杯（240 mL）',240,150,7.5,11.5,8.5,0],
  ['milk-low','低脂鮮奶','牛奶 低脂 鮮乳 奶','milk','1 杯（240 mL）',240,120,8,12,4,0],
  ['yog-greek','希臘優格（無糖、脫脂）','優格 希臘 yogurt','milk','100 g',100,59,10.2,3.6,0.4,0],
  ['cheese','起司片','起司 乳酪 cheese','milk','1 片（約 20 g）',20,60,3.5,1.5,4.5,0],
  ['rice','白飯','飯 白米 米飯','grain','1 碗（約 160 g）',160,290,5,65.5,0.5,0.5],
  ['rice-brown','糙米飯','糙米 飯 五穀','grain','1 碗（約 160 g）',160,270,6,58,1.5,3,'約'],
  ['toast-white','白吐司','吐司 麵包','grain','1 片（約 40 g）',40,110,3.5,20,1.5,0.8,'約'],
  ['toast-wheat','全麥吐司','吐司 全麥 麵包','grain','1 片（約 40 g）',40,100,5,17,1.4,2.4,'約'],
  ['oat','燕麥片（乾）','燕麥 麥片 oat','grain','40 g（約 4 大匙）',40,152,5.3,27,2.6,4],
  ['sweet-potato','地瓜（蒸、烤）','地瓜 番薯 烤地瓜 超商','grain','100 g',100,90,2,20.7,0.2,3.3],
  ['noodle','麵條（熟）','麵 義大利麵 陽春麵','grain','100 g',100,158,5.8,31,0.9,1.8],
  ['mantou','白饅頭','饅頭 包子','grain','1 個（約 90 g）',90,210,6,45,1,1,'約'],
  ['corn','玉米（熟）','玉米 甜玉米','grain','100 g',100,96,3.4,21,1.5,2.4],
  ['veg','青菜（1 份）','青菜 蔬菜 燙青菜 高麗菜 菠菜 地瓜葉','veg','1 份（熟約半碗）',100,25,1,5,0,2],
  ['broccoli','花椰菜（熟）','花椰菜 青花菜 綠花椰','veg','100 g',100,35,2.4,7.2,0.4,3.3],
  ['banana','香蕉','香蕉 水果','fruit','1 根（中）',118,105,1.3,27,0.4,3.1],
  ['apple','蘋果','蘋果 水果','fruit','1 顆（中）',182,95,0.5,25,0.3,4.4],
  ['guava','芭樂','芭樂 番石榴 水果','fruit','1 顆（約 155 g）',155,60,1,15,0.2,4.5],
  ['fruit','水果（1 份）','水果 一份','fruit','1 份（約一個拳頭）',100,60,0.5,15,0,2],
  ['nuts','綜合堅果','堅果 杏仁 腰果 核桃','fat','1 小包（30 g）',30,178,5.2,7.6,15.4,2.7],
  ['pb','花生醬','花生醬 花生','fat','1 大匙（16 g）',16,95,3.8,3.4,8,1],
  ['oil','烹調用油','油 沙拉油 橄欖油','fat','1 茶匙（5 g）',5,45,0,0,5,0],
  ['onigiri','御飯糰（鮪魚）','飯糰 御飯糰 超商','out','1 個',110,200,5.5,34,4.5,0.5,'約'],
  ['bento-chk','雞腿便當','便當 雞腿 外食','out','1 個',550,850,38,95,35,4,'約，店家差異大'],
  ['luroufan','滷肉飯（小碗）','滷肉飯 魯肉飯 外食','out','1 小碗',200,400,10,55,15,0.5,'約'],
  ['beef-noodle','牛肉麵（紅燒）','牛肉麵 麵 外食','out','1 碗',700,640,35,75,22,3,'約'],
  ['dumpling','水餃（豬肉高麗菜）','水餃 餃子 外食','out','10 顆',250,480,20,55,20,3,'約'],
  ['danbing','蛋餅（原味）','蛋餅 早餐 外食','out','1 份',130,265,9,28,13,1,'約'],
  ['bubble-tea','珍珠奶茶（大杯全糖）','珍奶 奶茶 手搖','drink','1 杯（約 700 mL）',700,650,4,125,15,0,'約'],
  ['latte','拿鐵（中杯）','拿鐵 咖啡 latte','drink','1 杯（約 360 mL）',360,190,10,15,10,0,'約'],
  ['americano','美式咖啡（無糖）','美式 黑咖啡 咖啡','drink','1 杯',360,10,0.5,1.5,0,0],
  ['whey','乳清蛋白','乳清 高蛋白 蛋白粉 whey','sup','1 匙（約 30 g）',30,120,24,3,1.5,0,'依品牌不同'],
  ['pbar','高蛋白棒','蛋白棒 bar','sup','1 條',60,200,20,20,7,3,'依包裝標示']
];
const FOODS = FOODS_RAW.map(r => ({id:r[0],n:r[1],a:r[2],cat:r[3],u:r[4],g:r[5],k:r[6],p:r[7],c:r[8],f:r[9],fb:r[10],note:r[11]||''}));
const CATS = [
  {k:'recent',n:'最近'},{k:'mine',n:'我的食物'},{k:'pro',n:'豆魚蛋肉'},{k:'milk',n:'奶・豆漿'},
  {k:'grain',n:'全穀雜糧'},{k:'veg',n:'蔬菜'},{k:'fruit',n:'水果'},{k:'out',n:'外食'},
  {k:'drink',n:'飲料'},{k:'sup',n:'補充品'},{k:'fat',n:'油脂堅果'}
];
const MEALS = [{k:'b',n:'早餐'},{k:'l',n:'午餐'},{k:'d',n:'晚餐'},{k:'s',n:'點心'}];

/* ===== 計算參數 ===== */
const ACT = [
  {k:'sed',f:1.2,n:'久坐少動',d:'辦公室工作，幾乎不運動'},
  {k:'light',f:1.375,n:'輕度活動',d:'每週運動 1–3 天'},
  {k:'mod',f:1.55,n:'中度活動',d:'每週運動 3–5 天'},
  {k:'high',f:1.725,n:'高度活動',d:'每週運動 6–7 天'},
  {k:'xhigh',f:1.9,n:'非常高',d:'勞力工作，或一天練兩次'}
];
const GOALS = [
  {k:'cut',adj:-0.2,n:'減脂',d:'吃得比消耗少 20%'},
  {k:'cut1',adj:-0.1,n:'溫和減脂',d:'少 10%，比較不會餓'},
  {k:'keep',adj:0,n:'維持體重',d:'吃多少、用多少'},
  {k:'bulk',adj:0.1,n:'增肌',d:'多 10%，搭配重量訓練'}
];
const PMODES = [
  {k:'gen',min:0.8,tgt:1.0,n:'一般生活',d:'每公斤 0.8–1.0 g，0.8 是成人建議攝取量'},
  {k:'endu',min:1.2,tgt:1.4,n:'規律有氧・耐力運動',d:'每公斤 1.2–1.4 g'},
  {k:'lift',min:1.6,tgt:2.0,n:'重量訓練・增肌',d:'每公斤 1.6–2.0 g，約 1.6 g 之後增肌效益趨緩'},
  {k:'cutp',min:1.8,tgt:2.2,n:'減脂期保留肌肉',d:'每公斤 1.8–2.2 g，熱量不足時多吃一點蛋白質'},
  {k:'old',min:1.0,tgt:1.2,n:'65 歲以上',d:'每公斤 1.0–1.2 g，幫助預防肌少症'}
];
/* 補蛋白質的換算建議：[食物id, 每單位蛋白質g, 顯示方式] */
const FILLERS = [
  {id:'chk-breast',n:'雞胸肉',per:0.31,mode:'g'},
  {id:'egg',n:'雞蛋',per:7,mode:'顆'},
  {id:'soy-milk',n:'無糖豆漿',per:8.5,mode:'杯'},
  {id:'yog-greek',n:'希臘優格',per:0.102,mode:'g'},
  {id:'whey',n:'乳清',per:24,mode:'匙'}
];

/* ===== 小工具 ===== */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf0 = new Intl.NumberFormat('zh-TW', {maximumFractionDigits:0});
const nf1 = new Intl.NumberFormat('zh-TW', {maximumFractionDigits:1});
const f0 = x => nf0.format(Math.round(+x || 0));
const f1 = x => nf1.format(Math.round((+x || 0) * 10) / 10);
const r1 = x => Math.round((+x || 0) * 10) / 10;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const dayDiff = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const todayStr = () => ymd(new Date());
const WD = '日一二三四五六';
const mdLabel = s => { const d = parseD(s); return `${d.getMonth() + 1}月${d.getDate()}日`; };
const wdLabel = s => '週' + WD[parseD(s).getDay()];
const clone = o => JSON.parse(JSON.stringify(o));
function defaultMeal() {
  const h = new Date().getHours();
  if (h >= 4 && h < 10) return 'b';
  if (h >= 10 && h < 14) return 'l';
  if (h >= 17 && h < 21) return 'd';
  return 's';
}

/* ===== 營養計算 ===== */
function recPmode(p) {
  if ((p.age || 0) >= 65) return 'old';
  if (p.goal === 'bulk') return 'lift';
  if ((p.goal === 'cut' || p.goal === 'cut1') && p.activity !== 'sed') return 'cutp';
  if (['mod', 'high', 'xhigh'].includes(p.activity)) return 'lift';
  return 'gen';
}
function calcTargets(p, wNow) {
  const w = wNow || p.weight;
  const bf = p.bodyFat > 0 ? p.bodyFat : null;
  const lbm = bf ? w * (1 - bf / 100) : null;
  const mifflin = 10 * w + 6.25 * p.height - 5 * p.age + (p.sex === 'm' ? 5 : -161);
  const katch = lbm ? 370 + 21.6 * lbm : null;
  const useKatch = !!katch && p.bmrFormula !== 'mifflin';
  const bmr = useKatch ? katch : mifflin;
  const act = ACT.find(a => a.k === p.activity) || ACT[1];
  const tdee = bmr * act.f;
  const goal = GOALS.find(g => g.k === p.goal) || GOALS[2];
  let kcal = tdee * (1 + goal.adj), floored = false;
  const floor = Math.max(bmr, p.sex === 'f' ? 1200 : 1500);
  if (goal.adj < 0 && kcal < floor) { kcal = floor; floored = true; }
  const custom = p.kcalCustom > 0;
  if (custom) kcal = p.kcalCustom;
  kcal = Math.round(kcal / 10) * 10;
  const pm = PMODES.find(m => m.k === p.pmode) || PMODES[0];
  const useTarget = p.pbase === 'target' && p.targetWeight > 0;
  const pw = useTarget ? p.targetWeight : w;
  const gkg = p.pcustom > 0 ? p.pcustom : pm.tgt;
  const pTarget = Math.round(gkg * pw);
  const pMin = Math.round(Math.min(pm.min, gkg) * pw);
  const fatPct = p.fatPct > 0 ? p.fatPct : 25;
  const fat = Math.round(kcal * fatPct / 100 / 9);
  const carbRaw = (kcal - pTarget * 4 - fat * 9) / 4;
  const carbs = Math.max(0, Math.round(carbRaw));
  const fiber = Math.round(kcal / 1000 * 14);
  const water = p.waterCustom > 0 ? p.waterCustom : Math.round(w * 30 / 50) * 50;
  const weekly = (kcal - tdee) * 7 / 7700;
  return {w, bf, lbm, mifflin, katch, useKatch, bmr, act, tdee, goal, kcal, floored, custom, pm, pw, useTarget, gkg, pTarget, pMin, fat, fatPct, carbs, carbShort: carbRaw < 0, fiber, water, weekly};
}
function bmiInfo(w, h) {
  const b = w / ((h / 100) ** 2);
  const c = b < 18.5 ? '過輕' : b < 24 ? '正常' : b < 27 ? '過重' : b < 30 ? '輕度肥胖' : b < 35 ? '中度肥胖' : '重度肥胖';
  return {b, c};
}
/* 體重趨勢：指數平滑（每天 10%，依間隔天數換算），類似 Hacker's Diet 的做法 */
function weightSeries(days) {
  const pts = Object.values(days).filter(d => d && d.weight > 0).sort((a, b) => a.date < b.date ? -1 : 1);
  const out = []; let t = null, prev = null;
  for (const d of pts) {
    if (t == null) t = d.weight;
    else { const gap = Math.max(1, dayDiff(prev, d.date)); t = t + (1 - Math.pow(0.9, gap)) * (d.weight - t); }
    prev = d.date; out.push({date: d.date, w: d.weight, t});
  }
  return out;
}
function weeklyRate(series) {
  if (series.length < 2) return null;
  const last = series[series.length - 1];
  let ref = null;
  for (let i = series.length - 2; i >= 0; i--) { if (dayDiff(series[i].date, last.date) >= 7) { ref = series[i]; break; } }
  if (!ref) { ref = series[0]; if (dayDiff(ref.date, last.date) < 5) return null; }
  return (last.t - ref.t) / dayDiff(ref.date, last.date) * 7;
}
function dayTotals(day) {
  const t = {k: 0, p: 0, c: 0, f: 0, fb: 0, n: 0, meals: {}};
  for (const m of MEALS) t.meals[m.k] = {k: 0, p: 0, n: 0};
  for (const it of (day && day.items) || []) {
    t.k += +it.k || 0; t.p += +it.p || 0; t.c += +it.c || 0; t.f += +it.f || 0; t.fb += +it.fb || 0; t.n++;
    const m = t.meals[it.meal] || t.meals.s; m.k += +it.k || 0; m.p += +it.p || 0; m.n++;
  }
  return t;
}
function fillerText(gap) {
  if (gap <= 0) return '';
  const pick = gap >= 20 ? ['chk-breast', 'egg', 'whey'] : ['chk-breast', 'egg', 'soy-milk'];
  const parts = FILLERS.filter(x => pick.includes(x.id)).map(x => {
    if (x.mode === 'g') return `${x.n} ${f0(Math.ceil(gap / x.per / 10) * 10)} g`;
    const q = Math.ceil(gap / x.per * 2) / 2;
    return `${x.n} ${f1(q)} ${x.mode}`;
  });
  return parts.join('、');
}

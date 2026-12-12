/* 12/11：網站有新版時，手機上的舊頁面自動換成新版（不用清快取）。版本號要和 version.txt 一樣。 */
(function(){var XJU;try{XJU=new URL('../version.txt',document.currentScript&&document.currentScript.src||location.href)}catch(e){return}var V='174',k=0;function ck(){if(document.hidden||!window.fetch)return;var n=Date.now();if(n-k<3e5)return;k=n;fetch(XJU,{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){t=(t||'').trim();if(!t||t===V||document.body.classList.contains('calmode')||document.body.classList.contains('xj-pl'))return;var g='xj-upd-'+t;try{if(sessionStorage.getItem(g))return;sessionStorage.setItem(g,'1')}catch(e){return}fetch(location.href.split('#')[0],{cache:'reload'}).catch(function(){}).then(function(){location.reload()})}).catch(function(){})}addEventListener('pageshow',function(e){if(e.persisted)k=0;ck()});document.addEventListener('visibilitychange',function(){if(!document.hidden){k=0;ck()}})})();
{
const D = JSON.parse(document.getElementById('data').textContent);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fn0 = s => (D.notes && D.notes.length) ? esc(s).replace(/[①②③④⑤⑥⑦⑧⑨]/g, m => `<a class="fn" href="#n${'①②③④⑤⑥⑦⑧⑨'.indexOf(m)+1}">${m}</a>`) : esc(s);
/* 12/12 生平簡介：罕用字（例如「㠭」）改用備用字型，免得手機顯示成方框；「（音展）」這類注音用小一點、淡一點的字 */
const fn = s => D.bio ? fn0(s).replace(/[\u3400-\u4DBF]/g, m => `<span class="rare">${m}</span>`).replace(/（音[^）]{1,12}）/g, m => `<small class="yin">${m}</small>`) : fn0(s);
const fmt = t => { if (!isFinite(t)) return '--:--'; t = Math.max(0, Math.floor(t)); const h = Math.floor(t/3600), m = Math.floor(t%3600/60), s = String(t%60).padStart(2,'0'); return h ? `${h}:${String(m).padStart(2,'0')}:${s}` : `${m}:${s}`; };
const store = { get(k){ try { return localStorage.getItem(k); } catch(e) { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e) {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- render ---------- */
$('disc').textContent = D.disclaimer || '';
$('disc').style.setProperty('--dn', [...(D.disclaimer || '')].length);   // 手機上縮小字級，讓這行不換行
$('ytl').href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(D.video);
const cnum = k => { const d = '〇一二三四五六七八九'; if (k <= 10) return k === 10 ? '十' : d[k]; if (k < 20) return '十' + d[k - 10]; if (k < 100) return d[Math.floor(k / 10)] + '十' + (k % 10 ? d[k % 10] : ''); return String(k); };
const range = r => { const a = r[0].match(/(\d+)頁\s*(\d+)行/), b = r[1].match(/(\d+)頁\s*(\d+)行/); if (!a || !b) return ''; return a[1] === b[1] ? `${a[1]}頁 ${+a[2]}–${+b[2]}行` : `${a[1]}頁${+a[2]}行–${b[1]}頁${+b[2]}行`; };
const wt = s => s.replace(/[\s─━│┃┌┐└┘├┤┬┴┼═║╔╗╚╝]/g, '').length + (s.match(/（……）/g) || []).length * 12;
const W = []; const toc = []; let html = '', n = 0, nb = 0, qaDone = false;
/* 表格用：半形空白固定半個字寬、框線字自己畫，排版才會和 Word 一樣整齊 */
const BXC = { '─': 'xh', '━': 'xh', '│': 'xv', '┃': 'xv', '┌': 'xdr', '┐': 'xdl', '└': 'xur', '┘': 'xul', '├': 'xvr', '┤': 'xvl', '┼': 'xvh', '┬': 'xhd', '┴': 'xhu', '║': 'xvv' };   /* class 名加 x，避免和版面的 class 撞名 */
const gfmt = s => [...String(s)].map(c => c === ' ' ? '<i class="hs"> </i>' : /[0-9.\-]/.test(c) ? `<i class="hw">${c}</i>` : BXC[c] ? `<i class="bx ${BXC[c]}">${c}</i>` : esc(c)).join('');
const spans = list => list.map(s => { W.push(wt(s)); return `<span class="seg" data-i="${n++}" tabindex="0">${fn(s)}</span>`; }).join('');
for (const b of D.blocks) {
  if (b.t === 'text' || b.t === 'ben') {
    nb++; const id = 'b' + nb;
    toc.push([id, `本文${cnum(nb)}`]);
    let inner;
    if (b.t === 'text') inner = b.ref.map(x => `<p>${esc(x.split('｜')[0])}</p>`).join('');
    else inner = b.items.map(it => {
      if (it.k === 'img') return `<figure class="bimg"><a href="${esc(it.src)}" target="_blank" rel="noopener" title="點開看大圖"><img src="${esc(it.src)}" alt="${esc(it.alt || '')}" loading="lazy"${it.w ? ` width="${it.w}" height="${it.h}"` : ''}></a>${it.alt ? `<figcaption>${esc(it.alt)}（點圖可放大）</figcaption>` : ''}</figure>`;   /* 課本的圖（掃描）：不計時 */
      if (it.k === 'tbl') { W.push(wt(it.text)); return `<div class="tbl seg" data-i="${n++}" tabindex="0">${esc(it.text)}</div>`; }
      if (it.k === 'grid') {          /* 照 Word 排的表：每一條可以單獨校時間 */
        const base = n; it.segs.forEach(s => W.push(wt(s))); n += it.segs.length;
        const part = x => typeof x === 'number' ? `<span class="seg gs" data-i="${base + x}" tabindex="0">${gfmt(it.segs[x])}</span>` : gfmt(x);
        return `<div class="grid" style="--gw:${it.gw || 24}">` + it.lines.map(L => `<div class="gl"><span class="gl-a">${L.a.map(part).join('')}</span>${L.b.length ? `<span class="gl-b">${L.b.map(part).join('')}</span>` : ''}</div>`).join('') + `</div>`;
      }
      return `<p class="bp">${spans(it.segs)}</p>`;
    }).join('');
    html += `<section class="ben${b.t === 'ben' ? ' timed' : ''}" id="${id}"><div class="ben-h">本文${D.benSource ? ` <span class="src">出自${esc(D.benSource).replace('斌宗法師述', '<sup>上</sup>斌<sup>下</sup>宗法師<span class="gap"></span>述')}</span>` : ''} <span>${esc(range(b.ref))}</span></div>${inner}</section>`;
    continue;
  }
  if (b.t === 'hr') { html += '<hr class="sep">'; continue; }
  if (b.t === 'sig') { html += `<p class="sig">${b.lines.map(x => `<span>${esc(x)}</span>`).join('')}</p>`; continue; }   /* 12/12 生平簡介文末的署名：靠右（直排時靠下） */
  if (b.t === 'img') { html += `<figure class="dx"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" title="點一下看大圖" tabindex="0"${b.w ? ` width="${b.w}" height="${b.h}"` : ''}>${b.cap ? `<figcaption>${esc(b.cap).replace(/\^(.)\^/g, '<sup>$1</sup>')}</figcaption>` : ''}</figure>`; continue; }   /* 12/12 生平簡介頁最上面的德相照片：點一下看大圖；說明裡 ^上^ 會變成小字上標 */
  if (b.t === 'v') { html += `<p class="para verse">${spans(b.segs)}</p>`; continue; }   /* 12/12 略傳裡的詩：每句一行、內縮 */
  if (b.t === 'note') { html += `<p class="enote">${esc(b.text)}</p>`; continue; }   /* 編者說明（例如語音檔重複段落）：只顯示、不計時 */          /* Word 裡的「————」分隔線 */
  if (b.t === 'h') {                                                    /* 分名，例如【持經功德分第十五】，也放進上方的快速跳轉 */
    const id = 'sec' + (toc.length + 1); toc.push([id, b.segs.join('').replace(/[【】]/g, '')]);
    html += `<h3 class="sec" id="${id}">${spans(b.segs)}</h3>`; continue;
  }
  const segs = spans(b.segs);
  if (b.t === 'p') html += `<p class="para">${segs}</p>`;
  else {
    let cls = b.t, id = '';
    if (b.t === 'q' && !qaDone) { qaDone = true; cls += ' qa0'; id = ' id="qa"'; toc.push(['qa', '問答']); }
    html += `<p class="${cls}"${id}><b class="lb">${b.t === 'q' ? '問' : '答'}</b><span>${segs}</span></p>`;
  }
}
if (D.notes && D.notes.length) {
  toc.push(['notes', '附註']);
  html += `<section class="notes" id="notes"><h2>附註</h2>${D.notes.map((x,i) => `<p id="n${i+1}">${esc(x)}</p>`).join('')}</section>`;
}
$('body').innerHTML = html;
const tocHtml = toc.map(([id, l]) => `<a href="#${id}" data-go="${id}">${esc(l)}</a>`).join('');
$('toc1').innerHTML = tocHtml; $('toc2').innerHTML = tocHtml;
const segs = [...document.querySelectorAll('.seg')].sort((a, b) => a.dataset.i - b.dataset.i);   /* 表格裡的小段照念的順序，不一定是畫面上的順序 */
const N = segs.length;
const cum = [0]; for (let i = 0; i < N; i++) cum.push(cum[i] + W[i]);
/* 講記本文的段落（一般段落、問、答）；校對時可以把下一段併成同一段、也可以把字移到前後句（含前後段） */
const PARAS = [...$('body').children].filter(el => el.matches('p.para, p.q, p.a')).map(el => {
  const box = el.matches('.para') ? el : el.querySelector(':scope > span');
  const at = [...box.querySelectorAll(':scope > .seg')].map(e => +e.dataset.i);
  return { el, box, type: el.matches('.para') ? 'p' : el.matches('.q') ? 'q' : 'a', at, first: at[0] };
}).filter(P => P.at.length);
PARAS.forEach((P, n) => { P.n = n; P.adj = n > 0 && P.el.previousElementSibling === PARAS[n - 1].el; });
const PARA_OF = {}; PARAS.forEach(P => P.at.forEach(k => { PARA_OF[k] = P; }));
let pm = new Set(), mv = {};          /* pm：併到上一段的段落（記它的第一個小段）；mv：移字時改到的小段（還原時一起放回） */
const canMerge = k => { const P = PARA_OF[k]; return !!P && P.first === k && P.type === 'p' && P.adj; };
const linked = x => !!PARA_OF[x] && !!PARA_OF[x + 1] && (PARA_OF[x] === PARA_OF[x + 1] || PARA_OF[x + 1].adj);   /* 第 x 和 x+1 小段之間可以移字 */
function applyMerges() {
  let tgt = null;
  for (const P of PARAS) {
    if (tgt && pm.has(P.first) && canMerge(P.first)) { P.at.forEach(k => tgt.box.appendChild(segs[k])); P.el.style.display = 'none'; }
    else { P.at.forEach(k => P.box.appendChild(segs[k])); P.el.style.display = ''; tgt = P; }
  }
}

/* ---------- timing ---------- */
const KEY = 'xj-sync-' + (D.video || `nov-${D.series}-${D.volName || D.vol}`) + (D.segVer ? '-v' + D.segVer : '');
let anchors = Object.assign({}, D.sync || {});
let joins = new Set(D.joins || []);
const orig = segs.map(e => e.textContent);   /* 網站上目前的文字 */
let edits = {};                               /* 本機改字：{小段編號: 新文字} */
const BASE = JSON.stringify(D.sync || {});
if (D.m3 && D.segVer >= 4 && !store.get(KEY)) try {
  const old = JSON.parse(store.get(KEY.replace(/-v(\d+)$/, (_, n) => '-v' + (n - 1))) || 'null');
  if (old) {
    const add = new Map(D.m3.map(([i, n]) => [i, n]));
    const M = i => { let k = i; for (const [j, n] of add) if (j < i) k += n - 1; return k; };
    const a = {}; for (const [k, v] of Object.entries(old.a || {})) a[M(+k)] = v;
    const j = new Set((old.j || []).map(k => M(+k)));
    const st = new Set(D.m3s || []);   /* 表格拆開的各條預設是不同句 */
    for (const [i, n] of add) for (let q = 1; q < n; q++) if (!st.has(M(i) + q)) j.add(M(i) + q);
    const t = {};
    for (const [k, v] of Object.entries(old.t || {})) {
      const i = +k, n = add.get(i) || 1, b = M(i);
      if (n === 1) { t[b] = v; continue; }
      const parts = []; let rest = v[0];
      for (let q = 0; q < n; q++) parts.push(orig[b + q]);
      if (parts.join('') !== v[0]) continue;
      t[b] = [orig[b], v[1]]; for (let q = 1; q < n; q++) t[b + q] = [orig[b + q], ''];
    }
    store.set(KEY, JSON.stringify({ v: old.v, base: '', a, j: [...j].sort((x, y) => x - y), t }));
  }
} catch (e) {}
try {
  const s = JSON.parse(store.get(KEY) || 'null');
  if (s && Array.isArray(s.j)) joins = new Set(s.j.map(Number));
  if (s && s.t && typeof s.t === 'object') edits = validEdits(s.t);
  if (s && Array.isArray(s.pm)) pm = new Set(s.pm.map(Number).filter(canMerge));
  if (s && s.mv && typeof s.mv === 'object') mv = s.mv;
  if (s && s.a) {
    const loc = Object.fromEntries(Object.entries(s.a).map(([k,v]) => [+k, +v]));
    if (s.base === BASE) anchors = loc;
    else {
      /* 網站版和手機裡的校對不同：以手機裡（你自己校的）為準，網站版只補沒衝突的點 */
      const baked = Object.fromEntries(Object.entries(D.sync || {}).map(([k,v]) => [+k, +v]));
      const lk = Object.keys(loc).map(Number);
      anchors = Object.assign({}, loc);
      for (const [k, v] of Object.entries(baked)) {
        const i = +k; if (i in loc) continue;
        if (lk.every(j => (j < i && loc[j] < v) || (j > i && loc[j] > v))) anchors[i] = v;
      }
    }
  }
} catch(e) {}
/* 只保留「原文仍和網站一致」的改字；網站已更新成新文字後，舊的本機改字自動作廢 */
function validEdits(t) {
  const out = {};
  for (const [k, v] of Object.entries(t || {})) {
    const i = +k; if (!(i >= 0 && i < N) || !Array.isArray(v) || v[0] !== orig[i] || typeof v[1] !== 'string' || v[1] === v[0]) continue;
    out[i] = v[1];
  }
  return out;
}
function setText(i, t) { segs[i].innerHTML = segs[i].classList.contains('tbl') ? esc(t) : segs[i].classList.contains('gs') ? gfmt(t) : fn(t); }
function applyTexts() {
  for (let i = 0; i < N; i++) {
    const want = i in edits ? edits[i] : orig[i];
    if (segs[i].textContent !== want) setText(i, want);
    segs[i].classList.toggle('edt', i in edits);
  }
}
applyTexts(); applyMerges();
const head = [], ord = []; let dur = NaN, S = [], cur = -1, player = null, ready = false, lastUser = 0, hist = [];
const estDur = () => isFinite(dur) && dur > 0 ? dur : cum[N] / 3.2;
function compute() {
  const keys = Object.keys(anchors).map(Number).filter(k => k >= 0 && k < N).sort((a,b) => a - b);
  if (D.auto && D.auto.length === N) {
    /* 影片比錄音長：多出來的部分當作片頭，整卷往後移 */
    const off = (D.audioDur && dur > 0 && dur - D.audioDur > 3 && dur - D.audioDur < 900) ? dur - D.audioDur : 0;
    const B = D.auto.concat([D.autoEnd]).map(x => x + off);
    if (!keys.length) for (let k = 0; k < N; k++) S[k] = B[k];
    else {
      const a0 = keys[0], aL = keys[keys.length-1];
      for (let k = 0; k < a0; k++) S[k] = B[k] + anchors[a0] - B[a0];
      for (let p = 0; p < keys.length - 1; p++) {
        const a = keys[p], b = keys[p+1], ta = anchors[a], tb = anchors[b], span = (B[b] - B[a]) || 1;
        for (let k = a; k < b; k++) S[k] = ta + (tb - ta) * (B[k] - B[a]) / span;
      }
      for (let k = aL; k < N; k++) S[k] = B[k] + anchors[aL] - B[aL];
    }
  } else {
    const pts = []; if (keys[0] !== 0) pts.push([0, 0]);
    for (const k of keys) pts.push([k, anchors[k]]);
    const end = estDur(); pts.push([N, Math.max(end, pts[pts.length-1][1] + 1)]);
    for (let p = 0; p < pts.length - 1; p++) {
      const [a, ta] = pts[p], [b, tb] = pts[p+1], span = (cum[b] - cum[a]) || 1;
      for (let k = a; k < b; k++) S[k] = ta + (tb - ta) * (cum[k] - cum[a]) / span;
    }
  }
  for (let i = 0; i < N; i++) { head[i] = (i > 0 && joins.has(i)) ? head[i-1] : i; if (head[i] !== i) S[i] = S[head[i]]; }
  segs.forEach((el, i) => { el.classList.toggle('jn', head[i] !== i); });
  { let n = 0; for (let i = 0; i < N; i++) { if (head[i] === i) n++; ord[i] = n; } }
  segs.forEach((el, i) => { el.dataset.t = fmt1(S[i]); el.classList.toggle('anc', i in anchors); });
  const c = Object.keys(anchors).length;
  $('est').hidden = c >= Math.min(20, N / 4);
  $('est').textContent = '部分段落的時間是自動推估，反白可能稍早或稍晚。';
  const ne = new Set(Object.keys(edits).map(k => head[+k] ?? +k)).size;
  $('cnt').textContent = `已校對 ${c} / ${ord[N-1]} 句` + (ne ? `，改字 ${ne} 句` : '');
}
const editsOut = () => Object.fromEntries(Object.entries(edits).map(([i, t]) => [i, [orig[i], t]]));
function save() { const o = { v: D.video, base: BASE, a: anchors, j: [...joins].sort((a,b) => a - b), t: editsOut() }; if (pm.size) o.pm = [...pm].sort((a,b) => a - b); if (Object.keys(mv).length) o.mv = mv; store.set(KEY, JSON.stringify(o)); }
function snap() { return JSON.stringify({ a: anchors, j: [...joins], e: edits, pm: [...pm], mv }); }
function restore(s) { const o = JSON.parse(s); const a = o.a; anchors = Object.fromEntries(Object.entries(a || {}).map(([k,v]) => [+k, +v])); joins = new Set((o.j || []).map(Number)); edits = o.e || {}; pm = new Set((o.pm || []).map(Number)); mv = o.mv || {}; applyTexts(); applyMerges(); }
function setAnchor(i, t) {
  hist.push(snap()); if (hist.length > 200) hist.shift();
  t = Math.max(0, Math.round(t * 10) / 10);
  for (const k of Object.keys(anchors).map(Number)) if ((k < i && anchors[k] >= t) || (k > i && anchors[k] <= t)) delete anchors[k];
  anchors[i] = t; compute(); save(); cur = -1;
}
function idxAt(t) { let lo = 0, hi = N - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (S[m] <= t + 0.15) { r = m; lo = m + 1; } else hi = m - 1; } return r; }

/* ---------- follow & highlight ---------- */
const side = $('side');
/* 12/11 使用者要求：手機橫放和直放一樣——寬 900px 以上但很矮（高度 540px 以下，例如大手機橫放）也算手機版面 */
const WIDE = '(min-width:900px) and (min-height:541px)';
const phoneW = () => !matchMedia(WIDE).matches;
const vidH = () => { const v = document.querySelector('.vid'); return v ? v.offsetHeight : 0; };
/* 電子書模式（收起工具列）時，上面沒有東西擋住文字 */
const isImm = () => document.body.classList.contains('imm') && !document.body.classList.contains('calmode');
const stick = () => (isImm() || (!phoneW() && !document.body.classList.contains('lay-top'))) ? 0
  : side.getBoundingClientRect().height - (document.body.classList.contains('v-hide') ? vidH() : 0);
const sideRO = new ResizeObserver(() => document.documentElement.style.setProperty('--stick', stick() + 'px'));
sideRO.observe(side);
/* 影片播放時：反白＋畫面跟著走／只反白／不反白（記在這台裝置上） */
/* 12/11 使用者要求：選單改成三個勾選「捲動、反白、底線」，可以自由組合（反白＋底線也行） */
const FOLLOW = [['scroll', '反白，畫面跟著捲動', '跟著捲動'], ['plain', '畫底線，畫面跟著捲動', '底線捲動'], ['bare', '不反白，畫面跟著捲動', '只捲動'], ['hl', '只反白，畫面不動', '只反白'], ['ul', '畫底線，畫面不動', '只底線'], ['off', '不反白，畫面也不動', '不反白'], ['shu', '反白加底線，畫面跟著捲動', '反白底線捲動'], ['hu', '反白加底線，畫面不動', '反白底線']];
const M2F = { scroll: 'sh', plain: 'su', bare: 's', hl: 'h', ul: 'u', off: '', shu: 'shu', hu: 'hu' };
const F2M = Object.fromEntries(Object.entries(M2F).map(([m, f]) => [f, m]));
/* 底線顏色：7 種較柔和護眼的顏色，預設金色（淺底、深底各有一組深淺，記在這台裝置上） */
const ULC = [['gold', '金色'], ['amber', '琥珀'], ['rose', '豆沙紅'], ['green', '草綠'], ['teal', '湖水綠'], ['sky', '天藍'], ['lav', '薰衣草紫']];
let ulc = store.get('xj-ulc'); if (!ULC.some(c => c[0] === ulc)) ulc = 'gold';
document.documentElement.dataset.ulc = ulc;
/* 反白顏色：7 種淡雅的底色，預設是原本的淡金黃 */
const HLC = [['gold', '淡金黃'], ['peach', '杏桃'], ['rose', '淡粉'], ['green', '嫩綠'], ['mint', '薄荷'], ['blue', '淡藍'], ['lav', '淡紫']];
let hlc = store.get('xj-hlc'); if (!HLC.some(c => c[0] === hlc)) hlc = 'gold';
document.documentElement.dataset.hlc = hlc;
const SCROLLS = m => M2F[m] != null && M2F[m].includes('s');
/* 12/11 使用者要求：不管閱讀或校對，反白、底線、捲動／不捲動都用同一個設定，表現完全一樣（以前校對另記一份，預設「只反白」） */
let fmodeR = store.get('xj-follow'); if (!FOLLOW.some(f => f[0] === fmodeR)) fmodeR = 'scroll';
const fm = () => fmodeR;
let followShow = () => {};
let pageOn = store.get('xj-page') !== '0';   /* 翻頁模式（12/11）：點一下翻一頁，不用一直滑。12/11 使用者要求：預設改成「翻頁・一頁」（還沒選過的讀者）；選過的照原本的選擇 */
let book = null;                              /* 翻頁模式的書（第十八輪）：開著時 book.active() 為真 */
document.body.dataset.follow = fmodeR;
function inView(el) { if (book && book.active()) return book.inView(el); const r = el.getBoundingClientRect(), top = stick(); return r.bottom > top + 8 && r.top < innerHeight - 8; }
function follow(el, force) {
  if (!force && (!SCROLLS(fm()) || Date.now() - lastUser < 6000)) return;
  /* 整句（含併在一起的小段）都要看得到：句首放在可視區 30% 處；句子長、底部會超出畫面時就往上提，
     句子比畫面還高時從句首開始。校對面板開著時，面板蓋住的部分不算可視區 */
  const h = head[+el.dataset.i] ?? +el.dataset.i;
  let rt = Infinity, rb = -Infinity;
  for (const k of (isFinite(h) ? group(h) : [])) { const e = segs[k]; if (!e) continue; const r = e.getBoundingClientRect(); if (r.height) { rt = Math.min(rt, r.top); rb = Math.max(rb, r.bottom); } }
  if (!isFinite(rt)) { const r = el.getBoundingClientRect(); rt = r.top; rb = r.bottom; }
  const pane = document.querySelector('.ed'), top = stick(), bot = innerHeight - (pane && !pane.hidden ? pane.offsetHeight : 0);
  if (book && book.active()) { book.show(el, force); return; }   /* 翻頁模式：這句不在這一頁就翻過去 */
  let want = top + (bot - top) * 0.3;
  if (want + (rb - rt) > bot - 12) want = bot - 12 - (rb - rt);
  if (want < top + 12) want = top + 12;
  const dy = rt - want;
  if (!force && Math.abs(dy) < 24) return;
  window.scrollTo({ top: scrollY + dy, behavior: reduced ? 'auto' : 'smooth' });
}
function group(h) { const g = [h]; while (g[g.length-1] + 1 < N && head[g[g.length-1] + 1] === h) g.push(g[g.length-1] + 1); return g; }
function setCur(i) {
  i = head[i] ?? i;
  if (i === cur) return;
  document.querySelectorAll('.seg.cur').forEach(e => e.classList.remove('cur', 'cur-s', 'cur-e'));
  const g = group(i); cur = i; g.forEach(k => segs[k].classList.add('cur'));
  segs[g[0]].classList.add('cur-s'); segs[g[g.length - 1]].classList.add('cur-e');   /* 整句頭尾才圓角，中間連成一條 */
  follow(segs[i]);
  let sec = null; for (const [id] of toc) { const e = $(id); if (e && e.compareDocumentPosition(segs[i]) & Node.DOCUMENT_POSITION_FOLLOWING || e === segs[i]) sec = id; }
  document.querySelectorAll('.toc a').forEach(a => a.classList.toggle('on', a.dataset.go === sec));
}
['wheel','touchmove'].forEach(ev => addEventListener(ev, () => { lastUser = Date.now(); }, { passive: true }));
addEventListener('keydown', e => { if (/Arrow|Page|Home|End/.test(e.key)) lastUser = Date.now(); });
const playing = () => ready && player.getPlayerState && player.getPlayerState() === 1;
const nowT = () => ready && player.getCurrentTime ? player.getCurrentTime() : 0;
/* ---------- 可拖曳的時間軸 ---------- */
const tl = document.createElement('div'); tl.className = 'tl';
tl.innerHTML = '<input type="range" id="seek" min="0" max="100" step="0.1" value="0" aria-label="播放進度"><button class="btn tlb" id="vhb" type="button"></button><button class="btn tlb tli" id="immb" type="button" aria-label="收起工具列，只看文字" title="收起工具列，只看文字"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11l5-5 5 5M7 18l5-5 5 5"/></svg></button><div class="tl-tip" id="tip" hidden></div>';
document.querySelector('.vid').after(tl);
const seek = $('seek'), tip = $('tip'); let seeking = false, tipT = 0;
{
  const IC = {
    ul: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 9h14" stroke-width="1.8"/><path d="M5 15h14" stroke-width="3"/></svg>',
    bare: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M4 11h7" stroke-dasharray="2 3"/><path d="M17 5v13"/><path d="M13.5 14.5 17 18l3.5-3.5"/></svg>',
    plain: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h9" stroke-width="1.6"/><path d="M4 12.5h9" stroke-width="2.6"/><path d="M17 5v13"/><path d="M13.5 14.5 17 18l3.5-3.5"/></svg>',
    scroll: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M4 11h7"/><path d="M17 5v13"/><path d="M13.5 14.5 17 18l3.5-3.5"/></svg>',
    hl: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16"/><rect x="2.5" y="9" width="19" height="6.5" rx="1.5" fill="currentColor" fill-opacity=".3" stroke="none"/><path d="M5 12.2h14"/><path d="M4 19.5h11"/></svg>',
    off: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9h14M5 14h9"/><path d="M4 4l16 16"/></svg>' };
  IC.shu = IC.scroll; IC.hu = IC.hl;
  const CK = '<span class="ckb" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  const FL = [['s', '捲動', IC.bare], ['h', '反白', IC.hl], ['u', '底線', IC.ul]];
  const fb = document.createElement('button'); fb.className = 'btn tlf'; fb.id = 'flb'; fb.type = 'button';
  fb.setAttribute('aria-haspopup', 'true'); fb.setAttribute('aria-expanded', 'false'); fb.title = '影片播放時，畫面要不要跟著走';
  $('vhb').before(fb);
  const menu = document.createElement('div'); menu.className = 'thm flm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '影片播放時');
  const ckb = ([f, name, ic]) => `<button type="button" role="menuitemcheckbox" class="fck" data-f="${f}">${CK}${ic}${name}</button>`;
  menu.innerHTML = '<p class="thm-tt">影片播放時</p>' + ckb(FL[0]) + ckb(FL[1])
    + '<div class="ulc-row fc-h"><span>反白顏色</span><div class="ulc-sw">' + HLC.map(([k, name]) => `<button type="button" class="ulc hlc" data-h="${k}" aria-label="反白：${name}" title="${name}"><i></i></button>`).join('') + '</div></div>'
    + ckb(FL[2])
    + '<div class="ulc-row fc-u"><span>底線顏色</span><div class="ulc-sw">' + ULC.map(([k, name]) => `<button type="button" class="ulc" data-c="${k}" aria-label="底線：${name}" title="${name}"><i></i></button>`).join('') + '</div></div>'
    + `<button type="button" role="menuitemcheckbox" class="fck fcs-b">${CK}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16" opacity=".35"/><path d="M4 12h16"/><path d="M4 18h16" opacity=".35"/></svg>淡化其他段落</button>`
    + '<p class="thm-tip">沒勾「捲動」時，可以自己捲動慢慢讀，畫面不會被拉回去。勾「淡化其他段落」，播放時只有正在講的那段最清楚，比較容易專心。</p>';
  document.body.appendChild(menu);
  const markC = () => { menu.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === ulc)); menu.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === hlc)); };
  const show = () => {
    const m = fm(), f = FOLLOW.find(x => x[0] === m);
    fb.innerHTML = IC[m] + `<span>${f[2]}</span>`; fb.setAttribute('aria-label', '影片播放時：' + f[1]); fb.title = '影片播放時：' + f[1];
    const fl = M2F[m];
    menu.querySelectorAll('button[data-f]').forEach(b => b.setAttribute('aria-checked', fl.includes(b.dataset.f)));
    menu.querySelector('.fcs-b').setAttribute('aria-checked', document.body.classList.contains('fcs'));
    menu.querySelector('.fc-h').hidden = !fl.includes('h'); menu.querySelector('.fc-u').hidden = !fl.includes('u'); markC();
    document.body.dataset.follow = m;
  };
  const close = () => { menu.hidden = true; fb.setAttribute('aria-expanded', 'false'); };
  fb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    show(); menu.hidden = false; fb.setAttribute('aria-expanded', 'true');
    const r = fb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => {
    const hb = e.target.closest('[data-h]');
    if (hb) { hlc = hb.dataset.h; store.set('xj-hlc', hlc); document.documentElement.dataset.hlc = hlc; markC(); return; }
    const c = e.target.closest('[data-c]');
    if (c) { ulc = c.dataset.c; store.set('xj-ulc', ulc); document.documentElement.dataset.ulc = ulc; markC(); return; }   /* 選顏色不關選單，可以多比較 */
    if (e.target.closest('.fcs-b')) { const on = !document.body.classList.contains('fcs'); document.body.classList.toggle('fcs', on); store.set('xj-focus', on ? '1' : '0'); show(); return; }
    const b = e.target.closest('button[data-f]'); if (!b) return;
    const was = M2F[fm()], fl = 'shu'.split('').filter(x => x === b.dataset.f ? !was.includes(x) : was.includes(x)).join(''), k = F2M[fl];
    fmodeR = k; store.set('xj-follow', fmodeR);
    show();                               /* 勾選不關選單，可以一次勾好幾個 */
    if (SCROLLS(fm()) && cur >= 0) { lastUser = 0; follow(segs[cur], true); }
  };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== fb) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); fb.focus(); } });
  document.body.classList.toggle('fcs', store.get('xj-focus') === '1');
  show(); followShow = show;
}
/* 12/11 使用者要求：每台裝置的工具列順序都一樣——
   ① 目錄 ② 底色 ③ 字型 ④ 字體大小 ⑤ 文字欄寬 ⑥ 行距 ⑦ 反白 ⑧ 播放速度 ⑨ 翻頁 ⑩ 書籤，電腦版接著 排版 → 影片大小 → 全螢幕，再來是「校」，
   最右邊一律是「收起工具列」鍵（12/11 使用者要求：慣用右手比較好按，每台裝置、直放橫放都一樣）；
   時間一律放在進度條右邊。新的按鈕請加在「收起工具列」前面 */
{
  const mq = matchMedia('(max-width:899px),(max-height:540px)');
  const arrange = () => {
    const fb = $('flb'), now = $('now'), seekEl = $('seek'), bar = document.querySelector('.bar');
    if (!fb || !now || !seekEl || !bar) return;
    if ($('ppb')) { seekEl.after($('ppb')); $('ppb').after(now); } else seekEl.after(now); now.classList.add('now-tl'); fb.classList.add('flb-bar');
    const ORDER = [bar.querySelector('.homeb'), $('thb'), $('ffb'), $('fzb'), $('twb'), $('lhb'), fb, $('rateb'), $('pgb'), $('bmb'), $('layb'), $('colb'), $('fsb'), $('calb'), $('immb')];
    ORDER.forEach(e => { if (e && e.parentElement) bar.appendChild(e); });
    /* 手機一排放不下（例如 Android 多了全螢幕鍵）就讓反白鍵只留圖示（本來就只有圖示，保留這個保險） */
    fb.classList.remove('ico');
    /* 12/11 使用者要求：手機按鈕太小太擠就分成兩排（每顆至少約 50px 寬、48px 高）；橫放的手機一排還放得下，維持一排 */
    bar.classList.remove('two'); bar.style.removeProperty('--cols');
    if (mq.matches && !matchMedia('(orientation:landscape) and (max-height:540px)').matches) {
      const vis = [...bar.children].filter(e => e.offsetWidth), n = vis.length;
      if (n > 1 && n * 50 + (n - 1) * 6 > bar.clientWidth) { bar.classList.add('two'); bar.style.setProperty('--cols', Math.ceil(n / 2)); return; }
    }
    if (mq.matches) { const it = [...bar.children].filter(e => e.offsetWidth); if (new Set(it.map(e => Math.round(e.getBoundingClientRect().bottom / 8))).size > 1) fb.classList.add('ico'); }
  };
  setTimeout(arrange, 0);              /* 等工具列其他按鈕都建好再排 */
  mq.addEventListener ? mq.addEventListener('change', arrange) : mq.addListener(arrange);
  addEventListener('resize', () => { if (mq.matches) arrange(); });
  /* 工具列從收起變回顯示、或寬度改變時重排一次（只看寬度，分兩排造成的高度改變不會再觸發） */
  if (window.ResizeObserver) { const bar0 = document.querySelector('.bar'); let lw = -1; if (bar0) new ResizeObserver(() => { const w = bar0.clientWidth; if (w && w !== lw) { lw = w; arrange(); } }).observe(bar0); }
  window.__arrangeTl = arrange;
}
const paint = () => { const m = +seek.max || 1; seek.style.setProperty('--p', (100 * seek.value / m) + '%'); };
function updSeek(t) { if (dur > 0 && +seek.max !== Math.round(dur * 10) / 10) seek.max = Math.round(dur * 10) / 10; if (!seeking) { seek.value = t; paint(); } }
seek.addEventListener('input', () => {
  seeking = true; paint(); clearTimeout(tipT);
  const v = +seek.value, i = head[idxAt(v)] ?? idxAt(v);
  const tx = i >= 0 && segs[i] ? group(i).map(k => segs[k].textContent).join('') : '';
  tip.textContent = `${fmt(v)}　${tx.length > 28 ? tx.slice(0, 28) + '…' : tx}`; tip.hidden = false;
});
seek.addEventListener('change', () => {
  if (ready) { player.seekTo(+seek.value, true); lastUser = 0; }
  seeking = false; tipT = setTimeout(() => { tip.hidden = true; }, 1500);
});
/* 手機：收起影片——影片跟著畫面捲上去，時間軸和按鈕留在最上面 */
{
  const vb = $('vhb'), root = document.documentElement;
  const setVid = () => { root.style.setProperty('--vidh', vidH() + 'px'); root.style.setProperty('--stick', stick() + 'px'); };
  const vidRO = new ResizeObserver(setVid); vidRO.observe(document.querySelector('.vid'));
  const applyV = () => {
    const on = store.get('xj-vhide') === '1';
    document.body.classList.toggle('v-hide', on);
    vb.innerHTML = on ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>顯示影片'
                      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>收起影片';
    vb.setAttribute('aria-pressed', on ? 'true' : 'false'); setVid();
  };
  vb.onclick = () => { store.set('xj-vhide', store.get('xj-vhide') === '1' ? '0' : '1'); applyV(); if (cur >= 0 && !(book && book.active() && !playing())) setTimeout(() => { lastUser = 0; follow(segs[cur], true); }, 200); };
  applyV();
}
/* 12/11 使用者要求：像電子書——收起影片和工具列，整個畫面只留文字；要用時點右上角的小鍵（翻頁時也可點書頁正中間）再叫出來。
   每台裝置、直放橫放都一樣；記在這台裝置上。校對模式時一律顯示工具列 */
{
  const ib = $('immb'), hb = document.createElement('button');
  hb.type = 'button'; hb.className = 'imm-h'; hb.id = 'immh'; hb.hidden = true; hb.setAttribute('aria-label', '顯示工具列'); hb.title = '顯示工具列';
  hb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  document.body.appendChild(hb);
  const applyI = () => {
    const on = store.get('xj-imm') === '1';
    document.body.classList.toggle('imm', on); hb.hidden = !on;
    document.documentElement.style.setProperty('--stick', stick() + 'px');
  };
  const setImm = v => { keepPlace(() => { store.set('xj-imm', v ? '1' : '0'); applyI(); }); if (v && +(store.get('xj-imm-tip') || 0) < 2) setTimeout(() => { if (isImm()) { store.set('xj-imm-tip', String(+(store.get('xj-imm-tip') || 0) + 1)); toast('<span>已收起工具列。要用工具時，點右上角的小鍵' + (book && book.active() ? '，或點書頁正中間' : '') + '。</span>', 5000); } }, 60); else if (!v) setTimeout(() => $('immb').focus({ preventScroll: true }), 60); };
  window.__imm = setImm;
  ib.onclick = () => setImm(true);
  hb.onclick = e => { e.preventDefault(); e.stopPropagation(); setImm(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && isImm() && !document.querySelector('.thm:not([hidden])')) setImm(false); });
  applyI();
}
/* ---------- 版面：左右／上下、影片大小、文字欄寬 ---------- */
/* 12/11 使用者要求：手機橫放、平板、電腦都能調文字欄寬，用「兩條直線＋雙箭頭＋三行字」的圖示鍵，按下去選寬度（手機直放不顯示） */
{
  const TW = [600, 680, 760, 840, 920, 1000, 1100, 1200, 1300, 1400, 1600, 1800], FULL = 0;
  const mk = (id, cls, html, label) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'btn ' + cls; e.id = id; e.innerHTML = html; if (label) { e.setAttribute('aria-label', label); e.title = label; } return e; };
  const lb = mk('layb', 'wide-only lay-b', ''), cb = mk('colb', 'wide-only lay-b', '');
  lb.setAttribute('aria-haspopup', 'true'); lb.setAttribute('aria-expanded', 'false');
  const LAY_TOP = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3" width="17" height="9" rx="1.6" fill="currentColor" fill-opacity=".28"/><path d="M4 16h16M4 20h16"/></svg>';
  const LAY_SIDE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="9" height="14" rx="1.6" fill="currentColor" fill-opacity=".28"/><path d="M14.5 7h7M14.5 12h7M14.5 17h7"/></svg>';
  const LAY_RS = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7h7M2.5 12h7M2.5 17h7"/><rect x="12.5" y="5" width="9" height="14" rx="1.6" fill="currentColor" fill-opacity=".28"/></svg>';
  /* 12/11 使用者要求：排版三選一（上下、左右＝影片在左、右左＝文字在左），影片放大／縮小也改成圖示 */
  const LAYS = [['top', '上下排版', '影片在上、文字在下', LAY_TOP], ['side', '左右排版', '影片在左、文字在右', LAY_SIDE], ['rside', '右左排版', '文字在左、影片在右', LAY_RS]];
  const lay = () => { if (!D.video) return 'top';   /* 沒有影片的頁（生平簡介、台北請法等）：一律上下排版 */
    const v = store.get('xj-layout'); return LAYS.some(l => l[0] === v) ? v : 'side'; };
  const VS = sign => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="16" height="11.5" rx="1.8"/><path d="M8.3 7.4v5.2l4.2-2.6z" fill="currentColor" stroke="none"/><circle cx="18" cy="17.6" r="4.8" style="fill:var(--bg)"/><path d="M15.7 17.6h4.6${sign ? 'M18 15.3v4.6' : ''}"/></svg>`;
  const ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18M21 3v18"/><path d="M7 6.5h10M9 4.5l-2 2 2 2M15 4.5l2 2-2 2"/><path d="M7 12h10M7 16h10M7 20h10"/></svg>';
  const twb = mk('twb', 'lh-b tw-b', ICON, '文字欄寬'); twb.setAttribute('aria-haspopup', 'true'); twb.setAttribute('aria-expanded', 'false');
  $('fsm').before(lb, cb, twb);
  const wide = matchMedia(WIDE);
  const isTop = () => !D.video || store.get('xj-layout') === 'top';
  const key = () => !wide.matches ? 'xj-tw-n' : isTop() ? 'xj-tw-top' : 'xj-tw-side';
  const dflt = () => !wide.matches ? FULL : isTop() ? 1100 : 920;
  const getTw = () => { const r = store.get(key()); const v = r == null ? NaN : +r; return v === FULL || TW.includes(v) ? v : dflt(); };
  /* 這個畫面文字欄最寬能到多少（超過的寬度選了也一樣，就不列出來） */
  const room = () => {
    const pad = 2 * Math.max(16, innerWidth * (wide.matches ? .02 : .04));
    if (wide.matches && !isTop()) { const sd = document.querySelector('.side'); return innerWidth - pad - (sd ? sd.offsetWidth : 400) - 40; }
    return innerWidth - pad;
  };
  const apply = () => {
    const top = isTop(), small = store.get('xj-vsmall') === '1', tw = getTw();
    document.body.classList.toggle('lay-top', top); document.body.classList.toggle('v-small', small);
    if (wide.matches) document.documentElement.style.setProperty('--tw', (tw === FULL ? 9999 : tw) + 'px');
    else document.documentElement.style.removeProperty('--tw');
    document.documentElement.style.setProperty('--twn', !wide.matches && tw !== FULL ? tw + 'px' : 'none');
    /* 12/11 使用者要求：排版鍵改成圖示——按下去會變成圖上的排法（上下：影片在上、文字在下；左右：影片在左、文字在右） */
    const L = LAYS.find(l => l[0] === lay()); document.body.classList.toggle('lay-rs', L[0] === 'rside');
    lb.innerHTML = L[3]; lb.setAttribute('aria-label', '排版：' + L[1]); lb.title = '排版：' + L[1] + '（' + L[2] + '）';
    cb.innerHTML = VS(small); const cl = small ? '放大影片' : '縮小影片'; cb.setAttribute('aria-label', cl); cb.title = cl;
    document.documentElement.style.setProperty('--stick', stick() + 'px');
    /* 翻頁模式又沒在播影片時，換排版或畫面大小就留在原來那一頁，不跳去反白的句子 */
    if (cur >= 0 && !(book && book.active() && !playing())) setTimeout(() => { lastUser = 0; follow(segs[cur], true); }, 350);
  };
  {
    const lm = document.createElement('div'); lm.className = 'thm laym'; lm.hidden = true; lm.setAttribute('role', 'menu'); lm.setAttribute('aria-label', '排版');
    lm.innerHTML = '<p class="thm-tt">排版</p>' + LAYS.map(([k, n, d, ic]) => `<button role="menuitemradio" data-l="${k}">${ic}<span>${n}<small>${d}</small></span></button>`).join('');
    document.body.appendChild(lm);
    const lclose = () => { lm.hidden = true; lb.setAttribute('aria-expanded', 'false'); };
    lb.onclick = e => {
      e.stopPropagation();
      if (!lm.hidden) return lclose();
      lm.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-checked', b.dataset.l === lay()));
      lm.hidden = false; lb.setAttribute('aria-expanded', 'true');
      const r = lb.getBoundingClientRect(), w = lm.offsetWidth, h = lm.offsetHeight;
      lm.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
      lm.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
    };
    lm.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; store.set('xj-layout', b.dataset.l); lclose(); apply(); };
    document.addEventListener('click', e => { if (!lm.hidden && !lm.contains(e.target) && !lb.contains(e.target)) lclose(); });
    addEventListener('scroll', () => { if (!lm.hidden) lclose(); }, { passive: true });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lm.hidden) { lclose(); lb.focus(); } });
  }
  cb.onclick = () => { store.set('xj-vsmall', store.get('xj-vsmall') === '1' ? '0' : '1'); apply(); };
  const menu = document.createElement('div'); menu.className = 'thm twm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '文字欄寬');
  document.body.appendChild(menu);
  const build = () => {
    const max = room(), opts = TW.filter(v => v < max - 20), cur0 = getTw(), d = dflt();
    menu.innerHTML = '<p class="thm-tt">文字欄寬</p>' + opts.map((v, k) => `<button role="menuitemradio" data-w="${v}" aria-checked="${v === cur0}" aria-label="第 ${k + 1} 級，約畫面的 ${Math.round(v / max * 100)}%${v === d ? '（預設）' : ''}"><span class="tw-n">${k + 1}</span><i class="tw-bar" style="width:${Math.round(v / max * 130)}px"></i>${v === d ? '<small>預設</small>' : ''}</button>`).join('')
      + `<button role="menuitemradio" data-w="0" aria-checked="${cur0 === FULL || (cur0 >= max - 20)}" aria-label="填滿畫面${d === FULL ? '（預設）' : ''}"><span class="tw-n">全</span><i class="tw-bar" style="width:130px"></i><small>${d === FULL ? '預設' : ''}</small></button>`
      + '<p class="thm-tip">只調講記文字這一欄的寬度；記在這台裝置上（橫放和直放、左右和上下排版各記各的）。</p>';
  };
  const close = () => { menu.hidden = true; twb.setAttribute('aria-expanded', 'false'); };
  twb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    build(); menu.hidden = false; twb.setAttribute('aria-expanded', 'true');
    const r = twb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; store.set(key(), +b.dataset.w); keepPlace(apply); close(); };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !twb.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); twb.focus(); } });
  (wide.addEventListener ? wide.addEventListener('change', () => keepPlace(apply)) : wide.addListener(() => keepPlace(apply)));
  apply();
}
setInterval(() => {
  if (!ready) return;
  const d = player.getDuration && player.getDuration();
  if (d && d > 0 && Math.abs(d - (dur || 0)) > 1) { dur = d; compute(); }
  if (jumpTo) {                       /* 從首頁或搜尋帶來的位置：等影片長度確定後再跳 */
    if (!(dur > 0)) return;
    const target = jumpTo.s != null ? S[jumpTo.s] : jumpTo.t;
    /* 12/12 修正：搜尋跳過來時影片先停在這句前 0.9 秒，以前反白會因此退到前一句、翻頁模式就跟著翻回前一頁。現在反白停在搜到的那句，按 ▶ 也從這句開始 */
    if (jumpTo.s != null) { hold = { i: jumpTo.s, t: target }; parked = jumpTo.s; }
    jumpTo = null; lastUser = 0; player.seekTo(Math.max(0, target - PRE), true);
    return;
  }
  const t = nowT();
  $('now').innerHTML = `<b>${fmt(t)}</b><span class="tot"> / ${fmt(dur)}</span>`;
  updSeek(t);
  if (hold && !(t < hold.t && t > hold.t - PRE - 1.5)) hold = null;
  setCur(hold ? hold.i : parked != null && !playing() ? parked : idxAt(t));   /* 回到上次讀到的地方：還沒播放前反白停在那句 */
  if (playing() && Date.now() - lastSaved > 5000) {   /* 記住看到哪裡，首頁的「繼續觀看」會用到 */
    lastSaved = Date.now();
    const h = head[idxAt(t)] ?? idxAt(t), tx = group(h).map(k => segs[k].textContent).join('');
    store.set('xj-last', JSON.stringify({ p: PAGE, n: `${D.series || ''} ${D.volName || `第${D.vol || ''}卷`}`, t: Math.floor(t), s: tx.slice(0, 40), at: Date.now() }));
  }
  $('backb').hidden = !(playing() && cur >= 0 && fm() !== 'off' && !inView(segs[cur]));
}, 250);
$('backb').onclick = () => { lastUser = 0; if (cur >= 0) follow(segs[cur], true); };

/* ---------- segment taps ---------- */
const PRE = 0.9;    /* 點句子、校對面板 ▶、搜尋跳轉：都提前 0.9 秒開始播 */
let hold = null;
function calOn() { return document.body.classList.contains('calmode'); }
function tap(el) {
  const i = head[+el.dataset.i] ?? +el.dataset.i;
  if (calOn()) {
    /* 影片播放中點一下：直接記下目前時間；暫停時只打開面板 */
    if (ready && playing()) applyTime(i, nowT() - 0.4, store.get('xj-shiftall') === '1');
    openEd(i); return;
  }
  playFrom(i);
}
/* 從第 i 句開始播（點句子、翻頁模式的 ▶ 鍵共用）。
   跟校對面板的 ▶ 一樣從前 0.9 秒開始播，句首的字才不會被吃掉；這段時間內反白先停在這句 */
function playFrom(i) {
  if (!ready) return false;
  i = head[i] ?? i; let t = S[i]; for (let j = i; !isFinite(t) && j > 0;) t = S[--j]; if (!isFinite(t)) t = 0;
  parked = null; lastUser = 0; hold = { i, t }; player.seekTo(Math.max(0, t - PRE), true); player.playVideo(); setCur(i);
  return true;
}
/* ---------- 單句時間編輯 ---------- */
function fmt1(t) { if (!isFinite(t)) return ''; t = Math.max(0, Math.round(t * 10) / 10); const m = Math.floor(t / 60), s = (t - m * 60).toFixed(1).padStart(4, '0'); return `${m}:${s}`; }
const parseT = s => { s = String(s).trim().replace(/：/g, ':').replace(/[^\d:.]/g, ''); if (!s) return NaN; const p = s.split(':').map(Number); if (p.some(x => !isFinite(x))) return NaN; return p.reduce((a, x) => a * 60 + x, 0); };
const ed = document.createElement('div');
ed.className = 'ed'; ed.hidden = true;
ed.innerHTML = `<div class="ed-in">
  <div class="ed-h"><b id="edn"></b><span class="ed-q" id="edq"></span><button class="btn sm" id="edx" aria-label="關閉">✕</button></div>
  <div class="ed-row"><input id="edt" inputmode="decimal" autocomplete="off" aria-label="開始時間" placeholder="12:34.5"><button class="btn sm" id="edm">−0.4秒</button><button class="btn sm" id="edp">＋0.4秒</button><button class="btn sm" id="eds">儲存</button><button class="btn sm" id="edplay" aria-label="從這裡播放">▶</button><span class="ed-br"></span><button class="btn sm" id="edc" title="用目前播放時間（直接存）">用目前時間</button><label class="ed-chk" title="之後全部一起移動"><input type="checkbox" id="edall">全移</label></div>
  <div class="ed-row"><button class="btn sm" id="edd">刪除校對點</button><button class="btn sm" id="edjp">併到前一句</button><button class="btn sm" id="edjn">併入後一句</button><button class="btn sm" id="edmh">開頭移到上一句</button><button class="btn sm" id="edmt">結尾移到下一句</button><button class="btn sm" id="edun">分回兩段</button><button class="btn sm" id="edtx">修改文字</button><button class="btn sm" id="edtr">還原原文</button></div>
  <div class="ed-cf" id="edcf" hidden><p id="edcfm"></p><div class="ed-row"><button class="btn sm pri" id="edcfy">合併成一段</button><button class="btn sm" id="edcfn">取消</button></div></div>
  <div class="ed-mv" id="edmv" hidden>
    <p class="mv-h" id="edmvh"></p>
    <div class="mv-t" id="edmvt"></div>
    <p class="mv-p" id="edmvp"></p>
    <div class="ed-row"><button class="btn sm pri" id="edmvs">移過去</button><button class="btn sm" id="edmvc">取消</button></div>
  </div>
  <div class="ed-txt" id="edtxa" hidden>
    <textarea id="edta" rows="3" aria-label="這一句的文字" spellcheck="false"></textarea>
    <div class="ed-row"><button class="btn sm pri" id="edts">儲存文字</button><button class="btn sm" id="edtc">取消</button></div>
  </div>
  <div class="ed-cut" id="edcut"></div>
</div>`;
document.body.appendChild(ed);
let edI = -1;
let fitR2 = () => {}, cutOpen = false, cutI = -1;
function openEd(i) {
  document.querySelectorAll('.seg.sel').forEach(e => e.classList.remove('sel'));
  edI = i; const g = group(i); g.forEach(k => segs[k].classList.add('sel'));
  /* 拆開區平常收起來（不然面板高度一直變，按鈕位置會跳）；按 ✂ 才打開，換句子就再收起 */
  const cut = $('edcut'), can = g.length >= 2; if (i !== cutI) cutOpen = false; cutI = i;
  cut.hidden = !(can && cutOpen);
  if ($('cutb')) { $('cutb').disabled = !can; $('cutb').setAttribute('aria-pressed', String(can && cutOpen)); }
  if (g.length > 1) cut.innerHTML = g.map((k, n) => (n && segs[k].textContent ? `<button class="cut" data-k="${k}" aria-label="從這裡拆開">✂</button>` : '') + `<span>${esc(segs[k].textContent)}</span>`).join(''); $('edjp').hidden = i === 0; $('edjn').hidden = g[g.length-1] + 1 >= N;
  $('edn').textContent = `第 ${ord[i]} 句` + (i in anchors ? '（已校）' : '（推估）');
  const tx = group(i).map(k => segs[k].textContent).join(''); $('edq').textContent = tx;
  $('edt').value = fmt1(S[i]); $('edall').checked = store.get('xj-shiftall') === '1'; $('edd').hidden = !(i in anchors);
  $('edtxa').hidden = true; $('edtr').hidden = !group(i).some(k => k in edits);
  const len = g.map(k => segs[k].textContent).join('').length, last = g[g.length - 1];
  $('edmh').hidden = !(i > 0 && linked(i - 1) && len >= 2);
  $('edmt').hidden = !(last + 1 < N && linked(last) && len >= 2);
  $('edun').hidden = !g.some(k => pm.has(k));
  $('edmv').hidden = true; $('edcf').hidden = true;
  ed.hidden = false; fitR2(); edRoom(); keepVisible();
}
function edRoom() { document.body.style.paddingBottom = ed.hidden ? '' : (ed.offsetHeight + 16) + 'px'; }
function keepVisible() {
  const el = document.querySelector('.seg.sel'); if (!el || ed.hidden) return;
  const last = [...document.querySelectorAll('.seg.sel')].pop().getBoundingClientRect();
  const limit = innerHeight - ed.offsetHeight - 12;
  if (last.bottom > limit) window.scrollBy({ top: last.bottom - limit, behavior: 'auto' });
}
/* 電腦左右排版：面板只蓋在文字欄（從文字欄左邊到視窗右邊），左邊影片和按鈕都不被擋住 */
function placeEd() {
  const side = $('side'), txt = $('txt');
  const two = innerWidth >= 900 && !document.body.classList.contains('lay-top') && side && txt;
  ed.classList.toggle('ed-r', !!two);
  const rs = two && document.body.classList.contains('lay-rs'), sr = two ? side.getBoundingClientRect() : null;
  ed.style.left = two ? (rs ? '0px' : Math.max(0, sr.right + 12) + 'px') : '';
  ed.style.right = rs ? Math.max(0, innerWidth - sr.left + 12) + 'px' : '';   /* 從左欄右邊開始，面板寬一點才排得下兩排 */
}
addEventListener('resize', placeEd);
if (window.ResizeObserver) { new ResizeObserver(edRoom).observe(ed); const ro = new ResizeObserver(placeEd); ['side', 'txt'].forEach(id => $(id) && ro.observe($(id))); }
new MutationObserver(placeEd).observe(document.body, { attributes: true, attributeFilter: ['class'] });
placeEd();
function closeEd() { ed.hidden = true; edRoom(); document.querySelectorAll('.seg.sel').forEach(e => e.classList.remove('sel')); edI = -1; }
const sameP = (a, b) => segs[a].parentElement === segs[b].parentElement;
function afterJoin(h, msg) { compute(); save(); cur = -1; flash(msg); openEd(h); }
const bump = d => { const v = parseT($('edt').value); $('edt').value = fmt1(Math.max(0, Math.round(((isFinite(v) ? v : S[edI]) + d) * 10) / 10)); };
$('edx').onclick = closeEd;
$('edm').onclick = () => bump(-0.4);
$('edp').onclick = () => bump(0.4);
$('edc').onclick = () => { if (!ready || edI < 0) return; applyTime(edI, nowT() - (playing() ? 0.4 : 0), $('edall').checked); openEd(edI); };   /* 直接存，不用再按儲存 */
$('edplay').onclick = () => { const v = parseT($('edt').value); if (ready && isFinite(v)) { player.seekTo(Math.max(0, v - PRE), true); player.playVideo(); } };
function applyTime(i, v, all) {
  if (all) {
    const d = Math.round((v - S[i]) * 10) / 10;
    hist.push(snap());
    const next = {};
    for (const [k, t] of Object.entries(anchors)) { const j = +k; if (j < i) next[j] = t; else if (j > i) next[j] = Math.max(0, Math.round((t + d) * 10) / 10); }
    for (const k of Object.keys(next).map(Number)) if (k < i && next[k] >= v) delete next[k];
    next[i] = Math.round(v * 10) / 10;
    anchors = next; compute(); save(); cur = -1;
    flash(`第 ${ord[i]} 句改為 ${fmt1(v)}，之後全部${d >= 0 ? '延後' : '提前'} ${Math.abs(d)} 秒`);
  } else { setAnchor(i, v); flash(`第 ${ord[i]} 句改為 ${fmt1(v)}`); }
}
$('edall').onchange = () => store.set('xj-shiftall', $('edall').checked ? '1' : '0');
$('eds').onclick = () => {
  const v = parseT($('edt').value);
  if (!isFinite(v)) return flash('時間格式看不懂，請輸入像 12:34.5');
  applyTime(edI, v, $('edall').checked);
  closeEd();
};
let cfK = -1, cfHead = -1;
function askMerge(k, keepHead) {          /* k：下一段的第一個小段 */
  const P = PARA_OF[k];
  if (!P || !PARA_OF[k - 1]) return flash('這裡不是講記的段落，不能合併');
  if (P.type !== 'p') return flash('「問」「答」各自是一段，不能合併');
  if (!P.adj) return flash('兩段中間隔著分隔線或標題，不能合併');
  cfK = k; cfHead = keepHead;
  $('edcfm').textContent = `第 ${ord[k - 1]} 句和第 ${ord[k]} 句在不同段落。要把這兩段合併成一段，兩句併成一句嗎？（Word 也會一起合併成一段）`;
  $('edmv').hidden = true; $('edcut').hidden = true; $('edcf').hidden = false; edRoom(); keepVisible();
}
$('edcfn').onclick = () => { $('edcf').hidden = true; cutBack(); edRoom(); };
$('edcfy').onclick = () => {
  const k = cfK, gk = group(k); if (k < 0) return;
  hist.push(snap()); pm.add(k); joins.add(k); for (const x of gk) delete anchors[x];
  applyMerges(); cfK = -1; $('edcf').hidden = true;
  afterJoin(cfHead, '兩段已合併成一段，兩句也併成一句（匯出時會一起帶出）');
};
$('edun').onclick = () => {
  const i = edI, k = group(i).find(x => pm.has(x)); if (k === undefined) return;
  hist.push(snap()); pm.delete(k); joins.delete(k); applyMerges();
  compute(); save(); cur = -1; flash('已分回兩段'); openEd(i);
};
$('edjp').onclick = () => {
  const i = edI; if (i <= 0) return;
  if (!sameP(i, i - 1)) return askMerge(i, head[i - 1]);
  hist.push(snap()); joins.add(i); delete anchors[i];
  afterJoin(head[i - 1], `第 ${ord[i]} 句已併到前一句`);
};
$('edjn').onclick = () => {
  const i = edI, g = group(i), nx = g[g.length-1] + 1; if (nx >= N) return;
  if (!sameP(nx, nx - 1)) return askMerge(nx, i);
  hist.push(snap()); joins.add(nx); for (const k of group(nx)) delete anchors[k];
  afterJoin(i, `後一句已併進第 ${ord[i]} 句`);
};
$('edcut').addEventListener('click', e => {
  const c = e.target.closest('.cut'); if (!c) return;
  const k = +c.dataset.k, h = edI; hist.push(snap()); joins.delete(k);
  afterJoin(h, `已拆開成兩句`);
});
let mvMode = '', mvCut = -1, mvCh = [];
const mvPunct = /[，、；：。！？」』）〕…]/;
const short = t => t.length > 12 ? t.slice(0, 12) + '…' : t;
function openMove(mode) {
  const g = group(edI); mvCh = Array.from(g.map(k => segs[k].textContent).join('')); const L = mvCh.length;
  if (L < 2) return;
  mvMode = mode;
  if (mode === 'tail') { let q = -1; for (let x = L - 2; x >= 0; x--) if (mvPunct.test(mvCh[x])) { q = x + 1; break; } mvCut = q > 0 && L - q <= 40 ? q : Math.max(1, L - 10); }
  else { let r = -1; for (let x = 0; x <= L - 2; x++) if (mvPunct.test(mvCh[x])) { r = x; break; } mvCut = r >= 0 && r <= 40 ? r : Math.min(L - 2, 9); }
  $('edmvh').textContent = mode === 'tail' ? '點一下要從哪個字開始搬：那個字和後面的字（紅底）會移到下一句的開頭。' : '點一下要搬到哪個字為止：那個字和前面的字（紅底）會移到上一句的結尾。';
  $('edmvt').innerHTML = mvCh.map((c, n) => `<span data-n="${n}">${esc(c)}</span>`).join('');
  $('edcf').hidden = true; $('edtxa').hidden = true; $('edcut').hidden = true; $('edmv').hidden = false; mvPaint(); edRoom();
  const on = $('edmvt').querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function mvPaint() {
  const ch = $('edmvt').children, tail = mvMode === 'tail';
  for (let n = 0; n < ch.length; n++) ch[n].classList.toggle('on', tail ? n >= mvCut : n <= mvCut);
  const g = group(edI), last = g[g.length - 1];
  const moved = (tail ? mvCh.slice(mvCut) : mvCh.slice(0, mvCut + 1)).join('');
  const other = tail ? last + 1 : edI - 1, cross = !sameP(tail ? last : edI - 1, other);
  const where = tail ? `下一句（第 ${ord[edI] + 1} 句${cross ? '，在下一段' : ''}）的開頭` : `上一句（第 ${ord[edI] - 1} 句${cross ? '，在上一段' : ''}）的結尾`;
  $('edmvp').textContent = `這 ${[...moved].length} 個字「${short(moved)}」會移到${where}。` + (cross ? 'Word 會記成：這段刪掉、那段加上。' : '');
}
$('edmvt').addEventListener('click', e => {
  const sp = e.target.closest('span[data-n]'); if (!sp) return;
  const n = +sp.dataset.n, L = mvCh.length;
  mvCut = mvMode === 'tail' ? Math.max(1, n) : Math.min(L - 2, n); mvPaint();
});
const cutBack = () => { $('edcut').hidden = edI < 0 || group(edI).length < 2; };
$('edmvc').onclick = () => { $('edmv').hidden = true; cutBack(); edRoom(); };
$('edmh').onclick = () => openMove('head');
$('edmt').onclick = () => openMove('tail');
function putEdit(k, t, tag) { if (t === orig[k]) delete edits[k]; else edits[k] = t; (mv[k] = mv[k] || []).push(tag); }
function finishMove(h, est, msg) {
  $('edmv').hidden = true; compute(); save(); cur = -1; openEd(h);
  if (isFinite(est)) $('edt').value = fmt1(Math.max(0, est));
  flash(msg);
}
$('edmvs').onclick = () => {
  const i = edI, g = group(i), last = g[g.length - 1];
  const tx = g.map(k => segs[k].textContent), all = tx.join(''), L = all.length;
  const offs = []; { let o = 0; for (const c of mvCh) { offs.push(o); o += c.length; } offs.push(o); }
  const at = q => { let acc = 0; for (let c = 0; c < g.length; c++) { if (q < acc + tx[c].length) return [c, q - acc]; acc += tx[c].length; } return [g.length - 1, tx[g.length - 1].length]; };
  const S0 = S.slice(), tag = Date.now();
  hist.push(snap()); if (hist.length > 200) hist.shift();
  if (mvMode === 'tail') {
    const p = offs[mvCut], T = all.slice(p), nb = last + 1;
    const [c, off] = at(p);
    if (off === 0 && c > 0 && sameP(last, nb)) {          /* 剛好切在小段交界、又在同一段：只改分句，文字不動 */
      const k = g[c]; joins.delete(k); joins.add(nb); delete anchors[nb];
      return finishMove(k, NaN, `已把「${short(T)}」移到下一句。請播放確認這一句的開始時間`);
    }
    putEdit(g[c], tx[c].slice(0, off), tag);
    for (let x = c + 1; x < g.length; x++) putEdit(g[x], '', tag);
    putEdit(nb, T + segs[nb].textContent, tag);
    applyTexts();
    const est = S0[nb] - (S0[nb] - S0[i]) * T.length / L;
    return finishMove(nb, est, `已把「${short(T)}」移到下一句的開頭。開始時間先估成 ${fmt1(est)}，播放確認後按「儲存」`);
  }
  const q = offs[mvCut + 1], H = all.slice(0, q), pa = i - 1;
  const after = last + 1 < N ? S0[last + 1] : S0[i] + L / 3.2;
  const [c, off] = at(q);
  if (off === 0 && c > 0 && sameP(pa, i)) {
    const k = g[c]; joins.add(i); joins.delete(k); delete anchors[i];
    return finishMove(k, NaN, `已把「${short(H)}」移到上一句。請播放確認這一句的開始時間`);
  }
  putEdit(pa, segs[pa].textContent + H, tag);
  for (let x = 0; x < c; x++) putEdit(g[x], '', tag);
  putEdit(g[c], tx[c].slice(off), tag);
  applyTexts();
  const est = S0[i] + (after - S0[i]) * H.length / L;
  return finishMove(i, est, `已把「${short(H)}」移到上一句的結尾。這一句的開始時間先估成 ${fmt1(est)}，播放確認後按「儲存」`);
};
$('edtx').onclick = () => {
  const g = group(edI); $('edta').value = g.map(k => segs[k].textContent).join('');
  $('edtxa').hidden = false; $('edta').focus();
  if (ready && playing() && player.pauseVideo) player.pauseVideo();   /* 打字時先暫停影片 */
};
$('edtc').onclick = () => { $('edtxa').hidden = true; };
/* 把整句的新文字分回原本的小段：只動有改到的那一段，其他小段（和時間、合併設定）不變 */
function splitEdit(g, newG) {
  const old = g.map(k => segs[k].textContent), oldG = old.join('');
  let p = 0; while (p < oldG.length && p < newG.length && oldG[p] === newG[p]) p++;
  let s = 0; while (s < oldG.length - p && s < newG.length - p && oldG[oldG.length - 1 - s] === newG[newG.length - 1 - s]) s++;
  const end = oldG.length - s, mid = newG.slice(p, newG.length - s);
  /* 改動開始的位置落在哪一個小段（在句尾加字時算最後一段） */
  let startK = g.length - 1;
  for (let n = 0, acc = 0; n < g.length; acc += old[n].length, n++) if (p < acc + old[n].length) { startK = n; break; }
  const out = [];
  for (let n = 0, o = 0; n < g.length; o += old[n].length, n++) {
    const L = old[n].length, a = Math.min(Math.max(p - o, 0), L), b = Math.min(Math.max(end - o, 0), L);
    out.push(old[n].slice(0, a) + (n === startK ? mid : '') + old[n].slice(b));
  }
  return out;
}
$('edts').onclick = () => {
  const h = edI, g = group(h), isTbl = segs[h].classList.contains('tbl');
  let v = $('edta').value; if (!isTbl) v = v.replace(/\r?\n/g, '');
  if (!v.trim()) return flash('不能把整句刪空；要刪除整句請告訴 Claude');
  const cur0 = g.map(k => segs[k].textContent).join('');
  if (v === cur0) { $('edtxa').hidden = true; return; }
  hist.push(snap());
  splitEdit(g, v).forEach((t, n) => { const k = g[n]; if (t === orig[k]) delete edits[k]; else edits[k] = t; });
  applyTexts(); compute(); save(); cur = -1;
  flash(`第 ${ord[h]} 句的文字已修改（匯出時會一起帶出）`); openEd(h);
};
$('edtr').onclick = () => {
  const h = edI; hist.push(snap());
  const set = new Set(group(h)), todo = [...set];
  while (todo.length) { const k = todo.pop(); for (const t of (mv[k] || [])) for (const [j, ts] of Object.entries(mv)) if (ts.includes(t) && !set.has(+j)) { set.add(+j); todo.push(+j); } }
  const more = set.size > group(h).length;
  set.forEach(k => { delete edits[k]; delete mv[k]; });
  if (more) { applyTexts(); compute(); save(); cur = -1; flash('已還原：移過的字也放回原處了'); return openEd(h); }
  applyTexts(); compute(); save(); cur = -1; flash(`第 ${ord[h]} 句已還原成原文`); openEd(h);
};
$('edd').onclick = () => { if (edI in anchors) { hist.push(snap()); delete anchors[edI]; compute(); save(); cur = -1; flash(`已刪除第 ${ord[edI]} 句的校對點`); } closeEd(); };
$('body').addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('.seg'); if (el) tap(el); });
$('body').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('seg')) { e.preventDefault(); tap(e.target); } });
document.querySelectorAll('.toc').forEach(t => t.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  lastUser = Date.now(); const el = $(a.dataset.go), top = stick();
  if (book && book.active()) return book.show(el, true);
  window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - top - 12, behavior: reduced ? 'auto' : 'smooth' });
}));

/* ---------- calibration ---------- */
let msgT = 0;
function flash(s) { $('msg').textContent = s; clearTimeout(msgT); msgT = setTimeout(() => $('msg').textContent = '', 3500); }
/* 校對工具只給內部人：網址加 #edit 打開一次後，這台電腦的瀏覽器就會記住；加 #noedit 可關閉 */
if (location.hash === '#edit') store.set('xj-edit', '1');
if (location.hash === '#noedit') store.set('xj-edit', '0');
const EDIT = store.get('xj-edit') === '1';
if (!EDIT) { $('calb').hidden = true; $('cal').hidden = true; $('calx').hidden = true; }
/* 校對時顯示：改字會存回哪一份 Word（Google 雲端硬碟） */
if (D.doc && $('calx')) {
  const dp = document.createElement('p'); dp.className = 'docp';
  dp.innerHTML = `改字會存回這份 Word：<b>${esc(D.doc.path)}</b>` + (D.doc.folder ? `　<a href="${esc(D.doc.folder)}" target="_blank" rel="noopener">在 Google 雲端硬碟開啟資料夾</a>` : '');
  $('calx').prepend(dp);
}
/* 工具列最左邊的「目錄」鍵：滑到哪裡都按得到 */
{
  const hb = document.createElement('a'); hb.className = 'btn homeb'; hb.href = '../'; hb.title = '回到目錄'; hb.setAttribute('aria-label', '回到目錄');
  hb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
  $('now').before(hb);
  $('now').innerHTML = '<b>0:00</b><span class="tot"> / --:--</span>';
}
/* 12/11 使用者要求：「校對」鍵只寫一個「校」字 */
$('calb').textContent = '校'; $('calb').setAttribute('aria-label', '校對');
$('calb').onclick = () => { const on = !calOn(); if (!on) closeEd(); if (on) unmarkHits(); document.body.classList.toggle('calmode', on); $('cal').hidden = !on; $('calx').hidden = !on; $('calb').setAttribute('aria-pressed', on); followShow();
  if (on && ed.hidden) { const c = cur >= 0 ? (head[cur] ?? cur) : 0; openEd(c); } };
$('nextb').onclick = () => {
  if (!ready) return flash('影片還沒載入');
  const t = nowT() - (playing() ? 0.4 : 0);
  const done = Object.keys(anchors).map(Number).filter(k => anchors[k] <= t);
  let i = done.length ? Math.max(...done) + 1 : 0;
  while (i < N && head[i] !== i) i++;
  if (i >= N) return flash('已經是最後一段');
  applyTime(i, t, $('edall').checked);   /* 跟點句子、用目前時間一樣看「全移」 */
  openEd(i);                      /* 小面板換成剛標的這一句 */
};
/* 跳到還沒校對的地方：最後一個校對點的下一句 */
{
  const jb = document.createElement('button'); jb.className = 'btn'; jb.id = 'jumpb'; jb.textContent = '至未校'; jb.title = '跳到第一句還沒校對的'; jb.setAttribute('aria-label', jb.title);
  $('back5').before(jb);
  jb.onclick = () => {
    /* 從頭找第一句還沒校對的（不是最後校到的下一句），方便全卷確認時補漏 */
    let i = 0;
    while (i < N && (head[i] !== i || i in anchors)) i++;
    if (i >= N) return flash('全部都校對過了');
    lastUser = 0; follow(segs[i], true);
    openEd(i);                                   /* 小面板換成這一句 */
    if (ready) player.seekTo(Math.max(0, S[i] - 3), true);
    flash(`第 ${ord[i]} 句，推估 ${fmt1(S[i])}，影片從前 3 秒開始`);
  };
}
/* 校對按鈕併進同一個工具列：能塞就塞，每排左右對齊（不在校對模式時藏起來） */
if (EDIT) {
  const bar = $('calb').parentElement; bar.classList.add('has-cal'); let at = $('calb');
  $('back5').hidden = true;                      /* 倒退用鍵盤 ← 就好 */
  /* 小面板右邊一欄：上「標記下一段」、下「復原」（標太早可以馬上復原再標） */
  const nb = $('nextb'), ub = $('undo'), cb = $('edc'), ck = $('edall').closest('.ed-chk');
  /* 兩排按鈕：第一排後面接「用目前時間｜標記下一段」，第二排（到「修改文字」為止）後面接「全移｜復原」 */
  const row1 = $('edt').closest('.ed-row'), row2 = $('edd').closest('.ed-row'), top = document.createElement('div');
  top.className = 'ed-top'; row1.classList.add('r1'); row2.classList.add('r2');
  /* 【固定規則】剪輯、播放、用目前時間、標記下一段、全移、復原這六顆鈕的位置永遠不動（常按，按慣了位置）。
     會出現／消失的鈕（例如「還原原文」）一律放在「復原」右邊（格子第 4 欄以後），不要插在這六顆前面；
     第一欄的寬度由 layTop() 固定好，第二排的鈕增減也推不動它們。以後新增按鈕請照這個規則。 */
  const tr = $('edtr'); tr.className = 'btn';
  row1.before(top); nb.className = 'btn'; cb.className = 'btn'; top.append(row1, cb, nb, row2, ck, ub, tr);
  const jb = $('jumpb'); jb.className = 'btn sm'; $('eds').after(jb);      /* 至未校：放在儲存右邊 */
  const kb = document.createElement('button'); kb.className = 'btn sm'; kb.id = 'cutb'; kb.type = 'button'; kb.title = '拆開這一句（顯示可拆的位置）'; kb.setAttribute('aria-label', kb.title);
  kb.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.6 7.6 20 18M8.6 16.4 20 6"/></svg>';
  $('edplay').before(kb);
  kb.onclick = () => { cutOpen = !cutOpen; openEd(edI); };
  /* 第二排塞不下時改用短字（按鈕上滑鼠停一下會顯示完整說明），永遠維持兩排 */
  const SHORT = { edm: '−0.4', edp: '＋0.4', edd: '刪校對點', edjp: '併前句', edjn: '併後句', edmh: '頭移上句', edmt: '尾移下句', edun: '分回', edtx: '改字' };
  for (const id in SHORT) { const e = $(id); if (e) { e.dataset.l = e.textContent; e.dataset.s = SHORT[id]; if (!e.title) e.title = e.textContent; } }
  /* 電腦版：第一欄寬度＝「第二排所有可能出現的鈕全部顯示時」需要的寬度（放不下就用短字），
     跟這一句實際顯示哪幾顆無關，所以換句子、改完字都不會把右邊的鈕推動 */
  const wide = matchMedia('(min-width:760px)'), lab = r => [...r.children].filter(e => e.dataset.l);
  const layTop = () => {
    top.style.gridTemplateColumns = '';
    if (!wide.matches || !top.offsetWidth) return;
    const kids = [...row2.children], was = kids.map(e => e.hidden), trWas = tr.hidden;
    try {
      kids.forEach(e => e.hidden = false); tr.hidden = false;
      top.style.gridTemplateColumns = 'max-content max-content max-content max-content';
      row1.style.width = row2.style.width = 'max-content';
      const w = (r, k) => { lab(r).forEach(e => e.textContent = e.dataset[k]); return r.getBoundingClientRect().width; };
      const r1 = w(row1, 'l'), r1s = w(row1, 's'), r2 = w(row2, 'l'), r2s = w(row2, 's');
      const gap = parseFloat(getComputedStyle(top).columnGap) || 0;
      const rest = top.clientWidth - Math.max(cb.offsetWidth, ck.offsetWidth) - Math.max(nb.offsetWidth, ub.offsetWidth) - tr.offsetWidth - 3 * gap;
      const col = [Math.max(r1, r2), Math.max(r1, r2s), Math.max(r1s, r2s)].find(x => x <= rest) ?? rest;
      top.style.gridTemplateColumns = `${Math.max(0, Math.ceil(col))}px max-content max-content max-content`;
    } finally {
      row1.style.width = row2.style.width = '';
      kids.forEach((e, n) => e.hidden = was[n]); tr.hidden = trWas;
    }
  };
  if (window.ResizeObserver) { let lw = 0; new ResizeObserver(() => { if (top.offsetWidth && top.offsetWidth !== lw) { lw = top.offsetWidth; fitR2(); } }).observe(top); }
  if (document.fonts) document.fonts.ready.then(() => { if (!ed.hidden) fitR2(); });   /* 字型載入後寬度會變，重算一次 */
  fitR2 = () => {
    layTop();
    for (const row of [row1, row2]) {
      const bs = [...row.children].filter(e => e.dataset.l);
      bs.forEach(e => e.textContent = e.dataset.l);
      const vis = [...row.children].filter(e => e.offsetWidth); if (!vis.length) continue;
      if (new Set(vis.map(e => e.offsetTop)).size > 1) bs.forEach(e => e.textContent = e.dataset.s);
    }
  };
  addEventListener('resize', () => { if (!ed.hidden) fitR2(); });
}
/* 左欄工具列最後一排：快塞滿（剩不到三成）就也撐到兩邊，剩很多就照原本大小靠左 */
{
  const bar = $('calb').parentElement;
  const fit = () => {
    bar.classList.remove('fill');
    const it = [...bar.children].filter(e => e.offsetWidth);
    if (!it.length) return;
    const top = Math.max(...it.map(e => e.offsetTop)), last = it.filter(e => Math.abs(e.offsetTop - top) < 4);
    const used = last.reduce((w, e) => w + e.offsetWidth, 0) + 6 * (last.length - 1);
    bar.classList.toggle('fill', last.length > 1 && used > bar.clientWidth * 0.7);
  };
  if (window.ResizeObserver) new ResizeObserver(fit).observe(bar);
  new MutationObserver(fit).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  fit();
}
$('back5').onclick = () => { if (ready) player.seekTo(Math.max(0, nowT() - 5), true); };
/* 鍵盤（電腦）：← → 倒退／前進 5 秒，空白鍵播放／暫停。
   點過影片後鍵盤會被 YouTube 拿走（它的 ← → 是 10 秒），所以馬上把焦點拿回網頁 */
{
  const STEP = 5;
  addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a && a.tagName === 'IFRAME') a.blur(); }, 0));
  addEventListener('keydown', e => {
    if (!ready || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, tag = t && t.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable) || (tag === 'INPUT' && t.type !== 'range' && !(e.key === ' ' && playing()))) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); lastUser = 0;
      player.seekTo(Math.max(0, nowT() + (e.key === 'ArrowRight' ? STEP : -STEP)), true);
    } else if (e.key === ' ' && playing()) {
      e.preventDefault(); spaceEat = true; player.pauseVideo();          /* 播放中：空白鍵一律暫停（不會誤按到停在焦點上的按鈕） */
    } else if (e.key === ' ' && (tag === 'BODY' || tag === 'HTML' || tag === 'IFRAME')) {
      e.preventDefault(); player.playVideo();
    }
  });
  let spaceEat = false;
  addEventListener('keyup', e => { if (e.key === ' ' && spaceEat) { e.preventDefault(); spaceEat = false; } }, true);
}
$('undo').onclick = () => { if (!hist.length) return flash('沒有可以復原的步驟'); restore(hist.pop()); compute(); save(); cur = -1; flash('已復原'); if (!ed.hidden && edI >= 0) openEd(edI); };
const exportText = () => { const o = { v: D.video, a: anchors, j: [...joins].sort((a,b) => a - b) }; if (Object.keys(edits).length) o.t = editsOut(); if (pm.size) o.pm = [...pm].sort((a,b) => a - b); return JSON.stringify(o); };
$('exp').onclick = () => { $('io').hidden = false; $('iot').value = exportText(); flash('時間表在下面，可以按「複製」傳給 Claude'); };
$('imp').onclick = () => { $('io').hidden = false; $('iot').value = ''; $('iot').focus(); flash('把時間表貼進框裡，再按「套用」'); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('iot').value); flash('已複製'); } catch(e) { $('iot').select(); flash('請長按框內文字手動複製'); } };
$('apply').onclick = () => {
  try { const o = JSON.parse($('iot').value); if (!o || typeof o.a !== 'object') throw 0; hist.push(snap()); if (Array.isArray(o.j)) joins = new Set(o.j.map(Number)); if (o.t) { edits = validEdits(o.t); applyTexts(); } if (Array.isArray(o.pm)) { pm = new Set(o.pm.map(Number).filter(canMerge)); applyMerges(); } anchors = Object.fromEntries(Object.entries(o.a).map(([k,v]) => [+k, +v]).filter(([k,v]) => k >= 0 && k < N && isFinite(v))); compute(); save(); cur = -1; flash(`已套用 ${Object.keys(anchors).length} 段`); }
  catch(e) { flash('格式不對，請貼上完整的時間表'); }
};
let clrArm = 0;
$('clr').onclick = () => {
  if (Date.now() - clrArm > 3000) { clrArm = Date.now(); $('clr').textContent = '再按一次確認'; setTimeout(() => $('clr').textContent = '全部清除', 3000); return; }
  hist.push(snap()); anchors = Object.assign({}, D.sync || {}); compute(); save(); cur = -1; $('clr').textContent = '全部清除'; flash('已清除（可按復原）');
};

/* ---------- font size ---------- */
const FS = [16, 18, 20, 22, 24, 26, 28, 30, 32, 35, 38, 42, 46, 50];
let fs = +(store.get('xj-fs') || 20); if (!(fs >= 16 && fs <= 50)) fs = 20;
const fsl = document.createElement('span'); fsl.className = 'fsl'; fsl.id = 'fsl';
{ const g = document.createElement('span'); g.className = 'stp fs-old'; g.title = '字級'; $('fsm').before(g); g.append($('fsm'), fsl, $('fsp')); }   /* 舊的「A− 8 A＋」（藏起來，留著給排版定位用） */
const applyFs = () => keepPlace(() => {
  document.documentElement.style.setProperty('--fs', fs + 'px'); store.set('xj-fs', fs);
  const i = FS.indexOf(fs); fsl.textContent = String((i < 0 ? FS.findIndex(x => x >= fs) : i) + 1); fsl.title = `字級 ${fsl.textContent}／${FS.length}`;
  $('fsm').disabled = fs <= FS[0]; $('fsp').disabled = fs >= FS[FS.length - 1];
  fsViews.forEach(f => f());
});
const fsViews = [];
/* 字級按鈕「A＋」：按下去是 1～14 級的格子（兩排，每排 7 個），手機上一眼就能點選 */
{
  const zb = document.createElement('button'); zb.className = 'btn fz-b'; zb.id = 'fzb'; zb.type = 'button'; zb.title = '字級'; zb.setAttribute('aria-label', '字級'); zb.setAttribute('aria-haspopup', 'true');
  zb.innerHTML = '<span class="fz-ic" aria-hidden="true">A<small>＋</small></span>';
  $('fsp').closest('.stp').after(zb);
  const menu = document.createElement('div'); menu.className = 'thm fzm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '字級');
  menu.innerHTML = '<p class="thm-tt">字級（數字越大字越大）</p><div class="fz-g">' + FS.map((v, k) => `<button role="menuitemradio" data-z="${v}" aria-label="字級 ${k + 1}">${k + 1}</button>`).join('') + '</div>';
  document.body.appendChild(menu);
  fsViews.push(() => menu.querySelectorAll('[data-z]').forEach(b => b.setAttribute('aria-checked', +b.dataset.z === fs)));
  const close = () => { menu.hidden = true; zb.setAttribute('aria-expanded', 'false'); };
  zb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    fsViews.forEach(f => f()); menu.hidden = false; zb.setAttribute('aria-expanded', 'true');
    const r = zb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; fs = +b.dataset.z; applyFs(); close(); };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !zb.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); zb.focus(); } });
}
/* 行距：7 級，預設第 4 級（就是原本的行距），記在這台裝置上 */
const LH = [1.5, 1.65, 1.8, 1.95, 2.1, 2.25, 2.45], lhViews = [];
let lh = +(store.get('xj-lh2') || 0);
if (!(lh >= 1 && lh <= LH.length)) {                 /* 舊的 5 段設定換到最接近的新段 */
  const OLD = [1.6, 1.78, 1.95, 2.15, 2.4], o = +store.get('xj-lh');
  lh = o >= 1 && o <= 5 ? LH.reduce((b, v, k) => Math.abs(v - OLD[o - 1]) < Math.abs(LH[b] - OLD[o - 1]) ? k : b, 0) + 1 : 4;
}
function lhSet(n) { keepPlace(() => { lh = Math.max(1, Math.min(LH.length, n)); document.documentElement.style.setProperty('--lh', LH[lh - 1]); store.set('xj-lh2', lh); lhViews.forEach(f => f()); }); }   /* 換行距時正在看的句子不跑掉 */
/* 行距按鈕（跟 Word 一樣的圖示），按下去列出 1～7 級 */
{
  const ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4v16M2.5 6.5 5 4l2.5 2.5M2.5 17.5 5 20l2.5-2.5"/><path d="M11 6h10M11 12h10M11 18h10"/></svg>';
  const lb = document.createElement('button'); lb.className = 'btn lh-b'; lb.id = 'lhb'; lb.type = 'button'; lb.title = '行距'; lb.setAttribute('aria-label', '行距'); lb.setAttribute('aria-haspopup', 'true'); lb.innerHTML = ICON;
  ($('fzb') || $('fsp').closest('.stp')).after(lb);
  const menu = document.createElement('div'); menu.className = 'thm lhm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '行距');
  menu.innerHTML = '<p class="thm-tt">行距</p>' + LH.map((v, k) => `<button role="menuitemradio" data-n="${k + 1}"><span class="lh-n">${k + 1}</span>${k + 1 === 4 ? '<small>（預設）</small>' : ''}</button>`).join('');
  document.body.appendChild(menu);
  lhViews.push(() => menu.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === lh)));
  const close = () => { menu.hidden = true; lb.setAttribute('aria-expanded', 'false'); };
  lb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    menu.hidden = false; lb.setAttribute('aria-expanded', 'true');
    const r = lb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; lhSet(+b.dataset.n); close(); };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !lb.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); lb.focus(); } });
}
/* 字型：7 種，挑「長時間看也不吃力」的（12/11 使用者要求）：標楷體是使用者指定的預設，其餘六種筆畫粗細均勻、字面清楚、
   網站用到的字都有。網路字型（Google Fonts，自由授權，只下載用到的字）等選到或打開選單才下載；選擇記在這台裝置上 */
{
  const FONTS = [
    ['kai', '標楷體', '預設，端正的楷書', '', null],
    ['wk', '霞鶩文楷', '楷書，筆畫圓潤柔和', '"LXGW WenKai TC","DFKai-SB","BiauKai",serif', null],
    ['ians', '芫荽', '手寫楷書，清爽好認', '"Iansui","LXGW WenKai TC",serif', 'Iansui'],
    ['ming', '思源宋體', '書本明體，適合長篇閱讀', '"Noto Serif TC","PMingLiU","Songti TC",serif', 'Noto+Serif+TC:wght@400;700'],
    ['hei', '思源黑體', '筆畫均勻，字小也清楚', '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', 'Noto+Sans+TC:wght@400;700'],
    ['round', '昭源圓體', '圓角黑體，柔和不刺眼', '"Chiron GoRound TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', 'Chiron+GoRound+TC:wght@400;700'],
    ['yuan', '粉圓體', '圓體，字形親切', '"Huninn","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', 'Huninn'] ];
  const de = document.documentElement, loaded = new Set();
  const load = f => { if (!f[4] || loaded.has(f[0])) return; loaded.add(f[0]); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f[4]}&display=block`; document.head.appendChild(l); };
  let cur = store.get('xj-font'); if (!FONTS.some(f => f[0] === cur)) cur = 'kai';
  const apply = () => { const f = FONTS.find(x => x[0] === cur); load(f); if (f[3]) de.style.setProperty('--tf', f[3]); else de.style.removeProperty('--tf'); };
  apply();
  const fb = document.createElement('button'); fb.className = 'btn ff-b'; fb.id = 'ffb'; fb.type = 'button'; fb.title = '字型'; fb.setAttribute('aria-label', '字型'); fb.setAttribute('aria-haspopup', 'true');
  fb.innerHTML = '<span class="ff-ic" aria-hidden="true">字</span>';
  ($('lhb') || $('fsp').closest('.stp')).after(fb);
  if ($('twb')) fb.after($('twb'));       /* 文字欄寬鍵排在字型鍵後面 */
  const menu = document.createElement('div'); menu.className = 'thm ffm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '字型');
  menu.innerHTML = '<p class="thm-tt">字型</p>' + FONTS.map(f => `<button role="menuitemradio" data-f="${f[0]}"><span class="ff-n"${f[3] ? ` style='font-family:${f[3]}'` : ''}>${f[1]}</span><small>${f[2]}</small></button>`).join('') + '<p class="thm-tip">只換講記文字的字型；字型記在這台裝置上。</p>';
  document.body.appendChild(menu);
  const mark = () => menu.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-checked', b.dataset.f === cur));
  const close = () => { menu.hidden = true; fb.setAttribute('aria-expanded', 'false'); };
  fb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    FONTS.forEach(load);                    /* 選單裡每一種都用自己的字型顯示，方便比較 */
    mark(); menu.hidden = false; fb.setAttribute('aria-expanded', 'true');
    const r = fb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; cur = b.dataset.f; store.set('xj-font', cur); keepPlace(apply); mark(); close(); };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !fb.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); fb.focus(); } });
}
$('fsm').onclick = () => { fs = [...FS].reverse().find(x => x < fs) ?? FS[0]; applyFs(); };
$('fsp').onclick = () => { fs = FS.find(x => x > fs) ?? FS[FS.length - 1]; applyFs(); };
/* 底色：跟著手機／白底黑字／藍底白字／黑底白字（記在這台裝置上） */
{
  const THEMES = [['sepia', '米色護眼', '#f5ecd9'], ['black', '黑底白字', '#000'], ['gray', '灰底白字', '#202124'], ['light', '白底黑字', '#fff'], ['auto', '自動（白天米色，晚上灰底）', 'linear-gradient(135deg,#f5ecd9 50%,#202124 50%)']];
  const de = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  const resolve = k => k === 'auto' ? (dark.matches ? 'gray' : 'sepia') : (k || 'sepia');
  const cur = () => store.get('xj-theme') === 'auto' ? 'auto' : de.dataset.theme || 'sepia';
  /* 「自動」：手機或電腦切到深色模式（晚上）時換灰底，白天回到米色 */
  const onDark = () => { if (store.get('xj-theme') === 'auto') de.dataset.theme = resolve('auto'); };
  dark.addEventListener ? dark.addEventListener('change', onDark) : dark.addListener(onDark);
  const tb = document.createElement('button'); tb.className = 'btn thm-b'; tb.id = 'thb'; tb.title = '底色'; tb.setAttribute('aria-label', '底色'); tb.setAttribute('aria-haspopup', 'true');
  tb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';
  ($('twb') || $('ffb') || $('lhb') || $('fsp').closest('.stp')).after(tb);
  const menu = document.createElement('div'); menu.className = 'thm'; menu.hidden = true; menu.setAttribute('role', 'menu');
  menu.innerHTML = THEMES.map(([k, name, sw]) => `<button role="menuitemradio" data-k="${k}"><span class="sw" style="background:${sw}"></span>${name}</button>`).join('') + '<button type="button" class="thm-ct" role="switch" aria-checked="false"><span class="tsw" aria-hidden="true"><span class="tsw-k"></span></span>字更清楚（加強對比）</button><p class="thm-tip">晚上建議黑底或灰底；白天光線亮時可用米色。選「自動」會跟著手機的深色模式切換。看不清楚小字時，可以打開「字更清楚」。</p>' + (window.xjEye ? xjEye.html() : '');
  document.body.appendChild(menu);
  const ct = menu.querySelector('.thm-ct');
  lhSet(lh);
  const mark = () => { menu.querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-checked', b.dataset.k === cur())); ct.setAttribute('aria-checked', de.dataset.contrast === 'hi'); if (window.xjEye) xjEye.mark(menu); };
  const close = () => { menu.hidden = true; tb.setAttribute('aria-expanded', 'false'); };
  tb.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    mark(); menu.hidden = false; tb.setAttribute('aria-expanded', 'true');
    const r = tb.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  menu.onclick = e => {
    if (window.xjEye && xjEye.click(menu, e.target)) return;   /* 護眼設定：選了不關選單，可以多比較 */
    const b = e.target.closest('button'); if (!b) return;
    if (b === ct) { const on = de.dataset.contrast !== 'hi'; if (on) de.dataset.contrast = 'hi'; else delete de.dataset.contrast; store.set('xj-contrast', on ? 'hi' : ''); ct.setAttribute('aria-checked', on); return; }
    const k = b.dataset.k;
    de.dataset.theme = resolve(k);
    store.set('xj-theme', k); close();
  };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
}
/* 全螢幕：支援的瀏覽器（電腦、Android）才顯示；已從主畫面開啟時不需要 */
{
  const de = document.documentElement;
  const canFs = (document.fullscreenEnabled || document.webkitFullscreenEnabled) && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  const fb = document.createElement('button'); fb.className = 'btn'; fb.id = 'fsb'; fb.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; fb.setAttribute('aria-label', '全螢幕'); fb.title = '全螢幕'; fb.hidden = !canFs;
  ($('layb') || $('calb')).after(fb);
  const isFs = () => document.fullscreenElement || document.webkitFullscreenElement;
  fb.onclick = () => {
    try {
      if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const r = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (r && r.catch) r.catch(() => {}); }
    } catch (e) {}
  };
  const upd = () => { const on = !!isFs(); fb.innerHTML = on ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; fb.title = on ? '離開全螢幕' : '全螢幕'; fb.setAttribute('aria-label', fb.title); };
  document.addEventListener('fullscreenchange', upd); document.addEventListener('webkitfullscreenchange', upd);
}
applyFs(); compute();
const PAGE = location.pathname.split('/').slice(-2).join('/');
let lastSaved = 0, jumpTo = null;
/* ---------- 從搜尋結果跳過來：找到搜到的字、翻到那一頁（或捲到那一行）、標出來 ---------- */
let hitI = -1, hitQs = null, hitT0 = 0, hitStop = false, hitAt = null;
['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach(ev => addEventListener(ev, e => { if (hitI >= 0 && e.isTrusted && Date.now() - hitT0 > 300) hitStop = true; }, { capture: true, passive: true }));
/* 這一句（含併在一起的小段）裡每一處搜到的字：{ k: 第幾小段, o: 在那小段的第幾個字, parts: [[文字節點, 起, 迄], …] }，依出現順序 */
function hitFind(h, qs) {
  const at = []; let tx = '';
  for (const k of group(h)) {
    const w = document.createTreeWalker(segs[k], NodeFilter.SHOW_TEXT); let n, off = 0;
    while ((n = w.nextNode())) { for (let j = 0; j < n.length; j++) { if (!/\s/.test(n.data[j])) { at.push([n, j, k, off + j]); tx += n.data[j]; } } off += n.length; }
  }
  const out = [];
  for (const q0 of qs || []) {
    const q = String(q0).replace(/\s+/g, ''); if (!q) continue;
    for (let p = tx.indexOf(q); p >= 0; p = tx.indexOf(q, p + q.length)) {
      const parts = [];
      for (let z = p; z < p + q.length; z++) { const [n, j] = at[z], L = parts[parts.length - 1]; if (L && L[0] === n && L[2] === j) L[2] = j + 1; else parts.push([n, j, j + 1]); }
      out.push({ k: at[p][2], o: at[p][3], parts, p });
    }
  }
  return out.sort((x, y) => x.p - y.p);
}
/* 12/12 第二版：搜到的字用 <mark> 包起來上金黃底色，一直留著（直到離開這一頁或重新搜尋）。
   第一版用瀏覽器的「Highlight」功能畫底色，iPhone 的 Safari 在畫面重畫時（例如句子的淡底色拿掉、開關影片）會把它畫歪或整個弄丟 */
const hitMarks = () => [...document.querySelectorAll('mark.xj-hit')];
function unmarkHits() { hitMarks().forEach(m => { const p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); m.remove(); p.normalize(); }); }
function markHits(hs) {
  const all = hs.flatMap(h => h.parts);
  /* 從後面往前包，前面的位置才不會跑掉 */
  all.sort((x, y) => x[0] === y[0] ? y[1] - x[1] : (x[0].compareDocumentPosition(y[0]) & Node.DOCUMENT_POSITION_FOLLOWING ? 1 : -1));
  for (const [n, a, b] of all) { try { const t = a ? n.splitText(a) : n; if (b - a < t.length) t.splitText(b - a); const m = document.createElement('mark'); m.className = 'xj-hit'; t.parentNode.insertBefore(m, t); m.append(t); } catch (e) {} }
}
function landHit() {
  if (hitI < 0 || !segs[hitI]) return;
  if (hitQs && !hitMarks().length) {          /* 第一次（或那一句被改寫過）才找字、包起來 */
    const hs = hitFind(hitI, hitQs);
    if (hs.length) { hitAt = { i: hs[0].k, o: hs[0].o }; markHits(hs); group(hitI).forEach(k => segs[k].classList.remove('sel')); }
  }
  if (hitStop || Date.now() - hitT0 > 9000) return;   /* 讀者自己翻頁、捲動之後就不再把畫面拉回來 */
  const f = hitMarks()[0];
  if (book && book.active()) {                 /* 翻頁：翻到搜到的字那一頁（兩頁時是有那個字的那一攤） */
    if (!(f && hitAt && book.pin(hitAt))) book.show(segs[hitI], true);
    return;
  }
  /* 捲動：搜到的字放在可視區上方約 30% 處；句子很長、字在後半段時也看得到 */
  const top = stick(), r = (f || segs[hitI]).getBoundingClientRect();
  if (!r.height && !r.width) return;
  const want = top + Math.max(12, (innerHeight - top) * 0.3);
  window.scrollTo(0, Math.max(0, scrollY + r.top - want));
}
{
  /* 12/12 修正：搜尋結果帶來 #s=句號&q=搜到的字（q 可有好幾個，用逗號分開）。以前只跳到「這句的開頭」，
     而且在翻頁模式還沒排好版、字型還沒載入時就跳，排好版後常停在前一頁。現在等版面排好再跳到「搜到的字」那一頁／那一行，並把那幾個字標出來 */
  const m = location.hash.match(/^#(s|t)=(\d+(?:\.\d+)?)((?:&[a-z]+=[^&]*)*)$/);
  if (m) {
    if (m[1] === 's') {
      const i = head[+m[2]] ?? +m[2];
      if (segs[i]) {
        let qs = null; try { const q = new URLSearchParams(m[3].slice(1)).get('q'); if (q) qs = q.split(',').map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } }).filter(Boolean); } catch (e) {}
        jumpTo = { s: i }; hitI = i; hitQs = qs; hitT0 = Date.now(); lastUser = hitT0;   /* 先擋住「跟著讀」的自動捲動，免得又捲回句首 */
        /* 12/12 使用者說點進來會「頓一下」：以前先用暫時的字型排好、翻到那頁，等正式字型載入後整頁重排、再翻一次，畫面會跳。
           現在文字區先不顯示，等字型和版面都排好、翻到搜到的字那頁，再淡入（最多等 1.5 秒） */
        const R = document.documentElement; R.classList.add('xj-land');
        let shown = false;
        const reveal = () => { if (shown) return; shown = true; landHit(); R.classList.remove('xj-land'); R.classList.add('xj-in'); setTimeout(() => R.classList.remove('xj-in'), 400); };
        const settle = () => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(reveal)), 30);
        if (document.fonts && document.fonts.ready && document.fonts.status !== 'loaded') document.fonts.ready.then(settle); else settle();
        setTimeout(reveal, 1500);
        setCur(i); landHit();
        if (!hitMarks().length) { group(i).forEach(k => segs[k].classList.add('sel')); setTimeout(() => { if (ed.hidden) group(i).forEach(k => segs[k].classList.remove('sel')); }, 6000); }   /* 搜到的字已經標成金色時，句子就不再加底色 */
        /* 版面還會變（翻頁模式啟動、字型載入、影片框和工具列排好），變了就再對準一次；讀者自己動了就不再管 */
        requestAnimationFrame(() => requestAnimationFrame(landHit));
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(landHit));
        addEventListener('load', () => requestAnimationFrame(landHit));
        [400, 1000, 2000, 3500].forEach(t => setTimeout(landHit, t));
      }
    }
    else jumpTo = { t: +m[2] };
  }
  if (!D.bio) try { const seen = new Set(JSON.parse(store.get('xj-seen') || '[]')); seen.add(PAGE); store.set('xj-seen', JSON.stringify([...seen])); } catch (e) {}
  setTimeout(() => { try { const o = jobj('xj-log')[PAGE]; logRead(o ? o.i : 0); } catch (e) {} }, 0);
}

/* ---------- 閱讀舒適：記住讀到哪裡、上一卷／下一卷、播放速度與定時停止 ---------- */
/* 畫面最上方（工具列下面）第一句看得到的句子 */
function topSeg() {
  if (!N) return null;
  if (book && book.active()) return book.first();
  const top = stick() + 4;
  let lo = 0, hi = N - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1, b = segs[m].getBoundingClientRect(); if (b.height && b.bottom > top) { r = m; hi = m - 1; } else lo = m + 1; }
  return r < 0 ? null : { i: r, el: segs[r] };
}
/* 換字級、行距、字型、欄寬時，原本在看的那一句留在畫面同一個位置，不會跳走 */
function keepPlace(fn) {
  if (book && book.active()) { fn(); book.relayout(); return; }   /* 翻頁時記號是這一頁的第一個字，換排版後回到有這個字的那一頁 */
  const a = scrollY > 40 ? topSeg() : null, y0 = a ? a.el.getBoundingClientRect().top : 0;
  fn();
  if (!a) return;
  const fix = () => { const dy = a.el.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollTo(0, scrollY + dy); };
  fix(); requestAnimationFrame(fix);
}
const toastEl = document.createElement('div'); toastEl.className = 'rtoast'; toastEl.hidden = true; toastEl.setAttribute('role', 'status');
document.body.appendChild(toastEl);
let toastT = 0;
/* 翻頁模式時提示放在翻頁鍵上方，不擋住鍵 */
function posToast() { if (toastEl.hidden) return; const f = document.body.classList.contains('bk-on') && document.querySelector('.bk-ft'), r = f && f.getBoundingClientRect(); toastEl.style.bottom = r && r.height && r.top < innerHeight && r.bottom > 0 ? Math.max(18, innerHeight - r.top + 10) + 'px' : '';
  /* 提示框的上緣不能超出螢幕：最高到螢幕頂端下 12px，再長就在框裡捲動 */
  const b = parseFloat(getComputedStyle(toastEl).bottom) || 18; toastEl.style.setProperty('--tmax', Math.max(80, innerHeight - b - 12) + 'px'); }
addEventListener('scroll', posToast, { passive: true }); addEventListener('resize', posToast);
let toastY = 0;
let toastAt = 0;
function toast(html, ms) { toastEl.innerHTML = html; toastEl.hidden = false; toastY = scrollY; toastAt = Date.now();
  posToast();
  clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, ms || 6000); }
/* 12/11 使用者要求：提示框會擋到文字——讀者翻下一頁（按鍵、點、滑都算）或往下捲了一段，就自動收掉 */
function hideToast() { if (!toastEl.hidden) { toastEl.hidden = true; clearTimeout(toastT); } }
addEventListener('scroll', () => { if (!toastEl.hidden && !document.body.classList.contains('bk-on') && Math.abs(scrollY - toastY) > Math.max(160, innerHeight * 0.35)) hideToast(); }, { passive: true });
/* 12/11 使用者要求：提示框不要右上角的 ✕——點一下畫面任何地方（包括提示框本身）就收起；
   提示框裡的「從頭開始」「下一卷」「回到第幾頁」這些鍵照常可以按。剛跳出來的 0.4 秒內不算，免得同一下點擊就把它關掉 */
toastEl.addEventListener('click', e => { const a = e.target.closest('a,button'); if (!a || a.matches('[data-x]')) hideToast(); });
document.addEventListener('pointerdown', e => { if (toastEl.hidden || toastEl.contains(e.target) || Date.now() - toastAt < 400) return; hideToast(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') hideToast(); });

/* 記住每一卷讀到哪一句（沒播影片、只是往下讀也會記），下次打開同一卷就回到那裡 */
const POSK = 'xj-pos';
/* 12/11：存的東西壞掉（例如變成 null 或陣列）就當成空的重新開始，不然之後永遠記不進去 */
const jobj = k => { try { const v = JSON.parse(store.get(k) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
let parked = null;                 /* 回到上次讀到的句子：按播放時從這句開始 */
function savePos(i, o) {
  try {
    const m = jobj(POSK);
    if (i > 0) { m[PAGE] = { i, at: Date.now() }; if (o > 0) m[PAGE].o = o; } else delete m[PAGE];
    const ks = Object.keys(m); if (ks.length > 400) ks.sort((a, b) => m[a].at - m[b].at).slice(0, ks.length - 400).forEach(k => delete m[k]);
    store.set(POSK, JSON.stringify(m));
  } catch (e) {}
  logRead(i);
}
/* 12/11 使用者要求：首頁的「閱讀日誌」——記每一卷最後讀的時間、讀到第幾句、最遠讀到哪裡（只記在這台裝置上） */
function logRead(i) {
  if (D.bio) return;                 /* 生平簡介頁不記進閱讀日誌 */
  try {
    const L = jobj('xj-log'), o = (L[PAGE] && typeof L[PAGE] === 'object') ? L[PAGE] : {}, h = Math.max(0, i || 0);
    L[PAGE] = { at: Date.now(), i: h, n: N, mx: Math.max(o.mx || 0, h) };
    const ks = Object.keys(L); if (ks.length > 300) ks.sort((a, b) => L[a].at - L[b].at).slice(0, ks.length - 300).forEach(k => delete L[k]);
    store.set('xj-log', JSON.stringify(L));
  } catch (e) {}
}
function saveLast(i, reading) {
  if (D.bio) return;                 /* 12/12 生平簡介頁不算「上次讀到」的講記 */
  const h = head[i] ?? i, tx = group(h).map(k => segs[k].textContent).join('');
  const o = { p: PAGE, n: `${D.series || ''} ${D.volName || `第${D.vol || ''}卷`}`, t: Math.floor(S[h] || 0), s: tx.slice(0, 40), at: Date.now() };
  if (reading) o.r = 1;
  store.set('xj-last', JSON.stringify(o));
}
{
  let posT = 0;
  addEventListener('scroll', () => {
    clearTimeout(posT);
    posT = setTimeout(() => {
      if (playing()) return;                       /* 播放中由下面的計時器記（記正在講的那句） */
      if (book && book.active()) return;           /* 翻頁時由翻頁那邊記（記到這一頁的第一個字） */
      const a = scrollY < 60 ? null : topSeg();
      const i = a ? (head[a.i] ?? a.i) : 0;
      savePos(i); if (i > 0) saveLast(i, true);
    }, 700);
  }, { passive: true });
  setInterval(() => { if (playing() && cur >= 0) savePos(cur); }, 5000);
  /* 12/11 使用者要求：不小心按到「下一卷」，再按「上一卷」要回到剛才讀的地方——離開這一頁前先把讀到哪裡記下來 */
  const saveNow = () => {
    try {
      if (playing() && cur >= 0) return savePos(cur);
      const bp = book && book.active() ? book.pos() : null;
      if (bp) { const i = head[bp.i] ?? bp.i; savePos(bp.i, bp.o); if (i > 0) saveLast(i, true); return; }
      const a = book && book.active() ? book.top() : (scrollY < 60 ? null : topSeg());
      const i = a ? (head[a.i] ?? a.i) : 0;
      savePos(i); if (i > 0) saveLast(i, true);
    } catch (e) {}
  };
  addEventListener('pagehide', saveNow);
  document.addEventListener('click', e => { if (e.target.closest('a.vn,a.bk-vol')) saveNow(); }, true);
  const m = (() => { try { return JSON.parse(store.get(POSK) || '{}')[PAGE]; } catch (e) { return null; } })();
  if (!location.hash && m && m.i > 2 && segs[m.i]) {
    const i = head[m.i] ?? m.i;
    parked = i;
    const go = () => { if (book && book.active()) { if (book.showPos({ i: m.i, o: m.o || 0 })) return; return book.show(segs[i], true); } const r = segs[i].getBoundingClientRect(), top = stick(); window.scrollTo(0, Math.max(0, scrollY + r.top - top - Math.min(120, (innerHeight - top) * 0.2))); };
    const t0 = Date.now(); lastUser = t0;   /* 先擋住「跟著讀」的自動捲動，免得把畫面拉回第一句 */
    setCur(i);
    requestAnimationFrame(go);
    if (document.fonts) document.fonts.ready.then(() => { if (lastUser <= t0) go(); });   /* 字型載入後版面會變，再對準一次 */
    toast(`<span>已回到上次讀到的地方</span><button type="button" class="rt-x" id="rtop">從頭開始</button>`, 7000);
    $('rtop').onclick = () => { parked = null; savePos(0); toastEl.hidden = true; if (book && book.active()) book.go(0); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); cur = -1; setCur(0); };
  }
}

/* 上一卷／下一卷：從目錄頁讀出這一系列有哪些卷 */
let nextVol = null, prevVol = null, onVols = () => {};
{
  const vname = n => typeof n === 'number' ? `第${n}卷` : n;
  if (!D.bio) fetch('../', { credentials: 'same-origin' }).then(r => r.ok ? r.text() : '').then(html => {
    const m = html.match(/<script id="catalog" type="application\/json">([\s\S]*?)<\/script>/); if (!m) return;
    const C = JSON.parse(m[1]);
    for (const s of C.series) {
      const k = s.vols.findIndex(v => v.p === PAGE); if (k < 0) continue;
      const pv = s.vols[k - 1], nv = s.vols[k + 1];
      const card = (v, cls, lab) => v ? `<a class="vn ${cls}" href="../${esc(v.p)}"><small>${lab}</small><b>${esc(vname(v.n))}</b></a>` : `<span class="vn ${cls} vn-none"></span>`;
      const nav = document.createElement('nav'); nav.className = 'vnav'; nav.setAttribute('aria-label', '上一卷、下一卷');
      nav.innerHTML = `<p class="vn-h">${esc(s.name)}　${esc(vname(s.vols[k].n))}　讀完了</p><div class="vn-row">${card(pv, 'prev', '‹ 上一卷')}<a class="vn home" href="../"><small>回到</small><b>目錄</b></a>${card(nv, 'next', '下一卷 ›')}</div>`;
      $('txt').appendChild(nav);
      if (nv) nextVol = { href: '../' + nv.p, name: `${s.name} ${vname(nv.n)}` };
      if (pv) prevVol = { href: '../' + pv.p, name: `${s.name} ${vname(pv.n)}` };
      onVols();
      break;
    }
  }).catch(() => {});
}

/* 播放速度、定時停止（記在這台裝置上；定時只在這次有效） */
let rate = +(store.get('xj-rate') || 1); if (!(rate >= 0.5 && rate <= 2)) rate = 1;
let sleepAt = 0;
const applyRate = () => { if (ready && player.setPlaybackRate) try { player.setPlaybackRate(rate); } catch (e) {} };
/* 在 YouTube 影片自己的設定裡改速度時，也跟著記下來，按鍵顯示一致；之後按播放才不會被改回原本的速度。
   反白是每 0.25 秒照影片「目前播到的時間」來找句子，所以任何速度都對得上 */
let syncRateBtn = () => {};
const onRate = e => { const r = +e.data; if (r > 0 && Math.abs(r - rate) > 0.001) { rate = r; store.set('xj-rate', rate); syncRateBtn(); } };
{
  const RATES = [0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 2];   /* 12/11 加上 0.5× 和 2× */
  const SLEEP = [0, 15, 30, 45, 60, 90];
  const rl = r => (r === 1 ? '1' : String(r)) + '×';
  const b = document.createElement('button'); b.className = 'btn rt-b'; b.id = 'rateb'; b.type = 'button'; b.title = '播放速度、定時停止'; b.setAttribute('aria-label', '播放速度、定時停止'); b.setAttribute('aria-haspopup', 'true');
  ($('thb') || $('calb')).after(b);
  /* 12/12 使用者要求：這顆鍵只調影片速度（和定時停止），不再變成 ▶ 播放鍵，選單也不放「暫停」——
     播放／暫停只用進度條旁的 ▶ 鍵（#ppb），兩顆不重複。位置不變 */
  const MOON = '<svg class="rt-m" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  const PLAY = '<svg class="rt-p" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.3v13.4a.9.9 0 0 0 1.4.75l10.3-6.7a.9.9 0 0 0 0-1.5L9.4 4.55A.9.9 0 0 0 8 5.3z"/></svg>';
  let starting = 0;
  const going = () => { try { const st = ready && player.getPlayerState(); return st === 1 || st === 3; } catch (e) { return false; } };   /* 播放中或緩衝中都算在播 */
  /* 12/11 使用者要求：進度條右端、時間左邊放一顆「播放／暫停」鍵，一眼看得到、直接按。
     播放中顯示兩條槓（暫停），停著時顯示 ▶；翻頁模式按 ▶ 從這一頁第一句開始，捲動閱讀就從影片停的地方接著播 */
  const PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1"/><rect x="13.8" y="5" width="4.2" height="14" rx="1"/></svg>';
  const pp = document.createElement('button'); pp.className = 'btn ppb'; pp.id = 'ppb'; pp.type = 'button';
  $('seek').after(pp);
  const showPP = () => {
    const on = going() || Date.now() - starting < 2500;
    const lab = on ? '暫停' : (book && book.active() ? '從這一頁第一句開始播放' : '播放');
    pp.innerHTML = on ? PAUSE : PLAY; pp.title = lab; pp.setAttribute('aria-label', lab); pp.classList.toggle('on', on);
  };
  const show = () => {
    showPP();
    b.innerHTML = `<span class="rt-v">${rl(rate)}</span>${sleepAt ? MOON : ''}`;
  };
  const menu = document.createElement('div'); menu.className = 'thm rtm'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', '播放速度、定時停止');
  document.body.appendChild(menu);
  const left = () => Math.max(1, Math.ceil((sleepAt - Date.now()) / 60000));
  const paint = () => {
    let avail = RATES;
    try { const a = ready && player.getAvailablePlaybackRates && player.getAvailablePlaybackRates(); if (a && a.length) { const f = RATES.filter(r => a.includes(r)); if (f.length >= 3) avail = f; } } catch (e) {}
    menu.innerHTML = '<p class="thm-tt">播放速度</p><div class="rt-g' + (avail.length % 4 === 0 ? ' rt-g4' : '') + '">' + avail.map(r => `<button role="menuitemradio" data-r="${r}" aria-checked="${r === rate}">${rl(r)}</button>`).join('') + '</div>'
      + '<p class="thm-tt">定時停止播放</p><div class="rt-g">' + SLEEP.map(m => `<button role="menuitemradio" data-s="${m}" aria-checked="${m ? 'false' : String(!sleepAt)}">${m ? m + '分' : '不定時'}</button>`).join('') + '</div>'
      + `<p class="thm-tip">${sleepAt ? `還有約 ${left()} 分鐘就會自動暫停。` : '睡前聽經時可以設定，時間到會自動暫停。'}放慢一點，台語比較聽得清楚。</p>`;
  };
  const close = () => { menu.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    paint(); menu.hidden = false; b.setAttribute('aria-expanded', 'true');
    const r = b.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  pp.onclick = e => {
    e.stopPropagation(); close();
    if (going() || Date.now() - starting < 2500) { try { player.pauseVideo(); } catch (x) {} starting = 0; show(); return; }
    if (book && book.active()) { startPage(); return; }
    if (!ready || !player.playVideo) { toast('<span>影片還在載入，請稍等一下再按 ▶。</span>', 4000); return; }
    lastUser = 0; player.playVideo();
  };
  function startPage() {
      if (!ready || !player.playVideo) { toast('<span>影片還在載入，請稍等一下再按 ▶。</span>', 4000); return; }
      /* parked：還沒真的開始播之前，反白和頁面都停在這一頁的第一句（不會被時間 0:00 拉回第 1 頁）；
         萬一手機擋住播放、讀者改按影片上的播放鍵，也會從這句開始 */
      const si = book.startIdx(); starting = Date.now(); playFrom(si); parked = si; show();
      /* 有些手機不讓網頁直接開始播：2.6 秒後還沒在播（也不是在緩衝），就請讀者按一次影片上的播放鍵 */
      setTimeout(() => {
        starting = 0; show();
        let st = -1; try { st = player.getPlayerState(); } catch (x) {}
        if (st !== 1 && st !== 3) {
          hold = null; setCur(si);
          if (document.body.classList.contains('v-hide') && $('vhb')) $('vhb').click();
          toast('<span>影片沒有開始播放（有些手機要先在影片上按一次）。請按一下上方影片裡的播放鍵，會從這一頁第一句開始；之後就可以直接用 ▶ 鍵了。</span>', 9000);
        }
      }, 2600);
  }
  menu.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.r) { rate = +x.dataset.r; store.set('xj-rate', rate); applyRate(); }
    else if (x.dataset.s != null) { const m = +x.dataset.s; sleepAt = m ? Date.now() + m * 60000 : 0; if (m) toast(`<span>${m} 分鐘後自動暫停播放</span>`, 3500); }
    show(); close();
  };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !b.contains(e.target)) close(); });
  addEventListener('scroll', () => { if (!menu.hidden) close(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); b.focus(); } });
  setInterval(() => {
    if (!sleepAt || Date.now() < sleepAt) return;
    sleepAt = 0; show();
    if (playing()) { player.pauseVideo(); toast('<span>定時到了，已暫停播放</span>', 60000); }
  }, 1000);
  show(); syncRateBtn = show;
}
/* 影片狀態：開始播放時，從上次讀到的那句開始；播完時提示下一卷 */
/* 12/11 影片播放時螢幕不會自己變暗、鎖定（暫停就恢復平常）；專心模式要知道是不是在播 */
let wakeL = null;
const wake = on => {
  try {
    if (on && !wakeL && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wakeL = l; l.addEventListener('release', () => { if (wakeL === l) wakeL = null; }); }).catch(() => {});
    else if (!on && wakeL) { wakeL.release().catch(() => {}); wakeL = null; }
  } catch (e) {}
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && playing()) wake(true); });
function onState(e) {
  document.body.classList.toggle('xj-pl', e.data === 1);
  const pl = e.data === 1; document.body.classList.toggle('pl', pl); window.__xjPlaying = pl; wake(pl); syncRateBtn();
  if (e.data === 1) {
    applyRate();
    if (parked != null) {
      const i = parked; parked = null;
      if (nowT() < 3 && S[i] > 3) { hold = { i, t: S[i] }; lastUser = 0; player.seekTo(Math.max(0, S[i] - PRE), true); }
    }
  } else if (e.data === 0 && nextVol) {
    toast(`<span>這一卷播完了</span><a class="rt-x rt-go" href="${esc(nextVol.href)}">下一卷 ›</a>`, 600000);
  }
}

/* 工具列選單一次只開一個：開別的選單、按別的按鍵或點畫面其他地方，原本開著的選單就收起來。
   各按鍵自己會擋掉點擊往外傳，所以這裡在「捕捉階段」先處理 */
document.addEventListener('click', e => {
  const open = [...document.querySelectorAll('.thm:not([hidden])')];
  if (!open.length || open.some(m => m.contains(e.target))) return;
  const op = e.target.closest('[aria-haspopup][aria-expanded]');
  if (op && op.getAttribute('aria-expanded') === 'true') return;   /* 再按同一個鍵：讓它自己收起 */
  open.forEach(m => { m.hidden = true; });
  document.querySelectorAll('[aria-haspopup][aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}, true);

/* ---------- YouTube ---------- */
if (!D.video) {                     /* 這一場沒有影片：只顯示文字稿 */
  document.body.classList.add('novid');
  if (D.bio) document.body.classList.add('bio');   /* 12/12 生平簡介頁：沒有影片框、反白設定和頁尾說明 */
  document.body.classList.remove('v-hide', 'v-small');
  $('vmsg').innerHTML = '這一場目前沒有影片，可以直接閱讀文字稿。';
  ['calb', 'now'].forEach(id => { if ($(id)) $(id).hidden = true; });
  const ft = document.querySelector('.ft p'); if (ft) ft.textContent = '這一場目前沒有影片。';
}
if (D.video) {
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('yt', {
    videoId: D.video,
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady: () => { ready = true; $('vmsg').remove(); applyRate(); },
      onStateChange: onState,
      onPlaybackRateChange: onRate,
      onError: () => { $('vmsg').innerHTML = `影片無法在此播放，<a href="${esc($('ytl').href)}">改到 YouTube 觀看</a>`; }
    }
  });
};
}
/* 12/12：生平簡介頁沒有影片，也要有翻頁和書籤（其他沒有影片的卷維持原樣） */
{                                   /* 12/12 使用者要求：沒有影片的講記頁、生平簡介頁也都有翻頁和書籤 */
/* ---------- 翻頁模式（12/11 第十八輪：改成像電子書）----------
   開啟後文字稿排成一頁一頁的書：寬的地方兩頁攤開（中間有書縫），窄的地方一頁；翻頁時紙頁會翻過去（系統設了「減少動態效果」就直接換頁）。
   點右邊（右側七成）或往左滑＝下一頁，點左邊或往右滑＝上一頁；書下方有 ‹ › 和頁碼；電腦可用 PageDown／PageUp 或滑鼠滾輪。
   每一頁都從完整的一行開始，不會切到字；換字級、行距、字型、欄寬、排版或轉向時，停在原本讀的那句。
   影片播放、勾了「捲動」時，正在講的句子到了下一頁就自動翻過去。翻頁模式時點文字不會跳影片；校對模式時自動回到一般捲動。 */
{
  const BOOK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.6C10 5 7 4.5 3 5v13.2c4-.5 7 0 9 1.6 2-1.6 5-2.1 9-1.6V5c-4-.5-7 0-9 1.6z"/><path d="M12 6.6v13.2"/><path d="M15.2 10.2l2.3 2-2.3 2"/></svg>';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn pg-b'; b.id = 'pgb'; b.innerHTML = BOOK;
  b.setAttribute('aria-label', '翻頁模式'); b.title = '翻頁模式：像書一樣一頁一頁讀';
  ($('rateb') || $('calb')).after(b);
  const txt = $('txt'), body = $('body');
  const bk = document.createElement('div'); bk.className = 'book';
  const vp = document.createElement('div'); vp.className = 'bk-vp';
  const ft = document.createElement('div'); ft.className = 'bk-ft';
  /* 12/11 使用者要求：「上一卷」在上一頁鍵的左邊、「下一卷」在下一頁鍵的右邊，分開放在兩端免得誤按；加「回到第1頁」圖示鍵 */
  /* 12/11 使用者要求：六個圖示鍵，由左至右：上一卷、至首頁、上一頁、（頁碼）、下一頁、至末頁、下一卷；卷的鍵放在最兩邊，跟翻頁鍵隔開，免得按錯 */
  const SV = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I_PVOL = SV('<path d="M19 4.5v7a3.5 3.5 0 0 1-3.5 3.5H6"/><path d="M10 11l-4 4 4 4"/>');
  const I_NVOL = SV('<path d="M5 4.5v7A3.5 3.5 0 0 0 8.5 15H18"/><path d="M14 11l4 4-4 4"/>');
  const I_FIRST = SV('<path d="M5.5 5v14"/><path d="M19 12H9.5"/><path d="M13.5 7.5L9 12l4.5 4.5"/>');
  const I_LAST = SV('<path d="M18.5 5v14"/><path d="M5 12h9.5"/><path d="M10.5 7.5L15 12l-4.5 4.5"/>');
  const I_PV = SV('<path d="M19 12H5.5"/><path d="M10.5 7L5.5 12l5 5"/>');
  const I_NX = SV('<path d="M5 12h13.5"/><path d="M13.5 7l5 5-5 5"/>');
  ft.innerHTML = `<a class="btn bk-vol bk-pvol" style="visibility:hidden" aria-label="上一卷" title="上一卷">${I_PVOL}</a>`
    + `<span class="bk-mid"><button type="button" class="btn bk-first" aria-label="至首頁（第 1 頁）" title="至首頁（第 1 頁）">${I_FIRST}</button><button type="button" class="btn bk-pv" aria-label="上一頁" title="上一頁">${I_PV}</button><span class="bk-n" aria-live="polite"></span><button type="button" class="btn bk-nx" aria-label="下一頁" title="下一頁">${I_NX}</button><button type="button" class="btn bk-last" aria-label="至末頁" title="至末頁">${I_LAST}</button></span>`
    + `<a class="btn bk-vol bk-nvol" style="visibility:hidden" aria-label="下一卷" title="下一卷">${I_NVOL}</a>`;
  const pv = ft.querySelector('.bk-pv'), nx = ft.querySelector('.bk-nx'), num = ft.querySelector('.bk-n'), fb = ft.querySelector('.bk-first'), lb2 = ft.querySelector('.bk-last');
  const pvol = ft.querySelector('.bk-pvol'), nvol = ft.querySelector('.bk-nvol');
  onVols = () => {
    for (const [el, v, lab] of [[pvol, prevVol, '上一卷'], [nvol, nextVol, '下一卷']]) {
      if (!v) continue; el.href = v.href; el.style.visibility = ''; el.title = `${lab}：${v.name}`; el.setAttribute('aria-label', `${lab}：${v.name}`);
    }
  };
  onVols();
  /* 一頁／兩頁（記在這台裝置上）；兩頁只在畫面夠寬時才並排 */
  let pp = store.get('xj-pp') === '2' ? 2 : 1;   /* 預設一頁；選過兩頁的照舊 */
  let on = false, per = 1, P = 22, G = 44, pw = 300, IW = 300, H = 400, step = 344, cols = 1, spreads = 1, s = 0;
  let pool = null, poolT = 0, anim = null, animEnd = null, sig = '', rq = 0, curA = null;
  const show = () => { b.setAttribute('aria-pressed', pageOn ? 'true' : 'false'); document.body.classList.toggle('pg-on', pageOn); };
  const want = () => pageOn && !calOn();
  /* 某個字在第幾頁（從 0 算） */
  const colOf = el => { const r = el.getClientRects()[0] || el.getBoundingClientRect(), b0 = body.getBoundingClientRect(); return Math.max(0, Math.floor((r.left - b0.left + 2) / (pw + G))); };
  /* 這一頁（兩頁時是左頁）開頭的那一句 */
  const first = () => {
    if (!segs.length) return null;
    const c0 = s * per; let lo = 0, hi = segs.length - 1, r = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (!segs[m].getClientRects().length) { lo = m + 1; continue; } if (colOf(segs[m]) >= c0) { r = m; hi = m - 1; } else lo = m + 1; }
    return r < 0 ? null : { i: r, el: segs[r] };
  };
  /* 這一頁第一行的第一個字：記成「第幾句的第幾個字」，換畫面大小、轉方向、重新打開時，用它找回同一頁 */
  const textPos = (el, k) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (k < n.length) return [n, k]; k -= n.length; }
    return null;
  };
  const colOfK = (el, k) => {
    const p = textPos(el, k); if (!p) return -1;
    try { const r = document.createRange(); r.setStart(p[0], p[1]); r.setEnd(p[0], Math.min(p[0].length, p[1] + 1)); const q = r.getClientRects()[0]; if (!q) return -1; return Math.max(0, Math.floor((q.left - body.getBoundingClientRect().left + 2) / (pw + G))); } catch (e) { return -1; }
  };
  /* 這一頁最上面的第一個字：可能是上一句跨頁過來的後半，也可能是新的一句 */
  const posTop = () => {
    if (!segs.length) return null;
    const c0 = s * per; let lo = 0, hi = segs.length - 1, r = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (!segs[m].getClientRects().length) { hi = m - 1; continue; } if (colOf(segs[m]) < c0) { r = m; lo = m + 1; } else hi = m - 1; }
    if (r >= 0) {
      const el = segs[r]; let a = 0, b = el.textContent.length - 1, k = -1;
      while (a <= b) { const m = (a + b) >> 1, c = colOfK(el, m); if (c >= c0) { k = m; b = m - 1; } else a = m + 1; }
      if (k >= 0) return { i: r, o: k };
    }
    for (let j = r + 1; j < segs.length; j++) if (segs[j].getClientRects().length) return { i: j, o: 0 };
    return r >= 0 ? { i: r, o: 0 } : null;
  };
  const colOfPos = p => p && segs[p.i] && segs[p.i].isConnected ? (p.o > 0 ? colOfK(segs[p.i], p.o) : colOf(segs[p.i])) : -1;
  let curP = null;
  let pin = null;   /* 12/12：從搜尋跳過來時釘住「搜到的字」，排版再變（字型載入、轉方向）也回到有這個字的那一頁；讀者自己翻頁就放掉 */
  let lk = 1;   /* 為了填滿整頁而微調的行距倍數（原本的行距 × lk） */
  const metrics = () => { const cs = getComputedStyle(body), fs = parseFloat(cs.fontSize) || 20, l = parseFloat(cs.lineHeight); return { fs, lh: l ? Math.round(l / (on ? lk : 1) * 4) / 4 : fs * 1.95, ff: cs.fontFamily }; };
  const place = () => {
    body.style.transform = `translate3d(${-s * step}px,0,0)`;
    const a = s * per + 1, z = Math.min(cols, a + per - 1);
    num.textContent = (z > a ? `${a}–${z}` : `${a}`) + ` / ${cols} 頁`;
    pv.disabled = s <= 0; fb.disabled = s <= 0; lb2.disabled = s >= spreads - 1; nx.disabled = false; nx.classList.toggle('end', s >= spreads - 1);
    nx.setAttribute('aria-label', s >= spreads - 1 ? (D.bio ? '已經是最後一頁' : '這一卷讀完了') : '下一頁');
    curA = first(); curP = posTop();
    posToast();
  };
  const align = () => { const dy = bk.getBoundingClientRect().top - stick() - 8; if (Math.abs(dy) > 2) window.scrollTo(0, Math.max(0, scrollY + dy)); };
  const dropPool = () => { clearTimeout(poolT); if (pool) { if (pool.A) pool.A.remove(); pool.leaf.remove(); } pool = null; };
  const layout = () => {
    const { fs, lh, ff } = metrics();
    P = Math.round(Math.max(14, Math.min(34, fs * 1.15)));
    if (innerWidth < 600 || innerHeight < 541) P = Math.round(Math.max(12, Math.min(20, fs * 0.8)));   /* 手機：書頁留白小一點，多放幾個字 */
    { const r0 = innerHeight - stick() - 8 - (ft.offsetHeight || 48) - 10; if (r0 - 2 * P < lh * 6) P = Math.max(8, Math.min(P, Math.floor((r0 - lh * 4) / 2))); }
    G = 2 * P;
    bk.style.setProperty('--bkp', P + 'px');
    const inner = Math.max(120, bk.clientWidth - 2 * P);
    per = pp === 2 && inner >= 2 * 16 * fs + G ? 2 : 1;           /* 選了兩頁、每頁又放得下約 16 個字才兩頁攤開 */
    pw = per === 2 ? Math.floor((inner - G) / 2) : Math.floor(inner);
    IW = per * pw + (per - 1) * G; step = IW + G;
    /* 12/11 使用者要求：每一頁都要整頁放進畫面，不用再拉捲軸——畫面很矮時先縮小書頁留白，行數最少 3 行 */
    const ftH = ft.offsetHeight || 48, room = innerHeight - stick() - 8 - ftH - 10;
    const avail = room - 2 * P;
    /* 12/11 使用者要求：每頁從上到下填滿——行距微調讓整數行剛好貼齊頁底（縮最多 5%、放最多 12%），還剩的一點點平分到上下留白 */
    let n = Math.max(3, Math.floor(avail / lh)), k = (avail - 1) / (n * lh);
    if (avail >= 4 * lh) { const k2 = (avail - 1) / ((n + 1) * lh); if (k2 >= 0.95) { n++; k = k2; } }
    k = Math.max(0.9, Math.min(1.12, k)); lk = k;
    bk.style.setProperty('--lk', k.toFixed(4));
    H = Math.ceil(n * lh * k) + 1;
    bk.style.setProperty('--bkpy', (P + Math.max(0, Math.floor((avail - H) / 2))) + 'px');
    bk.style.setProperty('--pw', pw + 'px'); bk.style.setProperty('--iw', IW + 'px'); bk.style.setProperty('--bh', H + 'px'); bk.style.setProperty('--g', G + 'px');
    bk.classList.toggle('two', per === 2);
    const b0 = body.getBoundingClientRect(), last = segs.length ? segs[segs.length - 1] : body.lastElementChild;
    let ext = body.scrollWidth;
    if (last) { const rs = last.getClientRects(); if (rs.length) ext = Math.max(ext, rs[rs.length - 1].right - b0.left); }
    cols = Math.max(1, Math.round((ext + G) / (pw + G)));
    spreads = Math.ceil(cols / per);
    sig = [bk.clientWidth, stick(), innerHeight, fs, lh, ff, pp].join('|');
    dropPool(); poolT = setTimeout(build, 500);
  };
  /* 翻頁動畫用的「紙頁」：把文字稿複製一份，只露出要的那一頁 */
  const mkFace = withText => {
    const f = document.createElement('div'); f.className = 'bk-face'; f.setAttribute('aria-hidden', 'true'); f.inert = true;
    if (withText) {
      const k = document.createElement('div'); k.className = 'bk-clip';
      const c = body.cloneNode(true); c.removeAttribute('id'); c.style.transform = '';
      c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
      c.querySelectorAll('.cur,[tabindex]').forEach(e => { e.classList.remove('cur', 'cur-s', 'cur-e'); e.removeAttribute('tabindex'); });
      k.append(c); f.append(k); f._c = c;
    }
    return f;
  };
  const build = () => {
    if (pool || !on) return; clearTimeout(poolT);
    const A = per === 2 ? mkFace(true) : null, B = mkFace(true), C = mkFace(per === 2), leaf = document.createElement('div');
    leaf.className = 'bk-leaf'; B.classList.add('bk-front'); C.classList.add('bk-back'); leaf.append(B, C);
    if (A) bk.append(A); bk.append(leaf);
    pool = { A, B, C, leaf };
  };
  const setCol = (f, col) => { if (f._c) f._c.style.transform = `translate3d(${-col * (pw + G)}px,0,0)`; };
  const cancelAnim = () => { if (!anim) return; const a = anim, f = animEnd; anim = null; animEnd = null; try { a.cancel(); } catch (e) {} f(); };
  /* 翻書：兩頁時，右頁翻到左邊（往回就左頁翻到右邊）；一頁時，這頁往左掀起來 */
  /* 淡化其他段落：紙頁是早先複製的，翻之前把「正在講的那段」標上 */
  const syncFx = () => {
    if (!pool || !document.body.classList.contains('fcs')) return;
    const src = body.querySelectorAll('p,.gl');
    [pool.A, pool.B, pool.C].forEach(f => { if (f && f._c) f._c.querySelectorAll('p,.gl').forEach((e, k) => e.classList.toggle('fcx', !!(src[k] && src[k].querySelector('.seg.cur')))); });
  };
  const flip = (from, d) => {
    build(); const { A, B, C, leaf } = pool; if (!leaf.animate) return false; syncFx();
    const sp = pw + 2 * P; let kf, defer = false;
    if (per === 2) {
      const L = from * 2, R = L + 1;
      if (d > 0) { setCol(A, L); A.style.transform = 'translate3d(0,0,0)'; setCol(B, R); setCol(C, R + 1); leaf.style.transformOrigin = 'left center';
        const x = `translate3d(${sp}px,0,0)`; kf = [{ transform: x + ' rotateY(0deg)' }, { transform: x + ' rotateY(-180deg)' }]; }
      else { setCol(A, R); A.style.transform = `translate3d(${sp}px,0,0)`; setCol(B, L); setCol(C, L - 1); leaf.style.transformOrigin = 'right center';
        kf = [{ transform: 'translate3d(0,0,0) rotateY(0deg)' }, { transform: 'translate3d(0,0,0) rotateY(180deg)' }]; }
      A.classList.add('show');
    } else {
      leaf.style.transformOrigin = 'left center';
      if (d > 0) { setCol(B, from); kf = [{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-118deg)', opacity: 0 }]; }
      else { setCol(B, from - 1); defer = true; kf = [{ transform: 'rotateY(-118deg)', opacity: 0 }, { transform: 'rotateY(0deg)', opacity: 1 }]; }
    }
    leaf.classList.add('show', d > 0 ? 'fwd' : 'bwd'); leaf.classList.remove(d > 0 ? 'bwd' : 'fwd');
    const a = leaf.animate(kf, { duration: per === 2 ? 620 : 440, easing: 'cubic-bezier(.4,.1,.3,1)' });
    anim = a; animEnd = () => { leaf.classList.remove('show'); if (A) A.classList.remove('show'); if (defer) place(); };
    a.onfinish = () => { if (anim !== a) return; const f = animEnd; anim = null; animEnd = null; f(); };
    return defer;
  };
  /* 12/11 翻頁時聽經：▶ 的起點＝這一頁（兩頁時是左頁）第一個在這頁開頭的句子；整頁都是同一句的後半時，就從那句開始 */
  const startIdx = () => {
    const a = first();
    if (a) for (let j = a.i; j < segs.length; j++) {
      if ((head[j] ?? j) !== j || !segs[j].getClientRects().length) continue;
      if (Math.floor(colOf(segs[j]) / per) !== s) break;
      return j;
    }
    const p = posTop(); return p ? (head[p.i] ?? p.i) : 0;
  };
  /* 12/11 播放中自己翻頁（點、滑、翻頁鍵、至首頁／末頁）：只翻頁，聲音完全不動，照原本的地方繼續播。
     要從這一頁開頭聽，先暫停再按 ▶。勾了「捲動」的話，停手 6 秒後畫面才會再跟上正在講的那句 */
  const moved = () => {};
  const afterTurn = () => {
    if (playing()) return;
    const p = curP || posTop(); if (!p) return; const i = head[p.i] ?? p.i; savePos(p.i, p.o); if (i > 0) saveLast(i, true);
  };
  /* how：'flip' 翻書、'fade' 淡入（跳很多頁時）、其他＝直接換 */
  const go = (n, how, keep) => {
    if (!on) return; if (!keep) pin = null; n = Math.max(0, Math.min(spreads - 1, n));
    cancelAnim();
    if (n === s) { place(); align(); return; }
    const from = s, d = n > from ? 1 : -1; s = n;
    const defer = how === 'flip' && !reduced && Math.abs(n - from) === 1 ? flip(from, d) : false;
    if (!defer) place();
    if (how === 'fade' && !reduced && vp.animate) vp.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    align(); afterTurn();
  };
  const turn = d => {
    if (!on) return; lastUser = Date.now();
    if (d > 0 && s >= spreads - 1) {             /* 最後一頁再往後：提醒用右下角的「下一卷」 */
      if (nextVol) { nvol.classList.remove('pulse'); void nvol.offsetWidth; nvol.classList.add('pulse'); }
      toast(`<span>${D.bio ? '已經是最後一頁了。' : nextVol ? '這一卷讀完了。要繼續讀，請按右下角的「下一卷」鍵。' : '這一卷讀完了，這是這個系列的最後一卷。'}</span>`, 6000);
      return;
    }
    if (d < 0 && s <= 0) { align(); return; }
    hideToast(); go(s + d, 'flip'); moved();
  };
  const relayout = a => {
    if (!on) return; cancelAnim();
    const p = a ? null : (pin || curP);
    a = a || (curA && curA.el.isConnected ? curA : null) || first(); layout();
    const n = p ? colOfPos(p) : -1;
    s = n >= 0 ? Math.min(spreads - 1, Math.floor(n / per)) : a ? Math.min(spreads - 1, Math.floor(colOf(a.el) / per)) : Math.min(s, spreads - 1);
    place(); if (n >= 0 && p !== pin) curP = p;   /* 只換畫面大小時，記號還是原來那頁的第一個字，換來換去都回到同一頁 */
    align();
  };
  const enable = () => {
    const a = topSeg();
    body.before(bk); vp.append(body); bk.append(vp); bk.after(ft);
    body.classList.add('bk-body'); on = true; document.body.classList.add('bk-on');
    layout(); s = a ? Math.min(spreads - 1, Math.floor(colOf(a.el) / per)) : 0; place(); align();
  };
  const disable = () => {
    const a = (curA && curA.el.isConnected) ? curA : first(); cancelAnim(); dropPool(); on = false; curA = null; curP = null; pin = null;
    bk.before(body); bk.remove(); ft.remove(); body.classList.remove('bk-body'); body.style.transform = '';
    document.body.classList.remove('bk-on');
    if (a) window.scrollTo(0, Math.max(0, scrollY + a.el.getBoundingClientRect().top - stick() - 12));
  };
  const sync = () => { const w = want(); if (w && !on) enable(); else if (!w && on) disable(); syncRateBtn(); };
  const sched = () => { if (!on || rq) return; rq = requestAnimationFrame(() => { rq = 0; if (!on) return; const { fs, lh, ff } = metrics(); if ([bk.clientWidth, stick(), innerHeight, fs, lh, ff, pp].join('|') !== sig) relayout(); }); };
  book = {
    active: () => on,
    first,
    inView: el => on && Math.floor(colOf(el) / per) === s,
    show: (el, force) => { if (!on || !el) return; const n = Math.floor(colOf(el) / per); if (n === s) { if (force) align(); return; } go(n, Math.abs(n - s) === 1 ? 'flip' : 'fade'); },
    relayout,
    go: n => go(n, 'fade'),
    top: () => on ? ((curA && curA.el.isConnected) ? curA : first()) : null,
    pos: () => on ? (curP || posTop()) : null,
    startIdx,
    showPos: p => { if (!on) return false; const n = colOfPos(p); if (n < 0) return false; go(Math.floor(n / per), 'none'); return true; },
    pin: p => { if (!on) return false; const n = colOfPos(p); if (n < 0) return false; pin = p; go(Math.floor(n / per), 'none', true); return true; },
  };
  /* 12/11 使用者要求：翻頁可選一頁或兩頁——翻頁鍵改成選單：捲動閱讀／翻頁・一頁／翻頁・兩頁 */
  b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
  const IC1 = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3.5" width="12" height="17" rx="1.6"/><path d="M9 8h6M9 11.5h6M9 15h4"/></svg>';
  const ICS = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14M5 9.5h14M5 14h14M5 18.5h9"/></svg>';
  const PGS = [['off', '捲動閱讀', D.video ? '上下捲動，點句子可跳影片' : '上下捲動', ICS], ['1', '翻頁・一頁', '一次看一頁', IC1], ['2', '翻頁・兩頁', '像打開的書，左右兩頁', BOOK]];
  const pm = document.createElement('div'); pm.className = 'thm laym pgm'; pm.hidden = true; pm.setAttribute('role', 'menu'); pm.setAttribute('aria-label', '閱讀方式');
  document.body.appendChild(pm);
  const fits2 = () => { const { fs } = metrics(), w = (on ? bk.clientWidth : txt.clientWidth) - 2 * P; return w >= 2 * 16 * fs + 2 * P; };
  const pclose = () => { pm.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  const cur0 = () => !pageOn ? 'off' : String(pp);
  b.onclick = e => {
    e.stopPropagation();
    if (!pm.hidden) return pclose();
    const f2 = fits2();
    pm.innerHTML = '<p class="thm-tt">閱讀方式</p>' + PGS.map(([k, n, d, ic]) => `<button role="menuitemradio" data-p="${k}" aria-checked="${k === cur0()}">${ic}<span>${n}<small>${k === '2' && !f2 ? '這個畫面不夠寬，會先顯示一頁' : d}</small></span></button>`).join('');
    pm.hidden = false; b.setAttribute('aria-expanded', 'true');
    const r = b.getBoundingClientRect(), w = pm.offsetWidth, h = pm.offsetHeight;
    pm.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
    pm.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  pm.onclick = e => {
    const c = e.target.closest('[data-p]'); if (!c) return;
    const k = c.dataset.p, was = pageOn; pclose();
    if (k === 'off') pageOn = false; else { pageOn = true; pp = +k; store.set('xj-pp', k); }
    store.set('xj-page', pageOn ? '1' : '0'); show(); sync(); if (on) relayout();
    if (pageOn && !was) toast('<span>翻頁模式：像書一樣一頁一頁讀。點右邊或往左滑翻下一頁，點左邊或往右滑翻上一頁。點書頁正中間可以收起或叫出工具列。' + (D.video ? '想聽講經，按進度條旁的 ▶ 鍵，會從這一頁第一句開始播，講到下一頁會自動翻過去。' : '') + '</span>', 7000);
  };
  addEventListener('scroll', () => { if (!pm.hidden) pclose(); }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pm.hidden) { pclose(); b.focus(); } });
  /* 至首頁／至末頁；按錯了可以從提示回到剛才那頁 */
  const jump = (n, msg) => {
    if (!on) return; n = Math.max(0, Math.min(spreads - 1, n)); if (n === s) return; lastUser = Date.now();
    const a = first(), from = s * per + 1; go(n, 'fade'); moved();
    toast(`<span>${msg}</span><button type="button" class="rt-x" id="bkback">回到第 ${from} 頁</button>`, 8000);
    $('bkback').onclick = () => { toastEl.hidden = true; lastUser = Date.now(); if (a && on) { go(Math.floor(colOf(a.el) / per), 'fade'); moved(); } };
  };
  fb.onclick = () => jump(0, '已到第 1 頁');
  lb2.onclick = () => jump(spreads - 1, '已到最後一頁');
  pv.onclick = () => turn(-1); nx.onclick = () => turn(1);
  let swT = 0;
  txt.addEventListener('click', e => {
    if (!on || e.button || !bk.contains(e.target)) return;
    if (e.target.closest('a,button,input,textarea,select,summary,label')) return;
    const sel = getSelection && getSelection(); if (sel && !sel.isCollapsed && String(sel).trim()) return;   /* 正在選字複製時不翻頁 */
    e.preventDefault(); e.stopPropagation();
    if (Date.now() - swT < 450) return;
    const ae = document.activeElement; if (ae && ae !== document.body && bk.contains(ae)) ae.blur();
    const r = bk.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x > 0.35 && x < 0.65 && window.__imm) { window.__imm(!isImm()); return; }   /* 點書頁正中間：收起／叫出工具列（像電子書） */
    turn(x < 0.35 ? -1 : 1);
  }, true);
  /* 手指左右滑翻頁（上下滑照樣捲動畫面） */
  let tx = 0, ty = 0, tt = 0;
  bk.addEventListener('touchstart', e => { if (e.touches.length !== 1) { tt = 0; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now(); }, { passive: true });
  bk.addEventListener('touchend', e => {
    if (!on || !tt || !e.changedTouches.length) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tt = 0;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { swT = Date.now(); turn(dx < 0 ? 1 : -1); }
  }, { passive: true });
  /* 滑鼠滾輪／觸控板：在書上捲一下翻一頁 */
  let wAcc = 0, wLock = 0, wLast = 0;
  bk.addEventListener('wheel', e => {
    if (!on || e.ctrlKey) return; e.preventDefault();
    const now = Date.now(), v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (now - wLast > 250) wAcc = 0; wLast = now;
    if (now < wLock) return;
    wAcc += v; if (Math.abs(wAcc) > 45) { turn(wAcc > 0 ? 1 : -1); wAcc = 0; wLock = now + 550; }
  }, { passive: false });
  vp.addEventListener('scroll', () => { vp.scrollLeft = 0; vp.scrollTop = 0; });   /* 不讓瀏覽器自己把書頁捲歪 */
  addEventListener('keydown', e => {
    if (!on || e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'PageDown' && e.key !== 'PageUp')) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); turn(e.key === 'PageDown' ? 1 : -1);
  });
  addEventListener('resize', sched);
  new ResizeObserver(sched).observe(side); new ResizeObserver(sched).observe(txt);
  new MutationObserver(() => { sync(); sched(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sched).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-font'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (on) relayout(); });
  show(); sync();
  /* 預設就是翻頁：第一次來的讀者提示一次怎麼翻、怎麼改回捲動 */
  if (pageOn && store.get('xj-page') === null && !store.get('xj-pg-tip') && !calOn()) { store.set('xj-pg-tip', '1'); setTimeout(() => toast('<span>現在是翻頁模式：點右邊或往左滑翻下一頁，點左邊或往右滑翻上一頁。' + (D.video ? '想聽講經，按進度條旁的 ▶ 鍵，會從這一頁第一句開始播。' : '') + '想上下捲動，可按翻頁鍵改成「捲動閱讀」。</span>', 8000), 900); }
}
/* 12/11 使用者要求：每句書籤和筆記——點一句（或讀到哪裡），按工具列的書籤鍵就能加書籤、寫筆記；
   清單點一下跳回那句。只記在這台裝置上（xj-bm），首頁「書籤與筆記」列出所有卷的書籤 */
{
  const BMK = 'xj-bm';
  const ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.6L5.5 20.5v-16a1 1 0 0 1 1-1z"/></svg>';
  const all = () => { try { const o = JSON.parse(store.get(BMK) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  const txt = h => group(h).map(k => segs[k].textContent).join('');
  const snip = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
  /* 字稿改過、句子重新切過時，用記下的開頭文字找回原本那句 */
  const fix = b => {
    const h = head[b.i] ?? b.i;
    if (segs[h] && (!b.s || txt(h).startsWith(b.s.slice(0, 8)))) return h;
    const k = b.s ? segs.findIndex((e, j) => head[j] === undefined || head[j] === j ? txt(j).startsWith(b.s.slice(0, 8)) : false) : -1;
    return k >= 0 ? k : (segs[h] ? h : -1);
  };
  const list = () => (all()[PAGE] || []).map(b => ({ ...b, i: fix(b) })).filter(b => b.i >= 0).sort((a, b) => a.i - b.i);
  const save = L => {
    const o = all();
    if (L.length) o[PAGE] = L.map(b => ({ i: b.i, s: txt(b.i).slice(0, 40), n: b.n || '', at: b.at || Date.now(), name: `${D.series || ''} ${D.volName || `第${D.vol || ''}卷`}` }));
    else delete o[PAGE];
    store.set(BMK, JSON.stringify(o)); marks(L);
    /* 12/11 全面測試：書籤和筆記只存在這台裝置上，有些瀏覽器久沒打開會自動清掉網站資料——存了書籤就請瀏覽器把這個網站的資料留著 */
    try { if (L.length && navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) {}
  };
  const marks = L => {
    segs.forEach(e => e.classList.remove('bm', 'bm-n'));
    (L || list()).forEach(b => group(b.i).forEach(k => { segs[k].classList.add('bm'); if (b.n) segs[k].classList.add('bm-n'); }));
  };
  const vis = el => { if (!el) return false; if (book && book.active()) return book.inView(el); const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > stick() && r.top < innerHeight; };
  /* 「這一句」：正在播放或剛點的那句（還在畫面上時），不然就是畫面最上面那句 */
  const pick = () => { if (cur >= 0 && segs[cur] && (playing() || vis(segs[cur]))) return head[cur] ?? cur; const a = topSeg(); return a ? (head[a.i] ?? a.i) : 0; };
  const go = i => {
    const h = head[i] ?? i; if (!segs[h]) return;
    if (!calOn() && ready && playing()) tap(segs[h]);
    else {
      parked = h; lastUser = Date.now(); setCur(h);
      if (book && book.active()) book.show(segs[h], true);
      else { const r = segs[h].getBoundingClientRect(); window.scrollTo({ top: Math.max(0, scrollY + r.top - stick() - Math.min(120, innerHeight * .2)), behavior: reduced ? 'auto' : 'smooth' }); }
    }
    group(h).forEach(k => segs[k].classList.add('sel')); setTimeout(() => group(h).forEach(k => segs[k].classList.remove('sel')), 3000);
  };
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn bm-b'; b.id = 'bmb'; b.innerHTML = ICON;
  b.title = '書籤與筆記'; b.setAttribute('aria-label', '書籤與筆記'); b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
  ($('pgb') || $('rateb') || $('flb')).after(b);
  const menu = document.createElement('div'); menu.className = 'thm bmm'; menu.hidden = true; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', '書籤與筆記');
  menu.innerHTML = `<p class="thm-tt">書籤與筆記</p>
    <div class="bm-cur"><div class="bm-nav"><button type="button" class="bm-pv" aria-label="上一句">‹</button><q class="bm-q"></q><button type="button" class="bm-nx" aria-label="下一句">›</button></div>
    <textarea class="bm-t" rows="2" maxlength="500" placeholder="筆記（可以不寫）" aria-label="這一句的筆記"></textarea>
    <div class="bm-act"><button type="button" class="bm-add">加書籤</button><button type="button" class="bm-del">刪除書籤</button></div></div>
    <p class="thm-tt bm-lt"></p><ol class="bm-l"></ol>
    <p class="thm-tip">先點一句（或讀到那裡），再按書籤鍵。用 ‹ › 可以換前後句。只記在這台裝置上；首頁「書籤與筆記」可看所有卷的書籤。</p>`;
  document.body.appendChild(menu);
  const q = menu.querySelector('.bm-q'), ta = menu.querySelector('.bm-t'), add = menu.querySelector('.bm-add'), del = menu.querySelector('.bm-del');
  let at = 0;
  const show = () => {
    const L = list(), m = L.find(x => x.i === at);
    q.textContent = snip(txt(at), 60);
    if (document.activeElement !== ta) ta.value = m ? m.n || '' : '';
    add.textContent = m ? '儲存筆記' : '加書籤'; del.hidden = !m;
    menu.querySelector('.bm-lt').textContent = L.length ? `這一卷的書籤（${L.length}）` : '這一卷還沒有書籤';
    menu.querySelector('.bm-l').innerHTML = L.map(x => `<li><button type="button" data-i="${x.i}"${x.i === at ? ' aria-current="true"' : ''}><span class="bm-s">${esc(snip(txt(x.i), 30))}</span>${x.n ? `<span class="bm-nt">${esc(snip(x.n, 40))}</span>` : ''}</button></li>`).join('');
  };
  const place = () => {
    const r = b.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
    menu.style.top = (r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  };
  const close = () => { menu.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    at = pick(); show(); menu.hidden = false; b.setAttribute('aria-expanded', 'true'); place();
  };
  const step = d => { let j = at; do { j += d; } while (j > 0 && j < N && head[j] !== undefined && head[j] !== j); if (j >= 0 && j < N) { at = head[j] ?? j; ta.value = ''; show(); } };
  menu.onclick = e => {
    const t = e.target;
    if (t.closest('.bm-pv')) return step(-1);
    if (t.closest('.bm-nx')) return step(1);
    if (t.closest('.bm-add')) {
      const L = list(), m = L.find(x => x.i === at), n = ta.value.trim();
      if (m) m.n = n; else L.push({ i: at, n, at: Date.now() });
      save(L); ta.blur(); show(); toast(m ? '筆記已儲存' : '已加書籤', 2500); return;
    }
    if (t.closest('.bm-del')) { save(list().filter(x => x.i !== at)); ta.value = ''; show(); toast('已刪除書籤', 2500); return; }
    const it = t.closest('[data-i]'); if (it) { close(); go(+it.dataset.i); }
  };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !b.contains(e.target)) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); b.focus(); } });
  addEventListener('resize', () => { if (!menu.hidden && document.activeElement !== ta) place(); });
  marks();
}
if (D.video) {
const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
setTimeout(() => { if (!ready && $('vmsg')) $('vmsg').innerHTML = `影片載入不了（這個檔案要放到網站上才能播放）。<br>文字稿仍可閱讀，或<a href="${esc($('ytl').href)}">到 YouTube 觀看</a>`; }, 9000);
}
}
}

/* 12/12 德相照片放大：在本頁蓋一層看大圖，點任何地方、按 ✕、Esc 或手機返回鍵都會關回原頁 */
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let box = null, pushed = false;
  const close = fromPop => {
    if (!box) return;
    box.remove(); box = null; document.documentElement.classList.remove('lb-open');
    if (pushed && !fromPop) history.back();
    pushed = false;
  };
  const open = (src, alt) => {
    box = document.createElement('div'); box.className = 'lbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', alt || '大圖');
    box.innerHTML = `<img src="${esc(src)}" alt="${esc(alt || '')}"><button type="button" class="lbx-x" aria-label="關閉">✕</button><div class="lbx-tip">點一下關閉</div>`;
    box.addEventListener('click', e => { e.stopPropagation(); close(); });
    ['touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(n => box.addEventListener(n, e => e.stopPropagation()));
    document.body.appendChild(box); document.documentElement.classList.add('lb-open');
    try { history.pushState({ lbx: 1 }, ''); pushed = true; } catch (e) {}
    box.querySelector('.lbx-x').focus();
  };
  const hit = e => { const im = e.target.closest && e.target.closest('.dx img'); if (!im) return; e.preventDefault(); e.stopPropagation(); open(im.currentSrc || im.src, im.alt); };
  document.addEventListener('click', hit, true);
  document.addEventListener('keydown', e => {
    if (box && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (!box && (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.dx img')) hit(e);
  }, true);
  addEventListener('popstate', () => { if (box) { pushed = false; close(true); } });
})();

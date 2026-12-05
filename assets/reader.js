{
const D = JSON.parse(document.getElementById('data').textContent);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fn = s => esc(s).replace(/[①②③④⑤⑥⑦⑧⑨]/g, m => `<a class="fn" href="#n${'①②③④⑤⑥⑦⑧⑨'.indexOf(m)+1}">${m}</a>`);
const fmt = t => { if (!isFinite(t)) return '--:--'; t = Math.max(0, Math.floor(t)); const h = Math.floor(t/3600), m = Math.floor(t%3600/60), s = String(t%60).padStart(2,'0'); return h ? `${h}:${String(m).padStart(2,'0')}:${s}` : `${m}:${s}`; };
const store = { get(k){ try { return localStorage.getItem(k); } catch(e) { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e) {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- render ---------- */
$('disc').textContent = D.disclaimer || '';
$('ytl').href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(D.video);
const NUM = '一二三四五六七八九十';
const range = r => { const a = r[0].match(/(\d+)頁\s*(\d+)行/), b = r[1].match(/(\d+)頁\s*(\d+)行/); if (!a || !b) return ''; return a[1] === b[1] ? `${a[1]}頁 ${+a[2]}–${+b[2]}行` : `${a[1]}頁${+a[2]}行–${b[1]}頁${+b[2]}行`; };
const W = []; const toc = []; let html = '', n = 0, nb = 0, qaDone = false;
for (const b of D.blocks) {
  if (b.t === 'text') {
    nb++; const id = 'b' + nb;
    toc.push([id, `本文${NUM[nb-1] || nb}`]);
    html += `<section class="ben" id="${id}"><div class="ben-h">本文 <span>${esc(range(b.ref))}</span></div>${b.ref.map(x => `<p>${esc(x.split('｜')[0])}</p>`).join('')}</section>`;
    continue;
  }
  const segs = b.segs.map(s => { W.push(s.length + (s.match(/（……）/g) || []).length * 12); return `<span class="seg" data-i="${n++}" tabindex="0">${fn(s)}</span>`; }).join('');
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
const segs = [...document.querySelectorAll('.seg')];
const N = segs.length;
const cum = [0]; for (let i = 0; i < N; i++) cum.push(cum[i] + W[i]);

/* ---------- timing ---------- */
const KEY = 'xj-sync-' + D.video + (D.segVer ? '-v' + D.segVer : '');
let anchors = Object.assign({}, D.sync || {});
const BASE = JSON.stringify(D.sync || {});
try {
  const s = JSON.parse(store.get(KEY) || 'null');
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
let dur = NaN, S = [], cur = -1, player = null, ready = false, lastUser = 0, hist = [];
const estDur = () => isFinite(dur) && dur > 0 ? dur : cum[N] / 3.2;
function compute() {
  const keys = Object.keys(anchors).map(Number).filter(k => k >= 0 && k < N).sort((a,b) => a - b);
  if (D.auto && D.auto.length === N) {
    const B = D.auto.concat([D.autoEnd]);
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
  segs.forEach((el, i) => { el.dataset.t = fmt(S[i]); el.classList.toggle('anc', i in anchors); });
  const c = Object.keys(anchors).length;
  $('est').hidden = c >= Math.min(20, N / 4);
  $('est').textContent = D.auto ? '時間是依錄音的說話節奏自動推估，反白可能稍早或稍晚；對不上時可按「校對時間」修正。' : '時間尚未校對：目前反白位置是依字數推估，可能稍有前後。';
  $('cnt').textContent = `已校對 ${c} / ${N} 段`;
}
function save() { store.set(KEY, JSON.stringify({ v: D.video, base: BASE, a: anchors })); }
function setAnchor(i, t) {
  hist.push(JSON.stringify(anchors)); if (hist.length > 200) hist.shift();
  t = Math.max(0, Math.round(t * 10) / 10);
  for (const k of Object.keys(anchors).map(Number)) if ((k < i && anchors[k] >= t) || (k > i && anchors[k] <= t)) delete anchors[k];
  anchors[i] = t; compute(); save(); cur = -1;
}
function idxAt(t) { let lo = 0, hi = N - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (S[m] <= t + 0.15) { r = m; lo = m + 1; } else hi = m - 1; } return r; }

/* ---------- follow & highlight ---------- */
const side = $('side');
const stick = () => matchMedia('(min-width:900px)').matches ? 0 : side.getBoundingClientRect().height;
const sideRO = new ResizeObserver(() => document.documentElement.style.setProperty('--stick', stick() + 'px'));
sideRO.observe(side);
function inView(el) { const r = el.getBoundingClientRect(), top = stick(); return r.bottom > top + 8 && r.top < innerHeight - 8; }
function follow(el, force) {
  if (!force && Date.now() - lastUser < 6000) return;
  const r = el.getBoundingClientRect(), top = stick(), view = innerHeight - top;
  const dy = r.top - (top + view * 0.3);
  if (!force && Math.abs(dy) < 24) return;
  window.scrollTo({ top: scrollY + dy, behavior: reduced ? 'auto' : 'smooth' });
}
function setCur(i) {
  if (i === cur) return;
  if (cur >= 0) segs[cur].classList.remove('cur');
  cur = i; segs[i].classList.add('cur'); follow(segs[i]);
  let sec = null; for (const [id] of toc) { const e = $(id); if (e && e.compareDocumentPosition(segs[i]) & Node.DOCUMENT_POSITION_FOLLOWING || e === segs[i]) sec = id; }
  document.querySelectorAll('.toc a').forEach(a => a.classList.toggle('on', a.dataset.go === sec));
}
['wheel','touchmove'].forEach(ev => addEventListener(ev, () => { lastUser = Date.now(); }, { passive: true }));
addEventListener('keydown', e => { if (/Arrow|Page|Home|End/.test(e.key)) lastUser = Date.now(); });
const playing = () => ready && player.getPlayerState && player.getPlayerState() === 1;
const nowT = () => ready && player.getCurrentTime ? player.getCurrentTime() : 0;
setInterval(() => {
  if (!ready) return;
  const d = player.getDuration && player.getDuration();
  if (d && d > 0 && Math.abs(d - (dur || 0)) > 1) { dur = d; compute(); }
  const t = nowT();
  $('now').innerHTML = `<b>${fmt(t)}</b> / ${fmt(dur)}`;
  setCur(idxAt(t));
  $('backb').hidden = !(playing() && cur >= 0 && !inView(segs[cur]));
}, 250);
$('backb').onclick = () => { lastUser = 0; if (cur >= 0) follow(segs[cur], true); };

/* ---------- segment taps ---------- */
const calOn = () => document.body.classList.contains('calmode');
function tap(el) {
  const i = +el.dataset.i;
  if (!ready) return;
  if (calOn()) { setAnchor(i, nowT() - (playing() ? 0.4 : 0)); flash(`第 ${i+1} 段記在 ${fmt(anchors[i])}`); return; }
  lastUser = 0; player.seekTo(S[i], true); player.playVideo();
}
$('body').addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('.seg'); if (el) tap(el); });
$('body').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('seg')) { e.preventDefault(); tap(e.target); } });
document.querySelectorAll('.toc').forEach(t => t.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  lastUser = Date.now(); const el = $(a.dataset.go), top = stick();
  window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - top - 12, behavior: reduced ? 'auto' : 'smooth' });
}));

/* ---------- calibration ---------- */
let msgT = 0;
function flash(s) { $('msg').textContent = s; clearTimeout(msgT); msgT = setTimeout(() => $('msg').textContent = '', 3500); }
$('calb').onclick = () => { const on = !calOn(); document.body.classList.toggle('calmode', on); $('cal').hidden = !on; $('calx').hidden = !on; $('calb').setAttribute('aria-pressed', on); };
$('nextb').onclick = () => {
  if (!ready) return flash('影片還沒載入');
  const t = nowT() - (playing() ? 0.4 : 0);
  const done = Object.keys(anchors).map(Number).filter(k => anchors[k] <= t);
  const i = done.length ? Math.max(...done) + 1 : 0;
  if (i >= N) return flash('已經是最後一段');
  setAnchor(i, t); flash(`第 ${i+1} 段記在 ${fmt(anchors[i])}`);
  lastUser = 0; follow(segs[i], true);
};
$('back5').onclick = () => { if (ready) player.seekTo(Math.max(0, nowT() - 5), true); };
$('undo').onclick = () => { if (!hist.length) return flash('沒有可以復原的步驟'); anchors = Object.fromEntries(Object.entries(JSON.parse(hist.pop())).map(([k,v]) => [+k, +v])); compute(); save(); cur = -1; flash('已復原'); };
const exportText = () => JSON.stringify({ v: D.video, a: anchors });
$('exp').onclick = () => { $('io').hidden = false; $('iot').value = exportText(); flash('時間表在下面，可以按「複製」傳給 Claude'); };
$('imp').onclick = () => { $('io').hidden = false; $('iot').value = ''; $('iot').focus(); flash('把時間表貼進框裡，再按「套用」'); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('iot').value); flash('已複製'); } catch(e) { $('iot').select(); flash('請長按框內文字手動複製'); } };
$('apply').onclick = () => {
  try { const o = JSON.parse($('iot').value); if (!o || typeof o.a !== 'object') throw 0; hist.push(JSON.stringify(anchors)); anchors = Object.fromEntries(Object.entries(o.a).map(([k,v]) => [+k, +v]).filter(([k,v]) => k >= 0 && k < N && isFinite(v))); compute(); save(); cur = -1; flash(`已套用 ${Object.keys(anchors).length} 段`); }
  catch(e) { flash('格式不對，請貼上完整的時間表'); }
};
let clrArm = 0;
$('clr').onclick = () => {
  if (Date.now() - clrArm > 3000) { clrArm = Date.now(); $('clr').textContent = '再按一次確認'; setTimeout(() => $('clr').textContent = '全部清除', 3000); return; }
  hist.push(JSON.stringify(anchors)); anchors = Object.assign({}, D.sync || {}); compute(); save(); cur = -1; $('clr').textContent = '全部清除'; flash('已清除（可按復原）');
};

/* ---------- font size ---------- */
let fs = +(store.get('xj-fs') || 20); if (!(fs >= 16 && fs <= 28)) fs = 20;
const applyFs = () => { document.documentElement.style.setProperty('--fs', fs + 'px'); store.set('xj-fs', fs); };
$('fsm').onclick = () => { fs = Math.max(16, fs - 2); applyFs(); };
$('fsp').onclick = () => { fs = Math.min(28, fs + 2); applyFs(); };
applyFs(); compute();

/* ---------- YouTube ---------- */
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player('yt', {
    videoId: D.video,
    playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onReady: () => { ready = true; $('vmsg').remove(); },
      onError: () => { $('vmsg').innerHTML = `影片無法在此播放，<a href="${esc($('ytl').href)}">改到 YouTube 觀看</a>`; }
    }
  });
};
const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
setTimeout(() => { if (!ready && $('vmsg')) $('vmsg').innerHTML = `影片載入不了（這個檔案要放到網站上才能播放）。<br>文字稿仍可閱讀，或<a href="${esc($('ytl').href)}">到 YouTube 觀看</a>`; }, 9000);
}

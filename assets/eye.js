/* 12/11 使用者要求：長時間閱讀也不累眼——閱讀頁和首頁共用
   ① 暖色護眼（減少藍光）：關／輕／中／強，可設定只在晚上 7 點到早上 6 點自動變暖
   ② 螢幕再暗一點：手機亮度調到最低還太亮時用
   ③ 休息提醒：連續看 25 分鐘，輕輕提醒看看遠方 20 秒（預設關閉）
   ④ 沒有網路時，看過的卷仍可以讀文字（影片需要網路）
   全部記在這台裝置上，不會傳到任何地方 */
(function () {
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const de = document.documentElement;
  const night = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
  const apply = () => {
    const lv = +ls.get('xj-warm') || 0, auto = ls.get('xj-warm-auto') === '1', dim = +ls.get('xj-dim') || 0;
    const w = auto ? (night() ? (lv || 2) : 0) : lv;
    if (w) de.dataset.warm = w; else delete de.dataset.warm;
    if (dim) de.dataset.dim = dim; else delete de.dataset.dim;
  };
  apply();
  setInterval(apply, 5 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });

  const LV = ['關', '輕', '中', '強'];
  const sw = (cls, label) => `<button type="button" class="thm-ct eye-sw ${cls}" role="switch" aria-checked="false"><span class="tsw" aria-hidden="true"><span class="tsw-k"></span></span>${label}</button>`;
  const grid = (key, names) => `<div class="rt-g rt-g4 eye-g" data-g="${key}">` + names.map((n, i) => `<button type="button" role="menuitemradio" data-v="${i}">${n}</button>`).join('') + '</div>';
  const html = () => '<div class="eye">'
    + '<p class="thm-tt">暖色護眼（減少藍光）</p>' + grid('xj-warm', LV)
    + sw('eye-auto', '只在晚上變暖（晚上 7 點到早上 6 點）')
    + '<p class="thm-tt">螢幕再暗一點</p>' + grid('xj-dim', LV)
    + sw('eye-rest', '每 25 分鐘提醒我休息眼睛')
    + '<p class="thm-tip">手機亮度調到最低還太亮時，用「螢幕再暗一點」。暖色會讓畫面偏黃，晚上看比較不刺眼、也比較好入睡。</p></div>';
  const mark = menu => {
    menu.querySelectorAll('.eye-g').forEach(g => { const v = String(+ls.get(g.dataset.g) || 0); g.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', b.dataset.v === v)); });
    const a = menu.querySelector('.eye-auto'); if (a) a.setAttribute('aria-checked', ls.get('xj-warm-auto') === '1');
    const r = menu.querySelector('.eye-rest'); if (r) r.setAttribute('aria-checked', ls.get('xj-rest') === '1');
  };
  /* 回傳 true 表示這個點擊是護眼設定，選單不用關 */
  const click = (menu, t) => {
    const b = t.closest('.eye-g button, .eye-sw'); if (!b || !menu.contains(b)) return false;
    if (b.classList.contains('eye-auto')) {
      const on = ls.get('xj-warm-auto') !== '1'; ls.set('xj-warm-auto', on ? '1' : '0');
      if (on && !(+ls.get('xj-warm'))) ls.set('xj-warm', '2');   /* 打開「只在晚上」時還沒選強弱，先用「中」 */
    } else if (b.classList.contains('eye-rest')) {
      const on = ls.get('xj-rest') !== '1'; ls.set('xj-rest', on ? '1' : '0'); rest.reset();
    } else ls.set(b.closest('.eye-g').dataset.g, b.dataset.v);
    apply(); mark(menu); return true;
  };

  /* 休息提醒：畫面開著、最近 3 分鐘內有在捲動或點、或影片正在播，才算在看；離開 5 分鐘以上就重新算 */
  const rest = (() => {
    let used = 0, lastAct = Date.now(), hiddenAt = 0, el = null;
    const act = () => { lastAct = Date.now(); };
    ['scroll', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, act, { passive: true, capture: true }));
    document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else { if (hiddenAt && Date.now() - hiddenAt > 5 * 60e3) used = 0; act(); } });
    const show = () => {
      if (!el) {
        el = document.createElement('div'); el.className = 'eye-rest-t'; el.setAttribute('role', 'status');
        el.innerHTML = '<span>已經看了 25 分鐘，看看遠方 20 秒，讓眼睛休息一下吧。</span>';
        /* 12/11 使用者要求：提示不要 ✕，點一下畫面任何地方就收起（跳出來的 0.4 秒內不算） */
        document.addEventListener('pointerdown', () => { if (!el.hidden && Date.now() - el._at > 400) el.hidden = true; }, true);
        addEventListener('keydown', e => { if (e.key === 'Escape') el.hidden = true; });
        document.body.appendChild(el);
      }
      el._at = Date.now(); el.hidden = false; clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 20000);
    };
    setInterval(() => {
      if (ls.get('xj-rest') !== '1' || document.hidden) return;
      if (window.__xjPlaying || Date.now() - lastAct < 3 * 60e3) used += 30;
      if (used >= 25 * 60) { used = 0; show(); }
    }, 30000);
    return { reset: () => { used = 0; } };
  })();

  /* 沒有網路時也能讀看過的卷（只存這個網站自己的頁面和字型，影片不存） */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const me = document.currentScript && document.currentScript.src;
    if (me) addEventListener('load', () => { navigator.serviceWorker.register(new URL('../sw.js', me)).catch(() => {}); });
  }

  window.xjEye = { html, mark, click, apply };
})();

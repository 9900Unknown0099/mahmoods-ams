/* Mahmoods AMS — privacy-friendly site stats (visits, time, downloads, ratings, help votes).
   Needs the Supabase project from supabase-setup.sql. Fill in the two values below. */
(() => {
  const URL_ = 'https://gshewksuyjjmtmegwhxr.supabase.co';        // e.g. https://abcd1234.supabase.co
  const KEY  = 'sb_publishable_x-RQoFov7ZeNo3eK1g3QQA_2peIEcUO';   // the public "anon" key (safe in a website)
  const START = 0;                          // add a number here if you want to start the counter above 0
  const ok = URL_.startsWith('http') && KEY.length > 20;
  const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  const $$ = (s) => [...document.querySelectorAll(s)];
  const off = localStorage.getItem('ams_notrack') === '1' || navigator.doNotTrack === '1';
  const rnd = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  const id = (st, k) => { try { let v = st.getItem(k); if (!v) st.setItem(k, v = rnd()); return v; } catch (e) { return rnd(); } };
  const vid = id(localStorage, 'ams_vid'), sid = id(sessionStorage, 'ams_sid');
  const q = new URLSearchParams(location.search);
  if (q.get('src')) try { sessionStorage.setItem('ams_src', q.get('src')); } catch (e) {}
  const src = (() => { try { return sessionStorage.getItem('ams_src') || (document.referrer ? 'web' : 'direct'); } catch (e) { return 'direct'; } })();
  const device = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'phone' : 'computer';
  const page = location.pathname.split('/').pop() || 'index.html';

  function send(name, data) {
    if (!ok || off) return;
    try {
      fetch(URL_ + '/rest/v1/events', { method: 'POST', keepalive: true, headers: { ...H, Prefer: 'return=minimal' },
        body: JSON.stringify({ vid, sid, name, page, src, device, data: data || {} }) }).catch(() => {});
    } catch (e) {}
  }
  window.AMSTrack = send;

  /* page view + time on page (only while the tab is visible) */
  send('view');
  let shown = document.visibilityState === 'visible' ? Date.now() : 0, secs = 0, sent = false;
  const flush = () => { if (shown) { secs += (Date.now() - shown) / 1000; shown = 0; } if (!sent && secs >= 2) { sent = true; send('time', { sec: Math.round(secs) }); } };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(); else { shown = Date.now(); sent = false; secs = 0; }
  });
  addEventListener('pagehide', flush);

  /* download clicks */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href$=".apk"]');
    if (!a) return;
    const m = a.getAttribute('href').match(/v([\d.]+)\.apk/);
    send('download', { version: m ? m[1] : 'unknown' });
    setTimeout(refresh, 1500);
    setTimeout(showStar, 1400);
  });


  /* GitHub star card: shown after a download starts. Never blocks the download. */
  const REPO = 'https://github.com/9900Unknown0099/mahmoods-ams-website';
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href*="github.com/9900Unknown0099"]'); if (a) { send('star_click', { from: 'link' }); try { localStorage.setItem('ams_starred', '1'); } catch (x) {} } });
  function showStar() {
    try { if (localStorage.getItem('ams_starred') || Date.now() - (+localStorage.getItem('ams_star_later') || 0) < 6048e5 || document.getElementById('starcard')) return; } catch (x) {}
    const s = document.createElement('style');
    s.textContent = '#starcard{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translate(-50%,140%);width:min(440px,calc(100% - 28px));background:#000;color:#fff;border-radius:24px;padding:20px 22px;z-index:300;box-shadow:0 24px 70px rgba(0,0,0,.35);transition:transform .7s cubic-bezier(.16,1,.3,1);font-family:Inter,sans-serif}#starcard.on{transform:translate(-50%,0)}#starcard b{display:block;font-size:18px;letter-spacing:-.02em;margin-bottom:4px}#starcard p{margin:0 0 14px;color:#a1a1a6;font-size:14.5px;line-height:1.45}#starcard .r{display:flex;gap:10px}#starcard a,#starcard button{flex:1;text-align:center;border-radius:999px;padding:12px 10px;font:700 15px Inter,sans-serif;cursor:pointer;border:1px solid #333}#starcard a{background:#fff;color:#000;border-color:#fff}#starcard button{background:transparent;color:#fff}';
    document.head.appendChild(s);
    const c = document.createElement('div'); c.id = 'starcard'; c.setAttribute('role', 'dialog');
    c.innerHTML = '<b>Your download has started ⬇️</b><p>If Mahmoods AMS is useful, a ⭐ on GitHub helps other students find it. Totally optional.</p><div class="r"><a href="' + REPO + '" target="_blank" rel="noopener">⭐ Star on GitHub</a><button type="button">Maybe later</button></div>';
    document.body.appendChild(c); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
    c.querySelector('button').onclick = () => { try { localStorage.setItem('ams_star_later', Date.now()); } catch (x) {} send('star_dismiss'); c.classList.remove('on'); setTimeout(() => c.remove(), 800); };
    c.querySelector('a').addEventListener('click', () => setTimeout(() => c.remove(), 300));
    setTimeout(() => { if (c.isConnected) c.querySelector('button').click(); }, 20000);
  }

  /* live download counter: <b data-dl-count>…</b> */
  let shownN = null;
  function paint(n) {
    $$('[data-dl-count]').forEach((el) => {
      const from = shownN == null ? 0 : shownN, t0 = performance.now(), d = shownN == null ? 1400 : 600;
      const step = (t) => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(from + (n - from) * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    shownN = n;
  }
  function refresh() {
    if (!ok) return;
    fetch(URL_ + '/rest/v1/rpc/get_download_count', { method: 'POST', headers: H, body: '{}' })
      .then((r) => r.json()).then((n) => { if (typeof n === 'number' && n + START !== shownN) paint(n + START); }).catch(() => {});
  }
  refresh(); setInterval(refresh, 30000);

  /* rating card: <div id="rate"></div> */
  const box = document.getElementById('rate');
  if (box) {
    const css = document.createElement('style');
    css.textContent = '.rt{background:#fff;border-radius:28px;padding:40px 28px;text-align:center}.rt h2{font-size:clamp(28px,4vw,44px);font-weight:800;letter-spacing:-.04em;margin:0 0 8px}.rt p{color:#6e6e73;margin:0 0 22px}.rt .st button{all:unset;cursor:pointer;font-size:42px;color:#d2d2d7;padding:0 4px;transition:transform .2s,color .2s}.rt .st button.on{color:#000}.rt .st button:hover{transform:scale(1.15)}.rt textarea{width:100%;max-width:520px;min-height:90px;margin-top:18px;border:1px solid #d2d2d7;border-radius:18px;padding:14px 16px;font:500 16px Inter,sans-serif;resize:vertical}.rt .go{display:none;margin:16px auto 0;background:#000;color:#fff;border:0;border-radius:999px;padding:13px 28px;font:700 16px Inter,sans-serif;cursor:pointer}.rt .ty{font-weight:700;font-size:20px}';
    document.head.appendChild(css);
    const done = localStorage.getItem('ams_rated');
    box.innerHTML = done ? '<div class="rt"><div class="ty">Thank you for rating us ✓</div></div>' :
      '<div class="rt"><h2>How is Mahmoods AMS?</h2><p>Your rating helps us improve and helps others trust the app.</p><div class="st">' +
      [1, 2, 3, 4, 5].map((n) => '<button data-n="' + n + '" aria-label="' + n + ' stars">★</button>').join('') +
      '</div><textarea placeholder="Anything we should fix or add? (optional)" maxlength="400" hidden></textarea><button class="go">Send feedback</button></div>';
    let stars = 0;
    const ta = box.querySelector('textarea'), go = box.querySelector('.go');
    box.querySelector('.st') && box.querySelector('.st').addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]'); if (!b) return; stars = +b.dataset.n;
      box.querySelectorAll('.st button').forEach((x) => x.classList.toggle('on', +x.dataset.n <= stars));
      ta.hidden = false; go.style.display = 'block';
    });
    go && go.addEventListener('click', () => {
      send('rating', { stars, comment: ta.value.trim().slice(0, 400) });
      try { localStorage.setItem('ams_rated', '1'); } catch (e) {}
      box.innerHTML = '<div class="rt"><div class="ty">Thank you for rating us ✓</div></div>';
    });
  }
})();

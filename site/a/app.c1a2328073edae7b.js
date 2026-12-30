/* Dreamthread home: scroll-scrubbed Atlas film with live HTML pinned to the monitor screen and book pages. */
(() => {
  'use strict';
  const FPS = 24, FRAMES = 846, FILM_W = 1280, FILM_H = 720;
  const $ = (id) => document.getElementById(id);
  let video = $('film');                                       // replaced by the watchdog if the browser breaks it
  const stage = $('stage'), track = $('experience'), poster = $('poster');
  const screenEl = $('screen'), siteEl = $('site'), frameBefore = $('frame-before'), stillBefore = $('still-before'), frameAfter = $('frame-after'), movie = $('screen-movie'), frameBook = $('frame-book');
  const addr = $('addr'), openLink = $('open-example'), bookSource = $('book-source');
  const pageL = $('page-left'), pageR = $('page-right'), copy = $('copy'), pricing = $('pricing-card');
  const loader = $('loader'), loaderText = $('loader-text'), loaderBar = $('loader-bar');
  const motionBtn = $('motion'), playBtn = $('play'), chapterLabel = $('chapter-label');

  // Scroll progress -> film frame. Holds get extra scroll so the website, book pages and pricing can be read.
  // Track units (vh) per film segment; camera moves keep their pace, the two static zooms are only a short beat so
  // scrolling carries straight on (the monitor movie plays on its own clock for visitors who stop to watch).
  // Book examples: short scroll-scrubbed clips on the right page (desktop and phones), one after another through the
  // book stop.
  // The pool: every page load shows BOOK_SET_SIZE of these, picked at random and in random order (owner, 2026-11-24),
  // never both of a BOOK_NEVER_TOGETHER pair (claymation robot + baby dragon, pixel-art ramen + anime train). ?set=id,id,id picks them (tests, demos).
  // back = the turned page's copy when the clip comes after a turn (kicker numbered by position; PLACEHOLDER wording).
  const BOOK_POOL = [
    { id: 'robot', src: 'https://dreamthread-media.draftingboard.dev/a/ex1-claybot-v02.99cfe19247dc8dc5.mp4', frames: 81, fps: 16, name: 'claymation robot',
      back: { title: 'Claymation', body: 'Handmade clay, thumbprints and all.' } },
    { id: 'dragon', src: 'https://dreamthread-media.draftingboard.dev/a/ex2-dragon-v01.77011f01231742c8.mp4', frames: 81, fps: 16, name: 'baby dragon',
      back: { title: 'Animated<br>3D', body: 'Characters with personality, lit like a feature film.' } },
    { id: 'train', src: 'https://dreamthread-media.draftingboard.dev/a/ex3-train-v01.b927c90b1ee61d83.mp4', frames: 81, fps: 16, name: 'anime train platform',
      back: { title: 'Hand-drawn<br>anime', body: 'Ink lines and painted skies, in motion.' } },   // PLACEHOLDER wording
    // a comic page: ONE chase clip shown as consecutive time slices in panels of different sizes and framings (same
    // characters in every panel); the clip's share of the scroll plays one panel at a time, finished panels freeze.
    // box = [x, y, w, h] in page px (700 x 1150); frames = [first, last]; crop = [zoom, focus x %, focus y %];
    // sfx = [text, x, y] relative to the panel (HTML, stays crisp)
    { id: 'comic', src: 'https://dreamthread-media.draftingboard.dev/a/ex4-chase-v01.9c65d366a69a4d67.mp4', frames: 81, fps: 16, name: 'comic rooftop chase',
      comic: [
        { box: [24, 24, 652, 300], frames: [0, 14], crop: [1.0, 50, 45] },
        { box: [24, 336, 300, 420], frames: [14, 28], crop: [1.9, 45, 62] },
        { box: [336, 336, 340, 420], frames: [28, 42], crop: [2.0, 38, 18], sfx: ['ZZAP!', 30, 290] },
        { box: [24, 768, 652, 160], frames: [42, 54], crop: [1.4, 45, 70] },
        { box: [24, 940, 652, 186], frames: [54, 80], crop: [1.2, 50, 45], sfx: ['KA-BOOM!', 330, 40] },
      ],
      back: { title: 'Comic<br>book', body: 'Ink, halftone and motion lines, panel by panel.' } },   // PLACEHOLDER wording
    { id: 'ramen', src: 'https://dreamthread-media.draftingboard.dev/a/ex6-ramen-v01.4f136eb42ab62730.mp4', frames: 81, fps: 16, name: 'pixel-art ramen stand',
      back: { title: 'Pixel<br>art', body: 'Retro 16-bit sprites, rain and neon.' } },   // PLACEHOLDER wording
    { id: 'owl', src: 'https://dreamthread-media.draftingboard.dev/a/ex7-owl-v02.983f29b8041f899b.mp4', frames: 81, fps: 16, name: 'paper-cutout owl',
      back: { title: 'Paper<br>cutout', body: 'Layered cardstock, backlit like a little stage.' } },   // PLACEHOLDER wording
    { id: 'swan', src: 'https://dreamthread-media.draftingboard.dev/a/ex9-dancer-v04.5f0af6ceafadaf95.mp4', frames: 81, fps: 16, name: 'pencil sketch ballerina',
      back: { title: 'Pencil<br>sketch', body: 'A drawing that comes alive on the page.' } },   // PLACEHOLDER wording
  ];
  const BOOK_SET_SIZE = 3;                                        // fixed: the track length (styles.css) depends on it
  const BOOK_NEVER_TOGETHER = [['robot', 'dragon'], ['ramen', 'train']];   // owner: never both of a pair in one visit
  function pickBookSet() {
    const byId = (id) => BOOK_POOL.find((c) => c.id === id);
    const asked = (new URLSearchParams(location.search).get('set') || '').split(',').map(byId).filter(Boolean);
    if (asked.length === BOOK_SET_SIZE) return asked;
    const pool = BOOK_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const set = [];
    for (const c of pool) {
      if (set.length === BOOK_SET_SIZE) break;
      if (BOOK_NEVER_TOGETHER.some((pair) => pair.includes(c.id) && set.some((x) => x.id !== c.id && pair.includes(x.id)))) continue;
      set.push(c);
    }
    return set;
  }
  const BOOK_CLIP_LIST = pickBookSet().map((c, i) => ({ ...c, style: c.back.title, back: i ? { kicker: 'STYLE ' + (i + 1), ...c.back } : null }));
  const BOOK_CLIPS = BOOK_CLIP_LIST;
  // Book stop: the open book holds while scrolling plays the book example clips on its right page (owner, 2026-11-24),
  // and between clips the right page turns over to the left like a real page (owner chose "a": the turned page's back
  // carries the next style). 30 vh for the pages to fade in/out + 120 vh per clip + 50 vh per page turn.
  const BOOK_TURN = 50 / 120;                                    // a page turn's share of the stop, relative to one clip
  const BOOK_HOLD_VH = Math.round(30 + 120 * BOOK_SET_SIZE + 50 * (BOOK_SET_SIZE - 1));   // also with ?book= (track length = styles.css)
  const SEGMENTS = [[100, 182], [200, 30], [239, 56], [380, 140], [452, 84], [487, BOOK_HOLD_VH], [559, 70], [719, 154], [845, 168], [845, 100]];
  const TRACK_VH = SEGMENTS.reduce((n, s) => n + s[1], 0);   // 1474 with 3 book clips (2 turns); styles.css #experience height must match
  // (the monitor hold is short: at full size the scroll is handed to the live example, see "scroll handover")
  const KEYS = [[0, 0]]; { let acc = 0; for (const [f, u] of SEGMENTS) { acc += u; KEYS.push([acc / TRACK_VH, f]); } }
  // progress at which the film reaches frame f (beats below are keyed to film frames, not raw progress)
  function P(f) { for (let i = 1; i < KEYS.length; i++) { const [p0, f0] = KEYS[i - 1], [p1, f1] = KEYS[i]; if (f <= f1 && f1 > f0) return p0 + (p1 - p0) * (f - f0) / (f1 - f0); } return 1; }
  const CHAPTERS = [
    { to: P(100), label: '01 / THE STUDIO', eyebrow: 'DREAMTHREAD / A NEW PERSPECTIVE', title: 'Turn a stale site <br>into a living story.', body: 'We turn your static website into a scroll-driven story your visitors step into.' },
    { to: P(150), label: '01 / YOUR WEBSITE', eyebrow: '01 / YOUR WEBSITE', title: 'Start with your <br>static site.', body: 'Keep what makes your business yours: your identity, photographs and words.' },
    { to: P(239), label: '01 / YOUR WEBSITE', eyebrow: '01 / YOUR WEBSITE', title: 'Make it a story <br>people step into.', body: 'Same content. A completely different experience.' },
    { to: P(559), label: '02 / YOUR STORY', eyebrow: '02 / YOUR STORY, YOUR STYLE', title: 'Stories worth <br>opening.', body: 'Cartoon charm, realistic 3D or a hyper-realistic finish: the style that serves your story.' },
    { to: P(845), label: '03 / YOUR NEXT CHAPTER', eyebrow: '03 / YOUR NEXT CHAPTER', title: 'Two ways <br>to begin.', body: 'A considered template, or a story all your own.' },
    { to: 1.01, label: '03 / PRICING', eyebrow: '', title: '', body: '' },
  ];

  // ---------- monitor example ----------
  // Default (desktop): the live 3D scroll example, URL-driven (?story=, default ../reframe-v15/). A Dreamthread scroll
  // example (a page with #website and its #progress slider) is shown website-only, full frame, and its own redesign
  // progress is driven by the main scroll: the dated site as the monitor fills the view, then the redesign and its
  // camera film; scrolling back reverses it. Other pages are shown as they are and scrolled (?depth=).
  // Phones and slow connections play the 1.6 MB recording of the same example instead (record-example.cjs), from
  // when the monitor reaches full size, at its own pace.
  const qs = new URLSearchParams(location.search);
  // a phone held sideways (touch, short) counts as a phone: lighter media, the recording on the monitor
  const PHONE_SCREEN = matchMedia('(max-width: 768px), (pointer: coarse) and (max-height: 500px)').matches;
  const LIGHT_DEVICE = PHONE_SCREEN || !!(navigator.connection || {}).saveData || /(^|-)2g$/.test((navigator.connection || {}).effectiveType || '');
  const MOVIE_MODE = LIGHT_DEVICE;
  // how far inside the monitor glass the website stops (film px; ~1.2 screen px each on a laptop; owner picked 7): a dark screen rim
  // shows all round, as on a real display. ?inset= overrides it (0-12) for tuning.
  const SCREEN_INSET = Math.min(12, Math.max(0, parseFloat(qs.get('inset')) || 7));
  const MOVIE = { src: 'https://dreamthread-media.draftingboard.dev/a/example-stillform.ede5144e7f535c48.mp4', poster: 'a/example-stillform-start.5e9022a7ff83ecbc.jpg', page: new URL('../reframe-v15/', location.href) };
  const MOVIE_START_P = P(96), MOVIE_RESET_P = P(77), MOVIE_SWITCH_T = 1.6;   // full-size monitor; morph begins ~1.5 s in
  let movieStarted = false;

  // ---------- URL-driven examples ----------
  // ?example=NAME picks one of these. Anything else (unknown, twice, an address) shows the first one. No address is ever taken from the URL.
  const EXAMPLES = Object.freeze({ stillform: '../reframe-v15/' });
  const params = new URLSearchParams(location.search);
  const named = params.getAll('example'), EXAMPLE = named.length === 1 && Object.hasOwn(EXAMPLES, named[0]) ? named[0] : 'stillform';
  const EX = { before: null, after: new URL(EXAMPLES[EXAMPLE], location.href) };
  // the example's dated site (first frame of the recording), shown until the live page is ready
  const stillUrl = EXAMPLE === 'stillform' ? new URL('a/example-stillform-start.5e9022a7ff83ecbc.jpg', location.href) : null;
  // the layer the monitor shows before the switch: live page, still image, or nothing (story shown throughout)
  const beforeEl = MOVIE_MODE ? null : (stillUrl ? stillBefore : null);
  if (beforeEl) beforeEl.hidden = false;
  if (MOVIE_MODE) {
    movie.hidden = false; movie.style.opacity = '1';
    movie.addEventListener('timeupdate', () => wake());
    movie.addEventListener('ended', () => wake());
  } else frameAfter.hidden = false;
  EX.before = EX.after;                         // address bar / open link: the still is the story's start
  const bookStill = $('book-still'); bookStill.className = 'book-still';
  let BOOK_STILL = null;                                        // set by the connection check (film loading)
  const DEPTH = Math.min(1, Math.max(0, parseFloat(params.get('depth')) || 0.6));
  const label = (u) => u.origin === location.origin ? u.pathname.replace(/^\//, 'localhost/') : (u.host + u.pathname).replace(/\/$/, '');
  bookSource.textContent = 'One story. Many ways to tell it.';
  if (BOOK_CLIPS.length) {                                       // left-page style list = this visit's clips (PLACEHOLDER names, plan 4b)
    const ul = pageL.querySelector('ul');
    if (ul) ul.replaceChildren(...BOOK_CLIPS.map((c) => { const li = document.createElement('li'); li.textContent = c.style.replace(/<br>/g, ' '); return li; }));
  }
  // Firefox on macOS drops glyphs of large text inside the book page's projective matrix3d (owner screenshot,
  // Firefox 159: "You" / "Com" / "Pixel a"); images in the same transform are fine. So in Firefox the page text is
  // drawn into a canvas laid out by the browser itself (each word where the HTML put it) and the HTML text is hidden.
  // ?textcanvas=1 forces it on (any browser), ?textcanvas=0 off.
  const TEXT_CANVAS = params.get('textcanvas') ? params.get('textcanvas') === '1' : /Firefox\//.test(navigator.userAgent);
  // painted when the page is about to show (not at load): a page that starts in the static view (reduced motion) has
  // no layout yet (#experience hidden), so a load-time paint came out empty (owner, Firefox 160, v66)
  function paintText(root) {                                    // root: #page-left or a .leaf-back (700x1150)
    if (!TEXT_CANVAS) return;
    if (!root.offsetWidth || !root.offsetHeight) { root._needsPaint = true; return; }   // not laid out: try again on show
    root.querySelectorAll(':scope li:not(.dashed)').forEach((li) => {       // the '— ' marker as real text, so it is drawn
      const d = document.createElement('span'); d.className = 'dash'; d.textContent = '— '; li.prepend(d); li.classList.add('dashed');
    });
    let c = root.querySelector(':scope > canvas.text-canvas');
    if (!c) { c = document.createElement('canvas'); c.className = 'text-canvas'; root.prepend(c); }
    const k = 2, w = root.offsetWidth, h = root.offsetHeight;    // drawn at 2x: the page is shown smaller, never larger
    c.width = w * k; c.height = h * k;
    const g = c.getContext('2d'); g.scale(k, k);
    const flat = [...new Set([root, pageL])], saved = flat.map((e) => e.style.transform);
    flat.forEach((e) => { e.style.transform = 'none'; });       // measure in the page's own (flat) pixels
    const o = root.getBoundingClientRect(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!el || (el.closest('.leaf-back') || root) !== root || !/\S/.test(n.data)) continue;   // a turned page paints its own
      const cs = getComputedStyle(el);
      g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      g.fillStyle = cs.color; g.textBaseline = 'alphabetic';
      if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      for (const m of n.data.matchAll(/\S+/g)) {
        range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const r = range.getClientRects()[0]; if (!r) continue;
        const word = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0], mt = g.measureText(word);
        const asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent;
        // the word's box is the font's content area: its baseline sits 'ascent' below the top (scaled if they differ)
        const base = asc && desc ? r.top + r.height * asc / (asc + desc) : r.bottom - r.height * 0.22;
        g.fillText(word, r.left - o.left, base - o.top);
      }
    }
    flat.forEach((e, i) => { e.style.transform = saved[i]; });
    root.classList.add('canvas-text'); root._needsPaint = false;
  }
  const repaintText = () => { pageL._needsPaint = true; leafBacks.forEach((el) => { if (el) el._needsPaint = true; }); };
  if (TEXT_CANVAS) { pageL._needsPaint = true; if (document.fonts) { document.fonts.ready.then(repaintText); document.fonts.addEventListener('loadingdone', repaintText); } }
  for (const el of [frameBefore, frameAfter, frameBook]) el.addEventListener('load', () => {
    el._k = undefined; el.dataset.loaded = '1'; el._prog = null;
    try { bridgeFrames(el.contentWindow); } catch (e) { /* cross-origin */ }
    if (el === frameAfter) { if (adaptExample(el)) el.dataset.example = '1'; else if (frameMax() > 300) el.dataset.example = 'scroll'; }
    try { const st = el.contentDocument.createElement('style'); st.textContent = 'html{scrollbar-width:none}::-webkit-scrollbar{display:none}'; el.contentDocument.head.appendChild(st); } catch (e) { /* cross-origin */ }
    wake();
  });
  function loadFrame(el, url) {
    if (el.dataset.src) return;
    el.dataset.src = url.href; el.src = url.href;
    // hook the new document as soon as it exists, before its scripts run (bridgeFrames)
    const t0 = performance.now(), iv = setInterval(() => {
      let w = null; try { w = el.contentWindow; if (w && w.location.href === 'about:blank') w = null; } catch (e) { clearInterval(iv); return; }
      if (w) bridgeFrames(w);
      if ((w && w.__dtBridged) || el.dataset.loaded === '1' || performance.now() - t0 > 20000) clearInterval(iv);
    }, 4);
  }
  // Safari slows or stops requestAnimationFrame inside an embedded page it judges not visible (ours sits in a 3D-
  // transformed layer behind the film's see-through hole), which freezes everything an example animates per frame:
  // reframe-v15's camera film seeks, Siam Ember's frame animation. The main page is visible, so run the embedded
  // page's animation frames on the main page's clock (same origin). Its own native frame rate is still measured,
  // for ?debug=1 (example.nativeFramesPerSecond).
  function bridgeFrames(w) {
    if (w.__dtBridged) return;
    try {
      const nativeRaf = w.requestAnimationFrame.bind(w), stats = { n: 0, since: performance.now(), fps: null };
      const count = () => { stats.n++; nativeRaf(count); }; nativeRaf(count);
      setInterval(() => { const now = performance.now(); stats.fps = Math.round(stats.n * 1000 / (now - stats.since)); stats.n = 0; stats.since = now; }, 2000);
      w.requestAnimationFrame = (cb) => requestAnimationFrame(() => { try { cb(w.performance.now()); } catch (e) { w.setTimeout(() => { throw e; }); } });   // errors stay the example's
      w.cancelAnimationFrame = (id) => cancelAnimationFrame(id);
      w.__dtBridged = true; w.__dtFrameStats = stats;
    } catch (e) { /* cross-origin */ }
  }
  // scroll a same-origin page to a fraction of its height; silently skipped for cross-origin pages
  // A Dreamthread scroll example (same origin, has #website + #progress): show only its website, full frame (its own
  // 36 px fake browser bar sits above the frame), and drive its redesign slider instead of scrolling the page.
  // Example timeline in handover units (100..200): dated site, redesign morph, camera film. The example's own progress
  // points (dated / morphEnd / filmEnd) default to the chair example's and are replaced by what the example reports
  // (StillformDemo.status().timeline): each industry has its own length (?industry=thai, ?industry=bnb).
  const EXAMPLE_T = { dated: 0.162, morphFrom: 108, morphTo: 140, filmTo: 200, morphEnd: 0.40, filmEnd: 0.839, units: 1 };
  let exampleV = EXAMPLE_T.dated;
  function adaptExample(el) {
    try {
      const d = el.contentDocument, web = d && d.getElementById('website'), prog = d && d.getElementById('progress');
      if (!web || !prog) return false;
      const st = d.createElement('style');
      st.textContent = '#website{position:fixed!important;left:0!important;top:-36px!important;width:1280px!important;height:796px!important;transform:none!important;margin:0!important;z-index:2147483647!important;box-shadow:none!important}.controls{display:none!important}'   // its demo controls: we drive the slider
        // its film stays rendered (transparent) while hidden: Safari will not load or decode a display:none video
        + '.image-box>video#film[hidden]{display:block!important;opacity:0!important;pointer-events:none!important}';
      d.head.appendChild(st); el._prog = prog; el._pk = -1;
      // its own reduced-motion and resize handlers move it (registered before ours, so ours run straight after them)
      const w = el.contentWindow;
      w.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { if (el === frameAfter && el._shownAt) { coverExampleFilm(el, true); keepExampleInPlace('reduced motion changed'); } });
      w.addEventListener('resize', () => { if (el === frameAfter) keepExampleInPlace('resized'); }, { passive: true });
      try {                                            // this example's own timeline (each industry differs)
        const tl = el.contentWindow.StillformDemo.status().timeline;
        if (tl && tl.filmStart > tl.introEnd) Object.assign(EXAMPLE_T, { dated: tl.introEnd + 0.002, morphEnd: tl.filmStart, filmEnd: tl.filmEnd - 0.001, units: tl.units || 1 });
      } catch (e) { /* older example without a status API: keep the defaults */ }
      // Safari honours the example film's preload="none" and never loads it while it is hidden, so the example's
      // decode times out and its camera film (push-in and pan to the chair) never appears. Ask for the data, and give
      // it a muted play/pause as loading starts (muted playback needs no click) so the first frame decodes.
      const fv = d.getElementById('film');
      if (fv) {
        fv.preload = 'auto';
        fv.addEventListener('loadstart', () => kickFilm(fv));
        if (fv.getAttribute('src') && fv.readyState < 2) { fv.load(); }   // it started loading before we got here
      }
      return true;
    } catch (e) { return false; }
  }
  // Two kinds of live example on the monitor: '1' = a Dreamthread example with a redesign slider (#website + #progress),
  // driven through its slider; 'scroll' = any other same-origin page that scrolls,
  // driven by scrolling that page itself, top to bottom, during the handover.
  const isSliderEx = () => frameAfter.dataset.example === '1', isScrollEx = () => frameAfter.dataset.example === 'scroll';
  const isEx = () => isSliderEx() || isScrollEx();
  function frameMax() {                                // how far the embedded page can scroll (0 if cross-origin)
    try { const w = frameAfter.contentWindow, d = w.document.scrollingElement || w.document.documentElement; return Math.max(0, d.scrollHeight - w.innerHeight); } catch (e) { return 0; }
  }
  function kickFilm(fv) {                              // muted play/pause: Safari then loads and decodes the first frame
    try { const pr = fv.play(); if (pr) pr.then(() => fv.pause()).catch(() => {}); } catch (e) { /* ignore */ }
  }
  // Coming back after a long absence (see onReturn): refresh the example's camera film too, before the visitor scrolls,
  // with the example's own reload from the copy it already downloaded (its Retry). Only if its film had loaded.
  // The example can move itself while nobody scrolls (a reduced-motion change puts it in its static view at the film
  // start; its resize handler recomputes progress): every 0.5 s re-enable its motion and put it back where it belongs.
  // `now` = straight after the example's own handler moved it (same task, so the moved state is never painted).
  function keepExampleInPlace(now) {
    if (MOVIE_MODE || reduced || !filmReady || !isSliderEx() || !frameAfter._shownAt) return;
    try {
      optInMotion(frameAfter);
      const demo = frameAfter.contentWindow.StillformDemo;
      if (demo && Math.abs(demo.get() - exampleV) > 0.004) {
        frameAfter._pk = -1;
        if (now) { driveExample(frameAfter, exampleV); note('example put back in place (' + now + ')'); } else wake();
      }
    } catch (e) { /* not ready */ }
  }
  // While the example reloads its camera film it hides it, and its poster (the chair, zoomed out) showed through for a
  // moment: a visible jump. Cover the film with a still of its current frame until the reloaded film shows again.
  function coverExampleFilm(el, evenHidden) {   // evenHidden: its handler has just hidden it (the frame is still there)
    try {
      const w = el.contentWindow, d = w.document, fv = d.getElementById('film');
      if (!fv || (fv.hidden && !evenHidden) || fv.readyState < 2 || !fv.videoWidth || exampleV < EXAMPLE_T.morphEnd) return;
      let c = d.getElementById('dt-cover');
      if (!c) { c = d.createElement('canvas'); c.id = 'dt-cover'; c.setAttribute('aria-hidden', 'true'); }
      c.width = fv.videoWidth; c.height = fv.videoHeight;
      const g = c.getContext('2d'); g.drawImage(fv, 0, 0);
      const px = g.getImageData(0, c.height >> 1, c.width, 1).data;   // a lost decoder draws nothing: no cover then
      let lit = 0; for (let i = 0; i < px.length; i += 16) lit += px[i] + px[i + 1] + px[i + 2] > 30 ? 1 : 0;
      if (lit < 8) { c.remove(); return; }
      const cs = w.getComputedStyle(fv);
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;object-fit:' + cs.objectFit
        + ';object-position:' + cs.objectPosition + ';background:' + cs.backgroundColor;
      fv.after(c); el._cover = { at: performance.now(), v: exampleV, seen: 0 };
    } catch (e) { /* not ready */ }
  }
  function uncoverExampleFilm(el, force) {
    const cv = el._cover; if (!cv) return;
    try {
      const w = el.contentWindow, d = w.document, fv = d.getElementById('film'), st = w.StillformDemo.status();
      const back = fv && !fv.hidden && st.ready && fv.readyState >= 2 && !fv.seeking;
      cv.seen = back ? cv.seen + 1 : 0;
      if (!force && cv.seen < 3 && Math.abs(exampleV - cv.v) < 0.01 && performance.now() - cv.at < 4000) return;
      const c = d.getElementById('dt-cover'); if (c) c.remove();
    } catch (e) { /* ignore */ }
    el._cover = null;
  }
  function refreshExampleFilm(why) {
    if (MOVIE_MODE || !isSliderEx()) return;
    try {
      const w = frameAfter.contentWindow, st = w.StillformDemo && w.StillformDemo.status(), b = w.document.getElementById('retry-film');
      const fv = w.document.getElementById('film');
      note('return: example ' + (st ? 'ready=' + st.ready + ' failed=' + st.filmFailed + ' static=' + st.staticView + ' recovering=' + st.recovering + ' recoveries=' + st.recoveries : 'no status')
        + (fv ? ' film rs=' + fv.readyState + ' net=' + fv.networkState + (fv.error ? ' err=' + fv.error.code : '') + (fv.hidden ? ' hidden' : '') : '') + ' doc=' + w.document.visibilityState
        + ' frames=' + (w.__dtFrameStats ? w.__dtFrameStats.fps : '?') + '/s');
      if (!st || !b) return;
      if (!st.ready && !st.filmFailed && !st.recovering) { note('example film not refreshed: it had not loaded yet'); return; }
      coverExampleFilm(frameAfter);
      frameAfter._retried = false; b.click(); frameAfter._pk = -1; setTimeout(wake, 60); note('example film refreshed (' + why + ')' + (frameAfter._cover ? ', covered by a still' : ''));
    } catch (e) { /* not ready */ }
  }
  // While the example is in its camera-film part, make sure its film actually loads (Safari): re-kick a stalled load,
  // and if the example has already given up on its film, use its own Retry once.
  function nurseExampleFilm(el, v) {
    try {
      const d = el.contentDocument, fv = d.getElementById('film'), demo = el.contentWindow.StillformDemo;
      if (!fv || v < EXAMPLE_T.morphEnd) { el._filmWait = 0; return; }
      const st = demo && demo.status ? demo.status() : {};
      if (fv.readyState >= 2 && st.ready !== false) { el._filmWait = 0; el._retried = false; return; }   // recovered: Retry may be used again later
      const now = performance.now();
      if (!el._filmWait) { el._filmWait = now; return; }
      if (now - el._filmWait < 1500) return;
      el._filmWait = now;
      if (st.filmFailed && !el._retried) { el._retried = true; note('example film failed (' + (st.lastRecoveryReason || 'decode') + '): retry'); const b = d.getElementById('retry-film'); if (b) b.click(); }
      else if (fv.getAttribute('src')) { note('example film not ready (readyState ' + fv.readyState + '): kick'); kickFilm(fv); }
    } catch (e) { /* cross-origin or not ready */ }
  }
  function exampleProgress(f) {                       // film frame -> the example's own progress (0-1)
    const t = EXAMPLE_T;
    if (f <= t.morphFrom) return t.dated;
    if (f <= t.morphTo) return t.dated + (t.morphEnd - t.dated) * smooth(t.morphFrom, t.morphTo, f);
    return t.morphEnd + 0.001 + (t.filmEnd - t.morphEnd - 0.001) * clamp((f - t.morphTo) / (t.filmTo - t.morphTo));
  }
  // The example falls back to its static view when the system asks for reduced motion (e.g. macOS "Reduce motion"),
  // and then never loads its camera film. The visitor chose the 3D view on this page, so opt the example into motion
  // too, with the example's own "Enable scroll motion" button (as a visitor would on the example's page).
  function optInMotion(el) {
    try {
      const w = el.contentWindow, st = w.StillformDemo && w.StillformDemo.status();
      if (!st || !st.staticView || w.matchMedia('(max-width: 760px)').matches) return;
      const b = w.document.getElementById('enable-motion');
      if (b && (!el._optInAt || performance.now() - el._optInAt > 2000)) {
        el._optInAt = performance.now(); b.click(); el._pk = -1;
        if (el._shownAt) driveExample(el, exampleV);   // its button restarts it at 0: put it back before anything is painted
        setTimeout(wake, 60); note('example was in its static view (reduced motion): enabled its scroll motion');
      }
    } catch (e) { /* not ready */ }
  }
  function driveExample(el, v) {                      // true once the example is ready and driven
    optInMotion(el);
    const sl = el._prog; if (!sl || sl.disabled) return false;
    const k = Math.round(v * 1000); if (el._pk === k) return true;
    el._pk = k;
    // Drive it the way its own page scroll does: StillformDemo.set(). Its slider path (manual) stops playback and hides
    // the camera film on every change, so the film blinked off and on with each scroll step (very jumpy).
    let demo = null; try { demo = el.contentWindow.StillformDemo; } catch (e) { /* ignore */ }
    if (demo && typeof demo.set === 'function') {
      // keep the example's own page scroll at the same point (its formula): it recomputes progress from its scroll on
      // resize, on a reduced-motion change and when motion is re-enabled, which otherwise snapped it to the beginning
      try {
        const w = el.contentWindow, j = w.document.getElementById('journey');
        if (j) { const y = j.getBoundingClientRect().top + w.scrollY - 60 + v * (j.offsetHeight - w.innerHeight + 60); if (Math.abs(w.scrollY - y) >= 1) w.scrollTo({ top: y, behavior: 'instant' }); }
      } catch (e) { /* ignore */ }
      demo.set(v); sl.value = String(k);
    }
    else { sl.value = String(k); sl.dispatchEvent(new Event('input')); }
    return true;
  }
  function scrollFrame(el, frac) {
    const k = Math.round(frac * 1000); if (el._k === k) return;
    try {
      const w = el.contentWindow, d = w.document.scrollingElement || w.document.documentElement;
      if (!d) return; w.scrollTo(0, frac * Math.max(0, d.scrollHeight - w.innerHeight)); el._k = k;
    } catch (e) { el._k = k; }
  }

  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  function frameAt(p) {
    for (let i = 1; i < KEYS.length; i++) {
      const [p0, f0] = KEYS[i - 1], [p1, f1] = KEYS[i];
      if (p <= p1) return f0 + (f1 - f0) * (p1 === p0 ? 0 : (p - p0) / (p1 - p0));
    }
    return FRAMES - 1;
  }
  const progressForFrame = (f) => { for (let i = 1; i < KEYS.length; i++) { const [p0, f0] = KEYS[i - 1], [p1, f1] = KEYS[i]; if (f <= f1 && f1 > f0) return p0 + (p1 - p0) * (f - f0) / (f1 - f0); } return 1; };

  // ---------- homography -> CSS matrix3d ----------
  function solve(A, b) {               // Gaussian elimination, 8x8
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
    return x;
  }
  function inset(q, px) {              // move each edge of a quad px inward (parallel), new corners where they meet
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, L = [];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 4], len = Math.hypot(bx - ax, by - ay) || 1;
      let nx = (by - ay) / len, ny = -(bx - ax) / len;                     // unit normal, pointed inward below
      if (nx * (cx - ax) + ny * (cy - ay) < 0) { nx = -nx; ny = -ny; }
      L.push([ax + nx * px, ay + ny * px, bx + nx * px, by + ny * px]);
    }
    return L.map((_, i) => {                                               // corner i = edge (i-1) x edge i
      const [x1, y1, x2, y2] = L[(i + 3) % 4], [x3, y3, x4, y4] = L[i];
      const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4) || 1e-9;
      const a = x1 * y2 - y1 * x2, b = x3 * y4 - y3 * x4;
      return [(a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d];
    });
  }
  function grow(q, px) {               // move each corner of a quad px outward from its centre
    const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
    return q.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / d * px * 1.5, y + (y - cy) / d * px * 1.5]; });
  }
  function matrix3d(w, h, quad) {      // quad: [[x,y] tl, tr, br, bl] in stage pixels
    const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = quad[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    const [a, bb, c, d, e, f, g, hh] = solve(A, b);
    return `matrix3d(${a},${d},0,${g},${bb},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
  }

  // ---------- layout: film pixels -> stage pixels (object-fit: cover) ----------
  const MAX_SCALE = 2.5;                                        // film shown at most 3200 x 1800 css px
  let W = 0, H = 0, S = 1, OX = 0, OY = 0, trackTop = 0, scrollable = 1;
  function measure() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
    // cover the stage, but on tall/narrow screens never crop more than ~45% of the film's width
    // (the website and book must stay readable); the remainder becomes calm bands above/below.
    S = Math.max(W / FILM_W, Math.min(H / FILM_H, 1.8 * W / FILM_W));
    // on wide/short windows (ultrawide, a short browser window) never crop more than 25% of the film's height (the
    // monitor and the open book were cut off); and never blow the 1280 px film up more than MAX_SCALE (blurry): the
    // remainder becomes calm bands at the sides
    S = Math.min(S, H / (0.75 * FILM_H), MAX_SCALE);
    OX = (W - FILM_W * S) / 2; OY = (H - FILM_H * S) / 2;
    for (const el of [video, poster]) Object.assign(el.style, { width: FILM_W * S + 'px', height: FILM_H * S + 'px', left: OX + 'px', top: OY + 'px' });
    document.body.classList.toggle('bands', OY > 4 || OX > 4); document.body.classList.toggle('bands-x', OX > 4); document.body.classList.toggle('bands-y', OY > 4);
    // progress 0 when the stage first pins (track top reaches the sticky offset), 1 when it is about to release
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    trackTop = track.getBoundingClientRect().top + window.scrollY - stickyTop;
    scrollable = Math.max(1, track.offsetHeight - stage.offsetHeight);
    shownFrame = -1;                   // force overlay re-placement
  }
  const toStage = (q) => q.map(([x, y]) => [OX + x * S, OY + y * S]);

  // ---------- data ----------
  let quads = {}, pages = null;
  const getJSON = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

  // ---------- film loading (Blob: the local server has no byte-range support, so seeking needs the whole file) ----------
  // Phones get a 960x540 encode (4.8 MB instead of 9.5 MB); overlay geometry is in film pixels, so either file fits.
  const conn = navigator.connection || {};
  const SLOW_NET = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  const NARROW = PHONE_SCREEN;
  const FILM_FILE = NARROW ? 'https://dreamthread-media.draftingboard.dev/a/film-960.63ce2b5ae2d17776.mp4' : 'https://dreamthread-media.draftingboard.dev/a/film.24088f2127eaa900.mp4';
  const mb = (n) => (n / 1048576).toFixed(1);
  let filmReady = false, filmLoading = false, filmAbort = null, filmUrl = '';
  async function loadFilm() {
    if (filmLoading || filmReady) return; filmLoading = true;
    filmAbort = new AbortController(); loader.classList.remove('slow');
    const t0 = performance.now();
    try {
      const res = await fetch(FILM_FILE, { signal: filmAbort.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const total = +res.headers.get('content-length') || 0, reader = res.body.getReader(), parts = []; let got = 0;
      for (;;) {
        const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length;
        if (total) {
          loaderBar.style.width = (100 * got / total).toFixed(1) + '%';
          loaderText.textContent = `Loading the 3D film… ${mb(got)} of ${mb(total)} MB`;
          // after 6 s with less than 40% downloaded, suggest the static version more strongly
          loader.classList.toggle('slow', performance.now() - t0 > 6000 && got / total < 0.4);
        }
      }
      filmUrl = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); video.src = filmUrl;
      await new Promise((ok, bad) => { video.addEventListener('loadeddata', ok, { once: true }); video.addEventListener('error', () => bad(new Error('decode')), { once: true }); video.load(); });
      filmReady = true; video.classList.add('ready'); loader.classList.add('done'); requestSeek(true); wake();
    } catch (err) {
      if (err && err.name === 'AbortError') { filmLoading = false; return; }   // visitor switched to the static view
      loaderText.textContent = 'The film could not load. The story and pricing remain readable below.'; loaderBar.parentElement.hidden = true;
      document.body.dataset.filmError = '1';
    }
  }

  // ---------- seeking: coalesce, track the frame actually presented ----------
  let wantFrame = 0, shownFrame = -1, presented = 0;
  function requestSeek(force) {
    if (!filmReady || recovering || !isFinite(video.duration)) return;   // mid-reload: no length yet
    const t = (Math.round(wantFrame) + 0.5) / FPS;              // mid-frame time avoids boundary ambiguity
    if (video.seeking && !force) { if (!seekAt) seekAt = performance.now(); return; }   // stall clock for the watchdog
    if (Math.abs(video.currentTime - t) > 0.5 / FPS || force) { video.currentTime = Math.min(t, video.duration - 0.5 / FPS); seekAt = performance.now(); }
  }
  let frameChain = 0;
  function watchFrames() {
    if (!('requestVideoFrameCallback' in video)) return;
    const id = ++frameChain, v = video;                          // one live chain; older ones stop themselves
    const onFrame = (_, meta) => { if (id !== frameChain || v !== video) return; presented = Math.round(meta.mediaTime * FPS - 0.5); shownAt = performance.now(); wake(); v.requestVideoFrameCallback(onFrame); };
    v.requestVideoFrameCallback(onFrame);
  }
  function attachVideo(v) {
    v.addEventListener('seeked', () => { if (v !== video) return; seekAt = 0; if (!('requestVideoFrameCallback' in v)) { presented = Math.round(v.currentTime * FPS - 0.5); shownAt = performance.now(); } requestSeek(); wake(); });
    v.addEventListener('error', () => { if (v === video && filmReady) recoverFilm('video error'); });
  }
  attachVideo(video); watchFrames();

  // ---------- book example clips ----------
  // Each clip is fetched whole as a Blob (the local server has no byte ranges; all-intra encode, so every frame seeks
  // cleanly), then scrubbed by the page scroll while the book is open: clip i plays over its share of the book stop.
  // Seeks are coalesced; a seek stuck > 1 s, a video error, or coming back after 5+ min reloads the clip from the Blob.
  // Safari: a muted play/pause once loaded so it decodes frames (kickFilm). Reduced motion never calls this (render()).
  const bookClips = BOOK_CLIPS.map((c) => ({ ...c, el: null, url: '', state: 'idle', want: -1, seekAt: 0, reloads: 0 }));
  // Each clip has one or more players (a <video> each, all on the same Blob): one for a plain clip, one per panel
  // for a comic page. c.el is what shows and turns (the video, or the comic page holding the panels).
  function loadBookClips() {
    if (!filmReady) return;
    if (!frameBook.hidden) { frameBook.hidden = true; bookStill.hidden = true; }
    const mk = () => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); return v; };
    for (const c of bookClips) {
      if (c.state !== 'idle') continue;
      c.state = 'loading'; c.players = [];
      if (c.comic) {
        c.el = document.createElement('div'); c.el.className = 'book-comic';
        for (const p of c.comic) {
          const d = document.createElement('div'), v = mk(), [x, y, w, h] = p.box, [z, fx, fy] = p.crop;
          d.className = 'comic-panel'; Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
          Object.assign(v.style, { objectPosition: `${fx}% ${fy}%`, transform: `scale(${z})`, transformOrigin: `${fx}% ${fy}%` });
          d.appendChild(v); c.el.appendChild(d);
          const pl = { v, d, span: p.frames, want: -1, seekAt: 0, sfx: null };
          if (p.sfx) { const t = document.createElement('div'); t.className = 'comic-sfx'; t.textContent = p.sfx[0]; Object.assign(t.style, { left: (x + p.sfx[1]) + 'px', top: (y + p.sfx[2]) + 'px' }); c.el.appendChild(t); pl.sfx = t; }
          c.players.push(pl);
        }
      } else { c.el = mk(); c.el.className = 'book-clip'; c.players.push({ v: c.el, span: [0, c.frames - 1], want: -1, seekAt: 0 }); }
      c.el.style.opacity = '0'; pageR.appendChild(c.el);
      for (const pl of c.players) {
        pl.v.addEventListener('seeked', () => { pl.seekAt = 0; seekPlayer(c, pl); });
        pl.v.addEventListener('error', () => { if (c.state === 'ready') reloadBookClip(c, 'video error'); });
      }
      fetch(c.src).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); }).then((b) => {
        c.url = URL.createObjectURL(b); startPlayers(c);
      }).catch((e) => { c.state = 'failed'; note('book clip failed: ' + c.name + ' ' + e.message); });
    }
  }
  function startPlayers(c) {                                     // (re)load every player from the Blob; ready when all are
    let left = c.players.length;
    for (const pl of c.players) {
      pl.seekAt = 0;
      pl.v.addEventListener('loadeddata', () => { if (--left === 0) { c.state = 'ready'; c.players.forEach((q) => kickFilm(q.v)); seekBookClip(c, true); wake(); } }, { once: true });
      pl.v.src = c.url; pl.v.load();
    }
  }
  // book stop progress q 0..1 (the pages fade in over 452-456 and out over 481-487), in units: clip k plays over
  // [k*step, k*step+1], then the page turns over [k*step+1, (k+1)*step] (step = 1 + BOOK_TURN).
  // the clips play across (almost) the whole book stop: the pages are already on the book before it (from frame 432)
  // and stay on after it (to 507), so no scroll is kept back for fading (owner: the last example paused before the close)
  const BOOK_Q = [453, 486];
  const bookQ = (p) => clamp((p - P(BOOK_Q[0])) / (P(BOOK_Q[1]) - P(BOOK_Q[0])));
  // Page turn: the right page (the current clip) lifts at the spine and turns over to the left (0-90 deg, on the right
  // page, its outer edge toward the viewer), then its back comes down onto the left page (90-0 deg, on the left page),
  // where it stays and shows the next style. Both halves are edge-on at 90 deg, so the hand-over is seamless. The 3D is
  // drawn inside each page's own plane (the film's book is a flat image), shaded as it lifts.
  const TURN_PERSPECTIVE = 3500;
  let bookTurn = { at: -1, deg: 0 };
  const leafBacks = [];                                          // one per turn, on the left page
  function leafBack(k) {
    if (leafBacks[k]) return leafBacks[k];
    const b = bookClips[k + 1].back || {}, el = document.createElement('div');
    el.className = 'leaf-back';
    el.innerHTML = `<p class="kicker"></p><h2></h2><p class="body"></p>`;
    el.querySelector('.kicker').textContent = b.kicker || ''; el.querySelector('h2').innerHTML = b.title || ''; el.querySelector('.body').textContent = b.body || '';
    el.style.zIndex = String(10 + k); pageL.appendChild(el); paintText(el); return (leafBacks[k] = el);
  }
  const lift = (el, deg, origin) => {                            // deg 0 = flat on its page, 90 = edge-on
    el.style.transformOrigin = origin;
    el.style.transform = deg ? `perspective(${TURN_PERSPECTIVE}px) rotateY(${origin.startsWith('0') ? -deg : deg}deg)` : '';
    el.style.filter = deg ? `brightness(${(1 - 0.35 * Math.sin(deg * Math.PI / 180)).toFixed(3)})` : '';
  };
  function scrubBookClips(p) {
    const n = bookClips.length, step = 1 + BOOK_TURN, u = bookQ(p) * (n + (n - 1) * BOOK_TURN);
    const k = Math.min(n - 1, Math.floor(u / step)), r = u - k * step;
    const turning = k < n - 1 && r > 1, t = turning ? clamp((r - 1) / BOOK_TURN) : 0;
    const deg = turning ? 180 * smooth(0, 1, t) : 0;             // eased: the page starts and lands gently
    bookTurn = { at: turning ? k : -1, deg: +deg.toFixed(1) };
    pageR.classList.add('clips');
    bookClips.forEach((c, i) => {
      // frames: clips already turned stay on their last frame, clips not reached yet on their first
      const cr = i < k ? 1 : i > k ? 0 : turning ? 1 : clamp(r);    // this clip's progress 0..1
      c.want = Math.round(cr * (c.frames - 1));
      if (c.players) placePlayers(c, cr);
      if (c.el) {
        const front = turning && i === k, under = turning && i === k + 1;
        const on = c.state === 'ready' && ((i === k && (!turning || deg < 90)) || under);
        c.el.style.opacity = on ? '1' : '0';
        c.el.style.zIndex = front ? '3' : '1';
        lift(c.el, front && deg < 90 ? deg : 0, '0 50%');
      }
      seekBookClip(c);
    });
    for (let j = 0; j < n - 1; j++) {                            // turned pages' backs on the left page
      const done = j < k || (j === k && turning && deg >= 180), now = j === k && turning && deg > 90 && deg < 180;
      if (!done && !now && !leafBacks[j]) continue;
      const el = leafBack(j);
      if (el._needsPaint) paintText(el);
      el.style.visibility = done || now ? 'visible' : 'hidden';
      lift(el, now ? 180 - deg : 0, '100% 50%');
    }
  }
  function placePlayers(c, cr) {                                 // clip progress -> each player's frame (comic: panel by panel)
    if (!c.comic) { c.players[0].want = c.want; return; }
    const n = c.players.length, u = cr * n, k = Math.min(n - 1, Math.floor(u));
    c.players.forEach((pl, j) => {
      const rr = j < k ? 1 : j > k ? 0 : Math.min(1, u - k), [a, b] = pl.span;
      pl.want = Math.round(a + (b - a) * rr);
      pl.d.classList.toggle('on', j <= k);
      if (pl.sfx) pl.sfx.classList.toggle('on', j < k || (j === k && rr > 0.35));
    });
  }
  function seekBookClip(c, force) { if (c.players) for (const pl of c.players) seekPlayer(c, pl, force); }
  function seekPlayer(c, pl, force) {
    const v = pl.v;
    if (c.state !== 'ready' || pl.want < 0 || !isFinite(v.duration)) return;
    if (v.seeking && !force) { if (!pl.seekAt) pl.seekAt = performance.now(); return; }
    const t = Math.min((pl.want + 0.5) / c.fps, v.duration - 0.5 / c.fps);
    if (force || Math.abs(v.currentTime - t) > 0.5 / c.fps) { v.currentTime = t; pl.seekAt = performance.now(); }
  }
  function reloadBookClip(c, why) {
    if (!c.url || c.state !== 'ready') return;
    c.reloads++; note('book clip refresh: ' + c.name + ' (' + why + ')');
    c.state = 'loading'; startPlayers(c);
  }
  function refreshBookClips(why) { for (const c of bookClips) reloadBookClip(c, why); }
  function checkBookClips() {
    if (reduced || document.hidden) return;
    const now = performance.now();
    for (const c of bookClips) {
      if (c.state !== 'ready') continue;
      const bad = c.players.find((pl) => pl.v.error);
      if (bad) reloadBookClip(c, 'video error ' + bad.v.error.code);
      else if (c.players.some((pl) => pl.seekAt && pl.v.seeking && now - pl.seekAt > STALL_MS)) reloadBookClip(c, 'seek never finished');
    }
  }
  function bookStatus() {
    return bookClips.map((c) => {
      const pls = c.players || [], v = pls.length ? pls[0].v : null;
      return { name: c.name, state: c.state, want: c.want, time: v ? +v.currentTime.toFixed(3) : null, seeking: pls.some((pl) => pl.v.seeking),
        shown: c.el ? c.el.style.opacity === '1' : false, panels: c.comic ? pls.map((pl) => [pl.want, pl.d.classList.contains('on')]) : undefined, reloads: c.reloads };
    });
  }

  // ---------- watchdog: after hours idle, sleep or a GPU reset the browser can break the film in several places.
  // Checked every second while the tab is visible, and on return to the tab:
  //  - the render loop stopped running (a lost animation frame)      → restart the loop
  //  - a seek never finishes, or the video reports an error          → reload the film from the Blob in memory
  //  - seeks finish but the wanted frame is never shown              → reload the film
  //  - still stuck right after a reload                              → replace the <video> element and reload
  // No new download: the film Blob stays in memory. __dt.status() (or ?debug=1 on screen) shows the state. ----------
  let seekAt = 0, shownAt = 0, lastTickAt = 0, offSince = 0, recovering = false, recoveries = 0;
  const STALL_MS = 1000, IDLE_MS = 5 * 60 * 1000, recLog = [];
  const note = (what) => { recLog.push(new Date().toTimeString().slice(0, 8) + ' ' + what); if (recLog.length > 40) recLog.shift(); console.info('[dreamthread] ' + what); };
  const once = (el, ev, ms) => new Promise((ok) => { const done = () => { clearTimeout(to); el.removeEventListener(ev, done); ok(); }; const to = setTimeout(done, ms); el.addEventListener(ev, done); });
  // Warm swap: build a fresh <video> underneath the current one, load the film from the Blob in memory, seek it to the
  // wanted frame, and only then remove the old one. The visitor never sees a blank film, and scrolling during the swap
  // is applied the moment it finishes. Every recovery uses it.
  async function recoverFilm(reason) {
    if (recovering || !filmUrl) return; recovering = true; recoveries++;
    if (window.__dt) window.__dt.lastRecovery = reason;
    note('film refresh: ' + reason);
    const old = video, nv = old.cloneNode(false);
    nv.removeAttribute('src'); old.before(nv);                   // earlier sibling = drawn beneath the old film
    nv.style.visibility = 'hidden';   // until the swap: Safari can show a new video's own dark monitor through the hole for a moment
    try {
      const loaded = once(nv, 'loadeddata', 4000); nv.src = filmUrl; nv.load(); await loaded;
      if (isFinite(nv.duration)) {
        const sought = once(nv, 'seeked', 2000);
        nv.currentTime = Math.min((Math.round(wantFrame) + 0.5) / FPS, nv.duration - 0.5 / FPS); await sought;
        if ('requestVideoFrameCallback' in nv) await new Promise((ok) => { const to = setTimeout(ok, 300); nv.requestVideoFrameCallback(() => { clearTimeout(to); ok(); }); });
      }
    } finally {
      nv.style.visibility = ''; video = nv; attachVideo(nv); old.remove();
      old.removeAttribute('src'); try { old.load(); } catch (_) {}     // let the browser free the old decoder
      recovering = false;
    }
    // the new video was copied from the old one, sizes included: if the window changed meanwhile (another monitor),
    // re-measure so the film and the monitor website line up again
    measure(); readTarget();
    seekAt = 0; offSince = 0; shownAt = performance.now(); watchFrames(); requestSeek(true); wake();
  }
  function checkFilm() {
    if (!filmReady || recovering || reduced || document.hidden) return;
    const now = performance.now();
    readTarget();                                                // in case scroll events were missed while away
    if (current !== target || video.seeking) {
      if (rafId && lastTickAt && now - lastTickAt > 1000) { cancelAnimationFrame(rafId); rafId = 0; note('render loop restarted'); }
      wake();
    }
    if (video.error) return recoverFilm('video error ' + video.error.code);
    if (seekAt && video.seeking && now - seekAt > STALL_MS) return recoverFilm('seek never finished');
    // settled on a frame, not seeking, but the picture shows a different one
    const off = current === target && !video.seeking && Math.abs(Math.round(wantFrame) - presented) > 1;
    if (!off) { offSince = 0; return; }
    if (!offSince) { offSince = now; requestSeek(true); return; }  // first, simply ask again
    if (now - offSince > STALL_MS) recoverFilm('frame not shown');
  }
  // Coming back after a long absence: refresh the film right away, before the visitor scrolls, instead of waiting for it
  // to look stuck. Absence = no input or a hidden tab for IDLE_MS, or a gap in our 1 s timer (the computer slept).
  let lastActive = performance.now(), lastBeat = performance.now(), awayMs = 0;
  function onReturn() {
    const now = performance.now(), away = Math.max(now - lastActive, awayMs);
    lastActive = now; awayMs = 0;
    if (document.hidden || !filmReady || reduced) return;
    if (away >= IDLE_MS) { const why = 'back after ' + Math.round(away / 60000) + ' min away'; recoverFilm(why); refreshExampleFilm(why); refreshBookClips(why); }
    else if (away > 2000) checkFilm();                          // not on every mouse move
  }
  setInterval(() => {
    const now = performance.now();
    if (now - lastBeat > 30000) awayMs = Math.max(awayMs, now - lastBeat);   // timers stopped: asleep or frozen
    lastBeat = now;
    if (document.hidden) return;
    if (awayMs >= IDLE_MS) onReturn(); else checkFilm();
    keepExampleInPlace(); checkBookClips();
    if (frameAfter._cover) uncoverExampleFilm(frameAfter);
  }, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) lastActive = Math.min(lastActive, performance.now()); else { measure(); readTarget(); wake(); onReturn(); } });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { measure(); readTarget(); wake(); } onReturn(); });   // back/forward cache restore
  window.addEventListener('focus', onReturn);
  for (const ev of ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown']) window.addEventListener(ev, onReturn, { passive: true, capture: true });
  window.addEventListener('scroll', onReturn, { passive: true });
  function status() {
    const v = video, now = performance.now(), ago = (t) => (t ? Math.round(now - t) + ' ms ago' : 'never');
    return { app: 'v67', bookText: TEXT_CANVAS ? 'canvas' : 'html', idleFor: Math.round((now - lastActive) / 1000) + ' s', visible: !document.hidden, filmReady, view: reduced ? 'static' : '3d',
      wantFrame: Math.round(wantFrame), shownFrame: presented, frameShown: ago(shownAt), scroll: { target: +target.toFixed(4), current: +current.toFixed(4) },
      renderLoop: { pending: !!rafId, lastTick: ago(lastTickAt) },
      video: { seeking: v.seeking, seekStarted: ago(seekAt), readyState: v.readyState, networkState: v.networkState, error: v.error && v.error.code, time: +v.currentTime.toFixed(3), duration: v.duration, inPage: v.isConnected },
      handover: { on: hand.on, v: +hand.v.toFixed(3), shown: +hand.shown.toFixed(3), point: Math.round(handY()), scrollY: Math.round(window.scrollY), bypassing: bypassing() },
      example: exampleStatus(), book: bookStatus(), viewport: innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, layout: layoutStatus(),
      recoveries, log: recLog.slice(), browser: navigator.userAgent };
  }
  function layoutStatus() {                           // where the monitor website sits vs where the glass is
    const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round); };
    const g = quads[clamp(presented, 0, FRAMES - 1)], out = { scale: +S.toFixed(4), offset: [Math.round(OX), Math.round(OY)], stage: [Math.round(W), Math.round(H)], film: r(video), website: r(screenEl) };
    if (g) {
      const st = toStage(inset(g, SCREEN_INSET)), xs = st.map((p) => p[0]), ys = st.map((p) => p[1]), top = stage.getBoundingClientRect().top;
      out.glassHole = [Math.min(...xs), Math.min(...ys) + top, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map(Math.round);
    }
    try { const w = frameAfter.contentWindow; out.exampleViewport = w.innerWidth + 'x' + w.innerHeight; out.exampleWebsite = r(w.document.getElementById('website')); } catch (e) { /* none */ }
    return out;
  }
  function exampleStatus() {
    if (MOVIE_MODE) return { mode: 'recording', src: MOVIE.src, playing: !movie.paused, time: +movie.currentTime.toFixed(2) };
    const a = frameAfter, out = { mode: isSliderEx() ? 'live example (slider)' : isScrollEx() ? 'live example (page scroll, ' + Math.round(frameMax()) + ' px)' : 'live page', src: a.getAttribute('src'), loaded: a.dataset.loaded === '1', shown: !!a._shownAt };
    try {
      const d = a.contentDocument, sl = d.getElementById('progress'), fv = d.getElementById('film');
      const dm = a.contentWindow.StillformDemo;
      if (sl) Object.assign(out, { progress: dm && dm.get ? Math.round(dm.get() * 1000) : +sl.value, sliderDisabled: sl.disabled });
      if (fv) Object.assign(out, { film: { hidden: fv.hidden, readyState: fv.readyState, networkState: fv.networkState, error: fv.error && fv.error.code, time: +fv.currentTime.toFixed(2), duration: fv.duration, preload: fv.preload, src: (fv.getAttribute('src') || '').slice(0, 16) } });
      out.exampleDocument = d.visibilityState + (d.hidden ? ' (hidden)' : '');
      const fst = a.contentWindow.__dtFrameStats; out.framesBridged = !!a.contentWindow.__dtBridged; out.nativeFramesPerSecond = fst ? fst.fps : null;
      const demo = a.contentWindow.StillformDemo;
      if (demo && demo.status) { const st = demo.status(); out.exampleReport = { ready: st.ready, filmFailed: st.filmFailed, staticView: st.staticView, paused: st.paused, recoveries: st.recoveries, lastRecoveryReason: st.lastRecoveryReason || null }; }
      const fs = d.getElementById('film-status'); if (fs) out.exampleFilmStatus = fs.textContent;
    } catch (e) { out.error = String(e.message || e); }
    return out;
  }
  // ---------- overlays, driven by the presented frame ----------
  // Camera settle as the book opens: per film frame, [scale about BOOK_SETTLE_C, shift x, shift y] in film px that
  // maps the still open-book page quads (frame 452) onto that frame. Measured by image registration of the 1280x720
  // film (frames 432-451 against 452, book region; residual < 1 px from 436 on).
  // The film closes the book as the exact reverse of the opening (frame 487 + k matches 452 - k, checked by the same
  // registration), so the pages stay on until the book starts to close (507, owner: "close the book after the 3rd
  // example") and use the mirrored drift.
  // pages show only once the book lies fully open (owner: "don't show sample until book is fully open"; the film's
  // opening swing morphs too much to track) and until it starts to close: no fade, they are filled from the first frame
  const BOOK_OPEN_F = 432, BOOK_CLOSE_F = 939 - BOOK_OPEN_F, BOOK_SETTLE_C = [633.5, 328];
  const BOOK_SETTLE = { 432: [1.0222, 0.72, 0.6], 433: [1.0176, -0.84, 1.2], 434: [1.0162, -0.84, 0.72], 435: [1.0116, -1.08, 1.44], 436: [1.0092, -0.84, 1.44], 437: [1.0054, -1.2, 1.56], 438: [1.0042, -0.84, 1.68], 439: [1.0032, -0.36, 1.56], 440: [1.0026, -0.12, 1.44], 441: [1.0018, 0.24, 1.32], 442: [1.0014, 0.36, 1.32], 443: [1.001, 0.6, 1.2], 444: [1.001, 0.72, 1.2], 445: [1.0006, 0.84, 1.08], 446: [1.0002, 0.84, 1.08], 447: [1.0002, 0.96, 1.08], 448: [1, 0.96, 1.08], 449: [1.0002, 0.96, 1.08], 450: [1, 0.96, 0.96], 451: [1, 0.96, 0.96] };
  const settle = (q, f) => { const m = BOOK_SETTLE[f > 487 ? 939 - f : f]; if (!m) return q; const [k, tx, ty] = m, [cx, cy] = BOOK_SETTLE_C;
    return q.map(([x, y]) => [cx + k * (x - cx) + tx, cy + k * (y - cy) + ty]); };
  function placeOverlays(p) {
    const f = filmReady ? clamp(presented, 0, FRAMES - 1) : 0;
    // website on the monitor: frames with a projected screen quad
    // until the film has downloaded, push the poster toward the monitor so scrolling responds immediately:
    // scale about the screen centre to match the projected screen size of the frame we would be showing
    if (!filmReady && quads[0]) {
      const want = quads[Math.round(Math.min(frameAt(p), 239))] || quads[0], w0 = quads[0][1][0] - quads[0][0][0], w1 = want[1][0] - want[0][0];
      const cx = (quads[0][0][0] + quads[0][1][0]) / 2, cy = (quads[0][0][1] + quads[0][2][1]) / 2;
      const tx = (want[0][0] + want[1][0]) / 2, ty = (want[0][1] + want[2][1]) / 2, k = Math.min(w1 / w0, 6);
      poster.style.transformOrigin = '0 0';
      poster.style.transform = `translate(${(tx - cx * k) * S}px, ${(ty - cy * k) * S}px) scale(${k})`;
    } else if (poster.style.transform) poster.style.transform = '';
    // Layered: the website sits BEHIND the film, and the film gets a see-through hole along the monitor glass
    // (screen-quads.json = the glass outline per frame, fitted to the film 0.5 px inside its edge). The website is
    // drawn 3 film px larger than the hole, so its edges always sit under the film and never touch the bezel.
    const g = quads[f], q = g && inset(g, SCREEN_INSET);              // hole = glass outline pulled in by the rim
    if (q && filmReady) {
      screenEl.style.transform = matrix3d(1280, 800, toStage(grow(q, 3)));
      screenEl.style.opacity = '1';
      siteEl.style.opacity = String(Math.min(1, 0.35 + 0.65 * smooth(0, 60, f)));   // dim while far away, over dark glass
      const w = FILM_W * S, h = FILM_H * S, pt = ([x, y]) => `${(x * S).toFixed(2)} ${(y * S).toFixed(2)}`;
      video.style.clipPath = `path(evenodd, "M0 0H${w.toFixed(2)}V${h.toFixed(2)}H0Z M${q.map(pt).join('L')}Z")`;
    } else { screenEl.style.opacity = '0'; if (video.style.clipPath) video.style.clipPath = ''; }
    if (MOVIE_MODE) {
      if (filmReady && !movie.src) { if (MOVIE.poster) movie.poster = MOVIE.poster; movie.preload = 'auto'; movie.src = MOVIE.src; }
      if (filmReady && !movieStarted && p >= MOVIE_START_P) {      // monitor at full size: play from the start
        movieStarted = true; try { movie.currentTime = 0; } catch (e) { /* not loaded yet */ }
        const pr = movie.play(); if (pr) pr.catch(() => {});
      } else if (movieStarted && p < MOVIE_RESET_P) {               // scrolled back out: rewind so it replays next time
        movieStarted = false; movie.pause(); try { movie.currentTime = 0; } catch (e) { /* ignore */ }
      }
      addr.textContent = label(MOVIE.page) + (MOVIE.page.pathname.includes('reframe-v15') ? ' · recorded example' : '');
    }
    const exampleLive = !MOVIE_MODE && isSliderEx();
    const after = smooth(P(144), P(152), p);                      // current site -> story site during the screen hold
    if (MOVIE_MODE) { /* the movie is the transformation */ }
    else if (exampleLive) {
      // the live example follows the monitor's frame; the still covers it until it has drawn its first driven state
      exampleV = exampleProgress(100 + 100 * hand.shown);       // handover progress 0..1 -> example timeline
      nurseExampleFilm(frameAfter, exampleV);
      if (frameAfter._cover) { uncoverExampleFilm(frameAfter); wake(); }
      if (driveExample(frameAfter, exampleV) && !frameAfter._shownAt) { frameAfter._shownAt = performance.now() + 450; setTimeout(wake, 500); }
      const on = frameAfter._shownAt && performance.now() >= frameAfter._shownAt ? 1 : 0;
      frameAfter.style.opacity = String(on); if (beforeEl) beforeEl.style.opacity = String(1 - on);
      addr.textContent = label(EX.after);
    }
    else if (isScrollEx()) {
      // a scroll-driven page: the handover scrolls it from top to bottom
      exampleV = hand.shown;
      try { const w = frameAfter.contentWindow, y = Math.round(hand.shown * frameMax()); if (Math.abs(w.scrollY - y) >= 1) w.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { /* ignore */ }
      if (!frameAfter._shownAt) frameAfter._shownAt = performance.now();
      frameAfter.style.opacity = '1'; if (beforeEl) beforeEl.style.opacity = '0';
      addr.textContent = label(EX.after);
    }
    else if (beforeEl) { beforeEl.style.opacity = String(1 - after); frameAfter.style.opacity = String(after); }
    else frameAfter.style.opacity = '1';
    if (!MOVIE_MODE && !exampleLive) addr.textContent = label(after < 0.5 ? EX.before : EX.after);
    if (filmReady && !MOVIE_MODE) {
      if (beforeEl && !stillBefore.src) stillBefore.src = stillUrl.href;
      loadFrame(frameAfter, EX.after);
    }
    if (p > P(267) && BOOK_CLIPS.length) loadBookClips();
    scrollFrame(frameBefore, 0);
    if (!isEx()) scrollFrame(frameAfter, DEPTH * smooth(P(154), P(200), p));   // non-scrolling or cross-origin pages
    scrubBookClips(p);
    // book pages: filled (no fade) from the moment the book lies fully open (432) until it starts to close (507);
    // camera settle 432-451 / 488-507: BOOK_SETTLE; 452-487 they hold still (book-pages.json).
    if (pages && filmReady && f >= BOOK_OPEN_F && f <= BOOK_CLOSE_F) {
      const a = 1;                                                // no fade: the pages are filled from the first frame they show
      if (pageL._needsPaint) paintText(pageL);
      pageL.style.transform = matrix3d(700, 1150, toStage(settle(pages.pages.left, f))); pageR.style.transform = matrix3d(700, 1150, toStage(settle(pages.pages.right, f)));
      pageL.style.opacity = pageR.style.opacity = String(a);
    } else pageL.style.opacity = pageR.style.opacity = '0';
  }

  let chapterIndex = -1;
  function placeCopy(p) {
    let i = CHAPTERS.findIndex((c) => p < c.to);
    // while the monitor fills the view, the captions follow the movie (dated site, then the story)
    if (MOVIE_MODE && movieStarted && p >= MOVIE_START_P && p < P(239)) i = movie.currentTime < MOVIE_SWITCH_T ? 1 : 2;
    else if (!MOVIE_MODE && isSliderEx() && p >= P(88) && p < P(239)) i = exampleV < EXAMPLE_T.dated + 0.004 ? 1 : 2;
    else if (!MOVIE_MODE && isScrollEx() && p >= P(88) && p < P(239)) i = hand.shown < 0.03 ? 1 : 2;
    if (i !== chapterIndex) {
      chapterIndex = i; const c = CHAPTERS[i];
      chapterLabel.textContent = c.label;
      if (c.title) {
        $('c-eyebrow').textContent = c.eyebrow; $('c-title').innerHTML = c.title; $('c-body').textContent = c.body; copy.classList.remove('hide');
      } else copy.classList.add('hide');
    }
    // keep copy off the full-screen monitor and the open book; it returns for the travel shots
    // while the monitor fills the view the card becomes a caption beneath it; it steps aside for the open book
    copy.classList.toggle('caption', p > P(88) && p < P(215));
    // ...and for the open pamphlet, which carries this chapter's copy and prices itself
    copy.style.opacity = (p > P(BOOK_OPEN_F) && p < P(BOOK_CLOSE_F)) || p > P(757) ? '0' : '';
    pricing.classList.toggle('show', p >= P(845));
    const ex = p > P(100) && p < P(200) ? (MOVIE_MODE ? MOVIE.page : isEx() || p >= P(150) ? EX.after : EX.before) : null;
    openLink.hidden = !ex || !filmReady;
    if (ex && openLink.getAttribute('href') !== ex.href) openLink.href = ex.href;
  }

  // ---------- scroll + damping loop ----------
  let target = 0, current = 0, last = 0, rafId = 0, reduced = false;
  const readTarget = () => { target = hand.on ? P(HANDOVER_F) : clamp((window.scrollY - trackTop) / scrollable); };
  function render(p) {
    if (reduced) return;                                         // static view: no film, overlays or example loads
    wantFrame = frameAt(p); requestSeek();
    placeOverlays(p); placeCopy(p);
  }
  function tick(t) {
    rafId = 0; lastTickAt = performance.now();
    const dt = Math.min(64, t - (last || t)); last = t;
    const alpha = 1 - Math.pow(1 - 0.12, dt / (1000 / 60));
    current += (target - current) * alpha;
    if (Math.abs(target - current) < 0.0002) current = target;
    // example progress: from the handover while it has the scroll, else start/end by which side of it the page is on;
    // only switch sides once the page is clearly (> ~20 px) past the point, so a sub-pixel wobble never rewinds it
    if (!hand.on) { const m = 20 / scrollable, c = P(HANDOVER_F); if (current > c + m) hand.side = 1; else if (current < c - m) hand.side = 0; }
    const vWant = hand.on ? hand.v : hand.side;
    hand.shown += (vWant - hand.shown) * alpha;
    if (Math.abs(vWant - hand.shown) < 0.0005) hand.shown = vWant;
    render(current);
    if (current !== target || hand.shown !== vWant || (filmReady && video.seeking)) wake();
  }
  function wake() { if (!rafId && !reduced) rafId = requestAnimationFrame(tick); }
  window.addEventListener('scroll', () => { readTarget(); handScroll(); wake(); }, { passive: true });
  // resizing keeps the visitor's place in the film: the track is measured in window heights, so without this a resize
  // moved the film (the browser keeps the scroll position in pixels, not in progress)
  window.addEventListener('resize', () => {
    const keep = !hand.on && target > 0 && target < 1 ? target : null;
    measure();
    if (hand.on) { const y = handY(); if (Math.abs(window.scrollY - y) > 1) { hand.prevY = y; window.scrollTo(0, y); } }
    else if (keep !== null && !reduced) {
      const y = Math.round(trackTop + keep * scrollable);
      if (Math.abs(window.scrollY - y) > 1) { hand.bypassUntil = performance.now() + 300; window.scrollTo(0, y); }
    }
    readTarget(); wake();
  });

  // ---------- scroll handover: the live example takes the scroll at full monitor size ----------
  // When the monitor reaches full size (film frame HANDOVER_F) the page holds still there and scrolling plays the live
  // example instead (its redesign, then its camera film). Past the example's end the leftover scroll goes straight back
  // to the page; scrolling up past its start returns to the zoom-out, and arriving from below picks it up at its end.
  // Browsers only let a page cancel the FIRST wheel event of a gesture (trackpad swipes, fast wheel spins, momentum
  // keep scrolling), so this does not rely on cancelling input: while handed over, however far the page moves is fed to
  // the example and the page is put back on the handover point (the film stage is pinned, so that is invisible).
  // Cancelable wheel / key / touch input is still taken directly, which is smoother. Dragging the scrollbar, chapter
  // links, Home/End and Play film bypass it (the example then shows its start above that point and its end below).
  // Only for the live example (not the phone recording or static view).
  const HANDOVER_F = 100;
  const hand = { on: false, v: 0, shown: 0, prevY: 0, bypassUntil: 0, scrollbar: false, touchY: null, side: 0 };   // side: 0 start / 1 end
  const handY = () => Math.round(trackTop + P(HANDOVER_F) * scrollable);   // whole px: Safari scrolls in whole px
  // scroll distance that plays the whole example: ~18 wheel notches for a slider example; a scroll page 1:1 with its length
  const exPx = () => isScrollEx() ? Math.min(40 * innerHeight, Math.max(2.4 * innerHeight, frameMax())) : 2.4 * innerHeight * Math.min(3, Math.max(1, EXAMPLE_T.units));
  const hintEl = $('hint'), HINT0 = hintEl.textContent;
  const exampleLiveNow = () => !reduced && filmReady && !MOVIE_MODE && ((isSliderEx() && !!frameAfter._shownAt) || (isScrollEx() && frameMax() > 300));
  const jump = (y) => window.scrollTo({ top: y, behavior: 'instant' });
  const bypassing = () => hand.scrollbar || performance.now() < hand.bypassUntil;
  function bypass(ms) { hand.bypassUntil = performance.now() + ms; if (hand.on) release(null); }
  function engage(v, why) {
    note('handover on (' + why + ')');
    hand.on = true; hand.v = v; jump(handY()); hand.prevY = window.scrollY;
    hintEl.textContent = 'SCROLLING THE EXAMPLE · KEEP SCROLLING TO CONTINUE'; document.body.classList.add('handover'); readTarget(); wake();
  }
  function release(rest) {                                       // rest: px to continue past the point (null: stay put)
    note('handover off ' + (rest == null ? '(bypass)' : Math.round(rest)));
    if (rest != null) hand.side = rest >= 0 ? 1 : 0;           // left past the end, or back before the start
    hand.on = false; hintEl.textContent = HINT0; document.body.classList.remove('handover');
    if (rest != null) jump(handY() + rest);
    hand.prevY = window.scrollY; readTarget(); wake();
  }
  function advance(dy) {                                         // while handed over: true if this released it
    hand.v += dy / exPx();
    if (hand.v > 1) { const rest = (hand.v - 1) * exPx(); hand.v = 1; release(rest); return true; }
    if (hand.v < 0) { const rest = hand.v * exPx(); hand.v = 0; release(rest); return true; }
    wake(); return false;
  }
  function take(dy, why) {                                       // a cancelable input delta: true if the handover used it
    if (!dy || bypassing() || !exampleLiveNow()) return false;
    if (hand.on) { advance(dy); return true; }
    const y = window.scrollY, Y = handY();
    if (dy > 0 && y <= Y + 1 && y + dy >= Y - 1) { engage(0, why); advance(dy - Math.max(0, Y - y)); return true; }
    if (dy < 0 && y >= Y - 1 && y + dy <= Y + 1) { engage(1, why); advance(dy + Math.max(0, y - Y)); return true; }
    return false;
  }
  function handScroll() {                                        // every page scroll, whatever caused it
    const y = window.scrollY, Y = handY();
    if (Math.abs(y - hand.prevY) > 1.5 * innerHeight) {          // a jump (link, restored position), not a scroll
      if (hand.on) release(null);
      hand.prevY = y; return;
    }
    if (hand.on) {
      if (bypassing()) release(null);
      else if (Math.abs(y - Y) >= 0.5) { if (!advance(y - Y)) jump(Y); }   // the page moved anyway: feed it, put it back
    } else if ((hand.prevY < Y - 0.5 && y >= Y - 0.5) || (hand.prevY > Y + 0.5 && y <= Y + 0.5)) {
      if (!bypassing() && exampleLiveNow()) { const over = y - Y; engage(over >= 0 ? 0 : 1, 'scroll'); advance(over); }   // crossed it mid-gesture
      else note('passed the handover point without handover: ' + (bypassing() ? (hand.scrollbar ? 'scrollbar' : 'bypass') : MOVIE_MODE ? 'recording mode' : !filmReady ? 'film not ready' : !isEx() ? 'example not loaded (or not a scrolling page)' : 'example not drawn yet'));
    }
    hand.prevY = window.scrollY;
  }
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || !e.cancelable) return;                      // pinch-zoom / non-cancelable: handScroll deals with it
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (take(dy, 'wheel')) e.preventDefault();
  }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === 'BUTTON' && e.key === ' '))) return;
    if (e.key === 'Home' || e.key === 'End') { bypass(1500); return; }
    const page = innerHeight * 0.85, dy = { ArrowDown: 60, ArrowUp: -60, PageDown: page, PageUp: -page, ' ': e.shiftKey ? -page : page }[e.key];
    if (dy !== undefined && take(dy, 'key')) e.preventDefault();
  });
  window.addEventListener('touchstart', (e) => { hand.touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (hand.touchY == null || e.touches.length !== 1 || !e.cancelable) return;
    const y = e.touches[0].clientY, dy = hand.touchY - y; hand.touchY = y;
    if (take(dy, 'touch')) e.preventDefault();
  }, { passive: false });
  window.addEventListener('touchend', () => { hand.touchY = null; }, { passive: true });
  // a press on the page's own scrollbar (right of the content box) is a deliberate jump: never fight it
  window.addEventListener('pointerdown', (e) => { if (e.clientX >= document.documentElement.clientWidth) { hand.scrollbar = true; if (hand.on) release(null); } }, { passive: true });
  window.addEventListener('pointerup', () => { if (hand.scrollbar) { hand.scrollbar = false; hand.prevY = window.scrollY; } }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  // ---------- navigation: chapter links scroll the story in full mode, follow anchors in reduced mode ----------
  // chapter links name a film frame (data-frame), or 'end' for the settled pricing view
  const linkProgress = (a) => a.dataset.frame === 'end' ? (P(845) + 1) / 2 : P(+a.dataset.frame);
  function scrollToProgress(p) { bypass(2500); window.scrollTo({ top: trackTop + p * scrollable, behavior: reduced ? 'auto' : 'smooth' }); }
  document.querySelectorAll('.topbar nav a').forEach((a) => a.addEventListener('click', (e) => {
    if (reduced) return;                                         // reading version anchors
    e.preventDefault(); scrollToProgress(linkProgress(a)); history.replaceState(null, '', a.getAttribute('href'));
  }));

  // ---------- play film (independent of scroll; any wheel/touch/key hands control back) ----------
  let playing = 0;
  function stopPlay() { if (playing) { cancelAnimationFrame(playing); playing = 0; playBtn.textContent = '▶ Play film'; } }
  playBtn.addEventListener('click', () => {
    if (playing) return stopPlay();
    if (reduced) setMode(false);
    let p = current >= 0.995 ? 0 : current, prev = 0;
    playBtn.textContent = '❚❚ Pause';
    const step = (t) => {
      const dt = prev ? (t - prev) / 1000 : 0; prev = t;
      p = Math.min(1, p + dt / 32);                              // whole story in ~32 s
      bypass(250); window.scrollTo(0, trackTop + p * scrollable);
      if (p < 1) playing = requestAnimationFrame(step); else stopPlay();
    };
    playing = requestAnimationFrame(step);
  });
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, stopPlay, { passive: true }));

  // ---------- view: 3D scroll or static site ----------
  // Static by default for reduced motion, data saver or 2G; ?view=static|3d and the visitor's own choice override.
  const staticVideo = document.querySelector('.device video');
  function setMode(isStatic) {
    reduced = isStatic;
    document.body.dataset.mode = reduced ? 'static' : 'full';
    motionBtn.textContent = reduced ? 'View: static' : 'View: 3D scroll';
    motionBtn.setAttribute('aria-pressed', String(!reduced));
    if (reduced) {
      stopPlay(); if (filmAbort && filmLoading) filmAbort.abort(); movie.pause();
      if (staticVideo && !staticVideo.src) { staticVideo.poster = staticVideo.dataset.poster; staticVideo.src = staticVideo.dataset.src; }
    }
    measure(); readTarget();
    if (!reduced) { loadFilm(); wake(); }
  }
  function choose(isStatic) {
    try { localStorage.setItem('dt-view', isStatic ? 'static' : '3d'); } catch (e) { /* storage unavailable */ }
    setMode(isStatic); window.scrollTo(0, 0);
  }
  motionBtn.addEventListener('click', () => choose(!reduced));
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => choose(b.dataset.view === 'static')));

  // ---------- start ----------
  let saved = null; try { saved = localStorage.getItem('dt-view'); } catch (e) { /* storage unavailable */ }
  const asked = new URLSearchParams(location.search).get('view') || saved;
  const prefersReduced = asked === 'static' || (asked !== '3d' && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || SLOW_NET));
  Promise.all([getJSON('a/screen-quads.2efea6cb76af9cbf.json').then((j) => { quads = j; }), getJSON('a/book-pages.6c227224f5c238bb.json').then((j) => { pages = j; })])
    .catch(() => {}).finally(() => wake());
  setMode(prefersReduced);
  if (location.hash && !reduced) {
    const link = document.querySelector(`.topbar nav a[href="${location.hash}"]`);
    if (link) requestAnimationFrame(() => window.scrollTo(0, trackTop + linkProgress(link) * scrollable));
  }
  measure(); readTarget(); render(target);
  window.__dt = { book: { get clips() { return bookStatus(); }, set: BOOK_CLIP_LIST.map((c) => c.id), pool: BOOK_POOL.map((c) => c.id), get turn() { return bookTurn; }, TURN: BOOK_TURN, Q: BOOK_Q },  frameAt, progressForFrame, get presented() { return presented; }, get current() { return current; }, get filmReady() { return filmReady; }, get recoveries() { return recoveries; }, status, handover: { get on() { return hand.on; }, get v() { return hand.v; }, get shown() { return hand.shown; }, get y() { return handY(); }, bypass }, simulateAway(ms) { lastActive -= ms; }, recoverFilm, checkFilm, examples: EX, P, KEYS, filmFile: FILM_FILE, get bookStill() { return BOOK_STILL; }, movie: { get started() { return movieStarted; }, el: movie } };
})();

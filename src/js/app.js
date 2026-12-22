/* Museum Frame - Samsung Tizen TV art gallery */
(function () {
  'use strict';

  var CATALOG = window.MUSEUM_CATALOG || [];

  var MATS = [
    { id: 'classic', name: 'Classic Gallery' },
    { id: 'linen', name: 'Warm Linen' },
    { id: 'dark', name: 'Dark Museum' },
    { id: 'thin', name: 'Modern Thin' },
    { id: 'bleed', name: 'Full Bleed' }
  ];
  var BRIGHT = [100, 85, 70, 55, 40];
  var INTERVALS = [
    { s: 60, name: '1 min' }, { s: 300, name: '5 min' }, { s: 900, name: '15 min' },
    { s: 1800, name: '30 min' }, { s: 3600, name: '1 hour' }, { s: 0, name: 'Off' }
  ];
  var CATS = [
    { id: 'all', name: 'All Masterpieces' },
    { id: 'impressionism', name: 'Impressionism' },
    { id: 'landscapes', name: 'Landscapes' },
    { id: 'classics', name: 'Classics' },
    { id: 'japanese', name: 'Japanese Prints' },
    { id: 'discover', name: 'Discover More (Live)' }
  ];
  var PLAQUES = [ { id: 'off', name: 'Off' }, { id: 'change', name: 'On Change (6s)' }, { id: 'always', name: 'Always Subtle' } ];
  var CLOCKS = [ { id: 'off', name: 'Off' }, { id: 'on', name: 'Subtle Corner' } ];

  var DEFAULTS = { mat: 'classic', brightness: 0, interval: 1, plaqueMode: 'change', clock: 'off', category: 'all', shuffle: true, warm: false, dark: false };

  var prefs = loadPrefs();
  var state = {
    list: [], index: -1, history: [], hpos: -1,
    current: null, playing: true, hudOpen: false, focus: 0,
    activeLayer: null, token: 0, plaqueManual: null
  };

  var slideTimer = null, hudTimer = null, toastTimer = null, plaqueTimer = null;
  var imgCache = {};

  // ---------- prefs ----------
  function loadPrefs() {
    var p = {}, k;
    for (k in DEFAULTS) p[k] = DEFAULTS[k];
    try {
      var raw = localStorage.getItem('museumFrame.prefs');
      if (raw) { var s = JSON.parse(raw); for (k in DEFAULTS) if (s[k] !== undefined) p[k] = s[k]; }
    } catch (e) {}
    return p;
  }
  function savePrefs() { try { localStorage.setItem('museumFrame.prefs', JSON.stringify(prefs)); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function idx(arr, pred) { for (var i = 0; i < arr.length; i++) if (pred(arr[i])) return i; return -1; }


  // Minimal MD5 (needed to build Wikimedia thumbnail URLs from file names)
  function md5(str) {
    function rl(n, c) { return (n << c) | (n >>> (32 - c)); }
    function add(x, y) { var l = (x & 0xFFFF) + (y & 0xFFFF); return (((x >> 16) + (y >> 16) + (l >> 16)) << 16) | (l & 0xFFFF); }
    function cmn(q, a, b, x, s, t) { return add(rl(add(add(a, q), add(x, t)), s), b); }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }
    var bytes = unescape(encodeURIComponent(str));
    var n = bytes.length, words = [], i;
    for (i = 0; i < n; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes.charCodeAt(i) << ((i % 4) * 8));
    words[n >> 2] = (words[n >> 2] || 0) | (0x80 << ((n % 4) * 8));
    words[(((n + 8) >> 6) << 4) + 14] = n * 8;
    var a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
    for (i = 0; i < words.length; i += 16) {
      var oa = a, ob = b, oc = c, od = d, w = [];
      for (var j = 0; j < 16; j++) w[j] = words[i + j] || 0;
      a = ff(a, b, c, d, w[0], 7, -680876936); d = ff(d, a, b, c, w[1], 12, -389564586); c = ff(c, d, a, b, w[2], 17, 606105819); b = ff(b, c, d, a, w[3], 22, -1044525330);
      a = ff(a, b, c, d, w[4], 7, -176418897); d = ff(d, a, b, c, w[5], 12, 1200080426); c = ff(c, d, a, b, w[6], 17, -1473231341); b = ff(b, c, d, a, w[7], 22, -45705983);
      a = ff(a, b, c, d, w[8], 7, 1770035416); d = ff(d, a, b, c, w[9], 12, -1958414417); c = ff(c, d, a, b, w[10], 17, -42063); b = ff(b, c, d, a, w[11], 22, -1990404162);
      a = ff(a, b, c, d, w[12], 7, 1804603682); d = ff(d, a, b, c, w[13], 12, -40341101); c = ff(c, d, a, b, w[14], 17, -1502002290); b = ff(b, c, d, a, w[15], 22, 1236535329);
      a = gg(a, b, c, d, w[1], 5, -165796510); d = gg(d, a, b, c, w[6], 9, -1069501632); c = gg(c, d, a, b, w[11], 14, 643717713); b = gg(b, c, d, a, w[0], 20, -373897302);
      a = gg(a, b, c, d, w[5], 5, -701558691); d = gg(d, a, b, c, w[10], 9, 38016083); c = gg(c, d, a, b, w[15], 14, -660478335); b = gg(b, c, d, a, w[4], 20, -405537848);
      a = gg(a, b, c, d, w[9], 5, 568446438); d = gg(d, a, b, c, w[14], 9, -1019803690); c = gg(c, d, a, b, w[3], 14, -187363961); b = gg(b, c, d, a, w[8], 20, 1163531501);
      a = gg(a, b, c, d, w[13], 5, -1444681467); d = gg(d, a, b, c, w[2], 9, -51403784); c = gg(c, d, a, b, w[7], 14, 1735328473); b = gg(b, c, d, a, w[12], 20, -1926607734);
      a = hh(a, b, c, d, w[5], 4, -378558); d = hh(d, a, b, c, w[8], 11, -2022574463); c = hh(c, d, a, b, w[11], 16, 1839030562); b = hh(b, c, d, a, w[14], 23, -35309556);
      a = hh(a, b, c, d, w[1], 4, -1530992060); d = hh(d, a, b, c, w[4], 11, 1272893353); c = hh(c, d, a, b, w[7], 16, -155497632); b = hh(b, c, d, a, w[10], 23, -1094730640);
      a = hh(a, b, c, d, w[13], 4, 681279174); d = hh(d, a, b, c, w[0], 11, -358537222); c = hh(c, d, a, b, w[3], 16, -722521979); b = hh(b, c, d, a, w[6], 23, 76029189);
      a = hh(a, b, c, d, w[9], 4, -640364487); d = hh(d, a, b, c, w[12], 11, -421815835); c = hh(c, d, a, b, w[15], 16, 530742520); b = hh(b, c, d, a, w[2], 23, -995338651);
      a = ii(a, b, c, d, w[0], 6, -198630844); d = ii(d, a, b, c, w[7], 10, 1126891415); c = ii(c, d, a, b, w[14], 15, -1416354905); b = ii(b, c, d, a, w[5], 21, -57434055);
      a = ii(a, b, c, d, w[12], 6, 1700485571); d = ii(d, a, b, c, w[3], 10, -1894986606); c = ii(c, d, a, b, w[10], 15, -1051523); b = ii(b, c, d, a, w[1], 21, -2054922799);
      a = ii(a, b, c, d, w[8], 6, 1873313359); d = ii(d, a, b, c, w[15], 10, -30611744); c = ii(c, d, a, b, w[6], 15, -1560198380); b = ii(b, c, d, a, w[13], 21, 1309151649);
      a = ii(a, b, c, d, w[4], 6, -145523070); d = ii(d, a, b, c, w[11], 10, -1120210379); c = ii(c, d, a, b, w[2], 15, 718787259); b = ii(b, c, d, a, w[9], 21, -343485551);
      a = add(a, oa); b = add(b, ob); c = add(c, oc); d = add(d, od);
    }
    function hex(x) { var s = '', k, v; for (k = 0; k < 4; k++) { v = (x >> (k * 8)) & 0xFF; s += (v < 16 ? '0' : '') + v.toString(16); } return s; }
    return hex(a) + hex(b) + hex(c) + hex(d);
  }

  // Always use a 3840px Wikimedia thumbnail: original upload.wikimedia.org files
  // intermittently return HTTP 429, thumbnails do not.
  function commonsThumb(fileTitle, width) {
    var name = fileTitle.replace(/^File:/, '').replace(/ /g, '_');
    var h = md5(name);
    var q = encodeURIComponent(name).replace(/[!'()*]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
    return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + h[0] + '/' + h.slice(0, 2) + '/' + q + '/' + (width || 3840) + 'px-' + q;
  }

  // ---------- image loading ----------
  function loadImage(url, timeoutMs) {
    if (imgCache[url] && imgCache[url].ok) return Promise.resolve(imgCache[url]);
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; img.onload = img.onerror = null; reject(new Error('timeout')); } }, timeoutMs || 45000);
      img.onload = function () {
        if (done) return; done = true; clearTimeout(t);
        var rec = { ok: true, url: url, w: img.naturalWidth, h: img.naturalHeight };
        if (!rec.w || !rec.h) { reject(new Error('empty image')); return; }
        imgCache[url] = rec;
        resolve(rec);
      };
      img.onerror = function () { if (done) return; done = true; clearTimeout(t); reject(new Error('load error')); };
      img.src = url;
    });
  }

  // ---------- playlists ----------
  function curatedFor(cat) {
    if (cat === 'all' || cat === 'discover') return CATALOG.slice();
    return CATALOG.filter(function (a) { return a.categories && a.categories.indexOf(cat) >= 0; });
  }
  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Live discovery via Wikimedia Commons (public-domain museum scans, reachable worldwide).
  var DISCOVER_CATS = [
    ['Landscape_paintings_in_the_Metropolitan_Museum_of_Art', ''],
    ['Paintings_by_Claude_Monet_in_the_Art_Institute_of_Chicago', 'Claude Monet'],
    ['Paintings_by_Paul_Gauguin_in_the_Art_Institute_of_Chicago', 'Paul Gauguin'],
    ['Paintings_by_Camille_Pissarro_in_the_Art_Institute_of_Chicago', 'Camille Pissarro'],
    ['Google_Art_Project_works_by_Claude_Monet', 'Claude Monet'],
    ['Google_Art_Project_works_by_Vincent_van_Gogh', 'Vincent van Gogh'],
    ['Paintings_by_Edgar_Degas_in_the_Art_Institute_of_Chicago', 'Edgar Degas'],
    ['Paintings_by_Paul_Cézanne_in_the_Art_Institute_of_Chicago', 'Paul Cézanne'],
    ['Paintings_by_Pierre-Auguste_Renoir_in_the_Art_Institute_of_Chicago', 'Pierre-Auguste Renoir']
  ];
  var discoverPool = [];
  var discoverSeen = {};
  var discoverBusy = false;

  function cleanFileTitle(t) {
    var n = t.replace(/^File:/, '').replace(/\.[a-z]+$/i, '');
    n = n.replace(/\. Original from .*$/i, '').replace(/ - Google Art Project.*$/i, '').replace(/ - \d{4}\.\d+.*$/i, '').replace(/ - Art Institute of Chicago.*$/i, '').replace(/ MET .*$/i, '');
    var parts = n.split(' - ');
    if (parts.length >= 2 && parts[0].length < 40) n = parts.slice(1).join(' - ');
    return n.replace(/_/g, ' ').trim();
  }

  function stripHtml(s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }

  function fetchDiscover() {
    if (discoverBusy) return Promise.resolve(0);
    discoverBusy = true;
    var pick = DISCOVER_CATS[Math.floor(Math.random() * DISCOVER_CATS.length)];
    var cat = pick[0], catArtist = pick[1];
    var url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=categorymembers' +
      '&gcmtitle=' + encodeURIComponent('Category:' + cat) + '&gcmtype=file&gcmlimit=120' +
      (Math.random() < 0.5 ? '&gcmsort=timestamp&gcmdir=desc' : '') +
      '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|ObjectName|DateTimeOriginal|Credit|Institution&iiurlwidth=2560';
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
      var pages = (d.query && d.query.pages) ? d.query.pages : {};
      var added = 0;
      Object.keys(pages).forEach(function (k) {
        var p = pages[k];
        var ii = p.imageinfo && p.imageinfo[0];
        if (!ii || ii.mime !== 'image/jpeg') return;
        var w = ii.width, h = ii.height;
        if (!w || !h || w < 1800) return;
        var ratio = w / h;
        if (ratio < 0.6 || ratio > 2.6) return;
        var title = p.title || '';
        if (/\b(frame|framed|detail|cropped|install|gallery view|postcard|stamp)\b/i.test(title)) return;
        if (/\(\d{9,}\)|flickr|\bwall\b|with frame/i.test(title)) return;
        var em = ii.extmetadata || {};
        var lic = em.LicenseShortName ? em.LicenseShortName.value : '';
        if (!/public domain|cc0|pd/i.test(lic)) return;
        if (/\.(tif|tiff|svg|png)$/i.test(title)) return;
        var src = w >= 3840 ? commonsThumb(title, 3840) : (w >= 1920 ? commonsThumb(title, 1920) : commonsThumb(title, 1280));
        if (!src || discoverSeen[src]) return;
        discoverSeen[src] = true;
        var rawName = em.ObjectName ? stripHtml(em.ObjectName.value) : '';
        var name = '';
        var mEn = rawName.match(/title QS:P1476,en:"([^"]+)"/) || rawName.match(/label QS:Len,"([^"]+)"/);
        if (mEn) name = mEn[1].trim();
        else if (rawName && !/QS:|label|title\b.*P1476/.test(rawName)) name = rawName;
        if (!name || name.length > 90) name = cleanFileTitle(title);
        var artist = em.Artist ? stripHtml(em.Artist.value) : '';
        artist = artist.replace(/^(painter|artist|creator)\s*:\s*/i, '').replace(/\s*(label QS|QS:).*$/, '').trim();
        if (/^(anonymous|unknown|unidentified)/i.test(artist) || /QS:/.test(artist)) artist = /^(anonymous|unknown|unidentified)/i.test(artist) ? 'Anonymous' : '';
        artist = artist.slice(0, 60);
        if (catArtist) artist = catArtist;
        var date = em.DateTimeOriginal ? stripHtml(em.DateTimeOriginal.value) : '';
        date = date.replace(/\s*(label QS|title QS|QS:).*$/, '').replace(/\s*date QS.*$/, '').trim().slice(0, 30);
        var inst = em.Institution ? stripHtml(typeof em.Institution.value === 'string' ? em.Institution.value : '') : '';
        if (!inst) {
          var cr = em.Credit ? stripHtml(em.Credit.value) : '';
          if (/Art Institute of Chicago/i.test(cr + title + cat)) inst = 'Art Institute of Chicago';
          else if (/Metropolitan/i.test(cr + title + cat)) inst = 'The Metropolitan Museum of Art';
          else inst = 'Wikimedia Commons';
        }
        discoverPool.push({ id: 'live-' + p.pageid, title: name, artist: artist, date: date, museum: inst.slice(0, 70), src: src, categories: ['discover'], live: true });
        added++;
      });
      shuffleArr(discoverPool);
      discoverBusy = false;
      return added;
    }).catch(function (e) { discoverBusy = false; console.warn('discover failed', e); return 0; });
  }

  function buildList() {
    if (prefs.category === 'discover') {
      var base = discoverPool.slice();
      // Fill with curated masterpieces so there is always something to show.
      var cur = curatedFor('all');
      if (prefs.shuffle) shuffleArr(cur);
      state.list = base.concat(cur);
    } else {
      var l = curatedFor(prefs.category);
      if (!l.length) l = curatedFor('all');
      if (prefs.shuffle) shuffleArr(l);
      state.list = l;
    }
    state.history = [];
    state.hpos = -1;
  }

  // ---------- display ----------
  function applyLook() {
    var b = document.body;
    MATS.forEach(function (m) { b.classList.remove('mat-' + m.id); });
    var mi = idx(MATS, function (m) { return m.id === prefs.mat; }); if (mi < 0) { mi = 0; prefs.mat = 'classic'; }
    b.classList.add('mat-' + prefs.mat);
    b.classList.toggle('warm', !!prefs.warm);
    b.classList.toggle('dark', !!prefs.dark);
    var pct = BRIGHT[prefs.brightness] || 100;
    $('dimmer').style.opacity = String((100 - pct) / 100);
    $('clock').classList.toggle('hidden-el', prefs.clock !== 'on');
  }

  function renderInto(layer, art, rec) {
    layer.innerHTML = '';
    var grain = document.createElement('div'); grain.className = 'grain';
    var frame = document.createElement('div'); frame.className = 'frame';
    var inner = document.createElement('div'); inner.className = 'inner';
    var img = document.createElement('img'); img.src = rec.url; img.alt = art.title || '';
    inner.appendChild(img); frame.appendChild(inner);
    layer.appendChild(grain); layer.appendChild(frame);
    layer.classList.remove('land', 'port', 'matted');
    layer.classList.add(rec.w >= rec.h * 0.95 ? 'land' : 'port');
    layer.classList.add('matted');
  }

  function showArtwork(art, rec) {
    var next = state.activeLayer === 'layerA' ? 'layerB' : 'layerA';
    var nl = $(next);
    renderInto(nl, art, rec);
    // force reflow so the transition runs
    void nl.offsetWidth;
    nl.classList.add('visible');
    if (state.activeLayer) $(state.activeLayer).classList.remove('visible');
    var prev = state.activeLayer;
    state.activeLayer = next;
    if (prev) setTimeout(function () { var pl = $(prev); if (!pl.classList.contains('visible')) pl.innerHTML = ''; }, 1800);
    state.current = art;
    $('loading').classList.add('done');
    updatePlaque(art);
    updateHudInfo();
  }

  function updatePlaque(art) {
    var p = $('plaque');
    p.querySelector('.pl-title').textContent = art.title || '';
    var a = art.artist || '';
    if (art.date) a += (a ? ', ' : '') + art.date;
    p.querySelector('.pl-artist').textContent = a;
    p.querySelector('.pl-museum').textContent = art.museum || '';
    clearTimeout(plaqueTimer);
    var mode = state.plaqueManual !== null ? (state.plaqueManual ? 'always' : 'off') : prefs.plaqueMode;
    if (mode === 'off') { p.classList.add('hidden-el'); return; }
    p.classList.remove('hidden-el');
    if (mode === 'change') plaqueTimer = setTimeout(function () { p.classList.add('hidden-el'); }, 6000);
  }

  function toast(msg, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden-el');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden-el'); }, ms || 2200);
  }

  // ---------- navigation ----------
  function schedule() {
    clearTimeout(slideTimer);
    if (!state.playing) return;
    var iv = INTERVALS[prefs.interval] || INTERVALS[1];
    if (!iv.s) return;
    slideTimer = setTimeout(function () { next(true); }, iv.s * 1000);
  }

  function preloadNext() {
    var n = state.list[(state.index + 1) % state.list.length];
    if (n) loadImage(n.src).catch(function () {});
  }

  // Show list[i]; if it fails, try following items.
  function goTo(i, dir, tries) {
    if (!state.list.length) return;
    tries = tries || 0;
    var n = state.list.length;
    i = ((i % n) + n) % n;
    var art = state.list[i];
    var my = ++state.token;
    loadImage(art.src).then(function (rec) {
      if (my !== state.token) return;
      state.index = i;
      showArtwork(art, rec);
      if (dir !== 0) { state.history = state.history.slice(0, state.hpos + 1); state.history.push(i); state.hpos = state.history.length - 1; }
      schedule();
      preloadNext();
      if (prefs.category === 'discover' && discoverPool.length < 8) fetchDiscover().then(function () { if (prefs.category === 'discover') refillDiscover(); });
    }).catch(function (e) {
      if (my !== state.token) return;
      console.warn('image failed', art.src, e && e.message);
      if (tries < 12) goTo(i + (dir < 0 ? -1 : 1), dir, tries + 1);
      else { toast('Could not load artwork from the internet'); schedule(); }
    });
  }

  function refillDiscover() {
    var have = {};
    state.list.forEach(function (a) { have[a.id] = true; });
    var add = discoverPool.filter(function (a) { return !have[a.id]; });
    if (add.length) state.list = state.list.slice(0, state.index + 1).concat(add, state.list.slice(state.index + 1));
  }

  function next() {
    if (state.hpos < state.history.length - 1) {
      state.hpos++;
      goTo(state.history[state.hpos], 0);
      return;
    }
    goTo(state.index + 1, 1);
  }
  function prev() {
    if (state.hpos > 0) { state.hpos--; goTo(state.history[state.hpos], 0); return; }
    goTo(state.index - 1, -1);
  }

  function startCategory(jump) {
    buildList();
    if (prefs.category === 'discover') {
      toast('Discover More: fetching fresh museum art…', 3000);
      fetchDiscover().then(function (added) {
        buildList();
        if (!added && !discoverPool.length) toast('Live discovery unavailable, showing masterpieces');
        goTo(0, 1);
      });
    } else {
      goTo(0, 1);
    }
  }

  function setPlaying(p) {
    state.playing = p;
    $('paused').classList.toggle('hidden-el', p);
    schedule();
    updateHudInfo();
  }

  // ---------- HUD ----------
  var BUTTONS = [
    { id: 'prev', label: 'Artwork', value: function () { return '‹ Previous'; }, act: function () { prev(); } },
    { id: 'play', label: 'Slideshow', value: function () { return state.playing ? '❚❚ Pause' : '▶ Play'; }, act: function () { setPlaying(!state.playing); } },
    { id: 'next', label: 'Artwork', value: function () { return 'Next ›'; }, act: function () { next(); } },
    { id: 'mat', label: 'Mat & Frame', value: function () { var m = MATS[idx(MATS, function (x) { return x.id === prefs.mat; })]; return m ? m.name : ''; },
      act: function (d) { cycleMat(d || 1); }, adjust: true },
    { id: 'bright', label: 'Brightness', value: function () { return BRIGHT[prefs.brightness] + '%'; },
      act: function (d) { cycleBrightness(d === -1 ? 1 : -1); }, adjust: true },
    { id: 'interval', label: 'Interval', value: function () { return INTERVALS[prefs.interval].name; },
      act: function (d) { prefs.interval = (prefs.interval + (d === -1 ? INTERVALS.length - 1 : 1)) % INTERVALS.length; savePrefs(); schedule(); }, adjust: true },
    { id: 'cat', label: 'Collection', value: function () { var c = CATS[idx(CATS, function (x) { return x.id === prefs.category; })]; return c ? c.name : ''; },
      act: function (d) { var i = idx(CATS, function (x) { return x.id === prefs.category; }); prefs.category = CATS[(i + (d === -1 ? CATS.length - 1 : 1)) % CATS.length].id; savePrefs(); startCategory(); }, adjust: true },
    { id: 'shuffle', label: 'Order', value: function () { return prefs.shuffle ? 'Shuffle' : 'In Order'; },
      act: function () { prefs.shuffle = !prefs.shuffle; savePrefs(); var cur = state.current; buildList(); if (cur) { var k = idx(state.list, function (a) { return a.id === cur.id; }); state.index = k >= 0 ? k : 0; } } },
    { id: 'plaque', label: 'Plaque', value: function () { var p = PLAQUES[idx(PLAQUES, function (x) { return x.id === prefs.plaqueMode; })]; return p ? p.name : ''; },
      act: function (d) { var i = idx(PLAQUES, function (x) { return x.id === prefs.plaqueMode; }); prefs.plaqueMode = PLAQUES[(i + (d === -1 ? PLAQUES.length - 1 : 1)) % PLAQUES.length].id; state.plaqueManual = null; savePrefs(); if (state.current) updatePlaque(state.current); }, adjust: true },
    { id: 'clock', label: 'Clock', value: function () { return prefs.clock === 'on' ? 'Subtle Corner' : 'Off'; },
      act: function () { prefs.clock = prefs.clock === 'on' ? 'off' : 'on'; savePrefs(); applyLook(); } },
    { id: 'dark', label: 'Dark Mode', value: function () { return prefs.dark ? 'On' : 'Off'; },
      act: function () {
        prefs.dark = !prefs.dark; savePrefs(); applyLook();
        if (!state.hudOpen) toast('Dark Mode: ' + (prefs.dark ? 'On' : 'Off'));
      } },
    { id: 'warm', label: 'Warm Tone', value: function () { return prefs.warm ? 'On' : 'Off'; },
      act: function () { prefs.warm = !prefs.warm; savePrefs(); applyLook(); } },
    { id: 'fresh', label: 'Discover', value: function () { return '⟳ Fetch Fresh'; },
      act: function () {
        toast('Fetching fresh museum art…', 3000);
        fetchDiscover().then(function (n) {
          if (prefs.category !== 'discover') { prefs.category = 'discover'; savePrefs(); }
          buildList();
          toast(n ? ('Added ' + n + ' new artworks') : 'No new artworks right now');
          goTo(0, 1);
        });
      } }
  ];

  function renderHud() {
    var c = $('hud-controls');
    c.innerHTML = '';
    BUTTONS.forEach(function (b, i) {
      var el = document.createElement('div');
      el.className = 'hud-btn' + (i === state.focus ? ' focused' : '');
      el.id = 'hb-' + b.id;
      var l = document.createElement('span'); l.className = 'hb-label'; l.textContent = b.label;
      var v = document.createElement('span'); v.className = 'hb-value'; v.textContent = b.value();
      el.appendChild(l); el.appendChild(v);
      c.appendChild(el);
    });
    updateHudInfo();
  }

  function updateHudInfo() {
    var a = state.current;
    if (a) {
      $('hud-title').textContent = a.title || '';
      var s = a.artist || ''; if (a.date) s += (s ? ', ' : '') + a.date;
      $('hud-artist').textContent = s;
      $('hud-museum').textContent = (a.museum || '') + (a.live ? '  ·  Live discovery' : '');
      $('hud-pos').textContent = (state.index + 1) + ' / ' + state.list.length;
    }
    var c = CATS[idx(CATS, function (x) { return x.id === prefs.category; })];
    $('hud-cat').textContent = c ? c.name : '';
    $('hud-status').textContent = state.playing && INTERVALS[prefs.interval].s ? 'Playing' : (state.playing ? 'Manual' : 'Paused');
    if (state.hudOpen) {
      BUTTONS.forEach(function (b, i) {
        var el = $('hb-' + b.id);
        if (!el) return;
        el.querySelector('.hb-value').textContent = b.value();
        el.classList.toggle('focused', i === state.focus);
      });
    }
  }

  function hudActivity() {
    clearTimeout(hudTimer);
    hudTimer = setTimeout(closeHud, 8000);
  }
  function openHud() {
    state.hudOpen = true;
    renderHud();
    $('hud').classList.remove('hidden-el');
    $('hud').setAttribute('aria-hidden', 'false');
    document.body.classList.add('hud-open');
    hudActivity();
  }
  function closeHud() {
    state.hudOpen = false;
    clearTimeout(hudTimer);
    $('hud').classList.add('hidden-el');
    $('hud').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('hud-open');
  }

  function cycleMat(d) {
    var i = idx(MATS, function (m) { return m.id === prefs.mat; });
    i = (i + (d || 1) + MATS.length) % MATS.length;
    prefs.mat = MATS[i].id; savePrefs(); applyLook();
    if (!state.hudOpen) toast('Mat: ' + MATS[i].name);
    updateHudInfo();
  }
  function cycleBrightness(d) {
    // d = +1 means brighter
    var i = prefs.brightness - (d || -1);
    if (i < 0) i = BRIGHT.length - 1;
    if (i >= BRIGHT.length) i = 0;
    prefs.brightness = i; savePrefs(); applyLook();
    if (!state.hudOpen) toast('Brightness: ' + BRIGHT[i] + '%');
    updateHudInfo();
  }

  // ---------- clock ----------
  function tickClock() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? 'PM' : 'AM';
    var hh = h % 12; if (hh === 0) hh = 12;
    $('clock').textContent = hh + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }

  // ---------- keys ----------
  function onKey(e) {
    var k = e.keyCode || e.which;
    var handled = true;
    switch (k) {
      case 37: // Left
        if (state.hudOpen) { state.focus = (state.focus + BUTTONS.length - 1) % BUTTONS.length; updateHudInfo(); hudActivity(); }
        else prev();
        break;
      case 39: // Right
        if (state.hudOpen) { state.focus = (state.focus + 1) % BUTTONS.length; updateHudInfo(); hudActivity(); }
        else next();
        break;
      case 38: // Up
        if (state.hudOpen) { var bu = BUTTONS[state.focus]; if (bu.adjust) bu.act(-1); else if (bu.id === 'clock' || bu.id === 'warm' || bu.id === 'dark' || bu.id === 'shuffle') bu.act(); updateHudInfo(); hudActivity(); }
        else cycleMat(1);
        break;
      case 40: // Down
        if (state.hudOpen) { var bd = BUTTONS[state.focus]; if (bd.adjust) bd.act(1); else if (bd.id === 'clock' || bd.id === 'warm' || bd.id === 'dark' || bd.id === 'shuffle') bd.act(); updateHudInfo(); hudActivity(); }
        else cycleBrightness(-1);
        break;
      case 13: // OK / Enter
        if (state.hudOpen) { BUTTONS[state.focus].act(1); updateHudInfo(); hudActivity(); }
        else openHud();
        break;
      case 10252: case 415: case 19: case 32: // MediaPlayPause / Play / Pause / Space
        setPlaying(!state.playing);
        toast(state.playing ? 'Slideshow resumed' : 'Slideshow paused');
        if (state.hudOpen) hudActivity();
        break;
      case 457: case 73: case 105: // Info / i
        if (state.plaqueManual === null) state.plaqueManual = $('plaque').classList.contains('hidden-el');
        else state.plaqueManual = !state.plaqueManual;
        if (state.current) updatePlaque(state.current);
        break;
      case 10009: case 27: case 8: // Return / Esc / Backspace
        if (state.hudOpen) closeHud();
        else exitApp();
        break;
      default:
        handled = false;
    }
    if (handled && e.preventDefault) e.preventDefault();
  }

  function exitApp() {
    try { restoreScreenSaver(); } catch (e) {}
    try { tizen.application.getCurrentApplication().exit(); } catch (e) { console.log('exit requested'); }
  }

  function registerKeys() {
    try {
      tizen.tvinputdevice.registerKeyBatch(['MediaPlayPause', 'MediaPlay', 'MediaPause', 'Info']);
    } catch (e) {}
  }

  // ---------- screen saver ----------
  function keepAwake() {
    try { webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_OFF); } catch (e) {}
  }
  function restoreScreenSaver() {
    try { webapis.appcommon.setScreenSaver(webapis.appcommon.AppCommonScreenSaverState.SCREEN_SAVER_ON); } catch (e) {}
  }

  // ---------- init ----------
  function init() {
    registerKeys();
    keepAwake();
    applyLook();
    tickClock();
    setInterval(tickClock, 10000);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) restoreScreenSaver(); else keepAwake();
    });
    window.addEventListener('unload', restoreScreenSaver);
    startCategory();
    // warm the discovery pool in the background
    setTimeout(function () { fetchDiscover(); }, 4000);
  }

  window.MuseumFrame = { state: state, prefs: prefs, openHud: openHud, closeHud: closeHud, next: next, prev: prev };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

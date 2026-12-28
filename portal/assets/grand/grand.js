/* Homepage, grand edition: scene changes behind a gold blade, live fireworks, snow and
   gold dust on canvas, light that follows the pointer, and the ribbon drawn by scrolling. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var R = function (a, b) { return a + Math.random() * (b - a); };
  var gh = $('.gh'), hd = $('.hd');

  /* header sits over the scene until the visitor scrolls */
  function size() { gh.style.setProperty('--hdh', (hd.querySelector('.sheet.open') ? 118 : hd.offsetHeight) + 'px'); gh.style.setProperty('--skew', -Math.atan(.22 * gh.offsetWidth / gh.offsetHeight) * 180 / Math.PI + 'deg');
    }
  function head() { hd.classList.toggle('over', scrollY < 90 && !$('.sheet.open')); }
  size(); head(); addEventListener('resize', size); addEventListener('scroll', head, { passive: true });
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(size); ro.observe(hd); }
  if ($('.hd-burger')) $('.hd-burger').addEventListener('click', function () { setTimeout(head, 0); });

  /* ---- scenes ---- */
  var scenes = $$('.gh-scene'), panels = $$('.gh-panel'), dots = $$('.gh-dots button:not(.gh-pause)'), blade = $('.gh-blade'), pauseB = $('.gh-pause');
  var cur = 0, busy = false, held = still, LEN = 8500, acc = 0, last = performance.now(), ghSeen = true;
  function mark() { if (panels.length > 1) panels.forEach(function (p, k) { p.setAttribute('aria-hidden', k !== cur); $$('a', p).forEach(function (a) { a.tabIndex = k === cur ? 0 : -1; }); }); dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', k === cur); }); }
  function show(n) { if (panels.length < 2) return; panels.forEach(function (p, k) { p.classList.toggle('on', k === n); p.classList.remove('go'); }); void panels[n].offsetWidth; if (!still) panels[n].classList.add('go'); }
  function go(n) {
    n = (n + scenes.length) % scenes.length; if (busy || n === cur) return;
    var a = scenes[cur], b = scenes[n], img = $('img', b); img.loading = 'eager';
    var run = function () {
      acc = 0; cur = n; mark();
      if (still) { a.classList.remove('on'); b.classList.add('on'); show(n); busy = false; return; }
      b.classList.add('in'); blade.style.visibility = 'visible';
      /* the blade and the edge it cuts move in the same frame, so they never part */
      var t0 = 0, sk = 22; (function cut(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1450), e = k < .5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2, top;
        top = 124 - 124 * e; b.style.clipPath = 'polygon(' + top + '% 0,125% 0,125% 100%,' + (top - sk) + '% 100%)'; blade.style.transform = 'translateX(' + ((top - sk / 2) * gh.offsetWidth / 100 - 6.5) + 'px) skewX(var(--skew))';
        if (k < 1) return requestAnimationFrame(cut); a.classList.remove('on'); b.classList.add('on'); b.classList.remove('in'); b.style.clipPath = ''; blade.style.visibility = 'hidden'; busy = false; })(performance.now());
      setTimeout(function () { show(n); }, 620);
    };
    busy = true; (img.decode ? img.decode() : Promise.resolve()).then(run, run);
  }
  mark(); if (!still && panels[0]) panels[0].classList.add('go');
  dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
  function hold(v) { held = v; if (!pauseB) return; pauseB.setAttribute('aria-pressed', v); pauseB.setAttribute('aria-label', v ? 'Play the slideshow' : 'Pause the slideshow'); }
  hold(still); if (pauseB) pauseB.addEventListener('click', function () { hold(!held); });
  var x0 = null; gh.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  gh.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 48 && scenes.length > 1) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
  setTimeout(function () { scenes.forEach(function (s) { $('img', s).loading = 'eager'; }); }, 2500);

  /* ---- canvas atmosphere ---- */
  function glow(rgb) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.16, 'rgba(' + rgb + ',.95)'); g.addColorStop(.45, 'rgba(' + rgb + ',.28)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; }
  var flake = function () { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.3, 'rgba(246,249,255,.72)'); g.addColorStop(.62, 'rgba(230,238,255,.22)'); g.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
  var GOLD = glow('255,200,96'), WHITE = flake(), RUBY = glow('255,84,104'), CHAMP = glow('255,232,180');
  var INK = [['255,206,110', GOLD], ['255,236,190', CHAMP], ['255,96,112', RUBY]];

  var MODE = { palace: 'snow', stairs: 'confetti', ballroom: 'dust' };
  function Sky(cv) {
    var kind = cv.dataset.fx, x = cv.getContext('2d'), W, H, D, on = false, motes = [], sparks = [], rockets = [], next = 500, mode = '';
    function fit() { D = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; x.setTransform(D, 0, 0, D, 0, 0); fill(); }
    function mote(m, first) { var d = Math.pow(Math.random(), mode === 'snow' ? 3.2 : 1.8); m.d = d; m.x = R(0, W); m.y = first ? R(0, H) : (mode === 'snow' || mode === 'confetti' ? -20 : H + 20); m.s = mode === 'snow' ? 1.7 + d * 8 : 2.5 + d * 9; m.v = (mode === 'snow' ? 16 + d * 52 : mode === 'confetti' ? 22 + d * 46 : -(7 + d * 20)); m.p = R(0, 7); m.w = R(.5, 1.6); m.r = R(0, 6.3); m.a = mode === 'snow' ? .5 + .3 * d : .25 + .75 * Math.random(); return m; }
    function fill() { var n = Math.round(Math.min(170, W * H / 8800) * (kind === 'dust' ? .6 : 1) * (mode === 'snow' ? 1.8 : 1)); motes = []; for (var i = 0; i < n; i++) motes.push(mote({}, true)); }
    function setMode(m) { if (m !== mode) { mode = m; fill(); } }
    function burst(px, py, k) { var c = INK[Math.random() < .62 ? 0 : Math.random() < .6 ? 1 : 2], n = 70 + k * 70 | 0, ring = Math.random() < .3; sparks.push({ f: 1, x: px, y: py, l: .5, m: .5, k: k, g: c[1] });
      for (var i = 0; i < n; i++) { var a = 6.283 * i / n + R(-.05, .05), v = (ring ? R(.9, 1) : Math.sqrt(R(.05, 1))) * 235 * k, m = R(1.1, 2.1); sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: m, m: m, c: c[0], g: c[1], t: [], q: Math.random() }); } }
    function launch() { var m = innerWidth < 761, px, py, k; if (kind === 'hero') { px = W * (m ? R(.12, .5) : R(.33, .5)); py = H * (m ? R(.15, .24) : R(.2, .36)); k = m ? R(.28, .42) : R(.36, .62); } else { px = W * (m ? R(.1, .9) : R(.42, .95)); py = H * (m ? R(.1, .24) : R(.1, .36)); k = m ? R(.45, .75) : R(.7, 1.15); }
      rockets.push({ x: px + R(-20, 20), y: kind === 'hero' ? py + H * .22 : H * .74, tx: px, ty: py, k: k, t: 0 }); }
    this.step = function (dt, now) {
      if (!on) return; if (kind === 'hero') setMode(MODE[scenes[cur].dataset.scene]); if (kind === 'hero' && scenes[cur].dataset.scene !== 'palace') { sparks.length = rockets.length = 0; next = 900; } x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; var i, p;
      if (kind === 'nye' || (kind === 'hero' && scenes[cur].dataset.scene === 'palace')) { next -= dt * 1000; if (next < 0) { launch(); next = kind === 'nye' ? R(650, 1700) : R(1500, 3200); } }
      for (i = rockets.length; i--;) { p = rockets[i]; p.t += dt / .85; var e = 1 - Math.pow(1 - Math.min(p.t, 1), 2.2), yy = p.y + (p.ty - p.y) * e, xx = p.x + (p.tx - p.x) * e; x.globalAlpha = .8 * (1 - p.t * .5); x.drawImage(CHAMP, xx - 5, yy - 5, 10, 10); if (Math.random() < .7) sparks.push({ x: xx, y: yy, vx: R(-8, 8), vy: R(8, 26), l: .5, m: .5, c: '255,206,110', g: GOLD, t: [], q: 1 }); if (p.t >= 1) { rockets.splice(i, 1); burst(p.tx, p.ty, p.k); } }
      for (i = sparks.length; i--;) { p = sparks[i]; p.l -= dt; if (p.l <= 0) { sparks.splice(i, 1); continue; } var f = p.l / p.m;
        if (p.f) { var z = 420 * p.k * (1.3 - f * .4); x.globalAlpha = f * f * .42; x.drawImage(p.g, p.x - z / 2, p.y - z / 2, z, z); continue; }
        p.t.push(p.x, p.y); if (p.t.length > 22) p.t.splice(0, 2); var dr = Math.pow(.18, dt); p.vx *= dr; p.vy = p.vy * dr + 46 * dt; p.x += p.vx * dt; p.y += p.vy * dt; var al = Math.min(1, f * 1.7, (p.m - p.l) * 5) * (f < .45 && p.q > .5 ? .35 + .65 * Math.random() : 1);
        x.globalAlpha = al * .62; x.strokeStyle = 'rgb(' + p.c + ')'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(p.t[0], p.t[1]); for (var j = 2; j < p.t.length; j += 2) x.lineTo(p.t[j], p.t[j + 1]); x.lineTo(p.x, p.y); x.stroke(); x.globalAlpha = al; x.drawImage(p.g, p.x - 4.5, p.y - 4.5, 9, 9); }
      for (i = 0; i < motes.length; i++) { p = motes[i]; p.y += p.v * dt; p.x += Math.sin(now / 1100 * p.w + p.p) * (6 + p.d * 18) * dt + (mode === 'snow' ? 9 * dt : 0); if (p.y > H + 24 || p.y < -24 || p.x > W + 24) mote(p);
        if (mode === 'confetti') { p.r += dt * p.w * 2.4; var h = Math.abs(Math.cos(p.r * 1.3)); x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = p.a * (.35 + .65 * h); x.fillStyle = h > .72 ? '#fff0b8' : '#dc9a30'; x.fillRect(-p.s * .42, -p.s * .5 * h, p.s * .84, p.s * h); x.restore(); }
        else { x.globalAlpha = p.a * (mode === 'snow' ? 1 : .35 + .65 * Math.abs(Math.sin(now / 900 * p.w + p.p))); x.drawImage(mode === 'snow' ? WHITE : GOLD, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); } }
      x.globalAlpha = 1; };
    mode = kind === 'hero' ? MODE[scenes[0].dataset.scene] : 'dust'; fit(); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(cv);
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (kind === 'hero') ghSeen = on; }).observe(cv);
  }
  var skies = still ? [] : $$('.fx').map(function (c) { return new Sky(c); });

  /* ---- ribbon follows the scroll ---- */
  var satin = $('.satin');
  function draw() { if (!satin || still) return; var r = satin.getBoundingClientRect(), p = (innerHeight * .96 - r.top) / (innerHeight * .62); satin.style.setProperty('--draw', Math.max(0, Math.min(1, p))); }
  draw(); addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw);

  (function frame(now) { requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return;
    if (scenes.length > 1 && !held && !busy && ghSeen) { acc += dt * 1000; dots[cur].style.setProperty('--p', Math.min(100, acc / LEN * 100) + '%'); if (acc > LEN) go(cur + 1); }
    for (var i = 0; i < skies.length; i++) skies[i].step(dt, now); })(last);
  if (still) dots.forEach(function (d) { d.style.setProperty('--p', '100%'); });

  /* ---- pointer light and depth ---- */
  if (!still && matchMedia('(hover:hover)').matches) {
    gh.addEventListener('pointermove', function (e) { gh.style.setProperty('--px', e.clientX / innerWidth * 2 - 1); gh.style.setProperty('--py', e.clientY / innerHeight * 2 - 1); });
    $$('.oc,.ec,.cc').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }); });
    $$('.velvet-ruby,.velvet-navy').forEach(function (c) { c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--lx', (e.clientX - r.left) / r.width * 100 + '%'); c.style.setProperty('--ly', (e.clientY - r.top) / r.height * 100 + '%'); }); });
  }
  /* collection doors and workshop list */
  var cc = $$('.cc'); cc.forEach(function (c) { var f = function () { cc.forEach(function (o) { o.classList.toggle('on', o === c); }); }; c.addEventListener('pointerenter', f); c.addEventListener('focus', f); });
  var te = $$('.tech li'), vw = $$('.craft-view img');
  te.forEach(function (l, k) { var f = function () { te.forEach(function (o, j) { o.classList.toggle('on', j === k); $('button', o).setAttribute('aria-expanded', j === k); vw[j].classList.toggle('on', j === k); }); }; var b = $('button', l); b.addEventListener('pointerenter', f); b.addEventListener('focus', f); b.addEventListener('click', f); });
})();

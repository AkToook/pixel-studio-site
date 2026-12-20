/* Pixeldor — page d'accueil : scroll adouci, écrans épinglés, effets liés au scroll.
   Sans ce fichier, ou si les animations sont désactivées, la page reste complète et fixe. */
(function () {
  'use strict';
  var w = window, d = document, root = d.documentElement;
  var fx = root.classList.contains('fx');
  var mqPin = w.matchMedia('(min-width:1000px) and (min-height:640px)');
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var offTop = function (el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  w.__pd = true;

  /* ── Scroll adouci (ordinateur uniquement) ── */
  var lenis = null;
  if (fx && w.Lenis && w.matchMedia('(pointer:fine)').matches) {
    lenis = new w.Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    w.pdLenis = lenis;
    $$('.modal-box,.cnil-modal-box,.menu').forEach(function (el) { el.setAttribute('data-lenis-prevent', ''); });
    ['openIntake', 'closeIntake'].forEach(function (name, i) {
      var orig = w[name]; if (typeof orig !== 'function') return;
      w[name] = function () { i ? lenis.start() : lenis.stop(); return orig.apply(this, arguments); };
    });
  }
  var scrollToY = function (y) { lenis ? lenis.scrollTo(y, { immediate: true }) : w.scrollTo(0, y); };

  /* ── Éléments ── */
  var nav = $('#nav'), menu = $('#menu'), burger = $('#burger'), callbtn = $('#callbtn');
  var hero = $('#hero'), slidesBox = $('.slides');
  var manifest = $('#manifest'), words = [];
  var constat = $('#constat'), sdQ = $('#sdQ'), sdRes = $$('.sd-res'), sdMiss = $('.sd-miss');
  var poles = $$('.pole'), polesBox = $('#poles');
  var ribbon = $('#ribbon');
  var hwrap = $('#hwrap'), hpin = $('.hpin'), htrack = $('#htrack'), hline = $('#hline'), hcount = $('#hcount');
  var projs = $$('.proj:not(.end)');
  var steps = $('#steps'), arrows = $$('.arrow');
  var vid = $('#aboutVid');
  var logosTrack = $('#logosTrack'), logosAnim = null, logosTimer;
  var hfs = $$('.hf'), hfP = { x: 0, y: 0, s: 0 };

  /* ── La phrase des chiffres : un <span> par mot ── */
  if (manifest && fx) {
    (function split(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(' ')); return; }
            var s = d.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); words.push(s);
            if (node.nodeName === 'B' && /^\d+$/.test(t)) s._n = +t;
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(manifest);
  }

  /* ── Ruban : on répète le texte pour remplir la largeur ── */
  var ribbonW = 0;
  if (ribbon) {
    var set = ribbon.innerHTML; ribbon.innerHTML = set + set + set + set + set + set;
  }

  /* ── Démo Google ── */
  var market = function () {
    var m = null; try { m = sessionStorage.getItem('pd_geo'); } catch (e) {}
    if (!m) { try { m = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Casablanca' ? 'ma' : 'fr'; } catch (e) { m = 'fr'; } }
    return m;
  };
  var city = 'Paris', lastN = -1;
  function setCity() {
    var c = market() === 'ma' ? 'Casablanca' : 'Paris';
    if (c === city && lastN !== -1) return;
    city = c; $$('.sdV').forEach(function (e) { e.textContent = c; }); lastN = -2;
    if (!fx) writeQuery(('restaurant ' + city).length);
  }
  function writeQuery(n) {
    if (n === lastN || !sdQ) return; lastN = n;
    var full = 'restaurant ' + city, a = full.slice(0, Math.min(n, 11)), b = n > 11 ? full.slice(11, n) : '';
    sdQ.textContent = a;
    if (b) { var s = d.createElement('span'); s.className = 'bluet'; s.textContent = b; sdQ.appendChild(s); }
  }
  function demo(p) {
    var full = 'restaurant ' + city;
    writeQuery(Math.round(clamp(p / 0.36, 0, 1) * full.length));
    sdRes.forEach(function (r, i) { r.classList.toggle('on', p > 0.42 + i * 0.13); });
    if (sdMiss) sdMiss.classList.toggle('on', p > 0.84);
  }
  var demoPlayed = false;
  function playDemo() {
    if (demoPlayed) return; demoPlayed = true;
    var t0 = performance.now();
    (function tick(t) { var p = clamp((t - t0) / 3200, 0, 1); demo(p); if (p < 1) requestAnimationFrame(tick); })(t0);
  }

  /* ── Carrousel du hero ── */
  var slides = $$('.slide'), cur = 0, stageName = $('#stageName'), stageCount = $('#stageCount'), auto = null, stageHover = false, heroVisible = true;
  function go(n, manual) {
    if (!slides.length) return;
    slides[cur].classList.remove('on'); slides[cur].tabIndex = -1;
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('on'); slides[cur].tabIndex = 0;
    stageName.textContent = slides[cur].dataset.name;
    stageCount.setAttribute('aria-live', manual ? 'polite' : 'off');
    stageCount.textContent = pad(cur + 1) + ' / ' + pad(slides.length);
  }
  function autoplay() {
    clearInterval(auto);
    if (!fx) return;
    auto = setInterval(function () { if (!stageHover && heroVisible && !d.hidden) go(cur + 1, false); }, 4500);
  }
  if (slides.length) {
    $('#stagePrev').addEventListener('click', function () { go(cur - 1, true); autoplay(); });
    $('#stageNext').addEventListener('click', function () { go(cur + 1, true); autoplay(); });
    var stage = $('#stage');
    stage.addEventListener('mouseenter', function () { stageHover = true; });
    stage.addEventListener('mouseleave', function () { stageHover = false; });
    stage.addEventListener('focusin', function () { stageHover = true; });
    stage.addEventListener('focusout', function () { stageHover = false; });
    autoplay();
  }

  /* ── Mesures (recalculées au redimensionnement) ── */
  var M = { pin: false }, lastY = w.scrollY;
  function measure() {
    M.vh = w.innerHeight; M.vw = root.clientWidth;
    M.pin = fx && mqPin.matches; root.classList.toggle('pin', M.pin);
    if (hero) M.heroH = hero.offsetHeight;
    if (manifest) { M.manTop = offTop(manifest); M.manH = manifest.offsetHeight; }
    if (constat) { M.conTop = offTop(constat); M.conH = constat.offsetHeight; }
    if (polesBox) {
      var y = offTop(polesBox), gap = parseFloat(getComputedStyle(polesBox).rowGap) || 0;
      M.poles = poles.map(function (p, i) { var o = { top: y, h: p.offsetHeight, stick: 108 + i * 22 }; y += p.offsetHeight + gap; return o; });
    }
    if (ribbon) ribbonW = ribbon.scrollWidth / 6;
    if (hwrap) {
      hwrap.style.height = '';
      if (M.pin) { M.hmax = Math.max(0, htrack.scrollWidth - M.vw); hwrap.style.height = (M.vh + M.hmax) + 'px'; }
      else { M.hmax = 0; htrack.style.transform = ''; }
      M.hTop = offTop(hwrap);
      M.projX = projs.map(function (p) { return p.offsetLeft + p.offsetWidth / 2; });
      M.trackPad = parseFloat(getComputedStyle(htrack).paddingLeft) || 0;
    }
    if (steps) M.stepsTop = offTop(steps);
    if (vid) M.vidTop = offTop(vid);
  }

  /* ── À chaque image pendant le scroll ── */
  function update() {
    var y = w.scrollY, vh = M.vh, dy = y - lastY; lastY = y;

    if (nav && !(menu && menu.classList.contains('open'))) {
      if (y < 140) nav.classList.remove('hide');
      else if (dy > 5) nav.classList.add('hide');
      else if (dy < -5) nav.classList.remove('hide');
    }
    if (callbtn) callbtn.classList.toggle('show', y > vh * 0.8 && !d.querySelector('#cnil-banner.visible'));
    if (!fx) return;

    if (hero && y < M.heroH + 40) {
      var hp = clamp(y / M.heroH, 0, 1);
      hero.style.transform = 'scale(' + (1 - hp * 0.07).toFixed(4) + ')';
      if (slidesBox && M.pin) slidesBox.style.transform = 'translate3d(0,' + (hp * 46).toFixed(1) + 'px,0)';
      if (hfs.length) { hfP.s = hp; placeHf(); }
    }

    if (words.length) {
      var mp = clamp((y + vh * 0.8 - M.manTop) / (M.manH + vh * 0.34), 0, 1), lit = Math.round(mp * words.length);
      if (lit !== M.lit) { M.lit = lit; words.forEach(function (s, i) { var on = i < lit; if (on && s._n !== undefined && !s._c) countUp(s); s.classList.toggle('on', on); }); }
    }

    if (constat && M.pin) demo(clamp((y - M.conTop) / (M.conH - vh) / 0.86, 0, 1));

    if (M.poles && M.pin) {
      var acc = 0;
      for (var i = poles.length - 1; i >= 0; i--) {
        poles[i].style.transform = acc ? 'scale(' + (1 - acc).toFixed(4) + ')' : '';
        var o = M.poles[i];
        acc += 0.045 * clamp(1 - (o.top - y - o.stick) / (o.h * 0.9), 0, 1);
      }
    }

    if (ribbon && ribbonW) ribbon.style.transform = 'translate3d(' + (-((y * 0.4) % ribbonW)).toFixed(1) + 'px,0,0)';

    if (hwrap && M.pin && M.hmax) {
      var p = clamp((y - M.hTop) / M.hmax, 0, 1), x = p * M.hmax;
      htrack.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
      hline.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      var mid = x + M.vw / 2, idx = 0, best = 1e9;
      M.projX.forEach(function (cx, k) { var dist = Math.abs(cx - mid); if (dist < best) { best = dist; idx = k; } });
      if (idx !== M.idx) { M.idx = idx; hcount.textContent = pad(idx + 1) + ' / ' + pad(projs.length); }
    }

    if (arrows.length && M.pin) {
      var ap = clamp((y + vh * 0.72 - M.stepsTop) / (vh * 0.5), 0, 1);
      arrows.forEach(function (a, k) { a.style.setProperty('--d', (1 - clamp(ap * 3 - k, 0, 1)).toFixed(3)); });
    }

    if (vid) vid.style.setProperty('--s', (0.8 + 0.2 * clamp((y + vh - M.vidTop) / (vh * 0.75), 0, 1)).toFixed(4));

    if (logosAnim && Math.abs(dy) > 1) {
      logosAnim.updatePlaybackRate(1 + Math.min(Math.abs(dy) / 9, 6));
      clearTimeout(logosTimer); logosTimer = setTimeout(function () { logosAnim.updatePlaybackRate(1); }, 160);
    }
  }

  /* ── Objets du hero : suivent la souris et le scroll, chacun à sa profondeur ── */
  function placeHf() {
    hfs.forEach(function (el) {
      var k = +el.dataset.d || 20;
      el.style.transform = 'translate3d(' + (-hfP.x * k).toFixed(1) + 'px,' + (-hfP.y * k * 0.8 - hfP.s * k * 7).toFixed(1) + 'px,0)';
    });
  }
  if (fx && hero && hfs.length && w.matchMedia('(pointer:fine)').matches) {
    var hfT = { x: 0, y: 0 }, hfRun = false;
    var hfLoop = function () {
      hfP.x += (hfT.x - hfP.x) * 0.08; hfP.y += (hfT.y - hfP.y) * 0.08; placeHf();
      if (Math.abs(hfT.x - hfP.x) + Math.abs(hfT.y - hfP.y) > 0.002) requestAnimationFrame(hfLoop); else hfRun = false;
    };
    var hfGo = function () { if (!hfRun) { hfRun = true; requestAnimationFrame(hfLoop); } };
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hfT.x = (e.clientX - r.left) / r.width * 2 - 1; hfT.y = (e.clientY - r.top) / r.height * 2 - 1; hfGo();
    });
    hero.addEventListener('pointerleave', function () { hfT.x = 0; hfT.y = 0; hfGo(); });
  }

  /* ── Chiffres : ils comptent la première fois qu'ils s'allument ── */
  function countUp(s) {
    s._c = true;
    var n = s._n, from = n >= 10 ? Math.pow(10, String(n).length - 1) : 0, t0 = performance.now();
    var done = function () { s.textContent = n; s.classList.add('pop'); };
    if (from === n) return done();
    (function tick(t) {
      var p = clamp((t - t0) / 650, 0, 1);
      s.textContent = Math.round(from + (n - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick); else done();
    })(t0);
  }

  /* ── Cartes services : l'objet 3D penche vers la souris ── */
  if (fx && w.matchMedia('(pointer:fine)').matches) poles.forEach(function (p) {
    var o = $('.pole-obj', p); if (!o) return;
    p.addEventListener('pointermove', function (e) {
      var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      o.style.transform = 'translate(' + (x * 16).toFixed(1) + 'px,' + (y * 12 - 8).toFixed(1) + 'px) rotate(' + (x * -7).toFixed(1) + 'deg)';
    });
    p.addEventListener('pointerleave', function () { o.style.transform = ''; });
  });

  /* ── Vidéos des services ── */
  var vbox = $('#vbox'), vboxV = $('#vboxV');
  if (vbox && vboxV) {
    var vLast = null;
    var vClose = function () {
      if (vbox.hidden) return;
      vboxV.pause(); vbox.classList.remove('on');
      setTimeout(function () { vbox.hidden = true; vboxV.removeAttribute('src'); vboxV.load(); }, 300);
      if (lenis) lenis.start();
      if (vLast) vLast.focus();
    };
    $$('.pl-vid').forEach(function (b) {
      b.addEventListener('click', function () {
        vLast = b;
        vboxV.poster = '/img/services/' + b.dataset.v + '.jpg';
        vboxV.src = '/img/services/' + b.dataset.v + '.mp4';
        vbox.hidden = false; vbox.offsetWidth; vbox.classList.add('on');
        if (lenis) lenis.stop();
        var pr = vboxV.play(); if (pr && pr.catch) pr.catch(function () {});
        $('#vboxX').focus();
      });
    });
    $('#vboxX').addEventListener('click', vClose);
    vbox.addEventListener('click', function (e) { if (e.target === vbox) vClose(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') vClose(); });
    $('#vboxCta').addEventListener('click', function () { vLast = null; vClose(); if (typeof w.openIntake === 'function') w.openIntake(); });
  }

  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); }
  var rT;
  function onResize() { clearTimeout(rT); rT = setTimeout(function () { measure(); update(); }, 120); }

  /* ── Apparitions à l'entrée dans l'écran ── */
  if (fx && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    $$('.rv,.rise,.pole').forEach(function (el) { io.observe(el); });
    var heroIO = new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; });
    if (hero) heroIO.observe(hero);
    var demoBox = $('.constat-demo');
    if (demoBox) new IntersectionObserver(function (es, o) {
      if (es[0].isIntersecting && !M.pin) { playDemo(); o.disconnect(); }
    }, { threshold: 0.45 }).observe(demoBox);
  } else {
    $$('.rv,.rise').forEach(function (el) { el.classList.add('in'); });
  }

  /* ── Clavier : un lien hors écran dans le défilement horizontal amène son panneau ── */
  if (htrack) htrack.addEventListener('focusin', function (e) {
    if (!M.pin) return;
    var pj = e.target.closest && e.target.closest('.proj'); if (!pj) return;
    hpin.scrollLeft = 0;
    scrollToY(M.hTop + clamp(pj.offsetLeft - M.trackPad, 0, M.hmax));
  });

  /* ── Menu mobile : fermer en cliquant ailleurs ── */
  d.addEventListener('click', function (e) {
    if (!menu || !menu.classList.contains('open')) return;
    if (e.target.closest('#menu') || e.target.closest('#burger')) return;
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  });

  /* ── Démarrage ── */
  if (logosTrack && fx && logosTrack.getAnimations) logosAnim = logosTrack.getAnimations()[0] || null;
  setCity(); setTimeout(setCity, 2500);
  measure(); update();
  if (fx && !M.pin) demo(0);
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onResize);
  w.addEventListener('load', function () { measure(); update(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measure(); update(); });
  if (mqPin.addEventListener) mqPin.addEventListener('change', function () { measure(); update(); });
})();

/* Menu commun Pixeldor : burger, sous-menu Services sur mobile, lien Cookies. */
(function () {
  var d = document, menu = d.getElementById('pdnMenu'), burger = d.getElementById('pdnBurger');
  var mobile = window.matchMedia('(max-width:999px)');
  function close() {
    if (!menu) return;
    menu.classList.remove('open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }
  if (menu && burger) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (e.target.closest('#pdnMenu') || e.target.closest('#pdnBurger')) return;
      close();
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    var dd = menu.querySelector('.pdn-dd');
    if (dd) dd.firstElementChild.addEventListener('click', function (e) {
      if (!mobile.matches) return;
      e.preventDefault();
      dd.classList.toggle('open');
    });
  }
  // Apparition des blocs « reveal » : certaines pages (blog) n'ont pas de script pour les afficher.
  var rv = d.querySelectorAll('.reveal');
  if (rv.length) {
    var show = function (el) { el.classList.add('in'); el.classList.add('visible'); };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.08 });
      rv.forEach(function (el) { io.observe(el); });
    } else rv.forEach(show);
  }
  // Boutons flottants : WhatsApp en bas à droite partout, plus « Demander un devis » sur téléphone.
  if (!d.querySelector('.pd-fab') && d.body.classList.contains('pd-skin')) {
    var geo = null, num = '33620757517';
    try { geo = sessionStorage.getItem('pd_geo'); } catch (e) {}
    if (!geo) { try { if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Casablanca') geo = 'ma'; } catch (e) {} }
    if (geo === 'ma') num = '212788330413';
    var old = d.querySelector('a.wa[href*="wa.me"], a.wa-float[href*="wa.me"], .wa-float a[href*="wa.me"]');
    var msg = old && old.href.indexOf('?text=') > -1 ? old.href.split('?text=')[1] : 'Bonjour%20Pixeldor%2C%20je%20voudrais%20discuter%20d%27un%20projet';
    var onContact = /\/contact(\.html)?$/.test(location.pathname);
    var fab = d.createElement('div');
    fab.className = 'pd-fab hide' + (onContact ? ' solo' : '');
    fab.innerHTML = (onContact ? '' : '<a class="pd-fab-q" href="/contact.html">Demander un devis <span aria-hidden="true">\u2192</span></a>') +
      '<a class="pd-fab-wa" target="_blank" rel="noopener" aria-label="Nous \u00e9crire sur WhatsApp" href="https://wa.me/' + num + '?text=' + msg + '">' +
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span>WhatsApp</span></a>';
    d.body.appendChild(fab);
    d.body.classList.add('pd-fab-on');
    var sync = function () {
      var cookie = d.querySelector('#cnil-banner.visible');
      var far = (window.pageYOffset || 0) > window.innerHeight * 0.6;
      fab.classList.toggle('hide', !!cookie || (mobile.matches && !far));
    };
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    d.addEventListener('click', function () { setTimeout(sync, 400); });
    setTimeout(sync, 300);
  }
  // Bloc « Le constat » : la recherche Google s'écrit puis les résultats arrivent, une seule fois.
  var pc = d.querySelector('.pd-constat');
  if (pc) {
    var pq = pc.querySelector('.pdc-q'), pres = pc.querySelectorAll('.pdc-res'), mk = null, city = 'Paris';
    try { mk = sessionStorage.getItem('pd_geo'); } catch (e) {}
    if (!mk) { try { if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Casablanca') mk = 'ma'; } catch (e) {} }
    if (mk === 'ma') city = 'Casablanca';
    [].forEach.call(pc.querySelectorAll('.pdc-v'), function (e) { e.textContent = city; });
    var full = 'restaurant ' + city;
    var write = function (n) {
      pq.textContent = full.slice(0, Math.min(n, 11));
      if (n > 11) { var c = d.createElement('i'); c.textContent = full.slice(11, n); pq.appendChild(c); }
    };
    var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window);
    if (still) write(full.length);
    else {
      pc.classList.add('anim'); write(0);
      new IntersectionObserver(function (es, o) {
        if (!es[0].isIntersecting) return;
        o.disconnect();
        var n = 0, t = setInterval(function () {
          write(++n);
          if (n < full.length) return;
          clearInterval(t);
          [].forEach.call(pres, function (r, i) { setTimeout(function () { r.classList.add('on'); }, 250 + i * 320); });
        }, 70);
      }, { threshold: 0.35 }).observe(pc.querySelector('.pdc-demo'));
    }
  }
  // Sur les pages qui ont le bandeau cookies, le lien « Cookies » rouvre le choix au lieu de changer de page.
  var re = d.getElementById('cnilReopen');
  if (re && d.getElementById('cnil-banner')) re.addEventListener('click', function (e) { e.preventDefault(); });
})();

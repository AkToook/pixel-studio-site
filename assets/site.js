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
  // Sur les pages qui ont le bandeau cookies, le lien « Cookies » rouvre le choix au lieu de changer de page.
  var re = d.getElementById('cnilReopen');
  if (re && d.getElementById('cnil-banner')) re.addEventListener('click', function (e) { e.preventDefault(); });
})();

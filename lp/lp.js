/* Pixeldor one page: questions → contact → /api/lead (Telegram) → WhatsApp.
   Each page sets window.LP = {offre, wa, waText, questions:[{q,o:[...]}], fields:[{id,label,type,req}]} */
(function () {
  // Le site est servi par GitHub Pages : la fonction d'envoi Telegram tourne sur Vercel.
  var LEAD_URL = 'https://pixel-studio-site.vercel.app/api/lead';
  var C = window.LP, step = 0, answers = [];
  var box = document.getElementById('quiz');
  var total = C.questions.length + 1;
  var params = new URLSearchParams(location.search);

  function track(ev, data) { try { if (window.fbq) fbq('track', ev, data || {}); } catch (e) {} }
  function bar() { return '<div class="bar"><span style="width:' + Math.round(step / total * 100) + '%"></span></div>' +
    '<div class="step-n">ÉTAPE ' + (step + 1) + ' / ' + total + '</div>'; }

  function render() {
    if (step < C.questions.length) {
      var Q = C.questions[step];
      box.innerHTML = bar() + '<div class="q">' + Q.q + '</div><div class="opts">' +
        Q.o.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + o + '</button>'; }).join('') + '</div>' +
        (step ? '<button class="back">← Retour</button>' : '');
      box.querySelectorAll('.opt').forEach(function (b) {
        b.onclick = function () {
          answers[step] = { q: Q.k || Q.q, r: Q.o[+b.dataset.i] };
          if (step === 0) track('ViewContent', { content_name: C.offre });
          step++; render();
        };
      });
    } else {
      box.innerHTML = bar() + '<div class="q">Dernière étape : où un expert peut-il vous rappeler ?</div>' +
        '<form id="cf" novalidate>' +
        C.fields.map(function (f) {
          return '<div class="f"><label for="' + f.id + '">' + f.label + '</label><input id="' + f.id + '" name="' + f.id +
            '" type="' + (f.type || 'text') + '"' + (f.type === 'tel' ? ' inputmode="tel" autocomplete="tel" placeholder="06 12 34 56 78"' : '') +
            (f.id === 'nom' ? ' autocomplete="name"' : '') + (f.id === 'entreprise' ? ' autocomplete="organization"' : '') + '></div>';
        }).join('') +
        '<input class="hp" name="website" tabindex="-1" autocomplete="off">' +
        '<div class="err" id="err"></div><button class="cta" type="submit">Être rappelé par un expert →</button></form>' +
        '<button class="back">← Retour</button>';
      document.getElementById('cf').onsubmit = submit;
    }
    var bk = box.querySelector('.back');
    if (bk) bk.onclick = function () { step--; render(); };
    if (step) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function submit(e) {
    e.preventDefault();
    var f = e.target, d = { offre: C.offre, answers: answers.filter(Boolean), website: f.website.value };
    var miss = C.fields.filter(function (x) { d[x.id] = f[x.id].value.trim(); return x.req && !d[x.id]; });
    var err = document.getElementById('err');
    if (miss.length) { err.textContent = 'Merci de remplir : ' + miss.map(function (x) { return x.label; }).join(', '); return; }
    if (d.tel.replace(/\D/g, '').length < 9) { err.textContent = 'Numéro de téléphone invalide.'; return; }
    ['utm_source', 'utm_campaign', 'utm_content', 'fbclid'].forEach(function (k) { if (params.get(k)) d[k] = params.get(k); });
    // Données de correspondance Meta, pour que le CRM puisse renvoyer « Qualifié » à la bonne personne.
    try {
      var ck = function (n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; };
      d.fbp = ck('_fbp');
      d.fbc = ck('_fbc') || (params.get('fbclid') ? 'fb.1.' + Date.now() + '.' + params.get('fbclid') : '');
      d.url = location.origin + location.pathname;
    } catch (x) {}
    f.querySelector('.cta').disabled = true;
    track('Lead', { content_name: C.offre });
    try {
      fetch(LEAD_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(d) });
    } catch (x) {}
    var url = 'https://wa.me/' + C.wa + '?text=' + encodeURIComponent(C.waText.replace('{nom}', d.nom));
    box.innerHTML = '<div class="done"><div class="ok">✓</div><div class="q" style="margin-top:12px">C\'est noté, ' +
      d.nom.split(' ')[0].replace(/[<>]/g, '') + ' !</div><p class="sub">Ouverture de WhatsApp… Envoyez le message pré-rempli : un expert Pixeldor vous répond.</p>' +
      '<a class="wa" href="' + url + '">Ouvrir WhatsApp →</a></div>';
    setTimeout(function () { location.href = url; }, 1200);
  }

  render();
})();

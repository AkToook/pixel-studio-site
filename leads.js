/* ══════════════════════════════════════════════════════════
   PIXELDOR — Enregistrement des demandes (Google Sheets)
   Chaque formulaire envoyé est ajouté comme une ligne dans
   ton Google Sheet + tu reçois un email. WhatsApp continue
   de marcher comme avant en plus.
   ══════════════════════════════════════════════════════════ */
(function(){
  // ← Colle ici l'URL de ton Apps Script (elle finit par /exec)
  var LEADS_URL = '';
  // Réception directe par e-mail (FormSubmit). Remplaçable par l'alias secret fourni par FormSubmit après activation.
  var MAIL_TO = '5439e16ffdb009cc3396572798ea0b8f';

  function val(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}

  function mail(d){
    if(!MAIL_TO) return;
    var m={_subject:'Nouvelle demande Pixeldor : '+(d.source||'site'),_template:'table',_captcha:'false'};
    for(var k in d){if(d[k])m[k]=d[k]}
    if(d.email)m._replyto=d.email;
    try{
      fetch('https://formsubmit.co/ajax/'+MAIL_TO,{method:'POST',keepalive:true,
        headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(m)});
    }catch(e){}
  }

  function save(d){
    d.date = new Date().toLocaleString('fr-FR',{timeZone:'Europe/Paris'});
    d.page = location.pathname;
    mail(d);
    if(!LEADS_URL) return;
    d.date = new Date().toLocaleString('fr-FR',{timeZone:'Europe/Paris'});
    d.page = location.pathname;
    d.provenance = document.referrer || 'direct';
    try{
      var q=new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','gclid','fbclid'].forEach(function(k){if(q.get(k)) d[k]=q.get(k)});
    }catch(e){}
    try{
      fetch(LEADS_URL,{method:'POST',mode:'no-cors',keepalive:true,
        headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)});
    }catch(e){}
  }

  function intakeType(){
    var el=document.querySelector('.intake-type.selected');
    if(el&&el.dataset.value) return el.dataset.value;
    if(window.intakeData&&window.intakeData.type) return window.intakeData.type;
    return '';
  }

  function wrap(name, collect){
    var orig=window[name];
    if(typeof orig!=='function') return;
    window[name]=function(){
      try{
        var d=collect.apply(this,arguments);
        if(d&&d.nom&&(d.email||d.tel)) save(d);
      }catch(e){}
      return orig.apply(this,arguments);
    };
  }

  // Formulaire « maquette gratuite » en 3 étapes
  wrap('submitIntake',function(){
    return {source:'Demande de devis (accueil)',type:intakeType(),activite:val('i-activity'),
      budget:val('i-budget'),projet:val('i-desc'),nom:val('i-name'),email:val('i-email'),tel:val('i-phone')};
  });

  // Formulaire en haut de l'accueil (à côté de la vidéo)
  wrap('submitHero',function(){
    var A=window.hqAnswers||{};
    return {source:'QCM accueil (haut de page)',type:A.besoin||'',objectif:A.objectif||'',activite:A.activite||'',
      budget:A.budget||'',entreprise:val('hq-company'),nom:val('hq-name'),email:val('hq-email'),tel:val('hq-phone')};
  });

  // Petit formulaire maquette
  wrap('submitMaquette',function(){
    return {source:'Demande de devis (court)',projet:val('mq-desc'),nom:val('mq-name'),
      email:val('mq-email'),tel:val('mq-phone')};
  });

  // Formulaire de contact
  wrap('handleContact',function(){
    var n=val('cf-name'),c=val('cf-company');
    return {source:'Formulaire de contact',nom:n+(c?' ('+c+')':''),email:val('cf-email'),
      tel:val('cf-phone'),type:val('cf-service'),activite:val('cf-activity'),ville:val('cf-city'),
      site_actuel:val('cf-hassite')+(val('cf-url')?' : '+val('cf-url'):''),budget:val('cf-budget'),
      delai:val('cf-delay'),connu_par:val('cf-source'),projet:val('cf-message')};
  });
})();

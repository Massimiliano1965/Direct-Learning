/* CIAO — © 2026 Massimiliano Previtali. Tutti i diritti riservati.
   Ogni corso e' un'app separata: si guardano solo le versioni del proprio corso (ciao-it-N, ciao-en-N…).
   Avviso «Nuova Versione Disponibile», come TurnUp, Doko e Menù Mensa (31/12/2026, richiesta di Massi).
   - BUILD = numero della costruzione installata: lo scrive GitHub quando costruisce l'APK. Sul web e nella versione
     per il Play Store resta 0 e non si controlla nulla.
   - Controlla all'apertura e quando si torna nell'app (al massimo una volta l'ora). Senza internet non succede niente.
   - «Aggiorna» apre lo scarico dell'APK nel browser del telefono; ✕ = non avvisare piu' per quella versione. */
(function () {
  'use strict';
  var BUILD = 0;
  var CHIAVE = 'ciao_agg_ignora';
  var TESTI = {
    it: ['Nuova Versione Disponibile', 'Versione {n} · Ora Hai la {b}', 'Aggiorna', 'Chiudi'],
    en: ['New Version Available', 'Version {n} · You Have {b}', 'Update', 'Close'],
    fr: ['Nouvelle Version Disponible', 'Version {n} · Vous Avez la {b}', 'Installer', 'Fermer'],
    de: ['Neue Version Verfügbar', 'Version {n} · Installiert: {b}', 'Laden', 'Schließen'],
    es: ['Nueva Versión Disponible', 'Versión {n} · Tienes la {b}', 'Actualizar', 'Cerrar'],
    ja: ['新しいバージョンがあります', 'バージョン {n} · 現在 {b}', '更新', '閉じる']
  };
  function lingua() { try { return (DB.settings && DB.settings.uiLang) || 'en'; } catch (e) { return 'en'; } }
  // Ultima versione pubblicata: { n: numero, url: indirizzo dell'APK }
  function ultima() {
    return fetch('https://api.github.com/repos/Massimiliano1965/Direct-Learning/releases?per_page=100', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      var re = new RegExp('^ciao-' + BUILD_COURSE + '-(\\d+)$'), m = { n: 0, url: '' };
      j.forEach(function (r) {
        var k = re.exec(r.tag_name || ''), a = (r.assets || []).filter(function (f) { return /\.apk$/i.test(f.name); })[0];
        if (k && a && +k[1] > m.n) m = { n: +k[1], url: a.browser_download_url };
      });
      return m;
    });
  }
  if (!BUILD || !window.fetch) return;
  var nuova = null, ultimoControllo = 0;
  function ignorata() { try { return +localStorage.getItem(CHIAVE) || 0; } catch (e) { return 0; } }
  function togli() { var a = document.getElementById('agg-avviso'); if (a) a.remove(); }
  function scarica() { togli(); location.href = nuova.url; }   // indirizzo esterno: Android lo apre nel browser, l'app resta dov'è
  function avviso() {
    togli();
    var T = TESTI[lingua()] || TESTI.en, d = document.createElement('div');
    d.id = 'agg-avviso'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:90;box-sizing:border-box;min-height:76px;display:flex;align-items:center;gap:8px;padding:10px 6px 10px 14px;border-radius:16px;background:#B84A08;color:#fff;font-family:system-ui,sans-serif;text-align:left;box-shadow:0 6px 20px rgba(0,0,0,.45)';
    var t = document.createElement('div'); t.style.cssText = 'flex:1;min-width:0;line-height:1.25';
    var b = document.createElement('b'); b.style.cssText = 'display:block;font-size:15px;font-weight:700;color:#fff'; b.textContent = T[0];
    var s = document.createElement('span'); s.style.cssText = 'display:block;margin-top:2px;font-size:13px;color:#fff'; s.textContent = T[1].replace('{n}', nuova.n).replace('{b}', BUILD);
    t.appendChild(b); t.appendChild(s);
    var v = document.createElement('button'); v.type = 'button'; v.textContent = T[2];
    v.style.cssText = 'flex:none;width:auto;min-height:48px;margin:0;padding:0 14px;border:0;border-radius:12px;background:#fff;color:#8A3606;font:700 15px system-ui,sans-serif;box-shadow:none';
    v.onclick = function (e) { e.stopPropagation(); scarica(); };
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '\u2715'; x.setAttribute('aria-label', T[3]);
    x.style.cssText = 'flex:none;width:44px;min-height:48px;margin:0;padding:0;border:0;background:transparent;color:#fff;font:700 18px system-ui,sans-serif;box-shadow:none';
    x.onclick = function (e) { e.stopPropagation(); togli(); try { localStorage.setItem(CHIAVE, String(nuova.n)); } catch (er) {} };
    d.appendChild(t); d.appendChild(v); d.appendChild(x);
    document.body.appendChild(d);
  }
  function controlla() {
    if (Date.now() - ultimoControllo < 3600000) return;
    ultimoControllo = Date.now();
    ultima().then(function (u) { if (u && u.url && u.n > BUILD && u.n > ignorata()) { nuova = u; avviso(); } })
      .catch(function () { ultimoControllo = 0; });   // senza rete: si riprova al prossimo rientro
  }
  setTimeout(controlla, 6000);   // dopo la schermata iniziale
  document.addEventListener('resume', function () { setTimeout(controlla, 1500); }, false);
})();

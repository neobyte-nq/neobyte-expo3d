// Stratul 3 - INTERACTIE: regulile jocului (enigme, inventar, indicii NeoBee, cronometru, cifru, final, FR/EN).
// limba implicita fara geolocalizare externa: romana pentru browser in romana sau fus orar Romania/Moldova,
// franceza pentru fus orar Franta, engleza in rest. Alegerea manuala (buton / ?lang=) are prioritate.
function limbaAuto(limbi) {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  let l = 'en';
  if (nav.startsWith('ro') || tz === 'Europe/Bucharest' || tz === 'Europe/Chisinau') l = 'ro';
  else if (tz === 'Europe/Paris') l = 'fr';
  return limbi.includes(l) ? l : limbi[0];
}

export function creeazaJoc({ texte, sala, cam, config, sunet }) {
  const S = sunet || new Proxy({}, { get: () => () => {} });
  const $ = id => document.getElementById(id);
  let L = null; try { L = localStorage.getItem('escape-limba'); } catch (e) {}
  const din = new URLSearchParams(location.search).get('lang');
  if (din && texte.limbi.includes(din)) { L = din; try { localStorage.setItem('escape-limba', L); } catch (e) {} }
  if (!texte.limbi.includes(L)) L = limbaAuto(texte.limbi);
  let T = texte[L];
  const ORDINE = ['rouge', 'orange', 'jaune', 'vert', 'bleu'];
  const s = { note: {}, ultimProgres: 0, autoAratat: false, pornit: false, secventa: [], sertar: false, cheie: false, cufar: false, pergament: false, final: false, t0: 0, tFinal: 0, indicii: {}, ultimMesaj: 'start_msg', expirat: false };

  // ---------- texte statice + limba ----------
  function aplicaTexte() {
    document.documentElement.lang = L; document.title = T.titlu;
    for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = T[el.dataset.t];
    for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', T[el.dataset.tAria]);
    $('limba').textContent = urmatoarea().toUpperCase();
    randeazaInventar(); etSunet();
    if (s.pornit && !s.final) spune(T[s.ultimMesaj] || '', s.ultimMesaj);
  }
  const urmatoarea = () => texte.limbi[(texte.limbi.indexOf(L) + 1) % texte.limbi.length];
  $('limba').addEventListener('click', () => { L = urmatoarea(); T = texte[L]; try { localStorage.setItem('escape-limba', L); } catch (e) {} aplicaTexte(); });

  // 27.10: mesajul NeoBee sta cat sa fie citit (dupa lungime, 4-10 s), apoi dispare; atingerea il inchide mai repede
  let bulaTimer = null;
  function ascundeBula() { const b = $('bula'); clearTimeout(bulaTimer); if (b.classList.contains('apare')) { b.classList.remove('apare'); b.classList.add('dispare'); } }
  function spune(html, cheie) {
    const b = $('bula'); clearTimeout(bulaTimer); b.classList.remove('apare', 'dispare'); void b.offsetWidth; b.innerHTML = html; b.classList.add('apare'); if (cheie) s.ultimMesaj = cheie;
    const n = (b.textContent || '').length; bulaTimer = setTimeout(ascundeBula, Math.min(10000, Math.max(4000, 2500 + n * 55)));
  }
  $('bula').addEventListener('click', ascundeBula);
  function arata(cheie) { spune(T[cheie], cheie); }
  function fereastra(titlu, text) { $('fer-titlu').innerHTML = titlu; $('fer-text').innerHTML = text; $('fereastra').hidden = false; $('fer-ok').focus(); }
  $('fer-ok').addEventListener('click', () => { $('fereastra').hidden = true; });

  // ---------- sunet (oprit implicit) ----------
  function etSunet() { const b = $('sunet'); if (!b || !sunet) return; b.textContent = sunet.pornit ? T.sunet_on : T.sunet_off; b.setAttribute('aria-pressed', sunet.pornit ? 'true' : 'false'); }
  if ($('sunet') && sunet) $('sunet').addEventListener('click', () => { sunet.comuta(); etSunet(); S.clic(); });

  // ---------- inventar ----------
  function randeazaInventar() {
    const inv = $('inv-lista'); inv.innerHTML = '';
    const obiecte = [['carnet', T.carnet]];
    if (s.cheie && !s.cufar) obiecte.push(['cheie', T.obiect_cheie]);
    if (s.pergament) obiecte.push(['pergament', T.obiect_pergament]);
    if (!obiecte.length) { inv.innerHTML = `<span class="gol">${T.inventar_gol}</span>`; return; }
    for (const [k, et] of obiecte) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = et;
      b.addEventListener('click', () => { if (k === 'pergament') fereastra(T.pergament_titlu, T.pergament_text); else if (k === 'carnet') arataCarnet(); else arata('cheie_luata'); });
      inv.appendChild(b);
    }
  }

  // ---------- inceput ----------
  $('start').addEventListener('click', () => { $('intro').hidden = true; s.pornit = true; s.t0 = performance.now(); progres(); arata('start_msg'); });

  // ---------- carnetul de explorator ----------
  function progres() { s.ultimProgres = performance.now(); s.autoAratat = false; }
  function noteaza(id) { if (!s.note[id]) { s.note[id] = true; progres(); } }
  function arataCarnet() {
    const n = s.note, linii = [];
    for (const k of ['ceas', 'tablou1', 'tablou2', 'tablou3', 'semineu']) if (n[k]) linii.push(T['nota_' + k]);
    const inimi = n.tablou1 && n.tablou2 && n.tablou3;
    if (inimi) linii.push('<b>' + T.nota_inimi.replace('{n}', '4') + '</b>');
    if (n.ceas || inimi || n.semineu) linii.push('<b>' + T.nota_cod.replace('{cod}', [n.ceas ? '7' : '_', inimi ? '4' : '_', n.semineu ? '6' : '_', n.semineu ? '5' : '_'].join(' ')) + '</b>');
    fereastra(T.carnet_titlu, linii.length ? linii.join('<br>') : T.carnet_gol);
  }

  // ---------- cronometru ----------
  const fmt = sec => { sec = Math.max(0, Math.floor(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };
  setInterval(() => {
    if (!s.pornit) return;
    const scurs = ((s.final ? s.tFinal : performance.now()) - s.t0) / 1000, rest = config.timp_secunde - scurs;
    $('ceas').textContent = rest >= 0 ? fmt(rest) : '+' + fmt(-rest);
    $('ceas').classList.toggle('rosu', rest < 60);
    if (rest < 0 && !s.expirat && !s.final) { s.expirat = true; arata('timp_expirat'); }
  }, 250);

  // ---------- indicii NeoBee ----------
  function indiciu(auto) {
    if (!s.pornit || s.final) return;
    const etapa = !s.cheie ? '0' : !s.cufar ? '1' : !s.pergament ? '2' : '3';
    const lista = T.indicii[etapa], i = s.indicii[etapa] || 0;
    spune((auto ? T.indiciu_auto : '<strong>🐝 NeoBee :</strong> ') + lista[Math.min(i, lista.length - 1)]); s.indicii[etapa] = i + 1;
  }
  $('indiciu').addEventListener('click', () => indiciu(false));
  setInterval(() => {   // daca nu se intampla nimic o vreme, NeoBee ajuta singur
    if (!s.pornit || s.final || s.autoAratat || !$('fereastra').hidden || !$('tastatura').hidden) return;
    if (performance.now() - s.ultimProgres > (config.indiciu_automat_secunde || 50) * 1000) { s.autoAratat = true; indiciu(true); }
  }, 1000);

  // ---------- inapoi din vederea de aproape ----------
  $('inapoi').addEventListener('click', () => { cam.inapoi(); $('inapoi').hidden = true; });
  function apropie(v) { cam.inspecteaza(v); $('inapoi').hidden = false; }

  // ---------- tastatura ecluzei ----------
  let cod = '';
  const afis = () => { $('cod').textContent = (cod + '____').slice(0, 4).split('').join(' '); };
  for (const b of document.querySelectorAll('#tastatura [data-k]')) b.addEventListener('click', () => {
    const k = b.dataset.k;
    if (k === 'x') { $('tastatura').hidden = true; return; }
    if (k === '<') cod = cod.slice(0, -1);
    else if (k === 'ok') {
      if (cod === config.cod) { $('tastatura').hidden = true; final(); return; }
      $('tastatura').classList.remove('tremura'); void $('tastatura').offsetWidth; $('tastatura').classList.add('tremura'); arata('cod_gresit'); S.gresit(); cod = '';
    } else if (cod.length < 4) { cod += k; S.clic(); }
    afis();
  });

  function final() {
    s.final = true; s.tFinal = performance.now();
    sala.deschideUsa(); sala.luminiFinal(); S.usa(); setTimeout(() => S.succes(), 900);
    setTimeout(() => cam.inspecteaza('final'), 900);
    setTimeout(() => { $('fin-text').innerHTML = T.final_text.replace('{timp}', fmt((s.tFinal - s.t0) / 1000)); $('final').hidden = false; }, 2600);
  }

  // ---------- clic pe obiecte ----------
  function clic(id) {
    if (!s.pornit || s.final) return;
    if (id.startsWith('carte_')) {
      apropie('biblioteca');
      if (s.sertar) { arata('biblioteca'); return; }
      const nume = id.slice(6), carte = sala.carti[nume];
      if (carte.userData.apasata) return;
      if (nume !== ORDINE[s.secventa.length]) {          // doar cartusul gresit sare inapoi; progresul ramane
        carte.userData.apasata = true; arata('carte_gresit'); S.gresit(); setTimeout(() => { carte.userData.apasata = false; }, 600); return;
      }
      carte.userData.apasata = true; s.secventa.push(nume); progres();
      if (s.secventa.length === ORDINE.length) { s.sertar = true; sala.deschideSertar(); arata('sertar_deschis'); S.succes(); } else { arata('carte_ok'); S.clic(); }
      return;
    }
    switch (id) {
      case 'biblioteca': apropie('biblioteca'); arata('biblioteca'); break;
      case 'cheie': if (s.sertar && !s.cheie) { s.cheie = true; progres(); sala.iaCheia(); arata('cheie_luata'); S.succes(); randeazaInventar(); } break;
      case 'bilet': apropie('bilet'); fereastra(T.bilet_titlu, T.bilet_text); break;
      case 'cufar':
        apropie('cufar');
        if (s.cufar) arata(s.pergament ? 'cufar_gol' : 'cufar_deschis');
        else if (s.cheie) { s.cufar = true; progres(); sala.deschideCufar(); arata('cufar_deschis'); S.usa(); randeazaInventar(); }
        else arata('cufar_inchis');
        break;
      case 'pergament': if (s.cufar && !s.pergament) { s.pergament = true; progres(); sala.iaPergament(); S.succes(); randeazaInventar(); fereastra(T.pergament_titlu, T.pergament_text); } break;
      case 'ceas': case 'semineu': case 'tablou1': case 'tablou2': case 'tablou3': apropie(id); arata(id); noteaza(id); S.pas(); break;
      case 'usa': apropie('usa'); arata('usa'); cod = ''; afis(); $('tastatura').hidden = false; break;
    }
  }

  aplicaTexte();
  return { clic };
}

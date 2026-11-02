// Stratul 3 - INTERACTIE: regulile episodului 2 (vane, dulap, mecanism, focar, indicii, cifru, final, FR/EN/RO).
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
  const ORDINE = ['albastru', 'rosu', 'verde'];
  const s = { note: {}, ultimProgres: 0, autoAratat: false, pornit: false, secventa: [], dulap: false, roata: false, montata: false, focar: false, cartela: false, final: false, t0: 0, tFinal: 0, indicii: {}, ultimMesaj: 'start_msg', expirat: false };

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

  function etSunet() { const b = $('sunet'); if (!b || !sunet) return; b.textContent = sunet.pornit ? T.sunet_on : T.sunet_off; b.setAttribute('aria-pressed', sunet.pornit ? 'true' : 'false'); }
  if ($('sunet') && sunet) $('sunet').addEventListener('click', () => { sunet.comuta(); etSunet(); S.clic(); });

  function randeazaInventar() {
    const inv = $('inv-lista'); inv.innerHTML = '';
    const obiecte = [['carnet', T.carnet]];
    if (s.roata && !s.montata) obiecte.push(['roata', T.obiect_roata]);
    if (s.cartela) obiecte.push(['cartela', T.obiect_cartela]);
    for (const [k, et] of obiecte) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = et;
      b.addEventListener('click', () => { if (k === 'cartela') fereastra(T.cartela_titlu, T.cartela_text); else if (k === 'carnet') arataCarnet(); else arata('roata_luata'); });
      inv.appendChild(b);
    }
  }

  $('start').addEventListener('click', () => { $('intro').hidden = true; s.pornit = true; s.t0 = performance.now(); progres(); arata('start_msg'); });

  function progres() { s.ultimProgres = performance.now(); s.autoAratat = false; }
  function noteaza(id) { if (!s.note[id]) { s.note[id] = true; progres(); } }
  function arataCarnet() {
    const n = s.note, linii = [];
    if (n.manometru) linii.push(T.nota_manometru); if (n.tesla) linii.push(T.nota_tesla); if (n.placa) linii.push(T.nota_placa);
    if (n.manometru || n.tesla || n.placa) linii.push('<b>' + T.nota_cod.replace('{cod}', [n.manometru ? '3' : '_', n.tesla ? '8' : '_', n.placa ? '2' : '_', n.placa ? '4' : '_'].join(' ')) + '</b>');
    fereastra(T.carnet_titlu, linii.length ? linii.join('<br>') : T.carnet_gol);
  }

  const fmt = sec => { sec = Math.max(0, Math.floor(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };
  setInterval(() => {
    if (!s.pornit) return;
    const scurs = ((s.final ? s.tFinal : performance.now()) - s.t0) / 1000, rest = config.timp_secunde - scurs;
    $('ceas').textContent = rest >= 0 ? fmt(rest) : '+' + fmt(-rest);
    $('ceas').classList.toggle('rosu', rest < 60);
    if (rest < 0 && !s.expirat && !s.final) { s.expirat = true; arata('timp_expirat'); }
  }, 250);

  function indiciu(auto) {
    if (!s.pornit || s.final) return;
    const etapa = !s.dulap ? '0' : !s.roata ? '1' : !s.montata ? '2' : !s.cartela ? '3' : '4';
    const lista = T.indicii[etapa], i = s.indicii[etapa] || 0;
    spune((auto ? T.indiciu_auto : T.indiciu_manual) + lista[Math.min(i, lista.length - 1)]); s.indicii[etapa] = i + 1;
  }
  $('indiciu').addEventListener('click', () => indiciu(false));
  setInterval(() => {
    if (!s.pornit || s.final || s.autoAratat || !$('fereastra').hidden || !$('tastatura').hidden) return;
    if (performance.now() - s.ultimProgres > (config.indiciu_automat_secunde || 50) * 1000) { s.autoAratat = true; indiciu(true); }
  }, 1000);

  $('inapoi').addEventListener('click', () => { cam.inapoi(); $('inapoi').hidden = true; });
  function apropie(v) { cam.inspecteaza(v); $('inapoi').hidden = false; }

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
    sala.deschideUsa(); sala.luminiFinal(); sala.jet(); S.usa(); setTimeout(() => S.succes(), 900);
    setTimeout(() => cam.inspecteaza('final'), 900);
    setTimeout(() => { $('fin-text').innerHTML = T.final_text.replace('{timp}', fmt((s.tFinal - s.t0) / 1000)); $('final').hidden = false; }, 2800);
  }

  function clic(id) {
    if (!s.pornit || s.final) return;
    if (id.startsWith('vana_')) {
      apropie('vane');
      if (s.dulap) { arata('vane_gata'); return; }
      const nume = id.slice(5);
      if (s.secventa.includes(nume)) { arata('vana_deja'); return; }
      if (nume !== ORDINE[s.secventa.length]) { sala.respinge(nume); arata('vana_gresit'); S.gresit(); return; }
      s.secventa.push(nume); sala.invarteVana(nume); progres();
      if (s.secventa.length === ORDINE.length) { s.dulap = true; sala.deschideDulap(); sala.jet(); S.usa(); arata('dulap_deschis'); setTimeout(() => { if (!s.roata) apropie('dulap'); }, 1400); }
      else { arata('vana_ok'); S.clic(); }
      return;
    }
    if (id.startsWith('man_')) { apropie('vane'); arata(id); return; }
    switch (id) {
      case 'bilet': apropie('bilet'); fereastra(T.bilet_titlu, T.bilet_text); break;
      case 'dulap': apropie('dulap'); arata(s.dulap ? (s.roata ? 'dulap_gol' : 'dulap_deschis') : 'dulap_inchis'); break;
      case 'roata': if (s.dulap && !s.roata) { s.roata = true; progres(); sala.iaRoata(); arata('roata_luata'); S.succes(); randeazaInventar(); } break;
      case 'mecanism':
        apropie('mecanism');
        if (s.montata) arata('mecanism_merge');
        else if (s.roata) { s.montata = true; progres(); sala.monteazaRoata(); sala.deschideFocar(); sala.jet(); arata('mecanism_pornit'); S.succes(); randeazaInventar(); }
        else arata('mecanism_stricat');
        break;
      case 'cazan': apropie('cazan'); arata(s.focar_luat ? 'cazan_gol' : s.montata ? 'cazan_deschis' : 'cazan_inchis'); break;
      case 'cartela': if (s.montata && !s.cartela) { s.cartela = true; s.focar_luat = true; progres(); sala.iaCartela(); S.succes(); randeazaInventar(); fereastra(T.cartela_titlu, T.cartela_text); } break;
      case 'manometru': apropie('manometru'); arata('manometru'); noteaza('manometru'); S.pas(); break;
      case 'tesla': apropie('tesla'); arata('tesla'); noteaza('tesla'); S.pas(); break;
      case 'placa': apropie('placa'); arata('placa'); noteaza('placa'); S.pas(); break;
      case 'usa': apropie('usa'); arata('usa'); cod = ''; afis(); $('tastatura').hidden = false; break;
    }
  }

  aplicaTexte();
  return { clic, s };
}

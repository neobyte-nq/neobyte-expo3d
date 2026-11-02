// Stratul 3 - INTERACTIE: butoane, statii, bula lui NeoBee, alegerea hologramelor.
export function creeazaInteractie({ texte, miscare, lume, laCalitate, sunet }) {
  const T = texte.texte, $ = id => document.getElementById(id);
  document.documentElement.lang = texte.limba;
  document.title = T.titlu;
  for (const el of document.querySelectorAll('[data-t]')) el.innerHTML = T[el.dataset.t];
  for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', T[el.dataset.tAria]);

  const bula = $('bula'), voiaj = $('voiaj'), statii = $('statii');
  const nume = { depart: T.statie_depart, pont: T.statie_pont, porte: T.statie_porte };
  for (const id of ['depart', 'pont', 'porte']) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id;
    b.innerHTML = `<span class="punct"></span><span class="nume">${nume[id]}</span>`;
    b.addEventListener('click', () => { miscare.mergiLa(id); spune(T.neobee_drum); });
    statii.appendChild(b);
  }
  function spune(html) { bula.classList.remove('apare'); void bula.offsetWidth; bula.innerHTML = html; bula.classList.add('apare'); }
  function marcheaza(id) { for (const b of statii.children) b.setAttribute('aria-current', b.dataset.id === id ? 'step' : 'false'); }

  voiaj.addEventListener('click', () => {
    if (miscare.progres > 0.995) { miscare.mergiLa('depart'); spune(T.neobee_drum); return; }
    miscare.urmatoarea(); spune(T.neobee_drum);
  });

  miscare.asc.onStatie = id => {
    if (!id) { lume.aratHolograme(false); return; }
    marcheaza(id);
    spune(T['neobee_' + id]);
    voiaj.textContent = id === 'porte' ? T.buton_reia : T.buton_continua; sunet && sunet.pas();
    lume.aratHolograme(id === 'porte');
  };
  marcheaza('depart'); spune(T.neobee_depart); voiaj.textContent = T.buton_voiaj;

  // ---------- mod demo: parcurge singur tot voiajul ----------
  const butDemo = $('demo'); let demoRuleaza = false;
  butDemo.textContent = T.buton_demo;
  const asteapta = ms => new Promise(r => { const t0 = performance.now(); const iv = setInterval(() => { if (!demoRuleaza || performance.now() - t0 >= ms) { clearInterval(iv); r(); } }, 50); });
  const ajunge = id => new Promise(r => { const iv = setInterval(() => { if (!demoRuleaza || miscare.statie === id) { clearInterval(iv); r(); } }, 100); });
  async function demo() {
    if (demoRuleaza) { demoRuleaza = false; return; }
    demoRuleaza = true; butDemo.textContent = T.buton_demo_stop; document.body.classList.add('in-demo');
    try {
      miscare.mergiLa('depart'); await ajunge('depart'); spune(T.demo_1); await asteapta(2500);
      miscare.priveste(0.75, 0.05); await asteapta(2300); miscare.priveste(-0.75, 0.12); await asteapta(2300);
      if (!demoRuleaza) return;
      miscare.mergiLa('pont'); spune(T.neobee_drum); await ajunge('pont'); await asteapta(1200);
      miscare.priveste(0.95, -0.3); await asteapta(2500); miscare.priveste(-0.95, -0.15); await asteapta(2500);
      if (!demoRuleaza) return;
      miscare.mergiLa('porte'); spune(T.neobee_drum); await ajunge('porte'); await asteapta(3000);
      for (const h of lume.holograme) { if (!demoRuleaza) return; alege(h); await asteapta(2800); }
      if (demoRuleaza) spune(T.demo_final);
    } finally { demoRuleaza = false; butDemo.textContent = T.buton_demo; document.body.classList.remove('in-demo'); }
  }
  butDemo.addEventListener('click', demo);
  document.getElementById('scena').addEventListener('pointerdown', () => { if (demoRuleaza) demoRuleaza = false; });
  function alege(h) {
    lume.holograme.forEach(x => x.userData.ales = x === h);
    let html = T.neobee_ales.replace('{nume}', h.userData.nume);
    if (h.userData.cheie === 'creatie') html = T.neobee_creatie + ` <a class="intra" href="escape/?lang=${texte.limba}">${T.intra_escape}</a>`;
    if (h.userData.cheie === 'educatie') html = T.neobee_educatie;
    if (h.userData.cheie === 'inovatie') html = T.neobee_inovatie;
    spune(html); sunet && sunet.holograma();
  }
  if (new URLSearchParams(location.search).has('demo')) setTimeout(demo, 1500);

  let mare = true;
  $('calitate').addEventListener('click', () => { mare = !mare; laCalitate(mare); setCalitate(mare); });
  function setCalitate(m) { mare = m; $('calitate').textContent = m ? T.calitate_mare : T.calitate_mica; }

  // pornire prin clic pe NeoBee sau pe poarta (ca la intrarea din expo)
  function porneste() { if (miscare.progres > 0.995) return; miscare.urmatoarea(); spune(T.neobee_porneste); sunet && (sunet.bazait(), sunet.zbor()); }

  // ---------- sunet (oprit implicit) si limba ----------
  const butSunet = $('sunet');
  const etSunet = () => { butSunet.textContent = sunet.pornit ? T.sunet_on : T.sunet_off; butSunet.setAttribute('aria-pressed', sunet.pornit ? 'true' : 'false'); };
  butSunet.addEventListener('click', () => { sunet.comuta(); etSunet(); sunet.clic(); }); etSunet();
  const urm = texte.limbi[(texte.limbi.indexOf(texte.limba) + 1) % texte.limbi.length];
  $('limba').textContent = urm.toUpperCase();
  $('limba').addEventListener('click', () => { const u = new URL(location.href); u.searchParams.set('lang', urm); u.searchParams.delete('demo'); location.href = u.toString(); });

  return {
    setCalitate,
    alege,
    porneste,
  };
}

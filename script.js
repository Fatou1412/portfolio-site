const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fr = n => n.toLocaleString('fr-FR');

// Thème clair / sombre
$('#theme').onclick = () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
};

// Filtres des projets (voir data-tags dans le HTML)
$$('[data-filter]').forEach(b => b.onclick = () => {
  $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.project').forEach(p => p.hidden = b.dataset.filter !== 'all' && !p.dataset.tags.split(' ').includes(b.dataset.filter));
});

// Onglets Question / Méthode / Résultat
$$('.tabs').forEach(t => {
  const tabs = [...t.querySelectorAll('[role=tab]')], panels = [...t.querySelectorAll('[role=tabpanel]')];
  tabs.forEach((tab, i) => tab.onclick = () => {
    tabs.forEach((x, j) => x.setAttribute('aria-selected', i === j));
    panels.forEach((p, j) => p.hidden = i !== j);
  });
});

// Graphique DPE
$$('.dpe-bar').forEach(b => b.onclick = () => {
  $$('.dpe-bar').forEach(x => x.setAttribute('aria-pressed', x === b));
  const n = Number(b.dataset.n);
  $('#dpe-out').textContent = `Étiquette ${b.dataset.label} : ${fr(n)} logements, soit ${fr(Math.round(n / 7156 * 1000) / 10)} %`;
});

// Âge du véhicule : coefficient -0,0493 du modèle parcimonieux
$('#age').oninput = e => {
  const years = Number(e.target.value);
  const effect = Math.round((Math.exp(-0.0493 * years) - 1) * 100);
  $('#age-years').textContent = years;
  $('#age-out').textContent = (effect < 0 ? '−' : '') + Math.abs(effect) + ' %';
};

// Comparaison des modèles
$$('[data-coef]').forEach(b => b.onclick = () => {
  $$('[data-coef]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#coef-out').textContent = '−' + b.dataset.coef.replace('.', ',');
  $('#coef-bar').style.width = (b.dataset.coef / 0.471 * 100) + '%';
});

// Lecteur de documents (images dans le dossier docs/)
$$('[data-doc]').forEach(b => b.onclick = () => {
  const { doc, pages, width, title } = b.dataset;
  $('#viewer-title').textContent = title;
  $('#viewer-pages').replaceChildren(...Array.from({ length: Number(pages) }, (_, i) => {
    const img = new Image();
    img.loading = 'lazy';
    img.alt = `${title}, page ${i + 1}`;
    img.src = `docs/${doc}-${String(i + 1).padStart(Number(width), '0')}.jpg`;
    return img;
  }));
  $('#viewer').showModal();
  $('#viewer').scrollTop = 0;
});
$('#close').onclick = () => $('#viewer').close();

// Copier l'adresse e-mail
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#mail').textContent); $('#copy').textContent = 'Adresse copiée'; }
  catch { getSelection().selectAllChildren($('#mail')); $('#copy').textContent = 'Adresse sélectionnée'; }
};

// Menu : section en cours
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('header[id], section[id]').forEach(s => spy.observe(s));


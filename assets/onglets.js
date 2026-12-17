// Construit les onglets à partir des <section data-onglet="Nom"> et ajoute un filtre de fiabilité (🟢 🟡 🔴).
(function () {
  const sections = [...document.querySelectorAll('section[data-onglet]')];
  if (!sections.length) return;
  const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Repère la fiabilité de chaque élément d'après son emoji
  const items = [...document.querySelectorAll('section[data-onglet] li, section[data-onglet] .carte, section[data-onglet] tr, section[data-onglet] > p')];
  items.forEach(el => {
    const t = el.textContent;
    const f = [];
    if (t.includes('🟢')) f.push('confirme');
    if (t.includes('🟡')) f.push('probable');
    if (t.includes('🔴')) f.push('verifier');
    if (f.length) el.dataset.fiab = f.join(' ');
  });

  // Remplace les pastilles emoji par un mot lisible (Confirmé, Probable, À vérifier)
  const MOTS = { '🟢': ['ok', 'Confirmé'], '🟡': ['moyen', 'Probable'], '🔴': ['bas', 'À vérifier'] };
  const marcheur = document.createTreeWalker(document.querySelector('.wrap') || document.body, NodeFilter.SHOW_TEXT);
  const noeuds = [];
  while (marcheur.nextNode()) if (/[🟢🟡🔴]/u.test(marcheur.currentNode.nodeValue)) noeuds.push(marcheur.currentNode);
  noeuds.forEach(n => {
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/([🟢🟡🔴])/u).forEach(part => {
      if (MOTS[part]) { const s = document.createElement('span'); s.className = 'fb ' + MOTS[part][0]; s.textContent = MOTS[part][1]; frag.append(s); }
      else if (part) frag.append(part);
    });
    n.replaceWith(frag);
  });

  // Barre d'onglets
  const nav = document.createElement('nav');
  nav.className = 'tabs';
  nav.setAttribute('role', 'tablist');
  sections[0].before(nav);
  const boutons = sections.map(sec => {
    const nom = sec.dataset.onglet;
    sec.id = sec.id || 'onglet-' + slug(nom);
    sec.setAttribute('role', 'tabpanel');
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', sec.id);
    b.textContent = nom;
    const n = sec.querySelectorAll('[data-fiab]').length;
    if (n) { const c = document.createElement('span'); c.className = 'count'; c.textContent = n; b.append(c); }
    b.addEventListener('click', () => ouvrir(sec.id, true));
    nav.append(b);
    return b;
  });

  // Filtre de fiabilité (désactivable avec <body data-filtre="non">)
  if (document.body.dataset.filtre !== 'non') {
  const filtre = document.createElement('div');
  filtre.className = 'filtre';
  filtre.innerHTML = '<span>Afficher :</span>' +
    [['tout', 'Tout'], ['confirme', 'Confirmé'], ['probable', 'Probable'], ['verifier', 'À vérifier']]
      .map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === 'tout'}">${l}</button>`).join('');
  nav.after(filtre);
  filtre.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filtre.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const v = b.dataset.v;
    document.querySelectorAll('[data-fiab]').forEach(el => el.classList.toggle('cache-fiab', v !== 'tout' && !el.dataset.fiab.split(' ').includes(v)));
  });
  }

  function ouvrir(id, maj) {
    sections.forEach((s, i) => { const on = s.id === id; s.hidden = !on; boutons[i].setAttribute('aria-selected', on); boutons[i].tabIndex = on ? 0 : -1; });
    if (maj) history.replaceState(null, '', '#' + id);
  }
  nav.addEventListener('keydown', e => {
    const i = boutons.indexOf(document.activeElement); if (i < 0) return;
    const j = e.key === 'ArrowRight' ? (i + 1) % boutons.length : e.key === 'ArrowLeft' ? (i - 1 + boutons.length) % boutons.length : -1;
    if (j >= 0) { boutons[j].focus(); boutons[j].click(); }
  });
  addEventListener('hashchange', () => { const s = sections.find(x => '#' + x.id === location.hash); if (s) ouvrir(s.id, false); });
  const depart = sections.find(s => '#' + s.id === location.hash);
  ouvrir((depart || sections[0]).id, false);
})();

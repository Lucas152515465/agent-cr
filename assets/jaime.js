// Bouton « Creuser ce sujet » (le 👍) : envoie le sujet à l'agent n8n, qui l'approfondit et envoie un dossier par email.
(function () {
  const WEBHOOK = 'https://lucasclergue.app.n8n.cloud/webhook/veille-like';
  const CLE = 'veille-jaime';
  const deja = new Set(JSON.parse(localStorage.getItem(CLE) || '[]'));

  function infos(el) {
    const t = el.querySelector('.t, h3, b, strong');
    const titre = (t ? t.textContent : el.textContent).replace(/\s+/g, ' ').trim().slice(0, 280);
    const a = el.querySelector('a[href^="http"]');
    return { titre, url: a ? a.href : '' };
  }

  function ajouter(el) {
    if (el.querySelector('.jaime')) return;
    const { titre, url } = infos(el);
    if (!titre || el.closest('a') || (!url && !(el.matches('.carte') && location.pathname.includes('/rapports/')))) return;
    const id = url || titre;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'jaime';
    const etat = ok => { b.textContent = ok ? 'Demandé : dossier par email sous 24 h' : 'Creuser ce sujet'; b.setAttribute('aria-pressed', ok); b.disabled = ok; };
    etat(deja.has(id));
    b.title = "L'agent creuse ce sujet et vous envoie un dossier par email";
    b.addEventListener('click', () => {
      const q = new URLSearchParams({ titre, url, page: location.pathname.split('/').pop() || 'index.html' });
      b.disabled = true; b.textContent = 'Envoi…';
      fetch(WEBHOOK + '?' + q, { mode: 'no-cors' })
        .then(() => { deja.add(id); localStorage.setItem(CLE, JSON.stringify([...deja])); etat(true); })
        .catch(() => { b.disabled = false; b.textContent = 'Réessayer'; });
    });
    (el.querySelector(':scope > .pied') || el).appendChild(b);
  }

  const scan = () => document.querySelectorAll('section[data-onglet] .carte, section[data-onglet] li, .liste-signaux li').forEach(ajouter);
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();

// Fonctions partagées par l'accueil et les pages concurrent.
const CONCURRENTS = [
  { id: 'nice', nom: 'Nice', alias: ['nice', 'fibaro', 'yubii'], focus: 'Moteurs volets, portails, domotique (Yubii, Fibaro)' },
  { id: 'came', nom: 'Came', alias: ['came'], focus: 'Portails, contrôle d’accès, domotique' },
  { id: 'faac', nom: 'Faac', alias: ['faac', 'genius'], focus: 'Portails et portes automatiques' },
  { id: 'becker', nom: 'Becker-Antriebe', alias: ['becker'], focus: 'Moteurs volets et stores (DE)' },
  { id: 'hormann', nom: 'Hörmann', alias: ['hörmann', 'hormann'], focus: 'Portes de garage, portails' },
  { id: 'delta-dore', nom: 'Delta Dore', alias: ['delta dore', 'tydom', 'tyxal'], focus: 'Domotique, alarme, chauffage (FR)' },
  { id: 'legrand', nom: 'Legrand / Netatmo / Bticino', alias: ['legrand', 'netatmo', 'bticino'], focus: 'Maison connectée, visiophones, chauffage' },
  { id: 'verisure', nom: 'Verisure', alias: ['verisure'], focus: 'Télésurveillance' },
  { id: 'ajax', nom: 'Ajax Systems', alias: ['ajax'], focus: 'Alarmes et vidéo pro' },
  { id: 'dooya', nom: 'Dooya', alias: ['dooya'], focus: 'Moteurs bas prix, GSB' },
];

// Les 6 sections du site. Chaque info, prix ou rapport porte un champ « sections » (liste d'id) ;
// sans ce champ, il est rangé dans la Veille concurrentielle.
const SECTIONS = [
  { id: 'etude-marketing', nom: 'Étude marketing', court: 'Étude',
    desc: 'Taille et tendances du marché, comportements d’achat, études et chiffres du secteur en Europe.',
    suivi: ['Études de marché et chiffres sectoriels (volets, fermetures, maison connectée)', 'Tendances de consommation et attentes des clients', 'Normes, labels et réglementation qui changent la demande (Matter, RE2020, aides à la rénovation)'],
    prix: 'Prix de marché et positionnement' },
  { id: 'veille-concurrentielle', nom: 'Veille concurrentielle', court: 'Concurrence',
    desc: 'Lancements, résultats, partenariats, brevets et appels d’offres des concurrents.',
    suivi: ['Lancements de produits et partenariats', 'Résultats financiers, rachats, restructurations', 'Brevets et appels d’offres'],
    prix: 'Prix publics des moteurs' },
  { id: 'paid-media', nom: 'Paid Media', court: 'Paid Media',
    desc: 'Publicités des concurrents (Google Ads, Meta, TikTok, YouTube, TV, affichage), promotions et coûts médias.',
    suivi: ['Annonces et campagnes actives des concurrents (bibliothèques publicitaires Meta et Google)', 'Promotions et temps forts commerciaux', 'Coûts médias de référence (CPC, CPM) du secteur'],
    prix: 'Coûts publicitaires (CPC, CPM)' },
  { id: 'marketing-automation', nom: 'Marketing automation', court: 'Automation',
    desc: 'Emails, CRM, parcours clients, programmes installateurs et outils d’automatisation.',
    suivi: ['Newsletters et parcours emails des concurrents', 'Programmes de fidélité installateurs et particuliers', 'Nouveautés des outils CRM et d’automatisation'],
    prix: 'Prix des outils d’automatisation' },
  { id: 'tracking', nom: 'Tracking et performances', court: 'Tracking',
    desc: 'Mesure d’audience, analytics, consentement, cookies et indicateurs de performance.',
    suivi: ['Évolutions de Google Analytics, GTM et des outils de mesure', 'Consentement, cookies et règles CNIL ou RGPD', 'Indicateurs de trafic et d’audience des sites concurrents'],
    prix: 'Prix des outils de mesure' },
  { id: 'seo-geo', nom: 'SEO et GEO', court: 'SEO / GEO',
    desc: 'Référencement sur Google et visibilité dans les réponses des IA (ChatGPT, Perplexity, AI Overviews).',
    suivi: ['Positions Google des concurrents sur les requêtes clés (moteur volet roulant, motorisation portail…)', 'Présence des marques dans les réponses des IA', 'Mises à jour de Google et bonnes pratiques GEO'],
    prix: 'Prix des outils SEO et GEO' },
];
const SECTION_DEFAUT = 'veille-concurrentielle';
const sectionsDe = x => (Array.isArray(x.sections) && x.sections.length) ? x.sections : [SECTION_DEFAUT];
const dansSection = (x, id) => sectionsDe(x).includes(id);

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dateFr = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const charger = url => fetch(url, { cache: 'no-store' }).then(r => r.ok ? r.json() : []).catch(() => []);
const minus = s => String(s || '').toLowerCase();

// Correspondance sur le mot entier (évite que « came » trouve « camera »)
const cite = (texte, alias) => alias.some(a => new RegExp('(^|[^\\p{L}])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}])', 'iu').test(texte || ''));
function signauxDe(c, signaux) {
  return signaux.filter(s => cite(s.acteur, c.alias) || cite(s.titre, c.alias));
}

const FIAB = { '🟢': ['ok', 'Confirmé'], '🟡': ['moyen', 'Probable'], '🔴': ['bas', 'À vérifier'] };
const fiab = e => { const f = FIAB[String(e || '').trim()]; return f ? `<span class="fb ${f[0]}">${f[1]}</span>` : ''; };

function carteSignal(s) {
  return `<li class="info" data-cat="${esc(s.categorie)}">
    <div class="ctx"><b>${esc(s.categorie)}</b> · ${esc(s.acteur)} · ${esc(s.pays)} · ${esc(dateFr(s.date))}</div>
    <p class="t">${esc(s.titre)}</p>
    ${s.impact ? `<p class="pour">${esc(s.impact)}</p>` : ''}
    <div class="pied">${fiab(s.fiabilite)}<a href="${esc(s.url)}">Lire la source</a></div></li>`;
}

// Graphique SVG : barres si un seul relevé, sinon une courbe par produit.
function graphiquePrix(prix) {
  if (!prix.length) return '<p class="muted">Pas encore de relevé de prix.</p>';
  const mois = [...new Set(prix.map(p => p.date.slice(0, 7)))].sort();
  const produits = [...new Set(prix.map(p => p.produit))];
  const moyenne = (prod, m) => { const v = prix.filter(p => p.produit === prod && p.date.startsWith(m)).map(p => p.prix); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const couleurs = ['#b4472b', '#1f5fa8', '#2f7d4f', '#8a4fb0', '#b08a1f', '#3c8c99', '#a0405a', '#5f6b7a', '#d97706', '#0f766e'];
  const petit = Math.max(...prix.map(p => p.prix)) < 20;
  const eur = v => v.toLocaleString('fr-FR', { maximumFractionDigits: petit ? 2 : 0 }) + ' €';
  const court = s => s.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const W = 760, g = 260;
  if (mois.length === 1) {
    const rows = produits.map(p => ({ p, v: moyenne(p, mois[0]) })).sort((a, b) => a.v - b.v);
    const max = Math.max(...rows.map(r => r.v)), h = 34, H = rows.length * h + 30;
    const bars = rows.map((r, i) => {
      const w = (W - g - 90) * r.v / max, y = 10 + i * h, c = r.p.startsWith('Somfy') ? '#b4472b' : '#5f6b7a';
      return `<text x="${g - 8}" y="${y + 18}" text-anchor="end" font-size="13">${esc(court(r.p)).slice(0, 38)}</text>
        <rect x="${g}" y="${y + 4}" width="${w}" height="20" rx="3" fill="${c}"/>
        <text x="${g + w + 6}" y="${y + 19}" font-size="13">${eur(r.v)}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Prix moyen par produit, ${mois[0]}" font-family="Source Sans 3, Segoe UI, Arial, sans-serif">${bars}</svg>
      <p class="small">Prix public moyen TTC, relevé ${esc(mois[0])}. En brique : Somfy. La courbe d’évolution apparaîtra dès le 2e relevé.</p>`;
  }
  const H = 340, L = 60, R = 20, T = 20, B = 40;
  const vals = prix.map(p => p.prix), max = Math.max(...vals) * 1.05, min = 0;
  const x = i => L + (W - L - R) * (mois.length === 1 ? .5 : i / (mois.length - 1));
  const y = v => T + (H - T - B) * (1 - (v - min) / (max - min));
  const grille = [0, .25, .5, .75, 1].map(t => { const v = min + t * (max - min); return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#ece8e0"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11">${eur(v)}</text>`; }).join('');
  const axeX = mois.map((m, i) => `<text x="${x(i)}" y="${H - 15}" text-anchor="middle" font-size="11">${m}</text>`).join('');
  const lignes = produits.map((p, k) => {
    const pts = mois.map((m, i) => [i, moyenne(p, m)]).filter(([, v]) => v != null);
    const c = couleurs[k % couleurs.length];
    return `<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${pts.map(([i, v]) => x(i) + ',' + y(v)).join(' ')}"/>` +
      pts.map(([i, v]) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${c}"><title>${esc(court(p))} : ${eur(v)}</title></circle>`).join('');
  }).join('');
  const legende = produits.map((p, k) => `<span><i style="background:${couleurs[k % couleurs.length]}"></i>${esc(court(p))}</span>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution du prix moyen par produit" font-family="Source Sans 3, Segoe UI, Arial, sans-serif">${grille}${axeX}${lignes}</svg><div class="legende">${legende}</div>`;
}

function tableauPrix(prix, colSource = 'Distributeur') {
  if (!prix.length) return '';
  const dernier = [...new Set(prix.map(p => p.date))].sort().pop().slice(0, 7);
  const rows = prix.filter(p => p.date.startsWith(dernier));
  return `<div class="table"><table><tr><th>Produit</th><th>Marque</th><th>${esc(colSource)}</th><th>Prix TTC</th></tr>` +
    rows.map(p => `<tr><td>${esc(p.produit)}</td><td>${esc(p.marque)}</td><td><a href="${esc(p.url)}">${esc(p.distributeur)}</a></td><td>${p.prix.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</td></tr>`).join('') +
    `</table></div><p class="small">Dernier relevé : ${esc(dernier)}. Prix publics relevés sur les pages produit.</p>`;
}

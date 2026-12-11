# Tomoie — site web

Site de Tomoie (construction & rénovation énergétique), bâti sur la même architecture que le site Aienova :
Next.js 16 en export statique, routage 100 % piloté par les données.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # export statique dans out/
```

## Architecture (identique à Aienova)

- `src/app/data/pages.json` — toutes les pages : URL, titre, description et `structure` (liste de fragments).
  Il est généré par `scripts/build-pages.py`. On peut ensuite le modifier à la main.
- `src/app/router.tsx` — le registre des fragments (`type` → `fragment` → composant).
- `src/app/fragment/<type>/<fragment>.tsx` — les blocs réutilisables. Chaque bloc lit ses textes dans les données (`LocalizedText`).
- `menu.json`, `footer.json`, `website.json`, `faq.json` — navigation, pied de page, identité, FAQ.
- `src/app/data/articles/**/fr.html` — articles longs : blog et pages légales.

Le site n'est qu'en français pour le lancement (`website.json > languages`). Pour ajouter une langue, ajoutez
sa clé (`"en": "..."`) dans les données, puis ajoutez-la à `languages`. Le sélecteur de langue réapparaît alors tout seul.

## Fragments propres à Tomoie

| Fragment | Rôle |
| --- | --- |
| `simulator/tomoie-vulnerability-simulator` | Questionnaire en 3 étapes. Il produit la carte de vulnérabilité (4 axes), l'étiquette estimée, un verdict « rénovation d'ampleur, ciblée ou légère », les priorités de travaux et le potentiel après travaux. |
| `simulator/tomoie-cost-simulator` | Lots de travaux et matériaux, avec les quantités, une fourchette de prix régionale HT/TTC, les matériaux à prévoir, les économies, le temps de retour et les aides à vérifier. |
| `directory/tomoie-pro-directory` | Annuaire filtrable par région, type, spécialité et RGE. Accepte `?region=` et `?type=` dans l'URL. |
| `blog/tomoie-blog-list` | Liste des articles (`blog.json`) avec filtres par catégorie. |
| `grid/tomoie-card-grid`, `grid/tomoie-steps` | Cartes à liseré coloré et étapes numérotées, dans le style du deck de présentation. |
| `banner/tomoie-banner-hero` | Bandeau d'accueil : logo, H1, accroches, 2 CTA et un fondu de photos. |

Les simulateurs et l'annuaire partagent le projet du visiteur (département, surface, type) via `src/app/project-system.ts`.
Ce projet est stocké en `sessionStorage` : rien ne quitte le navigateur.

## Données statiques à remplacer par le backend

| Fichier | Contenu | Futur remplacement |
| --- | --- | --- |
| `data/simulation.json` | Coefficients thermiques, seuils DPE, prix unitaires par lot et matériau, aides | API de simulation et de prix |
| `data/geo.json` | 96 départements → région, zone climatique, indice de prix régional | Référentiel territorial / carte de vulnérabilité |
| `data/professionals.json` | 51 fiches **fictives** (`demo: true`, signalées à l'écran) | API annuaire et vérification des pros |
| `data/blog.json` + `articles/blog/` | 7 articles | CMS |

## Images

Les photos viennent de Pexels (licence libre). Elles sont téléchargées une seule fois par
`scripts/fetch-pexels-images.mjs` (variable `PEXELS_API_KEY`) et les crédits sont dans `media/images/pexels/credits.json`.

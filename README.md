# KNI·FD · Portfolio immersif (v3 multi-pages)

> **L'intelligence en mouvement.**
> Portfolio **multi-pages** premium pour KNI·FD · Future Digital : web entrepreneur, designer et motion designer. Formations (KNI·FD Academy), services IA / web / design / motion, réalisations de démonstration.
> Direction artistique **« La Puce libérée »** issue de la charte KNI·FD (Nuit Profonde dominante, Nuage en respiration, Étincelle pour l'action, Signal pour la donnée), typographie Space Grotesk / Inter, animations GSAP + ScrollTrigger + Lenis, scènes 3D Three.js locales sur chaque page.

---

## 1. Démarrage rapide

Le site est **100 % statique** (HTML / CSS / JS + modules ES locaux, aucune dépendance CDN, aucun build) et **PWA installable** (manifest, service worker, icônes 192/512/maskable/apple-touch, fonctionnement hors ligne).

### Windows · double-clic

Lancer **`start.cmd`** : un serveur Python local démarre sur `http://127.0.0.1:4390/` et le navigateur s'ouvre automatiquement. Laisser la fenêtre ouverte, `Ctrl+C` pour arrêter.

### En ligne de commande

```powershell
cd C:\Users\Kni_FD\Desktop\knifd-portfolio
python -m http.server 4390 --bind 127.0.0.1
# puis ouvrir http://127.0.0.1:4390/index.html
```

Autres équivalents : `npx serve .`, `php -S 127.0.0.1:4390`, Live Server (VS Code)…

> **Pourquoi un serveur local ?** Les scripts sont des modules ES (`<script type="module">`) et les polices sont chargées en `@font-face` : ouverts en `file://`, les navigateurs bloquent ces requêtes (CORS). Les pages restent néanmoins **lisibles en mode statique** grâce au repli `html.file-fallback` (voir § 8).

---

## 2. Arborescence

```
knifd-portfolio/
├── index.html                  # Accueil (hero 3D, portes d'entrée, focus KNI·FD Academy/Services, CTA, footer)
├── apropos.html                # À propos (photo, rôles, manifeste scrub, cartes En ce moment / Ma méthode)
├── services.html               # Services : 8 offres (3 IA & productivité + 5 web, design & motion)
├── academy.html                # KNI·FD Academy : catalogue de 9 formations
├── competences.html            # Compétences : rail horizontal épinglé (5 cartes) sur desktop et mobile
├── realisations.html           # Réalisations : 4 cas d'usage « projets de démonstration »
├── collaborer.html             # Collaborer : méthode en 4 temps (pin + scrub desktop)
├── citations.html              # Citations : 4 principes (onglets ARIA + autoplay doux)
├── contact.html                # Contact : bannière logo (2e logo) en verre + coordonnées + formulaire 10 besoins (multi-sélection), préremplissage par URL
├── manifest.webmanifest        # Manifest PWA (start_url/scope relatifs, standalone, thème #0B1833, icônes 192/512 + maskable)
├── sw.js                       # Service worker (précache des 9 pages + assets, réseau d'abord pour les navigations, cache hors ligne)
├── start.cmd                   # Lanceur local Windows (Python http.server + ouverture navigateur)
├── README.md
└── assets/
    ├── favicon.svg             # Favicon « puce K » (data-URI de secours dans le <head>)
    ├── icons/                  # Icônes PWA depuis le 1er logo (Profil-sombre) : icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png (180)
    ├── css/
    │   └── style.css           # Feuille complète : tokens, composants, pages, responsive, fallbacks, reduced-motion
    ├── js/
    │   ├── main.js             # GSAP / ScrollTrigger / Lenis : intro, menu, transitions de page, reveals, pins, 3D, formulaire, onglets…
    │   ├── hero-scene.js       # Scène Three.js du hero d'accueil (« La Puce libérée » 3D) + API setScroll/dispose
    │   └── page-scene.js       # Scènes Three.js des mastheads internes (1 scène par page via data-scene)
    ├── images/
    │   ├── logo-knifd.png      # Logo KNI·FD PNG 512 × 512 (fond Nuit) · icônes PWA et og:image (plus dans les messages)
    │   ├── logo-knifd-banner.png # 2e logo KNI·FD (lockup mark + wordmark + Future Digital, fond détouré, 800 × 308) · bannière Contact
    │   ├── og-knifd.png        # Image Open Graph / Twitter 1200 × 630 (aperçus de liens e-mail & WhatsApp)
    │   ├── about/              # portrait-knifd.jpg (720×900) + portrait-knifd-square.jpg (640×640, réserve)
    │   ├── academy/            # 9 photographies (960×600, un visuel par formation)
    │   ├── services/           # 8 photographies (960×600, un visuel par service)
    │   └── home/               # 2 photographies pour les cartes focus de l'accueil
    ├── fonts/                  # Inter & Space Grotesk variables (woff2, auto-hébergées)
    └── vendor/                 # Bibliothèques copiées localement (aucun CDN)
        ├── gsap.min.js         # GSAP 3.13.0
        ├── ScrollTrigger.min.js
        ├── ScrollToPlugin.min.js
        ├── SplitText.min.js
        ├── lenis.min.js        # Lenis 1.3.11
        ├── three.module.min.js # Three.js r170
        └── RoomEnvironment.js
```

Les 9 pages sont **autonomes** : chacune embarque le même header (nav desktop + menu mobile), le footer, les overlays (intro sur l'accueil, rideau `.signal-wipe`, curseur `.cursor-signal`, rail `#scroll-rail`) et son propre contenu. Le CSS et le JS sont partagés.

---

## 3. Direction artistique (charte KNI·FD « La Puce libérée »)

La règle chromatique **60 / 25 / 10 / 5** structure le parcours :

| Rôle | Valeur | Poids | Usage |
|---|---|---|---|
| **Nuit Profonde** | `#0B1833` | ~60 % | Fonds dominants (hero, mastheads des pages internes, Services, Réalisations, Collaborer, Contact, footer, intro, rideau, nav). Variantes de relief : `#10203F` (`--night-soft`), `#162A50` (`--night-raised`) |
| **Nuage** | `#F2F4F8` | ~25 % | Respirations claires : À propos, KNI·FD Academy, Compétences, Citations, formulaire de contact, corps des cartes, texte sur Nuit |
| **Étincelle** | `#FF7A1A` | ~10 % | Action et signal : CTA, point du wordmark, faisceau du logo, accents de titre, liens sur fond sombre. Sur Nuage, l'orange texte passe par `--etincelle-deep: #A9440B` pour rester lisible |
| **Signal** | `#3DD6C6` | ~5 % | Donnée et connexion : pins du logo, nœud, tracés de constellation, badges, marqueurs, curseur signal. Sur Nuage, `--signal-deep: #0B6F6A` |

- **Typographie** : **Space Grotesk Bold (700)** pour les titres, wordmark et grands nombres ; **Inter Regular (400)** pour les textes, 16 px minimum. Variables auto-hébergées dans `assets/fonts/`.
- **Marque** : la puce ouverte du logo est vectorisée (sprite `#kni-mark`, classes `.mark__*`) et reprise en favicon. Pins et nœud en Signal, signal diagonal et tête en Étincelle, K en Nuage/Nuit selon le fond. Espace protégé respecté (≥ ¼ du symbole, 24 px minimum à l'écran) ; le tracé du logo (pins, circuit, tête) n'est jamais déformé, incliné, ombré ni recoloré.
- **Motif « Constellation »** : tracés fins et nœuds Signal / Étincelle / Nuage en fond de plusieurs sections, animés au scroll (tracé puis apparition des nœuds).
- **Aucune phrase soulignée** : tous les liens et boutons sont signalés par la couleur, une flèche, un point ou un fond, jamais par un `text-decoration: underline` ni une bordure inférieure (retirés de la v2).
- **Aucune numérotation ni tiret décoratif** : les liens de navigation, le rail, le rideau de transition, les sections, les cartes, les étapes, les citations et les schémas ne portent plus de numéro (plus de compteur d'intro, de compteur de citation, de HUD numéroté, d'index de section ni de compteur de progression). Aucun tiret cadratin ou demi-cadratin n'est employé dans les textes, le HTML, le CSS, le JS, le JSON-LD ou les commentaires : le point médian `·`, la virgule, les deux-points ou le trait d'union sont utilisés à la place. Les chiffres factuels (8 services, 9 formations, 30 minutes, 24 h, 2026, téléphones) restent en chiffres.
- **Formes** : cartes `26-34px`, panneaux `42px`, nav `20px`, boutons et tags `9999px`, filets hairline. **Aucune ombre portée, aucun dégradé décoratif** (seul le voile radial `.hero__edge` du hero d'accueil sert de fondu de scène), **sauf l'effet « liquide glace »** : panneaux de verre translucides avec `backdrop-filter: blur() saturate()`, reflets spéculaires internes, léger dégradé de surface et ambiances radiales très douces derrière les sections (voir § 4). Repli `@supports not (backdrop-filter)` : fonds plus opaques pour préserver les contrastes ; le reflet animé de la bannière Contact est coupé en mouvement réduit.
- **Visuels** : les 17 cartes KNI·FD Academy / Services et les 2 cartes focus de l'accueil utilisent des **photographies réelles localisées** dans `assets/images/` (960 × 600 JPEG, poids 39-138 Ko, aucun CDN au chargement, licence Unsplash · voir § 11) ; la photo d'À propos est le portrait fourni par le client, recadré en 720 × 900 et 640 × 640. Les mockups des réalisations, schémas de compétences, diagrammes et icônes restent en CSS / SVG inline. Les scènes 3D sont calculées en **WebGL local avec Three.js**.
- **Signatures animées par page** : dans le masthead de chaque page interne, derrière le titre et devant la scène 3D, une **couche d'effets DOM/SVG propre à la page** (`.page-fx--<page>`, purement décorative, `aria-hidden`) complète l'objet 3D dédié. Chaque onglet a sa grammaire de mouvement : orbites et ondes (À propos), matrice modulaire balayée (Services), strates de savoir (KNI·FD Academy), radar et blip (Compétences), calques flottants et timeline (Réalisations), chaîne parcourue par un signal (Collaborer), guillemets et onde vocale (Citations), ondes radio et télégraphe (Contact). L'accueil ajoute un **HUD orbital** SVG autour du logo 3D. Toutes ces animations sont coupées en mouvement réduit et masquées sous 900 px (HUD sous 960 px).

---

## 4. Pages, sections & animations

Chaque page interne s'ouvre sur un **masthead Nuit** (sur-titre, titre en lignes masquées, lede, méta-chips, indice de scroll, grand mot fantôme, scène 3D dédiée) puis déroule son contenu clair ou nuit et se termine par le **bandeau CTA** (sauf Accueil, Citations et Contact) et le **footer** commun.

| Page | Contenu clé | Animations / interactions |
|---|---|---|
| **Accueil** `index.html` | Hero plein viewport, titre bas-gauche, méta « Basé à Yaoundé », CTA, **8 portes d'entrée** en **rail horizontal épinglé** (À propos, Services, KNI·FD Academy, Compétences, Réalisations, Collaborer, Citations, Contact), **2 cartes focus** (KNI·FD Academy / Services, photos locales), bandeau CTA, footer | **Intro** premier chargement (logo statique affiché immédiatement, identique au logo du rideau, wordmark KNI·FD + « Libérez votre potentiel. », barre de progression sans compteur, sortie par rideau, Échap pour sauter l'intro) ; **scène Three.js du logo 3D** (plaque et cadre ouverts, K en capsules, pins et nœud Signal, faisceau et tête Étincelle, anneaux orbitaux, constellation 3D, particules, `RoomEnvironment`) + **HUD orbital** (anneaux pointillés, pings, blips), **parallaxe souris + réaction au scroll** (pin + scrub desktop), **rail des portes épinglé + scrub** (desktop et mobile portrait, jauge HUD sans numéro, liste verticale en mouvement réduit / paysage bas), entrée chorégraphiée ; fallback SVG si WebGL indisponible |
| **À propos** `apropos.html` | Masthead « Web entrepreneur, designer et motion designer » avec le nom **Kani Fosso Durandal**, **portrait photo** (`portrait-knifd.jpg`) + légende « Kani Fosso Durandal · CEO de KNI·FD » / « Yaoundé, Cameroun », présentation du projet (« Je m'appelle Kani Fosso Durandal… »), **3 cartes rôles** (Web entrepreneur, Designer, Motion designer), manifeste « scrub » mot à mot, cartes « En ce moment » (Nuit) et « Ma méthode » (Nuage) | Scène 3D `apropos` (atome / réseau, 4 satellites, anneau orbital) + couche FX **orbites & ondes d'identité** (anneaux pointillés, pings), parallaxe souris du titre, révélations SplitText, scrub des mots au défilement, **tilt 3D** des cartes, constellation |
| **Services** `services.html` | **8 offres** en 2 groupes : *Rendre du temps aux équipes* (Formation à l'IA, Automatisation des tâches répétitives, Diagnostic de productivité) et *Faire rayonner votre marque* (Création de sites vitrines, Création de visuels publicitaires, Vidéos motion design publicitaires, Filtres Snapchat pour couvrir les événements, Boutique design et motion sur le site web). Chaque carte : photographie dédiée, catégorie, format, bénéfice, « ce qui est inclus », CTA vers Contact avec `?need=…` | Scène 3D `services` (cubes orbitaux, halo et mini-cubes) + couche FX **matrice modulaire balayée** (cellules Signal/Étincelle, ligne de scan) et coins de cadrage, **rail horizontal épinglé + scrub par groupe d'offres** (desktop et mobile portrait, jauge HUD sans numéro), constellations, reveals, tilt 3D, parallaxe des visuels `[data-plx]` |
| **KNI·FD Academy** `academy.html` | **Catalogue de 9 formations** (voir § 5) : photographie dédiée, catégorie, format, description, « ce que vous saurez faire », CTA « Demander le programme » (`contact.html?need=academy&formation=<slug>`), note « Une question sur le bon parcours ? » | Scène 3D `academy` (strates empilées, orbite et satellites) + couche FX **strates de savoir qui se chargent** (barres Signal/Étincelle), **rail horizontal épinglé + scrub** des 9 formations (desktop et mobile portrait, jauge HUD sans numéro), reveals en cascade, tilt 3D, parallaxe des visuels, constellation |
| **Compétences** `competences.html` | 5 cartes : Intelligence artificielle, Automatisation, Web & design, Bureautique, Savoir-être (outils et qualités) | Scène 3D `competences` (noyau & orbites) + couche FX **radar & balayage** (secteur rotatif, anneaux, blips), **rail horizontal épinglé + scrub** (desktop et mobile portrait, translation de la piste, jauge HUD sans numéro), cartes empilées en paysage bas / mouvement réduit, schémas animés |
| **Réalisations** `realisations.html` | 4 cas d'usage **« Projet de démonstration »** : relances de devis, atelier IA, reporting hebdomadaire, diagnostic de productivité | Scène 3D `realisations` (calques / cartes) + couche FX **calques flottants & timeline** (fenêtres en chargement, barre de progression Étincelle), cartes **sticky empilées** avec réduction progressive, inclinaison, relief et parallaxe des maquettes **desktop et mobile**, mockups UI clairs animés (CSS/SVG), reveals, tilt · **sans bandeau marquee** sur cette page |
| **Collaborer** `collaborer.html` | Méthode en **4 temps** : Écouter, Cadrer, Construire, Transmettre (diagramme 4 nœuds, livrable, CTA) | Scène 3D `collaborer` (chaîne de nœuds, lentille) + couche FX **chaîne de nœuds parcourue par un signal** (trace, halos), **pin + scrub** desktop **et mobile portrait** (changement de slide, progression, tracé du diagramme), clic sur une étape pour s'y rendre, accordéon empilé sur mobile en paysage bas / mouvement réduit |
| **Citations** `citations.html` | 4 principes : Rendre du temps, Commencer petit, L'humain décide, Kick Normal. | Scène 3D `citations` (guillemets & sphère, comètes le long de la courbe) + couche FX **onde vocale** (barres animées, cercles pointillés), **onglets ARIA** (`role="tablist"`, flèches / Home / Fin), **carte citation en bascule 3D** (glissement / rotation en perspective, révélation mot à mot, barre de progression de lecture), balayage tactile gauche / droite et navigation clavier, lecture automatique en vue (pause au survol / focus, coupée en mouvement réduit), carte Nuit, tilt 3D |
| **Contact** `contact.html` | **Bannière logo en verre dépoli** (2e logo PNG `logo-knifd-banner.png` : mark + KNI·FD + Future Digital, et badge « Yaoundé » sans point) entre le masthead et la section Contact, suivie des coordonnées réelles : e-mail `kni.future.digital@gmail.com` copiable (lien Gmail prérempli), **2 numéros** `+237 6 88 50 74 28` / `+237 6 72 09 66 40` (`tel:` + liens **WhatsApp** `wa.me` avec message prérempli), « Yaoundé, Cameroun », **7 réseaux avec leur logo** (Threads, X, Facebook, YouTube, Instagram, TikTok, GitHub) + formulaire en carte Nuage : nom, e-mail, **téléphone (obligatoire)**, entreprise (facultatif), **10 besoins en sélection multiple** (Formation à l'IA, KNI·FD Academy, Automatisation, Diagnostic, Site vitrine, Visuels publicitaires, Motion design, Filtre Snapchat, Boutique design & motion, Autre · au moins un obligatoire), message | Scène 3D `contact` (anneau & sphère, ondes qui pulsent) + couche FX **ondes radio & télégraphe** (anneaux concentriques, points/barres façon morse), validation accessible en français (erreurs reliées, focus première erreur), envoi **Gmail web prérempli** (nouvel onglet) ou **WhatsApp prérempli**, liens de secours (Gmail, WhatsApp, « Ouvrir ma messagerie » vers Gmail web) affichés après envoi, copie de l'e-mail, **préremplissage par URL** et scroll doux vers le formulaire (voir § 6) |
| **Footer** (commun) | Grand wordmark KNI·FD animé, navigation complète, devise, contact (`kni.future.digital@gmail.com`, lien Gmail prérempli), **7 réseaux sociaux avec leur logo** (dont TikTok), mentions, lien « Haut de page » (`<a href="#top">` + défilement lissé avec filet de sécurité) | Constellation, reveals, retour en haut robuste (fallback natif sans JS, fallback JS si le scroll fluide ne démarre pas) |

**Navigation** : pill flottante centrée en verre (logo + 8 liens : Accueil, À propos, Services, KNI·FD Academy, Compétences, Réalisations, Collaborer, Citations + CTA Contact orange). La page active est marquée par un point orange (rendu côté HTML). Menu plein écran ≤ 960 px avec piège de focus, fermeture par Échap, retour du focus sur le bouton, coordonnées directes en pied de menu (e-mail + premier téléphone).

**Effet « liquide glace » (liquid glass)** : la navigation, les cartes (portes d'entrée, services, offres, réalisations, focus, parcours, compétences, méthode, « En ce moment », citation scène), le formulaire de contact, les puces besoins et la bannière logo Contact utilisent des surfaces translucides (`rgba` + `backdrop-filter: blur() saturate()`), un fin dégradé de surface et un reflet interne clair (`box-shadow: inset`). Des ambiances radiales Signal / Étincelle (15-20 %) sont posées sur les sections sombres et claires pour que le verre reste perceptible, avec flou et saturation renforcés (`blur(26px) saturate(185%)`) et reflets multicouches. Les panneaux Nuit posés sur une section claire (« En ce moment », scène Citations) gardent un verre Nuit dense (`rgba(11,24,51,0.82)`) pour préserver les contrastes. Sans `backdrop-filter`, les fonds repassent en quasi-opaque.

**Transitions & repères (v3)** :
- **Transition immersive entre pages** : au clic sur un lien interne `.html`, un **rideau Nuit Profonde** monte du bas (logo, libellé de la page cible · `data-page-label` ou table `PAGE_LABELS`, décor de lignes Signal/Étincelle ; aucune phrase sous le logo : ni « L'intelligence en mouvement », ni « KNI·FD · Future Digital »), puis la navigation part. La page d'arrivée pose `html.page-enter` (flag `sessionStorage` `knifd-page-enter`) pour afficher le rideau dès le premier rendu (aucun flash), puis le rideau se lève vers le haut pendant que le titre du masthead se révèle ligne par ligne. Retour arrière / `pageshow` bfcache : état réinitialisé. Désactivé en mouvement réduit, en `file://`, pour les liens externes, `mailto:`, `tel:`, `download`, nouvel onglet et modificateurs de clic.
- **Intro** : uniquement sur `index.html`, au premier chargement direct sans hash. Un hash initial (`index.html#main`, `#contact`…) ou un retour `page-enter` la saute. `prefers-reduced-motion` la désactive. Le centre affiche directement le **logo KNI·FD statique** (`<use href="#kni-mark"/>`, même rendu que le rideau, sans tracé animé ni petits traits), puis le wordmark KNI·FD, « Libérez votre potentiel. », la barre de progression (sans bouton « Passer l'intro » à l'écran, Échap reste actif) ; aucun libellé périphérique (« KNI·FD · Future Digital », « Portfolio · 2026 », « La Puce libérée · le signal sort du processeur », « L'intelligence en mouvement »).
- **Rail de progression** (`#scroll-rail`, desktop) : libellé de la page (statique) + jauge Signal remplie au prorata du défilement.
- **Curseur signal** (pointeur fin, hors mouvement réduit) : anneau fin qui suit le pointeur et s'agrandit sur les éléments interactifs, sans masquer le curseur natif.
- **Tilt 3D** des cartes `[data-tilt]` et **boutons magnétiques** `[data-magnetic]` : pointeur fin uniquement.
- **Parallaxe d'images** : `[data-plx]` dans un cadre `[data-plx-scope]` (visuels KNI·FD Academy, Services).
- **Scènes de page** : `#page-canvas[data-scene]` initialise `initPageScene()` (scène propre à la page, rendu figé en mouvement réduit, fallback SVG du logo en `no-webgl`).

**Défilement** : Lenis 1.3.11 synchronisé avec ScrollTrigger (désactivé en mouvement réduit ; sur tactile, scroll natif conservé via `syncTouch: false`), ancres internes fluides avec mise à jour du hash, skip-link `#main` → focus sur `<main>` et retour en haut.

---

## 5. Contenu KNI·FD Academy & Services

### Formations KNI·FD Academy (9)

| # | Formation | Slug (`?formation=`) | Visuel |
|---|---|---|---|
| 1 | Créer un site web professionnel avec l'IA | `site-web-ia` | `assets/images/academy/site-web-ia.jpg` |
| 2 | Créer son assistant virtuel | `assistant-virtuel` | `assets/images/academy/assistant-virtuel.jpg` |
| 3 | Design graphique professionnel avec l'IA | `design-graphique-ia` | `assets/images/academy/design-graphique-ia.jpg` |
| 4 | Créer et lancer son SaaS avec l'IA | `saas-ia` | `assets/images/academy/saas-ia.jpg` |
| 5 | Prompt engineering | `prompt-engineering` | `assets/images/academy/prompt-engineering.jpg` |
| 6 | Créer et monétiser des vidéos IA | `videos-ia` | `assets/images/academy/videos-ia.jpg` |
| 7 | Montage vidéo sur Adobe After Effects, Adobe Premiere Pro et Vibe Motion Design | `montage-video` | `assets/images/academy/montage-video.jpg` |
| 8 | Création de filtres Snapchat | `filtres-snapchat` | `assets/images/academy/filtres-snapchat.jpg` |
| 9 | Créer et vendre des produits digitaux | `produits-digitaux` | `assets/images/academy/produits-digitaux.jpg` |

Aucun prix, aucune date et aucune durée chiffrée ne sont inventés : les cartes indiquent un format pédagogique et un livrable, le CTA ouvre le formulaire de contact avec le besoin « KNI·FD Academy » et la formation préremplis.

### Services (8)

| Groupe | Offre | Visuel | Paramètre contact |
|---|---|---|---|
| IA & productivité | Formation à l'IA | `assets/images/services/formation-ia.jpg` | `?need=formation` |
| IA & productivité | Automatisation des tâches répétitives | `assets/images/services/automatisation.jpg` | `?need=automatisation` |
| IA & productivité | Diagnostic de productivité | `assets/images/services/diagnostic-productivite.jpg` | `?need=diagnostic` |
| Web, design & motion | Création de sites vitrines | `assets/images/services/site-vitrine.jpg` | `?need=site-vitrine` |
| Web, design & motion | Création de visuels publicitaires | `assets/images/services/visuels-publicitaires.jpg` | `?need=visuels` |
| Web, design & motion | Vidéos motion design publicitaires | `assets/images/services/motion-design-publicitaire.jpg` | `?need=motion` |
| Web, design & motion | Filtres Snapchat pour couvrir les événements | `assets/images/services/filtres-snapchat-evenements.jpg` | `?need=snapchat` |
| Web, design & motion | Boutique design et motion sur le site web | `assets/images/services/boutique-design-motion.jpg` | `?need=boutique` |

---

## 6. Modifier le contenu

- **Textes, cartes, formations, offres** : dans les fichiers HTML de chaque page (repères `<!-- ═════ ... ═════ -->`), générés par `Temp\opencode\v3\*.mjs` (`node build-v3.mjs`) · ne pas éditer les HTML à la main. Les cartes KNI·FD Academy et Services sont répétées dans le HTML (pas de rendu JS), ce qui garantit le fonctionnement sans JavaScript.
- **Couleurs, rayons, espacements, typo** : variables CSS en tête de `assets/css/style.css` (`:root` · `--night`, `--cloud`, `--etincelle`, `--signal`, variantes `-deep`, `--ink-*`).
- **Comportements** : `assets/js/main.js` est organisé en fonctions commentées (`setupIntro`, `initPageTransition`, `initContactForm`, `initScrollRail`, `initCursorSignal`, `initTilt`, `initConstellationReveals`, `setupHeroScroll`, `setupMastheadScroll`, `setupSkillsScroll`, `setupRailScroll`, `setupCasesScroll`, `setupCollabScroll`, `initQuotes`, `initImageParallax`, `initLineReveals`…). Les rails portes / Services / Academy partagent `.rail` + `.rail__pin` + `.rail__track[data-rail-track]` et sont pilotés par `setupRailScroll()`.
- **Scènes 3D** : `assets/js/hero-scene.js` pour l'accueil (`{ setScroll, setScrollImmediate, running, dispose }`) et `assets/js/page-scene.js` pour les pages internes (`initPageScene(canvas, { scene, reducedMotion })`, scènes `apropos`, `services`, `academy`, `competences`, `realisations`, `collaborer`, `citations`, `contact`). La scène voulue est choisie par `data-scene` sur `#page-canvas`.
- **Ajouter une formation / un service** : dupliquer un `<article class="course-card">` / `<article class="offer-card">`, pointer l'image vers `assets/images/academy/…` ou `assets/images/services/…`, et utiliser le paramètre `?need=academy&formation=<slug>` (formations) ou `?need=<clé>` (services). Les slugs de formation sont listés dans `FORMATIONS` (`initContactForm`) et les clés de besoin dans `NEED_MAP`.
- **Nouveaux besoins / libellés** : les puces du formulaire (`input type="checkbox" name="need"`) doivent correspondre aux `value` de `NEED_MAP` ; les clés `NEED_MAP` : `formation`, `academy` (label `KNI·FD Academy`), `automatisation`, `diagnostic`, `site-vitrine`, `visuels`, `motion`, `snapchat`, `boutique`, `autre`. Plusieurs besoins peuvent être cochés ; l'URL accepte plusieurs paramètres (`?need=academy&need=site-vitrine`).
- **Libellés de transition** : `data-page-label="…"` sur les liens (nav, cartes, CTA, footer) ; table de secours `PAGE_LABELS` dans `assets/js/main.js`.
- **Constellations** : chaque `<svg data-constellation>` est animé automatiquement (`.constellation__line` avec `pathLength="1"`, puis `.constellation__node`).
- **Image d'À propos** : remplacer `assets/images/about/portrait-knifd.jpg` (720×900) et `portrait-knifd-square.jpg` (640×640) en conservant les noms.

---

## 7. Placeholders à valider avant mise en ligne

Le contenu éditorial provient de `ENTREPRISE\projet personnel.txt` et de la charte fournie. Les éléments suivants sont des **valeurs de travail à remplacer ou confirmer** :

| Élément | Valeur actuelle (placeholder) | Où |
|---|---|---|
| Délai de réponse | « Réponse sous 24 h ouvrées » | Masthead Contact (badge), meta description de `contact.html` |
| Année | « © 2026 » (footer) | Footer |
| Réalisations | 4 « Projets de démonstration » (aucun client réel, aucun chiffre d'affaires) | Page Réalisations |
| Citations | 4 principes de travail signés « KNI·FD » (pas des témoignages clients attribués) | Page Citations |
| Formations | Catalogue sans prix, dates ni durées chiffrées | Page KNI·FD Academy |
| URL canonique / `og:url` / `og:image` / `twitter:card` | `og:url`, `og:image` (`https://kanifd.github.io/porte-folio/assets/images/og-knifd.png`), `twitter:card` (`summary_large_image`) et `twitter:image` sont renseignés pour le site publié sur GitHub Pages ; `<link rel="canonical">` reste à ajouter | `<head>` de chaque page (généré depuis `Temp\opencode\v3\shared.mjs`, `SITE_URL` / `OG_IMAGE_URL`) |

**Coordonnées et réseaux (renseignés)** :

| Canal | Valeur | Où |
|---|---|---|
| E-mail | `kni.future.digital@gmail.com` | Section Contact (lien Gmail prérempli + bouton copier), CTA bands (« Ou écrire directement »), footer, menu mobile, formulaire (Gmail / WhatsApp + lien de secours vers Gmail web), JSON-LD |
| CEO / nom public | Kani Fosso Durandal | Page À propos (titre, meta, masthead, légende du portrait, intro), JSON-LD (`founder` avec `jobTitle: CEO`) |
| Téléphone / WhatsApp | `+237 6 88 50 74 28` (`tel:+237688507428`, `https://wa.me/237688507428?text=…`) et `+237 6 72 09 66 40` (`tel:+237672096640`, `https://wa.me/237672096640?text=…`) | Section Contact (2 lignes + liens WhatsApp avec message prérempli et icône), menu mobile (1er numéro), JSON-LD (`contactPoint`) |
| Adresse | « Yaoundé, Cameroun » + « Missions à distance, partout dans le monde » | Hero (« Basé à Yaoundé »), mastheads, About, section Contact, footer, JSON-LD |
| Réseaux | Threads, X, Facebook, YouTube, Instagram, GitHub (`https://github.com/kanifd`) (liens complets dans `SOCIALS`, symboles `#i-threads`, `#i-x`, `#i-facebook`, `#i-youtube`, `#i-instagram`, `#i-github`) | Section Contact (6 liens avec logo), footer (`.footer__socials` avec logo), JSON-LD (`sameAs`) |

Les liens externes s'ouvrent dans un nouvel onglet (`target="_blank" rel="noopener"`) avec un complément masqué « (nouvel onglet) » pour les lecteurs d'écran.

**Liens de contact (Gmail web / WhatsApp)** : les navigateurs sans client de messagerie par défaut ignorent silencieusement `mailto:`. Tous les liens e-mail visibles (section Contact, footer, menu mobile, bandeaux CTA « Ou écrire directement ») ouvrent donc **Gmail web dans un nouvel onglet** avec destinataire et objet `[Site KNI·FD] …` : le corps prérempli se limite à « Bonjour KNI·FD, Je vous contacte depuis votre site. », sans signature, sans bloc « Message prérempli depuis le site KNI·FD » et sans lien vers le logo. Les liens WhatsApp (`wa.me`) embarquent le message simple « Bonjour KNI·FD, je vous contacte depuis votre site. » ; l'aperçu de lien WhatsApp affiche le logo via `og:image`. Aucun `mailto:` n'est présent dans les pages : même le lien de secours « Ouvrir ma messagerie » ouvre Gmail web prérempli.

**Formulaire de contact** : il n'y a **pas de backend**. Champs : nom, e-mail, **téléphone (obligatoire, `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`, minimum 8 chiffres)**, entreprise (facultatif), **10 besoins en cases à cocher** (`input type="checkbox"`, sélection multiple, au moins une requise, pas de `required` HTML sur les cases : la validation est gérée en JS), message. La note sous le formulaire a été retirée. À la soumission valide, « Envoyer un message » ouvre **Gmail web prérempli dans un nouvel onglet** (objet `[Site KNI·FD] <besoins séparés par des virgules> · <nom>`, corps avec le message, un bloc `Coordonnées :` puis `Nom`, `Entreprise` si renseignée, `E-mail`, `Téléphone : …`, `Besoin : …` ou `Besoins : …`, **sans tiret cadratin, sans signature « Message prérempli… », sans lien logo ni URL du site**) ; le bouton secondaire **« Envoyer sur WhatsApp »** ouvre `wa.me/237688507428` avec le même message prérempli. Après envoi, trois liens de secours s'affichent sous le statut (« Ouvrir dans Gmail », « Envoyer sur WhatsApp », « Ouvrir ma messagerie » · ce dernier pointe vers Gmail web prérempli) au cas où l'onglet serait bloqué. La validation accessible (nom, e-mail, téléphone, au moins un besoin, message ≥ 10 caractères) est commune aux deux boutons. Pour un envoi serveur (Formspree, Netlify Forms, API maison…), remplacer `buildBrandedMessage()` / `openInNewTab()` dans `initContactForm()` (`assets/js/main.js`). Les liens e-mail directs sont centralisés dans `directMessage()` de `Temp\opencode\v3\shared.mjs` (générateur, source des pages HTML).

**Préremplissage par URL** : `contact.html?need=academy&formation=saas-ia` coche la puce « KNI·FD Academy », pré-remplit le message avec le titre de la formation et fait défiler la page jusqu'au formulaire (avec pulsation visuelle). Plusieurs besoins se cumulent : `contact.html?need=academy&need=site-vitrine` coche les deux puces ; `contact.html?need=site-vitrine` présélectionne le besoin correspondant.

**Bannière logo Contact** : dans `contact.html`, une section `.contact-banner` (générée par `contactPage()` dans `Temp\opencode\v3\pages-b.mjs`) s'insère entre le masthead et `#contact`, avec un léger chevauchement (`margin-top` négatif). Elle contient le **2e logo KNI·FD** (`assets/images/logo-knifd-banner.png`, lockup horizontal mark + KNI·FD + Future Digital sur fond transparent, 800 × 308) et le badge « Yaoundé » (sans point coloré), dans un panneau de verre dépoli avec reflet animé (coupé en mouvement réduit). Le badge est masqué ≤ 760 px.

**PWA & hors ligne** : chaque page charge `manifest.webmanifest` (`start_url: ./index.html`, `scope: ./`, `display: standalone`, `theme_color`/`background_color: #0B1833`) et `assets/js/main.js` enregistre `sw.js` sur HTTPS ou `localhost`/`127.0.0.1` uniquement (jamais en `file://`). Le service worker précache les **53 ressources** du site (9 pages, CSS, modules JS, bibliothèques vendor, polices, images, icônes, manifest) dans le cache versionné `knifd-portfolio-v3`. Les navigations sont servies **réseau d'abord** (mise à jour immédiate, repli cache hors ligne) ; les autres ressources suivent une stratégie cache immédiat + rafraîchissement en arrière-plan. Les icônes PWA sont générées depuis le 1er logo (`Profil-sombre.png`) : `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (zone sûre respectée) et `apple-touch-icon.png` (180 × 180).

---

## 8. États dégradés & accessibilité

| Situation | Comportement |
|---|---|
| `prefers-reduced-motion: reduce` | Intro et transitions de page désactivées (navigation instantanée), Lenis, tilt, pin/scrub et parallaxes coupés ; scènes 3D figées sur un rendu fixe ; Compétences et rails portes / Services / Academy en liste verticale ; Collaborer interactif par clics d'étapes ; Citations par onglets sans autoplay ; toutes les révélations et mastheads visibles immédiatement |
| WebGL indisponible | Sonde `supportsWebGL()` en amont (aucune erreur console) → classe `html.no-webgl` → canvas masqué, illustration SVG de la puce (couleurs de la charte) affichée dans le hero et les mastheads, texte et CTA inchangés ; la scène `page-scene` n'est pas initialisée |
| JavaScript bloqué / échec de chargement | Classe `html.no-js` ou filet de sécurité à 3,2 s → page lisible en statique (intro et rideau masqués, contenus visibles). Si les modules arrivent plus tard (réseau lent), `main.js` **reprend automatiquement le mode JS** (classe `js` restaurée, intro sautée) : formulaire, menu, retours et animations redeviennent actifs sans recharger la page |
| `file://` | Classe `html.file-fallback` → pas d'intro, pas de module JS, pas de transition ni de pin, pas d'enregistrement de service worker ; contenus, Skills, 4 étapes Collaborer et 4 citations dépliés, fallback SVG de la puce affiché (polices système, les woff2 étant bloquées par la politique CORS du navigateur) |
| Hors ligne / PWA | Le service worker (actif après une première visite en HTTPS ou sur localhost) sert les navigations depuis le réseau puis depuis le cache ; les 9 pages et tous les assets sont disponibles hors ligne après installation. Le cache est versionné (`CACHE_VERSION` dans `sw.js`) et les anciens caches sont supprimés à l'activation. |
| `backdrop-filter` non supporté | Repli `@supports not (backdrop-filter)` : les panneaux de verre repassent sur des fonds quasi opaques (Nuit `rgba(15,31,62,0.94)`, Nuage `rgba(255,255,255,0.92)`) pour garder les contrastes ; le reflet animé de la bannière Contact est supprimé en mouvement réduit / `no-js` / `file://` |
| Écran étroit / court / paysage | Grille adaptative jusqu'à 320 px ; mastheads à titre fluide (`8.2vw` ≤ 760 px) sans débordement ; rails portes / Services / Academy épinglés et scrubbés au doigt sur mobile portrait et tablette (≤ 960 px), mais en liste verticale en paysage bas (≤ 500 px de haut), en `file://`, sans JS ou en mouvement réduit ; menu plein écran ≤ 960 px ; bannière Contact sur une ligne (badge masqué ≤ 760 px, chevauchement réduit) ; nav desktop à 8 liens + « KNI·FD Academy » sans débordement dès 961 px |

**Accessibilité** : lien d'évitement « Aller au contenu principal » (focus sur `<main>`, sans déclencher l'intro), landmarks (`header`, `nav`, `main`, `footer`), `aria-current="page"` sur la page active, titres hiérarchisés, focus visible, contrastes conformes (Étincelle sur Nuit, Étincelle profonde sur Nuage, Signal sur Nuit, Signal profond sur Nuage), menu mobile `aria-expanded` + piège de focus, onglets Citations ARIA clavier, messages d'erreur reliés aux champs (`aria-describedby`, `role="alert"`), statut de copie et de formulaire en `aria-live`, décorations (constellations, rail, rideau, intro, curseur signal, scènes) en `aria-hidden` ou `pointer-events: none`.

---

## 9. Tests réalisés

QA automatisée sous **Microsoft Edge headless** via Playwright (`playwright-core`, hors projet) :

- **Les 9 pages, desktop 1440 × 900** : chargement complet, `window.__knifdReady`, scène 3D `is-ready` (canvas dimensionné), **zéro erreur console / page / requête**, aucun débordement horizontal, toutes les révélations déclenchées au scroll, toutes les images chargées (KNI·FD Academy 9, Services 8, Accueil 2, portrait 1 · toutes en `.jpg` locales), aucun `text-decoration: underline`, aucune numérotation d'onglet résiduelle, titres H1 conformes, **aucun bandeau marquee** (retiré de l'accueil et de Réalisations). Captures pleine page de chaque page.
- **Coordonnées & réseaux** : e-mail `kni.future.digital@gmail.com` (Contact, footer, CTA, formulaire), 2 numéros `tel:` + 2 liens WhatsApp, « Yaoundé » partout, 6 réseaux avec logo (Threads, X, Facebook, YouTube, Instagram, GitHub) dans la section Contact et le footer, aucune trace des anciennes valeurs (`contact@knifd.digital`, `+237600000000`, `Douala`, LinkedIn/GitHub génériques), JSON-LD avec `contactPoint` (2 numéros) et `sameAs` (6 URL). Menu mobile : e-mail + premier téléphone.
- **Transition immersive** : clic Accueil → Services → rideau montant avec libellé « Services », page d'arrivée en `html.page-enter` (rideau déjà en place), sortie du rideau, titre révélé, `scrollY = 0` ; mobile 390 : menu → Contact → rideau « Contact » → page chargée sans débordement ; `pageshow` bfcache géré.
- **Contenu** : 8 offres Services avec 8 visuels distincts, 9 formations KNI·FD Academy avec 9 visuels distincts, 3 cartes rôles À propos avec `portrait-knifd.jpg` (photo réelle chargée), formulaire à 10 besoins (cases à cocher).
- **Interactions** : formulaire (état vide → erreurs + focus nom ; e-mail invalide ; présélection par URL `?need=academy&formation=saas-ia` → puce « KNI·FD Academy » cochée + message formation + scroll sur le formulaire ; soumission valide → message de statut), onglets Citations (clic 3 → citation 3, `aria-selected`), onglets Compétences et rails portes / Services / Academy (rail horizontal épinglé), Collaborer (étapes), tilt / curseur / magnétique actifs sur pointeur fin, copie e-mail.
- **Responsive** : 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844, 320 × 568. Mastheads sans débordement à toutes les largeurs (`maxRight < largeur`, `overflow = 0`), cartes et grilles adaptées, menu mobile complet (ouverture, focus, Échap, clic lien), footer réseaux alignés à gauche sous 760 px, couches FX de masthead masquées sous 900 px (HUD accueil sous 960 px).
- **États dégradés** : `prefers-reduced-motion: reduce` sur l'accueil et une page interne (pas d'intro, pas de rideau, contenus visibles, scène figée), WebGL bloqué (classe `no-webgl`, fallback SVG affiché, canvas masqué), `file://` (classe `file-fallback`, contenus et images visibles), hash direct `index.html#main` (intro sautée, pas de verrouillage), skip-link clavier (focus `<main>`).
- **Réseau lent / filet de sécurité** : `main.js` retardé de 5,2 s (au-delà du filet de 3,2 s) sur Contact et Accueil → à 4,2 s la page est en mode statique (`__knifdAborted`, contenus visibles), puis dès l'arrivée du module elle repasse en mode JS complet (`js lenis has-cursor`, `__knifdReady`, intro sautée) : soumission du formulaire → Gmail prérempli + liens de secours, « Haut de page » 1564 → 0, 0 erreur console, 0 débordement.
- **Chargement** : GSAP / ScrollTrigger / ScrollToPlugin / SplitText / Lenis / Three.js et polices servis localement (aucune requête externe, aucun CDN).
- **Liens de contact & messages brandés** (desktop 1440 × 900 et mobile 390 × 844, Gmail/WhatsApp interceptés en QA) : 0 `href="mailto:"` dans les pages rendues ; « Ou écrire directement » (bandeaux CTA), e-mail de la section Contact, e-mail du footer et du menu mobile ouvrent tous Gmail web dans un nouvel onglet avec objet `[Site KNI·FD]` et corps simple sans signature ni logo ; liens WhatsApp des 2 numéros avec `?text=` brandé et icône `#i-whatsapp` ; formulaire valide → Gmail prérempli (onglet) + statut + 3 liens de secours (`Gmail`, `WhatsApp`, « Ouvrir ma messagerie » vers Gmail web), bouton « Envoyer sur WhatsApp » → `wa.me/237688507428?text=` prérempli ; validation vide → erreurs + focus inchangés ; « Haut de page » (`<a href="#top">`) : `scrollY` 1564 → 0 (desktop) et 2406 → 0 (mobile) ; 0 erreur console, 0 débordement horizontal ; `og:image` / `twitter:image` = `og-knifd.png` (1200 × 630), `logo-knifd.png` (512 × 512).

### Tests de la mise à jour (bannière Contact, multi-sélection, KNI·FD Academy, liquide glace)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **Multi-sélection des besoins** : 10 `input type="checkbox"` (aucun `required` HTML), légende « (plusieurs choix possibles) » + `aria-describedby="err-need"`. Sans case cochée → message « Choisissez au moins un besoin (plusieurs choix possibles). », focus sur la première puce, `aria-invalid` ; deux besoins cochés (« KNI·FD Academy » + « Site vitrine ») → sujet `[Site KNI·FD] KNI·FD Academy, Site vitrine · <nom>`, corps avec ligne `Besoins : KNI·FD Academy, Site vitrine`, dans Gmail **et** WhatsApp ; préremplissage URL multiple `?need=academy&need=site-vitrine&formation=saas-ia` → deux puces cochées + message formation + scroll/pulsation du formulaire.
- **« Ouvrir ma messagerie »** : pointe vers Gmail web prérempli (`target="_blank" rel="noopener"`) dans les liens de secours ; plus aucun `mailto:` ; le clic ouvre bien un onglet Gmail mocké en QA.
- **Bannière logo Contact** : présente entre le masthead et `#contact` sur desktop et mobile ; contient désormais le 2e logo PNG détouré (`assets/images/logo-knifd-banner.png`, 800 × 308, 166 × 64 affiché desktop / 114 × 44 mobile) et le badge « Yaoundé » sans point coloré, panneau en verre (`backdrop-filter: blur(20px) saturate(1.65)`), aucun débordement horizontal, badge masqué ≤ 760 px ; visible et reflet coupé en `prefers-reduced-motion` et `no-js`.
- **Renommage « KNI·FD Academy »** : nav desktop, menu mobile, footer, rail, cartes/portes d'entrée, transition, titres/OG/meta de `academy.html`, eyebrow, puce besoin et `NEED_MAP` ; aucune occurrence visible de « Academy » seul.
- **Suppressions** : plus d'annotation hero, plus de `intro__note`, plus de note « Chaque espace a sa propre scène… », plus de ligne « Conçu avec méthode. Animé avec GSAP. » dans le footer des 9 pages (ni dans le CSS/JS).
- **Liquide glace** : `backdrop-filter` effectif sur nav, cartes, formulaire, puces et bannière ; panneaux Nuit sur sections claires densifiés (contraste conservé) ; captures desktop/mobile des 9 pages ; régressions `knifd-v3-smoke`, `knifd-v3-interact`, `knifd-outreach-check`, `knifd-slow-load-check` repassées (0 erreur console, 0 débordement).

### Tests de la mise à jour (PWA, nettoyage visuel, nouveau logo bannière)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **PWA** : `manifest.webmanifest` sans erreur CDP, `display: standalone`, `start_url: ./index.html`, `scope: ./`, thème `#0B1833` ; icônes `icon-192.png` (192 × 192), `icon-512.png` (512 × 512), `icon-maskable-512.png` (512 × 512, maskable) et `apple-touch-icon.png` (180 × 180) chargées ; service worker `sw.js` activé, scope `/`, page contrôlée, cache `knifd-portfolio-v2` avec 53 ressources précachées. Test **hors ligne** : `services.html` (8 offres), `contact.html` (logo bannière inclus) et `index.html` (JS + CSS) s'affichent depuis le cache ; aucune erreur console. `file://` : aucun enregistrement de service worker (repli statique inchangé).
- **Suppressions** : plus de phrase sous le logo dans le rideau (`.signal-wipe__kicker`, vérifié sur les 9 pages et sur une capture de transition), plus de `.hero__pulse` devant le sur-titre de l'accueil, plus de `<i>` dans les tags des 8 portes d'entrée, plus de `<i>` dans le badge Contact, plus de tiret orange `.overline::before` (`content: none` sur les sur-titres des 9 pages). Aucun débordement horizontal desktop/mobile.
- **Bannière Contact** : nouveau logo `assets/images/logo-knifd-banner.png` (800 × 308, lockup du 2e logo détouré sur fond transparent), affiché 166 × 64 px desktop et 114 × 44 px mobile, entièrement contenu dans la bannière ; texte du badge « Yaoundé » conservé, sans point coloré.
- **Régressions** : `knifd-v3-smoke`, `knifd-v3-interact`, `knifd-outreach-check`, `knifd-slow-load-check`, `knifd-new-features`, `knifd-mobile-qa` repassés (0 erreur console, 0 débordement, formulaire + Gmail/WhatsApp préremplis, mouvement réduit, no-js et file:// conformes).

### Tests de la mise à jour (messages nettoyés, téléphone, intro au logo)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **Intro** : premier chargement de `index.html` · le logo KNI·FD (`<use href="#kni-mark"/>`, 122 × 122) est affiché immédiatement et complètement (opacity 1, visible), sans tracé animé ni `.intro__draw` / `.intro__node` / `.intro__pulse` ; plus de `.intro__top`, `.intro__note` ni `.intro__tag` ; textes visibles : wordmark KNI·FD, « Libérez votre potentiel. », barre de progression et « Passer l'intro » (sans compteur chiffré) ; 0 erreur console.
- **Rideau** : `#signal-wipe` affiche le logo (`markVisible`), le libellé de la page cible et rien d'autre (plus de `.signal-wipe__brand`, ni « L'intelligence en mouvement »).
- **Contact · formulaire** : champ `#cf-phone` (`type="tel"`, `name="phone"`, `required`, `autocomplete="tel"`, `inputmode="tel"`, label « Téléphone * », `aria-describedby="err-phone"`), présent sur desktop et mobile (390 px) ; validation vide → « Indiquez votre numéro de téléphone. » ; numéro < 8 chiffres → « Entrez un numéro de téléphone valide (au moins 8 chiffres). » + focus sur le champ ; la note `.contact-form__note` et la mention « Réponse humaine, sous 24 h ouvrées » sous le formulaire sont absentes.
- **Messages préremplis** : Gmail du formulaire → objet `[Site KNI·FD] Site vitrine · Test KNI`, corps avec `Coordonnées :`, `Nom`, `Entreprise`, `E-mail`, `Téléphone : +237 6 12 34 56 78`, `Besoin : Site vitrine`, **sans** signature, sans « Message prérempli depuis le formulaire du site KNI·FD », sans lien logo, sans tiret cadratin ni URL du site ; WhatsApp du formulaire → message identique avec téléphone ; liens directs de la section Contact : WhatsApp « Bonjour KNI·FD, je vous contacte depuis votre site. » et Gmail avec le seul corps « Bonjour KNI·FD, Je vous contacte depuis votre site. » (plus aucune signature ni logo).
- **Scan des 9 pages** : aucun résidu `.signal-wipe__brand`, `.signal-wipe__kicker`, `.intro__note`, `.intro__top`, `.intro__tag`, `.contact-form__note`, `.hero__pulse`, `<i>` dans les tags de portes ou le badge Contact, `.overline::before`, `mailto:` ; aucun ancien texte (« Message envoyé depuis le site », « Nouveau message depuis le site », « La Puce libérée », « le signal sort du processeur », « Portfolio · 2026 », « Réponse humaine ») ; 0 débordement horizontal.
- **PWA locale** : service worker `sw.js` actif, cache `knifd-portfolio-v3` (53 ressources), anciens caches purgés. **Régressions** : `knifd-v3-smoke`, `knifd-v3-interact`, `knifd-outreach-check`, `knifd-slow-load-check`, `knifd-new-features`, `knifd-mobile-qa`, `knifd-pwa-update-qa` repassés.

### Tests de la mise à jour v3 (messages, CEO, numérotation, iPhone, rails)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844, Gmail/WhatsApp interceptés) :

- **Messages préremplis** : Gmail direct et WhatsApp direct sans signature, sans « Message prérempli depuis le site KNI·FD », sans logo ni mention « CEO » ; formulaire valide → objet `[Site KNI·FD] Site vitrine · Test KNI`, corps avec `Coordonnées :` et `Téléphone : +237 6 12 34 56 78`, sans « Message prérempli depuis le formulaire », sans `Logo :`, sans tiret cadratin.
- **CEO** : aucune occurrence de « Fondateur » dans les 9 pages, le JSON-LD (`jobTitle: CEO`), le README ou les sources ; légende du portrait À propos « Kani Fosso Durandal · CEO de KNI·FD ».
- **Numérotation & tirets** : scan des 9 HTML générés (texte, attributs, SVG, JSON-LD, CSS, JS, commentaires) → aucun tiret cadratin ni demi-cadratin, aucune classe numérotée résiduelle (`section-index`, `card__ref`, `method-num`, `skill-card__num`, `case-card__num`, `case-card__ghost`, `flow-node__icon`, `prompt-card__ref`, `plan-wave__num`, `collab-step__num`, `collab__big-num`, `quote-tab__num`, `quotes__count`, `intro-count`, `skills-count`, `quote-current`, `role-card__mark`), aucun compteur affiché ; textes remplacés par « Premier mois / Deuxième mois / Troisième mois », « Écouter / Cadrer / Construire / Transmettre », « Jour J », « J+2 · première relance », « J+5 · deuxième relance », « Douze consignes », « Trois devis », « Quick wins / Automatisations / Nouveaux réflexes ».
- **iPhone / effets immersifs** : Three.js et `RoomEnvironment` importés par chemins relatifs (`../vendor/three.module.min.js`, `./three.module.min.js`), plus aucune `importmap` dans les pages → les modules ES se chargent dès iOS Safari 15 / 16.0-16.3 sans import maps ; scènes 3D `is-ready` et rails épinglés actifs sur mobile émulé.
- **Rails portes / Services / Academy** : sur `index.html` (8 portes), `services.html` (2 rails : 3 offres + 5 offres) et `academy.html` (9 formations), la piste est épinglée et translatée au scroll (`pinTop ≈ 0`, matrice de translation négative), la jauge HUD `[data-rail-progress]` progresse sans compteur, aucun débordement horizontal ; sur mobile 390 × 844, même pin/scrub tactile ; en mouvement réduit, les rails repassent en liste verticale sans débordement ; fallback vertical aussi en paysage bas, `file://`, sans JS.
- **PWA locale** : service worker actif, cache `knifd-portfolio-v3` (53 ressources), anciens caches purgés.

### Tests de la mise à jour v4 (TikTok, nettoyage, constellation, cartes, animations)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **TikTok** : le profil `https://www.tiktok.com/@kni_future_digital` est ajouté aux réseaux sociaux (icône SVG locale `#i-tiktok`, symbole dans le sprite, lien dans le footer, la section Contact et le JSON-LD `sameAs`), sans nouveau fichier ni CDN.
- **Nettoyage** : plus aucune mention « Défiler » ni « Faites défiler pour explorer » dans les 9 pages générées (accueil, rails Portes / Services / Academy, Compétences) ; les tweens et styles associés ont été retirés.
- **Constellation Services** : le titre et le texte de `services.html` passent au-dessus de la constellation (celle-ci reste en arrière-plan, opacité réduite) ; plus de superposition sur le texte.
- **Cartes Services / Academy** : hauteurs fixes supprimées (`height: auto`), visuels recadrés en 16/10 (`object-fit: cover`, sans décalage 120 % qui rognait le haut des photos), cartes centrées verticalement dans le rail ; plus aucun contenu coupé ni CTA hors carte, desktop et mobile.
- **À propos** : la liste « Ma méthode » occupe toute la largeur de sa carte (colonne unique), la grille des 2 cartes est rééquilibrée et le padding réduit ; cartes moins hautes et lisibles sur desktop et mobile.
- **Réalisations mobile** : même principe de pile que desktop (cartes suivantes qui réduisent, s'inclinent et se soulèvent, ombre portée, contenu et maquette en parallaxe), avec repli propre en mouvement réduit.
- **Collaborer mobile** : panneau contenu, 4 étapes scrubées accessibles, CTA visible, aucun débordement vertical aux formats 390 × 844, 375 × 667, 360 × 640 et 320 × 568.
- **Citations** : nouvelle animation de carte (bascule 3D + révélation mot à mot + barre de progression + guillemet animé), balayage tactile, onglets ARIA et clavier conservés, lecture automatique en vue, repli sans animation en mouvement réduit et liste complète en `file://` / sans JS.
- **PWA locale** : service worker actif, cache `knifd-portfolio-v4` (53 ressources), anciens caches purgés.

### Tests de la mise à jour v5 (e-mail, ponctuation des titres, accueil, Réalisations, Citations, Contact, liquide glace)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **E-mail** : `kni.future.digital@gmail.com` partout (liens Gmail préremplis des 9 pages, footer, section Contact, liens de secours du formulaire, bouton copier, JSON-LD), aucune trace de l'ancienne adresse dans les pages générées, le README ou `main.js`.
- **Ponctuation des grands titres** : apostrophes droites (`'`) et virgules des h1/h2 rendues dans la police de texte (`.p-simple`, Inter) au lieu des formes courbes du display ; vérifié sur Accueil, KNI·FD Academy, Collaborer et Contact.
- **Accueil** : bandeau « Nouveau » et sur-titre « KNI·FD · Web entrepreneur, designer & motion designer » retirés du markup, des tweens et du CSS ; logo 3D recentré et entièrement contenu dans le cadre (desktop et mobile), titre et actions dégagés.
- **Réalisations** : 4e carte « Un plan de productivité en trois vagues » réajustée (grille `.plan-wave` sans colonne numérotée vide, tags masqués ≤ 560 px) ; maquette contenue dans le visuel desktop et mobile, aucun débordement.
- **Citations** : plus de `fx-quotes` dans la couche FX du masthead ni de `quotes__mark` en tête de carte ; barre de progression conservée, onglets, bascule 3D et onde vocale intacts.
- **Contact** : badge de la bannière logo réduit à « Yaoundé » (plus de « Future Digital · »).
- **Liquide glace renforcé** : flou et saturation accrus (`blur(26px) saturate(185%)`), reflets spéculaires multicouches (haut-gauche, lueur Signal en bas, liseré Étincelle) et ambiances radiales plus marquées derrière le verre, panneaux Nuit densifiés sur fonds clairs, repli quasi opaque sans `backdrop-filter` ; contrastes et lisibilité préservés.
- **Régressions** : `_qa-v4-smoke.mjs`, `_qa-v3.mjs` (desktop + mobile + formulaires + mouvement réduit) et `_qa-v3-fallbacks.mjs` (file:// + no-js) au vert, 0 erreur console, 0 débordement horizontal ; cache `knifd-portfolio-v5` (53 ressources).

### Tests de la mise à jour v6 (verre sur sections claires, virgule Réalisations, Citations, intro, méta accueil, scroll logo)

Vérifiés sous **Microsoft Edge headless** via Playwright (desktop 1440 × 900 et mobile 390 × 844) :

- **Liquide glace sur les sections claires** : halos Signal / Étincelle renforcés derrière les sections À propos, KNI·FD Academy, Compétences, Citations et focus Accueil ; cartes `.role-card`, `.course-card`, `.skill-card`, `.focus-card`, `.card--method`, formulaire et panneaux `.card:not(.card--now)` en verre plus translucide (`rgba(255,255,255,0.42)` + `blur(30px) saturate(210%)`) avec reflets multicouches ; cadre du portrait À propos en verre avec voile spéculaire ; bandeau `.academy__note` en verre Nuit ; onglet Citations actif surligné de verre ; repli quasi opaque sans `backdrop-filter` conservé.
- **Réalisations** : le titre « Quatre cas d'usage, une même exigence. » ne coupe plus la virgule sur une ligne séparée (les titres `data-split-lines` ne reçoivent plus de spans de ponctuation) ; coupure propre après la virgule sur desktop et mobile.
- **Citations** : la bande bleue autour de « KNI·FD · Principes de travail » a disparu (plus de `backdrop-filter` sur `.quotes__foot`, source éclaircie en `--cloud-muted`).
- **Intro** : plus de bouton « Passer l'intro » en haut à droite (retiré du markup, des tweens et du CSS) ; Échap reste actif, l'intro se termine seule.
- **Accueil** : ligne « Missions à distance, partout dans le monde » éclaircie (`rgba(242,244,248,0.9)` + ombre portée douce) sur le hero ; plus de division du K ni de bulles qui s'échappent au scroll (le logo reste assemblé, léger drift seulement).
- **Régressions** : `_qa-v4-smoke.mjs`, `_qa-v3.mjs` (desktop + mobile + formulaires + mouvement réduit) et `_qa-v3-fallbacks.mjs` (file:// + no-js) au vert, 0 erreur console, 0 débordement horizontal ; cache `knifd-portfolio-v6` (53 ressources).

### Tests mobile immersif (vérifiés automatiquement)

Scénarios testés sous **Microsoft Edge headless** (viewport 390×844, 360×640, 844×390 landscape, 768×1024 tablet, 320×568 tiny) :

- **Accueil** : hero 3D pinné plein écran, HUD orbital visible, scroll jusqu'au map/focus/CTA · la navigation reste au-dessus, le rail de progression visible à droite, le hero se relâche après l'effet de parallaxe.
- **Compétences** : rail horizontal épinglé, cartes full-width `min(80vw, 420px)`, scrubs visuel correct, pas de débordement horizontal.
- **Réalisations** : cartes sticky, parallaxe body/scale/rotationX, mockups visibles, 0 overflow.
- **Collaborer** : panneau compact épinglé, 4 étapes scrubées (~2,4 écrans), slide contenu centré, nombre et diagramme visibles, CTA accessible.
- **Pages internes** (Services, À propos, KNI·FD Academy, Citations, Contact) : mastheads pleine hauteur `min-height: max(100svh, 640px)` (mobile portrait) ou `max(100svh, 700px)` (≤760px), FX visibles et recentrés par type, 0 overflow.
- **Fallbacks** : `prefers-reduced-motion` → `.page-fx` visible, intro désactivée, collab accordéon fonctionnel ; `file://` → fallback SVG, contenus lisibles ; `no-js` → navigation et contenus statiques accessibles.
- **Nav auto-hide** : masqué (`opacity: 0`) au scroll descendant après y ≥ 140, réapparaît au scroll montant ; menu s'ouvre en plein écran ≤ 960px.

---

## 10. Déploiement

Déposer le dossier `knifd-portfolio/` tel quel sur n'importe quel hébergement statique (Netlify, Vercel, GitHub Pages, Cloudflare Pages, OVH, cPanel…). Servir en **HTTPS** de préférence. Aucun build, aucune variable d'environnement. La page d'entrée est `index.html`.

Site publié sur GitHub Pages : **https://kanifd.github.io/porte-folio/** (dépôt `https://github.com/kanifd/porte-folio`, branche `main`, racine `/`).

Après mise en ligne :
1. valider les derniers placeholders du § 7 (délai de réponse, année, mention « démonstration ») ;
2. si le domaine change : mettre à jour l'URL dans `Temp\opencode\v3\shared.mjs` (JSON-LD / `og:url`), régénérer les pages (`node build-v3.mjs`), puis ajouter `<link rel="canonical">` dans `head()` ;
3. mettre à jour le champ `url` des blocs JSON-LD si un domaine propre est utilisé ;
4. vérifier le rendu dans les principaux navigateurs (Chrome, Edge, Firefox, Safari) et sur un vrai mobile ;
5. **PWA** : le service worker ne s'enregistre qu'en **HTTPS** (ou sur `localhost` / `127.0.0.1`), avec des chemins relatifs qui fonctionnent sous `/porte-folio/`. À chaque déploiement qui modifie le site, incrémenter `CACHE_VERSION` dans `sw.js` (ex. `knifd-portfolio-v6`) et ajouter les nouveaux fichiers à `PRECACHE` ; les navigations restent en réseau d'abord pour servir les mises à jour immédiatement. Les icônes PWA (`assets/icons/`) proviennent du 1er logo (`Profil-sombre.png`) et le logo de la bannière Contact (`assets/images/logo-knifd-banner.png`) du 2e logo (`Couverture-X.png`, dossier `Logo KNI·FD-png (2)`).

---

## 11. Crédits & licences

- **GSAP 3.13.0** (+ ScrollTrigger, ScrollToPlugin, SplitText) · GreenSock, licence standard GSAP (gratuite pour la plupart des usages, voir gsap.com/standard-license).
- **Lenis 1.3.11** · Studio Freight / darkroom.engineering, licence MIT.
- **Three.js r170** (+ `RoomEnvironment`) · licence MIT.
- **Inter** et **Space Grotesk** · SIL Open Font License 1.1, auto-hébergées (`assets/fonts/`, via Fontsource).
- **Charte graphique KNI·FD** (« La Puce libérée », palette 60/25/10/5, motif Constellation) et contenu éditorial · documents fournis par le client (`ENTREPRISE/projet personnel.txt`, `Logo KNI·FD (1).pdf`).
- **Visuels photographiques** : 19 photographies KNI·FD Academy (9), Services (8) et focus Accueil (2) · recadrées en 960 × 600 JPEG progressif (qualité 80), stockées localement dans `assets/images/` (aucun CDN au runtime). Source : [Unsplash](https://unsplash.com), licence Unsplash (usage commercial libre, attribution non obligatoire mais créditée ici par courtoisie). Identifiants des photos sources :

| Fichier local | Photo Unsplash (`images.unsplash.com/photo-…`) |
|---|---|
| `services/formation-ia.jpg` | `1556761175-5973dc0f32e7` |
| `services/automatisation.jpg` | `1550751827-4bd374c3f58b` |
| `services/diagnostic-productivite.jpg` | `1557804506-669a67965ba0` |
| `services/site-vitrine.jpg` | `1609921212029-bb5a28e60960` |
| `services/visuels-publicitaires.jpg` | `1561070791-2526d30994b5` |
| `services/motion-design-publicitaire.jpg` | `1626379953822-baec19c3accd` |
| `services/filtres-snapchat-evenements.jpg` | `1501281668745-f7f57925c3b4` |
| `services/boutique-design-motion.jpg` | `1563013544-824ae1b704d3` |
| `academy/site-web-ia.jpg` | `1581291518857-4e27b48ff24e` |
| `academy/assistant-virtuel.jpg` | `1485827404703-89b55fcc595e` |
| `academy/design-graphique-ia.jpg` | `1558655146-9f40138edfeb` |
| `academy/saas-ia.jpg` | `1551288049-bebda4e38f71` |
| `academy/prompt-engineering.jpg` | `1753715613373-90b1ea010731` |
| `academy/videos-ia.jpg` | `1601506521937-0121a7fc2a6b` |
| `academy/montage-video.jpg` | `1492619375914-88005aa9e8fb` |
| `academy/filtres-snapchat.jpg` | `1592478411213-6153e4ebc07d` |
| `academy/produits-digitaux.jpg` | `1626785774573-4b799315345d` |
| `home/focus-academy.jpg` | `1758873269013-d914addd5d3b` |
| `home/focus-services.jpg` | `1558655146-d09347e92766` |

- **Photo d'À propos** · portrait fourni par le client (`photo1_fond_professionnel.jpg`), recadré en `portrait-knifd.jpg` (720 × 900) et `portrait-knifd-square.jpg` (640 × 640).

- *Kick Normal. Invent the Future. Dare.*

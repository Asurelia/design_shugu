# Shugu Forge — extraction UI/UX pour Claude Design

But : reproduire **fidèlement** chaque écran de l'app (React/TSX + Tauri) en **HTML
statique autonome et éditable**, avec le vrai design « Celestial Veil + Liquid Glass »,
pour pouvoir itérer dessus dans Claude Design.

## Règle d'or

On NE réinvente PAS le style. On **réutilise les vraies classes CSS** du fichier
`assets/celestial-veil.css` (concaténation des 9 feuilles réelles de l'app). Chaque page
reproduit la **structure DOM réelle** lue dans le `.tsx` source, avec un **contenu réaliste**
(français — l'app est francophone : « Toi », « Shugu », « en train de travailler… »), pas du
lorem ipsum, pas d'états d'erreur.

Fidélité = mêmes balises + mêmes `className` + contenu plausible. Si une classe existe dans
le CSS, utilise-la telle quelle. N'invente une classe que s'il n'en existe aucune (et alors
préfixe-la `xtr-` pour la repérer).

## Gabarit de page (copier tel quel)

```html
<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Shugu Forge — {NOM DE L'ÉCRAN}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/celestial-veil.css"/>
</head>
<body>
  <!-- fond bureau + aurora -->
  <div class="desktop">
    <div class="aurora" style="opacity:.55">
      <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
    </div>
  </div>

  <!-- fenêtre frameless -->
  <div class="window">
    {TITLEBAR}
    <div class="main">
      {RAIL}
      {SIDE PANEL — dépend de la vue}
      <div class="content">
        {CONTENU DE L'ÉCRAN}
      </div>
    </div>
  </div>

  <script src="../assets/icons.js"></script>
</body>
</html>
```

### TITLEBAR (identique sur toutes les vues)

```html
<div class="titlebar">
  <div class="traffic">
    <button class="dot close" aria-label="Close" title="Close Shugu Forge"></button>
    <button class="dot min" aria-label="Minimize" title="Minimize"></button>
    <button class="dot max" aria-label="Maximize" title="Toggle maximize"></button>
  </div>
  <button class="tb-action tb-side-toggle" title="Hide side panel">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="9" y1="4" x2="9" y2="20"/><path d="M6 9l-3 3 3 3"/></svg>
  </button>
  <div class="brand">
    <div class="brand-mark"></div>
    <div class="brand-name">Shugu Forge<span class="sub">/ shugu-forge</span></div>
  </div>
  <!-- {MENU} : présent UNIQUEMENT sur la vue code (MenuBar) -->
  <div class="tb-spacer"></div>
  <div class="tb-search">
    <span class="ic" data-ic="search" data-size="13"></span>
    <span>Search files, commands, generations…</span>
    <span class="kbd">⌘K</span>
  </div>
  <div class="tb-spacer"></div>
  <button class="tb-action" title="History"><span class="ic" data-ic="history" data-size="15"></span></button>
  <button class="tb-action" title="Notifications"><span class="ic" data-ic="bell" data-size="15"></span></button>
</div>
```

### RAIL (identique partout ; change juste `.active`)

Items dans l'ordre : chat, code, git, image, studio, agents, gallery — puis en bas : gear + avatar.
Un `<div class="rail-divider"></div>` est inséré AVANT l'item `image` (4ᵉ).
Icônes (data-ic) : chat=`chat`, code=`code`, git=`git`, image=`image`, studio=`palette`,
agents=`agent`, gallery=`gallery`, settings=`gear`.

```html
<nav class="rail">
  <button class="rail-btn active" aria-label="Chat"><span class="ic" data-ic="chat"></span><span class="rail-tip">Chat</span></button>
  <button class="rail-btn" aria-label="Editor"><span class="ic" data-ic="code"></span><span class="rail-tip">Editor</span></button>
  <button class="rail-btn" aria-label="Source Control"><span class="ic" data-ic="git"></span><span class="rail-tip">Source Control</span></button>
  <div class="rail-divider"></div>
  <button class="rail-btn" aria-label="Image"><span class="ic" data-ic="image"></span><span class="rail-tip">Image</span></button>
  <button class="rail-btn" aria-label="Studio"><span class="ic" data-ic="palette"></span><span class="rail-tip">Studio</span></button>
  <button class="rail-btn" aria-label="Agents"><span class="ic" data-ic="agent"></span><span class="rail-tip">Agents</span></button>
  <button class="rail-btn" aria-label="Gallery"><span class="ic" data-ic="gallery"></span><span class="rail-tip">Gallery</span></button>
  <div class="rail-bottom">
    <button class="rail-btn" aria-label="Settings"><span class="ic" data-ic="gear"></span><span class="rail-tip">Settings</span></button>
    <button class="rail-avatar" aria-label="Account" title="Account">SH</button>
  </div>
</nav>
```
> Mets `.active` sur le `rail-btn` correspondant à l'écran de la page (gear `.active` pour settings/profile/connections).

### SIDE PANEL (varie par vue)

Enveloppe : `<div class="side-wrap" style="width:248px"> <aside class="side">…</aside> <div class="side-resize"></div></div>`.
Structure interne réutilisable : `.side-head` (`.side-title` + `.side-new`), `.side-list.scroll`
avec `.side-section-label` et des `.side-item` (`.active` pour le sélectionné) contenant
`.ico` / `.label` / `.meta`. Voir `pages/chat.html` (canonique) et `components.tsx` pour
les variantes (SideFiles, SideGit, SideAgents, SideGallery, SideSettings).

> Vues **sans** side panel gauche : `image`. (Le contenu occupe toute la largeur.)

### CONTENT (par vue)

- Vue **chat** : PAS de `.content-head` (le chat possède son propre header `.cx-head`).
  Met directement `<div class="content-body" style="position:relative">…</div>`.
- Toutes les autres vues : un `.content-head` (`.content-title` + `.content-sub` + actions à droite)
  puis `<div class="content-body">…</div>`.

```html
<div class="content-head">
  <div class="content-title">Editor</div>
  <div class="content-sub">src/main.tsx</div>
  <div style="flex:1"></div>
  <!-- actions contextuelles à droite, ex. vue code : -->
  <button class="lgb lgb-sm"><span class="ic" data-ic="git" data-size="11"></span> Commit</button>
  <button class="lgb lgb-sm"><span class="ic" data-ic="sparkle" data-size="11"></span> Ask Shugu</button>
</div>
<div class="content-body">…</div>
```

Titres par vue (réels) : code → « Editor » / chemin du fichier · git → « Source Control » ·
image → « Image Studio » / `flux.1 · sdxl · lcm-fast` · studio → « Studio » / `inspiration · génération · aperçu live` ·
agents → « Agents » / `N running · M total` · gallery → « Gallery » / `N generations` ·
settings → « Settings » / section · profile → « Profile » / `account & personal info` ·
connections → « Connections » / `API keys & external tools`.

## Boutons & atomes réutilisables

- Bouton glass : `class="lgb"` (+ `lgb-sm` petit, `lgb-primary` accent, `danger` rouge).
- Raccourci clavier : `<span class="kbd">⌘K</span>`.
- Accent texte : `<span class="acc">…</span>`.
- Loader : `<div class="loading"><div class="ring"></div></div>`.

## Icônes

`<span class="ic" data-ic="NOM" data-size="14"></span>` → hydraté en SVG par `assets/icons.js`.
Noms dispo : chat, code, image, folder, term, agent, gallery, gear, plus, send, search, bell,
x, down, sparkle, attach, mic, camera, speaker, speaker-off, play, pause, stop, copy, download,
git, branch, commit, merge, pull, push, stash, revert, diff, file, folderTree, thumbs, history,
shield, palette, check, chevron-left, chevron-right, list.

## Palette (rappel — déjà dans le CSS via variables)

surfaces sombres `#0d0d18 → #242434` · texte `--on-surface #ece8f5` / muted `#6e6a89` ·
accents `--primary #e08efe` (mauve), `--secondary #fd6c9c` (rose), `--tertiary #81ecff` (cyan) ·
succès `#8aefc7` · warn `#ffcf6b` · danger `#ff6a8a` · rayons `--r-sm..--r-2xl` ·
polices : display = Plus Jakarta Sans, body = Inter, mono = JetBrains Mono.

## Livrables

- `pages/*.html` : un écran plein (avec le shell) par fichier.
- `overlays/*.html` : modales/palettes/menus, présentées au-dessus d'un shell atténué.
- Ne PAS inliner le CSS ni les icônes : on `<link>` / `<script src>` les assets partagés
  (un `bundle.mjs` produira les versions autonomes pour upload Claude Design).

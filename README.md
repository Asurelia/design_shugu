# Shugu Forge — extraction UI/UX pour Claude Design

Toute l'interface réelle de l'app (React/TSX + Tauri, design **Celestial Veil + Liquid Glass**)
reconstruite en **HTML statique éditable**, fidèle au pixel près au vrai CSS de l'app, pour
travailler dessus dans Claude Design.

## Ce qu'il y a dedans

```
_design_extracted/
├─ index.html              ← LANCEUR : galerie de vignettes vivantes de tous les écrans
├─ CONVENTIONS.md          ← spec de reconstruction (gabarit, shell, icônes, règles)
├─ bundle.mjs              ← génère les versions 100 % autonomes (node bundle.mjs)
├─ assets/
│  ├─ celestial-veil.css   ← LE vrai CSS de l'app (concat. des 9 feuilles src/styles/*.css)
│  └─ icons.js             ← set d'icônes (extrait 1:1 du composant Icon) → hydrate [data-ic]
├─ pages/                  ← 16 écrans pleins (avec le shell : titlebar + rail + side + content)
│  ├─ chat.html            ← page CANONIQUE (cockpit / conversation agent)
│  ├─ code.html  git.html  image.html  gallery.html  agents.html  mascot.html
│  ├─ studio-create.html  studio-projects.html  studio-brand.html  studio-inspiration.html
│  └─ settings.html  settings-models.html  settings-mascot.html  profile.html  connections.html
├─ overlays/               ← 19 modales / palettes / menus (au-dessus d'un shell atténué)
│  ├─ command-palette  quick-open  find-in-files  recent-workspaces  context-menu  lsp-context-menu
│  ├─ inline-ai-edit  tweaks-panel  account-dropdown  model-picker  onboarding  toast
│  └─ git-commit  git-conflict  git-log  git-stash  git-remote  git-branch-switcher  review-dialog
└─ _bundled/              ← (généré) mêmes fichiers, CSS + icônes INLINÉS = autonomes
```

## Voir tout en local

Un petit serveur statique (les pages chargent un CSS partagé en chemin relatif) :

```bash
cd _design_extracted
python -m http.server 4321
# puis ouvre http://localhost:4321/index.html
```

`index.html` montre chaque écran en vignette vivante (iframe). Clique pour ouvrir en plein.

## Uploader dans Claude Design

Deux options :

1. **Version éditable « propre » (recommandé pour itérer)** — uploade les fichiers de `pages/`
   et `overlays/` **avec** `assets/celestial-veil.css` et `assets/icons.js`. Un seul CSS partagé :
   change un token une fois, tous les écrans suivent.
2. **Version 100 % autonome (1 fichier = 1 écran)** — lance `node bundle.mjs`, puis uploade les
   fichiers de `_bundled/`. Chaque `.html` embarque tout (sauf les Google Fonts via CDN). Pratique
   si Claude Design préfère des fichiers isolés.

## Comment c'est construit (fidélité)

- **On ne réinvente pas le style.** Chaque écran réutilise les **vraies classes CSS** de l'app
  (lues dans `src/styles/*.css`) et reproduit la **structure DOM réelle** lue dans les `.tsx`.
- **Icônes** : `<span class="ic" data-ic="send"></span>` → SVG inline (mêmes tracés que le
  composant `Icon`). 44 icônes.
- **Classes `xtr-*`** : certains composants de l'app (dialogues git, AgentsPanel, Tweaks, CodeMirror)
  sont rendus en **styles inline JS** ou en **DOM dynamique** (pas de classes CSS stables). Là, et
  seulement là, les valeurs ont été traduites en classes `xtr-*` définies dans un `<style>` local au
  fichier — préfixe `xtr-` = « reconstruit, pas une classe d'origine ».
- **Contenu** : réaliste, en français (l'app est francophone), basé sur de vrais noms du projet.

### Limites connues
- `pages/mascot.html` référence le vrai PNG chibi (`../../public/assets/chibi/…`) avec un dégradé de
  repli si l'image n'est pas servie. Dans `_bundled/`, ce PNG reste externe.
- L'éditeur de `code.html` simule CodeMirror (numéros de ligne + coloration) avec les **couleurs
  exactes** du thème de l'app, mais ce n'est pas l'éditeur live.
- Les écrans sont des **instantanés statiques** : pas d'interactivité (sauf l'hydratation d'icônes).

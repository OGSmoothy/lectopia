# 📚 Lectopia

Ta bibliothèque personnelle (livres, romans, mangas, BD) en **PWA mobile-first** : 100 % locale, sans serveur ni compte, installable sur l'écran d'accueil et utilisable hors-ligne.

## Fonctionnalités
- **Ajout rapide** : recherche (titre, auteur, ISBN) ou scan du code-barres, avec **mode librairie** (« je l'ai déjà ? » en un coup d'œil) et **ajout en rafale**
- **Doublons intelligents** : ISBN, titre + tome, et détection des éditions « proches »
- **Collection** : étagères/tags, sélection multiple (appui long), vues grille / liste / **étagère visuelle** / séries, prix et budget
- **Séries & tomes manquants** : tomes manquants cliquables → wishlist, recherche du tome suivant, « du même auteur »
- **Lecture** : statuts, progression, **sessions chronométrées**, notes, citations, prêts avec rappel
- **Gamification** : XP & niveaux, série + semaine, missions hebdo, **défis du mois**, 19 badges, objectifs annuel et quotidien
- **Stats** : livres par mois (par année), temps de lecture, pages/heure, budget, répartition, auteurs
- **Bilan annuel** partageable en image
- **Fiabilité** : bouton retour du téléphone, « Annuler » après chaque suppression/ajout, points de restauration automatiques, stockage persistant
- **Données** : sauvegarde/restauration JSON, export CSV, **import CSV (Goodreads inclus)**
- **Confort** : thème sombre/clair/auto, taille du texte, contraste renforcé

## Mise en ligne (GitHub Pages)
1. Pousse ce dossier à la racine de la branche `main` d'un dépôt GitHub
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**
3. L'app est en ligne sur `https://<ton-pseudo>.github.io/<nom-du-depot>/`

## Installation sur téléphone
- **Android (Chrome)** : ouvre l'URL → menu ⋮ → *Installer l'application*
- **iPhone (Safari)** : ouvre l'URL → Partager ⬆︎ → *Sur l'écran d'accueil*

## Notes techniques
- Aucune étape de build : `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`
- Données stockées dans le `localStorage` de l'appareil → pense à la **sauvegarde JSON** (Réglages) avant de changer de téléphone
- Le scan utilise l'API `BarcodeDetector` (Chrome Android) ; sur iPhone, la bibliothèque ZXing est chargée à la volée
- Pour tester en local : `python3 -m http.server 8000` puis ouvre `http://localhost:8000`

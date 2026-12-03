# 📚 Lectopia

Ta bibliothèque personnelle (livres, romans, mangas, BD) en **PWA mobile-first** : 100 % locale, sans serveur ni compte, installable sur l'écran d'accueil et utilisable hors-ligne.

## Fonctionnalités
- **Ajout rapide** : recherche par titre/auteur/ISBN (Google Books, repli Open Library) ou **scan du code-barres** avec la caméra
- **« Je l'ai déjà ? »** : détection des doublons (ISBN ou titre + tome) au scan, en librairie
- **Séries & tomes manquants** : vue par série, tomes manquants en pointillés → un tap pour les mettre en wishlist
- **Suivi de lecture** : statut (à lire / en cours / lu), progression en pages, note ★, notes perso, citations, prêts
- **Wishlist** séparée de la collection
- **Gamification** : XP & niveaux, série de jours, missions hebdo, 13 badges, objectif annuel
- **Statistiques** : livres terminés par mois, répartition, auteurs favoris, note moyenne
- **Sauvegarde / restauration** JSON, export CSV, thème sombre / clair / auto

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

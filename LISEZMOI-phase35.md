# Phase 35 — Éditeur d'articles façon WordPress (Gutenberg)

À téléverser (remplacer) : `app/components/BlockEditor.js` + `app/components/phase35.css`. Aucun SQL. Vos anciens articles restent identiques.

- Cliquez dans l'espace entre deux blocs : un **+** apparaît. Touchez-le : panneau **« Ajouter un bloc »** (recherche, Paragraphe, Image, Intertitre, Liste, Lien, Citation, « Tout parcourir » = + Sous-titre, Vidéo YouTube, Séparateur).
- Dans un paragraphe vide : bouton **+** à droite, ou tapez **/**. Le paragraphe vide est transformé en bloc choisi.
- Le bloc s'insère exactement là où vous avez cliqué, et le curseur est dedans.
- Texte « à plat » comme dans WordPress ; une barre d'outils apparaît sur le bloc sélectionné : type, gras / italique / lien, monter, descendre, dupliquer, supprimer.
- Entrée = nouveau paragraphe juste dessous (Maj+Entrée = retour à la ligne). Retour arrière dans un bloc vide = le supprime.
- Bouton « Ajouter un bloc » toujours visible en haut (insère sous le bloc sélectionné) + Aperçu.

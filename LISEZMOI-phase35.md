# Phase 35 — Éditeur d'articles « façon WordPress »

Remplace `app/components/BlockEditor.js` (mêmes données, mêmes types de blocs : rien à changer ailleurs, vos anciens articles restent intacts).

- Un bouton **+** entre chaque bloc (et tout en haut / tout en bas) : on insère paragraphe, intertitre, sous-titre, image, citation, liste, lien, vidéo YouTube ou séparateur exactement à cet endroit.
- La barre du haut reste visible pendant le défilement et insère **sous le bloc où vous êtes** (elle indique lequel).
- Le nouveau bloc est ouvert et le curseur est dedans tout de suite.
- **Entrée** dans un paragraphe ou un intertitre : le texte est coupé au curseur et un nouveau paragraphe s'ouvre dessous (Maj+Entrée = retour à la ligne). **Retour arrière** dans un bloc vide : le supprime.
- Sur chaque bloc : monter, descendre, **dupliquer**, supprimer, et **changer le type** (paragraphe ⇄ intertitre ⇄ sous-titre ⇄ citation ⇄ liste) sans perdre le texte.
- Gras (Ctrl+B), italique (Ctrl+I), lien (Ctrl+K) dans les paragraphes ; zones de texte qui s'agrandissent toutes seules.

À téléverser : `app/components/BlockEditor.js` et `app/components/phase35.css`. Aucun SQL.

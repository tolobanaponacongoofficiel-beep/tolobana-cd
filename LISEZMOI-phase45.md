# Phase 45 — Harmonisation générale du site

À téléverser (aucun SQL) :
- app/components/phase45.css  (nouveau)
- app/layout.js               (ajoute l'import de phase45.css, après phase34.css)
- app/components/dashboard.css (corrigé : boutons lisibles en mode sombre, lignes « À valider »)

Ce que ça corrige sur tout le site
1. Titres de page (Services, Météo, Taux, Agenda, Recherche, Sondages…) : même style que l'accueil, sans barre rouge ni majuscules.
2. Pages « À propos », « Annoncer », « Charte »… : titres de section invisibles en mode sombre, maintenant lisibles.
3. Filtres en pastilles (villes météo, catégories agenda, compétitions sport, onglets) : un seul style, actif en bleu.
4. Bandeau Sport / Direct Foot : bleu comme le reste du site (plus de vert/or).
5. Boutons : même arrondi et mêmes couleurs partout, contraste corrigé en mode sombre.
6. Formulaires : champs arrondis, fond doux, anneau bleu au focus.
7. En continu / Les plus lus : police et couleurs alignées.
8. Accueil : listes d'articles en 2 colonnes sur ordinateur ; sur mobile, la 1re carte reste grande et les suivantes deviennent des lignes compactes (page beaucoup plus courte). Colonne « Les plus lus » fixe au défilement.
9. Espace rédaction : boutons des stories qui ne débordent plus.

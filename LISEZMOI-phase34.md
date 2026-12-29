# Phase 34 — Habillage « AXE média » (garde l'identité Tolobana)

Police Schibsted Grotesk, fond blanc / bleu nuit, bleu sobre (#0f4c9c) à la place du jaune.

- En-tête épuré : logo, recherche, interrupteur clair/sombre. Les services sont dans le bouton « Plus » du menu ; « Mon espace » est retiré (accès par le pied de page).
- Accueil : puces de mots-clés du moment, titre de la une surligné en jaune, panneau gris « En continu » (heures sur fond jaune, trait jaune).
- Article : fil d'Ariane, liseré de couleur selon la rubrique, étiquette de rubrique colorée, mots-clés en puces, grand titre, chapeau gris.
- Bandeau rouge « URGENT » (dernier article « Dernière minute » de moins de 48 h), fermable.
- Mobile : barre du bas (La Une · 2 premières rubriques · Menu) avec tiroir « Menu » (rubriques + services).
- Pied de page noir : logo, WhatsApp, alertes, 4 colonnes aux titres jaunes. Le bouton « Mode léger » du pied de page (revenu avec la phase 32) est retiré.

## À téléverser sur GitHub (dossiers `app` et `lib`)
app/layout.js · app/page.js · app/article/[slug]/page.js · app/components/phase34.css, MobileTabs.js, UrgentBar.js · lib/axe.js

Aucun SQL. Dépend des phases 32 et 33 déjà en ligne.
Le bandeau URGENT utilise les articles cochés « Dernière minute » (is_breaking).

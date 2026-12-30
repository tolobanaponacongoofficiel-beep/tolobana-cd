# Phase 43 — story automatique à la publication

Téléverser : lib/autostory.js (nouveau), app/dashboard/actions.js (remplace l'ancien). Aucun SQL requis.

Pour désactiver : insert into site_settings(k,v) values('auto_story','0') on conflict (k) do update set v='0';
Pour réactiver : même requête avec '1'.

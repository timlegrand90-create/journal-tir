# Journal de tir — Google Sheets + appli « V0 & Journal »

Kit à partager : un journal de tir Google Sheets vierge, un entretien guidé par Claude pour le remplir, et une appli Chrome qui donne une V0 sûre selon la température.

## Contenu
- `PROMPT.md` : le prompt à coller dans une nouvelle conversation Claude.
- `creer_journal_vierge.gs` : le script unique, à joindre au prompt. Il crée le journal (8 onglets, formules, mises en forme, graphiques) et contient l'appli V0 & Journal (application Web Apps Script).
- `webapp/` : le code source de l'appli (`Code.gs`, `Index.html`), déjà intégré au script.

## Utilisation
Colle le contenu de `PROMPT.md` dans une conversation Claude, rien d’autre. Claude prend la main et te guide pas à pas (le script est récupéré via son lien GitHub).

## État (14/12/2026)
- Script vérifié : 852 requêtes conformes au schéma officiel de l’API Google Sheets v4, toutes dans les limites des onglets, aucune donnée personnelle. Pas encore lancé dans un vrai compte Google.
- Appli testée sur une maquette (V0 selon la température, ajout d'une série, coups aberrants signalés).
- Reste à faire : premier lancement réel, puis lien « Faire une copie » d'un modèle public.

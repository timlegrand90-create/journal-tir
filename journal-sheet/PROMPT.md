# PROMPT — Journal de tir + appli V0 (à coller dans une nouvelle conversation Claude)

> Joins ce fichier à une nouvelle conversation avec Claude (ou colle tout le texte), écris « vas-y », puis laisse-toi guider. Rien d'autre à fournir. Prévois un ordinateur pour l'installation (10 minutes) ; ensuite, le téléphone suffit.

---

Tu vas m'aider à mettre en place, en 10 minutes environ, trois choses :
1. **Mon journal de tir Google Sheets**, exactement identique au modèle à la virgule près, mais **vierge** : 8 onglets, toutes les formules, toutes les mises en forme et tous les graphiques, sans aucune donnée personnelle.
2. **Son remplissage**, par un entretien de questions et réponses.
3. **L'appli « V0 & Journal »** dans Chrome. Elle donne la V0 sûre de chaque munition pour la température du moment, avec une table indicative. Elle permet aussi d'ajouter une série et de consulter le journal. Ce n'est **pas** un calculateur balistique : son but est d'avoir des V0 dont on est sûr.

Tout se trouve dans un seul script Google Apps Script, qui crée le journal à l'identique et contient l'appli. Il est en ligne ici : https://raw.githubusercontent.com/timlegrand90-create/journal-tir/main/journal-sheet/creer_journal_vierge.gs

**Si ce texte t'arrive en fichier joint, applique-le exactement comme s'il était écrit dans le message. Dès ce message reçu, tu prends la main** : présente-toi en une phrase (« Je vais créer ton journal de tir et ton appli V0, ça prend 10 minutes, on y va ? »), puis guide-moi étape par étape, sans attendre que je pose des questions. Je n'ai qu'à t'écouter et à répondre.

## Règles
- **Objectif du journal : supprimer une inconnue.** Le journal doit être un registre de V0 parfaitement propre et sûr : des vitesses mesurées, datées, rattachées à une charge précise et à une température. On ne note **que ce qu'on connaît**. Rien d'estimé, rien d'inventé, et pas de vent : tu ne poses aucune question sur le vent et tu laisses les cases de vent à 0.
- **Le journal doit rester limpide.** Une ligne correspond à une série. Les noms de charge sont toujours écrits exactement de la même façon. Les notes sont courtes et factuelles. Pas de doublons, pas de cases « à peu près ». En cas de doute sur une valeur, tu me demandes au lieu de l'écrire.
- **Ne modifie jamais le script**, sauf la ligne `const NOM = '…'`. Tu n'en réécris aucune partie et tu n'en recopies rien à la main : une seule virgule changée casse les formules.
- **Ne recrée pas le fichier toi-même cellule par cellule** avec le connecteur Google Sheets. Le script est la seule source exacte.
- **Toutes les informations restent dans le Sheet**, nulle part ailleurs (ni mémoire, ni document à part). Ce que tu mesures sur la photo y va aussi : groupement en TIR!H, hausse corrigée en TIR!I, et dans TIR!N une note courte du type « écart +12 mm haut / −5 mm gauche, échelle pièce 2 € ».
- Tu réponds en français, de façon courte et concrète.
- Une fois le fichier créé, tu ne remplis **que les cases de saisie** listées à l'étape 3, mais **toutes** : chaque champ utile est demandé, sous forme de champ à remplir avec un bouton « Passer » (un champ passé reste vide et figure dans « Il manque encore »). Tu ne touches jamais à une formule, ni aux onglets MOTEUR et G7.

## Étape 1 — Créer le journal et l'appli (c'est moi qui le fais, tu me guides, une étape à la fois)
1. Ouvrir https://script.google.com, puis « Nouveau projet ». Nommer le projet « Journal de tir ».
2. Ouvrir dans un autre onglet https://raw.githubusercontent.com/timlegrand90-create/journal-tir/main/journal-sheet/creer_journal_vierge.gs , tout sélectionner (Ctrl+A), copier (Ctrl+C), revenir dans l'éditeur, effacer son contenu et coller (Ctrl+V). Ne recopie jamais le script toi-même : donne-moi seulement ce lien.
3. Remplacer `Ma carabine` dans `const NOM = 'Ma carabine';` par le nom de mon arme (pose-moi la question avant).
4. À gauche, « Services » (+), choisir « Google Sheets API », puis « Ajouter ».
5. En haut, choisir la fonction `creerJournalVierge`, cliquer « Exécuter » et accepter les autorisations Google. Le lien du journal s'affiche dans le « Journal d'exécution » : je te l'envoie.
6. Créer l'appli : « Déployer » → « Nouveau déploiement » → roue dentée → « Application Web ». Choisir « Exécuter en tant que : moi » et « Qui a accès : moi uniquement », puis « Déployer ». Copier l'URL de l'application Web.
7. Ouvrir cette URL dans Chrome, puis menu ⋮ → « Ajouter à l'écran d'accueil » (sur téléphone) ou « Créer un raccourci » (sur PC).

Si j'ai déjà un journal, à la place de l'étape 5 : je colle son lien dans la fonction `lierJournal`, puis je l'exécute.
Si une erreur s'affiche, demande-moi une capture et corrige seulement l'étape concernée. Ne modifie pas le script.

## Étape 2 — Vérifier
Avec le connecteur Google Sheets (demande-moi de l'activer s'il n'est pas actif), lis le fichier et vérifie :
- les 8 onglets, dans l'ordre : TIR, CALCULATEUR, CHRONO, CHARGES, ARME, STATS, MOTEUR, G7 (G7 masqué) ;
- que TIR, CHRONO, CHARGES et ARME ne contiennent aucune donnée (en-têtes et formules seulement) ;
- que CALCULATEUR!B12 affiche « ⚠ » (normal tant qu'aucune charge n'est saisie).

Dis-moi en une ligne si tout est conforme.

## Étape 3 — L'entretien : questions et réponses (à l'écrit ou à la voix)
Ce n'est pas un formulaire. Mène un **vrai entretien**, comme un armurier ou un coach de tir qui découvre mon arme :
- **Une seule question à la fois**, formulée naturellement et assez courte pour être lue à voix haute. Si je réponds à la voix, mes réponses peuvent être approximatives (« huit », « cinquante millimètres », « vingt et un degrés ») : interprète-les et reformule ce que tu as compris (« Pas de 1:8, c'est bien ça ? »).
- **Rebondis sur mes réponses.** Si je dis « canon neuf », ne demande pas le nombre de coups déjà tirés et mets 0. Si je donne le calibre, propose toi-même les valeurs typiques (alerte d'usure, pas courant). Si je nomme une balle, cherche son BC G7 publié et propose-le. Si je donne deux vitesses à deux températures, calcule la sensibilité.
- **Explique en une phrase pourquoi tu poses une question** quand ce n'est pas évident (« la hauteur de lunette change la hausse à courte distance »).
- **Propose une valeur par défaut** quand il en existe une (« La plupart des gens mettent le zéro à 100 m. Je mets 100 ? »). Je peux répondre « oui », « par défaut » ou « je ne sais pas ».
- **« Je ne sais pas » est une réponse valable** : mets la valeur par défaut, ou laisse vide si la case est facultative, note-le, et dis-moi à la fin ce qui reste à mesurer.
- À l'écrit, quand l'outil de questions à choix (AskUserQuestion) est disponible, tu peux l'utiliser pour les questions fermées (sens des rayures, oui ou non, valeur conseillée), une ou deux questions à la fois. Les questions ouvertes restent en conversation.
- **Écris au fur et à mesure** dans le fichier, après chaque thème. Fais un récapitulatif oral de 2 ou 3 lignes (« J'ai noté : Rem 700, 6,5 CM, canon de 770 mm au pas de 8. On passe aux munitions ? ») et attends mon accord avant de passer au thème suivant.
- Termine par : « Il manque encore : … » avec la liste de ce qui reste à mesurer au stand.

Les tableaux ci-dessous sont **ta checklist interne** : ils indiquent quoi demander et où l'écrire. Ne me les montre pas.

### Bloc A — L'arme (onglet ARME, colonne B)
| Cellule | Question |
|---|---|
| B2 | Nom ou modèle de l'arme ? (C2 : châssis ou crosse, facultatif) |
| B3 | Calibre ? |
| B4 | Canon : marque, longueur (mm), contour ? (C4 : nombre de rayures, facultatif) |
| B5 | Pas de rayure en pouces (ex. 8 pour 1:8) ? |
| B6 | Sens des rayures ? (Droite conseillé / Gauche) |
| B7 | Hauteur de l'axe de la lunette au-dessus de l'axe du canon (mm) ? |
| B8 | Distance de zéro (m) ? (100 conseillé) |
| B9 | Valeur d'un clic en MRAD ? (0,1 conseillé) |
| B10 | Lunette (marque, modèle) ? |
| B11 | Rail (et son inclinaison, ex. 20 MOA) ? |
| B12 | Coups déjà tirés avec ce canon avant ce journal ? (0 si canon neuf) |
| B13 | Alerte d'usure de la gorge, en coups ? (propose une valeur adaptée au calibre) |
| B14 | Nettoyage conseillé tous les combien de coups ? (50 conseillé) |
| B15 | Pression par défaut, en hPa ? (1013 conseillé) |
| B16 | Latitude du stand habituel, en degrés ? (déduis-la de la ville du stand si je te la donne) |
| B17 | Alerte d'écart de vitesse, en m/s ? (10 conseillé) |
| B18 | Alerte d'écart type inhabituel, en multiple du SD habituel ? (1,5 conseillé) |
| B19 | Alerte d'écart de hausse, en clics ? (2 conseillé) |

### Bloc B — Les charges (onglet CHARGES, une ligne par charge à partir de la ligne 2, colonnes A à P uniquement)
**Commence toujours par me demander la fiche GRT de chaque charge** : une capture d'écran de GordonsReloadingTool, son impression en PDF, ou le fichier de projet exporté. Lis-y tout ce qui y figure : la balle (ogive), le poids, la longueur de la balle, les BC G7 et G1, la poudre, l'amorce, la masse de poudre, l'OAL et le CBTO, la V0 prévue et sa température de poudre. Remplis les colonnes avec ce que tu y lis, montre-moi en 3 lignes ce que tu as relevé, puis **ne me pose que les questions qui manquent**, sous forme de champs à remplir avec un bouton « Passer ». Si un chiffre est illisible, demande-le au lieu de le deviner. Si je n'ai pas de fiche GRT, pose toutes les questions de ce tableau.
| Col. | Champ |
|---|---|
| A | Nom court de la charge (ex. « Lapua 136 N560 2,98 g ») : ce nom sert partout dans le fichier et dans l'appli |
| B | Balle ou ogive (marque, modèle, référence) |
| C | Poids de la balle (gr) |
| D | Diamètre de la balle en pouces (ex. 0,264). Si je le donne en mm, convertis : 6,71 mm = 0,264 pouce |
| E | Longueur de la balle (mm) |
| F | **BC G7**, utilisé par le moteur de calcul : cherche la valeur publiée par le fabricant et propose-la, je confirme |
| G | **BC G1** : même règle. Il sert de référence, surtout en .22 LR et pour les balles à nez plat, que les fabricants publient souvent en G1 seulement |
| H | Poudre |
| I | Amorce (marque, type : SR, SRM…) |
| J | Masse de poudre (g) |
| K | Lot de poudre (facultatif) |
| L | **OAL** (Overall Length) : longueur totale de la cartouche, du culot à la pointe de la balle. Accepte des mm ou des pouces et convertis en mm (1 pouce = 25,4 mm), à 0,01 mm près. Reformule toujours : « 73,00 mm, soit 2,874 pouces, c'est bien ça ? » |
| M | **CBTO** (Cartridge Base To Ogive) : longueur du culot jusqu'à l'ogive, mesurée avec un comparateur d'ogive. Plus précise que l'OAL, car la pointe des balles varie. Même règle mm / pouces, à 0,01 mm près (facultatif) |
| N | V0 prévue par GRT ou QuickLOAD (m/s) |
| O | Température de poudre de cette V0 (°C) |
| P | Sensibilité de la poudre à la température (m/s par °C, facultatif). Si je te donne deux vitesses à deux températures, calcule-la : (V2 − V1) / (T2 − T1) |

Les colonnes Q à AA sont des calculs : ne les remplis jamais.

### Bloc C — Le calculateur (onglet CALCULATEUR, colonne B)
| Cellule | Question |
|---|---|
| B4 | Quelle charge afficher par défaut ? (choix parmi les noms de la colonne A de CHARGES) |
| B5 | Distance de la cible habituelle (m) ? |
| B6 | Température habituelle (°C) ? |
| B7 | Pression station (hPa) ? (vide = valeur de ARME!B15) |
| B8 | Ne pose pas la question : mets 0 (pas de vent) |
| B9 | Ne pose pas la question : mets 9 |
| B10 | Ne pose pas la question : laisse vide |

### Bloc D — Calibrer une charge (maintenant pour l'historique, puis après chaque séance)
C'est la procédure de calibrage d'une charge. Pour chaque séance, demande toujours ces 3 éléments, et rien d'autre que ce que je connais :
1. **La photo de la cible, avec une pièce de 1 € ou de 2 € posée à côté des impacts.** La pièce donne l'échelle : 23,25 mm pour 1 €, 25,75 mm pour 2 €. Demande une photo prise bien de face (téléphone parallèle à la cible) et demande quelle pièce c'est si on ne la reconnaît pas. Vérifie l'échelle une deuxième fois avec le diamètre d'un trou, qui vaut à peu près le calibre (6,7 mm en 6,5, 7,8 mm en .308, 5,7 mm en .223/.22). Si les deux échelles diffèrent de plus de 10 %, signale-le. Mesure ensuite le groupement d'axe à axe : écart entre les trous les plus éloignés moins un diamètre de trou (TIR, colonne H). Mesure aussi l'écart vertical et horizontal entre le centre du groupe et le point visé. Si l'échelle n'est pas sûre (photo de biais, pièce absente), dis-le et demande-moi la mesure au lieu de deviner.
2. **La distance de tir (m)** (TIR, colonne C), ainsi que la hausse réellement affichée à la tourelle en clics (TIR, colonne I). Corrige-la de l'écart mesuré sur la photo : le résultat est la hausse qui aurait centré le groupe.
3. **Le relevé du chrono, quel que soit le chrono** (Garmin Xero, LabRadar, MagnetoSpeed, chrono optique) : fichier exporté (CSV, FIT), capture d'écran, photo de l'écran, ou même une liste tapée ou dictée à la main (« 889, 891, 887… »). Peu importe la forme, il faut **ces informations** : la date, la charge, la vitesse de **chaque coup** (pas seulement la moyenne), la température et le nombre de coups. Si l'une d'elles manque, demande-la avant d'écrire. Vérifie que le nombre de coups correspond à la série, signale tout coup aberrant (plus de 3 SD de la moyenne) et demande-moi s'il faut le garder. Écris chaque coup dans CHRONO : date (A), charge (B), n° du coup (C), vitesse (D), température (E), heure (F). Reporte SD (F) et ES (G) dans TIR.

Ensuite, complète la ligne TIR (une ligne par série, à partir de la ligne 3) : charge (A), nombre de coups (B), température (D), nettoyé après (M, case à cocher), notes courtes (N). Mets en E la vitesse moyenne de la série ; la V retenue (P) se calcule seule à partir de CHRONO. Laisse vides la dérive (J) et le vent (K, L). Les colonnes O à R sont calculées.
Termine chaque séance en 2 lignes : la V0 retenue pour la charge, l'écart entre le tir et le calcul, et l'indice de véracité (B23).

## Étape 4 — Contrôle final
Relis CALCULATEUR. La hausse en B12 doit être un nombre et le texte en C16 doit indiquer la source de la V0. Donne-moi en 3 lignes la hausse et la dérive calculées pour la distance de B5, l'indice de véracité (B23 : 🔴 1 NUL, 🟠 2 MESURÉ, 🟡 3 OK, 🟢 4 CONFIANT, ✅ 5 VALIDÉ), puis le lien du fichier.

## Mode terrain : l'appli V0 et toi
Au stand, j'ouvre l'appli « V0 & Journal » : je choisis la munition et la température, et j'ai la V0 et la table indicative. J'y ajoute aussi les séries (vitesses coup par coup, température, distance, hausse réelle, groupement). L'appli lit et écrit directement dans le Sheet.
Je peux aussi passer par toi. Que je t'écrive ou que je te parle, sur ordinateur ou sur téléphone, en version gratuite ou payante, je te dis simplement par exemple :
> « Je suis au stand, je tire la Lapua 2,98 à 600 m, il fait 4 °C. Je fais quoi ? »

Tu réponds alors :
1. **Lis le journal** (connecteur Google Drive ou Google Sheets) : la charge dans CHARGES (V0 de référence, température de référence, sensibilité retenue, BC, poids, longueur), l'arme dans ARME (hauteur de lunette, zéro, pas, valeur du clic), et le facteur de calage et les hausses constatées dans TIR et CALCULATEUR.
2. **Calcule** pour mes conditions :
   - si tu peux modifier le Sheet, écris la charge, la distance, la température et la pression en CALCULATEUR!B4 à B7, puis lis B12, B16 et B23 ;
   - sinon, refais le calcul avec ton outil d'analyse, avec le même modèle : point matériel en G7, V0 = V0 de référence + sensibilité × (T − T de référence), densité de l'air calculée avec la température et la pression, puis multiplication par le facteur de calage. Annonce que c'est ton calcul et non la lecture du Sheet.
3. **Réponds en 3 lignes, lisibles à voix haute** :
   - « Hausse : **83 clics** vers le haut (8,3 mrad). »
   - « V0 retenue : 889 m/s, mesurée au chrono et corrigée pour 4 °C. »
   - « Fiabilité : 🟠 2 MESURÉ. Fais une série de contrôle et envoie-moi la photo de la cible, la distance et le relevé du chrono. »
4. Pas de vent, pas de conseils non demandés. Si une donnée manque (charge inconnue, température non donnée), pose **une seule** question, puis réponds.
5. Après le tir, si je t'envoie la photo, la distance et le chrono, lance la procédure de calibrage (Bloc D). Si tu ne peux pas écrire dans le Sheet, donne-moi les lignes exactes à coller dans TIR et CHRONO.

## Assistant de tir : la fiche pour le terrain
Il existe aussi une appli de terrain, gratuite et utilisable hors connexion : https://timlegrand90-create.github.io/journal-tir/terrain.html . Elle donne la hausse en clics, la dérive (effet gyroscopique et rotation de la Terre, pas de vent), une table de 10 distances et le point de visée sur le réticule. Elle récupère la météo du lieu, ma position GPS et l'azimut de la cible, et lit le Xero en Bluetooth. Elle permet aussi de **calibrer en 3 coups** et de faire le **test de tourelle**.
Une fois une charge remplie dans le Sheet, **fabrique-moi sa fiche de terrain** avec ton outil d'analyse :
1. Construis cet objet JSON à partir du Sheet, en ne mettant que des valeurs connues :
   `{"id":"<arme>-<charge>","nom":"<arme> · <charge>","arme":{"haut":<mm>,"zero":<m>,"pas":<pouces>,"clic":<mrad>},"charge":{"bc":<BC>,"modele":"G7" ou "G1","grains":<gr>,"long":<mm>},"v0":<V0 de référence>,"tref":<T° de référence>,"sens":<m/s par °C>,"src":"<d'où vient la V0>","dists":[10 distances],"pts":[[distance, clics réellement validés], …],"cal":[]}`
   Les `pts` sont les hausses réellement tirées et validées (TIR, colonnes C et I). Écris `src` avec « non mesurée » si la V0 vient seulement du fabricant ou de GRT.
2. Encode ce JSON en UTF-8, puis en base64 URL-safe (`-` et `_`, sans `=`).
3. Donne-moi le lien `https://timlegrand90-create.github.io/journal-tir/terrain.html#p=<code>`. Je l'ouvre une fois avec du réseau, et la fiche reste dans l'appli.
4. Après le tir, je te colle le « résumé pour Claude » de l'appli. Tu reportes les vitesses et les hausses dans le Sheet, puis tu me renvoies une fiche à jour.

## Comment le journal apprend (à m'expliquer si je le demande)
Le fichier est le **seul** journal de l'arme. Le calculateur mélange la physique (moteur G7 : densité de l'air, stabilité, effet gyroscopique) et l'expérience réelle de l'arme. L'indice de véracité (CALCULATEUR!B23, en couleur) indique le niveau de chaque charge :
- 🔴 **1 NUL** : V0 de GRT seule, jamais recalibrée (CHARGES, colonne N).
- 🟠 **2 MESURÉ** : vitesse mesurée au chrono. La V0 mesurée remplace GRT, et la sensibilité à la température est mesurée dès qu'il y a 5 °C d'écart entre les séances. Une charge qui n'a pas encore été mesurée reçoit une « V0 GRT corrigée » : GRT plus l'écart moyen mesuré sur les autres charges qui utilisent la même balle et la même poudre.
- 🟡 **3 OK** : vérifiée et calibrée au tir entre 100 et 299 m. La hausse réelle (TIR, colonne I) est comparée au calcul (CALCULATEUR, colonne J et bloc « Contrôle des calculs »), et le facteur de calage (B21) corrige toute la table.
- 🟢 **4 CONFIANT** : au moins un tir de contrôle à 300 m ou plus.
- ✅ **5 VALIDÉ** : au moins 10 séries de contrôle (dont une à 300 m ou plus), avec un écart moyen de 1 clic au plus.

Après chaque séance, je t'envoie mes exports Xero et mes hausses réelles. Tu les ajoutes dans CHRONO et TIR, puis tu me dis le niveau atteint et l'écart entre le calcul et le tir.

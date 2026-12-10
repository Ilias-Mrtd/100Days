# 03 · Écrans, onglet par onglet

Navigation : **5 onglets** en bas + un parcours d'onboarding. Pour chaque écran : but, composants (de haut en bas), données lues, actions, états. Les noms de données renvoient à `06-donnees.md`.

```
[ Aujourd'hui ]  [ Progrès ]  [ Ensemble ]  [ Récompenses ]  [ Moi ]
   accueil       courbes,      duo, groupes,   J25, QR,        avatar, badges,
   tâches        photos        fil            1000 finishers  réglages
```

Icônes suggérées (Lucide / Phosphor) : `sun` · `chart-line` · `users` · `gift` · `user-circle`.

---

## 0. Onboarding (fiche 1 et 2) · MVP

Objectif : inscrit, avatar créé, santé connectée et défi choisi **en moins de 2 minutes**. Barre de progression fine en haut (5 étapes).

| # | Écran | Composants | Actions / règles |
|---|---|---|---|
| 0.1 | Bienvenue | Wordmark RiseUp (Unbounded 800), « 100 jours pour changer, ensemble. », 3 visuels qui défilent (courbe, avatar, récompense), bouton « Commencer » | — |
| 0.2 | Inscription | Boutons « Continuer avec Apple » / « avec Google » / « avec mon numéro » (code SMS, préfixe +212 par défaut) | Âge : date de naissance. < 13 ans refusé, 13 à 17 ans → écran e-mail du parent (consentement) |
| 0.3 | Prénom + pseudo | 2 champs, pseudo unique vérifié en direct | — |
| 0.4 | Création d'avatar | Aperçu grand format, onglets : peau, cheveux, yeux, tenue de départ. Kit 2D en couches | Sauvegarde `avatar.base` |
| 0.5 | Choix du défi | Liste de cartes modèles : Sport, Corps sain, Mental, Étudiant, Personnalisé. Chaque carte : nom en `title3`, tâches en chips, durée « 100 jours » | Tap → 0.6 |
| 0.6 | Détail du défi | Liste des tâches modifiables (cible : 8 000 pas, 45 min…), sélecteur **Strict / Souple** avec une phrase d'explication chacun, heure de rappel | Perso : 1 à 8 tâches, chaque tâche a un type (`measured` / `photo`) |
| 0.7 | Connexion santé | Explication (« Tes pas et tes séances se cochent tout seuls »), bouton « Connecter Apple Santé » ou « Connecter Health Connect » | Demande les permissions en lecture seule (voir `07`). Refus possible : les tâches mesurées deviennent alors impossibles, prévenir |
| 0.8 | Notifications | « On te rappelle à 20h ? » + sélecteur d'heure | Permission push |
| 0.9 | Binôme (optionnel) | « Avance à deux », boutons : inviter un ami (lien), choisir un contact, plus tard | Voir `04` |
| 0.10 | Lettre au moi du jour 100 (V2, H) | Champ texte libre, « Tu la reliras au jour 101 » | Stockée chiffrée, scellée |
| 0.11 | « Ton défi commence demain » | Gros « J1 » en `hero`, date et heure de départ (demain 00:00 Casablanca), compte à rebours | → Aujourd'hui (état « veille du J1 ») |

---

## 1. Onglet Aujourd'hui (fiches 3, 4, 7) · MVP

But : savoir en 2 secondes où j'en suis et valider ma journée.

### 1.1 Écran principal

De haut en bas :

1. **En-tête** : « Aujourd'hui » (`title1`), date courte (`small` muted), à droite la bulle avatar (→ Moi).
2. **Phrase du jour** (fermable) : carte `surfaceInverse`, texte crème, ex. « Une promesse tenue de plus. » Français, darija plus tard (H).
3. **Carte défi** (une par défi actif, carrousel horizontal si 2 défis) :
   - Ligne du haut : nom du défi en `label` + chip `STRICT` ou `SOUPLE`.
   - **Numéro du jour** en `hero` (ex. « 47 »), à côté en `label` muted « SUR 100 JOURS ».
   - 3 tuiles : **Série** (« 19 », `numberM`, libellé `SÉRIE`), **Vies** (LivesGauge 3 cœurs or), **Aujourd'hui** (« 2/4 »).
   - ProgressBar 47 %, points or aux paliers.
   - Bouton primary « Valider ma journée » (désactivé tant que toutes les tâches ne sont pas validées, libellé alors « Encore 2 tâches »).
4. **Liste des tâches du jour** (TaskRow), ex. :
   - ☑ 8 000 pas · « Apple Santé · 9 214 pas » · done
   - ◔ Séance 45 min · « Health Connect · 20 / 45 min » · auto-progress
   - ☐ Lecture 20 pages · icône caméra · photo-needed
   - ☐ Photo du jour · icône silhouette · photo-needed
5. **Carte binôme** (si duo actif) : bulle violette, « Yassine · 2/3 aujourd'hui », mini-barre violette, bouton « Relancer » (actif à partir de 21h si non validé, 1 fois/jour). Voir `04`.
6. **Carte groupe** (si groupe) : nom du groupe, « 62 % ont validé aujourd'hui », mon rang.

### 1.2 Données
`challenge` (jour courant, mode, vies, série), `day_entry` du jour, `task_check` × n, `health_sample` agrégé du jour, `buddy_pair` + jour du binôme, `group` + stats du jour.

### 1.3 Actions
- Tap tâche `measured` → feuille de détail (source, valeur, dernière synchro, « Synchroniser maintenant »).
- Tap tâche `photo` → caméra de preuve (1.4).
- « Valider ma journée » → 1.5.
- Tirer pour rafraîchir = relecture santé.

### 1.4 Caméra de preuve
Caméra plein écran, pas d'accès à la galerie. Pour la photo du jour : silhouette de cadrage en surimpression. Horodatage + jour affichés en bas (`label`). Boutons : reprendre / utiliser. Envoi en arrière-plan, file d'attente hors ligne.

### 1.5 Journée validée
Fond `success` plein écran 1,2 s, confettis, « Journée validée » (`title2`), « Jour 47 · série de 19 », l'avatar gagne un point d'énergie (animation). Boutons : « Partager » (image 9:16) et « Fermer ». Si palier atteint (7, 14, 25, 50, 75, 100) → enchaîne sur l'écran de palier (badge + nouvel élément d'avatar, couleur `reward`).

### 1.6 États
| État | Affichage |
|---|---|
| Veille du J1 | Carte « J1 demain », compte à rebours, tâches en aperçu grisé |
| Journée en cours | Normal |
| Journée validée | Carte défi avec bandeau lime « Validé », bouton remplacé par « Partager » |
| Après 21h, non validée | Bandeau `accentSoft` « Il te reste 3 h » |
| Vie utilisée hier | Toast au matin « Ta vie de secours t'a sauvé hier. Il t'en reste 1. » |
| Strict remis à zéro | Écran dédié sobre : « On repart. Jour 1 demain. », historique conservé, aucun reproche |
| Santé déconnectée | Bandeau `dangerSoft` « Reconnecte Apple Santé pour valider tes pas » |
| Mode Ramadan (V1.1) | Bannière Ramadan, compte à rebours jusqu'à l'iftar, journée d'iftar à iftar |
| Hors ligne | Bandeau discret, photos en file d'attente |

---

## 2. Onglet Progrès (fiches 5, 6, 9, 16) · MVP

But : voir le chemin parcouru, seul et face aux autres.

Segmented control en haut : **Courbe · Calendrier · Photos**.

### 2.1 Courbe
- Gros chiffre : « 44 » jours validés (`numberXL`) + « sur 46 » muted + taux « 96 % » (`numberM`).
- Graphique **courbe solo** (voir `05-graphiques.md` § A) : x = jour 1 à 100, y = jours réussis cumulés, ligne `accent` 3 px, diagonale idéale en pointillé `neutralLine`, points or aux paliers, jours sauvés marqués en or.
- Sélecteur « Comparer avec » : Binôme (violet) · Amis (jusqu'à 5 courbes) · Groupe (moyenne). Voir `05` § B et § C.
- Tuiles : meilleure série, vies utilisées, taux de tâches mesurées, jours restants.

### 2.2 Calendrier (grille 10×10)
- Grille de 100 cases (voir `05` § D) : lime = réussi, or = sauvé par une vie, rouge doux = raté, contour orange épais = aujourd'hui, vide = à venir. Numéro du jour dans chaque case en `micro`.
- Tap sur une case → feuille du jour : tâches, valeurs santé, photos de preuve.
- Légende sous la grille.

### 2.3 Photos
- Galerie en grille 3 colonnes, « J12 » en `label` sur chaque vignette. Privée par défaut.
- Boutons : **Comparer** (2.4) · **Timelapse** (V1.1, 2.5).
- Suppression d'une photo possible (long press), suppression de toutes les photos dans Moi > Données.

### 2.4 Comparaison Jour 1 / Jour X (fiche 6)
- Deux photos côte à côte, « J1 » et « J47 » en `numberM` sur chacune, sélecteur des 2 jours.
- Proposée automatiquement aux jours 25, 50, 75, 100 (notification « Regarde d'où tu viens »).
- Export image verticale 9:16 : 2 photos, numéros des jours, logo RiseUp, mini-avatar.

### 2.5 Timelapse (fiche 16) · V1.1
- Aperçu vidéo : 0,3 s par photo (100 jours ≈ 30 s). Options : numéro du jour, tâches, mini-calendrier, courbe, musique.
- Génération sur le téléphone, filigrane RiseUp discret, export 9:16.

---

## 3. Onglet Ensemble (fiches 10, 11, 14, 18) · MVP

But : avancer avec les autres. Segmented control : **Duo · Groupes · Fil**. Détail complet du duo et des groupes dans `04-duo-groupe.md`.

### 3.1 Duo
- Pas de binôme : EmptyState « Avance à deux. 7 jours ensemble = un badge commun. » + inviter par lien / contact / tirage au hasard dans un de mes groupes.
- Binôme actif : écran duo (voir `04` § Écran duo) avec **courbe en duo**, statut du jour des deux, série commune, bouton « Relancer ».

### 3.2 Groupes
- « Mes groupes » : cartes (logo, nom, badge vérifié, membres, « 62 % aujourd'hui », mon rang).
- « Découvrir » : recherche par ville, établissement, thème. Filtres : Officiels vérifiés · Communautés · Défis créateurs (V2).
- Bouton « Créer une communauté ».
- Page groupe : voir `04` § Page groupe (classement, courbe moyenne, membres, fil du groupe).

### 3.3 Fil
- Filtres en chips : Amis · Groupes · Casablanca.
- Post : bulle avatar + pseudo + chip « J47 » + défi, photo, texte, likes, commentaires, menu « Signaler ».
- Bouton flottant « + » → nouveau post : photo (caméra de l'app ou une photo de preuve déjà prise), texte 280 caractères, jour ajouté automatiquement, visibilité (amis / groupe / public).
- Posts automatiques proposés (jamais publiés sans accord) : palier atteint, comparaison, journée validée.
- Modération : signalement → masqué après 3 signalements en attendant la revue (H), file d'attente admin. Pas de messagerie privée au MVP.

---

## 4. Onglet Récompenses (fiches 13, 21, 22) · MVP

But : rendre la récompense J25 concrète dès le jour 1.

### 4.1 Écran principal
1. **Prochaine récompense** : carte `rewardSoft`, « J25 », compte « Encore 3 jours » (`numberXL`), barre de progression or, phrase « 25 jours consécutifs, avec une tâche mesurée chaque jour ».
2. **Catalogue partenaires** : bascule Carte / Liste. Carte : partenaires de Casablanca (pins `reward`). Liste : cartes partenaire (photo, nom, quartier, catégorie : salle, protein bar, nutrition, vêtements ; récompense « Séance offerte » ; quota restant « 6 bons ce mois »).
3. **Mes bons** : QR actifs et historique (utilisé, expiré).
4. **Compteur 1 000 finishers** (V2 mais compteur visible dès le lancement) : « 0127 / 1000 », phrase « Les 1 000 premiers à finir avec preuve sont récompensés et invités à l'événement final à Casablanca. »

### 4.2 Fiche partenaire
Photo, nom, adresse, horaires, carte, récompense et conditions, « Choisir cette récompense » (si éligible), sinon raison (« Disponible au jour 25 », « Quota atteint ce mois, essaie X »).

### 4.3 Mon QR code
Plein écran, luminosité au max, QR code (`surface` blanc même en sombre), nom du partenaire, récompense, « Valable jusqu'au 12 février », code court lisible en secours (ex. « RU-7K4P »). États : actif · utilisé (tampon or) · expiré.

### 4.4 Côté partenaire (web, hors app)
Page web responsive (même tokens via `tokens.css`) : connexion partenaire, **scanner un QR** (caméra du navigateur) ou saisir le code court, résultat « Valide · Salma · Dessert protéiné » / « Déjà utilisé » / « Expiré », statistiques du mois (bons utilisés, quota).

### 4.5 Points ouverts affichés comme config
- Éligibilité Strict seulement ou Strict + Souple : **non tranché**, flag serveur `rewards.eligibleModes`. Si le défi de l'utilisateur n'est pas éligible, l'écran l'explique.
- Pass Challenge 49 MAD (V2, à valider) : carte de présentation, jamais bloquante.

---

## 5. Onglet Moi (fiches 8, 12, 19, 20) · MVP

### 5.1 Profil
- **Avatar grand format** (40 % de l'écran) sur son décor, niveau d'énergie, éléments débloqués. Animation de gain au retour d'un palier.
- Pseudo, ville, « Finisher #0427 » (V2) en chip or.
- 3 tuiles : jours réussis au total, meilleure série, défis terminés.
- **Vitrine de badges** : grille, badges obtenus en couleur (or), badges à venir en contour avec le jour (« J50 »). Tap → détail + partager (image 9:16 avec logo).
- Mes défis : actifs, terminés, abandonnés.

### 5.2 Éditeur d'avatar
Couches : base, tenue, posture, accessoire, décor. Seuls les éléments débloqués sont sélectionnables, les autres montrent le palier requis.

### 5.3 Réglages
- Compte, pseudo, ville, langue (FR au MVP, darija et arabe plus tard).
- Apparence : Clair · Sombre · Système.
- Santé : état de la connexion, permissions, reconnecter.
- Notifications : heure du rappel, rappel 21h on/off, relances binôme on/off.
- Confidentialité : visibilité de ma courbe (publique, amis, groupe, privée), de mes posts, de mon profil.
- Données : télécharger mes données, supprimer mes photos, supprimer mes données santé, supprimer mon compte (loi 09-08).
- Mode Ramadan (V1.1) : auto / désactivé.

### 5.4 Fin des 100 jours (V2)
Jour 101 : écran plein « Ton message est prêt » → lecture de la lettre du J1 → animation (l'avatar sort, marche vers un endroit sombre, la lumière s'allume, célébration + badge Finisher, puis la montagne au loin « Quand tu es prêt ») → 3 boutons Partager · Voir la montagne · Plus tard. Vidéo 10 s 9:16 avec numéro de finisher. Rejouable depuis le profil.

### 5.5 Défi 365 jours (V2)
Proposé 7 jours après la fin, jamais automatique. Thème « montagne » (fond `night`, accents or), 12 vies, paliers tous les 30 jours.

---

## 6. Widgets (fiche 15) · V1.1, natif

| Widget | Taille | Contenu |
|---|---|---|
| Tâches du jour | moyen | Liste des tâches avec coches lime, « 2/4 » |
| Calendrier | grand | Grille 10×10 (mêmes couleurs que 2.2) |
| Petit | petit | Numéro du jour en `numberXL` + avatar |

Mise à jour à chaque validation et à minuit. iOS : WidgetKit (SwiftUI). Android : Jetpack Glance. Les couleurs viennent de `tokens.json`.

## 7. Exports partageables (règle commune)
Tout export (badge, journée validée, comparaison, timelapse, vidéo de fin) : **format vertical 9:16**, logo RiseUp, fond crème ou encre, gros chiffre Archivo. Partage natif (Instagram Stories, WhatsApp, TikTok).

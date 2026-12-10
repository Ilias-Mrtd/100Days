# 01 · Produit : vision, règles, décisions

## L'essentiel

**RiseUp Days** (signature « 100 days challenge ») est une app mobile **100 % gratuite** (iOS + Android) où l'on tient un défi de 100 jours, seul, en duo ou en groupe, avec des **preuves réelles** (Apple Santé, Health Connect, photo prise dans l'app). Lancement à **Casablanca**. Montants en MAD.

Promesse utilisateur : *je choisis mon défi, je coche chaque jour avec une preuve, mon avatar grandit avec moi, mes potes voient ma courbe, et au jour 25 je gagne une vraie récompense chez un partenaire.*

Équipe : Rayen (CEO, produit), Riad (CMO, partenaires et marketing), Iliass (CTO, développe l'app).

## Décisions validées (ne pas remettre en cause sans Rayen)

| Sujet | Règle |
|---|---|
| Nom | RiseUp Days, wordmark « RiseUp », signature « 100 days challenge » |
| Prix | Gratuit. **Aucune version premium, aucun abonnement.** Les vies ne s'achètent jamais. |
| Preuve | Apple Santé (iOS) + Health Connect (Android), lecture seule. Photo prise **uniquement** avec la caméra de l'app. |
| Vies de secours | 1 par mois (gagnées aux jours 1, 31, 61), 3 maximum par défi, consommées automatiquement à minuit |
| Social | Mode duo (binôme), groupes officiels (lycée, université, club), communautés créées par les utilisateurs |
| Avatar | Évolue à chaque palier, **régresse** si on lâche |
| Défis | Modèles prêts (Sport, Corps sain, Mental, Étudiant) ou perso, niveau Strict ou Souple, 2 défis actifs max dont 1 Strict |
| Saison | Mode Ramadan (V1.1) |
| Marketing | Défis lancés par des influenceurs (V2) |
| Fin | Animation de fin (célébration, puis montagne), défi 365 jours proposé après 7 jours de pause (V2) |
| Communauté | 1 000 premiers finishers récompensés + événement final à Casablanca (V2) |
| Design | Style épuré : fond crème, gros chiffres noirs très gras, cartes blanches, libellés en majuscules espacées. Voir `02-design-system.md`. |

## Les 22 fonctionnalités et leur version

| # | Fonctionnalité | Version | Détail |
|---|---|---|---|
| 1 | Compte et onboarding | MVP | `03-ecrans.md` § Onboarding |
| 2 | Modèles de défis, Strict / Souple | MVP | § Onboarding, § Aujourd'hui |
| 3 | Tableau de bord du jour | MVP | § Onglet Aujourd'hui |
| 4 | Check quotidien + preuve santé | MVP | § Aujourd'hui, `07-sante-notifications.md` |
| 5 | Photo du jour | MVP | § Onglet Progrès |
| 6 | Comparaison Jour 1 / Jour X | MVP | § Onglet Progrès |
| 7 | Vies de secours | MVP | règles ci-dessous |
| 8 | Avatar qui évolue et régresse | MVP | § Onglet Moi |
| 9 | Courbes partagées | MVP | `05-graphiques.md` |
| 10 | Groupes et communautés | MVP | `04-duo-groupe.md` |
| 11 | Binôme (mode duo) | MVP | `04-duo-groupe.md` |
| 12 | Badges | MVP | § Onglet Moi |
| 13 | Récompenses partenaires (J25, QR) | MVP | § Onglet Récompenses |
| 14 | Fil de posts | MVP | § Onglet Ensemble |
| 15 | Widgets iOS / Android | V1.1 | natif (WidgetKit, Glance) |
| 16 | Timelapse partageable | V1.1 | § Onglet Progrès |
| 17 | Mode Ramadan | V1.1 | règles ci-dessous |
| 18 | Défis d'influenceurs | V2 | `04-duo-groupe.md` § Défis créateurs |
| 19 | Animation de fin des 100 jours | V2 | règles ci-dessous |
| 20 | Défi 365 jours | V2 | règles ci-dessous |
| 21 | 1 000 finishers + événement final | V2 | règles ci-dessous |
| 22 | Pass Challenge 49 MAD | V2, à valider | optionnel, l'app reste 100 % utilisable sans |

## Règles métier (la logique à coder exactement)

### Journée
- Fuseau unique : **Africa/Casablanca**. Coupure à 00:00 (à l'iftar en mode Ramadan, hypothèse).
- Le jour 1 commence **le lendemain** de l'inscription à 00:00.
- Journée **réussie** = toutes les tâches du jour validées avant 23:59:59.
- Statuts possibles d'un jour : `success`, `saved` (sauvé par une vie), `missed`, `pending` (aujourd'hui), `future`.
- La clôture d'une journée est calculée **côté serveur** (job planifié à 00:05 Casablanca), jamais uniquement sur le téléphone.

### Tâches
- Type `measured` (pas, minutes d'entraînement, sommeil) : lue dans Apple Santé / Health Connect. **Saisie manuelle impossible.**
- Type `photo` (lecture, eau, révision, etc.) : photo prise dans l'app, horodatée.
- Type `photo_daily` : la photo du jour de soi-même (obligatoire en Sport et Corps sain).
- 1 à 8 tâches par défi. Les tâches ne se modifient plus après le jour 3 (H).

### Strict / Souple
- **Strict** : journée ratée sans vie = compteur remis à zéro (nouveau défi de 100 jours depuis le lendemain, l'historique reste visible).
- **Souple** : journée ratée = ne compte pas, le compteur de jours continue jusqu'à 100. Le score = jours réussis / 100.
- 2 défis actifs max, dont 1 seul en Strict (H).

### Vies de secours
- +1 vie aux jours 1, 31, 61. Max 3. Les vies non utilisées se gardent.
- À la clôture, si la journée est `missed` et vies > 0 : statut `saved`, vies − 1, série conservée. Notification le lendemain 8h : « Ta vie de secours t'a sauvé hier. Il t'en reste 1. »
- Jamais achetable.

### Série et paliers
- Série = nombre de jours consécutifs `success` ou `saved`.
- Paliers : **7, 14, 25, 50, 75, 100**. Chaque palier = badge + élément d'avatar.
- Badges spéciaux : binôme (7 jours ensemble), groupe, Ramadan (30 jours), Finisher.
- Un badge ne se perd jamais.

### Avatar
- Gagne 1 élément par palier (tenue, posture, accessoire, décor). +1 point d'énergie par journée réussie (animation).
- Journée ratée sans vie = perte du dernier élément gagné. 3 jours ratés d'affilée = retour à l'avatar de départ (H). Les éléments reviennent au prochain palier atteint.

### Récompense partenaire (J25)
- Condition : 25 jours consécutifs réussis, avec au moins une tâche `measured` par jour.
- 1 bon = 1 QR code unique signé, valable 30 jours, scanné en boutique par le partenaire (page web partenaire).
- Quota par partenaire (20 bons / mois en offre Découverte). Quota atteint = proposer un autre partenaire.

### Fin des 100 jours (V2)
- Au jour 101 : message débloqué (lettre écrite par l'utilisateur au jour 1, H), animation 20 à 30 s passable : l'avatar sort, marche vers un endroit sombre, la lumière s'allume, célébration + badge, puis une montagne apparaît au loin avec « Quand tu es prêt ». Boutons : Partager · Voir la montagne · Plus tard. Rejouable depuis le profil. Lottie ou Rive.
- Vidéo verticale 10 s avec le numéro de finisher.
- **Défi 365 jours** : réservé aux finishers, proposé 7 jours après la fin, jamais imposé. 12 vies, paliers tous les 30 jours, thème visuel « montagne ».
- **1 000 finishers** : compteur public « X / 1000 ». Conditions : 100 jours finis, ≥ 70 % des jours avec une tâche mesurée (H), aucune preuve confirmée fausse. Numéro « Finisher #0427 ». Billet QR pour l'événement final.

### Mode Ramadan (V1.1)
- Activation auto aux dates du Maroc, désactivable. Journée d'iftar à iftar (H). Rappels calés sur les horaires de prière de Casablanca.
- Modèle Ramadan : sport après l'iftar, pas, sommeil, lecture du Coran, sadaqa. Objectifs sport −30 % sans perdre la série (H). Badge Ramadan (30 jours).

## Points ouverts (à coder comme des paramètres, pas en dur)

| Point | Qui décide | État | Comment coder en attendant |
|---|---|---|---|
| **Récompenses partenaires et 1 000 finishers réservés au mode Strict ou ouverts au Souple ?** | Rayen | **OUVERT, non tranché** | Flag serveur `rewards.eligibleModes = ['strict']` ou `['strict','soft']`. Ne pas figer dans le client. |
| Une journée sauvée par une vie compte-t-elle pour J25 ? | Rayen + partenaires | Proposition : oui pour J25, non pour les 1 000 | Flags `rewards.j25CountsSaved`, `finishers.countsSaved` |
| Âge minimum, accord parental | Rayen (juridique) | Proposition : 13 ans, accord parental < 18 | Config |
| Paiement du Pass 49 MAD | Rayen + Iliass | Vérifier règles Apple / Google | Hors MVP |
| Financement des 1 000 finishers et de l'événement | Rayen + Riad | Un sponsor principal | Hors MVP |
| Date de la bêta | Iliass | Proposition : avril-mai 2027 | — |
| Langues | — | Français au lancement, puis darija et arabe (H) | i18n dès le départ, **RTL prévu dès le départ** |

## Données personnelles
- Loi marocaine 09-08, déclaration CNDP avant la bêta.
- Données de santé et photos supprimables à tout moment. Stockage photos chiffré, galerie privée par défaut.
- Consentement parental pour les mineurs. Modération du fil obligatoire dès le lancement. Pas de messagerie privée au MVP.

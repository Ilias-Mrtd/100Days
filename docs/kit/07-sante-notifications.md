# 07 · Apple Santé, Health Connect et notifications

## Santé : règles
- **Lecture seule.** On ne pousse rien dans la santé.
- 3 métriques au MVP : **pas**, **minutes d'entraînement**, **sommeil**.
- **Saisie manuelle impossible** pour une tâche mesurée : on ignore les données saisies à la main dans Santé / Health Connect (anti-triche).
- Android ≈ 75 à 78 % du marché marocain : **tester Health Connect en priorité**, sur plusieurs marques (Samsung, Xiaomi, Oppo).
- Synchronisation : à l'ouverture de l'app, au retour au premier plan, en tâche de fond quand l'OS le permet, et via « Tirer pour rafraîchir ». Le téléphone envoie un **agrégat par jour et par métrique** (`rpc.submit_health`), le serveur décide.

## iOS : Apple Santé (HealthKit)
- Librairie proposée : `@kingstinct/react-native-healthkit` (config plugin Expo, development build nécessaire). Vérifier la dernière version à l'installation.
- Capability HealthKit + textes `NSHealthShareUsageDescription` en français : « RiseUp lit tes pas, tes séances et ton sommeil pour cocher tes tâches automatiquement. Rien n'est partagé sans ton accord. »
- Types lus : `HKQuantityTypeIdentifierStepCount`, `HKQuantityTypeIdentifierAppleExerciseTime` (et `HKWorkoutType` pour les séances), `HKCategoryTypeIdentifierSleepAnalysis`.
- Pas : utiliser une **statistics query** (somme dédoublonnée iPhone + Watch), jamais additionner les échantillons bruts.
- Exclure les échantillons avec métadonnée `HKMetadataKeyWasUserEntered = true`.
- Background delivery (`enableBackgroundDelivery`) pour les pas : mise à jour horaire.
- HealthKit ne dit pas si l'accès en lecture a été refusé : si aucune donnée sur 2 jours, afficher « On ne voit pas tes pas. Vérifie les autorisations dans Santé. »

## Android : Health Connect
- Librairie proposée : `react-native-health-connect` (config plugin Expo). Vérifier la dernière version.
- Health Connect est intégré à Android 14+ ; sur Android 13 et moins, il faut l'app Health Connect du Play Store : détecter (`getSdkStatus`) et proposer l'installation.
- Permissions : `android.permission.health.READ_STEPS`, `READ_EXERCISE`, `READ_SLEEP`. Écran de justification (« privacy policy rationale ») obligatoire dans le manifeste.
- Pas : `aggregateRecord` sur `Steps` (dédoublonne les sources). Exercice : `ExerciseSession` (durée). Sommeil : `SleepSession`.
- Exclure les enregistrements à saisie manuelle (`metadata.recordingMethod = MANUAL_ENTRY`).
- La déclaration d'usage des données santé dans la Play Console est requise avant publication.

## Mapping tâches → métriques
| Tâche | Métrique | Valeur | Jour |
|---|---|---|---|
| 8 000 pas | `steps` | somme 00:00 → 23:59 Casablanca | jour J |
| Séance 45 min | `exercise_minutes` | somme des séances | jour J |
| 7 h de sommeil | `sleep_hours` | nuit **se terminant** le matin du jour J | jour J |

## Photos de preuve
- Caméra de l'app uniquement (`expo-camera`), pas d'import depuis la galerie.
- Horodatage serveur à l'envoi + EXIF supprimé. Stockage Supabase Storage privé, URL signées courtes.
- Compression ~1080 px, JPEG 80. File d'attente hors ligne.

---

## Notifications

**Maximum 3 par jour** (hors transactionnelles comme un bon expirant). Toutes désactivables une par une dans Moi > Réglages.

| Type | Quand | Texte (exemples) | Compte dans le max ? |
|---|---|---|---|
| Rappel choisi | Heure choisie (défaut 20h) | « Jour 47. 2 tâches t'attendent. » | Oui |
| Rappel du soir | 21h si journée non validée | « Il te reste 3 h pour ton jour 47. » | Oui |
| Relance binôme | Quand le binôme appuie, ≥ 21h, 1/jour | « Salma compte sur toi. Il te reste 3 h. » | Oui |
| Vie utilisée | Lendemain 8h | « Ta vie de secours t'a sauvé hier. Il t'en reste 1. » | Non |
| Palier | Au palier | « 25 jours. Ta récompense t'attend. » | Non |
| Comparaison | J25, 50, 75, 100 à 10h | « Regarde d'où tu viens. » | Non |
| Groupe | Démarrage du défi commun | « Le défi du club commence demain. » | Non |
| Bon partenaire | 5 jours avant expiration | « Ton dessert chez X expire dimanche. » | Non |
| Veille du J1 | 21h la veille | « Demain, jour 1. » | Non |
| Ramadan (V1.1) | 30 min avant l'iftar | « Iftar dans 30 min. 1 tâche restante. » | Remplace le rappel choisi |

Règles :
- Si la journée est validée : **plus aucun rappel** ce jour-là.
- Rappels de base en **notifications locales** (fonctionnent hors ligne), reprogrammées à chaque ouverture et à chaque validation. Relance binôme, palier, groupe en **push** depuis le serveur.
- Jamais entre 23h et 7h (sauf Ramadan, H).
- Deep links : chaque notification ouvre l'écran concerné (`riseup://today`, `riseup://duo`, `riseup://rewards/voucher/{id}`).

# 08 · Avancement et feuille de route

## Où en est le projet (6 décembre 2026)

| Chantier | État |
|---|---|
| Concept, business model, analyse concurrentielle, offre partenaires | ✅ Rédigés (documents de Rayen) |
| Cahier des fonctionnalités v2 (22 fiches) | ✅ Prêt pour Iliass |
| Nom | ✅ RiseUp Days |
| Identité visuelle | ✅ Fusion A + B proposée dans ce kit (à confirmer par Rayen) |
| Design system et tokens | ✅ Ce kit (`tokens/`) |
| Code de l'app | ⬜ Pas commencé |
| Partenaires signés | ⬜ Pas encore (Riad) |
| Déclaration CNDP | ⬜ À faire avant la bêta |
| Disponibilité du nom (stores, domaine, OMPIC) | ⬜ À vérifier |

## Feuille de route (dates = hypothèses à caler avec Iliass)

MVP ≈ 21 semaines de dev pour une personne.

| Sprint | Semaines | Livrable | Fiches |
|---|---|---|---|
| S0 | 1 | Projet Expo + Supabase, thème (`theme.ts`, polices, clair/sombre), navigation 5 onglets, composants de base, CI, builds de dev iOS + Android | — |
| S1 | 2-3 | Auth (SMS, Apple, Google), onboarding complet, modèles de défis, Strict / Souple | 1, 2 |
| S2 | 4-6 | Accueil Aujourd'hui, tâches, **Apple Santé + Health Connect**, caméra de preuve, validation, job de clôture serveur, vies | 3, 4, 7 |
| S3 | 7-8 | Photo du jour, galerie, comparaison J1 / JX, exports 9:16 | 5, 6 |
| S4 | 9-10 | Avatar (kit 2D en couches), paliers, badges, régression | 8, 12 |
| S5 | 11-13 | **Courbes** (solo, duo, amis, groupe), grille 10×10, onglet Progrès | 9 |
| S6 | 14-16 | **Mode duo** + **groupes / communautés**, classement | 10, 11 |
| S7 | 17-18 | Récompenses partenaires, QR, page web partenaire | 13 |
| S8 | 19-20 | Fil de posts, signalement, modération, admin minimal | 14 |
| S9 | 21 | Notifications fines, accessibilité, perf, RGPD/09-08 (export, suppression), stores | — |
| **Bêta Casablanca** | avril-mai 2027 (H) | 200 à 500 testeurs, 5 partenaires Découverte | |
| V1.1 | +6 semaines | Widgets natifs, timelapse, mode Ramadan | 15, 16, 17 |
| V2 | avant que les premiers atteignent J100 | Défis créateurs, animation de fin, 365 jours, 1 000 finishers + événement, Pass 49 MAD (à valider) | 18-22 |

Attention : le Ramadan 2027 tombe autour de février-mars 2027 (vérifier les dates). Si la bêta est en avril-mai, le mode Ramadan peut attendre 2028 ; s'il faut l'avoir pour le Ramadan 2027, il passe dans le MVP.

## Définition de « fini » pour chaque fiche
- Fonctionne en clair **et** en sombre, sur iPhone et sur un Android milieu de gamme.
- Tous les états de l'écran (chargement, vide, erreur, hors ligne) sont faits.
- Aucune valeur en dur : tokens uniquement.
- Textes en français dans les fichiers i18n, layout compatible RTL.
- Règles métier couvertes par des tests (clôture de journée, vies, séries, Strict / Souple, éligibilité J25).

## Suivi
Garder ce tableau à jour dans le dépôt (`docs/08-feuille-de-route.md`) : cocher chaque fiche quand elle est finie, pour que Rayen voie l'avancement.

| # | Fiche | État |
|---|---|---|
| 1 | Compte et onboarding | ⬜ |
| 2 | Modèles, Strict / Souple | ⬜ |
| 3 | Tableau de bord | ⬜ |
| 4 | Check + santé | ⬜ |
| 5 | Photo du jour | ⬜ |
| 6 | Comparaison | ⬜ |
| 7 | Vies | ⬜ |
| 8 | Avatar | ⬜ |
| 9 | Courbes | ⬜ |
| 10 | Groupes | ⬜ |
| 11 | Binôme | ⬜ |
| 12 | Badges | ⬜ |
| 13 | Récompenses | ⬜ |
| 14 | Fil | ⬜ |
| 15-22 | V1.1 et V2 | ⬜ |

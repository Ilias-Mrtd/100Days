# 04 · Mode duo et mode groupe

Couleur du duo : **violet** (`duo`). Couleur « moi » : **orange** (`accent`). Moyenne du groupe : **gris** (`neutralLine`). Ces trois rôles ne changent jamais.

---

## Mode duo (binôme) · fiche 11 · MVP

Deux personnes s'engagent ensemble et se suivent en priorité.

### Règles
- **1 binôme par défi.** Les deux n'ont pas besoin d'avoir les mêmes tâches, mais doivent avoir un défi actif.
- Formation : invitation par **lien** (deep link `riseup://duo/invite/{code}` + lien web universel), par **contact**, ou **tirage au hasard** parmi les membres d'un de mes groupes qui n'ont pas de binôme.
- L'invitation expire après 72 h. Une seule invitation en attente à la fois.
- **Relance** : à partir de 21h, si mon binôme n'a pas validé, bouton « Relancer » actif, **1 fois par jour**. Il reçoit « Salma compte sur toi. Il te reste 3 h. »
- **Série commune** = jours consécutifs où **les deux** ont `success` ou `saved`.
- 7 jours de série commune = **badge binôme** + **élément d'avatar commun** (le même accessoire pour les deux, ex. bracelet assorti). Paliers duo suivants : 25, 50, 100.
- Si l'un abandonne ou supprime son défi : l'autre est prévenu sobrement, garde **toute sa série perso**, peut choisir un nouveau binôme. La série commune s'arrête et reste dans l'historique.
- Visibilité : le binôme voit toujours ma courbe et mon statut du jour (pas mes photos de preuve, sauf la photo choisie pour un post).

### Écran duo (Ensemble > Duo)
1. En-tête : deux bulles avatar (moi contour orange, lui contour violet) reliées par le motif « 100 aux zéros liés ».
2. **Série commune** en `numberXL` : « 12 » + libellé `SÉRIE À DEUX`.
3. **Statut du jour**, 2 colonnes : « Toi · 3/4 » (barre orange), « Yassine · 2/3 » (barre violette), coches lime quand validé.
4. **Courbe en duo** (voir `05` § B) : deux lignes, orange et violet, zones où l'un décroche surlignées.
5. Historique 14 derniers jours : 2 rangées de cases (moi / lui), même code couleur que la grille 10×10.
6. Bouton « Relancer » (état désactivé avant 21h avec texte « Disponible à 21h », désactivé après usage « Relancé à 21:04 »).
7. Menu : changer de binôme, arrêter le duo.

### Carte duo sur Aujourd'hui
Bulle violette, prénom, « 2/3 aujourd'hui », mini-barre violette, bouton « Relancer » si pertinent. Si les deux ont validé : bandeau lime « Journée validée à deux ».

### Données
`buddy_pair(id, challenge_a_id, challenge_b_id, user_a_id, user_b_id, status[pending|active|ended], invited_at, started_at, ended_at, shared_streak, best_shared_streak)`, `buddy_nudge(pair_id, from_user_id, day_date, sent_at)` unique par (pair, from, day).

### Notifications duo
| Moment | Message |
|---|---|
| Invitation reçue | « Amine t'invite à avancer à deux. » |
| Binôme a validé | « Yassine a validé sa journée. À toi. » (max 1/jour, seulement si je n'ai pas validé) |
| Relance | « Salma compte sur toi. Il te reste 3 h. » |
| Palier duo | « 7 jours ensemble. Votre badge est prêt. » |

---

## Mode groupe et communautés · fiche 10 · MVP

### Types
| Type | Accès | Badge | Exemple |
|---|---|---|---|
| `private` | Sur invitation (lien ou code) | — | 6 amis du quartier |
| `community` | Public, rejoindre librement | — | « Runners de Casa » |
| `verified` | E-mail de l'établissement (ex. `@um6p.ma`) ou code donné par l'admin | Badge vérifié | Université, lycée, club, salle |
| `creator` (V2) | Public, lien suivi | Badge créateur | Défi d'une influenceuse |

### Règles
- Le créateur (admin) fixe **le défi commun** (modèle ou perso) et **la date de départ commune**. Les membres rejoignent avec ce défi (il devient un de leurs 2 défis actifs).
- Rejoindre après le départ : possible pendant 7 jours (H), le membre démarre à son J1 mais apparaît dans le classement avec son propre jour.
- Taille : 2 à 500 membres (H). Au-delà : plusieurs sous-groupes ou type créateur.
- Rôles : `owner`, `admin`, `member`. Admin : inviter, retirer, épingler un post, modérer.
- **Classement interne** : tri par **série en cours**, puis **taux de réussite**, puis ordre alphabétique. Pas de classement des jours ratés (on ne montre pas « le dernier »). Option admin : masquer le classement.
- **Signalement de preuve douteuse** : un membre peut signaler une photo de preuve vue dans le fil du groupe. 3 signalements → revue par l'équipe (H). Preuve confirmée fausse → jour passé en `missed`, inéligible aux 1 000 finishers.
- Groupe vérifié : stats agrégées visibles par l'établissement (taux de réussite moyen), jamais les données santé individuelles.

### Page groupe (Ensemble > Groupes > un groupe)
1. En-tête : logo, nom, badge vérifié, « 80 membres · Départ le 3 mars · J23 ».
2. 3 tuiles : **« 62 % »** ont validé aujourd'hui (`numberL`), série moyenne, finishers.
3. **Classement** (voir `05` § C) : barres horizontales, top 10 + ma position même si hors top 10, ligne surlignée `accentSoft` pour moi.
4. **Courbe moyenne du groupe** + ma courbe (orange) par-dessus.
5. Fil du groupe (posts des membres, épinglés en haut).
6. Membres : liste avec bulle, jour, série, coche du jour.
7. Bouton « Inviter » (lien + QR code pour affiche dans un établissement).

### Créer une communauté
Étapes : nom + photo → type (privé / communauté) → défi commun (modèle ou perso, Strict / Souple) → date de départ → visibilité du classement → inviter. Demande de groupe vérifié : formulaire séparé traité par l'équipe (Riad).

### Données
`group(id, type, name, slug, logo_url, city, institution_domain, challenge_template_id, mode, start_date, max_members, leaderboard_visible, created_by)`, `group_member(group_id, user_id, role, joined_at, challenge_id, status)`, `group_daily_stat(group_id, date, members_active, members_validated, avg_streak)` (calculé par le job de clôture).

---

## Défis lancés par des créateurs · fiche 18 · V2

- Compte créateur vérifié par l'équipe (Riad sélectionne).
- Page publique du défi : créateur, date de départ commune, tâches, compteur d'inscrits, **courbe du créateur visible par tous**.
- Lien d'invitation suivi (`?ref=`) pour mesurer les inscriptions.
- Sponsorisable par une marque : mention « Sponsorisé » obligatoire.
- Tableau de bord créateur : inscrits, actifs par jour, taux de rétention, finishers.
- Techniquement : un `group` de type `creator` avec `sponsor_id` facultatif.

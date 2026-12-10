# 06 · Modèle de données et architecture

## Stack proposée (le choix final revient à Iliass)

| Couche | Proposition | Pourquoi |
|---|---|---|
| App | **Expo (React Native) + TypeScript**, Expo Router, development build (pas Expo Go à cause de la santé) | Une base iOS + Android, `theme.ts` prêt à l'emploi |
| Backend | **Supabase** : Postgres, Auth (téléphone SMS, Apple, Google), Storage (photos), Edge Functions, cron (`pg_cron`) | Rapide pour une équipe de 1 dev, Row Level Security, gratuit au départ |
| Santé | `@kingstinct/react-native-healthkit` (iOS) + `react-native-health-connect` (Android) | Voir `07` |
| Notifications | Expo Notifications (APNs / FCM) | Push + locales |
| Graphiques | `react-native-svg` | Voir `05` |
| Animations | Reanimated + Lottie ou Rive (fin des 100 jours) | |
| Widgets (V1.1) | WidgetKit (Swift) via config plugin, Glance (Kotlin) | Natif obligatoire |
| Page partenaire + admin | Next.js (ou simple SPA) avec `tokens.css` | Scan QR, stats, modération |

Si Iliass choisit Flutter : garder le même modèle de données, convertir `tokens.json` en `ThemeExtension` Dart.

## Principes
- **Le serveur fait foi** pour le statut des jours, les séries, les vies, les paliers, l'éligibilité aux récompenses. Le client affiche et envoie des preuves.
- Dates de jour en `date` (jour calendaire Casablanca), horodatages en `timestamptz`.
- Paramètres non tranchés dans une table `app_config` (clé / valeur JSON), lus au démarrage.
- RLS : un utilisateur lit ses données, celles de son binôme (statut + courbe) et l'agrégé de ses groupes, selon la visibilité choisie.

## Schéma (Postgres)

```sql
-- Utilisateurs
create table profile (
  id uuid primary key references auth.users,
  username text unique not null,
  first_name text not null,
  birth_date date not null,
  city text default 'Casablanca',
  locale text default 'fr',
  theme text default 'system' check (theme in ('light','dark','system')),
  parent_consent_at timestamptz,          -- requis si < 18 ans
  curve_visibility text default 'friends' check (curve_visibility in ('public','friends','group','private')),
  reminder_time time default '20:00',
  finisher_number int unique,             -- V2, 1..1000
  created_at timestamptz default now()
);

create table avatar (
  user_id uuid primary key references profile,
  base jsonb not null,                    -- peau, cheveux, yeux
  equipped jsonb not null default '{}',   -- slot -> item_id
  energy int default 0
);
create table avatar_item (id text primary key, slot text, unlock_milestone int, name text, asset_url text);
create table avatar_unlock (user_id uuid references profile, item_id text references avatar_item,
  challenge_id uuid, unlocked_at timestamptz default now(), lost_at timestamptz,  -- régression
  primary key (user_id, item_id, challenge_id));

-- Défis
create table challenge_template (
  id text primary key,                    -- sport | healthy | mental | student | ramadan | custom
  name text, tasks jsonb, default_mode text
);
create table challenge (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profile not null,
  template_id text references challenge_template,
  kind text default 'd100' check (kind in ('d100','d365')),
  mode text not null check (mode in ('strict','soft')),
  start_date date not null,               -- J1 (Casablanca)
  length_days int not null default 100,
  status text default 'active' check (status in ('scheduled','active','completed','reset','abandoned')),
  lives_left int default 0,
  lives_granted int default 0,
  current_streak int default 0,
  best_streak int default 0,
  success_count int default 0,
  group_id uuid,                          -- si rejoint via un groupe
  letter_ciphertext text,                 -- lettre au moi du J100 (V2)
  created_at timestamptz default now()
);
-- 2 actifs max dont 1 strict : contrainte vérifiée par une fonction / trigger

create table task (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid references challenge on delete cascade,
  position int,
  label text not null,                    -- « 8 000 pas »
  kind text not null check (kind in ('measured','photo','photo_daily')),
  metric text check (metric in ('steps','exercise_minutes','sleep_hours')),  -- si measured
  target numeric,                         -- 8000, 45, 7
  locked_at timestamptz                   -- verrouillée après J3
);

-- Journées
create table day_entry (
  challenge_id uuid references challenge on delete cascade,
  day_number int not null,                -- 1..100
  date date not null,
  status text not null default 'pending' check (status in ('pending','success','saved','missed')),
  closed_at timestamptz,
  validated_at timestamptz,
  primary key (challenge_id, day_number)
);
create table task_check (
  challenge_id uuid, day_number int, task_id uuid references task,
  source text check (source in ('healthkit','health_connect','photo')),
  value numeric,                          -- valeur santé lue
  photo_path text,                        -- storage, chiffré
  photo_taken_at timestamptz,
  done boolean default false,
  flagged_count int default 0,
  rejected boolean default false,
  updated_at timestamptz default now(),
  primary key (challenge_id, day_number, task_id),
  foreign key (challenge_id, day_number) references day_entry
);
create table health_sample (               -- agrégat quotidien envoyé par le téléphone
  user_id uuid, date date, metric text, value numeric,
  source text, device_record_ids text[],   -- pour détecter les doublons
  synced_at timestamptz default now(),
  primary key (user_id, date, metric)
);
create table daily_photo (
  user_id uuid, challenge_id uuid, day_number int, path text, taken_at timestamptz,
  primary key (challenge_id, day_number)
);

-- Badges
create table badge (id text primary key, kind text, milestone int, name text, asset_url text);
create table user_badge (user_id uuid, badge_id text, challenge_id uuid, earned_at timestamptz default now(),
  primary key (user_id, badge_id, challenge_id));

-- Duo
create table buddy_pair (
  id uuid primary key default gen_random_uuid(),
  user_a uuid references profile, user_b uuid references profile,
  challenge_a uuid references challenge, challenge_b uuid references challenge,
  status text default 'pending' check (status in ('pending','active','ended')),
  invite_code text unique, invited_at timestamptz default now(), started_at timestamptz, ended_at timestamptz,
  shared_streak int default 0, best_shared_streak int default 0
);
create table buddy_nudge (pair_id uuid references buddy_pair, from_user uuid, date date, sent_at timestamptz default now(),
  primary key (pair_id, from_user, date));

-- Groupes
create table "group" (
  id uuid primary key default gen_random_uuid(),
  type text check (type in ('private','community','verified','creator')),
  name text, slug text unique, logo_url text, city text,
  institution_domain text,                -- vérifié par e-mail
  join_code text unique,
  template_id text, mode text, start_date date,
  max_members int default 500, leaderboard_visible boolean default true,
  sponsor_id uuid,                        -- V2
  created_by uuid references profile, created_at timestamptz default now()
);
create table group_member (group_id uuid references "group", user_id uuid references profile,
  role text default 'member' check (role in ('owner','admin','member')),
  challenge_id uuid references challenge, joined_at timestamptz default now(),
  primary key (group_id, user_id));
create table group_daily_stat (group_id uuid, date date, members_active int, members_validated int, avg_streak numeric,
  primary key (group_id, date));

-- Fil
create table post (id uuid primary key default gen_random_uuid(), user_id uuid, challenge_id uuid, day_number int,
  group_id uuid, visibility text check (visibility in ('friends','group','public')),
  text text check (char_length(text) <= 280), photo_path text, kind text default 'manual',
  hidden boolean default false, created_at timestamptz default now());
create table post_like (post_id uuid, user_id uuid, primary key (post_id, user_id));
create table post_comment (id uuid primary key default gen_random_uuid(), post_id uuid, user_id uuid, text text, created_at timestamptz default now());
create table report (id uuid primary key default gen_random_uuid(), reporter uuid, target_type text, target_id uuid,
  reason text, status text default 'open', created_at timestamptz default now());
create table friendship (user_a uuid, user_b uuid, status text, primary key (user_a, user_b));

-- Partenaires et récompenses
create table partner (id uuid primary key default gen_random_uuid(), name text, category text,
  address text, lat double precision, lng double precision, hours jsonb, photo_url text,
  plan text check (plan in ('discovery','partner','official')), monthly_quota int);
create table reward_offer (id uuid primary key default gen_random_uuid(), partner_id uuid references partner,
  milestone int default 25, title text, conditions text, active boolean default true);
create table voucher (id uuid primary key default gen_random_uuid(), offer_id uuid references reward_offer,
  user_id uuid, challenge_id uuid, short_code text unique, token_signature text,
  issued_at timestamptz default now(), expires_at timestamptz, redeemed_at timestamptz, redeemed_by uuid);

-- Config des points ouverts
create table app_config (key text primary key, value jsonb);
insert into app_config values
  ('rewards.eligibleModes', '["strict"]'),     -- OUVERT : Strict seul ou Strict + Souple, à trancher par Rayen
  ('rewards.j25CountsSaved', 'true'),
  ('finishers.countsSaved', 'false'),
  ('finishers.minMeasuredRatio', '0.7'),
  ('lives.grantDays', '[1,31,61]'),
  ('lives.max', '3'),
  ('milestones', '[7,14,25,50,75,100]'),
  ('avatar.resetAfterMissedInARow', '3'),
  ('tasks.lockAfterDay', '3'),
  ('challenges.maxActive', '2'),
  ('challenges.maxStrict', '1'),
  ('notifications.maxPerDay', '3'),
  ('age.min', '13');
```

## Job de clôture quotidienne (Edge Function, `pg_cron` 00:05 Africa/Casablanca)

Pour chaque `day_entry` `pending` de la veille :
1. Recalculer les `task_check` mesurés depuis `health_sample` (au cas où le téléphone a synchronisé tard ; tolérance de synchro jusqu'à 00:05).
2. Si toutes les tâches `done` et non `rejected` → `success`, sinon si `lives_left > 0` → `saved` (vies − 1), sinon `missed`.
3. `missed` : Strict → `challenge.status = 'reset'` et création d'un nouveau défi J1 demain ; Souple → continuer. Avatar : retirer le dernier élément ; si 3 `missed` d'affilée → retour à la base.
4. Mettre à jour `current_streak`, `best_streak`, `success_count`, vies (attribuer aux jours 31, 61).
5. Paliers → `user_badge` + `avatar_unlock`.
6. J25 éligible (selon `app_config`) → rendre l'offre disponible.
7. Duo : `shared_streak`. Groupes : `group_daily_stat`.
8. Programmer les notifications du matin (vie utilisée, palier, comparaison J25/50/75/100).

Idempotent (rejouable sans double effet).

## QR des bons
Payload : `voucher_id` + `expires_at` signés (HMAC côté serveur). La page partenaire vérifie la signature, marque `redeemed_at`. Code court `RU-XXXX` en secours. Un bon ne s'utilise qu'une fois.

## API côté client (exemples)
- `rpc.get_today()` → défis actifs, jour, tâches, état, binôme, groupe (un seul appel pour l'accueil).
- `rpc.submit_health(date, metrics[])` → upsert `health_sample`, recalcul des tâches mesurées du jour.
- `rpc.submit_photo(challenge_id, day, task_id, path)`.
- `rpc.validate_day(challenge_id)` → vérifie et renvoie confettis + palier éventuel.
- `rpc.nudge_buddy(pair_id)`.
- `rpc.claim_reward(offer_id)` → `voucher`.

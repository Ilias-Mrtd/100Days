# 02 · Design system : fusion Sommet (A) + Volt (B)

Source unique : `tokens/tokens.json`. `tokens/tokens.css` (web, page partenaire, admin) et `tokens/theme.ts` (app React Native / Expo) en sont générés. **Aucune couleur, taille ou espacement en dur dans le code : toujours un token.**

## Le principe de la fusion

Le style validé par Rayen reste la base : **fond crème, encre presque noire, chiffres énormes très gras, cartes blanches, libellés en majuscules espacées, titres courts.** Les directions A et B n'apportent pas deux thèmes concurrents : chacune donne des **rôles** précis.

- **A · Sommet** apporte la chaleur et la marque : l'orange (moi, action), l'or (récompense), la nuit (mode sombre), le sable (texte sur fond sombre), la police **Unbounded** (marque et titres).
- **B · Volt** apporte l'énergie et le social : le lime (réussite), le violet (le binôme), le carbone (fond sombre), la police **Archivo** (gros chiffres, très gras).
- Inter reste la police de texte (validée, très lisible en petit). Manrope (B) est remplacée par Inter pour ne garder que 3 familles.

> Règle d'or : **une couleur = un sens**, partout dans l'app. Si c'est orange, c'est moi ou c'est une action. Si c'est lime, c'est réussi. Si c'est violet, c'est mon binôme. Si c'est or, c'est une récompense ou une vie.

## Couleurs de marque

| Token | Hex | Origine | Rôle |
|---|---|---|---|
| `brand.orange` | `#FF6B2C` | A | **Accent principal.** Moi, ma courbe, bouton principal, jour en cours, série |
| `brand.gold` | `#FFC24B` | A | **Récompense.** Badges, paliers, vies de secours, jour sauvé, QR partenaire |
| `brand.lime` | `#C6F432` | B | **Réussite.** Tâche validée, journée réussie, case cochée, confettis |
| `brand.violet` | `#8B70FF` | B | **Duo.** Binôme, sa courbe, relance, éléments partagés |
| `brand.night` | `#0E1A2B` | A | Cartes en mode sombre |
| `brand.carbon` | `#0B0B0F` | B | Fond en mode sombre |
| `brand.sand` | `#F4EDE2` | A | Texte sur fond sombre |
| `brand.cream` | `#F5F2EC` | style validé | Fond en mode clair |
| `brand.ink` | `#17140F` | style validé | Texte, gros chiffres, bouton secondaire plein |

## Rôles sémantiques (clair / sombre)

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| `bg` | `#F5F2EC` crème | `#0B0B0F` carbone | Fond d'écran |
| `bgSunken` | `#EDE8DF` | `#060608` | Zones en creux (barre de progression vide, champs) |
| `surface` | `#FFFFFF` | `#0E1A2B` nuit | Cartes |
| `surfaceRaised` | `#FFFFFF` | `#16243A` | Feuilles modales, menus |
| `surfaceInverse` | `#17140F` | `#F4EDE2` | Carte « mise en avant » (ex. carte du jour 100, bannière) |
| `border` | `#E4DED3` | `#22304A` | Séparateurs, contour de carte |
| `text` | `#17140F` | `#F4EDE2` | Texte et chiffres |
| `textMuted` | `#6B645A` | `#9A948A` | Texte secondaire, « sur 100 jours » |
| `accent` | `#FF6B2C` | `#FF6B2C` | Fonds de bouton, courbe « moi », anneau jour en cours |
| `accentText` | `#B8430F` | `#FF6B2C` | **Texte** orange (l'orange pur sur crème n'est pas assez contrasté) |
| `accentSoft` | `#FFE3D6` | `#3A1D10` | Fond de pastille, état sélectionné |
| `success` | `#C6F432` | `#C6F432` | Fond de case cochée, case « jour réussi » |
| `successText` | `#4D7A00` | `#C6F432` | Texte vert (« Journée validée ») |
| `duo` / `duoText` / `duoSoft` | `#8B70FF` / `#5B3FD9` / `#E9E4FF` | `#8B70FF` / `#A897FF` / `#231D45` | Binôme |
| `reward` / `rewardText` / `rewardSoft` | `#FFC24B` / `#8C5A00` / `#FFF1D1` | `#FFC24B` / `#FFC24B` / `#3A2C0C` | Récompense, vies, badges |
| `danger` / `dangerSoft` | `#D92D20` / `#FDE4E1` | `#FF8A7A` / `#3A1512` | Jour raté, erreur, suppression |

### Contrastes vérifiés (WCAG)
- Encre sur orange : **6,5:1** → le texte des boutons orange est **encre `#17140F`**, jamais blanc (blanc sur orange = 2,8:1, refusé).
- Encre sur lime : 14,3:1. Encre sur or : 11,4:1. Encre sur violet : 5,1:1.
- Orange pur sur crème : 2,5:1 → **interdit pour du texte** ; utiliser `accentText` `#B8430F` (4,6:1 sur crème, 5,5:1 sur blanc).
- Lime et or ne servent **jamais** de couleur de texte en mode clair (illisibles) ; seulement en fond, avec texte encre.
- En sombre : orange 6,9:1, lime 15,3:1, violet 5,5:1, sable 16,9:1 sur carbone.

## Typographie

| Famille | Poids | Rôle | Paquet Expo |
|---|---|---|---|
| **Unbounded** (A) | 600, 700, 800 | Wordmark « RiseUp », titres d'écran, titres de célébration | `@expo-google-fonts/unbounded` |
| **Archivo** (B) | 700, 800, 900 | Tous les **gros chiffres** (jour, série, %), titres de carte | `@expo-google-fonts/archivo` |
| **Inter** | 400, 500, 600, 700 | Texte courant, libellés, boutons | `@expo-google-fonts/inter` |

Toutes gratuites (Google Fonts, licence OFL). Chiffres toujours en `tabular-nums` pour que « 47 » ne saute pas quand il devient « 48 ».

### Échelle

| Style | Police | Taille / interligne | Poids | Espacement | Exemple |
|---|---|---|---|---|---|
| `hero` | Archivo | 120 / 104 | 900 | −4 | Le « 47 » de l'accueil |
| `numberXL` | Archivo | 72 / 68 | 900 | −2,5 | Jour sur la carte défi, résultat J100 |
| `numberL` | Archivo | 44 / 44 | 800 | −1,5 | Série, % du groupe |
| `numberM` | Archivo | 28 / 30 | 800 | −0,5 | Stats en tuile, rang |
| `title1` | Unbounded | 28 / 32 | 700 | −0,5 | « Aujourd'hui », « Ensemble » |
| `title2` | Unbounded | 22 / 26 | 700 | −0,3 | « Journée validée » |
| `title3` | Archivo | 18 / 22 | 800 | −0,2 | Titre de carte |
| `body` | Inter | 16 / 24 | 400 | 0 | Texte |
| `bodyStrong` | Inter | 16 / 24 | 600 | 0 | Nom de tâche |
| `small` | Inter | 14 / 20 | 400 | 0 | Aide, méta |
| `label` | Inter | 12 / 16 | 700 | +1,2, MAJUSCULES | « SÉRIE », « SUR 100 JOURS » |
| `micro` | Inter | 11 / 14 | 600 | +0,6 | Axes de graphique |
| `button` | Inter | 16 / 20 | 700 | +0,2 | Boutons |

Arabe / darija (plus tard) : prévoir une police de repli arabe (ex. IBM Plex Sans Arabic ou Noto Kufi Arabic) branchée par la locale, et tout le layout en `start` / `end`, jamais `left` / `right`.

## Espacements, rayons, ombres

- Grille de 4 : `space` = 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Marge d'écran 20, padding de carte 20, écart entre cartes 12, cible tactile minimum 44.
- Rayons : `xs 6` (pastilles), `sm 10` (cases de grille, champs), `md 16` (boutons), `lg 24` (cartes), `xl 32` (feuilles modales), `pill 999` (étiquettes, avatars).
- Ombre de carte très légère en clair, **aucune** en sombre (on sépare par la couleur `surface`).

## Composants de base

| Composant | Spécification |
|---|---|
| **Button / primary** | Fond `accent`, texte `textOnAccent` (encre), hauteur 56, rayon `md`, pleine largeur. Pressé : `accentPressed` + scale 0,98. Désactivé : opacité 0,38. Chargement : spinner encre. |
| **Button / secondary** | Fond `surfaceInverse`, texte `textOnInverse`. |
| **Button / ghost** | Transparent, texte `text`, contour `border`. |
| **Card** | Fond `surface`, rayon `lg`, padding 20, ombre `card`. Titre en `label` + gros chiffre en `numberXL`. |
| **StatTile** | Libellé `label` en haut, chiffre `numberM`/`numberL`, unité en `small` muted. |
| **TaskRow** | Case 28×28 rayon `sm` à gauche, nom `bodyStrong`, source en `small` muted (« Apple Santé · 6 120 / 8 000 pas »), icône de preuve à droite. États : `todo` (contour `border`), `auto-progress` (anneau `accent` partiel), `done` (fond `success`, coche encre), `photo-needed` (icône caméra `accentText`), `rejected` (contour `danger`). |
| **ProgressBar** | Hauteur 8, fond `bgSunken`, remplissage `accent`, rayon pill. Les paliers 7/14/25/50/75/100 en petits points `reward`. |
| **LivesGauge** | 3 cœurs (ou flammes) : plein `reward`, vide contour `border`. |
| **Chip / Tag** | Rayon pill, `label`, fond `bgSunken`. Variantes : Strict (fond encre, texte crème), Souple (contour encre). |
| **AvatarBubble** | Rond, contour 2 px de la couleur du rôle (moi `accent`, binôme `duo`). |
| **TabBar** | Hauteur 64, fond `surface`, icône + libellé `micro`. Actif : icône encre + pastille `accent` 4 px sous l'icône. |
| **Toast** | Fond `surfaceInverse`, texte `textOnInverse`, en bas au-dessus de la tab bar. |
| **Sheet** | Fond `surfaceRaised`, rayon `xl` en haut, poignée 36×4. |
| **EmptyState** | Illustration de l'avatar, titre `title2`, une phrase, un bouton. |

## États (pour chaque élément interactif)

`default` · `pressed` (opacité 0,88 ou couleur `*Pressed`, scale 0,98) · `focused` (anneau 2 px `accent`, décalé de 2 px) · `disabled` (opacité 0,38, pas d'action) · `loading` (spinner, libellé conservé) · `selected` (fond `accentSoft`, contour `accent`) · `error` (contour `danger`, message `small` en `danger`).

États d'écran à prévoir partout : **chargement** (squelettes gris `bgSunken`, pas de spinner plein écran), **vide**, **erreur réseau** (bandeau + réessayer), **hors ligne** (les validations photo sont mises en file et envoyées au retour du réseau).

## Mouvement

- Durées : rapide 120 ms (appui), base 220 ms (transitions), lente 400 ms (graphique qui se dessine), célébration 1 200 ms.
- Journée validée : confettis lime + orange + or, haptique « success », le chiffre du jour fait un petit rebond (`emphasized`).
- Perte d'un élément d'avatar : animation **sobre** (fondu 400 ms), pas de son, pas de culpabilisation.
- Respecter « Réduire les animations » du système : remplacer par des fondus.

## Ton des textes

Court, direct, tutoiement, positif. Exemples : « Une promesse tenue de plus. » · « 2/4 aujourd'hui. » · « Ta vie de secours t'a sauvé hier. » · « Regarde d'où tu viens. » Pas de culpabilisation, pas d'emoji dans les titres.

## Logo

Wordmark « RiseUp » en Unbounded 800, avec la **courbe-crête qui monte vers un soleil** (A) : le soleil est un rond `gold`, la courbe en `accent`. Icône d'app : courbe orange + soleil or sur fond encre (sombre) ou crème (clair). Le motif « 100 aux zéros liés » (B) sert au badge du mode duo.

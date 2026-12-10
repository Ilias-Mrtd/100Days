# 05 · Graphiques

Quatre graphiques couvrent toute l'app. Tous suivent les mêmes règles :

- Rôles de couleur fixes (`theme.chart`) : **moi = orange `accent`**, **binôme = violet `duo`**, **moyenne du groupe = gris `neutralLine`**, autres amis = `chart.others` (bleu `#5B8DEF`, turquoise `#2BB3A3`, rose `#E0619B`). Jour réussi = lime, sauvé = or, raté = `danger`, aujourd'hui = contour orange.
- Pas de grille lourde : 2 ou 3 lignes horizontales fines `border`, axes en `micro` `textMuted`.
- **Étiquette directe** au bout de chaque ligne (prénom + valeur) plutôt qu'une légende séparée.
- Le gros chiffre est **au-dessus** du graphique (Archivo `numberXL`), le graphique illustre.
- Ligne 3 px pour moi, 2,5 px pour les autres, extrémités arrondies. Point final 8 px avec halo.
- Animation : la ligne se dessine en 400 ms à l'ouverture (désactivée si « Réduire les animations »).
- Tap / glisser = curseur vertical + bulle « J32 · 30 jours réussis ».
- Accessibilité : chaque graphique a un `accessibilityLabel` qui dit la conclusion (« Tu as réussi 44 jours sur 47, 3 de plus que Yassine »).

Librairie proposée (React Native) : `react-native-svg` pour tout (assez simple pour ces 4 graphiques, contrôle total du style) ; ou `victory-native` (Skia) si Iliass préfère. Les aperçus SVG de `apercu.html` peuvent servir de référence visuelle.

---

## A. Courbe solo

**Question** : est-ce que je tiens le rythme ?

- x : jours 1 → 100 (graduations 1, 25, 50, 75, 100). y : jours **validés** cumulés (réussis + sauvés par une vie), 0 → 100. Le jour en cours n'est compté qu'une fois validé.
- Diagonale idéale « 1 jour = 1 réussite » en pointillé `neutralLine`.
- Ma ligne en `accent`. Chaque jour sauvé par une vie : petit losange or sur la ligne. Paliers atteints : rond or + numéro.
- Zone future (après aujourd'hui) : laisser vide, juste la diagonale.
- En-tête : « 44 » + « jours validés sur 46 terminés » + « 96 % ».

Données d'exemple :
```json
{ "today": 47, "series": [ { "id": "me", "label": "Toi", "role": "me",
  "cumulative": [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,29,30,31,32,33,34,35,36,37,38,38,39,40,41,42,43,44],
  "saved": [13], "missed": [30, 40] } ] }
```

## B. Courbe en duo

**Question** : est-ce qu'on avance ensemble ?

- Même repère que A. Deux lignes : moi (orange), binôme (violet).
- Les jours où **les deux** ont réussi : bande lime très légère (opacité 0,18) sous les lignes, ce qui montre la série commune.
- Écart du jour en étiquette : « +3 pour toi ».
- En-tête : « 12 » `SÉRIE À DEUX` + « Toi 44 · Yassine 41 ».

Données d'exemple :
```json
{ "today": 47,
  "series": [
    { "id": "me",   "label": "Toi",     "role": "me",  "cumulative": "…46 valeurs, finit à 44" },
    { "id": "u_82", "label": "Yassine", "role": "duo", "cumulative": "…46 valeurs, finit à 41" } ],
  "sharedSuccessDays": [1,2,3,4,5,6,7,8,9,10,11,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,31,32,33,34,36,37,38,41,42,43,44,45,46,47] }
```

Variante « amis » : jusqu'à **5 courbes** (moi + 4), couleurs `others`, mes amis en 2,5 px, moi toujours au premier plan.

## C. Classement de groupe

**Question** : où j'en suis dans mon groupe ?

- **Barres horizontales** triées (série en cours), pas de camembert ni de podium 3D.
- Chaque ligne : rang (`numberM`), bulle avatar, prénom, barre (longueur = série / 100), valeur à droite (`numberM`) + coche lime si validé aujourd'hui.
- Barres en `neutralLine`, **ma barre en `accent`**, mon binôme en `duo`. Ma ligne a un fond `accentSoft`.
- Top 10 + ma ligne (séparée par « ··· ») si je suis plus bas.
- Au-dessus : « 62 % » `ONT VALIDÉ AUJOURD'HUI` + ma position « 4e sur 80 ».
- Option : courbe moyenne du groupe (gris) avec ma courbe orange par-dessus, même repère que A.

Données d'exemple :
```json
{ "group": "Club running Ain Diab", "members": 80, "validatedTodayPct": 62, "myRank": 4,
  "rows": [
    { "rank": 1, "name": "Kenza",  "streak": 23, "today": true },
    { "rank": 2, "name": "Omar",   "streak": 23, "today": true },
    { "rank": 3, "name": "Yassine","streak": 21, "today": false, "role": "duo" },
    { "rank": 4, "name": "Toi",    "streak": 19, "today": true,  "role": "me" },
    { "rank": 5, "name": "Ines",   "streak": 17, "today": true } ] }
```

## D. Grille 10×10 (calendrier des 100 jours)

**Question** : à quoi ressemblent mes 100 jours ?

- 10 colonnes × 10 rangées, case carrée rayon `sm`, écart 4 px (6 px sur tablette). Ligne 1 = jours 1 à 10.
- Couleurs : `success` (lime) · `reward` (or, sauvé) · `dangerSoft` + trait `danger` (raté) · contour 2 px `accent` (aujourd'hui) · `dayFuture` avec contour `border` (à venir).
- Paliers (7, 14, 25, 50, 75, 100) : petit point or dans le coin si atteint, contour pointillé or si à venir.
- Numéro du jour en `micro` dans la case (encre sur lime / or, muted sur futur).
- Légende en dessous : 4 pastilles. Tap sur une case → détail du jour.
- Réutilisé tel quel : widget « Calendrier », export partageable, mode duo (2 rangées de 14 jours).

Données d'exemple :
```json
{ "today": 47, "days": [ { "n": 1, "status": "success" }, "…", { "n": 13, "status": "saved" },
  { "n": 30, "status": "missed" }, { "n": 47, "status": "pending" }, { "n": 48, "status": "future" } ] }
```

---

## Squelette de composant (React Native + react-native-svg)

```tsx
import { Fragment } from 'react';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme';

type DayStatus = 'success' | 'saved' | 'missed' | 'pending' | 'future';

export function HundredGrid({ days, size = 320 }: { days: DayStatus[]; size?: number }) {
  const t = useTheme();
  const gap = 4, cell = (size - gap * 9) / 10;
  const fill: Record<DayStatus, string> = {
    success: t.chart.daySuccess, saved: t.chart.daySaved, missed: t.color.dangerSoft,
    pending: t.color.surface, future: t.color.dayFuture,
  };
  return (
    <Svg width={size} height={size} accessibilityLabel={`${days.filter(d => d === 'success' || d === 'saved').length} jours réussis sur 100`}>
      {days.map((s, i) => {
        const x = (i % 10) * (cell + gap), y = Math.floor(i / 10) * (cell + gap);
        return (
          <Fragment key={i}>
            <Rect x={x} y={y} width={cell} height={cell} rx={t.radius.sm} fill={fill[s]}
              stroke={s === 'pending' ? t.chart.dayToday : s === 'missed' ? t.color.danger : s === 'future' ? t.color.border : 'none'}
              strokeWidth={s === 'pending' ? 2 : 1} />
            <SvgText x={x + cell / 2} y={y + cell / 2 + 4} fontSize={10} textAnchor="middle"
              fill={s === 'future' ? t.color.textMuted : t.color.text}>{i + 1}</SvgText>
          </Fragment>
        );
      })}
    </Svg>
  );
}
```

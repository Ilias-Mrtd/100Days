import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { HUNDRED, type HundredStatus } from '@/model/progress';
import { useTheme } from '@/theme';
import { Text } from '@/components/ui';

/** Paliers du défi 100 jours (badges). */
export const MILESTONES = [7, 14, 25, 50, 75, 100];

function useWidth() {
  const [width, setWidth] = useState(0);
  return { width, onLayout: (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width) };
}

/** Grille 10 × 10 : un carré par jour du défi. */
export function HundredGrid({ statuses, day }: { statuses: HundredStatus[]; day: number }) {
  const t = useTheme();
  const { width, onLayout } = useWidth();
  const gap = 4;
  const cell = width > 0 ? (width - gap * 9) / 10 : 0;
  const fill = (s: HundredStatus) => ({
    success: t.chart.daySuccess,
    missed: t.chart.dayMissed,
    rest: t.color.neutralLine,
    pending: t.color.surface,
    future: t.chart.dayEmpty,
  })[s];
  return (
    <View onLayout={onLayout} style={{ width: '100%', aspectRatio: 1 }}>
      {width > 0 && (
        <Svg width={width} height={width}>
          {statuses.map((s, i) => {
            const x = (i % 10) * (cell + gap);
            const y = Math.floor(i / 10) * (cell + gap);
            const today = i + 1 === day;
            const milestone = MILESTONES.includes(i + 1);
            return (
              <Rect key={i} x={x + (today ? 1 : 0)} y={y + (today ? 1 : 0)} width={cell - (today ? 2 : 0)} height={cell - (today ? 2 : 0)} rx={cell * 0.24}
                fill={fill(s)} opacity={s === 'missed' ? 0.75 : 1}
                stroke={today ? t.chart.dayToday : milestone && s === 'future' ? t.chart.milestone : 'none'}
                strokeWidth={today ? 2 : 1.5} />
            );
          })}
        </Svg>
      )}
    </View>
  );
}

/** Courbe solo : jours réussis cumulés du jour 1 au jour 100, avec la diagonale « parfait » et les paliers. */
export function HundredCurve({ values, height = 170 }: { values: number[]; height?: number }) {
  const t = useTheme();
  const { width, onLayout } = useWidth();
  const pad = { left: 6, right: 6, top: 10, bottom: 18 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const x = (day: number) => pad.left + (day / HUNDRED) * w;
  const y = (v: number) => pad.top + h - (v / HUNDRED) * h;
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = values.length ? `${path} L${x(values.length).toFixed(1)},${y(0)} L${x(1).toFixed(1)},${y(0)} Z` : '';
  const last = values[values.length - 1] ?? 0;
  return (
    <View onLayout={onLayout} style={{ height }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Line x1={x(0)} y1={y(0)} x2={x(HUNDRED)} y2={y(HUNDRED)} stroke={t.color.neutralLine} strokeWidth={1} strokeDasharray="4 5" />
          <Line x1={x(0)} y1={y(0)} x2={x(HUNDRED)} y2={y(0)} stroke={t.color.border} strokeWidth={1} />
          {MILESTONES.map((m) => (
            <SvgText key={m} x={x(m)} y={height - 4} fontSize={10} fill={t.color.textMuted} textAnchor={m === HUNDRED ? 'end' : 'middle'} fontFamily={t.type.micro.fontFamily}>
              {m}
            </SvgText>
          ))}
          {values.length > 0 && (
            <>
              <Path d={area} fill={t.chart.me} opacity={0.12} />
              <Path d={path} stroke={t.chart.me} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              <Circle cx={x(values.length)} cy={y(last)} r={5} fill={t.chart.me} stroke={t.color.surface} strokeWidth={2} />
            </>
          )}
        </Svg>
      )}
    </View>
  );
}

export type RaceSeries = { id: string; name: string; color: string; values: number[]; isMe?: boolean };

/** La course : points cumulés de chacun sur la période. Moi en orange, plus épais. */
export function RaceChart({ series, height = 200 }: { series: RaceSeries[]; height?: number }) {
  const t = useTheme();
  const { width, onLayout } = useWidth();
  const pad = { left: 4, right: 70, top: 12, bottom: 8 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const days = Math.max(2, ...series.map((s) => s.values.length));
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i: number) => pad.left + (i / (days - 1)) * w;
  const y = (v: number) => pad.top + h - (v / max) * h;

  // Étiquettes de fin sans chevauchement
  const ends = series
    .map((s) => ({ s, y: y(s.values[s.values.length - 1] ?? 0) }))
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;

  const ordered = [...series].sort((a, b) => Number(!!a.isMe) - Number(!!b.isMe));
  return (
    <View onLayout={onLayout} style={{ height }}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <Line key={f} x1={pad.left} x2={pad.left + w} y1={y(max * f)} y2={y(max * f)} stroke={t.color.border} strokeWidth={1} strokeDasharray="2 6" />
          ))}
          {ordered.map((s) => (
            <Path key={s.id}
              d={s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
              stroke={s.color} strokeWidth={s.isMe ? 3.5 : 2} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={s.isMe ? 1 : 0.85} />
          ))}
          {ends.map(({ s, y: labelY }) => {
            const last = s.values[s.values.length - 1] ?? 0;
            return (
              <SvgText key={s.id} x={pad.left + w + 8} y={labelY + 4} fontSize={11} fill={s.isMe ? t.color.text : t.color.textMuted}
                fontFamily={s.isMe ? t.type.bodyStrong.fontFamily : t.type.small.fontFamily}>
                {`${s.name.slice(0, 8)} ${last}`}
              </SvgText>
            );
          })}
          {ordered.map((s) => (
            <Circle key={`${s.id}-dot`} cx={x(s.values.length - 1)} cy={y(s.values[s.values.length - 1] ?? 0)} r={s.isMe ? 4.5 : 3} fill={s.color} />
          ))}
        </Svg>
      )}
    </View>
  );
}

/** Petite barre semaine : 7 pastilles (fait / raté / à venir). */
export function WeekDots({ values }: { values: (number | null)[] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {values.map((v, i) => (
        <View key={i} style={{
          width: 8, height: 8, borderRadius: 4,
          backgroundColor: v === null ? t.chart.dayEmpty : v >= 1 ? t.chart.daySuccess : v > 0 ? t.chart.daySaved : t.color.bgSunken,
        }} />
      ))}
    </View>
  );
}

/** Légende de la grille 100 jours. */
export function Legend() {
  const t = useTheme();
  const items = [
    { color: t.chart.daySuccess, label: 'Réussi' },
    { color: t.chart.dayMissed, label: 'Raté' },
    { color: t.color.neutralLine, label: 'Repos' },
    { color: t.chart.dayEmpty, label: 'À venir' },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space[3] }}>
      {items.map((item) => (
        <View key={item.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: item.color }} />
          <Text variant="small" color="textMuted">{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

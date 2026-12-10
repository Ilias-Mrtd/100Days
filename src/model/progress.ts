import { addDays, dayKey, daysBetween, fromKey, sameWeek, startOfDay, week, weekday, type DayKey } from '@/lib/dates';
import type { DayLog, Goal, GoalPeriod, Hundred, Stats } from './types';

/** Validations d'un objectif dans une journée. */
export function countFor(log: DayLog | undefined, goal: Goal): number {
  if (!log) return 0;
  return goal.slots.length > 0 ? (log.checked[goal.id]?.length ?? 0) : (log.counts[goal.id] ?? 0);
}

/** L'objectif compte-t-il pour ce jour-là ? */
export function applies(goal: Goal, date: Date): boolean {
  if (startOfDay(date) < startOfDay(goal.createdAt)) return false;
  if (goal.period !== 'day' || goal.weekdays.length === 0) return true;
  return goal.weekdays.includes(weekday(date));
}

export function periodShort(period: GoalPeriod) {
  return period === 'day' ? '/ jour' : '/ semaine';
}

export type Logs = Record<DayKey, DayLog>;

/** Validations faites / à faire pour un objectif, sur la période qui contient `date`. */
export function progressOf(goal: Goal, date: Date, logs: Logs) {
  if (goal.period === 'day') return { done: countFor(logs[dayKey(date)], goal), target: goal.target };
  const done = week(date).reduce((sum, d) => sum + countFor(logs[dayKey(d)], goal), 0);
  return { done, target: goal.target };
}

export function isDone(goal: Goal, date: Date, logs: Logs) {
  const p = progressOf(goal, date, logs);
  return p.done >= p.target;
}

/** Avancement des objectifs quotidiens d'un jour (null si aucun objectif ce jour-là). */
export function dayRate(date: Date, goals: Goal[], logs: Logs): number | null {
  const daily = goals.filter((g) => g.period === 'day' && applies(g, date));
  if (daily.length === 0) return null;
  const log = logs[dayKey(date)];
  const target = daily.reduce((s, g) => s + g.target, 0);
  const done = daily.reduce((s, g) => s + Math.min(g.target, countFor(log, g)), 0);
  return done / Math.max(1, target);
}

/** Journée parfaite : tous les objectifs quotidiens remplis. null = jour sans objectif. */
export function isPerfect(date: Date, goals: Goal[], logs: Logs): boolean | null {
  const rate = dayRate(date, goals, logs);
  return rate === null ? null : rate >= 1;
}

function earliest(goals: Goal[]): Date | null {
  if (goals.length === 0) return null;
  return new Date(Math.min(...goals.map((g) => g.createdAt.getTime())));
}

/** Jours parfaits d'affilée. Aujourd'hui compte s'il est déjà parfait, sinon on part d'hier. */
export function streak(goals: Goal[], logs: Logs, today = new Date()): number {
  const first = earliest(goals) ?? today;
  let day = startOfDay(today);
  if (isPerfect(day, goals, logs) !== true) day = addDays(day, -1);
  let count = 0;
  for (let i = 0; i < 400; i++) {
    if (day < startOfDay(first)) break;
    const perfect = isPerfect(day, goals, logs);
    if (perfect === true) count++;
    else if (perfect === false) return count;
    day = addDays(day, -1);
  }
  return count;
}

export function bestStreak(goals: Goal[], logs: Logs, today = new Date()): number {
  const first = earliest(goals);
  if (!first) return 0;
  const limit = addDays(today, -400);
  let day = startOfDay(first > limit ? first : limit);
  const end = startOfDay(today);
  let best = 0;
  let current = 0;
  while (day <= end) {
    const perfect = isPerfect(day, goals, logs);
    if (perfect === true) {
      current++;
      best = Math.max(best, current);
    } else if (perfect === false && day < end) {
      current = 0;
    }
    day = addDays(day, 1);
  }
  return best;
}

/** Avancement de la semaine jusqu'à aujourd'hui. */
export function weekProgress(goals: Goal[], logs: Logs, today = new Date()) {
  const days = week(today).filter((d) => d <= startOfDay(today));
  let done = 0;
  let target = 0;
  for (const goal of goals) {
    if (goal.period === 'day') {
      for (const day of days) {
        if (!applies(goal, day)) continue;
        target += goal.target;
        done += Math.min(goal.target, countFor(logs[dayKey(day)], goal));
      }
    } else {
      target += goal.target;
      done += Math.min(goal.target, progressOf(goal, today, logs).done);
    }
  }
  return { rate: target === 0 ? 0 : done / target, points: done };
}

export const strengthIcons = new Set(['dumbbell.fill', 'figure.strengthtraining.traditional']);
export const cardioIcons = new Set(['figure.run', 'figure.walk', 'bicycle', 'figure.pool.swim', 'soccerball', 'basketball.fill']);

/** Silhouette selon les séances des 28 derniers jours. */
export function body(goals: Goal[], logs: Logs, today = new Date()) {
  let strength = 0;
  let cardio = 0;
  for (let offset = 0; offset < 28; offset++) {
    const log = logs[dayKey(addDays(today, -offset))];
    if (!log) continue;
    for (const goal of goals) {
      const count = Math.min(countFor(log, goal), 3);
      if (strengthIcons.has(goal.icon)) strength += count;
      if (cardioIcons.has(goal.icon)) cardio += count;
    }
  }
  return {
    muscle: Math.min(1, strength / 16),
    belly: Math.max(0, 0.45 - cardio * 0.035 - strength * 0.01),
  };
}

export function computeStats(goals: Goal[], logs: Logs, today = new Date()): Stats {
  const s = streak(goals, logs, today);
  const w = weekProgress(goals, logs, today);
  const b = body(goals, logs, today);
  return {
    streak: s,
    bestStreak: Math.max(s, bestStreak(goals, logs, today)),
    weekRate: w.rate,
    weekPoints: w.points,
    todayRate: dayRate(today, goals, logs) ?? 0,
    muscle: Math.round(b.muscle * 100) / 100,
    belly: Math.round(b.belly * 100) / 100,
    updatedAt: today,
  };
}

/** Les chiffres d'un ami ne comptent que s'ils datent de cette semaine / d'aujourd'hui. */
export function currentStats(stats: Stats, now = new Date()): Stats {
  const result = { ...stats };
  if (!sameWeek(stats.updatedAt, now)) {
    result.weekRate = 0;
    result.weekPoints = 0;
  }
  const age = daysBetween(stats.updatedAt, now);
  if (age !== 0) {
    result.todayRate = 0;
    if (age !== 1) result.streak = 0;
  }
  return result;
}

/** Série d'un membre dans un défi commun. */
export function challengeStreak(period: GoalPeriod, target: number, counts: Record<string, number>, today = new Date()) {
  if (period === 'day') {
    let day = startOfDay(today);
    if ((counts[dayKey(day)] ?? 0) < target) day = addDays(day, -1);
    let count = 0;
    while ((counts[dayKey(day)] ?? 0) >= target && count < 400) {
      count++;
      day = addDays(day, -1);
    }
    return count;
  }
  const total = (date: Date) => week(date).reduce((s, d) => s + (counts[dayKey(d)] ?? 0), 0);
  let w = today;
  if (total(w) < target) w = addDays(w, -7);
  let count = 0;
  while (total(w) >= target && count < 60) {
    count++;
    w = addDays(w, -7);
  }
  return count;
}

/** Points d'un jour : 1 par validation, plafonné à la cible de chaque objectif. */
export function points(date: Date, goals: Goal[], logs: Logs) {
  const log = logs[dayKey(date)];
  if (!log) return 0;
  return goals.reduce((sum, g) => (applies(g, date) ? sum + Math.min(countFor(log, g), g.target) : sum), 0);
}

/** Points cumulés jour après jour sur les `days` derniers jours (aujourd'hui inclus). */
export function cumulative(days: number, goals: Goal[], logs: Logs, today = new Date()) {
  let total = 0;
  const result: { date: Date; total: number }[] = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const day = addDays(startOfDay(today), -offset);
    total += points(day, goals, logs);
    result.push({ date: day, total });
  }
  return result;
}

// MARK: - Défi 100 jours

export type HundredStatus = 'success' | 'missed' | 'rest' | 'pending' | 'future';

export const HUNDRED = 100;

export type HundredState = {
  /** Jour du défi aujourd'hui (0 = commence demain, > 100 = terminé). */
  day: number;
  statuses: HundredStatus[];
  /** Jours réussis. */
  successes: number;
  /** Jours réussis d'affilée (les jours sans objectif ne cassent pas la série). */
  streak: number;
  finished: boolean;
};

const CODE: Record<string, HundredStatus> = { s: 'success', m: 'missed', r: 'rest', p: 'pending' };

/** L'état de mon défi, calculé à partir de mes objectifs. */
export function hundredFromLogs(start: DayKey, goals: Goal[], logs: Logs, today = new Date()): HundredState {
  const startDate = fromKey(start);
  const day = daysBetween(startDate, today) + 1;
  const statuses: HundredStatus[] = [];
  for (let n = 1; n <= HUNDRED; n++) {
    if (n > day) {
      statuses.push('future');
      continue;
    }
    const date = addDays(startDate, n - 1);
    const perfect = isPerfect(date, goals, logs);
    if (perfect === true) statuses.push('success');
    else if (n === day) statuses.push('pending');
    else statuses.push(perfect === null ? 'rest' : 'missed');
  }
  return summarize(day, statuses);
}

/** L'état publié par un ami (users/{uid}.hundred.days). */
export function hundredFromSummary(hundred: Hundred, today = new Date()): HundredState {
  const day = daysBetween(fromKey(hundred.start), today) + 1;
  const statuses: HundredStatus[] = [];
  for (let n = 1; n <= HUNDRED; n++) {
    if (n > day) statuses.push('future');
    else if (n === day) statuses.push(hundred.days[n - 1] === 's' ? 'success' : 'pending');
    // Jours passés que l'ami n'a pas republiés (app pas ouverte) : ratés
    else statuses.push(CODE[hundred.days[n - 1]] === 'pending' ? 'missed' : (CODE[hundred.days[n - 1]] ?? 'missed'));
  }
  return summarize(day, statuses);
}

function summarize(day: number, statuses: HundredStatus[]): HundredState {
  const successes = statuses.filter((s) => s === 'success').length;
  let streak = 0;
  let i = Math.min(day, HUNDRED) - 1;
  if (i >= 0 && statuses[i] === 'pending') i--;
  for (; i >= 0; i--) {
    if (statuses[i] === 'success') streak++;
    else if (statuses[i] !== 'rest') break;
  }
  return { day, statuses, successes, streak, finished: day > HUNDRED };
}

export function encodeHundred(statuses: HundredStatus[]): string {
  return statuses
    .filter((s) => s !== 'future')
    .map((s) => ({ success: 's', missed: 'm', rest: 'r', pending: 'p', future: '' })[s])
    .join('');
}

/** Jours réussis cumulés, jour après jour (pour la courbe 1 → 100). */
export function hundredCurve(state: HundredState): number[] {
  const last = Math.min(state.day, HUNDRED);
  const values: number[] = [];
  let total = 0;
  for (let i = 0; i < last; i++) {
    if (state.statuses[i] === 'success') total++;
    // Le jour en cours ne compte qu'une fois réussi
    if (state.statuses[i] === 'pending') break;
    values.push(total);
  }
  return values;
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Timestamp, arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, limitToLast, onSnapshot,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData,
} from 'firebase/firestore';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { db } from '@/lib/firebase';
import { addDays, dayKey, todayKey, type DayKey } from '@/lib/dates';
import { Notifier } from '@/lib/notifier';
import { avatarFrom, placeholderAvatar, seedOf } from '@/model/catalog';
import {
  challengeStreak, computeStats, countFor, encodeHundred, hundredFromLogs, progressOf, type HundredState, type Logs,
} from '@/model/progress';
import {
  NUDGE_KIND, emptyStats, type Challenge, type ChallengeEntry, type ChatMessage, type Conversation, type DayLog,
  type Friend, type FriendRequest, type Goal, type Stats, type TaskItem, type UserProfile, type CharacterState,
} from '@/model/types';
import { Username, AuthError } from './auth';

// MARK: - Lecture des documents

const toDate = (value: unknown, fallback = new Date()) => (value instanceof Timestamp ? value.toDate() : fallback);

export function goalFrom(id: string, data: DocumentData): Goal | null {
  if (typeof data.title !== 'string') return null;
  return {
    id,
    title: data.title,
    icon: data.icon ?? 'star.fill',
    colorIndex: data.colorIndex ?? 0,
    period: data.period === 'week' ? 'week' : 'day',
    target: Math.max(1, data.target ?? 1),
    slots: data.slots ?? [],
    weekdays: data.weekdays ?? [],
    isPublic: data.isPublic ?? true,
    challengeID: data.challengeID ?? undefined,
    createdAt: toDate(data.createdAt, new Date(0)),
    order: data.order ?? 0,
  };
}

const sortGoals = (goals: Goal[]) =>
  goals.sort((a, b) => a.order - b.order || a.createdAt.getTime() - b.createdAt.getTime());

function logFrom(key: string, data: DocumentData): DayLog {
  return { key, counts: data.counts ?? {}, checked: data.checked ?? {} };
}

function statsFrom(data: any): Stats {
  if (!data) return emptyStats();
  return {
    streak: data.streak ?? 0,
    bestStreak: data.bestStreak ?? 0,
    weekRate: data.weekRate ?? 0,
    todayRate: data.todayRate ?? 0,
    weekPoints: data.weekPoints ?? 0,
    muscle: data.muscle ?? 0,
    belly: data.belly ?? 0.4,
    updatedAt: toDate(data.updatedAt, new Date(0)),
  };
}

function challengeFrom(id: string, data: DocumentData): Challenge | null {
  if (typeof data.title !== 'string' || typeof data.owner !== 'string') return null;
  return {
    id,
    title: data.title,
    icon: data.icon ?? 'flag.fill',
    colorIndex: data.colorIndex ?? 0,
    period: data.period === 'week' ? 'week' : 'day',
    target: Math.max(1, data.target ?? 1),
    slots: data.slots ?? [],
    owner: data.owner,
    members: data.members ?? [],
    invited: data.invited ?? [],
    ownerName: data.ownerName ?? '',
    createdAt: toDate(data.createdAt),
  };
}

const fold = (s: string) => s.trim().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const sameTitle = (a: string, b: string) => fold(a) === fold(b);

export const conversationID = (a: string, b: string) => [a, b].sort().join('_');
export const otherMember = (c: Conversation, uid: string) => c.members.find((m) => m !== uid) ?? uid;
export function isUnread(c: Conversation, uid: string) {
  if (c.lastSender === uid) return false;
  const read = c.readAt[uid];
  return !read || c.lastAt > read;
}

export function friendCharacter(friend: Friend): CharacterState {
  const today = friend.stats.updatedAt && dayKey(friend.stats.updatedAt) === todayKey() ? friend.stats.todayRate : 0;
  return { muscle: friend.stats.muscle, belly: friend.stats.belly, today, awake: today > 0 };
}

// MARK: - Session

type SessionValue = ReturnType<typeof useSessionService>;
const SessionContext = createContext<SessionValue | null>(null);

function useSessionService(profile: UserProfile) {
  const uid = profile.uid;
  const me = useMemo(() => doc(db, 'users', uid), [uid]);

  const [goals, setGoals] = useState<Goal[]>([]);
  const [logs, setLogs] = useState<Logs>({});
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [goalsLoaded, setGoalsLoaded] = useState(false);
  const [logsLoaded, setLogsLoaded] = useState(false);
  const [friendIDs, setFriendIDs] = useState<Record<string, { favorite: boolean; nickname?: string }>>({});
  const [friendDocs, setFriendDocs] = useState<Record<string, Omit<Friend, 'isFavorite' | 'nickname' | 'name'>>>({});
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [challengesLoaded, setChallengesLoaded] = useState(false);
  const [invitations, setInvitations] = useState<Challenge[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [pendingChat, setPendingChat] = useState<string | null>(null);

  // Mes objectifs, mes journées (120 derniers jours) et mes tâches
  useEffect(() => {
    const unsubscribers = [
      onSnapshot(collection(me, 'goals'), (snapshot) => {
        setGoals(sortGoals(snapshot.docs.map((d) => goalFrom(d.id, d.data({ serverTimestamps: 'estimate' }))).filter((g): g is Goal => !!g)));
        setGoalsLoaded(true);
      }),
      onSnapshot(query(collection(me, 'days'), where('date', '>=', dayKey(addDays(new Date(), -120)))), (snapshot) => {
        const next: Logs = {};
        for (const d of snapshot.docs) next[d.id] = logFrom(d.id, d.data());
        setLogs(next);
        setLogsLoaded(true);
      }),
      onSnapshot(query(collection(me, 'tasks'), where('day', '>=', dayKey(addDays(new Date(), -60)))), (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: data.title ?? '',
            day: data.day ?? todayKey(),
            time: data.time instanceof Timestamp ? data.time.toDate() : null,
            notes: data.notes ?? '',
            isDone: data.done ?? false,
            remind: data.remind ?? false,
          } satisfies TaskItem;
        });
        setTasks(list);
        Notifier.syncReminders(list);
      }),
    ];
    return () => unsubscribers.forEach((u) => u());
  }, [me]);

  // Amis : liste + un écouteur par ami pour son profil et ses stats
  useEffect(() => {
    const offFriends = onSnapshot(collection(me, 'friends'), (snapshot) => {
      const next: Record<string, { favorite: boolean; nickname?: string }> = {};
      for (const d of snapshot.docs) next[d.id] = { favorite: d.data().favorite ?? false, nickname: d.data().nickname };
      setFriendIDs(next);
    });
    const offRequests = onSnapshot(query(collection(db, 'friendRequests'), where('to', '==', uid)), (snapshot) => {
      setRequests(snapshot.docs.map((d) => ({
        id: d.id,
        fromID: d.data().from ?? '',
        name: d.data().fromName ?? '',
        username: d.data().fromUsername ?? '',
        colorIndex: d.data().fromColor ?? 0,
      })));
    });
    return () => {
      offFriends();
      offRequests();
    };
  }, [me, uid]);

  const friendListeners = useRef<Record<string, () => void>>({});
  const idsKey = Object.keys(friendIDs).sort().join(',');
  useEffect(() => {
    const ids = new Set(Object.keys(friendIDs));
    for (const [id, off] of Object.entries(friendListeners.current)) {
      if (!ids.has(id)) {
        off();
        delete friendListeners.current[id];
        setFriendDocs((current) => {
          const { [id]: _, ...rest } = current;
          return rest;
        });
      }
    }
    // Juste après une acceptation, la lecture peut être refusée quelques secondes : on réessaie.
    const listen = (id: string, attempt: number) => {
      friendListeners.current[id] = onSnapshot(doc(db, 'users', id), (snapshot) => {
        const data = snapshot.data();
        if (!data) return;
        setFriendDocs((current) => ({
          ...current,
          [id]: {
            id,
            realName: data.displayName ?? '',
            username: data.username ?? '',
            colorIndex: data.colorIndex ?? 0,
            stats: statsFrom(data.stats),
            avatar: avatarFrom(data.avatar) ?? placeholderAvatar(seedOf(id)),
            hundred: data.hundred?.start ? { start: data.hundred.start, days: data.hundred.days ?? '' } : null,
          },
        }));
      }, () => {
        delete friendListeners.current[id];
        if (attempt < 8) {
          setTimeout(() => {
            if (!friendListeners.current[id]) listen(id, attempt + 1);
          }, Math.min(1 + attempt, 5) * 1000);
        }
      });
    };
    for (const id of ids) if (!friendListeners.current[id]) listen(id, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);
  useEffect(() => () => Object.values(friendListeners.current).forEach((off) => off()), []);

  const friends = useMemo<Friend[]>(() => {
    return Object.values(friendDocs)
      .filter((f) => friendIDs[f.id])
      .map((f) => {
        const personal = friendIDs[f.id];
        const nickname = personal?.nickname || undefined;
        return { ...f, isFavorite: personal?.favorite ?? false, nickname, name: nickname ?? f.realName };
      })
      .sort((a, b) => (a.isFavorite !== b.isFavorite ? (a.isFavorite ? -1 : 1) : a.name.localeCompare(b.name, 'fr')));
  }, [friendDocs, friendIDs]);

  // Défis communs
  useEffect(() => {
    const challengesRef = collection(db, 'challenges');
    const parse = (docs: { id: string; data: (o?: any) => DocumentData }[]) =>
      docs.map((d) => challengeFrom(d.id, d.data({ serverTimestamps: 'estimate' })))
        .filter((c): c is Challenge => !!c)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const offMembers = onSnapshot(query(challengesRef, where('members', 'array-contains', uid)), (snapshot) => {
      setChallenges(parse(snapshot.docs));
      setChallengesLoaded(true);
    });
    const offInvited = onSnapshot(query(challengesRef, where('invited', 'array-contains', uid)), (snapshot) => {
      setInvitations(parse(snapshot.docs));
    });
    return () => {
      offMembers();
      offInvited();
    };
  }, [uid]);

  // Discussions
  const seenLastAt = useRef<Record<string, number> | null>(null);
  const friendsRef = useRef(friends);
  useLayoutEffect(() => {
    friendsRef.current = friends;
  }, [friends]);
  useEffect(() => {
    return onSnapshot(query(collection(db, 'conversations'), where('members', 'array-contains', uid)), (snapshot) => {
      const list: Conversation[] = snapshot.docs.flatMap((d) => {
        const data = d.data({ serverTimestamps: 'estimate' });
        if (!Array.isArray(data.members) || data.members.length !== 2) return [];
        const readAt: Record<string, Date> = {};
        for (const [k, v] of Object.entries(data.readAt ?? {})) if (v instanceof Timestamp) readAt[k] = v.toDate();
        return [{
          id: d.id,
          members: data.members,
          lastMessage: data.lastMessage ?? '',
          lastSender: data.lastSender ?? '',
          lastAt: toDate(data.lastAt),
          readAt,
          lastKind: data.lastKind,
        }];
      }).sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());

      const seen = seenLastAt.current;
      if (seen) {
        for (const c of list) {
          if (!isUnread(c, uid) || c.lastAt.getTime() <= (seen[c.id] ?? 0)) continue;
          const friendID = otherMember(c, uid);
          const friend = friendsRef.current.find((f) => f.id === friendID);
          if (!friend) continue;
          Notifier.message(friendID, c.lastKind === NUDGE_KIND ? `👊 ${friend.name} te relance` : friend.name, c.lastMessage);
        }
      }
      seenLastAt.current = Object.fromEntries(list.map((c) => [c.id, c.lastAt.getTime()]));
      setConversations(list);
    });
  }, [uid]);

  const unreadCount = useMemo(() => {
    const ids = new Set(friends.map((f) => f.id));
    return conversations.filter((c) => ids.has(otherMember(c, uid)) && isUnread(c, uid)).length;
  }, [conversations, friends, uid]);

  useEffect(() => {
    Notifier.setBadge(unreadCount);
  }, [unreadCount]);

  // Mes stats, publiées pour le classement (regroupées, pas à chaque tap)
  const isLoaded = goalsLoaded && logsLoaded;
  const stats = useMemo(() => (isLoaded ? computeStats(goals, logs) : emptyStats()), [isLoaded, goals, logs]);
  const hundred = useMemo<HundredState | null>(
    () => (profile.hundred && isLoaded ? hundredFromLogs(profile.hundred.start, goals, logs) : null),
    [profile.hundred, isLoaded, goals, logs],
  );
  const lastPublished = useRef('');
  useEffect(() => {
    if (!isLoaded) return;
    const timer = setTimeout(() => {
      const payload: Record<string, unknown> = {
        stats: {
          streak: stats.streak, bestStreak: stats.bestStreak, weekRate: stats.weekRate, todayRate: stats.todayRate,
          weekPoints: stats.weekPoints, muscle: stats.muscle, belly: stats.belly, updatedAt: serverTimestamp(),
        },
      };
      if (profile.hundred && hundred) payload['hundred.days'] = encodeHundred(hundred.statuses);
      const signature = JSON.stringify([stats.streak, stats.bestStreak, stats.weekRate, stats.todayRate, stats.weekPoints,
        stats.muscle, stats.belly, todayKey(), payload['hundred.days']]);
      if (signature === lastPublished.current) return;
      lastPublished.current = signature;
      updateDoc(me, payload).catch(() => { lastPublished.current = ''; });
    }, 1500);
    return () => clearTimeout(timer);
  }, [isLoaded, stats, hundred, me, profile.hundred]);

  // Chaque défi dont je suis membre a son objectif chez moi (sans doublon).
  useEffect(() => {
    if (!challengesLoaded || !isLoaded) return;
    const ids = new Set(challenges.map((c) => c.id));
    for (const goal of goals) {
      if (goal.challengeID && !ids.has(goal.challengeID)) updateDoc(doc(me, 'goals', goal.id), { challengeID: deleteField() });
    }
    for (const challenge of challenges) {
      const personal = goals.find((g) => !g.challengeID && sameTitle(g.title, challenge.title));
      const created = goals.find((g) => g.id === challenge.id);
      const linked = goals.find((g) => g.challengeID === challenge.id && g.id !== challenge.id);
      if (linked) {
        if (created) merge(created, linked);
      } else if (personal && created) {
        link(personal, challenge.id);
        merge(created, personal);
      } else if (personal) {
        link(personal, challenge.id);
      } else if (!created) {
        saveGoal({
          id: challenge.id, title: challenge.title, icon: challenge.icon, colorIndex: challenge.colorIndex,
          period: challenge.period, target: challenge.target, slots: challenge.slots, weekdays: [], isPublic: true,
          challengeID: challenge.id, createdAt: new Date(new Date().setHours(0, 0, 0, 0)), order: 0,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challengesLoaded, isLoaded, challenges, goals.length]);

  // MARK: Actions sur les objectifs

  const logsRef = useRef(logs);
  useLayoutEffect(() => {
    logsRef.current = logs;
  }, [logs]);
  const challengesRef = useRef(challenges);
  useLayoutEffect(() => {
    challengesRef.current = challenges;
  }, [challenges]);

  /** Mes validations des 60 derniers jours pour un objectif (envoyées au défi). */
  const challengeCounts = useCallback((goal: Goal, source: Logs = logsRef.current) => {
    const since = dayKey(addDays(new Date(), -60));
    const counts: Record<string, number> = {};
    for (const [key, log] of Object.entries(source)) {
      if (key < since) continue;
      const n = countFor(log, goal);
      if (n > 0) counts[key] = n;
    }
    return counts;
  }, []);

  const entryData = useCallback((counts: Record<string, number>) => ({
    name: profile.displayName,
    username: profile.username,
    colorIndex: profile.colorIndex,
    counts,
    streak: 0,
    updatedAt: serverTimestamp(),
  }), [profile.displayName, profile.username, profile.colorIndex]);

  const publishChallenge = useCallback((challengeID: string, counts: Record<string, number>) => {
    const challenge = challengesRef.current.find((c) => c.id === challengeID);
    if (!challenge) return;
    const data = { ...entryData(counts), streak: challengeStreak(challenge.period, challenge.target, counts) };
    setDoc(doc(db, 'challenges', challengeID, 'members', uid), data);
  }, [entryData, uid]);

  const afterLog = (goal: Goal, next: Logs) => {
    if (goal.challengeID) publishChallenge(goal.challengeID, challengeCounts(goal, next));
  };

  function add(delta: number, goal: Goal, date: Date) {
    const key = dayKey(date);
    const current = logsRef.current[key]?.counts[goal.id] ?? 0;
    const value = Math.max(0, Math.min(current + delta, 99));
    if (value === current) return;
    const log = logsRef.current[key] ?? { key, counts: {}, checked: {} };
    const next = { ...logsRef.current, [key]: { ...log, counts: { ...log.counts, [goal.id]: value } } };
    logsRef.current = next;
    setLogs(next);
    setDoc(doc(me, 'days', key), { date: key, counts: { [goal.id]: value } }, { merge: true });
    afterLog(goal, next);
  }

  function toggleSlot(index: number, goal: Goal, date: Date) {
    const key = dayKey(date);
    const set = new Set(logsRef.current[key]?.checked[goal.id] ?? []);
    if (set.has(index)) set.delete(index);
    else set.add(index);
    const list = [...set].sort((a, b) => a - b);
    const log = logsRef.current[key] ?? { key, counts: {}, checked: {} };
    const next = { ...logsRef.current, [key]: { ...log, checked: { ...log.checked, [goal.id]: list } } };
    logsRef.current = next;
    setLogs(next);
    setDoc(doc(me, 'days', key), { date: key, checked: { [goal.id]: list } }, { merge: true });
    afterLog(goal, next);
  }

  function goalData(goal: Goal) {
    const data: Record<string, unknown> = {
      title: goal.title, icon: goal.icon, colorIndex: goal.colorIndex, period: goal.period, target: goal.target,
      slots: goal.slots, weekdays: goal.weekdays, isPublic: goal.isPublic, createdAt: Timestamp.fromDate(goal.createdAt),
      order: goal.order,
    };
    if (goal.challengeID) data.challengeID = goal.challengeID;
    return data;
  }

  async function saveGoal(goal: Goal) {
    const next = { ...goal };
    if (!goals.some((g) => g.id === goal.id)) next.order = Math.max(0, ...goals.map((g) => g.order)) + 1;
    await setDoc(doc(me, 'goals', goal.id), goalData(next));
  }

  function link(goal: Goal, challengeID: string) {
    updateDoc(doc(me, 'goals', goal.id), { challengeID });
    publishChallenge(challengeID, challengeCounts({ ...goal, challengeID }));
  }

  /** Fusionne un objectif en double dans un autre (validations recopiées), puis le supprime. */
  function merge(duplicate: Goal, target: Goal) {
    for (const [key, log] of Object.entries(logsRef.current)) {
      const data: Record<string, unknown> = {};
      const n = log.counts[duplicate.id];
      if (n !== undefined && n > (log.counts[target.id] ?? 0)) data.counts = { [target.id]: n };
      const list = log.checked[duplicate.id];
      if (list) data.checked = { [target.id]: [...new Set([...list, ...(log.checked[target.id] ?? [])])].sort((a, b) => a - b) };
      if (Object.keys(data).length) setDoc(doc(me, 'days', key), data, { merge: true });
    }
    deleteDoc(doc(me, 'goals', duplicate.id));
  }

  // MARK: Défis communs

  async function createChallenge(input: Omit<Challenge, 'id' | 'owner' | 'members' | 'invited' | 'ownerName' | 'createdAt'>, invite: string[]) {
    const ref = doc(collection(db, 'challenges'));
    const batch = writeBatch(db);
    batch.set(ref, {
      title: input.title, icon: input.icon, colorIndex: input.colorIndex, period: input.period, target: input.target,
      slots: input.slots, owner: uid, ownerName: profile.displayName, members: [uid], invited: invite,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(ref, 'members', uid), entryData({}));
    await batch.commit();
  }

  async function leaveChallenge(challenge: Challenge) {
    const ref = doc(db, 'challenges', challenge.id);
    if (challenge.owner === uid) {
      await deleteDoc(doc(ref, 'members', uid)).catch(() => {});
      await deleteDoc(ref);
    } else {
      await deleteDoc(doc(ref, 'members', uid));
      await updateDoc(ref, { members: arrayRemove(uid) });
    }
    const goal = goals.find((g) => g.challengeID === challenge.id);
    if (goal) await deleteDoc(doc(me, 'goals', goal.id));
  }

  // MARK: Amis

  async function acceptRequest(request: FriendRequest) {
    const batch = writeBatch(db);
    const since = { since: serverTimestamp() };
    batch.set(doc(me, 'friends', request.fromID), since);
    batch.set(doc(db, 'users', request.fromID, 'friends', uid), since);
    batch.delete(doc(db, 'friendRequests', request.id));
    await batch.commit();
  }

  return {
    uid,
    profile,
    goals,
    logs,
    tasks,
    stats,
    hundred,
    isLoaded,
    friends,
    requests,
    challenges,
    challengesLoaded,
    invitations,
    conversations,
    unreadCount,
    pendingChat,
    setPendingChat,

    character: {
      muscle: stats.muscle,
      belly: stats.belly,
      today: stats.todayRate,
      awake: (() => {
        const log = logs[todayKey()];
        const goalChecked = !!log && goals.some((g) => countFor(log, g) > 0);
        return goalChecked || tasks.some((t) => t.day === todayKey() && t.isDone);
      })(),
    } satisfies CharacterState,

    friend: (id: string) => friends.find((f) => f.id === id),
    progress: (goal: Goal, date: Date) => progressOf(goal, date, logs),
    count: (goal: Goal, date: Date) => countFor(logs[dayKey(date)], goal),
    checked: (goal: Goal, date: Date) => new Set(logs[dayKey(date)]?.checked[goal.id] ?? []),
    tasksOn: (date: Date) => {
      const key = dayKey(date);
      return tasks.filter((t) => t.day === key).sort((a, b) => {
        if (a.isDone !== b.isDone) return a.isDone ? 1 : -1;
        if (a.time && b.time) return a.time.getTime() - b.time.getTime();
        if (a.time) return -1;
        if (b.time) return 1;
        return a.title.localeCompare(b.title, 'fr');
      });
    },

    add,
    toggleSlot,
    saveGoal,
    newID: (name: 'goals' | 'tasks') => doc(collection(me, name)).id,
    deleteGoal: (goal: Goal) => deleteDoc(doc(me, 'goals', goal.id)),

    async saveTask(task: TaskItem) {
      await setDoc(doc(me, 'tasks', task.id), {
        title: task.title, day: task.day, notes: task.notes, done: task.isDone,
        remind: task.remind && task.time !== null, time: task.time ? Timestamp.fromDate(task.time) : null,
      });
    },
    toggleTask(task: TaskItem) {
      setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, isDone: !t.isDone } : t)));
      updateDoc(doc(me, 'tasks', task.id), { done: !task.isDone });
    },
    deleteTask(task: TaskItem) {
      setTasks((list) => list.filter((t) => t.id !== task.id));
      deleteDoc(doc(me, 'tasks', task.id));
    },

    createChallenge,
    leaveChallenge,
    inviteToChallenge: (ids: string[], challenge: Challenge) =>
      updateDoc(doc(db, 'challenges', challenge.id), { invited: arrayUnion(...ids) }),
    async acceptChallenge(challenge: Challenge) {
      const ref = doc(db, 'challenges', challenge.id);
      await updateDoc(ref, { members: arrayUnion(uid), invited: arrayRemove(uid) });
      await setDoc(doc(ref, 'members', uid), entryData({}));
    },
    declineChallenge: (challenge: Challenge) =>
      updateDoc(doc(db, 'challenges', challenge.id), { invited: arrayRemove(uid) }),

    /** Ajoute un ami par son pseudo : demande envoyée, ou ajout direct s'il m'avait déjà demandé. */
    async addFriend(raw: string): Promise<'added' | 'requestSent'> {
      const username = Username.normalize(raw);
      if (!username) throw new AuthError('Entre un pseudo.');
      if (username === profile.username) throw new AuthError("Tu ne peux pas t'ajouter toi-même.");
      if (friends.some((f) => f.username.toLowerCase() === username)) throw new AuthError('Cette personne est déjà dans tes amis.');
      const lookup = await getDoc(doc(db, 'usernames', username));
      const otherID = lookup.data()?.uid as string | undefined;
      if (!otherID) throw new AuthError('Aucun utilisateur avec ce pseudo.');
      if (otherID === uid) throw new AuthError("Tu ne peux pas t'ajouter toi-même.");
      if ((await getDoc(doc(me, 'friends', otherID))).exists()) throw new AuthError('Cette personne est déjà dans tes amis.');
      const incomingID = `${otherID}_${uid}`;
      const incoming = await getDoc(doc(db, 'friendRequests', incomingID)).catch(() => null);
      if (incoming?.exists()) {
        await acceptRequest({ id: incomingID, fromID: otherID, name: '', username, colorIndex: 0 });
        return 'added';
      }
      const outgoing = doc(db, 'friendRequests', `${uid}_${otherID}`);
      const existing = await getDoc(outgoing).catch(() => null);
      if (existing?.exists()) throw new AuthError('Tu lui as déjà envoyé une demande.');
      await setDoc(outgoing, {
        from: uid, to: otherID, fromName: profile.displayName, fromUsername: profile.username,
        fromColor: profile.colorIndex, createdAt: serverTimestamp(),
      });
      return 'requestSent';
    },
    acceptRequest,
    declineRequest: (request: FriendRequest) => deleteDoc(doc(db, 'friendRequests', request.id)),
    async removeFriend(friend: Friend) {
      const batch = writeBatch(db);
      batch.delete(doc(me, 'friends', friend.id));
      batch.delete(doc(db, 'users', friend.id, 'friends', uid));
      await batch.commit();
    },
    toggleFavorite: (friend: Friend) => updateDoc(doc(me, 'friends', friend.id), { favorite: !friend.isFavorite }),
    rename(friend: Friend, nickname: string) {
      const trimmed = nickname.trim();
      return updateDoc(doc(me, 'friends', friend.id), {
        nickname: !trimmed || trimmed === friend.realName ? deleteField() : trimmed.slice(0, 30),
      });
    },
  };
}

export function SessionProvider({ profile, children }: { profile: UserProfile; children: ReactNode }) {
  const value = useSessionService(profile);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('SessionProvider manquant');
  return context;
}

// MARK: - Messages

async function writeMessage(text: string, kind: string | undefined, from: string, to: string) {
  const conversation = doc(db, 'conversations', conversationID(from, to));
  const message: Record<string, unknown> = { sender: from, text, createdAt: serverTimestamp() };
  if (kind) message.kind = kind;
  const batch = writeBatch(db);
  batch.set(doc(collection(conversation, 'messages')), message);
  batch.set(conversation, {
    members: [from, to].sort(),
    lastMessage: text.slice(0, 200),
    lastSender: from,
    lastKind: kind ?? 'text',
    lastAt: serverTimestamp(),
    readAt: { [from]: serverTimestamp() },
  }, { merge: true });
  await batch.commit();
}

export const Chat = {
  send(text: string, from: string, to: string) {
    const trimmed = text.trim();
    if (!trimmed) return Promise.resolve();
    return writeMessage(trimmed.slice(0, 2000), undefined, from, to);
  },

  /** Relance 👊 : une par ami et par sujet toutes les 10 minutes. */
  async nudge(from: string, to: string, about: string) {
    const key = `nudge.${to}.${about}`;
    const last = Number(await AsyncStorage.getItem(key)) || 0;
    if (Date.now() - last < 600_000) throw new AuthError("Tu l'as déjà relancé il y a moins de 10 minutes 😉");
    await writeMessage(`👊 N'oublie pas : ${about} !`, NUDGE_KIND, from, to);
    await AsyncStorage.setItem(key, String(Date.now()));
  },

  async canNudge(to: string, about: string) {
    const last = Number(await AsyncStorage.getItem(`nudge.${to}.${about}`)) || 0;
    return Date.now() - last >= 600_000;
  },

  /** Écoute une discussion. */
  listen(myID: string, friendID: string, onChange: (messages: ChatMessage[]) => void) {
    const conversation = doc(db, 'conversations', conversationID(myID, friendID));
    let lastMarked = '';
    return onSnapshot(query(collection(conversation, 'messages'), orderBy('createdAt'), limitToLast(300)), { includeMetadataChanges: true }, (snapshot) => {
      const messages = snapshot.docs.map((d) => {
        const data = d.data({ serverTimestamps: 'estimate' });
        return {
          id: d.id,
          senderID: data.sender ?? '',
          text: data.text ?? '',
          date: toDate(data.createdAt),
          isPending: d.metadata.hasPendingWrites,
          kind: data.kind,
        } satisfies ChatMessage;
      });
      onChange(messages);
      const last = messages[messages.length - 1];
      if (last && last.senderID !== myID && !last.isPending && last.id !== lastMarked) {
        lastMarked = last.id;
        updateDoc(conversation, { [`readAt.${myID}`]: serverTimestamp() }).catch(() => {});
      }
    });
  },
};

// MARK: - Progression d'un ami (objectifs publics + journées)

export function useFriendProgress(friendID: string | null, days = 35) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [logs, setLogs] = useState<Logs>({});
  const [isLoaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!friendID) return;
    const user = doc(db, 'users', friendID);
    const offGoals = onSnapshot(query(collection(user, 'goals'), where('isPublic', '==', true)), (snapshot) => {
      setGoals(sortGoals(snapshot.docs.map((d) => goalFrom(d.id, d.data())).filter((g): g is Goal => !!g)));
      setLoaded(true);
      setFailed(false);
    }, () => {
      setFailed(true);
      setLoaded(true);
    });
    const offDays = onSnapshot(query(collection(user, 'days'), where('date', '>=', dayKey(addDays(new Date(), -days)))), (snapshot) => {
      const next: Logs = {};
      for (const d of snapshot.docs) next[d.id] = logFrom(d.id, d.data());
      setLogs(next);
    }, () => {});
    return () => {
      offGoals();
      offDays();
    };
  }, [friendID, days]);
  return { goals, logs, isLoaded, failed };
}

/** Progression de tous les membres d'un défi commun. */
export function useChallengeRoom(challengeID: string) {
  const [entries, setEntries] = useState<ChallengeEntry[]>([]);
  const [isLoaded, setLoaded] = useState(false);
  useEffect(() => onSnapshot(collection(db, 'challenges', challengeID, 'members'), (snapshot) => {
    setEntries(snapshot.docs.map((d) => ({
      id: d.id,
      name: d.data().name ?? '',
      username: d.data().username ?? '',
      colorIndex: d.data().colorIndex ?? 0,
      counts: d.data().counts ?? {},
      streak: d.data().streak ?? 0,
    })));
    setLoaded(true);
  }, () => setLoaded(true)), [challengeID]);
  return { entries, isLoaded };
}

export type { DayKey };

import * as Notifications from 'expo-notifications';
import type { TaskItem } from '@/model/types';

/** Notifications locales (pas de push serveur) : messages reçus pendant que l'app est ouverte, rappels des tâches. */

let currentChat: string | null = null;
let openChat: ((friendID: string) => void) | null = null;
let pendingOpen: string | null = null;
const scheduled = new Map<string, number>();

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const friendID = notification.request.content.data?.friendID;
    const hidden = typeof friendID === 'string' && friendID === currentChat;
    return { shouldShowBanner: !hidden, shouldShowList: !hidden, shouldPlaySound: !hidden, shouldSetBadge: false };
  },
});

Notifications.addNotificationResponseReceivedListener((response) => {
  const friendID = response.notification.request.content.data?.friendID;
  if (typeof friendID !== 'string') return;
  if (openChat) openChat(friendID);
  else pendingOpen = friendID;
});

export const Notifier = {
  async requestPermission() {
    try {
      await Notifications.requestPermissionsAsync();
    } catch {}
  },

  setCurrentChat(friendID: string | null) {
    currentChat = friendID;
  },

  setOpenChat(handler: ((friendID: string) => void) | null) {
    openChat = handler;
    if (handler && pendingOpen) {
      handler(pendingOpen);
      pendingOpen = null;
    }
  },

  message(friendID: string, title: string, body: string) {
    Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true, data: { friendID }, threadIdentifier: friendID } as Notifications.NotificationContentInput,
      trigger: null,
    }).catch(() => {});
  },

  async clear(friendID: string) {
    try {
      const delivered = await Notifications.getPresentedNotificationsAsync();
      for (const n of delivered) {
        if (n.request.content.data?.friendID === friendID) await Notifications.dismissNotificationAsync(n.request.identifier);
      }
    } catch {}
  },

  /** Programme une notif à l'heure de chaque tâche « rappel » à venir, et retire les autres. */
  syncReminders(tasks: TaskItem[]) {
    const wanted = new Map<string, { task: TaskItem; due: Date }>();
    for (const task of tasks) {
      if (!task.remind || task.isDone || !task.time) continue;
      const [y, m, d] = task.day.split('-').map(Number);
      const due = new Date(y, m - 1, d, task.time.getHours(), task.time.getMinutes());
      if (due.getTime() > Date.now()) wanted.set(`task-${task.id}`, { task, due });
    }
    for (const id of [...scheduled.keys()]) {
      if (!wanted.has(id)) {
        Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
        scheduled.delete(id);
      }
    }
    for (const [id, { task, due }] of wanted) {
      if (scheduled.get(id) === due.getTime()) continue;
      scheduled.set(id, due.getTime());
      Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title: `⏰ ${task.title}`, body: task.notes || "C'est l'heure !", sound: true },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: due },
      }).catch(() => scheduled.delete(id));
    }
  },

  clearReminders() {
    for (const id of scheduled.keys()) Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
    scheduled.clear();
  },

  setBadge(count: number) {
    Notifications.setBadgeCountAsync(count).catch(() => {});
  },
};

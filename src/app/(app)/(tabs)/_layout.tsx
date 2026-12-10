import { Tabs } from 'expo-router/js-tabs';
import { Icon } from '@/components/Icon';
import { useSession } from '@/store/session';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const t = useTheme();
  const session = useSession();
  const pending = session.requests.length + session.invitations.length;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: t.mode === 'dark' ? t.brand.orange : t.brand.ink,
      tabBarInactiveTintColor: t.color.textMuted,
      tabBarStyle: { backgroundColor: t.color.surface, borderTopColor: t.color.border },
      tabBarLabelStyle: { fontFamily: t.type.label.fontFamily, fontSize: 10, letterSpacing: 0.4 },
      sceneStyle: { backgroundColor: t.color.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: "Aujourd'hui", tabBarIcon: ({ color }) => <Icon name="sun.max.fill" size={22} color={String(color)} /> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progrès', tabBarIcon: ({ color }) => <Icon name="chart.line.uptrend.xyaxis" size={22} color={String(color)} /> }} />
      <Tabs.Screen name="friends" options={{
        title: 'Amis', tabBarBadge: pending || undefined, tabBarBadgeStyle: { backgroundColor: t.brand.orange, color: t.brand.ink },
        tabBarIcon: ({ color }) => <Icon name="person.2.fill" size={22} color={String(color)} />,
      }} />
      <Tabs.Screen name="messages" options={{
        title: 'Messages', tabBarBadge: session.unreadCount || undefined, tabBarBadgeStyle: { backgroundColor: t.brand.orange, color: t.brand.ink },
        tabBarIcon: ({ color }) => <Icon name="bubble.left.and.bubble.right.fill" size={22} color={String(color)} />,
      }} />
    </Tabs>
  );
}

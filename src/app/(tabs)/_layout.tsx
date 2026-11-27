import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { colors } from '@/lib/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarStyle: {
          backgroundColor: colors.paperElevated,
          borderTopColor: colors.rule,
          borderTopWidth: 1,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        sceneStyle: {
          backgroundColor: colors.paper,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Caderno',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="folhas"
        options={{
          title: 'Folhas',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="documents-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="modelos"
        options={{
          title: 'Modelos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sparkles-outline" color={color as string} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="ajustes"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" color={color as string} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

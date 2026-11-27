import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DashboardScreen from './DashboardScreen';
import ScheduleScreen from './ScheduleScreen';
import RequestsScreen from './RequestsScreen';
import PartsScreen from './PartsScreen';
import ProfileScreen from './ProfileScreen';
import NotificationsScreen from './NotificationsScreen';
import { colors } from '../theme';

const routes = [
  { name: 'Dashboard', icon: 'view-dashboard-outline', component: DashboardScreen },
  { name: 'Schedule', icon: 'calendar-month-outline', component: ScheduleScreen },
  { name: 'Requests', icon: 'inbox-arrow-down-outline', component: RequestsScreen },
  { name: 'Parts', icon: 'package-variant-closed', component: PartsScreen },
  { name: 'Garage', icon: 'garage-variant', component: ProfileScreen },
  { name: 'Alerts', icon: 'bell-outline', component: NotificationsScreen },
];

export default function Tabs() {
  const [activeRoute, setActiveRoute] = useState('Dashboard');
  const navigation = { navigate: setActiveRoute };

  return (
    <View style={styles.container}>
      {routes.map(({ name, component: Screen }) => (
        <View key={name} style={[styles.screen, activeRoute !== name && styles.hiddenScreen]}>
          <Screen navigation={navigation} />
        </View>
      ))}
      <View style={styles.tabBar}>
        {routes.map(({ name, icon }) => {
          const selected = activeRoute === name;
          return (
            <TouchableOpacity
              key={name}
              onPress={() => setActiveRoute(name)}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityLabel={name}
              accessibilityState={{ selected }}
            >
              <MaterialCommunityIcons name={icon} size={21} color={selected ? colors.green : colors.muted} />
              <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = {
  container: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
  hiddenScreen: { display: 'none' },
  tabBar: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 5,
    paddingTop: 5,
    paddingBottom: 5,
  },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { color: colors.muted, fontSize: 9, fontWeight: '700', marginTop: 3 },
  tabLabelSelected: { color: colors.green, fontWeight: '900' },
};

import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer, useNavigation, useNavigationState } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DashboardScreen from './DashboardScreen';
import ScheduleScreen from './ScheduleScreen';
import RequestsScreen from './RequestsScreen';
import PartsScreen from './PartsScreen';
import ProfileScreen from './ProfileScreen';
import NotificationsScreen from './NotificationsScreen';
import { colors } from '../theme';

const Stack = createStackNavigator();

const routes = [
  { name: 'Dashboard', icon: 'view-dashboard-outline', component: DashboardScreen },
  { name: 'Schedule', icon: 'calendar-month-outline', component: ScheduleScreen },
  { name: 'Requests', icon: 'inbox-arrow-down-outline', component: RequestsScreen },
  { name: 'Parts', icon: 'package-variant-closed', component: PartsScreen },
  { name: 'Garage', icon: 'garage-variant', component: ProfileScreen },
  { name: 'Alerts', icon: 'bell-outline', component: NotificationsScreen },
];

const linking = {
  prefixes: ['emecho://', 'exp://', 'http://localhost:19006', 'http://127.0.0.1:19006'],
  config: {
    screens: {
      Dashboard: 'dashboard',
      Schedule: 'schedule',
      Requests: 'requests',
      Parts: 'parts',
      Garage: 'garage',
      Alerts: 'alerts',
    },
  },
};

function PageNavigation() {
  const navigation = useNavigation();
  const selectedRoute = useNavigationState((state) => state.routes[state.index].name);
  return (
    <View style={styles.tabBar}>
      {routes.map(({ name, icon }) => {
        const selected = selectedRoute === name;
        return (
          <TouchableOpacity
            key={name}
            onPress={() => navigation.navigate(name)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityLabel={name}
            accessibilityState={{ selected }}
          >
            <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
              <MaterialCommunityIcons name={icon} size={20} color={selected ? colors.green : colors.muted} />
            </View>
            <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function RouteLayout({ Screen, ...screenProps }) {
  return (
    <View style={styles.container}>
      <Screen {...screenProps} />
      <PageNavigation />
    </View>
  );
}

export default function Tabs() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator initialRouteName="Dashboard" screenOptions={{ headerShown: false }}>
        {routes.map(({ name, component }) => (
          <Stack.Screen
            key={name}
            name={name}
            component={(screenProps) => <RouteLayout Screen={component} {...screenProps} />}
          />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = {
  container: { flex: 1, backgroundColor: colors.background },
  tabBar: {
    position: Platform.OS === 'web' ? 'fixed' : 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 4,
    paddingTop: 5,
    paddingBottom: 5,
    zIndex: 10,
    elevation: 8,
    shadowColor: '#14251C',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
  },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  iconWrap: {
    width: 34,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
  },
  iconWrapSelected: { backgroundColor: colors.greenTint },
  tabLabel: { color: colors.muted, fontSize: 9, fontWeight: '700', marginTop: 3 },
  tabLabelSelected: { color: colors.green, fontWeight: '900' },
};

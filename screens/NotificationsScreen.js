import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { ActionButton, Page, PageTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

export default function NotificationsScreen() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useGarage();
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <Page>
      <TopBar />
      <PageTitle
        eyebrow="WORKSHOP UPDATES"
        title="Notifications"
        subtitle={`${unread} unread update${unread === 1 ? '' : 's'} across requests, jobs, and parts.`}
        action={unread ? <ActionButton label="Mark all read" icon="check-all" onPress={markAllNotificationsRead} compact /> : null}
      />
      {notifications.length ? notifications.map((item) => (
        <TouchableOpacity
          key={item.id}
          onPress={() => markNotificationRead(item.id)}
          activeOpacity={0.8}
          style={[styles.notification, !item.read && styles.unread]}
          accessibilityRole="button"
        >
          <View style={[styles.icon, item.read && styles.readIcon]}>
            <MaterialCommunityIcons name="bell-outline" size={18} color={item.read ? colors.muted : colors.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.message}>{item.message}</Text>
            <Text style={styles.time}>{item.at ? new Date(item.at).toLocaleString('en-IN') : 'Just now'}</Text>
          </View>
          {!item.read && <View style={styles.dot} />}
        </TouchableOpacity>
      )) : (
        <View style={styles.empty}>
          <MaterialCommunityIcons name="bell-check-outline" size={30} color={colors.green} />
          <Text style={styles.emptyTitle}>You’re all caught up</Text>
          <Text style={styles.emptyText}>Request and job updates will appear here.</Text>
        </View>
      )}
    </Page>
  );
}

const styles = {
  notification: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.line, padding: 13, marginBottom: 9 },
  unread: { borderColor: '#C7DCCB', backgroundColor: '#F7FBF7' },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.greenTint, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  readIcon: { backgroundColor: colors.surfaceMuted },
  title: { color: colors.ink, fontSize: 12, fontWeight: '900' },
  message: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  time: { color: colors.muted, fontSize: 9, marginTop: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green, marginLeft: 8, marginTop: 4 },
  empty: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 28 },
  emptyTitle: { color: colors.ink, fontSize: 14, fontWeight: '900', marginTop: 9 },
  emptyText: { color: colors.muted, fontSize: 10, marginTop: 5 },
};

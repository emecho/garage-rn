import React from 'react';
import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { useAuth } from '../context/AuthContext';
import { AppointmentCard, RequestCard } from '../components/JobCards';
import { ActionButton, Page, PageTitle, SectionTitle, StatCard, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

export default function DashboardScreen({ navigation }) {
  const { appointments, requests, declineRequest, updateJobStatus, parts, loading, syncError } = useGarage();
  const { user } = useAuth();
  const activeJobs = appointments.filter((item) => !['Completed', 'Cancelled'].includes(item.status));
  const newRequests = requests.filter((item) => item.status === 'New');
  const lowStock = parts.filter((part) => part.stock <= part.minimum);
  const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <Page>
      <TopBar />
      <PageTitle eyebrow={date} title={`Welcome, ${user.name}`} subtitle="Here’s what’s happening at your workshop today." />

      {syncError ? (
        <View style={styles.syncError}>
          <Text style={styles.syncErrorTitle}>Could not sync workshop data</Text>
          <Text style={styles.syncErrorText}>{syncError}</Text>
        </View>
      ) : loading ? (
        <View style={styles.syncError}>
          <Text style={styles.syncErrorText}>Loading your authorized workshop data…</Text>
        </View>
      ) : null}

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <View style={styles.openBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.openText}>WORKSHOP OPEN</Text>
          </View>
          <Text style={styles.heroTitle}>A better day{'\n'}starts in the bay.</Text>
          <Text style={styles.heroSubtitle}>Your team is ready. Keep every job moving.</Text>
        </View>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name="car" size={54} color={colors.lime} />
        </View>
        <View style={styles.capacity}>
          <View style={styles.capacityLabel}>
            <Text style={styles.capacityText}>BAY CAPACITY</Text>
            <Text style={styles.capacityText}>{activeJobs.length} / 6 vehicles</Text>
          </View>
          <View style={styles.capacityTrack}>
            <View style={[styles.capacityFill, { width: `${Math.min(activeJobs.length / 6 * 100, 100)}%` }]} />
          </View>
        </View>
      </View>

      <View style={styles.stats}>
        <StatCard icon="car-multiple" label="In workshop" value={activeJobs.length} note="Across all service bays" />
        <StatCard icon="calendar-check-outline" label="Today's bookings" value={appointments.length} note="Scheduled jobs" />
        <StatCard icon="inbox-arrow-down-outline" label="New requests" value={newRequests.length} note="Need your response" tone="orange" />
      </View>

      <View style={styles.quickActions}>
        <ActionButton label="Open schedule" icon="calendar-month-outline" onPress={() => navigation.navigate('Schedule')} compact />
        <ActionButton label="Order parts" icon="package-variant-closed" onPress={() => navigation.navigate('Parts')} variant="secondary" compact />
      </View>

      <SectionTitle title="Customer requests" actionLabel="View all" onAction={() => navigation.navigate('Requests')} />
      {newRequests.length ? (
        <RequestCard
          request={newRequests[0]}
          onAccept={() => navigation.navigate('Requests')}
          onDecline={() => declineRequest(newRequests[0].id)}
        />
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>You’re all caught up. New customer requests will appear here.</Text>
        </View>
      )}

      <SectionTitle title="Today in the workshop" actionLabel="Full schedule" onAction={() => navigation.navigate('Schedule')} />
      {activeJobs.slice(0, 3).map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          onStart={() => updateJobStatus(appointment.id, 'In progress')}
          onComplete={() => updateJobStatus(appointment.id, 'Completed')}
          showCustomer={false}
        />
      ))}

      <View style={styles.partsNotice}>
        <View style={styles.noticeIcon}>
          <MaterialCommunityIcons name="package-variant" size={20} color={colors.orange} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.noticeTitle}>{lowStock.length} parts need attention</Text>
          <Text style={styles.noticeBody}>Restock early so no repair has to wait.</Text>
        </View>
        <ActionButton label="Review" onPress={() => navigation.navigate('Parts')} variant="secondary" compact />
      </View>
      <Text style={styles.demoNote}>Secure workshop session · Data access is limited to your accredited garage.</Text>
    </Page>
  );
}

const styles = {
  hero: {
    backgroundColor: colors.greenDark,
    minHeight: 220,
    borderRadius: 22,
    padding: 21,
    overflow: 'hidden',
    marginBottom: 15,
  },
  heroCopy: { maxWidth: 310, zIndex: 1 },
  openBadge: { flexDirection: 'row', alignItems: 'center' },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.lime, marginRight: 7 },
  openText: { color: colors.lime, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  heroTitle: { color: '#FFFFFF', fontSize: 27, lineHeight: 31, fontWeight: '900', marginTop: 14, letterSpacing: -0.5 },
  heroSubtitle: { color: '#C4D5C9', fontSize: 11, marginTop: 9 },
  heroIcon: {
    position: 'absolute',
    right: 23,
    top: 33,
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  capacity: { marginTop: 22 },
  capacityLabel: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  capacityText: { color: '#C4D5C9', fontSize: 9, fontWeight: '800' },
  capacityTrack: { height: 5, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden' },
  capacityFill: { height: 5, borderRadius: 4, backgroundColor: colors.lime },
  stats: { flexDirection: 'row', flexWrap: 'wrap', marginRight: -9 },
  quickActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 7 },
  emptyCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: colors.line },
  emptyText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  partsNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F2',
    borderWidth: 1,
    borderColor: '#F3E2D3',
    borderRadius: 16,
    padding: 13,
    marginTop: 17,
  },
  noticeIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.orangeTint, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  noticeTitle: { color: colors.ink, fontWeight: '800', fontSize: 11 },
  noticeBody: { color: colors.muted, fontSize: 10, marginTop: 3 },
  demoNote: { color: colors.muted, textAlign: 'center', fontSize: 9, marginTop: 20 },
  syncError: { backgroundColor: colors.orangeTint, borderWidth: 1, borderColor: '#F3E2D3', borderRadius: 13, padding: 13, marginBottom: 14 },
  syncErrorTitle: { color: colors.orange, fontSize: 11, fontWeight: '900' },
  syncErrorText: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
};

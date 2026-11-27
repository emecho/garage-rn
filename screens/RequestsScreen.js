import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { RequestCard } from '../components/JobCards';
import { Page, PageTitle, SectionTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

const filters = ['New', 'Accepted', 'Declined', 'All'];

export default function RequestsScreen() {
  const { requests, acceptRequest, declineRequest, quoteRequest, invoiceRequest, updateRequestStatus } = useGarage();
  const [filter, setFilter] = useState('New');
  const newCount = requests.filter((request) => request.status === 'New').length;
  const visibleRequests = filter === 'All'
    ? requests
    : requests.filter((request) => request.status === filter);

  return (
    <Page>
      <TopBar />
      <PageTitle
        eyebrow="CUSTOMER INBOX"
        title="Service requests"
        subtitle="Respond, connect, and turn a request into a scheduled job."
      />

      <View style={styles.inboxBanner}>
        <View style={styles.inboxIcon}>
          <MaterialCommunityIcons name="inbox-arrow-down-outline" size={21} color={colors.greenDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>{newCount} {newCount === 1 ? 'request' : 'requests'} waiting for you</Text>
          <Text style={styles.bannerBody}>Accepting adds the customer and vehicle to your schedule.</Text>
        </View>
      </View>

      <SectionTitle title="Your inbox" />
      <View style={styles.filterRow}>
        {filters.map((item) => {
          const selected = filter === item;
          const count = item === 'All' ? requests.length : requests.filter((request) => request.status === item).length;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterChip, selected && styles.filterChipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item} · {count}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {visibleRequests.length ? visibleRequests.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          onAccept={() => acceptRequest(request.id)}
          onDecline={() => declineRequest(request.id)}
          onQuote={request.status === 'Accepted' ? () => quoteRequest(request.id) : undefined}
          onInvoice={request.status === 'Accepted' ? () => invoiceRequest(request.id) : undefined}
          onStartJob={request.status === 'Accepted' ? () => updateRequestStatus(request.id, 'in_progress', 'Technician started the repair') : undefined}
        />
      )) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="inbox-outline" size={30} color={colors.green} />
          <Text style={styles.emptyTitle}>Nothing in this view</Text>
          <Text style={styles.emptyBody}>New customer requests will show here as they come in.</Text>
        </View>
      )}
      <Text style={styles.disclaimer}>Customer requests shown here are sample data. Connect a garage backend to receive live requests.</Text>
    </Page>
  );
}

const styles = {
  inboxBanner: { backgroundColor: colors.greenTint, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center' },
  inboxIcon: { width: 40, height: 40, backgroundColor: '#FFFFFF', borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  bannerTitle: { color: colors.ink, fontSize: 12, fontWeight: '900' },
  bannerBody: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 13 },
  filterChip: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 7, marginBottom: 6, borderWidth: 1, borderColor: colors.line },
  filterChipSelected: { backgroundColor: colors.greenDark, borderColor: colors.greenDark },
  filterText: { color: colors.muted, fontSize: 10, fontWeight: '800' },
  filterTextSelected: { color: '#FFFFFF' },
  emptyState: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.line, alignItems: 'center', padding: 25 },
  emptyTitle: { color: colors.ink, fontSize: 14, fontWeight: '800', marginTop: 9 },
  emptyBody: { color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 5, lineHeight: 17 },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 8 },
};

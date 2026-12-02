import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { RequestCard } from '../components/JobCards';
import { ActionButton, Page, PageTitle, SectionTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

const filters = ['New', 'Accepted', 'In progress', 'Completed', 'Awaiting payment', 'Declined', 'All'];

export default function RequestsScreen() {
  const { requests, acceptRequest, getAvailability, declineRequest, quoteRequest, invoiceRequest, startRequestJob } = useGarage();
  const [filter, setFilter] = useState('New');
  const [pendingRequest, setPendingRequest] = useState(null);
  const [slotDate, setSlotDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [acceptanceError, setAcceptanceError] = useState('');
  const [acceptanceSubmitting, setAcceptanceSubmitting] = useState(false);
  const newCount = requests.filter((request) => request.status === 'New').length;
  const visibleRequests = filter === 'All'
    ? requests
    : requests.filter((request) => request.status === filter);

  const loadAvailability = async (date, preferredTime) => {
    setAvailabilityLoading(true);
    setAcceptanceError('');
    setAvailableSlots([]);
    setSelectedSlot(null);
    try {
      const result = await getAvailability(date, 60);
      const slots = (result.slots || []).filter((slot) => slot.available);
      setAvailableSlots(slots);
      setSelectedSlot(
        slots.find((slot) => slot.startTime === preferredTime) || slots[0] || null
      );
      if (!slots.length) setAcceptanceError('No one-hour appointment slots are available on this date.');
    } catch (error) {
      setAcceptanceError(error.message);
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const openAcceptance = (request) => {
    const date = request.preferredDate || new Date().toISOString().slice(0, 10);
    setPendingRequest(request);
    setSlotDate(date);
    loadAvailability(date, request.preferredSlotTime);
  };

  const confirmAcceptance = async () => {
    if (!pendingRequest || !selectedSlot) return;
    setAcceptanceSubmitting(true);
    setAcceptanceError('');
    try {
      const result = await acceptRequest(pendingRequest.id, {
        date: selectedSlot.date,
        time: selectedSlot.startTime,
        durationMinutes: selectedSlot.durationMinutes,
        technicianId: selectedSlot.technicianId,
        bayId: selectedSlot.bayId,
      });
      if (result && result.error) {
        setAcceptanceError(result.error);
        return;
      }
      setPendingRequest(null);
    } finally {
      setAcceptanceSubmitting(false);
    }
  };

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
          onAccept={() => openAcceptance(request)}
          onDecline={() => declineRequest(request.id)}
          onQuote={request.status === 'Accepted' ? () => quoteRequest(request.id) : undefined}
          onInvoice={request.status === 'Completed' && !request.invoice ? () => invoiceRequest(request.id) : undefined}
          onStartJob={request.status === 'Accepted' ? () => startRequestJob(request.id) : undefined}
        />
      )) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="inbox-outline" size={30} color={colors.green} />
          <Text style={styles.emptyTitle}>Nothing in this view</Text>
          <Text style={styles.emptyBody}>New customer requests will show here as they come in.</Text>
        </View>
      )}
      <Text style={styles.disclaimer}>Customer requests shown here are sample data. Connect a garage backend to receive live requests.</Text>

      <Modal visible={!!pendingRequest} transparent animationType="slide" onRequestClose={() => setPendingRequest(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalEyebrow}>CAPACITY-AWARE SCHEDULING</Text>
                <Text style={styles.modalTitle}>Choose an appointment</Text>
                {!!pendingRequest && <Text style={styles.modalSubtitle}>{pendingRequest.customer} · 60 minutes</Text>}
              </View>
              <TouchableOpacity onPress={() => setPendingRequest(null)} accessibilityRole="button" accessibilityLabel="Close">
                <MaterialCommunityIcons name="close" size={22} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.fieldLabel}>Appointment date</Text>
            <View style={styles.dateRow}>
              <TextInput
                value={slotDate}
                editable={!availabilityLoading}
                onChangeText={(value) => {
                  setSlotDate(value);
                  setAvailableSlots([]);
                  setSelectedSlot(null);
                  setAcceptanceError('');
                }}
                placeholder="YYYY-MM-DD"
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                autoCapitalize="none"
              />
              <ActionButton
                label="Check"
                icon="refresh"
                compact
                onPress={() => loadAvailability(slotDate, pendingRequest && pendingRequest.preferredSlotTime)}
                disabled={availabilityLoading || !slotDate}
              />
            </View>
            <Text style={styles.fieldLabel}>Available start times</Text>
            {availabilityLoading ? (
              <Text style={styles.helperText}>Checking technicians and service bays...</Text>
            ) : availableSlots.length ? (
              <ScrollView style={styles.slotList} contentContainerStyle={styles.slotListContent} keyboardShouldPersistTaps="handled">
                {availableSlots.map((slot) => {
                  const selected = selectedSlot && selectedSlot.startTime === slot.startTime;
                  return (
                    <TouchableOpacity
                      key={slot.startTime}
                      onPress={() => setSelectedSlot(slot)}
                      style={[styles.slotChip, selected && styles.slotChipSelected]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Text style={[styles.slotTime, selected && styles.slotTextSelected]}>{slot.startTime}</Text>
                      <Text style={[styles.slotMeta, selected && styles.slotTextSelected]}>Ends {slot.endTime}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : (
              <Text style={styles.helperText}>Choose a date and check the workshop calendar for free slots.</Text>
            )}
            {!!selectedSlot && (
              <Text style={styles.assignmentHint}>
                {selectedSlot.technicianId} · {selectedSlot.bayId} will be reserved automatically.
              </Text>
            )}
            {!!acceptanceError && <Text style={styles.errorText}>{acceptanceError}</Text>}
            <View style={styles.modalActions}>
              <ActionButton label="Cancel" variant="secondary" onPress={() => setPendingRequest(null)} />
              <ActionButton
                label={acceptanceSubmitting ? 'Scheduling...' : 'Accept & schedule'}
                icon="check"
                onPress={confirmAcceptance}
                disabled={!selectedSlot || availabilityLoading || acceptanceSubmitting}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,35,28,0.55)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: colors.background, borderRadius: 22, padding: 19, maxWidth: 520, width: '100%', alignSelf: 'center', maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  modalEyebrow: { color: colors.green, fontWeight: '900', fontSize: 9, letterSpacing: 1.2 },
  modalTitle: { color: colors.ink, fontWeight: '900', fontSize: 20, marginTop: 4 },
  modalSubtitle: { color: colors.muted, fontSize: 11, marginTop: 4 },
  fieldLabel: { color: colors.ink, fontWeight: '800', fontSize: 11, marginBottom: 7, marginTop: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 13, marginBottom: 9, color: colors.ink, fontSize: 12 },
  slotList: { maxHeight: 170 },
  slotListContent: { flexDirection: 'row', flexWrap: 'wrap' },
  slotChip: { minWidth: 94, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 10, marginRight: 7, marginBottom: 7 },
  slotChipSelected: { backgroundColor: colors.greenDark, borderColor: colors.greenDark },
  slotTime: { color: colors.ink, fontSize: 12, fontWeight: '900' },
  slotMeta: { color: colors.muted, fontSize: 9, marginTop: 3 },
  slotTextSelected: { color: '#FFFFFF' },
  helperText: { color: colors.muted, fontSize: 11, lineHeight: 16, paddingVertical: 9 },
  assignmentHint: { color: colors.green, fontSize: 10, fontWeight: '800', marginTop: 2 },
  errorText: { color: colors.red, fontSize: 11, lineHeight: 16, marginTop: 8 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 14 },
};

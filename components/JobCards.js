import React from 'react';
import { Alert, Linking, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActionButton, Badge, Divider, IconButton } from './GarageUI';
import { colors } from '../theme';

export async function connectToCustomer(phone, method) {
  const number = phone.replace(/[^\d+]/g, '');
  const url = method === 'message' ? `sms:${number}` : `tel:${number}`;
  try {
    await Linking.openURL(url);
  } catch (error) {
    Alert.alert('Unable to connect', 'This device could not open the phone or messaging app.');
  }
}

export function RequestCard({ request, onAccept, onDecline, onQuote, onInvoice, onStartJob }) {
  const tone = request.status === 'Accepted' ? 'success' : request.status === 'Declined' ? 'danger' : 'warning';
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.person}>
          <View style={styles.initials}>
            <Text style={styles.initialsText}>{request.customer.split(' ').map((part) => part[0]).slice(0, 2).join('')}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName}>{request.customer}</Text>
            <Text style={styles.requestMeta}>{request.id.replace('request-', 'REQ-')} · {request.time}</Text>
          </View>
        </View>
        <Badge label={request.status} tone={tone} />
      </View>

      <View style={styles.vehicleLine}>
        <MaterialCommunityIcons name="car" size={17} color={colors.green} />
        <Text style={styles.vehicleText}>{request.vehicle}</Text>
        <Text style={styles.plateText}>{request.plate}</Text>
      </View>
      <Text style={styles.issue}>{request.issue}</Text>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="map-marker-outline" size={15} color={colors.muted} />
          <Text style={styles.detailText}>{request.location}</Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="calendar-clock" size={15} color={colors.muted} />
          <Text style={styles.detailText}>Preferred: {request.preferredTime}</Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="phone-outline" size={15} color={colors.muted} />
          <Text style={styles.detailText}>{request.phone}</Text>
        </View>
      </View>

      <Divider />
      <View style={styles.actions}>
        {request.status === 'New' ? (
          <>
            <ActionButton label="Accept & schedule" icon="check" onPress={onAccept} compact />
            <ActionButton label="Decline" onPress={onDecline} variant="secondary" compact />
          </>
        ) : (
          <Text style={styles.statusNote}>
            {request.status === 'Accepted'
              ? 'Customer request is on your schedule.'
              : request.status === 'In progress'
                ? 'Repair is in progress; the customer can track updates.'
                : request.status === 'Completed'
                  ? 'Repair is complete. Issue the final invoice when ready.'
                  : request.status === 'Awaiting payment'
                    ? 'Invoice sent. Waiting for customer payment.'
                    : request.status === 'Quoted'
                      ? 'Quote sent. Waiting for customer approval.'
                      : request.status === 'Declined'
                        ? 'This request was declined.'
                        : 'Service request updated.'}
          </Text>
        )}
        {request.status === 'Accepted' && (
          <View style={styles.requestWorkflowActions}>
            {!!onQuote && <ActionButton label="Send quote" icon="file-document-outline" onPress={onQuote} variant="secondary" compact />}
            {!!onStartJob && <ActionButton label="Start repair" icon="tools" onPress={onStartJob} compact />}
          </View>
        )}
        {request.status === 'Completed' && !!onInvoice && (
          <View style={styles.requestWorkflowActions}>
            <ActionButton label="Issue invoice" icon="receipt" onPress={onInvoice} variant="secondary" compact />
          </View>
        )}
        {request.status === 'Accepted' && !!request.phone && (
          <View style={styles.contactActions}>
            <IconButton icon="phone-outline" accessibilityLabel={`Call ${request.customer}`} onPress={() => connectToCustomer(request.phone, 'call')} />
            <IconButton icon="message-text-outline" accessibilityLabel={`Message ${request.customer}`} onPress={() => connectToCustomer(request.phone, 'message')} />
          </View>
        )}
      </View>
    </View>
  );
}

export function AppointmentCard({ appointment, onStart, onComplete, showCustomer = true }) {
  const isComplete = appointment.status === 'Completed';
  const isWaiting = appointment.status === 'Waiting';
  const isInProgress = appointment.status === 'In progress';
  const tone = appointment.status === 'In progress' ? 'info' : isComplete ? 'success' : 'neutral';
  return (
    <View style={styles.appointmentCard}>
      <View style={styles.timeColumn}>
        {!!appointment.date && (
          <Text style={styles.dateText}>
            {new Date(`${appointment.date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </Text>
        )}
        <Text style={styles.timeText}>{appointment.time}</Text>
        {!!appointment.durationMinutes && <Text style={styles.durationText}>{appointment.durationMinutes} min</Text>}
        <View style={styles.timeRule} />
      </View>
      <View style={styles.appointmentBody}>
        <View style={styles.appointmentHeader}>
          <Text style={styles.vehicleText} numberOfLines={1}>{appointment.vehicle}</Text>
          <Badge label={appointment.status} tone={tone} />
        </View>
        <Text style={styles.plateText}>{appointment.plate}</Text>
        <Text style={styles.issue}>{appointment.service}</Text>
        {showCustomer && (
          <View style={styles.customerContact}>
            <Text style={styles.detailText}>{appointment.customer} · {appointment.phone}</Text>
            <View style={styles.contactActions}>
              <IconButton icon="phone-outline" accessibilityLabel={`Call ${appointment.customer}`} onPress={() => connectToCustomer(appointment.phone, 'call')} />
              <IconButton icon="message-text-outline" accessibilityLabel={`Message ${appointment.customer}`} onPress={() => connectToCustomer(appointment.phone, 'message')} />
            </View>
          </View>
        )}
        {isWaiting && !!onStart && (
          <TouchableOpacity onPress={onStart} style={styles.completeButton} accessibilityRole="button">
            <MaterialCommunityIcons name="play-circle-outline" size={16} color={colors.green} />
            <Text style={styles.completeText}>Start repair</Text>
          </TouchableOpacity>
        )}
        {isInProgress && !!onComplete && (
          <TouchableOpacity onPress={onComplete} style={styles.completeButton} accessibilityRole="button">
            <MaterialCommunityIcons name="check-circle-outline" size={16} color={colors.green} />
            <Text style={styles.completeText}>Mark job complete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 },
  person: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 },
  initials: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  initialsText: { color: colors.green, fontWeight: '900', fontSize: 12 },
  customerName: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  requestMeta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  vehicleLine: { flexDirection: 'row', alignItems: 'center', marginBottom: 7 },
  vehicleText: { color: colors.ink, fontSize: 13, fontWeight: '800', flexShrink: 1, marginLeft: 7 },
  plateText: { color: colors.muted, fontSize: 10, fontWeight: '700', marginTop: 4 },
  issue: { color: colors.ink, fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 10 },
  details: { marginBottom: 14 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  detailText: { color: colors.muted, fontSize: 10, marginLeft: 7, flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', paddingTop: 12, marginTop: 1 },
  statusNote: { color: colors.green, fontSize: 11, fontWeight: '700', flex: 1, paddingVertical: 8 },
  requestWorkflowActions: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 8 },
  contactActions: { flexDirection: 'row', marginLeft: 'auto', marginTop: 2 },
  appointmentCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    marginBottom: 10,
  },
  timeColumn: { width: 70, alignItems: 'flex-start' },
  dateText: { color: colors.muted, fontSize: 8, fontWeight: '700', marginBottom: 3 },
  timeText: { color: colors.green, fontSize: 11, fontWeight: '900', marginTop: 2 },
  durationText: { color: colors.muted, fontSize: 8, fontWeight: '700', marginTop: 3 },
  timeRule: { width: 1, flex: 1, backgroundColor: colors.line, marginTop: 10, marginLeft: 3 },
  appointmentBody: { flex: 1, paddingLeft: 11 },
  appointmentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customerContact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  completeButton: { flexDirection: 'row', alignItems: 'center', marginTop: 11, alignSelf: 'flex-start' },
  completeText: { color: colors.green, fontSize: 10, fontWeight: '800', marginLeft: 5 },
};

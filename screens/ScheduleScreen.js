import React, { useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGarage } from '../context/GarageContext';
import { AppointmentCard } from '../components/JobCards';
import { ActionButton, Badge, Page, PageTitle, SectionTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';

const filters = ['All jobs', 'Waiting', 'In progress', 'Completed'];

function NewJobModal({ visible, onClose, onSave }) {
  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [plate, setPlate] = useState('');
  const [service, setService] = useState('');
  const [time, setTime] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [duration, setDuration] = useState('60');
  const [error, setError] = useState('');

  const save = async () => {
    if (!customer.trim() || !vehicle.trim() || !service.trim() || !time.trim() || !date.trim()) {
      setError('Add the customer, vehicle, service, date, and time to create this job.');
      return;
    }
    const durationMinutes = Number(duration);
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
      setError('Appointment length must be between 15 and 480 minutes.');
      return;
    }
    try {
      await onSave({
        customer: customer.trim(),
        phone: phone.trim() || 'Not provided',
        vehicle: vehicle.trim(),
        plate: plate.trim() || 'Registration not added',
        service: service.trim(),
        time: time.trim(),
        date: date.trim(),
        durationMinutes,
      });
    } catch (saveError) {
      setError(saveError.message);
      return;
    }
    setCustomer('');
    setPhone('');
    setVehicle('');
    setPlate('');
    setService('');
    setTime('');
    setDate(new Date().toISOString().slice(0, 10));
    setDuration('60');
    setError('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalEyebrow}>WORKSHOP</Text>
              <Text style={styles.modalTitle}>Add a service job</Text>
            </View>
            <TouchableOpacity onPress={onClose} accessibilityRole="button" accessibilityLabel="Close">
              <MaterialCommunityIcons name="close" size={22} color={colors.muted} />
            </TouchableOpacity>
          </View>
          <TextInput value={customer} onChangeText={setCustomer} placeholder="Customer name *" style={styles.input} />
          <TextInput value={phone} onChangeText={setPhone} placeholder="Customer phone" keyboardType="phone-pad" style={styles.input} />
          <TextInput value={vehicle} onChangeText={setVehicle} placeholder="Vehicle make & model *" style={styles.input} />
          <TextInput value={plate} onChangeText={setPlate} placeholder="Registration number" style={styles.input} />
          <TextInput value={service} onChangeText={setService} placeholder="Service or repair *" style={styles.input} />
          <TextInput value={date} onChangeText={setDate} placeholder="Appointment date * (YYYY-MM-DD)" style={styles.input} />
          <TextInput value={time} onChangeText={setTime} placeholder="Appointment time * (e.g. 04:30 PM)" style={styles.input} />
          <TextInput value={duration} onChangeText={setDuration} placeholder="Appointment length in minutes (15-480)" keyboardType="numeric" style={styles.input} />
          {!!error && <Text style={styles.errorText}>{error}</Text>}
          <View style={styles.modalActions}>
            <ActionButton label="Cancel" variant="secondary" onPress={onClose} />
            <ActionButton label="Add to schedule" icon="check" onPress={save} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function ScheduleScreen() {
  const { appointments, updateJobStatus, addAppointment, resources, assignJobResources, parts, addJobPart, syncError } = useGarage();
  const [filter, setFilter] = useState('All jobs');
  const [modalVisible, setModalVisible] = useState(false);
  const visibleJobs = filter === 'All jobs'
    ? appointments
    : appointments.filter((appointment) => appointment.status === filter);
  const waitingCount = appointments.filter((appointment) => appointment.status === 'Waiting').length;
  const activeCount = appointments.filter((appointment) => appointment.status === 'In progress').length;

  return (
    <Page>
      <TopBar />
      <PageTitle
        eyebrow="SERVICE BAY · TODAY"
        title="Your schedule"
        subtitle="Every vehicle, every job, in one place."
        action={<ActionButton label="New job" icon="plus" onPress={() => setModalVisible(true)} compact />}
      />

      <View style={styles.dayCard}>
        <View style={styles.dayIcon}>
          <MaterialCommunityIcons name="calendar-today" size={19} color={colors.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.dayTitle}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
          <Text style={styles.daySubtitle}>Plan your bays and keep customers updated.</Text>
        </View>
        <Badge label={`${appointments.length} JOBS`} tone="success" />
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{waitingCount}</Text>
          <Text style={styles.summaryLabel}>Waiting</Text>
        </View>

        <View style={styles.resourceRow}>
          <View style={styles.resourceCard}>
            <Text style={styles.resourceLabel}>TECHNICIANS</Text>
            <Text style={styles.resourceValue}>{resources?.technicians?.length || 0} on roster</Text>
          </View>
          <View style={styles.resourceCard}>
            <Text style={styles.resourceLabel}>SERVICE BAYS</Text>
            <Text style={styles.resourceValue}>{(resources?.bays || []).filter((bay) => bay.status !== 'maintenance').length} available</Text>
          </View>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{activeCount}</Text>
          <Text style={styles.summaryLabel}>In progress</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{appointments.filter((job) => job.status === 'Completed').length}</Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      <SectionTitle title="Jobs & service slots" />
      {!!syncError && <Text style={styles.errorText}>{syncError}</Text>}
      <View style={styles.filterRow}>
        {filters.map((item) => {
          const selected = filter === item;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterChip, selected && styles.filterChipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {visibleJobs.length ? visibleJobs.map((appointment) => (
        <View key={appointment.id}>
          <AppointmentCard
            appointment={appointment}
            onStart={() => updateJobStatus(appointment.id, 'In progress')}
            onComplete={() => updateJobStatus(appointment.id, 'Completed')}
          />
          <View style={styles.assignmentRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.assignmentLabel}>TECHNICIAN</Text>
              <View style={styles.assignmentOptions}>
                {(resources?.technicians || []).slice(0, 3).map((technician) => (
                  <TouchableOpacity
                    key={technician.id}
                    onPress={() => assignJobResources(appointment.id, technician.id, appointment.bayId)}
                    style={[styles.assignmentChip, appointment.technicianId === technician.id && styles.assignmentSelected]}
                  >
                    <Text style={[styles.assignmentText, appointment.technicianId === technician.id && styles.assignmentTextSelected]}>{technician.name.split(' ')[0]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.assignmentLabel}>SERVICE BAY</Text>
              <View style={styles.assignmentOptions}>
                {(resources?.bays || []).filter((bay) => bay.status !== 'maintenance').slice(0, 3).map((bay) => (
                  <TouchableOpacity
                    key={bay.id}
                    onPress={() => assignJobResources(appointment.id, appointment.technicianId, bay.id)}
                    style={[styles.assignmentChip, appointment.bayId === bay.id && styles.assignmentSelected]}
                  >
                    <Text style={[styles.assignmentText, appointment.bayId === bay.id && styles.assignmentTextSelected]}>{bay.name.replace('Bay ', 'B')}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
      )) : (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="calendar-blank-outline" size={28} color={colors.muted} />
          <Text style={styles.emptyTitle}>No {filter.toLowerCase()} jobs</Text>
          <Text style={styles.emptyText}>Try another filter or add a new service job.</Text>
        </View>
      )}
      <Text style={styles.footnote}>Accepting a customer request automatically adds a job to this schedule.</Text>

      {modalVisible && (
        <NewJobModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSave={addAppointment}
        />
      )}
    </Page>
  );
}

const styles = {
  dayCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.greenTint, padding: 14, borderRadius: 16 },
  dayIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  dayTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  daySubtitle: { color: colors.muted, fontSize: 10, marginTop: 4 },
  summaryRow: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 15, marginTop: 12, borderWidth: 1, borderColor: colors.line },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryNumber: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  summaryLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', marginTop: 3 },
  summaryDivider: { width: 1, backgroundColor: colors.line },
  resourceRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  resourceCard: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 12 },
  resourceLabel: { color: colors.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  resourceValue: { color: colors.ink, fontSize: 11, fontWeight: '900', marginTop: 5 },
  assignmentRow: { flexDirection: 'row', gap: 8, marginTop: -5, marginBottom: 11, backgroundColor: '#F8FAF8', borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 10 },
  assignmentLabel: { color: colors.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginBottom: 6 },
  assignmentOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  assignmentChip: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  assignmentSelected: { backgroundColor: colors.green, borderColor: colors.green },
  assignmentText: { color: colors.muted, fontSize: 9, fontWeight: '800' },
  assignmentTextSelected: { color: '#FFFFFF' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.surface, marginRight: 7, marginBottom: 6, borderWidth: 1, borderColor: colors.line },
  filterChipSelected: { backgroundColor: colors.greenDark, borderColor: colors.greenDark },
  filterText: { color: colors.muted, fontSize: 10, fontWeight: '800' },
  filterTextSelected: { color: '#FFFFFF' },
  emptyState: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 24 },
  emptyTitle: { color: colors.ink, fontSize: 14, fontWeight: '800', marginTop: 10 },
  emptyText: { color: colors.muted, fontSize: 11, marginTop: 5, textAlign: 'center' },
  footnote: { color: colors.muted, fontSize: 10, lineHeight: 16, marginTop: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,35,28,0.55)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: colors.background, borderRadius: 22, padding: 19, maxWidth: 520, width: '100%', alignSelf: 'center', maxHeight: '95%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalEyebrow: { color: colors.green, fontWeight: '900', fontSize: 9, letterSpacing: 1.2 },
  modalTitle: { color: colors.ink, fontWeight: '900', fontSize: 20, marginTop: 4 },
  input: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: 13, marginBottom: 9, color: colors.ink, fontSize: 12 },
  errorText: { color: colors.red, fontSize: 11, marginBottom: 8 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 4 },
};

import React from 'react';
import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Page, PageTitle, SectionTitle, TopBar } from '../components/GarageUI';
import { colors } from '../theme';
import { useAuth } from '../context/AuthContext';
import { useGarage } from '../context/GarageContext';

const services = [
  { icon: 'motorbike', label: 'Motorcycles & scooters' },
  { icon: 'car-hatchback', label: 'Cars & SUVs' },
  { icon: 'ev-station', label: 'Electric vehicles' },
  { icon: 'van-utility', label: 'Vans & pickups' },
  { icon: 'truck-outline', label: 'Trucks & buses' },
  { icon: 'tractor', label: 'Tractors & farm vehicles' },
];

function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <MaterialCommunityIcons name={icon} size={17} color={colors.green} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user } = useAuth();
  const { garage, resources } = useGarage();
  return (
    <Page>
      <TopBar />
      <PageTitle eyebrow="WORKSHOP SETTINGS" title="Your garage" subtitle="Keep your team and service details up to date." />

      <View style={styles.profileCard}>
        <View style={styles.garageLogo}>
          <MaterialCommunityIcons name="garage-variant" size={27} color={colors.lime} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.garageName}>{garage?.name || 'Your garage'}</Text>
          <Text style={styles.garageAddress}>{garage?.address || 'Address not provided'}</Text>
          <View style={styles.openState}>
            <View style={styles.greenDot} />
            <Text style={styles.openLabel}>{garage?.status || user.garageStatus || 'Accreditation pending'}</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="pencil-outline" size={18} color="#FFFFFF" />
      </View>

      <SectionTitle title="Garage details" />
      <View style={styles.detailsCard}>
        <DetailRow icon="account-outline" label="Owner" value={user.name} />
        <View style={styles.divider} />
        <DetailRow icon="phone-outline" label="Contact" value={garage?.phone || 'Not provided'} />
        <View style={styles.divider} />
        <DetailRow icon="email-outline" label="Email" value={user.email} />
        <View style={styles.divider} />
        <DetailRow icon="account-group" label="Workshop team" value={`${resources.technicians.length} technicians · ${resources.bays.length} service bays`} />
      </View>

      <SectionTitle title="Vehicle capabilities" />
      <View style={styles.serviceCard}>
        <Text style={styles.serviceIntro}>Your garage can accept jobs for all kinds of journeys.</Text>
        <View style={styles.serviceGrid}>
          {services.map((service) => (
            <View key={service.label} style={styles.serviceItem}>
              <MaterialCommunityIcons name={service.icon} size={18} color={colors.green} />
              <Text style={styles.serviceLabel}>{service.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <SectionTitle title="Connected operations" />
      <View style={styles.syncCard}>
        <View style={styles.syncIcon}>
          <MaterialCommunityIcons name="cloud-outline" size={20} color={colors.blue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.syncTitle}>Protected garage workspace</Text>
          <Text style={styles.syncText}>Your session is authenticated and scoped to this accredited garage. Access can be revoked by Emecho administration.</Text>
        </View>
      </View>
      <Text style={styles.version}>EMECHO WORKSHOP · APP PREVIEW</Text>
    </Page>
  );
}

const styles = {
  profileCard: { backgroundColor: colors.greenDark, borderRadius: 19, padding: 17, flexDirection: 'row', alignItems: 'center' },
  garageLogo: { width: 49, height: 49, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  garageName: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  garageAddress: { color: '#C6D7CC', fontSize: 10, marginTop: 4 },
  openState: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  greenDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.lime, marginRight: 6 },
  openLabel: { color: colors.lime, fontSize: 9, fontWeight: '800' },
  detailsCard: { backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 15 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  detailIcon: { width: 33, height: 33, borderRadius: 11, backgroundColor: colors.greenTint, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  detailLabel: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  detailValue: { color: colors.ink, fontSize: 11, fontWeight: '800', marginTop: 3 },
  divider: { height: 1, backgroundColor: colors.line },
  serviceCard: { backgroundColor: colors.surface, borderRadius: 17, borderWidth: 1, borderColor: colors.line, padding: 15 },
  serviceIntro: { color: colors.muted, fontSize: 11, lineHeight: 16, marginBottom: 13 },
  serviceGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  serviceItem: { width: '50%', flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingRight: 6 },
  serviceLabel: { color: colors.ink, fontSize: 10, fontWeight: '700', marginLeft: 7, flexShrink: 1 },
  syncCard: { flexDirection: 'row', backgroundColor: colors.blueTint, borderRadius: 16, padding: 14, alignItems: 'flex-start' },
  syncIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  syncTitle: { color: colors.ink, fontSize: 11, fontWeight: '900' },
  syncText: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  version: { color: colors.muted, fontSize: 9, textAlign: 'center', letterSpacing: 1, marginTop: 22 },
};

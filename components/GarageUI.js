import React from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, layout } from '../theme';
import { useAuth } from '../context/AuthContext';

export function Page({ children }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ alignItems: 'center', paddingBottom: 112 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ width: '100%', maxWidth: layout.pageMaxWidth, paddingHorizontal: 20 }}>
        {children}
      </View>
    </ScrollView>
  );
}

export function TopBar() {
  const { user, signOut } = useAuth();
  const initials = (user.name || 'Garage')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
  return (
    <View style={styles.topBar}>
      <View style={styles.brandMark}>
        <MaterialCommunityIcons name="wrench" size={20} color={colors.lime} />
      </View>
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.brandText}>EMECHO <Text style={styles.brandAccent}>WORKSHOP</Text></Text>
        <Text style={styles.topSubtitle}>{user.name} · Garage operations</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <TouchableOpacity
        onPress={() => signOut().catch((error) => Alert.alert('Sign out', error.message))}
        accessibilityRole="button"
        accessibilityLabel="Sign out of the workshop"
        style={styles.signOut}
      >
        <MaterialCommunityIcons name="logout" size={18} color={colors.green} />
      </TouchableOpacity>
    </View>
  );
}

export function PageTitle({ eyebrow, title, subtitle, action }) {
  return (
    <View style={styles.pageTitle}>
      <View style={{ flex: 1 }}>
        {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>}
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function SectionTitle({ title, actionLabel, onAction }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionHeading}>{title}</Text>
      {!!actionLabel && (
        <TouchableOpacity onPress={onAction} accessibilityRole="button">
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function Badge({ label, tone }) {
  const palette = tone === 'success'
    ? [colors.greenTint, colors.green]
    : tone === 'warning'
      ? [colors.orangeTint, colors.orange]
      : tone === 'danger'
        ? [colors.redTint, colors.red]
        : tone === 'info'
          ? [colors.blueTint, colors.blue]
          : [colors.surfaceMuted, colors.muted];
  return (
    <View style={[styles.badge, { backgroundColor: palette[0] }]}>
      <Text style={[styles.badgeText, { color: palette[1] }]}>{label}</Text>
    </View>
  );
}

export function ActionButton({ label, icon, onPress, variant = 'primary', compact, disabled }) {
  const primary = variant === 'primary';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.78}
      accessibilityRole="button"
      style={[
        styles.button,
        compact && styles.buttonCompact,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        disabled && { opacity: 0.45 },
      ]}
    >
      {!!icon && <MaterialCommunityIcons name={icon} size={16} color={primary ? '#FFFFFF' : colors.ink} />}
      <Text style={[styles.buttonText, primary ? { color: '#FFFFFF' } : { color: colors.ink }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function IconButton({ icon, onPress, accessibilityLabel, tone = colors.green }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.iconButton}
    >
      <MaterialCommunityIcons name={icon} size={18} color={tone} />
    </TouchableOpacity>
  );
}

export function StatCard({ icon, label, value, note, tone }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, tone === 'orange' && { backgroundColor: colors.orangeTint }]}>
        <MaterialCommunityIcons name={icon} size={19} color={tone === 'orange' ? colors.orange : colors.green} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {!!note && <Text style={styles.statNote}>{note}</Text>}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.line }} />;
}

export const commonStyles = styles;

const styles = {
  topBar: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginBottom: 22,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.greenDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandText: { color: colors.ink, fontSize: 13, fontWeight: '900', letterSpacing: 1.1 },
  brandAccent: { color: colors.green, fontWeight: '700' },
  topSubtitle: { color: colors.muted, fontSize: 11, marginTop: 2 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.greenTint,
    borderWidth: 1,
    borderColor: '#D4E7D7',
  },
  avatarText: { color: colors.greenDark, fontSize: 12, fontWeight: '800' },
  signOut: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', marginLeft: 7 },
  pageTitle: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  title: { color: colors.ink, fontSize: 27, lineHeight: 33, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
    marginBottom: 12,
  },
  sectionHeading: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  actionText: { color: colors.green, fontSize: 12, fontWeight: '800' },
  badge: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.2 },
  button: {
    minHeight: 42,
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: { minHeight: 36, paddingHorizontal: 12 },
  buttonPrimary: { backgroundColor: colors.green },
  buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  buttonText: { fontSize: 12, fontWeight: '800', marginLeft: 6 },
  iconButton: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statCard: {
    flexGrow: 1,
    flexBasis: 105,
    minWidth: 96,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    marginRight: 9,
    marginBottom: 9,
  },
  statIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: colors.greenTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  statValue: { color: colors.ink, fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11, fontWeight: '700', marginTop: 2 },
  statNote: { color: colors.green, fontSize: 10, marginTop: 7 },
};

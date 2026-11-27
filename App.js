import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Tabs from './screens/Tabs';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GarageProvider } from './context/GarageContext';
import { colors } from './theme';

function AuthenticationScreens() {
  const [screen, setScreen] = useState('Login');
  const navigation = { navigate: setScreen, replace: setScreen };
  return screen === 'Register'
    ? <RegisterScreen navigation={navigation} />
    : <LoginScreen navigation={navigation} />;
}

function GarageAccess() {
  const { user, token, loading, signOut, refreshProfile } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.green} />
        <Text style={styles.copy}>Checking your secure workshop session…</Text>
      </View>
    );
  }

  if (!user) return <AuthenticationScreens />;

  if (user.role !== 'garage') {
    return (
      <AccessNotice
        title="Workshop access only"
        message="This account does not have a garage role. Sign in with an accredited garage account."
        onSignOut={signOut}
      />
    );
  }

  if (user.garageStatus !== 'approved') {
    const suspended = user.garageStatus === 'suspended';
    return (
      <AccessNotice
        title={suspended ? 'Garage access suspended' : 'Accreditation in review'}
        message={suspended
          ? 'Your workshop access is paused. Contact Emecho administration for support.'
          : 'Your profile is registered. Service requests and customer data will be available after Emecho approves your garage.'}
        onSignOut={signOut}
        onRefresh={refreshProfile}
      />
    );
  }

  return (
    <GarageProvider token={token}>
      <Tabs />
    </GarageProvider>
  );
}

function AccessNotice({ title, message, onSignOut, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };
  return (
    <View style={styles.center}>
      <View style={styles.noticeCard}>
        <Text style={styles.eyebrow}>EMECHO WORKSHOP ACCESS</Text>
        <Text style={styles.noticeTitle}>{title}</Text>
        <Text style={styles.copy}>{message}</Text>
        {onRefresh ? (
          <TouchableOpacity style={styles.button} onPress={refresh} disabled={refreshing} accessibilityRole="button">
            <Text style={styles.buttonText}>{refreshing ? 'Checking…' : 'Check approval status'}</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={onSignOut} accessibilityRole="button">
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>Sign out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <AuthProvider>
        <GarageAccess />
      </AuthProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, backgroundColor: colors.background },
  noticeCard: { width: '100%', maxWidth: 430, padding: 24, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  noticeTitle: { color: colors.ink, fontSize: 24, lineHeight: 30, fontWeight: '900', marginTop: 11 },
  copy: { maxWidth: 360, color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 10 },
  button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 14, borderRadius: 11, backgroundColor: colors.green },
  buttonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  secondaryButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  secondaryButtonText: { color: colors.ink },
});

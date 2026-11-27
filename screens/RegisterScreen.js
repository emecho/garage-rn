import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Input, Text } from 'react-native-elements';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { registerGarage } = useAuth();
  const [details, setDetails] = useState({
    name: '',
    email: '',
    password: '',
    garageName: '',
    phone: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setDetails((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setSubmitting(true);
    try {
      await registerGarage({
        ...details,
        name: details.name.trim(),
        email: details.email.trim().toLowerCase(),
        garageName: details.garageName.trim(),
        phone: details.phone.trim(),
        address: details.address.trim(),
      });
    } catch (error) {
      Alert.alert('Could not register', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {submitting ? <ActivityIndicator size="large" color={colors.green} /> : null}
        <Text h3 style={styles.title}>Register your garage</Text>
        <Text style={styles.subtitle}>Create a secure owner account. Workshop access starts after Emecho accreditation.</Text>
        <View style={styles.inputContainer}>
          <Input placeholder="Owner full name" value={details.name} onChangeText={(value) => update('name', value)} />
          <Input placeholder="Garage / workshop name" value={details.garageName} onChangeText={(value) => update('garageName', value)} />
          <Input placeholder="Email address" autoCapitalize="none" autoCompleteType="email" keyboardType="email-address" value={details.email} onChangeText={(value) => update('email', value)} />
          <Input placeholder="Phone number" keyboardType="phone-pad" value={details.phone} onChangeText={(value) => update('phone', value)} />
          <Input placeholder="Garage address" value={details.address} onChangeText={(value) => update('address', value)} />
          <Input placeholder="Password (at least 12 characters)" secureTextEntry value={details.password} onChangeText={(value) => update('password', value)} />
        </View>
        <Button containerStyle={styles.button} title="Submit for accreditation" onPress={submit} loading={submitting} disabled={submitting} />
        <Button containerStyle={styles.button} title="Back to sign in" type="outline" onPress={() => navigation.navigate('Login')} disabled={submitting} />
        <Text style={styles.policy}>Use a unique password. Approval is required before customer records or workshop operations are available.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 22 },
  title: { color: colors.ink, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  subtitle: { maxWidth: 350, color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 19, marginBottom: 18 },
  inputContainer: { width: '100%', maxWidth: 400 },
  button: { width: '100%', maxWidth: 360, marginTop: 10 },
  policy: { maxWidth: 340, color: colors.muted, textAlign: 'center', fontSize: 10, lineHeight: 15, marginTop: 18 },
});

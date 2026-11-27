import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Image, Input, Text } from 'react-native-elements';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function LoginScreen({ navigation }) {
  const { signIn, loadError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Sign in', 'Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (error) {
      Alert.alert('Could not sign in', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <StatusBar style="dark" />
      {submitting ? <ActivityIndicator size="large" color={colors.green} /> : null}
      <Image source={require('../assets/repair-icon.png')} style={styles.image} />
      <Text h3 style={styles.title}>Emecho Workshop</Text>
      <Text style={styles.subtitle}>Sign in to securely manage your garage operations.</Text>
      {!!loadError && <Text style={styles.error}>{loadError}</Text>}
      <View style={styles.inputContainer}>
        <Input
          placeholder="Email address"
          autoCapitalize="none"
          autoCompleteType="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          returnKeyType="next"
        />
        <Input
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
          returnKeyType="go"
        />
      </View>
      <Button containerStyle={styles.button} title="Sign in" onPress={submit} loading={submitting} disabled={submitting} />
      <Button
        containerStyle={styles.button}
        title="Register your garage"
        type="outline"
        onPress={() => navigation.navigate('Register')}
        disabled={submitting}
      />
      <Text style={styles.policy}>New garage accounts remain restricted until Emecho administration approves accreditation.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, backgroundColor: colors.background },
  image: { width: 105, height: 105, marginVertical: 15 },
  title: { color: colors.ink, fontWeight: '900', marginBottom: 6 },
  subtitle: { maxWidth: 300, color: colors.muted, textAlign: 'center', fontSize: 13, lineHeight: 19, marginBottom: 20 },
  error: { maxWidth: 300, color: colors.red, textAlign: 'center', marginBottom: 12, fontSize: 12 },
  inputContainer: { width: '100%', maxWidth: 360 },
  button: { width: '100%', maxWidth: 320, marginTop: 10 },
  policy: { maxWidth: 300, color: colors.muted, textAlign: 'center', fontSize: 10, lineHeight: 15, marginTop: 18 },
});

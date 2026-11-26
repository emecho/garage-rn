import 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaView } from 'react-native';
import Tabs from './screens/Tabs';
import { GarageProvider } from './context/GarageContext';
import { colors } from './theme';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="dark" />
      <GarageProvider>
        <Tabs />
      </GarageProvider>
    </SafeAreaView>
  );
}

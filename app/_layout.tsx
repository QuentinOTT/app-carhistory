// Polyfill pour React Native (doit être importé en premier)
import 'react-native-url-polyfill/auto';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { VehicleProvider } from './context/VehicleContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <VehicleProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen 
            name="index" 
            options={{ 
              title: 'Mon Parc Auto',
              animation: 'fade',
              animationDuration: 150,
            }} 
          />
          <Stack.Screen 
            name="vehicles" 
            options={{ 
              title: 'Véhicules',
              animation: 'fade',
              animationDuration: 150,
            }} 
          />
          <Stack.Screen 
            name="service" 
            options={{ 
              title: 'Entretiens',
              animation: 'fade',
              animationDuration: 150,
            }} 
          />
          <Stack.Screen 
            name="settings" 
            options={{ 
              title: 'Réglages',
              animation: 'fade',
              animationDuration: 150,
            }} 
          />
          <Stack.Screen 
            name="calendrier" 
            options={{ 
              title: 'Calendrier',
              animation: 'fade',
              animationDuration: 150,
            }} 
          />
          <Stack.Screen 
            name="add-vehicle" 
            options={{ 
              title: 'Ajouter un véhicule',
              animation: 'slide_from_bottom',
            }} 
          />
          <Stack.Screen 
            name="vehicle/[id]" 
            options={{ 
              title: 'Détails du véhicule',
              animation: 'slide_from_right',
            }} 
          />
          <Stack.Screen 
            name="maintenance/[vehicleId]/[id]" 
            options={{ 
              title: 'Détails de l\'entretien',
              animation: 'slide_from_right',
            }} 
          />
        </Stack>
      </VehicleProvider>
    </SafeAreaProvider>
  );
}

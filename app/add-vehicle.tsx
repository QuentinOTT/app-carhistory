import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Search } from 'lucide-react-native';
import { useState } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehicles } from './context/VehicleContext';
import DatePicker from './components/DatePicker';
import PhotoPicker from './components/PhotoPicker';
import { getVehicleInfoFromPlate, VehicleInfo } from '../src/lib/vehicleInfoService';

type VehicleCategory = 'Personnel' | 'Boulot' | 'Autre';

export default function AddVehiclePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addVehicle } = useVehicles();
  const [loading, setLoading] = useState(false);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [vehiclePhoto, setVehiclePhoto] = useState('');
  const [tempVehicleId, setTempVehicleId] = useState(`temp-${Date.now()}`);
  const [formData, setFormData] = useState({
    name: '',
    plate: '',
    category: 'Personnel' as VehicleCategory,
    purchaseDate: '',
    mileage: '',
    brand: '',
    model: '',
    year: '',
    color: '',
    motorization: '',
    fiscalHorsepower: '',
  });

  async function handleFetchVehicleInfo() {
    if (!formData.plate) {
      Alert.alert('Erreur', 'Veuillez d\'abord saisir la plaque d\'immatriculation');
      return;
    }

    try {
      setLoadingInfo(true);
      const vehicleInfo = await getVehicleInfoFromPlate(formData.plate);
      
      if (vehicleInfo) {
        setFormData(prev => ({
          ...prev,
          name: vehicleInfo.name || prev.name || `${vehicleInfo.brand || ''} ${vehicleInfo.model || ''}`.trim(),
          brand: vehicleInfo.brand || prev.brand,
          model: vehicleInfo.model || prev.model,
          year: vehicleInfo.year?.toString() || prev.year,
          color: vehicleInfo.color || prev.color,
          motorization: vehicleInfo.motorization || prev.motorization,
          fiscalHorsepower: vehicleInfo.fiscalHorsepower?.toString() || prev.fiscalHorsepower,
        }));
        Alert.alert('Succès', 'Informations du véhicule récupérées avec succès !');
      } else {
        Alert.alert(
          'Information', 
          'Impossible de récupérer les informations automatiquement. Vous pouvez les saisir manuellement.\n\nAssurez-vous que la fonction Supabase "get-vehicle-info" est déployée.'
        );
      }
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de la récupération des informations');
    } finally {
      setLoadingInfo(false);
    }
  }

  async function handleSubmit() {
    if (!formData.name || !formData.plate) {
      Alert.alert('Erreur', 'Veuillez remplir au moins le nom et l\'immatriculation');
      return;
    }

    try {
      setLoading(true);
      await addVehicle({
        name: formData.name,
        subtitle: '',
        plate: formData.plate,
        category: formData.category,
        status: 'En ordre',
        statusColor: 'green',
        purchaseDate: formData.purchaseDate || '',
        mileage: formData.mileage || '0 km',
        imageUrl: vehiclePhoto,
        brand: formData.brand || undefined,
        model: formData.model || undefined,
        year: formData.year ? parseInt(formData.year) : undefined,
        color: formData.color || undefined,
        motorization: formData.motorization as any || undefined,
      });
      router.back();
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Erreur lors de l\'ajout du véhicule');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView 
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <ChevronLeft size={20} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Ajouter un véhicule</Text>
          </View>

          <PhotoPicker
            onPhotoSelected={setVehiclePhoto}
            currentPhoto={vehiclePhoto}
            vehicleId={tempVehicleId}
          />

          <View style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Nom / Modèle du véhicule</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Ex: Tesla Model 3"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Immatriculation</Text>
              <View style={styles.plateInputContainer}>
                <TextInput
                  style={[styles.formInput, styles.plateInput]}
                  placeholder="AA-123-BB"
                  value={formData.plate}
                  onChangeText={(text) => setFormData({ ...formData, plate: text })}
                  autoCapitalize="characters"
                />
                <TouchableOpacity
                  style={[styles.searchButton, loadingInfo && styles.searchButtonDisabled]}
                  onPress={handleFetchVehicleInfo}
                  disabled={loadingInfo || !formData.plate}
                >
                  {loadingInfo ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Search size={18} color="#ffffff" />
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>
                Cliquez sur l'icône pour récupérer automatiquement les informations
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Catégorie</Text>
              <TextInput
                style={styles.formInput}
                value={formData.category}
                editable={false}
              />
            </View>

            <DatePicker
              label="Date d'achat"
              value={formData.purchaseDate}
              onChange={(date) => setFormData({ ...formData, purchaseDate: date })}
              placeholder="Sélectionner la date d'achat"
              maximumDate={new Date()}
            />

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Kilométrage actuel</Text>
              <TextInput
                style={styles.formInput}
                placeholder="45 000 km"
                value={formData.mileage}
                onChangeText={(text) => setFormData({ ...formData, mileage: text })}
              />
            </View>

            {/* Informations supplémentaires récupérées automatiquement */}
            {(formData.brand || formData.model || formData.year || formData.color || formData.motorization) && (
              <View style={styles.autoFilledSection}>
                <Text style={styles.autoFilledTitle}>Informations récupérées automatiquement</Text>
                
                <View style={styles.formRow}>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Marque</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Ex: Tesla"
                      value={formData.brand}
                      onChangeText={(text) => setFormData({ ...formData, brand: text })}
                    />
                  </View>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Modèle</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Ex: Model 3"
                      value={formData.model}
                      onChangeText={(text) => setFormData({ ...formData, model: text })}
                    />
                  </View>
                </View>

                <View style={styles.formRow}>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Année</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="2023"
                      value={formData.year}
                      onChangeText={(text) => setFormData({ ...formData, year: text })}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Couleur</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Blanc"
                      value={formData.color}
                      onChangeText={(text) => setFormData({ ...formData, color: text })}
                    />
                  </View>
                </View>

                <View style={styles.formRow}>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Motorisation</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Essence, Diesel, Électrique..."
                      value={formData.motorization}
                      onChangeText={(text) => setFormData({ ...formData, motorization: text })}
                    />
                  </View>
                  {formData.fiscalHorsepower && (
                    <View style={[styles.formGroup, styles.formGroupHalf]}>
                      <Text style={styles.formLabel}>Chevaux fiscaux</Text>
                      <TextInput
                        style={styles.formInput}
                        placeholder="6 CV"
                        value={formData.fiscalHorsepower}
                        onChangeText={(text) => setFormData({ ...formData, fiscalHorsepower: text })}
                        keyboardType="numeric"
                      />
                    </View>
                  )}
                </View>
              </View>
            )}

            <TouchableOpacity 
              style={[styles.primaryButton, loading && styles.primaryButtonDisabled]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading ? 'Ajout en cours...' : 'Ajouter le véhicule'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 0,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#020617',
  },
  photoPlaceholder: {
    marginVertical: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
  },
  photoIcon: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: '#d1d5db',
    marginBottom: 8,
  },
  photoText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#020617',
    marginBottom: 4,
  },
  photoSubtext: {
    fontSize: 12,
    color: '#6b7280',
  },
  form: {
    gap: 12,
  },
  formGroup: {
    gap: 4,
  },
  formLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  formInput: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 10,
    fontSize: 14,
    backgroundColor: '#ffffff',
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 999,
    backgroundColor: '#111827',
    padding: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  plateInputContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  plateInput: {
    flex: 1,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#1d4ed8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  helperText: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    fontStyle: 'italic',
  },
  autoFilledSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f0f9ff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  autoFilledTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0369a1',
    marginBottom: 12,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  formGroupHalf: {
    flex: 1,
  },
});

import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Modal, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Plus, Calendar, Wrench, ChevronRight, CheckCircle2, Clock, Search, Sparkles, X } from 'lucide-react-native';
import { useState, useMemo, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVehicles } from './context/VehicleContext';
import { Vehicle, MaintenanceItem } from '../src/types';
import BottomNav from './components/BottomNav';

export default function ServicePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { getUpcomingMaintenance, addMaintenance, vehicles } = useVehicles();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAISuggestionModal, setShowAISuggestionModal] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedVehicleIdForAI, setSelectedVehicleIdForAI] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicleFilter, setSelectedVehicleFilter] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    mileage: '',
    appointmentDate: '',
    hasAppointment: false,
  });

  const allUpcomingMaintenance = useMemo(() => getUpcomingMaintenance(), [getUpcomingMaintenance]);

  const upcomingMaintenance = useMemo(() => {
    let filtered = allUpcomingMaintenance;

    // Filtre par recherche textuelle
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.maintenance.title.toLowerCase().includes(query) ||
          item.maintenance.description.toLowerCase().includes(query) ||
          item.vehicle.name.toLowerCase().includes(query) ||
          item.vehicle.plate.toLowerCase().includes(query)
      );
    }

    // Filtre par véhicule
    if (selectedVehicleFilter) {
      filtered = filtered.filter((item) => item.vehicle.id === selectedVehicleFilter);
    }

    return filtered;
  }, [allUpcomingMaintenance, searchQuery, selectedVehicleFilter]);

  const handleAddMaintenance = useCallback(async () => {
    if (!selectedVehicleId || !formData.title) return;

    try {
      await addMaintenance(selectedVehicleId, {
        title: formData.title,
        description: formData.description,
        date: formData.date || new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
        mileage: formData.mileage || '0 km',
        status: 'upcoming',
        appointmentDate: formData.hasAppointment ? formData.appointmentDate : undefined,
      });
      setShowAddModal(false);
      setFormData({ title: '', description: '', date: '', mileage: '', appointmentDate: '', hasAppointment: false });
      setSelectedVehicleId('');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'entretien:', error);
    }
  }, [selectedVehicleId, formData, addMaintenance]);

  const renderMaintenanceItem = useCallback(
    ({ item }: { item: { vehicle: any; maintenance: MaintenanceItem } }) => (
      <TouchableOpacity
        style={styles.maintenanceCard}
        onPress={() => router.push(`/maintenance/${item.vehicle.id}/${item.maintenance.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.maintenanceCardHeader}>
          <View style={styles.maintenanceIconContainer}>
            <Wrench size={20} color="#1d4ed8" />
          </View>
          <View style={styles.maintenanceCardContent}>
            <Text style={styles.maintenanceTitle}>{item.maintenance.title}</Text>
            <Text style={styles.maintenanceDescription} numberOfLines={2}>
              {item.maintenance.description}
            </Text>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{item.vehicle.name}</Text>
              <Text style={styles.vehiclePlate}> • {item.vehicle.plate}</Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9ca3af" />
        </View>
        <View style={styles.maintenanceCardFooter}>
          <View style={styles.dateInfo}>
            <Calendar size={14} color="#6b7280" />
            <Text style={styles.dateText}>{item.maintenance.date}</Text>
          </View>
          <View style={styles.mileageInfo}>
            <Text style={styles.mileageText}>{item.maintenance.mileage}</Text>
          </View>
        </View>
        {item.maintenance.status === 'upcoming' && (
          <View style={styles.appointmentInfo}>
            {item.maintenance.appointmentDate ? (
              <View style={styles.appointmentBadge}>
                <CheckCircle2 size={14} color="#22c55e" />
                <Text style={styles.appointmentText}>
                  Rendez-vous pris le {item.maintenance.appointmentDate}
                </Text>
              </View>
            ) : (
              <View style={[styles.appointmentBadge, styles.appointmentBadgePending]}>
                <Clock size={14} color="#f97316" />
                <Text style={[styles.appointmentText, styles.appointmentTextPending]}>
                  Rendez-vous pas encore pris
                </Text>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    ),
    [router]
  );

  const keyExtractor = useCallback(
    (item: { vehicle: any; maintenance: MaintenanceItem }) => item.maintenance.id,
    []
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Entretiens à venir</Text>
            <Text style={styles.subtitle}>Gérez vos prochains services</Text>
          </View>
        </View>

        {/* Widget de recherche et suggestions IA */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={18} color="#9ca3af" />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher un entretien..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <X size={16} color="#6b7280" />
              </TouchableOpacity>
            )}
          </View>

          {/* Filtre par véhicule */}
          {vehicles.length > 0 && (
            <View style={styles.vehicleFilterContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleFilterScroll}>
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    selectedVehicleFilter === null && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedVehicleFilter(null)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedVehicleFilter === null && styles.filterChipTextActive,
                    ]}
                  >
                    Tous
                  </Text>
                </TouchableOpacity>
                {vehicles.map((vehicle) => (
                  <TouchableOpacity
                    key={vehicle.id}
                    style={[
                      styles.filterChip,
                      selectedVehicleFilter === vehicle.id && styles.filterChipActive,
                    ]}
                    onPress={() =>
                      setSelectedVehicleFilter(
                        selectedVehicleFilter === vehicle.id ? null : vehicle.id
                      )
                    }
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedVehicleFilter === vehicle.id && styles.filterChipTextActive,
                      ]}
                    >
                      {vehicle.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Widget Suggestions IA */}
          <TouchableOpacity
            style={styles.aiSuggestionWidget}
            onPress={() => setShowAISuggestionModal(true)}
            activeOpacity={0.8}
          >
            <View style={styles.aiSuggestionContent}>
              <View style={styles.aiIconContainer}>
                <Sparkles size={24} color="#8b5cf6" />
              </View>
              <View style={styles.aiSuggestionText}>
                <Text style={styles.aiSuggestionTitle}>Suggestion d'entretien IA</Text>
                <Text style={styles.aiSuggestionSubtitle}>
                  Obtenez des suggestions personnalisées selon vos véhicules
                </Text>
              </View>
              <ChevronRight size={20} color="#8b5cf6" />
            </View>
          </TouchableOpacity>
        </View>

        {upcomingMaintenance.length === 0 ? (
          <View style={styles.emptyState}>
            <Wrench size={48} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Aucun entretien prévu</Text>
            <Text style={styles.emptyText}>
              Ajoutez un entretien pour commencer à suivre vos services
            </Text>
          </View>
        ) : (
          <FlatList
            data={upcomingMaintenance}
            renderItem={renderMaintenanceItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>{upcomingMaintenance.length}</Text>
                  <Text style={styles.statLabel}>Entretiens prévus</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>
                    {new Set(upcomingMaintenance.map((m) => m.vehicle.id)).size}
                  </Text>
                  <Text style={styles.statLabel}>Véhicules concernés</Text>
                </View>
              </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Wrench size={48} color="#d1d5db" />
                <Text style={styles.emptyTitle}>
                  {searchQuery || selectedVehicleFilter
                    ? 'Aucun résultat trouvé'
                    : 'Aucun entretien prévu'}
                </Text>
                <Text style={styles.emptyText}>
                  {searchQuery || selectedVehicleFilter
                    ? 'Essayez de modifier vos critères de recherche'
                    : 'Ajoutez un entretien pour commencer à suivre vos services'}
                </Text>
              </View>
            }
          />
        )}

        <TouchableOpacity
          style={styles.fabButton}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.8}
        >
          <Plus size={24} color="#f9fafb" />
        </TouchableOpacity>

        <BottomNav pathname={pathname} router={router} />

        {/* Modal Suggestions IA */}
        <Modal
          visible={showAISuggestionModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAISuggestionModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderLeft}>
                  <View style={styles.aiIconContainer}>
                    <Sparkles size={24} color="#8b5cf6" />
                  </View>
                  <Text style={styles.modalTitle}>Suggestion d'entretien IA</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setShowAISuggestionModal(false);
                    setSelectedVehicleIdForAI('');
                  }}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.aiModalContent} showsVerticalScrollIndicator={false}>
                <View style={styles.aiInfoCard}>
                  <Text style={styles.aiInfoTitle}>Comment ça fonctionne ?</Text>
                  <Text style={styles.aiInfoText}>
                    Notre IA analyse vos véhicules, leur kilométrage actuel et leur historique
                    d'entretien pour vous proposer des suggestions personnalisées d'entretiens à
                    prévoir.
                  </Text>
                </View>

                <View style={styles.form}>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Sélectionner un véhicule</Text>
                    <View style={styles.vehicleSelector}>
                      {vehicles.map((vehicle) => (
                        <TouchableOpacity
                          key={vehicle.id}
                          style={[
                            styles.vehicleOption,
                            selectedVehicleIdForAI === vehicle.id && styles.vehicleOptionSelected,
                          ]}
                          onPress={() => setSelectedVehicleIdForAI(vehicle.id)}
                        >
                          <Text
                            style={[
                              styles.vehicleOptionText,
                              selectedVehicleIdForAI === vehicle.id && styles.vehicleOptionTextSelected,
                            ]}
                          >
                            {vehicle.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.aiSuggestButton,
                      !selectedVehicleIdForAI && styles.aiSuggestButtonDisabled,
                    ]}
                    onPress={() => {
                      // TODO: Appeler l'API IA ici
                      alert('Fonctionnalité IA à venir - Analyse en cours...');
                    }}
                    disabled={!selectedVehicleIdForAI}
                  >
                    <Sparkles size={20} color="#ffffff" />
                    <Text style={styles.aiSuggestButtonText}>Générer des suggestions</Text>
                  </TouchableOpacity>

                  <View style={styles.aiPlaceholder}>
                    <Sparkles size={48} color="#d1d5db" />
                    <Text style={styles.aiPlaceholderText}>
                      Les suggestions d'entretien apparaîtront ici
                    </Text>
                    <Text style={styles.aiPlaceholderSubtext}>
                      Sélectionnez un véhicule et cliquez sur "Générer des suggestions"
                    </Text>
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        <Modal
          visible={showAddModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nouvel entretien</Text>
                <TouchableOpacity
                  onPress={() => setShowAddModal(false)}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.form}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Véhicule</Text>
                  <View style={styles.vehicleSelector}>
                    {vehicles.map((vehicle) => (
                      <TouchableOpacity
                        key={vehicle.id}
                        style={[
                          styles.vehicleOption,
                          selectedVehicleId === vehicle.id && styles.vehicleOptionSelected,
                        ]}
                        onPress={() => setSelectedVehicleId(vehicle.id)}
                      >
                        <Text
                          style={[
                            styles.vehicleOptionText,
                            selectedVehicleId === vehicle.id && styles.vehicleOptionTextSelected,
                          ]}
                        >
                          {vehicle.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Titre de l'entretien</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Ex: Vidange complète"
                    value={formData.title}
                    onChangeText={(text) => setFormData({ ...formData, title: text })}
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Description</Text>
                  <TextInput
                    style={[styles.formInput, styles.formInputMultiline]}
                    placeholder="Ex: Huile moteur + Filtre"
                    value={formData.description}
                    onChangeText={(text) => setFormData({ ...formData, description: text })}
                    placeholderTextColor="#9ca3af"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.formRow}>
                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Date prévue</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="15 Fév 2024"
                      value={formData.date}
                      onChangeText={(text) => setFormData({ ...formData, date: text })}
                      placeholderTextColor="#9ca3af"
                    />
                  </View>

                  <View style={[styles.formGroup, styles.formGroupHalf]}>
                    <Text style={styles.formLabel}>Kilométrage</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="50 000 km"
                      value={formData.mileage}
                      onChangeText={(text) => setFormData({ ...formData, mileage: text })}
                      placeholderTextColor="#9ca3af"
                    />
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <TouchableOpacity
                    style={styles.checkboxRow}
                    onPress={() => setFormData({ ...formData, hasAppointment: !formData.hasAppointment })}
                  >
                    <View style={[styles.checkbox, formData.hasAppointment && styles.checkboxChecked]}>
                      {formData.hasAppointment && <Text style={styles.checkboxCheckmark}>✓</Text>}
                    </View>
                    <Text style={styles.checkboxLabel}>Rendez-vous pris</Text>
                  </TouchableOpacity>
                </View>

                {formData.hasAppointment && (
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Date du rendez-vous</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="20 Fév 2024"
                      value={formData.appointmentDate}
                      onChangeText={(text) => setFormData({ ...formData, appointmentDate: text })}
                      placeholderTextColor="#9ca3af"
                    />
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.primaryButton, !selectedVehicleId && styles.primaryButtonDisabled]}
                  onPress={handleAddMaintenance}
                  disabled={!selectedVehicleId}
                >
                  <Text style={styles.primaryButtonText}>Ajouter l'entretien</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#020617',
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 25,
    elevation: 6,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
  },
  maintenanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.12,
    shadowRadius: 40,
    elevation: 8,
  },
  maintenanceCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  maintenanceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  maintenanceCardContent: {
    flex: 1,
  },
  maintenanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#020617',
    marginBottom: 4,
  },
  maintenanceDescription: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 8,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vehicleName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  vehiclePlate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  maintenanceCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: '#6b7280',
  },
  mileageInfo: {},
  mileageText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  appointmentInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  appointmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#dcfce7',
    alignSelf: 'flex-start',
  },
  appointmentBadgePending: {
    backgroundColor: '#fff7ed',
  },
  appointmentText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#166534',
  },
  appointmentTextPending: {
    color: '#9a3412',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  checkboxChecked: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  checkboxCheckmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  fabButton: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 12,
    zIndex: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 32,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#020617',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#6b7280',
  },
  form: {
    paddingHorizontal: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  formGroupHalf: {
    flex: 1,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  formInput: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#020617',
  },
  formInputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  vehicleSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  vehicleOptionSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  vehicleOptionText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  vehicleOptionTextSelected: {
    color: '#f9fafb',
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 999,
    backgroundColor: '#111827',
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#020617',
  },
  clearButton: {
    padding: 4,
  },
  vehicleFilterContainer: {
    marginBottom: 12,
  },
  vehicleFilterScroll: {
    flexGrow: 0,
  },
  filterChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  aiSuggestionWidget: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  aiSuggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#f3e8ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiSuggestionText: {
    flex: 1,
  },
  aiSuggestionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#020617',
    marginBottom: 4,
  },
  aiSuggestionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  aiModalContent: {
    maxHeight: 500,
  },
  aiInfoCard: {
    backgroundColor: '#f3e8ff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  aiInfoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6b21a8',
    marginBottom: 8,
  },
  aiInfoText: {
    fontSize: 13,
    color: '#7c3aed',
    lineHeight: 18,
  },
  aiSuggestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 20,
    borderRadius: 999,
    backgroundColor: '#8b5cf6',
    padding: 16,
  },
  aiSuggestButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  aiSuggestButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  aiPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    marginBottom: 20,
  },
  aiPlaceholderText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 4,
  },
  aiPlaceholderSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
  },
});


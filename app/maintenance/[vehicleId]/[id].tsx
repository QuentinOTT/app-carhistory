import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Calendar,
  Gauge,
  Wrench,
  CheckCircle2,
  Clock,
  Edit3,
  DollarSign,
  AlertCircle,
} from 'lucide-react-native';
import { useState } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehicles } from '../../context/VehicleContext';
import { MaintenanceItem } from '../../../src/types';
import DatePicker from '../../components/DatePicker';

export default function MaintenanceDetailsPage() {
  const router = useRouter();
  const { vehicleId, id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { vehicles, updateMaintenance } = useVehicles();
  const [showEditModal, setShowEditModal] = useState(false);

  const vehicle = vehicles.find((v) => v.id === vehicleId);
  const maintenance = vehicle?.maintenance.find((m) => m.id === id);

  if (!vehicle || !maintenance) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <ChevronLeft size={20} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Entretien introuvable</Text>
          </View>
          <Text style={styles.errorText}>L'entretien que vous cherchez n'existe pas.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleUpdateMaintenance = async (updatedMaintenance: MaintenanceItem) => {
    try {
      await updateMaintenance(maintenance.id, {
        title: updatedMaintenance.title,
        description: updatedMaintenance.description,
        date: updatedMaintenance.date,
        mileage: updatedMaintenance.mileage,
        status: updatedMaintenance.status,
        cost: updatedMaintenance.cost,
        appointmentDate: updatedMaintenance.appointmentDate,
      });
      setShowEditModal(false);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'entretien:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
          <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
            <ChevronLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Détails de l'entretien</Text>
          <TouchableOpacity style={styles.editButton} onPress={() => setShowEditModal(true)}>
            <Edit3 size={18} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* En-tête avec icône */}
        <View style={styles.mainHeader}>
          <View
            style={[
              styles.mainIconContainer,
              maintenance.status === 'done' ? styles.mainIconDone : styles.mainIconUpcoming,
            ]}
          >
            <Wrench size={32} color={maintenance.status === 'done' ? '#22c55e' : '#f97316'} />
          </View>
          <Text style={styles.mainTitle}>{maintenance.title}</Text>
          <Text style={styles.mainSubtitle}>{maintenance.description}</Text>
        </View>

        {/* Statut */}
        <View style={styles.section}>
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.statusLabel}>Statut</Text>
              {maintenance.status === 'done' ? (
                <View style={styles.statusBadge}>
                  <CheckCircle2 size={16} color="#22c55e" />
                  <Text style={styles.statusBadgeText}>Terminé</Text>
                </View>
              ) : (
                <View style={[styles.statusBadge, styles.statusBadgeUpcoming]}>
                  <Clock size={16} color="#f97316" />
                  <Text style={[styles.statusBadgeText, styles.statusBadgeTextUpcoming]}>
                    À venir
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Informations principales */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <View style={styles.infoIcon}>
                <Calendar size={20} color="#1d4ed8" />
              </View>
              <Text style={styles.infoLabel}>Date prévue</Text>
              <Text style={styles.infoValue}>{maintenance.date}</Text>
            </View>

            <View style={styles.infoCard}>
              <View style={styles.infoIcon}>
                <Gauge size={20} color="#1d4ed8" />
              </View>
              <Text style={styles.infoLabel}>Kilométrage</Text>
              <Text style={styles.infoValue}>{maintenance.mileage}</Text>
            </View>

            {maintenance.cost !== undefined && (
              <View style={styles.infoCard}>
                <View style={styles.infoIcon}>
                  <DollarSign size={20} color="#1d4ed8" />
                </View>
                <Text style={styles.infoLabel}>Coût</Text>
                <Text style={styles.infoValue}>{maintenance.cost.toLocaleString('fr-FR')} €</Text>
              </View>
            )}
          </View>
        </View>

        {/* Rendez-vous */}
        {maintenance.status === 'upcoming' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rendez-vous</Text>
            {maintenance.appointmentDate ? (
              <View style={styles.appointmentCard}>
                <View style={styles.appointmentHeader}>
                  <CheckCircle2 size={24} color="#22c55e" />
                  <View style={styles.appointmentContent}>
                    <Text style={styles.appointmentTitle}>Rendez-vous pris</Text>
                    <Text style={styles.appointmentDate}>{maintenance.appointmentDate}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.appointmentCard}>
                <View style={styles.appointmentHeader}>
                  <AlertCircle size={24} color="#f97316" />
                  <View style={styles.appointmentContent}>
                    <Text style={styles.appointmentTitle}>Rendez-vous pas encore pris</Text>
                    <Text style={styles.appointmentSubtext}>
                      N'oubliez pas de prendre rendez-vous pour cet entretien
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Description détaillée */}
        {maintenance.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <View style={styles.descriptionCard}>
              <Text style={styles.descriptionText}>{maintenance.description}</Text>
            </View>
          </View>
        )}

        {/* Lien vers le véhicule */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.vehicleLinkCard}
            onPress={() => router.push(`/vehicle/${vehicleId}`)}
            activeOpacity={0.7}
          >
            <View style={styles.vehicleLinkContent}>
              <Text style={styles.vehicleLinkLabel}>Véhicule concerné</Text>
              <Text style={styles.vehicleLinkName}>{vehicle.name}</Text>
              <Text style={styles.vehicleLinkPlate}>{vehicle.plate}</Text>
            </View>
            <ChevronLeft size={20} color="#6b7280" style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Modal d'édition */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modifier l'entretien</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <EditMaintenanceForm
              maintenance={maintenance}
              onSave={handleUpdateMaintenance}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function EditMaintenanceForm({
  maintenance,
  onSave,
}: {
  maintenance: MaintenanceItem;
  onSave: (maintenance: MaintenanceItem) => void;
}) {
  const [formData, setFormData] = useState({
    title: maintenance.title,
    description: maintenance.description,
    date: maintenance.date,
    mileage: maintenance.mileage,
    cost: maintenance.cost?.toString() || '',
    appointmentDate: maintenance.appointmentDate || '',
    hasAppointment: !!maintenance.appointmentDate,
  });

  const handleSubmit = () => {
    if (!formData.title) return;
    onSave({
      ...maintenance,
      title: formData.title,
      description: formData.description,
      date: formData.date,
      mileage: formData.mileage,
      cost: formData.cost ? parseFloat(formData.cost) : undefined,
      appointmentDate: formData.hasAppointment ? formData.appointmentDate : undefined,
    });
  };

  return (
    <View style={styles.form}>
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
          <DatePicker
            label="Date"
            value={(() => {
              if (!formData.date) return '';
              try {
                const dateParts = formData.date.split(' ');
                const day = dateParts[0];
                const monthNames = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];
                const month = monthNames.indexOf(dateParts[1]?.toLowerCase() || '');
                const year = dateParts[2];
                if (month !== -1 && day && year) {
                  const date = new Date(parseInt(year), month, parseInt(day));
                  return date.toISOString().split('T')[0];
                }
              } catch (e) {
                const parsed = new Date(formData.date);
                if (!isNaN(parsed.getTime())) {
                  return parsed.toISOString().split('T')[0];
                }
              }
              return '';
            })()}
            onChange={(date) => {
              const dateObj = new Date(date);
              const formatted = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
              setFormData({ ...formData, date: formatted });
            }}
            placeholder="Sélectionner la date"
            maximumDate={new Date()}
            style={styles.formGroup}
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
        <Text style={styles.formLabel}>Coût (optionnel)</Text>
        <TextInput
          style={styles.formInput}
          placeholder="120"
          value={formData.cost}
          onChangeText={(text) => setFormData({ ...formData, cost: text })}
          placeholderTextColor="#9ca3af"
          keyboardType="numeric"
        />
      </View>
      {maintenance.status === 'upcoming' && (
        <>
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
        </>
      )}
      <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit}>
        <Text style={styles.primaryButtonText}>Enregistrer les modifications</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#020617',
    flex: 1,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    padding: 32,
  },
  mainHeader: {
    alignItems: 'center',
    padding: 24,
    paddingBottom: 32,
  },
  mainIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  mainIconDone: {
    backgroundColor: '#dcfce7',
  },
  mainIconUpcoming: {
    backgroundColor: '#fff7ed',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#020617',
    marginBottom: 8,
    textAlign: 'center',
  },
  mainSubtitle: {
    fontSize: 15,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  statusCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#dcfce7',
  },
  statusBadgeUpcoming: {
    backgroundColor: '#fff7ed',
  },
  statusBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#166534',
  },
  statusBadgeTextUpcoming: {
    color: '#9a3412',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  appointmentCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appointmentContent: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  appointmentDate: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: '500',
  },
  appointmentSubtext: {
    fontSize: 13,
    color: '#6b7280',
  },
  descriptionCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  descriptionText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
  },
  vehicleLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  vehicleLinkContent: {
    flex: 1,
  },
  vehicleLinkLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  vehicleLinkName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  vehicleLinkPlate: {
    fontSize: 13,
    color: '#6b7280',
  },
  bottomSpacer: {
    height: 40,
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
  closeButtonText: {
    fontSize: 24,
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
  primaryButton: {
    marginTop: 8,
    borderRadius: 999,
    backgroundColor: '#111827',
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f9fafb',
  },
});


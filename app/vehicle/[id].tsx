import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Plus,
  Calendar,
  Gauge,
  FileText,
  AlertCircle,
  User,
  Camera,
  Edit3,
  CheckCircle,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react-native';
import { useState, useMemo } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehicles } from '../context/VehicleContext';
import { MaintenanceItem, Vehicle } from '../../src/types';
import VehicleIcon from '../components/VehicleIcon';
import DatePicker from '../components/DatePicker';
import PhotoPicker from '../components/PhotoPicker';

export default function VehicleDetailsPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { vehicles, addMaintenance, updateVehicle } = useVehicles();
  const [showAddMaintenance, setShowAddMaintenance] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(false);
  const [tempPhotoUrl, setTempPhotoUrl] = useState('');
  const insets = useSafeAreaInsets();

  const vehicle = vehicles.find((v) => v.id === id);

  const recentMaintenance = useMemo(() => {
    if (!vehicle) return [];
    return vehicle.maintenance
      .filter((m) => m.status === 'done')
      .sort((a, b) => {
        const dateA = new Date(a.date.split(' ').reverse().join(' '));
        const dateB = new Date(b.date.split(' ').reverse().join(' '));
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 3);
  }, [vehicle]);

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <ChevronLeft size={20} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Véhicule introuvable</Text>
          </View>
          <Text style={styles.errorText}>Le véhicule que vous cherchez n'existe pas.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Non renseigné';
    return dateString;
  };

  const handlePhotoUpdate = async (photoUrl: string) => {
    if (!vehicle) return;
    
    try {
      await updateVehicle(vehicle.id, { imageUrl: photoUrl });
      setTempPhotoUrl(photoUrl);
      setEditingPhoto(false);
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour de la photo:', error);
    }
  };

  const getDaysUntilExpiry = (expiryDate?: string) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
          <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
            <ChevronLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Détails du Véhicule</Text>
          <TouchableOpacity style={styles.editButton} onPress={() => setShowEditModal(true)}>
            <Edit3 size={18} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Image principale */}
        <View style={styles.mainImage}>
          {vehicle.photos && vehicle.photos.length > 0 ? (
            <View style={styles.imagePlaceholder} />
          ) : vehicle.imageUrl && vehicle.imageUrl !== '' ? (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: vehicle.imageUrl }}
                style={styles.vehicleImage}
                resizeMode="cover"
                accessible
                accessibilityLabel={vehicle.name}
              />
              <TouchableOpacity 
                style={styles.editPhotoButton}
                onPress={() => {
                  setTempPhotoUrl(vehicle.imageUrl);
                  setEditingPhoto(true);
                }}
              >
                <Camera size={16} color="white" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imagePlaceholder}>
              <VehicleIcon vehicle={vehicle} size={120} color="#9ca3af" />
              <TouchableOpacity 
                style={styles.addPhotoButton}
                onPress={() => {
                  setTempPhotoUrl('');
                  setEditingPhoto(true);
                }}
              >
                <Camera size={20} color="#6b7280" />
                <Text style={styles.addPhotoText}>Ajouter une photo</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* En-tête véhicule */}
        <View style={styles.vehicleHeader}>
          <View style={styles.vehicleHeaderLeft}>
            <Text style={styles.vehicleName}>{vehicle.name}</Text>
            <Text style={styles.vehicleSubtitle}>{vehicle.subtitle}</Text>
            {vehicle.year && <Text style={styles.vehicleYear}>{vehicle.year}</Text>}
          </View>
          <View style={[styles.badge, styles.badgeLight]}>
            <Text style={styles.badgeText}>{vehicle.category}</Text>
          </View>
        </View>

        {/* Section 1: Fiche d'identité technique */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fiche d'identité technique</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Plaque d'immatriculation</Text>
              <Text style={styles.infoValue}>{vehicle.plate}</Text>
            </View>
            {vehicle.vin && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Numéro de série (VIN)</Text>
                <Text style={styles.infoValue}>{vehicle.vin}</Text>
              </View>
            )}
            {vehicle.brand && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Marque</Text>
                <Text style={styles.infoValue}>{vehicle.brand}</Text>
              </View>
            )}
            {vehicle.model && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Modèle</Text>
                <Text style={styles.infoValue}>{vehicle.model}</Text>
              </View>
            )}
            {vehicle.year && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Année</Text>
                <Text style={styles.infoValue}>{vehicle.year}</Text>
              </View>
            )}
            {vehicle.color && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Couleur</Text>
                <Text style={styles.infoValue}>{vehicle.color}</Text>
              </View>
            )}
            {vehicle.motorization && (
              <View style={styles.infoCard}>
                <Text style={styles.infoLabel}>Type de motorisation</Text>
                <View style={styles.motorizationBadge}>
                  <Text style={styles.motorizationText}>{vehicle.motorization}</Text>
                </View>
              </View>
            )}
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Kilométrage actuel</Text>
              <Text style={styles.infoValue}>{vehicle.mileage}</Text>
              {vehicle.mileageLastUpdate && (
                <Text style={styles.infoSubtext}>
                  Dernière mise à jour: {vehicle.mileageLastUpdate}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Section 2: Gestion Administrative */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestion Administrative & Documents</Text>
          
          {vehicle.vehicleStatus && (
            <View style={styles.statusCard}>
              <Text style={styles.statusLabel}>Statut du véhicule</Text>
              <View style={styles.statusValueContainer}>
                <View
                  style={[
                    styles.statusDot,
                    vehicle.vehicleStatus === 'En service' ? styles.statusDotGreen : styles.statusDotOrange,
                  ]}
                />
                <Text style={styles.statusValue}>{vehicle.vehicleStatus}</Text>
              </View>
            </View>
          )}

          {vehicle.documents && vehicle.documents.length > 0 && (
            <View style={styles.documentsContainer}>
              <Text style={styles.subsectionTitle}>Documents</Text>
              {vehicle.documents.map((doc) => {
                const daysUntil = getDaysUntilExpiry(doc.expiryDate);
                const isExpiringSoon = daysUntil !== null && daysUntil <= 30 && daysUntil >= 0;
                const isExpired = daysUntil !== null && daysUntil < 0;

                return (
                  <TouchableOpacity key={doc.id} style={styles.documentCard}>
                    <FileText size={20} color="#1d4ed8" />
                    <View style={styles.documentInfo}>
                      <Text style={styles.documentName}>{doc.name}</Text>
                      {doc.expiryDate && (
                        <View style={styles.documentExpiry}>
                          {isExpired ? (
                            <AlertCircle size={14} color="#ef4444" />
                          ) : isExpiringSoon ? (
                            <Clock size={14} color="#f97316" />
                          ) : (
                            <CheckCircle size={14} color="#22c55e" />
                          )}
                          <Text
                            style={[
                              styles.documentExpiryText,
                              isExpired && styles.documentExpiryTextExpired,
                              isExpiringSoon && styles.documentExpiryTextWarning,
                            ]}
                          >
                            {isExpired
                              ? `Expiré depuis ${Math.abs(daysUntil)} jour${Math.abs(daysUntil) > 1 ? 's' : ''}`
                              : isExpiringSoon
                              ? `Expire dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''}`
                              : `Expire le ${formatDate(doc.expiryDate)}`}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {vehicle.insuranceExpiry && (
            <View style={styles.alertCard}>
              <AlertCircle size={20} color="#f97316" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Assurance</Text>
                <Text style={styles.alertText}>
                  Expire le {formatDate(vehicle.insuranceExpiry)}
                </Text>
              </View>
            </View>
          )}

          {vehicle.technicalControlExpiry && (
            <View style={styles.alertCard}>
              <AlertCircle size={20} color="#f97316" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Contrôle technique</Text>
                <Text style={styles.alertText}>
                  Expire le {formatDate(vehicle.technicalControlExpiry)}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Section 3: Performances et coûts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performances et coûts</Text>
          
          <View style={styles.statsGrid}>
            {vehicle.averageConsumption !== undefined && (
              <View style={styles.statCard}>
                <Gauge size={24} color="#1d4ed8" />
                <Text style={styles.statValue}>{vehicle.averageConsumption}</Text>
                <Text style={styles.statLabel}>L/100km</Text>
              </View>
            )}
            {vehicle.totalCostOfOwnership != null && (
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{vehicle.totalCostOfOwnership.toLocaleString('fr-FR')} €</Text>
                <Text style={styles.statLabel}>Coût total (TCO)</Text>
              </View>
            )}
            {vehicle.purchasePrice != null && (
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{vehicle.purchasePrice.toLocaleString('fr-FR')} €</Text>
                <Text style={styles.statLabel}>Prix d'achat</Text>
              </View>
            )}
          </View>

          {recentMaintenance.length > 0 && (
            <View style={styles.recentMaintenance}>
              <Text style={styles.subsectionTitle}>3 dernières interventions</Text>
              {recentMaintenance.map((item) => (
                <View key={item.id} style={styles.maintenanceItem}>
                  <View style={styles.maintenanceIcon}>
                    <CheckCircle size={16} color="#22c55e" />
                  </View>
                  <View style={styles.maintenanceContent}>
                    <Text style={styles.maintenanceTitle}>{item.title}</Text>
                    <Text style={styles.maintenanceDescription}>{item.description}</Text>
                    <View style={styles.maintenanceMeta}>
                      <Calendar size={12} color="#9ca3af" />
                      <Text style={styles.maintenanceMetaText}>{item.date}</Text>
                      <Text style={styles.maintenanceMetaText}> • </Text>
                      <Text style={styles.maintenanceMetaText}>{item.mileage}</Text>
                      {item.cost && (
                        <>
                          <Text style={styles.maintenanceMetaText}> • </Text>
                          <Text style={styles.maintenanceMetaText}>{item.cost} €</Text>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Section 4: Options de confort */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations complémentaires</Text>
          
          {vehicle.assignedDriver && (
            <View style={styles.infoRow}>
              <User size={20} color="#6b7280" />
              <View style={styles.infoRowContent}>
                <Text style={styles.infoRowLabel}>Conducteur assigné</Text>
                <Text style={styles.infoRowValue}>{vehicle.assignedDriver}</Text>
              </View>
            </View>
          )}

          {vehicle.notes && (
            <View style={styles.notesCard}>
              <Text style={styles.notesLabel}>Notes</Text>
              <Text style={styles.notesText}>{vehicle.notes}</Text>
            </View>
          )}

          {vehicle.photos && vehicle.photos.length > 0 && (
            <View style={styles.photosSection}>
              <Text style={styles.subsectionTitle}>Galerie photo</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photosScroll}>
                {vehicle.photos.map((photo, index) => (
                  <View key={index} style={styles.photoThumbnail} />
                ))}
                <TouchableOpacity style={styles.addPhotoButton}>
                  <Plus size={20} color="#6b7280" />
                  <Text style={styles.addPhotoText}>Ajouter</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          )}
        </View>

        {/* Historique complet */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Historique d'Entretien</Text>
            <TouchableOpacity onPress={() => setShowAddMaintenance(true)}>
              <Text style={styles.addButtonText}>+ Ajouter</Text>
            </TouchableOpacity>
          </View>
          {vehicle.maintenance.length === 0 ? (
            <Text style={styles.emptyText}>Aucun entretien enregistré</Text>
          ) : (
            vehicle.maintenance.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.maintenanceItem}
                onPress={() => router.push(`/maintenance/${vehicle.id}/${item.id}`)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.maintenanceIcon,
                    item.status === 'done' ? styles.maintenanceIconDone : styles.maintenanceIconUpcoming,
                  ]}
                >
                  {item.status === 'done' ? (
                    <CheckCircle size={16} color="#22c55e" />
                  ) : (
                    <Clock size={16} color="#f97316" />
                  )}
                </View>
                <View style={styles.maintenanceContent}>
                  <Text style={styles.maintenanceTitle}>{item.title}</Text>
                  <Text style={styles.maintenanceDescription}>{item.description}</Text>
                  <View style={styles.maintenanceMeta}>
                    <Calendar size={12} color="#9ca3af" />
                    <Text style={styles.maintenanceMetaText}>{item.date}</Text>
                    <Text style={styles.maintenanceMetaText}> • </Text>
                    <Text style={styles.maintenanceMetaText}>{item.mileage}</Text>
                    {item.cost && (
                      <>
                        <Text style={styles.maintenanceMetaText}> • </Text>
                        <Text style={styles.maintenanceMetaText}>{item.cost} €</Text>
                      </>
                    )}
                  </View>
                  {item.status === 'upcoming' && (
                    <View style={styles.appointmentInfo}>
                      {item.appointmentDate ? (
                        <View style={styles.appointmentBadge}>
                          <CheckCircle2 size={14} color="#22c55e" />
                          <Text style={styles.appointmentText}>
                            Rendez-vous pris le {item.appointmentDate}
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
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Modal ajout entretien */}
      <Modal
        visible={showAddMaintenance}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddMaintenance(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter un entretien</Text>
              <TouchableOpacity onPress={() => setShowAddMaintenance(false)}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <AddMaintenanceForm
              vehicleId={vehicle.id}
              onAdd={async (maintenance) => {
                try {
                  await addMaintenance(vehicle.id, maintenance);
                  setShowAddMaintenance(false);
                } catch (error) {
                  console.error('Erreur lors de l\'ajout de l\'entretien:', error);
                }
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal édition véhicule */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modifier le véhicule</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <EditVehicleForm
              vehicle={vehicle}
              onSave={async (updates) => {
                try {
                  await updateVehicle(vehicle.id, updates);
                  setShowEditModal(false);
                } catch (error) {
                  console.error('Erreur lors de la mise à jour du véhicule:', error);
                }
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function EditVehicleForm({
  vehicle,
  onSave,
}: {
  vehicle: Vehicle;
  onSave: (updates: Partial<Vehicle>) => Promise<void>;
}) {
  const [formData, setFormData] = useState({
    name: vehicle.name,
    subtitle: vehicle.subtitle,
    plate: vehicle.plate,
    category: vehicle.category,
    mileage: vehicle.mileage,
    purchaseDate: vehicle.purchaseDate,
    brand: vehicle.brand || '',
    model: vehicle.model || '',
    year: vehicle.year?.toString() || '',
    color: vehicle.color || '',
    vin: vehicle.vin || '',
    motorization: vehicle.motorization || '',
    assignedDriver: vehicle.assignedDriver || '',
    notes: vehicle.notes || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name || !formData.plate) return;
    try {
      setLoading(true);
      await onSave({
        name: formData.name,
        subtitle: formData.subtitle,
        plate: formData.plate,
        category: formData.category,
        mileage: formData.mileage,
        purchaseDate: formData.purchaseDate,
        brand: formData.brand || undefined,
        model: formData.model || undefined,
        year: formData.year ? parseInt(formData.year) : undefined,
        color: formData.color || undefined,
        vin: formData.vin || undefined,
        motorization: formData.motorization as any || undefined,
        assignedDriver: formData.assignedDriver || undefined,
        notes: formData.notes || undefined,
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.form} 
      contentContainerStyle={styles.formContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Nom / Modèle</Text>
        <TextInput
          style={styles.formInput}
          placeholder="Ex: Tesla Model 3"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Sous-titre</Text>
        <TextInput
          style={styles.formInput}
          placeholder="Ex: Berline Électrique"
          value={formData.subtitle}
          onChangeText={(text) => setFormData({ ...formData, subtitle: text })}
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Immatriculation</Text>
        <TextInput
          style={styles.formInput}
          placeholder="AA-123-BB"
          value={formData.plate}
          onChangeText={(text) => setFormData({ ...formData, plate: text })}
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Catégorie</Text>
        <View style={styles.categorySelector}>
          {(['Personnel', 'Boulot', 'Autre'] as const).map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryOption,
                formData.category === cat && styles.categoryOptionSelected,
              ]}
              onPress={() => setFormData({ ...formData, category: cat })}
            >
              <Text
                style={[
                  styles.categoryOptionText,
                  formData.category === cat && styles.categoryOptionTextSelected,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={styles.formRow}>
        <View style={[styles.formGroup, styles.formGroupHalf]}>
          <Text style={styles.formLabel}>Kilométrage</Text>
          <TextInput
            style={styles.formInput}
            placeholder="45 000 km"
            value={formData.mileage}
            onChangeText={(text) => setFormData({ ...formData, mileage: text })}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <View style={[styles.formGroup, styles.formGroupHalf]}>
          <DatePicker
            label="Date d'achat"
            value={formData.purchaseDate}
            onChange={(date) => setFormData({ ...formData, purchaseDate: date })}
            placeholder="Sélectionner la date"
            maximumDate={new Date()}
            style={styles.formGroup}
          />
        </View>
      </View>
      <View style={styles.formRow}>
        <View style={[styles.formGroup, styles.formGroupHalf]}>
          <Text style={styles.formLabel}>Marque</Text>
          <TextInput
            style={styles.formInput}
            placeholder="Tesla"
            value={formData.brand}
            onChangeText={(text) => setFormData({ ...formData, brand: text })}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <View style={[styles.formGroup, styles.formGroupHalf]}>
          <Text style={styles.formLabel}>Modèle</Text>
          <TextInput
            style={styles.formInput}
            placeholder="Model 3"
            value={formData.model}
            onChangeText={(text) => setFormData({ ...formData, model: text })}
            placeholderTextColor="#9ca3af"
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
            placeholderTextColor="#9ca3af"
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
            placeholderTextColor="#9ca3af"
          />
        </View>
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>VIN (optionnel)</Text>
        <TextInput
          style={styles.formInput}
          placeholder="5YJ3E1EA1KF123456"
          value={formData.vin}
          onChangeText={(text) => setFormData({ ...formData, vin: text })}
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Motorisation</Text>
        <View style={styles.categorySelector}>
          {(['Essence', 'Diesel', 'Électrique', 'Hybride'] as const).map((mot) => (
            <TouchableOpacity
              key={mot}
              style={[
                styles.categoryOption,
                formData.motorization === mot && styles.categoryOptionSelected,
              ]}
              onPress={() => setFormData({ ...formData, motorization: mot })}
            >
              <Text
                style={[
                  styles.categoryOptionText,
                  formData.motorization === mot && styles.categoryOptionTextSelected,
                ]}
              >
                {mot}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Conducteur assigné (optionnel)</Text>
        <TextInput
          style={styles.formInput}
          placeholder="Jean Dupont"
          value={formData.assignedDriver}
          onChangeText={(text) => setFormData({ ...formData, assignedDriver: text })}
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>Notes (optionnel)</Text>
        <TextInput
          style={[styles.formInput, styles.formInputMultiline]}
          placeholder="Notes sur le véhicule..."
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={4}
        />
      </View>
      <TouchableOpacity
        style={[styles.primaryButton, loading && styles.primaryButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function AddMaintenanceForm({
  vehicleId,
  onAdd,
}: {
  vehicleId: string;
  onAdd: (maintenance: Omit<MaintenanceItem, 'id'>) => Promise<void>;
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
    mileage: '',
    cost: '',
    appointmentDate: '',
    hasAppointment: false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.title) return;
    try {
      setLoading(true);
      await onAdd({
        title: formData.title,
        description: formData.description,
        date: formData.date,
        mileage: formData.mileage || '0 km',
        status: 'done',
        cost: formData.cost ? parseFloat(formData.cost) : undefined,
        appointmentDate: formData.hasAppointment ? formData.appointmentDate : undefined,
      });
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'entretien:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.form}
      contentContainerStyle={styles.formContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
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
              // Convertir le format "15 Fév 2024" en "YYYY-MM-DD" pour le DatePicker
              if (!formData.date) return '';
              try {
                const dateParts = formData.date.split(' ');
                const day = dateParts[0];
                const monthNames = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];
                const month = monthNames.indexOf(dateParts[1].toLowerCase());
                const year = dateParts[2];
                if (month !== -1 && day && year) {
                  const date = new Date(parseInt(year), month, parseInt(day));
                  return date.toISOString().split('T')[0];
                }
              } catch (e) {
                // Si le parsing échoue, essayer de parser directement
                const parsed = new Date(formData.date);
                if (!isNaN(parsed.getTime())) {
                  return parsed.toISOString().split('T')[0];
                }
              }
              return '';
            })()}
            onChange={(date) => {
              // Convertir la date au format attendu (ex: "15 Fév 2024")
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
          <DatePicker
            label="Date du rendez-vous"
            value={(() => {
              if (!formData.appointmentDate) return '';
              try {
                const dateParts = formData.appointmentDate.split(' ');
                const day = dateParts[0];
                const monthNames = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];
                const month = monthNames.indexOf(dateParts[1]?.toLowerCase() || '');
                const year = dateParts[2];
                if (month !== -1 && day && year) {
                  const date = new Date(parseInt(year), month, parseInt(day));
                  return date.toISOString().split('T')[0];
                }
              } catch (e) {
                const parsed = new Date(formData.appointmentDate);
                if (!isNaN(parsed.getTime())) {
                  return parsed.toISOString().split('T')[0];
                }
              }
              return '';
            })()}
            onChange={(date) => {
              const dateObj = new Date(date);
              const formatted = dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
              setFormData({ ...formData, appointmentDate: formatted });
            }}
            placeholder="Sélectionner la date"
            minimumDate={new Date()}
            style={styles.formGroup}
          />
        </View>
      )}
      <TouchableOpacity 
        style={[styles.primaryButton, loading && styles.primaryButtonDisabled]} 
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.primaryButtonText}>
          {loading ? 'Ajout en cours...' : 'Ajouter l\'entretien'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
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
  mainImage: {
    width: '100%',
    height: 220,
    marginBottom: 16,
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  vehicleHeaderLeft: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#020617',
    marginBottom: 4,
  },
  vehicleSubtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginBottom: 2,
  },
  vehicleYear: {
    fontSize: 13,
    color: '#9ca3af',
  },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  badgeLight: {
    backgroundColor: '#e5e7eb',
  },
  badgeText: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    marginTop: 8,
  },
  infoGrid: {
    gap: 12,
  },
  infoCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  infoSubtext: {
    fontSize: 11,
    color: '#9ca3af',
    marginTop: 4,
  },
  motorizationBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
    marginTop: 4,
  },
  motorizationText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1d4ed8',
  },
  statusCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statusLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  statusValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  statusDotGreen: {
    backgroundColor: '#22c55e',
  },
  statusDotOrange: {
    backgroundColor: '#f97316',
  },
  statusValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  documentsContainer: {
    marginBottom: 12,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  documentExpiry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  documentExpiryText: {
    fontSize: 12,
    color: '#6b7280',
  },
  documentExpiryTextExpired: {
    color: '#ef4444',
    fontWeight: '500',
  },
  documentExpiryTextWarning: {
    color: '#f97316',
    fontWeight: '500',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#fff7ed',
    marginBottom: 10,
    gap: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  alertText: {
    fontSize: 12,
    color: '#6b7280',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'center',
  },
  recentMaintenance: {
    marginTop: 8,
  },
  maintenanceItem: {
    flexDirection: 'row',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  maintenanceIcon: {
    width: 32,
    height: 32,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  maintenanceIconDone: {
    backgroundColor: '#dcfce7',
  },
  maintenanceIconUpcoming: {
    backgroundColor: '#fff7ed',
  },
  maintenanceContent: {
    flex: 1,
  },
  maintenanceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  maintenanceDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  maintenanceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  maintenanceMetaText: {
    fontSize: 11,
    color: '#9ca3af',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    marginBottom: 10,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRowContent: {
    flex: 1,
  },
  infoRowLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoRowValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  notesCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  notesLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  notesText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  photosSection: {
    marginTop: 8,
  },
  photosScroll: {
    marginTop: 8,
  },
  photoThumbnail: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    marginRight: 10,
  },
  addPhotoButton: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  addPhotoText: {
    fontSize: 11,
    color: '#6b7280',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  emptyText: {
    fontSize: 13,
    color: '#9ca3af',
    textAlign: 'center',
    padding: 20,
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
  formContent: {
    paddingBottom: 20,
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
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  appointmentInfo: {
    marginTop: 8,
  },
  appointmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: '#dcfce7',
    alignSelf: 'flex-start',
  },
  appointmentBadgePending: {
    backgroundColor: '#fff7ed',
  },
  appointmentText: {
    fontSize: 11,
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
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  categoryOptionSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  categoryOptionText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  categoryOptionTextSelected: {
    color: '#f9fafb',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    objectFit: 'cover',
  },
  editPhotoButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  modalCloseButton: {
    padding: 8,
  },
});

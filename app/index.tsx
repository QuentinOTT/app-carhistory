import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Plus, Wrench, Calendar, ChevronRight, Clock, CheckCircle2, Settings } from 'lucide-react-native';
import { useMemo, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVehicles } from './context/VehicleContext';
import BottomNav from './components/BottomNav';
import VehicleIcon from './components/VehicleIcon';
import AlertsWall from './components/AlertsWall';
import { PieChart, BarChart, getVehicleStatusDistribution, getTopExpenses } from './components/Charts';
import { getAlerts, Alert } from '../src/utils/alertUtils';

export default function HomePage() {
  const router = useRouter();
  const pathname = usePathname();
  const { vehicles, getUpcomingMaintenance } = useVehicles();

  // Limiter à 2 véhicules pour l'accueil
  const displayedVehicles = useMemo(() => vehicles.slice(0, 2), [vehicles]);

  const activeVehiclesCount = useMemo(() => vehicles.length, [vehicles.length]);
  const revisionsCount = useMemo(
    () => vehicles.filter((v) => v.status === 'Révision à prévoir').length,
    [vehicles]
  );

  // Récupérer les entretiens importants à venir (limiter à 3-4)
  const upcomingMaintenance = useMemo(() => {
    const all = getUpcomingMaintenance();
    return all.slice(0, 4); // Limiter à 4 entretiens sur l'accueil
  }, [getUpcomingMaintenance]);

  // Récupérer les alertes
  const alerts = useMemo(() => getAlerts(vehicles), [vehicles]);

  // Données pour les graphiques
  const statusDistribution = useMemo(() => getVehicleStatusDistribution(vehicles), [vehicles]);
  const topExpenses = useMemo(() => getTopExpenses(vehicles, 5), [vehicles]);

  const handleResolveAlert = useCallback((alert: Alert) => {
    // Trouver l'entretien lié ou naviguer vers la page du véhicule
    const vehicle = vehicles.find((v) => v.id === alert.vehicleId);
    if (vehicle) {
      // Si c'est un document expiré, aller à la page du véhicule
      // Sinon, chercher un entretien lié
      if (alert.maintenanceId) {
        router.push(`/maintenance/${alert.vehicleId}/${alert.maintenanceId}`);
      } else {
        router.push(`/vehicle/${alert.vehicleId}`);
      }
    }
  }, [vehicles, router]);

  const renderMaintenanceItem = useCallback(
    ({ item }: { item: { vehicle: typeof vehicles[0]; maintenance: any } }) => (
      <TouchableOpacity
        style={styles.maintenanceCard}
        onPress={() => router.push(`/maintenance/${item.vehicle.id}/${item.maintenance.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.maintenanceCardContent}>
          <View style={styles.maintenanceIconContainer}>
            <Wrench size={16} color="#1d4ed8" />
          </View>
          <View style={styles.maintenanceTextContent}>
            <Text style={styles.maintenanceTitle} numberOfLines={1}>
              {item.maintenance.title}
            </Text>
            <Text style={styles.maintenanceVehicle} numberOfLines={1}>
              {item.vehicle.name} • {item.vehicle.plate}
            </Text>
          </View>
          <View style={styles.maintenanceDateContainer}>
            <Calendar size={12} color="#6b7280" />
            <Text style={styles.maintenanceDate}>{item.maintenance.date}</Text>
          </View>
        </View>
        {item.maintenance.appointmentDate ? (
          <View style={styles.appointmentBadge}>
            <CheckCircle2 size={12} color="#22c55e" />
            <Text style={styles.appointmentText}>RDV pris</Text>
          </View>
        ) : (
          <View style={[styles.appointmentBadge, styles.appointmentBadgePending]}>
            <Clock size={12} color="#f97316" />
            <Text style={[styles.appointmentText, styles.appointmentTextPending]}>À planifier</Text>
          </View>
        )}
      </TouchableOpacity>
    ),
    [router]
  );

  const renderVehicle = useCallback(
    ({ item }: { item: typeof vehicles[0] }) => (
      <TouchableOpacity
        style={styles.vehicleCard}
        onPress={() => router.push(`/vehicle/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.vehicleCardImage}>
          {!item.imageUrl || item.imageUrl === '' ? (
            <VehicleIcon vehicle={item} size={80} color="#9ca3af" />
          ) : null}
        </View>
        <View style={styles.vehicleCardBody}>
          <View style={styles.vehicleCardHeader}>
            <View>
              <Text style={styles.vehicleName}>{item.name}</Text>
              <Text style={styles.vehicleSubtitle}>{item.subtitle}</Text>
            </View>
            <View style={[styles.badge, styles.badgeLight]}>
              <Text style={styles.badgeText}>{item.category}</Text>
            </View>
          </View>
          <View style={styles.vehicleCardFooter}>
            <View
              style={[
                styles.statusDot,
                item.statusColor === 'green' ? styles.statusDotGreen : styles.statusDotOrange,
              ]}
            />
            <Text style={styles.statusText}>{item.status}</Text>
            <Text style={styles.statusDate}>Rév: 12 Oct 2023</Text>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [router]
  );


  const listHeaderComponent = useMemo(
    () => (
      <>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Mes Véhicules</Text>
            <Text style={styles.subtitle}>Gérez vos véhicules et entretiens</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <Settings size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un véhicule..."
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.filterRow}>
          <TouchableOpacity style={[styles.chip, styles.chipFilled]}>
            <Text style={[styles.chipText, styles.chipTextFilled]}>Toutes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Personnel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Boulot</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Autre</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconBlue]} />
            <View>
              <Text style={styles.statLabel}>Véhicules actifs</Text>
              <Text style={styles.statValue}>{activeVehiclesCount}</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, styles.statIconOrange]} />
            <View>
              <Text style={styles.statLabel}>Révision à prévoir</Text>
              <Text style={styles.statValue}>{revisionsCount}</Text>
            </View>
          </View>
        </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Mes Véhicules</Text>
              {vehicles.length > 2 && (
                <TouchableOpacity onPress={() => router.push('/vehicles')}>
                  <Text style={styles.linkButton}>Voir tout ({vehicles.length})</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
      </>
    ),
    [activeVehiclesCount, revisionsCount, vehicles.length, router]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {listHeaderComponent}

          {/* Mur des Alertes - Priorité n°1 */}
          <AlertsWall alerts={alerts} onResolve={handleResolveAlert} />
          
          {/* Affichage des 2 véhicules */}
          {displayedVehicles.map((vehicle) => (
            <View key={vehicle.id}>
              {renderVehicle({ item: vehicle })}
            </View>
          ))}

          {/* Section Entretiens à venir */}
          {upcomingMaintenance.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Entretiens à venir</Text>
                <TouchableOpacity onPress={() => router.push('/service')}>
                  <Text style={styles.linkButton}>Voir tout</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.maintenanceList}>
                {upcomingMaintenance.map((item) => (
                  <View key={item.maintenance.id}>
                    {renderMaintenanceItem({ item })}
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Graphiques de Répartition */}
          <View style={styles.chartsSection}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Répartition par état</Text>
              {statusDistribution.length > 0 && (
                <View style={styles.chartCard}>
                  <PieChart data={statusDistribution} size={140} />
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Top Dépenses</Text>
              {topExpenses.length > 0 && (
                <View style={styles.chartCard}>
                  <BarChart data={topExpenses} height={180} />
                </View>
              )}
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity
          style={styles.fabButton}
          onPress={() => router.push('/add-vehicle')}
          activeOpacity={0.8}
        >
          <Plus size={24} color="#f9fafb" />
        </TouchableOpacity>

        <BottomNav pathname={pathname} router={router} />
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
  listContent: {
    padding: 16,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  settingsButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    marginBottom: 12,
  },
  searchInput: {
    padding: 10,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    fontSize: 14,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  chipFilled: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  chipText: {
    fontSize: 12,
    color: '#4b5563',
  },
  chipTextFilled: {
    color: '#f9fafb',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 25,
    elevation: 6,
  },
  statIcon: {
    width: 24,
    height: 24,
    borderRadius: 999,
  },
  statIconBlue: {
    backgroundColor: '#1d4ed8',
  },
  statIconOrange: {
    backgroundColor: '#ea580c',
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  linkButton: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  maintenanceList: {
    gap: 8,
    marginTop: 8,
  },
  maintenanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  maintenanceCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  maintenanceIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
  },
  maintenanceTextContent: {
    flex: 1,
  },
  maintenanceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#020617',
    marginBottom: 2,
  },
  maintenanceVehicle: {
    fontSize: 12,
    color: '#6b7280',
  },
  maintenanceDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  maintenanceDate: {
    fontSize: 11,
    color: '#6b7280',
  },
  appointmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
    fontSize: 10,
    fontWeight: '500',
    color: '#166534',
  },
  appointmentTextPending: {
    color: '#9a3412',
  },
  vehicleCard: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.12,
    shadowRadius: 40,
    elevation: 8,
  },
  vehicleCardImage: {
    width: '100%',
    height: 140,
    borderRadius: 18,
    backgroundColor: '#e5e7eb',
    marginBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleCardBody: {
    gap: 8,
  },
  vehicleCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#020617',
  },
  vehicleSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  badgeLight: {
    backgroundColor: '#e5e7eb',
  },
  badgeText: {
    fontSize: 11,
    color: '#374151',
  },
  vehicleCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  statusDotGreen: {
    backgroundColor: '#22c55e',
  },
  statusDotOrange: {
    backgroundColor: '#f97316',
  },
  statusText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusDate: {
    fontSize: 11,
    color: '#6b7280',
    marginLeft: 'auto',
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
  chartsSection: {
    marginTop: 8,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 25,
    elevation: 6,
    alignItems: 'center',
  },
});

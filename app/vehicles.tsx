import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Car, Plus } from 'lucide-react-native';
import { useMemo, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVehicles } from './context/VehicleContext';
import BottomNav from './components/BottomNav';
import VehicleIcon from './components/VehicleIcon';

export default function VehiclesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { vehicles } = useVehicles();

  const renderVehicle = useCallback(
    ({ item }: { item: typeof vehicles[0] }) => (
      <TouchableOpacity
        style={styles.vehicleCard}
        onPress={() => router.push(`/vehicle/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.vehicleCardImage}>
          {!item.imageUrl || item.imageUrl === '' ? (
            <VehicleIcon vehicle={item} size={100} color="#9ca3af" />
          ) : null}
        </View>
        <View style={styles.vehicleCardBody}>
          <View style={styles.vehicleCardHeader}>
            <View style={styles.vehicleCardHeaderLeft}>
              <Text style={styles.vehicleName}>{item.name}</Text>
              <Text style={styles.vehicleSubtitle}>{item.subtitle}</Text>
              {item.year && (
                <Text style={styles.vehicleYear}>{item.year}</Text>
              )}
            </View>
            <View style={[styles.badge, styles.badgeLight]}>
              <Text style={styles.badgeText}>{item.category}</Text>
            </View>
          </View>
          
          <View style={styles.vehicleCardInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Plaque</Text>
              <Text style={styles.infoValue}>{item.plate}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Kilométrage</Text>
              <Text style={styles.infoValue}>{item.mileage}</Text>
            </View>
            {item.motorization && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Motorisation</Text>
                <Text style={styles.infoValue}>{item.motorization}</Text>
              </View>
            )}
          </View>

          <View style={styles.vehicleCardFooter}>
            <View
              style={[
                styles.statusDot,
                item.statusColor === 'green' ? styles.statusDotGreen : styles.statusDotOrange,
              ]}
            />
            <Text style={styles.statusText}>{item.status}</Text>
            {item.vehicleStatus && (
              <>
                <Text style={styles.separator}>•</Text>
                <Text style={styles.vehicleStatusText}>{item.vehicleStatus}</Text>
              </>
            )}
          </View>
        </View>
      </TouchableOpacity>
    ),
    [router]
  );

  const keyExtractor = useCallback((item: typeof vehicles[0]) => item.id, []);

  const listHeaderComponent = useMemo(
    () => (
      <>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Mes Véhicules</Text>
            <Text style={styles.subtitle}>
              {vehicles.length} véhicule{vehicles.length > 1 ? 's' : ''} enregistré{vehicles.length > 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{vehicles.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {vehicles.filter((v) => v.status === 'En ordre').length}
            </Text>
            <Text style={styles.statLabel}>En ordre</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {vehicles.filter((v) => v.status === 'Révision à prévoir').length}
            </Text>
            <Text style={styles.statLabel}>À réviser</Text>
          </View>
        </View>
      </>
    ),
    [vehicles]
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <FlatList
          data={vehicles}
          renderItem={renderVehicle}
          keyExtractor={keyExtractor}
          ListHeaderComponent={listHeaderComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Car size={48} color="#d1d5db" />
              <Text style={styles.emptyTitle}>Aucun véhicule</Text>
              <Text style={styles.emptyText}>
                Ajoutez votre premier véhicule pour commencer
              </Text>
            </View>
          }
        />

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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#020617',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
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
  vehicleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.12,
    shadowRadius: 40,
    elevation: 8,
  },
  vehicleCardImage: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleCardBody: {
    gap: 12,
  },
  vehicleCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  vehicleCardHeaderLeft: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#020617',
    marginBottom: 4,
  },
  vehicleSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 2,
  },
  vehicleYear: {
    fontSize: 12,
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
  vehicleCardInfo: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#111827',
  },
  vehicleCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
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
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  separator: {
    fontSize: 12,
    color: '#d1d5db',
  },
  vehicleStatusText: {
    fontSize: 12,
    color: '#6b7280',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 300,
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
});


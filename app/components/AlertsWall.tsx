import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AlertTriangle, ChevronRight } from 'lucide-react-native';
import { Alert } from '../utils/alertUtils';

interface AlertsWallProps {
  alerts: Alert[];
  onResolve: (alert: Alert) => void;
}

export default function AlertsWall({ alerts, onResolve }: AlertsWallProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <AlertTriangle size={20} color="#ef4444" />
          </View>
          <View>
            <Text style={styles.title}>Mur des Alertes</Text>
            <Text style={styles.subtitle}>{alerts.length} alerte{alerts.length > 1 ? 's' : ''} requise{alerts.length > 1 ? 's' : ''}</Text>
          </View>
        </View>
      </View>

      {alerts.slice(0, 1).map((alert) => (
        <TouchableOpacity
          key={alert.id}
          style={[
            styles.alertCard,
            alert.type === 'expired' && styles.alertCardExpired,
          ]}
          onPress={() => onResolve(alert)}
          activeOpacity={0.7}
        >
          <View style={styles.alertContent}>
            <View style={styles.alertIconContainer}>
              <AlertTriangle
                size={18}
                color={alert.type === 'expired' ? '#ef4444' : '#f97316'}
              />
            </View>
            <View style={styles.alertTextContainer}>
              <Text style={styles.alertVehicle}>
                {alert.vehicleName} ({alert.vehiclePlate})
              </Text>
              <Text style={styles.alertMessage}>{alert.message}</Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </View>
          <TouchableOpacity
            style={styles.resolveButton}
            onPress={() => onResolve(alert)}
            activeOpacity={0.8}
          >
            <Text style={styles.resolveButtonText}>Régler maintenant</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#020617',
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  alertCard: {
    backgroundColor: '#fff7ed',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#fed7aa',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  alertCardExpired: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  alertIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertTextContainer: {
    flex: 1,
  },
  alertVehicle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  resolveButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  resolveButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
});


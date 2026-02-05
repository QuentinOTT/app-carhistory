import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Vehicle } from '../../src/types';

interface PieChartProps {
  data: { label: string; value: number; color: string }[];
  size?: number;
}

export function PieChart({ data, size = 120 }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0 || data.length === 0) return null;

  return (
    <View style={styles.chartContainer}>
      <View style={styles.pieChartContainer}>
        {data.map((item, index) => {
          const percentage = (item.value / total) * 100;
          return (
            <View
              key={index}
              style={[
                styles.pieSegment,
                {
                  backgroundColor: item.color,
                  width: `${percentage}%`,
                },
              ]}
            />
          );
        })}
      </View>
      <View style={styles.legend}>
        {data.map((item, index) => {
          const percentage = Math.round((item.value / total) * 100);
          return (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={styles.legendText}>
                {item.label}: {item.value} ({percentage}%)
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

interface BarChartProps {
  data: { label: string; value: number; color: string }[];
  maxValue?: number;
  height?: number;
}

export function BarChart({ data, maxValue, height = 150 }: BarChartProps) {
  const max = maxValue || Math.max(...data.map((item) => item.value), 0);
  if (max === 0 || data.length === 0) return null;

  return (
    <View style={styles.chartContainer}>
      <View style={[styles.barChartContainer, { height }]}>
        {data.map((item, index) => {
          const barHeight = (item.value / max) * 100;
          return (
            <View key={index} style={styles.barWrapper}>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${barHeight}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{Math.round(item.value)}€</Text>
              </View>
              <Text style={styles.barLabel} numberOfLines={1}>
                {item.label.length > 10 ? item.label.substring(0, 10) + '...' : item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function getVehicleStatusDistribution(vehicles: Vehicle[]) {
  let enService = 0; // Véhicules sans entretien à prévoir
  let avecRdv = 0; // Véhicules avec entretien et RDV pris
  let sansRdv = 0; // Véhicules avec entretien mais sans RDV

  vehicles.forEach((vehicle) => {
    // Filtrer les entretiens à venir
    const upcomingMaintenance = vehicle.maintenance.filter((m) => m.status === 'upcoming');
    
    if (upcomingMaintenance.length === 0) {
      // Pas d'entretien à prévoir = en service
      enService++;
    } else {
      // Vérifier s'il y a au moins un entretien avec RDV pris
      const hasAppointment = upcomingMaintenance.some((m) => m.appointmentDate);
      
      if (hasAppointment) {
        avecRdv++;
      } else {
        sansRdv++;
      }
    }
  });

  const result = [];
  
  if (enService > 0) {
    result.push({ label: 'En service', value: enService, color: '#22c55e' });
  }
  
  if (avecRdv > 0) {
    result.push({ label: 'RDV pris', value: avecRdv, color: '#3b82f6' });
  }
  
  if (sansRdv > 0) {
    result.push({ label: 'À planifier', value: sansRdv, color: '#f97316' });
  }

  return result;
}

export function getTopExpenses(vehicles: Vehicle[], limit: number = 5) {
  return vehicles
    .map((vehicle) => ({
      label: vehicle.name,
      value: vehicle.totalCostOfOwnership || vehicle.purchasePrice || 0,
      color: '#1d4ed8',
    }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

const styles = StyleSheet.create({
  chartContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChartContainer: {
    flexDirection: 'row',
    width: '100%',
    height: 20,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  pieSegment: {
    height: '100%',
  },
  legend: {
    width: '100%',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#374151',
  },
  barChartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  barContainer: {
    width: '100%',
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 8,
  },
  bar: {
    width: '80%',
    minHeight: 4,
    borderRadius: 4,
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: 10,
    fontWeight: '600',
    color: '#111827',
    marginTop: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#6b7280',
    textAlign: 'center',
    width: '100%',
  },
});

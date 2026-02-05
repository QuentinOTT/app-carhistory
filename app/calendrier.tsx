import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Calendar as CalendarIcon, Wrench, ChevronLeft, ChevronRight, Clock, CheckCircle2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVehicles } from './context/VehicleContext';
import { Vehicle, MaintenanceItem } from '../src/types';
import BottomNav from './components/BottomNav';

type MaintenanceWithVehicle = {
  vehicle: Vehicle;
  maintenance: MaintenanceItem;
};

export default function CalendrierPage() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { vehicles, getUpcomingMaintenance } = useVehicles();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Lundi
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  });

  // Récupérer tous les entretiens à venir
  const allUpcomingMaintenance = useMemo(() => getUpcomingMaintenance(), [getUpcomingMaintenance]);

  // Calculer les jours de la semaine
  const weekDays = useMemo(() => {
    const days = [];
    const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      days.push({
        date,
        dayName: dayNames[i],
        dayNumber: date.getDate(),
        month: monthNames[date.getMonth()],
        isToday: date.toDateString() === new Date().toDateString(),
      });
    }
    
    return days;
  }, [currentWeekStart]);

  // Obtenir le mois et l'année de la semaine
  const weekMonthYear = useMemo(() => {
    const firstDay = weekDays[0];
    const lastDay = weekDays[6];
    
    if (firstDay.date.getMonth() === lastDay.date.getMonth()) {
      return `${firstDay.month} ${firstDay.date.getFullYear()}`;
    } else {
      return `${firstDay.month} - ${lastDay.month} ${firstDay.date.getFullYear()}`;
    }
  }, [weekDays]);

  // Grouper les entretiens par jour
  const maintenanceByDay = useMemo(() => {
    const grouped: { [key: string]: MaintenanceWithVehicle[] } = {};
    
    allUpcomingMaintenance.forEach((item) => {
      try {
        // Parser la date (format: "15 Fév 2024")
        const dateParts = item.maintenance.date.split(' ');
        if (dateParts.length < 3) return;

        const day = parseInt(dateParts[0]);
        const monthNames = ['jan', 'fév', 'mar', 'avr', 'mai', 'jun', 'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'];
        const month = monthNames.indexOf(dateParts[1].toLowerCase());
        const year = parseInt(dateParts[2]);

        if (month === -1 || isNaN(day) || isNaN(year)) return;

        const maintenanceDate = new Date(year, month, day);
        maintenanceDate.setHours(0, 0, 0, 0);
        
        // Vérifier si la date est dans la semaine actuelle
        const weekEnd = new Date(currentWeekStart);
        weekEnd.setDate(currentWeekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        
        if (maintenanceDate >= currentWeekStart && maintenanceDate <= weekEnd) {
          const dateKey = maintenanceDate.toDateString();
          if (!grouped[dateKey]) {
            grouped[dateKey] = [];
          }
          grouped[dateKey].push(item);
        }
      } catch (error) {
        // Ignorer les dates invalides
      }
    });

    return grouped;
  }, [allUpcomingMaintenance, currentWeekStart]);

  const goToPreviousWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(currentWeekStart.getDate() - 7);
    setCurrentWeekStart(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(newDate);
  };

  const goToToday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    setCurrentWeekStart(monday);
  };

  const renderMaintenanceItem = (item: MaintenanceWithVehicle) => (
    <TouchableOpacity
      key={`${item.vehicle.id}-${item.maintenance.id}`}
      style={styles.maintenanceItem}
      onPress={() => router.push(`/maintenance/${item.vehicle.id}/${item.maintenance.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.maintenanceItemContent}>
        <View style={styles.maintenanceIconSmall}>
          <Wrench size={14} color="#1d4ed8" />
        </View>
        <View style={styles.maintenanceItemText}>
          <Text style={styles.maintenanceItemTitle} numberOfLines={1}>
            {item.maintenance.title}
          </Text>
          <Text style={styles.maintenanceItemVehicle} numberOfLines={1}>
            {item.vehicle.name}
          </Text>
        </View>
        {item.maintenance.appointmentDate ? (
          <CheckCircle2 size={14} color="#22c55e" />
        ) : (
          <Clock size={14} color="#f97316" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
          <View>
            <Text style={styles.title}>Calendrier</Text>
            <Text style={styles.subtitle}>Vue hebdomadaire des entretiens</Text>
          </View>
        </View>

        {/* Contrôles de navigation */}
        <View style={styles.weekControls}>
          <TouchableOpacity onPress={goToPreviousWeek} style={styles.weekControlButton} activeOpacity={0.7}>
            <ChevronLeft size={20} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity onPress={goToToday} style={styles.todayButton} activeOpacity={0.7}>
            <Text style={styles.todayButtonText}>Aujourd'hui</Text>
          </TouchableOpacity>
          <Text style={styles.weekTitle}>{weekMonthYear}</Text>
          <TouchableOpacity onPress={goToNextWeek} style={styles.weekControlButton} activeOpacity={0.7}>
            <ChevronRight size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Calendrier des jours */}
          <View style={styles.calendarHeader}>
            {weekDays.map((day, index) => (
              <View key={index} style={styles.dayColumn}>
                <Text style={styles.dayName}>{day.dayName}</Text>
                <View style={[styles.dayNumberContainer, day.isToday && styles.dayNumberContainerToday]}>
                  <Text style={[styles.dayNumber, day.isToday && styles.dayNumberToday]}>
                    {day.dayNumber}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Entretiens par jour */}
          <View style={styles.daysContainer}>
            {weekDays.map((day, index) => {
              const dateKey = day.date.toDateString();
              const dayMaintenance = maintenanceByDay[dateKey] || [];

              return (
                <View key={index} style={styles.dayContent}>
                  {dayMaintenance.length > 0 ? (
                    <>
                      {dayMaintenance.map(renderMaintenanceItem)}
                      {dayMaintenance.length > 2 && (
                        <Text style={styles.moreText}>
                          +{dayMaintenance.length - 2} autre{dayMaintenance.length - 2 > 1 ? 's' : ''}
                        </Text>
                      )}
                    </>
                  ) : (
                    <Text style={styles.emptyDayText}>Aucun entretien</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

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
  weekControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  weekControlButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  todayButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#111827',
  },
  todayButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  weekTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  calendarHeader: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  dayNumberContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  dayNumberContainerToday: {
    backgroundColor: '#111827',
  },
  dayNumber: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  dayNumberToday: {
    color: '#ffffff',
  },
  daysContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  dayContent: {
    flex: 1,
    paddingHorizontal: 4,
    minHeight: 200,
  },
  maintenanceItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  maintenanceItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  maintenanceIconSmall: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
  },
  maintenanceItemText: {
    flex: 1,
  },
  maintenanceItemTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#020617',
    marginBottom: 2,
  },
  maintenanceItemVehicle: {
    fontSize: 10,
    color: '#6b7280',
  },
  emptyDayText: {
    fontSize: 11,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  moreText: {
    fontSize: 10,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 100,
  },
});

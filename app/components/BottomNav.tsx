import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Home, Car, Wrench, Calendar } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type BottomNavProps = {
  pathname: string;
  router: any;
};

export default function BottomNav({ pathname, router }: BottomNavProps) {
  const items = [
    { label: 'Home', to: '/', icon: Home },
    { label: 'Véhicules', to: '/vehicles', icon: Car },
    { label: 'Service', to: '/service', icon: Wrench },
    { label: 'Calendrier', to: '/calendrier', icon: Calendar },
  ];

  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.bottomNav}>
        {items.map((item) => {
          const isActive = pathname === item.to;
          const Icon = item.icon;
          return (
            <TouchableOpacity
              key={item.label}
              style={[styles.bottomNavItem, isActive && styles.bottomNavItemActive]}
              onPress={() => {
                if (!isActive) {
                  router.replace(item.to);
                }
              }}
              activeOpacity={0.6}
              disabled={isActive}
            >
              <Icon size={20} color={isActive ? '#111827' : '#6b7280'} />
              <Text style={[styles.bottomNavLabel, isActive && styles.bottomNavLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#ffffff',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 4,
  },
  bottomNavItemActive: {
    // Active state styling
  },
  bottomNavLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 2,
  },
  bottomNavLabelActive: {
    color: '#111827',
    fontWeight: '600',
  },
});


import { View, StyleSheet } from 'react-native';
import { Car, Truck, Bike, CarFront } from 'lucide-react-native';
import { Vehicle } from '../../src/types';

type VehicleType = 'berline' | 'suv' | 'utilitaire' | 'moto' | 'default';

export function getVehicleType(vehicle: Vehicle): VehicleType {
  // Si le type est explicitement défini, l'utiliser
  if (vehicle.vehicleType) {
    return vehicle.vehicleType;
  }

  // Sinon, détecter automatiquement depuis le subtitle et le nom
  const subtitle = vehicle.subtitle?.toLowerCase() || '';
  const name = vehicle.name?.toLowerCase() || '';
  const combined = `${subtitle} ${name}`;

  if (combined.includes('suv') || combined.includes('4x4') || combined.includes('crossover')) {
    return 'suv';
  }
  if (combined.includes('utilitaire') || combined.includes('van') || combined.includes('camionnette')) {
    return 'utilitaire';
  }
  if (combined.includes('moto') || combined.includes('scooter') || combined.includes('motorcycle')) {
    return 'moto';
  }
  if (combined.includes('berline') || combined.includes('sedan') || combined.includes('citadine')) {
    return 'berline';
  }
  
  return 'default';
}

interface VehicleIconProps {
  vehicle: Vehicle;
  size?: number;
  color?: string;
  style?: any;
}

export default function VehicleIcon({ vehicle, size = 64, color = '#6b7280', style }: VehicleIconProps) {
  const vehicleType = getVehicleType(vehicle);

  const renderIcon = () => {
    switch (vehicleType) {
      case 'suv':
        return <CarFront size={size} color={color} />;
      case 'utilitaire':
        return <Truck size={size} color={color} />;
      case 'moto':
        return <Bike size={size} color={color} />;
      case 'berline':
      default:
        return <Car size={size} color={color} />;
    }
  };

  return (
    <View style={[styles.container, style]}>
      {renderIcon()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});


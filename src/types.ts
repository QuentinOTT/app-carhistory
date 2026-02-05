export type VehicleCategory = 'Personnel' | 'Boulot' | 'Autre';
export type VehicleStatus = 'En service' | 'En réparation' | 'Vendu' | 'Hors d\'usage';
export type MotorizationType = 'Essence' | 'Diesel' | 'Électrique' | 'Hybride';
export type VehicleType = 'berline' | 'suv' | 'utilitaire' | 'moto' | 'default';

export type MaintenanceItem = {
  id: string;
  title: string;
  description: string;
  date: string;
  mileage: string;
  status: 'done' | 'upcoming';
  cost?: number;
  appointmentDate?: string; // Date du rendez-vous si pris, undefined si pas encore pris
};

export type Document = {
  id: string;
  type: 'carte_grise' | 'assurance' | 'controle_technique';
  name: string;
  expiryDate?: string;
  fileUrl?: string;
};

export type Vehicle = {
  id: string;
  name: string;
  subtitle: string;
  plate: string;
  category: VehicleCategory;
  status: 'En ordre' | 'Révision à prévoir';
  statusColor: 'green' | 'orange';
  purchaseDate: string;
  mileage: string;
  mileageLastUpdate?: string;
  imageUrl: string;
  maintenance: MaintenanceItem[];
  
  // Fiche d'identité technique
  brand?: string;
  model?: string;
  year?: number;
  color?: string;
  vin?: string;
  motorization?: MotorizationType;
  
  // Gestion administrative
  vehicleStatus?: VehicleStatus;
  documents?: Document[];
  insuranceExpiry?: string;
  technicalControlExpiry?: string;
  
  // Performances et coûts
  averageConsumption?: number; // L/100km
  totalCostOfOwnership?: number; // TCO en euros
  purchasePrice?: number;
  
  // Options de confort
  photos?: string[];
  assignedDriver?: string;
  notes?: string;
  vehicleType?: VehicleType; // Type de véhicule pour l'icône
};


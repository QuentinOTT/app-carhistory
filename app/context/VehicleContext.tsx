import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Vehicle, MaintenanceItem } from '../../src/types';
import {
  getVehicles,
  createVehicle as createVehicleService,
  updateVehicle as updateVehicleService,
  deleteVehicle as deleteVehicleService,
  addMaintenance as addMaintenanceService,
  updateMaintenance as updateMaintenanceService,
  deleteMaintenance as deleteMaintenanceService,
} from '../../src/lib/vehicleService';
import { initializeAnonymousAuth } from '../../src/lib/supabase';

type VehicleContextType = {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | null;
  refreshVehicles: () => Promise<void>;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'maintenance' | 'documents' | 'photos'>) => Promise<void>;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  addMaintenance: (vehicleId: string, maintenance: Omit<MaintenanceItem, 'id'>) => Promise<void>;
  updateMaintenance: (id: string, updates: Partial<MaintenanceItem>) => Promise<void>;
  deleteMaintenance: (id: string) => Promise<void>;
  getUpcomingMaintenance: () => Array<{ vehicle: Vehicle; maintenance: MaintenanceItem }>;
};

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

// Données initiales pour le développement (fallback si Supabase n'est pas configuré)
const initialVehicles: Vehicle[] = [
  {
    id: '1',
    name: 'Tesla Model 3',
    subtitle: 'Berline Électrique',
    plate: 'AA-123-BB',
    category: 'Personnel',
    status: 'En ordre',
    statusColor: 'green',
    purchaseDate: '2023-10-12',
    mileage: '45 090 km',
    mileageLastUpdate: '15 Jan 2024',
    imageUrl: '', // Pas d'image pour afficher l'icône de berline
    brand: 'Tesla',
    model: 'Model 3',
    year: 2023,
    color: 'Blanc nacré',
    vin: '5YJ3E1EA1KF123456',
    motorization: 'Électrique',
    vehicleStatus: 'En service',
    purchasePrice: 42900,
    averageConsumption: 0, // Électrique
    totalCostOfOwnership: 45200,
    assignedDriver: 'Jean Dupont',
    notes: 'Pneus hiver stockés au garage. Le bouton de la fenêtre arrière droite est parfois capricieux.',
    documents: [
      {
        id: 'd1',
        type: 'carte_grise',
        name: 'Carte grise',
        expiryDate: '2025-10-12',
      },
      {
        id: 'd2',
        type: 'assurance',
        name: 'Assurance Allianz',
        expiryDate: '2024-12-31',
      },
      {
        id: 'd3',
        type: 'controle_technique',
        name: 'Contrôle technique',
        expiryDate: '2026-10-12',
      },
    ],
    insuranceExpiry: '2024-12-31',
    technicalControlExpiry: '2026-10-12',
    photos: [],
    maintenance: [
      {
        id: 'm1',
        title: 'Vidange complète',
        description: 'Huile moteur + Filtre',
        date: '12 Oct 2023',
        mileage: '42 150 km',
        status: 'done',
        cost: 120,
      },
      {
        id: 'm2',
        title: 'Changement pneus',
        description: '4 pneus toutes saisons',
        date: '02 Jan 2024',
        mileage: '44 020 km',
        status: 'done',
        cost: 450,
      },
      {
        id: 'm3',
        title: 'Révision générale',
        description: 'Contrôle technique complet',
        date: '15 Fév 2024',
        mileage: '50 000 km',
        status: 'upcoming',
        cost: 300,
        appointmentDate: '18 Fév 2024',
      },
    ],
  },
  {
    id: '2',
    name: 'Peugeot 308',
    subtitle: 'Berline Essence',
    plate: 'BB-456-CC',
    category: 'Boulot',
    status: 'Révision à prévoir',
    statusColor: 'orange',
    purchaseDate: '2022-05-20',
    mileage: '38 500 km',
    mileageLastUpdate: '10 Jan 2024',
    imageUrl: '',
    brand: 'Peugeot',
    model: '308',
    year: 2022,
    color: 'Gris métallisé',
    vin: 'VF3XXXXXXXXXXXXXX',
    motorization: 'Essence',
    vehicleStatus: 'En service',
    purchasePrice: 24500,
    averageConsumption: 6.2,
    totalCostOfOwnership: 28500,
    assignedDriver: 'Marie Martin',
    notes: 'Véhicule de fonction. Entretien régulier effectué.',
    documents: [
      {
        id: 'd4',
        type: 'carte_grise',
        name: 'Carte grise',
        expiryDate: '2025-05-20',
      },
      {
        id: 'd5',
        type: 'assurance',
        name: 'Assurance MAIF',
        expiryDate: '2024-11-30',
      },
    ],
    insuranceExpiry: '2024-11-30',
    technicalControlExpiry: '2025-05-20',
    maintenance: [
      {
        id: 'm4',
        title: 'Vidange',
        description: 'Huile moteur',
        date: '10 Jan 2024',
        mileage: '35 000 km',
        status: 'done',
        cost: 85,
      },
      {
        id: 'm5',
        title: 'Changement plaquettes',
        description: 'Plaquettes avant et arrière',
        date: '20 Fév 2024',
        mileage: '40 000 km',
        status: 'upcoming',
        cost: 180,
        // Pas de appointmentDate = rendez-vous pas encore pris
      },
    ],
  },
  {
    id: '3',
    name: 'Range Rover Sport',
    subtitle: 'SUV Diesel',
    plate: 'CC-789-DD',
    category: 'Personnel',
    status: 'En ordre',
    statusColor: 'green',
    purchaseDate: '2021-03-15',
    mileage: '72 300 km',
    mileageLastUpdate: '20 Jan 2024',
    imageUrl: '',
    brand: 'Land Rover',
    model: 'Range Rover Sport',
    year: 2021,
    color: 'Noir',
    vin: 'SALXXXXXXXXXXXXXX',
    motorization: 'Diesel',
    vehicleStatus: 'En service',
    purchasePrice: 65000,
    averageConsumption: 8.5,
    totalCostOfOwnership: 78000,
    assignedDriver: 'Pierre Durand',
    notes: 'Véhicule tout-terrain. Entretien premium recommandé.',
    documents: [
      {
        id: 'd6',
        type: 'carte_grise',
        name: 'Carte grise',
        expiryDate: '2026-03-15',
      },
      {
        id: 'd7',
        type: 'assurance',
        name: 'Assurance AXA',
        expiryDate: '2024-09-30',
      },
      {
        id: 'd8',
        type: 'controle_technique',
        name: 'Contrôle technique',
        expiryDate: '2025-03-15',
      },
    ],
    insuranceExpiry: '2024-09-30',
    technicalControlExpiry: '2025-03-15',
    maintenance: [
      {
        id: 'm6',
        title: 'Vidange complète',
        description: 'Huile moteur + Filtres (air, habitacle, carburant)',
        date: '15 Déc 2023',
        mileage: '68 000 km',
        status: 'done',
        cost: 320,
      },
      {
        id: 'm7',
        title: 'Changement pneus hiver',
        description: '4 pneus hiver premium',
        date: '01 Nov 2023',
        mileage: '66 500 km',
        status: 'done',
        cost: 1200,
      },
      {
        id: 'm8',
        title: 'Révision 70 000 km',
        description: 'Révision complète + changement courroie de distribution',
        date: '10 Mar 2024',
        mileage: '70 000 km',
        status: 'upcoming',
        cost: 850,
        appointmentDate: '12 Mar 2024',
      },
      {
        id: 'm9',
        title: 'Nettoyage intérieur premium',
        description: 'Détailing complet intérieur et extérieur',
        date: '25 Fév 2024',
        mileage: '72 000 km',
        status: 'upcoming',
        cost: 250,
      },
    ],
  },
  {
    id: '4',
    name: 'Renault Master',
    subtitle: 'Utilitaire Diesel',
    plate: 'DD-321-EE',
    category: 'Boulot',
    status: 'Révision à prévoir',
    statusColor: 'orange',
    purchaseDate: '2020-08-10',
    mileage: '125 000 km',
    mileageLastUpdate: '18 Jan 2024',
    imageUrl: '',
    brand: 'Renault',
    model: 'Master',
    year: 2020,
    color: 'Blanc',
    vin: 'VF1XXXXXXXXXXXXXX',
    motorization: 'Diesel',
    vehicleStatus: 'En service',
    purchasePrice: 32000,
    averageConsumption: 9.8,
    totalCostOfOwnership: 42000,
    assignedDriver: 'Thomas Bernard',
    notes: 'Véhicule de livraison. Kilométrage élevé, entretien régulier essentiel.',
    documents: [
      {
        id: 'd9',
        type: 'carte_grise',
        name: 'Carte grise',
        expiryDate: '2025-08-10',
      },
      {
        id: 'd10',
        type: 'assurance',
        name: 'Assurance Groupama',
        expiryDate: '2024-08-31',
      },
      {
        id: 'd11',
        type: 'controle_technique',
        name: 'Contrôle technique',
        expiryDate: '2024-01-15', // Expiré pour créer une alerte
      },
    ],
    insuranceExpiry: '2024-08-31',
    technicalControlExpiry: '2024-08-10',
    maintenance: [
      {
        id: 'm10',
        title: 'Vidange',
        description: 'Huile moteur + Filtre à huile',
        date: '05 Jan 2024',
        mileage: '120 000 km',
        status: 'done',
        cost: 95,
      },
      {
        id: 'm11',
        title: 'Changement plaquettes avant',
        description: 'Plaquettes de frein avant',
        date: '12 Jan 2024',
        mileage: '121 500 km',
        status: 'done',
        cost: 140,
      },
      {
        id: 'm12',
        title: 'Révision 125 000 km',
        description: 'Révision complète + changement courroie',
        date: '28 Fév 2024',
        mileage: '125 000 km',
        status: 'upcoming',
        cost: 650,
        // Pas de rendez-vous pris
      },
      {
        id: 'm13',
        title: 'Contrôle technique',
        description: 'Contrôle technique obligatoire',
        date: '10 Août 2024',
        mileage: '130 000 km',
        status: 'upcoming',
        cost: 80,
        appointmentDate: '08 Août 2024',
      },
      {
        id: 'm14',
        title: 'Changement pneus',
        description: '4 pneus toutes saisons',
        date: '15 Avr 2024',
        mileage: '128 000 km',
        status: 'upcoming',
        cost: 520,
      },
    ],
  },
  {
    id: '5',
    name: 'BMW Série 3',
    subtitle: 'Berline Hybride',
    plate: 'EE-654-FF',
    category: 'Personnel',
    status: 'En ordre',
    statusColor: 'green',
    purchaseDate: '2023-06-01',
    mileage: '28 500 km',
    mileageLastUpdate: '22 Jan 2024',
    imageUrl: '',
    brand: 'BMW',
    model: 'Série 3',
    year: 2023,
    color: 'Bleu métallisé',
    vin: 'WBAXXXXXXXXXXXXXX',
    motorization: 'Hybride',
    vehicleStatus: 'En service',
    purchasePrice: 48000,
    averageConsumption: 5.8,
    totalCostOfOwnership: 51000,
    assignedDriver: 'Sophie Laurent',
    notes: 'Véhicule hybride, consommation optimale. Entretien BMW recommandé.',
    documents: [
      {
        id: 'd12',
        type: 'carte_grise',
        name: 'Carte grise',
        expiryDate: '2026-06-01',
      },
      {
        id: 'd13',
        type: 'assurance',
        name: 'Assurance Direct Assurance',
        expiryDate: '2024-12-15',
      },
      {
        id: 'd14',
        type: 'controle_technique',
        name: 'Contrôle technique',
        expiryDate: '2027-06-01',
      },
    ],
    insuranceExpiry: '2024-12-15',
    technicalControlExpiry: '2027-06-01',
    maintenance: [
      {
        id: 'm15',
        title: 'Premier entretien',
        description: 'Vidange + Contrôle général',
        date: '15 Juin 2023',
        mileage: '2 000 km',
        status: 'done',
        cost: 280,
      },
      {
        id: 'm16',
        title: 'Entretien 20 000 km',
        description: 'Vidange + Filtres + Contrôle hybride',
        date: '10 Nov 2023',
        mileage: '20 000 km',
        status: 'done',
        cost: 450,
      },
      {
        id: 'm17',
        title: 'Révision 30 000 km',
        description: 'Révision complète BMW',
        date: '05 Mar 2024',
        mileage: '30 000 km',
        status: 'upcoming',
        cost: 650,
        appointmentDate: '08 Mar 2024',
      },
      {
        id: 'm18',
        title: 'Changement pneus été',
        description: '4 pneus été premium',
        date: '20 Avr 2024',
        mileage: '32 000 km',
        status: 'upcoming',
        cost: 680,
      },
    ],
  },
];

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Charger les véhicules au démarrage
  const loadVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Restaurer la session utilisateur (si elle existe) avant de charger les données
      // Cela garantit que l'utilisateur reste connecté même après avoir fermé l'app
      try {
        // La fonction initializeAnonymousAuth restaure automatiquement la session
        // et ne crée une session anonyme que si aucune session n'existe
        await initializeAnonymousAuth();
      } catch (authError) {
        // Si l'auth échoue, on continue quand même
        console.log('Auth:', authError);
      }
      
      const data = await getVehicles();
      setVehicles(data);
    } catch (err: any) {
      console.error('Erreur lors du chargement des véhicules:', err);
      setError(err.message || 'Erreur lors du chargement des véhicules');
      // En cas d'erreur (ex: Supabase non configuré), utiliser les données initiales
      setVehicles(initialVehicles);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  // Rafraîchir les véhicules
  const refreshVehicles = useCallback(async () => {
    await loadVehicles();
  }, [loadVehicles]);

  // Ajouter un véhicule
  const addVehicle = useCallback(async (vehicle: Omit<Vehicle, 'id' | 'maintenance' | 'documents' | 'photos'>) => {
    try {
      const newVehicle = await createVehicleService(vehicle);
      setVehicles((prev) => [newVehicle, ...prev]);
    } catch (err: any) {
      console.error('Erreur lors de l\'ajout du véhicule:', err);
      setError(err.message || 'Erreur lors de l\'ajout du véhicule');
      throw err;
    }
  }, []);

  // Mettre à jour un véhicule
  const updateVehicle = useCallback(async (id: string, updates: Partial<Vehicle>) => {
    try {
      const updatedVehicle = await updateVehicleService(id, updates);
      setVehicles((prev) =>
        prev.map((v) => (v.id === id ? updatedVehicle : v))
      );
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour du véhicule:', err);
      setError(err.message || 'Erreur lors de la mise à jour du véhicule');
      throw err;
    }
  }, []);

  // Supprimer un véhicule
  const deleteVehicle = useCallback(async (id: string) => {
    try {
      await deleteVehicleService(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
    } catch (err: any) {
      console.error('Erreur lors de la suppression du véhicule:', err);
      setError(err.message || 'Erreur lors de la suppression du véhicule');
      throw err;
    }
  }, []);

  // Ajouter un entretien
  const addMaintenance = useCallback(async (vehicleId: string, maintenance: Omit<MaintenanceItem, 'id'>) => {
    try {
      const newMaintenance = await addMaintenanceService(vehicleId, maintenance);
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === vehicleId
            ? { ...v, maintenance: [...v.maintenance, newMaintenance] }
            : v
        )
      );
    } catch (err: any) {
      console.error('Erreur lors de l\'ajout de l\'entretien:', err);
      setError(err.message || 'Erreur lors de l\'ajout de l\'entretien');
      throw err;
    }
  }, []);

  // Mettre à jour un entretien
  const updateMaintenance = useCallback(async (id: string, updates: Partial<MaintenanceItem>) => {
    try {
      const updatedMaintenance = await updateMaintenanceService(id, updates);
      setVehicles((prev) =>
        prev.map((v) => ({
          ...v,
          maintenance: v.maintenance.map((m) =>
            m.id === id ? updatedMaintenance : m
          ),
        }))
      );
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour de l\'entretien:', err);
      setError(err.message || 'Erreur lors de la mise à jour de l\'entretien');
      throw err;
    }
  }, []);

  // Supprimer un entretien
  const deleteMaintenance = useCallback(async (id: string) => {
    try {
      await deleteMaintenanceService(id);
      setVehicles((prev) =>
        prev.map((v) => ({
          ...v,
          maintenance: v.maintenance.filter((m) => m.id !== id),
        }))
      );
    } catch (err: any) {
      console.error('Erreur lors de la suppression de l\'entretien:', err);
      setError(err.message || 'Erreur lors de la suppression de l\'entretien');
      throw err;
    }
  }, []);

  // Récupérer les entretiens à venir
  const getUpcomingMaintenance = useCallback(() => {
    const upcoming: Array<{ vehicle: Vehicle; maintenance: MaintenanceItem }> = [];
    vehicles.forEach((vehicle) => {
      vehicle.maintenance
        .filter((m) => m.status === 'upcoming')
        .forEach((m) => {
          upcoming.push({ vehicle, maintenance: m });
        });
    });
    // Trier par date
    return upcoming.sort((a, b) => {
      const dateA = new Date(a.maintenance.date.split(' ').reverse().join(' '));
      const dateB = new Date(b.maintenance.date.split(' ').reverse().join(' '));
      return dateA.getTime() - dateB.getTime();
    });
  }, [vehicles]);

  return (
    <VehicleContext.Provider
      value={{
        vehicles,
        loading,
        error,
        refreshVehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        addMaintenance,
        updateMaintenance,
        deleteMaintenance,
        getUpcomingMaintenance,
      }}
    >
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicles() {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
}

// Fonction utilitaire pour obtenir setVehicles (pour compatibilité avec l'ancien code)
export function useVehiclesLegacy() {
  const { vehicles, updateVehicle, addVehicle, deleteVehicle } = useVehicles();
  return {
    vehicles,
    setVehicles: (updater: Vehicle[] | ((prev: Vehicle[]) => Vehicle[])) => {
      if (typeof updater === 'function') {
        const newVehicles = updater(vehicles);
        // Mettre à jour chaque véhicule individuellement
        newVehicles.forEach((v) => {
          const existing = vehicles.find((existing) => existing.id === v.id);
          if (!existing) {
            addVehicle(v);
          } else if (existing !== v) {
            updateVehicle(v.id, v);
          }
        });
        // Supprimer les véhicules qui n'existent plus
        vehicles.forEach((v) => {
          if (!newVehicles.find((nv) => nv.id === v.id)) {
            deleteVehicle(v.id);
          }
        });
      } else {
        // Si c'est un tableau direct, remplacer tous les véhicules
        vehicles.forEach((v) => {
          if (!updater.find((nv) => nv.id === v.id)) {
            deleteVehicle(v.id);
          }
        });
        updater.forEach((v) => {
          const existing = vehicles.find((existing) => existing.id === v.id);
          if (!existing) {
            addVehicle(v);
          } else if (existing !== v) {
            updateVehicle(v.id, v);
          }
        });
      }
    },
  };
}


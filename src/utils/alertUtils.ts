import { Vehicle } from '../types';

export type Alert = {
  id: string;
  type: 'expired' | 'expiring_soon';
  vehicleId: string;
  vehicleName: string;
  vehiclePlate: string;
  message: string;
  daysOverdue?: number;
  daysUntil?: number;
  documentType?: 'controle_technique' | 'assurance' | 'carte_grise';
  maintenanceId?: string;
};

function getDaysUntilExpiry(expiryDate?: string): number | null {
  if (!expiryDate) return null;
  
  try {
    const expiry = new Date(expiryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);
    
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch {
    return null;
  }
}

export function getAlerts(vehicles: Vehicle[]): Alert[] {
  const alerts: Alert[] = [];
  const today = new Date();

  vehicles.forEach((vehicle) => {
    // Vérifier les documents expirés ou sur le point d'expirer
    if (vehicle.documents) {
      vehicle.documents.forEach((doc) => {
        const daysUntil = getDaysUntilExpiry(doc.expiryDate);
        
        if (daysUntil !== null) {
          if (daysUntil < 0) {
            // Document expiré
            alerts.push({
              id: `alert-${vehicle.id}-${doc.id}`,
              type: 'expired',
              vehicleId: vehicle.id,
              vehicleName: vehicle.name,
              vehiclePlate: vehicle.plate,
              message: `Le ${doc.type === 'controle_technique' ? 'contrôle technique' : doc.type === 'assurance' ? 'contrat d\'assurance' : 'carte grise'} a dépassé la date d'expiration de ${Math.abs(daysUntil)} jour${Math.abs(daysUntil) > 1 ? 's' : ''}.`,
              daysOverdue: Math.abs(daysUntil),
              documentType: doc.type,
            });
          } else if (daysUntil <= 30) {
            // Document sur le point d'expirer (dans les 30 prochains jours)
            alerts.push({
              id: `alert-${vehicle.id}-${doc.id}`,
              type: 'expiring_soon',
              vehicleId: vehicle.id,
              vehicleName: vehicle.name,
              vehiclePlate: vehicle.plate,
              message: `Le ${doc.type === 'controle_technique' ? 'contrôle technique' : doc.type === 'assurance' ? 'contrat d\'assurance' : 'carte grise'} expire dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''}.`,
              daysUntil,
              documentType: doc.type,
            });
          }
        }
      });
    }

    // Vérifier aussi les dates d'expiration directes (insuranceExpiry, technicalControlExpiry)
    if (vehicle.technicalControlExpiry) {
      const daysUntil = getDaysUntilExpiry(vehicle.technicalControlExpiry);
      if (daysUntil !== null && daysUntil < 0) {
        alerts.push({
          id: `alert-${vehicle.id}-tech-control`,
          type: 'expired',
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehiclePlate: vehicle.plate,
          message: `Le contrôle technique a dépassé la date d'expiration de ${Math.abs(daysUntil)} jour${Math.abs(daysUntil) > 1 ? 's' : ''}.`,
          daysOverdue: Math.abs(daysUntil),
          documentType: 'controle_technique',
        });
      } else if (daysUntil !== null && daysUntil <= 30) {
        alerts.push({
          id: `alert-${vehicle.id}-tech-control-soon`,
          type: 'expiring_soon',
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehiclePlate: vehicle.plate,
          message: `Le contrôle technique expire dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''}.`,
          daysUntil,
          documentType: 'controle_technique',
        });
      }
    }

    if (vehicle.insuranceExpiry) {
      const daysUntil = getDaysUntilExpiry(vehicle.insuranceExpiry);
      if (daysUntil !== null && daysUntil < 0) {
        alerts.push({
          id: `alert-${vehicle.id}-insurance`,
          type: 'expired',
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehiclePlate: vehicle.plate,
          message: `Le contrat d'assurance a dépassé la date d'expiration de ${Math.abs(daysUntil)} jour${Math.abs(daysUntil) > 1 ? 's' : ''}.`,
          daysOverdue: Math.abs(daysUntil),
          documentType: 'assurance',
        });
      } else if (daysUntil !== null && daysUntil <= 30) {
        alerts.push({
          id: `alert-${vehicle.id}-insurance-soon`,
          type: 'expiring_soon',
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          vehiclePlate: vehicle.plate,
          message: `Le contrat d'assurance expire dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''}.`,
          daysUntil,
          documentType: 'assurance',
        });
      }
    }
  });

  // Trier par priorité : expirés d'abord, puis par jours restants
  return alerts.sort((a, b) => {
    if (a.type === 'expired' && b.type !== 'expired') return -1;
    if (a.type !== 'expired' && b.type === 'expired') return 1;
    if (a.daysOverdue !== undefined && b.daysOverdue !== undefined) {
      return b.daysOverdue - a.daysOverdue; // Plus de jours en retard = plus prioritaire
    }
    if (a.daysUntil !== undefined && b.daysUntil !== undefined) {
      return a.daysUntil - b.daysUntil; // Moins de jours restants = plus prioritaire
    }
    return 0;
  });
}


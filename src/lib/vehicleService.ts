import { supabase } from './supabase';
import { Vehicle, MaintenanceItem, Document } from '../types';
import { getPublicUrlFromPath } from './photoService';

// Service pour gérer les véhicules dans Supabase

/**
 * Vérifie si Supabase est configuré
 */
function checkSupabase() {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré. Veuillez définir EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_ANON_KEY dans votre fichier .env');
  }
  return supabase;
}

/**
 * Récupère tous les véhicules de l'utilisateur connecté
 */
export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const client = checkSupabase();
    const { data: vehicles, error } = await client
      .from('vehicles')
      .select(`
        *,
        maintenance:maintenance(*),
        documents:documents(*),
        photos:vehicle_photos(photo_url)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transformer les données de Supabase au format de l'application
    return vehicles.map((v: any) => ({
      id: v.id,
      name: v.name,
      subtitle: v.subtitle || '',
      plate: v.plate,
      category: v.category,
      status: v.status,
      statusColor: v.status_color,
      purchaseDate: v.purchase_date || '',
      mileage: v.mileage || '0 km',
      mileageLastUpdate: v.mileage_last_update,
      imageUrl: v.image_url || '',
      brand: v.brand,
      model: v.model,
      year: v.year,
      color: v.color,
      vin: v.vin,
      motorization: v.motorization,
      vehicleStatus: v.vehicle_status,
      insuranceExpiry: v.insurance_expiry,
      technicalControlExpiry: v.technical_control_expiry,
      averageConsumption: v.average_consumption,
      totalCostOfOwnership: v.total_cost_of_ownership,
      purchasePrice: v.purchase_price,
      assignedDriver: v.assigned_driver,
      notes: v.notes,
      vehicleType: v.vehicle_type,
      maintenance: (v.maintenance || []).map((m: any) => ({
        id: m.id,
        title: m.title,
        description: m.description || '',
        date: m.date,
        mileage: m.mileage || '',
        status: m.status,
        cost: m.cost,
        appointmentDate: m.appointment_date,
      })),
      documents: (v.documents || []).map((d: any) => ({
        id: d.id,
        type: d.type,
        name: d.name,
        expiryDate: d.expiry_date,
        fileUrl: d.file_url,
      })),
      photos: (v.photos || []).map((p: any) => {
        const val = p.photo_url || '';
        return val.startsWith('http') ? val : getPublicUrlFromPath(val);
      }),
    }));
  } catch (error) {
    console.error('Erreur lors de la récupération des véhicules:', error);
    throw error;
  }
}

/**
 * Récupère un véhicule par son ID
 */
export async function getVehicleById(id: string): Promise<Vehicle | null> {
  try {
    const client = checkSupabase();
    const { data: vehicle, error } = await client
      .from('vehicles')
      .select(`
        *,
        maintenance:maintenance(*),
        documents:documents(*),
        photos:vehicle_photos(photo_url)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!vehicle) return null;

    // Transformer les données
    return {
      id: vehicle.id,
      name: vehicle.name,
      subtitle: vehicle.subtitle || '',
      plate: vehicle.plate,
      category: vehicle.category,
      status: vehicle.status,
      statusColor: vehicle.status_color,
      purchaseDate: vehicle.purchase_date || '',
      mileage: vehicle.mileage || '0 km',
      mileageLastUpdate: vehicle.mileage_last_update,
      imageUrl: vehicle.image_url || '',
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color,
      vin: vehicle.vin,
      motorization: vehicle.motorization,
      vehicleStatus: vehicle.vehicle_status,
      insuranceExpiry: vehicle.insurance_expiry,
      technicalControlExpiry: vehicle.technical_control_expiry,
      averageConsumption: vehicle.average_consumption,
      totalCostOfOwnership: vehicle.total_cost_of_ownership,
      purchasePrice: vehicle.purchase_price,
      assignedDriver: vehicle.assigned_driver,
      notes: vehicle.notes,
      vehicleType: vehicle.vehicle_type,
      maintenance: (vehicle.maintenance || []).map((m: any) => ({
        id: m.id,
        title: m.title,
        description: m.description || '',
        date: m.date,
        mileage: m.mileage || '',
        status: m.status,
        cost: m.cost,
        appointmentDate: m.appointment_date,
      })),
      documents: (vehicle.documents || []).map((d: any) => ({
        id: d.id,
        type: d.type,
        name: d.name,
        expiryDate: d.expiry_date,
        fileUrl: d.file_url,
      })),
      photos: (vehicle.photos || []).map((p: any) => {
        const val = p.photo_url || '';
        return val.startsWith('http') ? val : getPublicUrlFromPath(val);
      }),
    };
  } catch (error) {
    console.error('Erreur lors de la récupération du véhicule:', error);
    throw error;
  }
}

/**
 * Crée un nouveau véhicule
 */
export async function createVehicle(vehicle: Omit<Vehicle, 'id' | 'maintenance' | 'documents' | 'photos'>): Promise<Vehicle> {
  try {
    const client = checkSupabase();
    
    // Essayer de récupérer l'utilisateur actuel, sinon créer une session anonyme
    let userId: string | null = null;
    const { data: userData } = await client.auth.getUser();
    
    if (userData.user) {
      userId = userData.user.id;
    } else {
      // Si aucun utilisateur n'est connecté, créer une session anonyme
      const { data: anonData, error: anonError } = await client.auth.signInAnonymously();
      if (anonError) {
        console.warn('Impossible de créer une session anonyme:', anonError.message);
        // Continuer quand même - certaines configurations Supabase peuvent permettre l'insertion sans user_id
      } else if (anonData.user) {
        userId = anonData.user.id;
      }
    }

    const { data, error } = await client
      .from('vehicles')
      .insert({
        user_id: userId,
        name: vehicle.name,
        subtitle: vehicle.subtitle,
        plate: vehicle.plate,
        category: vehicle.category,
        status: vehicle.status,
        status_color: vehicle.statusColor,
        purchase_date: vehicle.purchaseDate || null,
        mileage: vehicle.mileage,
        mileage_last_update: vehicle.mileageLastUpdate,
        image_url: vehicle.imageUrl,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        color: vehicle.color,
        vin: vehicle.vin,
        motorization: vehicle.motorization,
        vehicle_status: vehicle.vehicleStatus,
        insurance_expiry: vehicle.insuranceExpiry || null,
        technical_control_expiry: vehicle.technicalControlExpiry || null,
        average_consumption: vehicle.averageConsumption || null,
        total_cost_of_ownership: vehicle.totalCostOfOwnership || null,
        purchase_price: vehicle.purchasePrice || null,
        assigned_driver: vehicle.assignedDriver,
        notes: vehicle.notes,
        vehicle_type: vehicle.vehicleType,
      })
      .select()
      .single();

    if (error) throw error;

    // Retourner le véhicule créé avec les valeurs par défaut
    return {
      ...vehicle,
      id: data.id,
      maintenance: [],
      documents: [],
      photos: [],
    };
  } catch (error) {
    console.error('Erreur lors de la création du véhicule:', error);
    throw error;
  }
}

/**
 * Met à jour un véhicule existant
 */
export async function updateVehicle(id: string, updates: Partial<Vehicle>): Promise<Vehicle> {
  try {
    const client = checkSupabase();
    const updateData: any = {};
    
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.subtitle !== undefined) updateData.subtitle = updates.subtitle;
    if (updates.plate !== undefined) updateData.plate = updates.plate;
    if (updates.category !== undefined) updateData.category = updates.category;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.statusColor !== undefined) updateData.status_color = updates.statusColor;
    if (updates.purchaseDate !== undefined) updateData.purchase_date = updates.purchaseDate || null;
    if (updates.mileage !== undefined) updateData.mileage = updates.mileage;
    if (updates.mileageLastUpdate !== undefined) updateData.mileage_last_update = updates.mileageLastUpdate;
    if (updates.imageUrl !== undefined) updateData.image_url = updates.imageUrl;
    if (updates.brand !== undefined) updateData.brand = updates.brand;
    if (updates.model !== undefined) updateData.model = updates.model;
    if (updates.year !== undefined) updateData.year = updates.year;
    if (updates.color !== undefined) updateData.color = updates.color;
    if (updates.vin !== undefined) updateData.vin = updates.vin;
    if (updates.motorization !== undefined) updateData.motorization = updates.motorization;
    if (updates.vehicleStatus !== undefined) updateData.vehicle_status = updates.vehicleStatus;
    if (updates.insuranceExpiry !== undefined) updateData.insurance_expiry = updates.insuranceExpiry || null;
    if (updates.technicalControlExpiry !== undefined) updateData.technical_control_expiry = updates.technicalControlExpiry || null;
    if (updates.averageConsumption !== undefined) updateData.average_consumption = updates.averageConsumption || null;
    if (updates.totalCostOfOwnership !== undefined) updateData.total_cost_of_ownership = updates.totalCostOfOwnership || null;
    if (updates.purchasePrice !== undefined) updateData.purchase_price = updates.purchasePrice || null;
    if (updates.assignedDriver !== undefined) updateData.assigned_driver = updates.assignedDriver;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.vehicleType !== undefined) updateData.vehicle_type = updates.vehicleType;

    const { error } = await client
      .from('vehicles')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;

    // Récupérer le véhicule mis à jour
    return await getVehicleById(id) as Vehicle;
  } catch (error) {
    console.error('Erreur lors de la mise à jour du véhicule:', error);
    throw error;
  }
}

/**
 * Supprime un véhicule
 */
export async function deleteVehicle(id: string): Promise<void> {
  try {
    const client = checkSupabase();
    const { error } = await client
      .from('vehicles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Erreur lors de la suppression du véhicule:', error);
    throw error;
  }
}

/**
 * Ajoute un entretien à un véhicule
 */
export async function addMaintenance(vehicleId: string, maintenance: Omit<MaintenanceItem, 'id'>): Promise<MaintenanceItem> {
  try {
    const client = checkSupabase();
    const { data, error } = await client
      .from('maintenance')
      .insert({
        vehicle_id: vehicleId,
        title: maintenance.title,
        description: maintenance.description,
        date: maintenance.date,
        mileage: maintenance.mileage,
        status: maintenance.status,
        cost: maintenance.cost || null,
        appointment_date: maintenance.appointmentDate || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      ...maintenance,
    };
  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'entretien:', error);
    throw error;
  }
}

/**
 * Met à jour un entretien
 */
export async function updateMaintenance(id: string, updates: Partial<MaintenanceItem>): Promise<MaintenanceItem> {
  try {
    const client = checkSupabase();
    const updateData: any = {};
    
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.date !== undefined) updateData.date = updates.date;
    if (updates.mileage !== undefined) updateData.mileage = updates.mileage;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.cost !== undefined) updateData.cost = updates.cost || null;
    if (updates.appointmentDate !== undefined) updateData.appointment_date = updates.appointmentDate || null;

    const { data, error } = await client
      .from('maintenance')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      description: data.description || '',
      date: data.date,
      mileage: data.mileage || '',
      status: data.status,
      cost: data.cost,
      appointmentDate: data.appointment_date,
    };
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'entretien:', error);
    throw error;
  }
}

/**
 * Supprime un entretien
 */
export async function deleteMaintenance(id: string): Promise<void> {
  try {
    const client = checkSupabase();
    const { error } = await client
      .from('maintenance')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'entretien:', error);
    throw error;
  }
}

/**
 * Ajoute un document à un véhicule
 */
export async function addDocument(vehicleId: string, document: Omit<Document, 'id'>): Promise<Document> {
  try {
    const client = checkSupabase();
    const { data, error } = await client
      .from('documents')
      .insert({
        vehicle_id: vehicleId,
        type: document.type,
        name: document.name,
        expiry_date: document.expiryDate || null,
        file_url: document.fileUrl || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      ...document,
    };
  } catch (error) {
    console.error('Erreur lors de l\'ajout du document:', error);
    throw error;
  }
}

/**
 * Met à jour un document
 */
export async function updateDocument(id: string, updates: Partial<Document>): Promise<Document> {
  try {
    const client = checkSupabase();
    const updateData: any = {};
    
    if (updates.type !== undefined) updateData.type = updates.type;
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.expiryDate !== undefined) updateData.expiry_date = updates.expiryDate || null;
    if (updates.fileUrl !== undefined) updateData.file_url = updates.fileUrl || null;

    const { data, error } = await client
      .from('documents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      type: data.type,
      name: data.name,
      expiryDate: data.expiry_date,
      fileUrl: data.file_url,
    };
  } catch (error) {
    console.error('Erreur lors de la mise à jour du document:', error);
    throw error;
  }
}

/**
 * Supprime un document
 */
export async function deleteDocument(id: string): Promise<void> {
  try {
    const client = checkSupabase();
    const { error } = await client
      .from('documents')
      .delete()
      .eq('id', id);

    if (error) throw error;
  } catch (error) {
    console.error('Erreur lors de la suppression du document:', error);
    throw error;
  }
}


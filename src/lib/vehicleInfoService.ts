/**
 * Service pour récupérer les informations d'un véhicule à partir de sa plaque d'immatriculation
 * Utilise la fonction Supabase Edge Function (scraping Oscaro) en priorité
 * Fallback vers API SIVIN ou autres APIs si configurées
 */

import { supabase } from './supabase';

export interface VehicleInfo {
  brand?: string; // Marque
  model?: string; // Modèle
  year?: number; // Année
  color?: string; // Couleur
  motorization?: string; // Motorisation (Essence, Diesel, etc.)
  fiscalHorsepower?: number; // Chevaux fiscaux
  vin?: string; // Numéro VIN
  name?: string; // Nom complet du véhicule
}

/**
 * Nettoie et formate une plaque d'immatriculation française
 * Format attendu: AA-123-BB ou AA123BB
 */
function cleanPlateNumber(plate: string): string {
  // Supprimer les espaces et convertir en majuscules
  return plate.replace(/\s+/g, '').toUpperCase();
}

/**
 * Valide le format d'une plaque d'immatriculation française
 */
function isValidFrenchPlate(plate: string): boolean {
  const cleaned = cleanPlateNumber(plate);
  // Format français: 2 lettres, 3 chiffres, 2 lettres (AA-123-BB)
  // Ou format ancien: 1234 AB 12
  const newFormat = /^[A-Z]{2}-?\d{3}-?[A-Z]{2}$/;
  const oldFormat = /^\d{1,4}\s?[A-Z]{1,3}\s?\d{2}$/;
  return newFormat.test(cleaned) || oldFormat.test(cleaned);
}

/**
 * Récupère les informations d'un véhicule depuis la fonction Supabase Edge Function (scraping Oscaro)
 * C'est la méthode principale, gratuite et sans clé API externe nécessaire
 */
async function getVehicleInfoFromSupabaseFunction(plate: string): Promise<VehicleInfo | null> {
  if (!supabase) {
    console.warn('Supabase n\'est pas configuré');
    return null;
  }

  try {
    const { data, error } = await supabase.functions.invoke('get-vehicle-info', {
      body: { plate },
    });

    if (error) {
      throw error;
    }

    if (!data || data.error) {
      throw new Error(data?.error || 'Aucune donnée retournée');
    }

    // Mapper les données de la fonction Supabase vers VehicleInfo
    return {
      brand: data.brand || undefined,
      model: data.model || undefined,
      year: data.year ? parseInt(data.year) : undefined,
      color: data.color || undefined,
      motorization: data.motorization ? mapMotorization(data.motorization) : undefined,
      fiscalHorsepower: data.fiscalHorsepower ? parseInt(data.fiscalHorsepower) : undefined,
      vin: data.vin || undefined,
      name: data.name || (data.brand && data.model ? `${data.brand} ${data.model}`.trim() : undefined),
    };
  } catch (error: any) {
    console.error('Erreur lors de l\'appel à la fonction Supabase:', error);
    return null;
  }
}

/**
 * Récupère les informations d'un véhicule depuis l'API SIVIN (gratuite avec clé API)
 * Note: Vous devrez obtenir une clé API gratuite sur https://www.aaa-data.fr/api-sivin/
 * 
 * Alternative: Vous pouvez utiliser d'autres APIs comme:
 * - API Plaque Immatriculation (https://www.api-plaque.com)
 * - API SIV d'Immat.info
 */
export async function getVehicleInfoFromPlate(plate: string): Promise<VehicleInfo | null> {
  const cleanedPlate = cleanPlateNumber(plate);
  
  if (!isValidFrenchPlate(cleanedPlate)) {
    throw new Error('Format de plaque d\'immatriculation invalide');
  }

  // Priorité 1: Utiliser la fonction Supabase (scraping Oscaro) - gratuite et sans clé API
  const supabaseResult = await getVehicleInfoFromSupabaseFunction(cleanedPlate);
  if (supabaseResult && (supabaseResult.brand || supabaseResult.model)) {
    return supabaseResult;
  }

  // Priorité 2: Utiliser l'API SIVIN si une clé API est configurée
  const API_KEY = process.env.EXPO_PUBLIC_SIVIN_API_KEY || '';
  
  if (API_KEY) {
    try {
      // Appel à l'API SIVIN
      const response = await fetch(
        `https://api.aaa-data.fr/sivin/${cleanedPlate}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        return {
          brand: data.marque || data.brand,
          model: data.modele || data.model,
          year: data.annee || data.year ? parseInt(data.annee || data.year) : undefined,
          color: data.couleur || data.color,
          motorization: mapMotorization(data.energie || data.energy),
          fiscalHorsepower: data.puissanceFiscale || data.fiscalHorsepower ? parseInt(data.puissanceFiscale || data.fiscalHorsepower) : undefined,
          vin: data.vin || data.numeroSerie,
          name: data.marque && data.modele ? `${data.marque} ${data.modele}` : undefined,
        };
      }
    } catch (error: any) {
      console.error('Erreur lors de la récupération depuis l\'API SIVIN:', error);
    }
  }

  // Si aucune méthode n'a fonctionné, retourner null
  if (!supabaseResult) {
    console.warn('Impossible de récupérer les informations. Vérifiez que la fonction Supabase est déployée.');
  }
  
  return null;
}

/**
 * API alternative utilisant un service gratuit (exemple avec une API publique)
 * Cette fonction peut être adaptée selon l'API que vous choisissez
 */
async function getVehicleInfoFromAlternativeAPI(plate: string): Promise<VehicleInfo | null> {
  try {
    // Exemple avec une API alternative (à adapter selon l'API choisie)
    // Pour l'instant, on retourne null car les APIs gratuites nécessitent généralement une clé
    
    // Option: Utiliser l'API du gouvernement français SIV (nécessite inscription)
    // https://www.api.gouv.fr/les-api/api_cartes_grises
    
    // Option: Utiliser une API tierce comme api-plaque.com
    // const response = await fetch(`https://api.api-plaque.com/v1/plate/${plate}`);
    
    console.warn('Aucune clé API configurée. Veuillez configurer EXPO_PUBLIC_SIVIN_API_KEY dans votre .env');
    return null;
  } catch (error) {
    console.error('Erreur avec l\'API alternative:', error);
    return null;
  }
}

/**
 * Convertit le type d'énergie en type de motorisation
 */
function mapMotorization(energy?: string): string | undefined {
  if (!energy) return undefined;
  
  const energyLower = energy.toLowerCase();
  if (energyLower.includes('essence') || energyLower.includes('petrol') || energyLower.includes('gasoline')) {
    return 'Essence';
  }
  if (energyLower.includes('diesel') || energyLower.includes('gazole')) {
    return 'Diesel';
  }
  if (energyLower.includes('électrique') || energyLower.includes('electric')) {
    return 'Électrique';
  }
  if (energyLower.includes('hybride') || energyLower.includes('hybrid')) {
    return 'Hybride';
  }
  
  return undefined;
}

/**
 * Récupère les informations depuis l'API SIV du gouvernement français
 * Nécessite une clé API obtenue sur https://www.api.gouv.fr/les-api/api_cartes_grises
 */
export async function getVehicleInfoFromSIV(plate: string): Promise<VehicleInfo | null> {
  const cleanedPlate = cleanPlateNumber(plate);
  const SIV_API_KEY = process.env.EXPO_PUBLIC_SIV_API_KEY || '';
  
  if (!SIV_API_KEY) {
    throw new Error('Clé API SIV non configurée. Obtenez une clé sur https://www.api.gouv.fr/les-api/api_cartes_grises');
  }

  try {
    const response = await fetch(
      `https://api.cartes-grilles.fr/v1/vehicules/${cleanedPlate}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${SIV_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Erreur API SIV: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      brand: data.marque,
      model: data.modele,
      year: data.annee ? parseInt(data.annee) : undefined,
      color: data.couleur,
      motorization: mapMotorization(data.energie),
      fiscalHorsepower: data.puissanceFiscale ? parseInt(data.puissanceFiscale) : undefined,
      vin: data.numeroSerie,
      name: data.marque && data.modele ? `${data.marque} ${data.modele}` : undefined,
    };
  } catch (error: any) {
    console.error('Erreur lors de la récupération depuis l\'API SIV:', error);
    throw error;
  }
}



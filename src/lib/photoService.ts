import { supabase } from './supabase';

/**
 * Service pour gérer l'upload et la suppression des photos de véhicules
 */

export const BUCKET_NAME = 'photo-voiture';

/**
 * Upload une photo de véhicule vers Supabase Storage
 * @param file Le fichier image à uploader
 * @param vehicleId L'ID du véhicule
 * @param fileName Le nom du fichier (optionnel)
 * @returns L'URL publique de l'image uploadée
 */
export async function uploadVehiclePhoto(
  file: Blob | File,
  vehicleId: string,
  fileName?: string
): Promise<{ path: string; url: string }> {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }
  try {
    // Générer un nom de fichier unique si non fourni
    // Essayer de déduire l'extension depuis le type MIME si disponible
    const mimeType = (file as any)?.type || 'image/jpeg';
    const finalFileName = fileName || `${vehicleId}-${Date.now()}.${getFileExtension(mimeType)}`;
    const filePath = `${vehicleId}/${finalFileName}`;

    // Upload du fichier
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      throw error;
    }

    // Récupérer l'URL publique
    const { data: { publicUrl } } = supabase!.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return { path: filePath, url: publicUrl };
  } catch (error) {
    console.error('Erreur lors de l\'upload de la photo:', error);
    throw error;
  }
}

/**
 * Ajoute un enregistrement dans la table vehicle_photos avec le chemin du fichier (pas l'URL)
 */
export async function addVehiclePhotoRecord(vehicleId: string, filePath: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { error } = await supabase
    .from('vehicle_photos')
    .insert({ vehicle_id: vehicleId, photo_url: filePath });

  if (error) throw error;
}

/**
 * Construit une URL publique depuis un chemin de fichier du bucket
 */
export function getPublicUrlFromPath(filePath: string): string {
  if (!supabase) return '';
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);
  return publicUrl;
}

/**
 * Supprime une photo de véhicule
 * @param filePath Le chemin du fichier dans le bucket
 */
export async function deleteVehiclePhoto(filePath: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Erreur lors de la suppression de la photo:', error);
    throw error;
  }
}

/**
 * Liste toutes les photos d'un véhicule
 * @param vehicleId L'ID du véhicule
 * @returns La liste des fichiers et leurs URLs publiques
 */
export async function getVehiclePhotos(vehicleId: string): Promise<Array<{ name: string; url: string; path: string }>> {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .list(vehicleId);

    if (error) {
      throw error;
    }

    // Générer les URLs publiques pour chaque fichier
    const photos = await Promise.all(
      (data || []).map(async (file) => {
        const filePath = `${vehicleId}/${file.name}`;
        const { data: { publicUrl } } = supabase!.storage
          .from(BUCKET_NAME)
          .getPublicUrl(filePath);

        return {
          name: file.name,
          url: publicUrl,
          path: filePath
        };
      })
    );

    return photos;
  } catch (error) {
    console.error('Erreur lors de la récupération des photos:', error);
    throw error;
  }
}

/**
 * Utilitaire pour obtenir l'extension de fichier depuis le MIME type
 */
function getFileExtension(mimeType: string): string {
  const mimeToExt: { [key: string]: string } = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp'
  };

  return mimeToExt[mimeType] || 'jpg';
}

/**
 * Utilitaire pour vérifier si un fichier est une image valide
 */
export function isValidImageFile(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  return validTypes.includes(file.type) && file.size <= maxSize;
}

/**
 * Utilitaire pour redimensionner une image avant upload (optionnel)
 */
export async function resizeImage(file: File, maxWidth: number = 800, maxHeight: number = 600): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      // Calculer les nouvelles dimensions
      let { width, height } = img;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      canvas.width = width;
      canvas.height = height;

      // Dessiner l'image redimensionnée
      ctx?.drawImage(img, 0, 0, width, height);

      // Convertir en blob
      canvas.toBlob((blob) => {
        if (blob) {
          const resizedFile = new File([blob], file.name, {
            type: file.type,
            lastModified: Date.now()
          });
          resolve(resizedFile);
        } else {
          reject(new Error('Erreur lors du redimensionnement de l\'image'));
        }
      }, file.type, 0.8);
    };

    img.onerror = () => reject(new Error('Erreur lors du chargement de l\'image'));
    img.src = URL.createObjectURL(file);
  });
}

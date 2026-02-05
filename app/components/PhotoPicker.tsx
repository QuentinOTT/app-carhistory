import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform, Image } from 'react-native';
import { Camera, Image as ImageIcon, X, Upload } from 'lucide-react-native';
import { uploadVehiclePhoto, isValidImageFile, resizeImage, addVehiclePhotoRecord } from '../../src/lib/photoService';

interface PhotoPickerProps {
  onPhotoSelected: (photoUrl: string) => void;
  currentPhoto?: string;
  vehicleId?: string;
  disabled?: boolean;
}

export default function PhotoPicker({ 
  onPhotoSelected, 
  currentPhoto, 
  vehicleId, 
  disabled = false 
}: PhotoPickerProps) {
  const [uploading, setUploading] = useState(false);
  // Référence utilisée uniquement sur le web
  const fileInputRef = useRef<any>(null);

  const handleFileSelectWeb = async (event: any) => {
    const file = event.target?.files?.[0];
    if (!file || !vehicleId) return;

    // Valider le fichier
    if (!isValidImageFile(file)) {
      Alert.alert('Erreur', 'Veuillez sélectionner une image valide (JPG, PNG, GIF, WebP) de moins de 5MB.');
      return;
    }

    setUploading(true);

    try {
      // Redimensionner l'image si nécessaire
      const resizedFile = await resizeImage(file);

      // Uploader la photo (retourne chemin interne + URL publique)
      const { path, url } = await uploadVehiclePhoto(resizedFile, vehicleId);

      // Créer l'enregistrement DB uniquement si vehicleId est un vrai ID (pas temporaire)
      if (vehicleId && !vehicleId.startsWith('temp-')) {
        await addVehiclePhotoRecord(vehicleId, path);
      }

      // Notifier le parent avec l'URL publique pour l'affichage
      onPhotoSelected(url);
      
      Alert.alert('Succès', 'Photo uploadée avec succès!');
    } catch (error: any) {
      console.error('Erreur upload photo:', error);
      Alert.alert('Erreur', 'Impossible d\'uploader la photo. Veuillez réessayer.');
    } finally {
      setUploading(false);
      
      // Réinitialiser l'input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePickPhoto = () => {
    if (disabled) return;
    if (Platform.OS === 'web') {
      fileInputRef.current?.click();
    } else {
      Alert.alert('Info', 'La sélection de fichiers n\'est pas encore activée sur mobile.');
    }
  };

  const handleRemovePhoto = () => {
    if (disabled) return;
    onPhotoSelected('');
  };

  return (
    <View style={styles.container}>
      {/* Input caché pour la sélection de fichier (web uniquement) */}
      {Platform.OS === 'web' && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelectWeb}
          style={{ display: 'none' }}
        />
      )}

      <Text style={styles.label}>Photo du véhicule</Text>
      
      <View style={styles.photoContainer}>
        {currentPhoto ? (
          <View style={styles.currentPhotoContainer}>
            {Platform.OS === 'web' ? (
              // Utiliser la balise img uniquement sur le web
              // @ts-ignore
              <img src={currentPhoto} alt="Photo du véhicule" style={styles.photoImage} />
            ) : (
              <Image source={{ uri: currentPhoto }} style={styles.photoImage} resizeMode="cover" />
            )}
            {!disabled && (
              <TouchableOpacity 
                style={styles.removeButton}
                onPress={handleRemovePhoto}
              >
                <X size={16} color="white" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity 
            style={[styles.placeholder, disabled && styles.disabledPlaceholder]}
            onPress={handlePickPhoto}
            disabled={disabled || uploading}
          >
            {uploading ? (
              <ActivityIndicator size="large" color="#007AFF" />
            ) : (
              <>
                <Camera size={48} color="#666" />
                <Text style={styles.placeholderText}>
                  {uploading ? 'Upload en cours...' : 'Ajouter une photo'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {!disabled && !currentPhoto && !uploading && (
        <TouchableOpacity 
          style={styles.uploadButton}
          onPress={handlePickPhoto}
        >
          <Upload size={16} color="white" />
          <Text style={styles.uploadButtonText}>Choisir une photo</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  currentPhotoContainer: {
    position: 'relative',
  },
  photoImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    objectFit: 'cover',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 200,
    height: 150,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
  },
  disabledPlaceholder: {
    opacity: 0.5,
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'center',
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

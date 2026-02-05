// Polyfill pour React Native (doit être importé en premier)
import 'react-native-url-polyfill/auto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Remplacez ces valeurs par vos propres clés Supabase
// Vous pouvez les obtenir depuis votre projet Supabase : https://app.supabase.com
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Créer le client Supabase seulement si les clés sont configurées
let supabase: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        storage: AsyncStorage,
        detectSessionInUrl: false,
      },
    });
  } catch (error) {
    console.error('Erreur lors de la création du client Supabase:', error);
  }
} else {
  console.warn(
    '⚠️ Les clés Supabase ne sont pas configurées. Veuillez définir EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_ANON_KEY dans votre fichier .env'
  );
  console.warn(
    '⚠️ L\'application fonctionnera en mode hors ligne avec des données locales jusqu\'à ce que les clés soient configurées.'
  );
}

/**
 * Restaure la session utilisateur depuis le stockage local
 * Cette fonction doit être appelée au démarrage de l'application
 */
export async function restoreSession() {
  if (!supabase) return null;
  
  try {
    // Supabase restaure automatiquement la session depuis AsyncStorage
    // On vérifie simplement si une session existe
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.warn('Erreur lors de la restauration de la session:', error.message);
      return null;
    }
    
    if (session) {
      console.log('Session restaurée avec succès pour l\'utilisateur:', session.user.id);
      return session.user;
    }
    
    return null;
  } catch (error: any) {
    console.warn('Erreur lors de la restauration de la session:', error.message);
    return null;
  }
}

/**
 * Initialise l'authentification anonyme pour permettre la création de véhicules sans inscription
 * Cette fonction doit être appelée au démarrage de l'application
 * Elle ne crée une session anonyme QUE si aucune session n'existe déjà
 */
export async function initializeAnonymousAuth() {
  if (!supabase) return;
  
  try {
    // D'abord, essayer de restaurer une session existante
    const restoredUser = await restoreSession();
    
    if (restoredUser) {
      // Si une session existe (anonyme ou non), on ne fait rien
      console.log('Session existante trouvée:', restoredUser.id, restoredUser.is_anonymous ? '(anonyme)' : '(compte)');
      return;
    }
    
    // Si aucune session n'existe, créer une session anonyme
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.warn('Impossible de créer une session anonyme:', error.message);
      console.warn('Assurez-vous que l\'authentification anonyme est activée dans Supabase (Authentication > Providers)');
    } else {
      console.log('Session anonyme créée avec succès');
    }
  } catch (error: any) {
    console.warn('Erreur lors de l\'initialisation de l\'authentification anonyme:', error.message);
  }
}

/**
 * Écoute les changements de session (connexion/déconnexion)
 * Utile pour mettre à jour l'interface utilisateur automatiquement
 */
export function onAuthStateChange(callback: (user: any) => void) {
  if (!supabase) return () => {};
  
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user || null);
  });
  
  return () => {
    subscription.unsubscribe();
  };
}

// Export du client (peut être null si les clés ne sont pas configurées)
export { supabase };


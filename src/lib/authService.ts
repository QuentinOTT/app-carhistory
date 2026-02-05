import { supabase } from './supabase';

/**
 * Service d'authentification pour Supabase
 */

export interface AuthUser {
  id: string;
  email?: string;
  isAnonymous: boolean;
}

/**
 * Inscription avec email et mot de passe
 */
export async function signUp(email: string, password: string) {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

/**
 * Connexion avec email et mot de passe
 */
export async function signIn(email: string, password: string) {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

/**
 * Connexion anonyme
 */
export async function signInAnonymously() {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { data, error } = await supabase.auth.signInAnonymously();

  if (error) throw error;
  return data;
}

/**
 * Déconnexion
 */
export async function signOut() {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Récupère l'utilisateur actuellement connecté
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!supabase) return null;

  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    
    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      isAnonymous: user.is_anonymous || false,
    };
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error);
    return null;
  }
}

/**
 * Réinitialisation du mot de passe
 */
export async function resetPassword(email: string) {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'exp://localhost:8081/--/reset-password',
  });

  if (error) throw error;
}

/**
 * Mise à jour du mot de passe
 */
export async function updatePassword(newPassword: string) {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) throw error;
}

/**
 * Mise à jour de l'email
 */
export async function updateEmail(newEmail: string) {
  if (!supabase) {
    throw new Error('Supabase n\'est pas configuré');
  }

  const { error } = await supabase.auth.updateUser({
    email: newEmail,
  });

  if (error) throw error;
}


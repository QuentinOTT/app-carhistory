-- Script pour activer l'authentification anonyme dans Supabase
-- Exécutez ce script dans l'éditeur SQL de votre projet Supabase
-- APRÈS avoir exécuté le schéma principal (supabase-schema.sql)

-- Activer l'authentification anonyme dans Supabase
-- Note: Cette fonctionnalité doit être activée dans l'interface Supabase :
-- 1. Allez dans Authentication > Providers
-- 2. Activez "Anonymous" 
-- 3. Sauvegardez

-- Modifier les politiques RLS pour permettre l'insertion avec authentification anonyme
-- (Les politiques existantes devraient déjà fonctionner avec l'auth anonyme)

-- Si vous voulez permettre les véhicules sans user_id (optionnel, non recommandé pour la sécurité)
-- Vous pouvez modifier la table pour permettre NULL :
-- ALTER TABLE vehicles ALTER COLUMN user_id DROP NOT NULL;

-- Mais il est préférable d'utiliser l'authentification anonyme qui crée automatiquement un user_id


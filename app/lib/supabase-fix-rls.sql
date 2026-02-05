-- Script pour corriger les politiques RLS et permettre l'authentification anonyme
-- Exécutez ce script dans l'éditeur SQL de Supabase pour résoudre l'erreur "new row violates row-level security policy"
-- 
-- INSTRUCTIONS :
-- 1. Allez dans votre projet Supabase
-- 2. Ouvrez l'éditeur SQL (SQL Editor dans le menu de gauche)
-- 3. Copiez-collez tout ce script
-- 4. Cliquez sur "Run" pour exécuter

-- 1. Supprimer les anciennes politiques d'insertion
DROP POLICY IF EXISTS "Users can insert their own vehicles" ON vehicles;
DROP POLICY IF EXISTS "Users can insert documents for their vehicles" ON documents;
DROP POLICY IF EXISTS "Users can insert maintenance for their vehicles" ON maintenance;
DROP POLICY IF EXISTS "Users can insert photos for their vehicles" ON vehicle_photos;

-- 2. Créer de nouvelles politiques qui permettent l'insertion avec authentification anonyme
-- Les utilisateurs authentifiés (y compris anonymes) peuvent insérer leurs propres véhicules
CREATE POLICY "Authenticated users can insert their own vehicles"
  ON vehicles FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Les utilisateurs authentifiés peuvent insérer des documents pour leurs véhicules
CREATE POLICY "Authenticated users can insert documents for their vehicles"
  ON documents FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = documents.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- Les utilisateurs authentifiés peuvent insérer des entretiens pour leurs véhicules
CREATE POLICY "Authenticated users can insert maintenance for their vehicles"
  ON maintenance FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = maintenance.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- Les utilisateurs authentifiés peuvent insérer des photos pour leurs véhicules
CREATE POLICY "Authenticated users can insert photos for their vehicles"
  ON vehicle_photos FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = vehicle_photos.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- 3. Vérifier que les politiques de sélection fonctionnent aussi avec l'auth anonyme
-- (Les politiques existantes devraient déjà fonctionner, mais on peut les recréer pour être sûr)

-- Vérifier que la politique de sélection permet bien de voir les véhicules de l'utilisateur anonyme
-- Si elle n'existe pas, la créer :
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'vehicles' 
    AND policyname = 'Users can view their own vehicles'
  ) THEN
    CREATE POLICY "Users can view their own vehicles"
      ON vehicles FOR SELECT
      USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);
  END IF;
END $$;

-- Message de confirmation
DO $$
BEGIN
  RAISE NOTICE 'Politiques RLS mises à jour avec succès !';
  RAISE NOTICE 'L''authentification anonyme devrait maintenant fonctionner.';
END $$;


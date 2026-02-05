-- Schéma de base de données Supabase pour l'application CarHistory
-- Exécutez ce script dans l'éditeur SQL de votre projet Supabase

-- Table des véhicules
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Note: user_id peut être NULL si vous voulez permettre les véhicules sans utilisateur
  -- Pour l'authentification anonyme, user_id sera automatiquement rempli
  name TEXT NOT NULL,
  subtitle TEXT,
  plate TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Personnel', 'Boulot', 'Autre')),
  status TEXT NOT NULL DEFAULT 'En ordre' CHECK (status IN ('En ordre', 'Révision à prévoir')),
  status_color TEXT NOT NULL DEFAULT 'green' CHECK (status_color IN ('green', 'orange')),
  purchase_date DATE,
  mileage TEXT,
  mileage_last_update TEXT,
  image_url TEXT,
  
  -- Fiche d'identité technique
  brand TEXT,
  model TEXT,
  year INTEGER,
  color TEXT,
  vin TEXT,
  motorization TEXT CHECK (motorization IN ('Essence', 'Diesel', 'Électrique', 'Hybride')),
  
  -- Gestion administrative
  vehicle_status TEXT CHECK (vehicle_status IN ('En service', 'En réparation', 'Vendu', 'Hors d\'usage')),
  insurance_expiry DATE,
  technical_control_expiry DATE,
  
  -- Performances et coûts
  average_consumption DECIMAL(5, 2),
  total_cost_of_ownership DECIMAL(10, 2),
  purchase_price DECIMAL(10, 2),
  
  -- Options de confort
  assigned_driver TEXT,
  notes TEXT,
  vehicle_type TEXT CHECK (vehicle_type IN ('berline', 'suv', 'utilitaire', 'moto', 'default')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('carte_grise', 'assurance', 'controle_technique')),
  name TEXT NOT NULL,
  expiry_date DATE,
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des entretiens
CREATE TABLE IF NOT EXISTS maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  mileage TEXT,
  status TEXT NOT NULL DEFAULT 'done' CHECK (status IN ('done', 'upcoming')),
  cost DECIMAL(10, 2),
  appointment_date TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des photos (optionnel, pour stocker les URLs des photos)
CREATE TABLE IF NOT EXISTS vehicle_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fonction pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers pour mettre à jour updated_at automatiquement
CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_maintenance_updated_at BEFORE UPDATE ON maintenance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Politiques RLS (Row Level Security)
-- Activez RLS sur toutes les tables
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_photos ENABLE ROW LEVEL SECURITY;

-- Politique : Les utilisateurs ne peuvent voir que leurs propres véhicules
CREATE POLICY "Users can view their own vehicles"
  ON vehicles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own vehicles"
  ON vehicles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own vehicles"
  ON vehicles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own vehicles"
  ON vehicles FOR DELETE
  USING (auth.uid() = user_id);

-- Politique : Les utilisateurs ne peuvent voir que les documents de leurs véhicules
CREATE POLICY "Users can view documents of their vehicles"
  ON documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = documents.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert documents for their vehicles"
  ON documents FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = documents.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update documents of their vehicles"
  ON documents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = documents.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete documents of their vehicles"
  ON documents FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = documents.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- Politique : Les utilisateurs ne peuvent voir que les entretiens de leurs véhicules
CREATE POLICY "Users can view maintenance of their vehicles"
  ON maintenance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = maintenance.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert maintenance for their vehicles"
  ON maintenance FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = maintenance.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update maintenance of their vehicles"
  ON maintenance FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = maintenance.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete maintenance of their vehicles"
  ON maintenance FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = maintenance.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

-- Politique : Les utilisateurs ne peuvent voir que les photos de leurs véhicules
CREATE POLICY "Users can view photos of their vehicles"
  ON vehicle_photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = vehicle_photos.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert photos for their vehicles"
  ON vehicle_photos FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = vehicle_photos.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete photos of their vehicles"
  ON vehicle_photos FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM vehicles
      WHERE vehicles.id = vehicle_photos.vehicle_id
      AND vehicles.user_id = auth.uid()
    )
  );


import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Gestion du CORS pour votre application mobile/web
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Vérifier que la requête contient une plaque
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Méthode non autorisée. Utilisez POST.' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 405 }
      );
    }

    const body = await req.json();
    const { plate } = body;

    if (!plate || typeof plate !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Le paramètre "plate" est requis et doit être une chaîne de caractères' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Nettoyage de la plaque (enlève espaces et tirets)
    const cleanPlate = plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

    if (cleanPlate.length < 4) {
      return new Response(
        JSON.stringify({ error: 'Format de plaque d\'immatriculation invalide' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Utilisation d'un moteur de recherche de pièces (Oscaro est très efficace pour le scrap)
    const targetUrl = `https://www.oscaro.com/Catalog/Vehicle/GetVehicle?licensePlate=${cleanPlate}`;

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://www.oscaro.com/"
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return new Response(
          JSON.stringify({ error: "Véhicule non trouvé pour cette plaque d'immatriculation" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404 }
        );
      }
      throw new Error(`Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    // Vérifier que les données sont valides
    if (!data || typeof data !== 'object') {
      throw new Error('Réponse invalide de l\'API Oscaro');
    }

    // Fonction helper pour parser l'année
    const parseYear = (yearValue: unknown): number | null => {
      if (!yearValue) return null;
      const parsed = parseInt(String(yearValue));
      return isNaN(parsed) ? null : parsed;
    };

    // Fonction helper pour parser les chevaux fiscaux
    const parseFiscalHorsepower = (hpValue: unknown): number | null => {
      if (!hpValue) return null;
      const parsed = parseInt(String(hpValue));
      return isNaN(parsed) ? null : parsed;
    };

    // On extrait les informations disponibles depuis Oscaro
    // Note: Oscaro peut retourner différentes structures selon le véhicule
    const result = {
      brand: data.brand || data.marque || data.Make || null,
      model: data.model || data.modele || data.Model || null,
      motorization: data.engine || data.motorisation || data.energy || data.energie || data.Engine || null,
      year: parseYear(data.year || data.annee || data.Year),
      color: data.color || data.couleur || data.Color || null,
      fiscalHorsepower: parseFiscalHorsepower(data.fiscalHorsepower || data.puissanceFiscale || data.cv || data.CV),
      vin: data.vin || data.VIN || data.numeroSerie || null,
      plate: cleanPlate,
      // Nom complet si disponible
      name: (data.brand || data.marque) && (data.model || data.modele) 
        ? `${data.brand || data.marque} ${data.model || data.modele}`.trim()
        : null
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('Erreur dans get-vehicle-info:', errorMessage);
    return new Response(
      JSON.stringify({ 
        error: errorMessage || 'Erreur lors de la récupération des informations du véhicule' 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
})
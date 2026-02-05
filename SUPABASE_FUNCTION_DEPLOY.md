# Déploiement de la fonction Supabase Edge Function

## Prérequis

1. **CLI Supabase installé** :
   ```bash
   npm install -g supabase
   ```

2. **Authentification Supabase** :
   ```bash
   supabase login
   ```

3. **Lier votre projet** :
   ```bash
   supabase link --project-ref votre-project-ref
   ```
   (Vous pouvez trouver votre `project-ref` dans l'URL de votre projet Supabase : `https://app.supabase.com/project/votre-project-ref`)

## Déploiement de la fonction

1. **Déployer la fonction** :
   ```bash
   supabase functions deploy get-vehicle-info
   ```

2. **Vérifier le déploiement** :
   ```bash
   supabase functions list
   ```

## Test de la fonction

### Test local (avec Supabase CLI)

1. **Démarrer Supabase localement** (optionnel, pour tester) :
   ```bash
   supabase start
   ```

2. **Tester la fonction localement** :
   ```bash
   supabase functions serve get-vehicle-info
   ```

3. **Tester avec curl** :
   ```bash
   curl -X POST http://localhost:54321/functions/v1/get-vehicle-info \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_ANON_KEY" \
     -d '{"plate": "AA123BB"}'
   ```

### Test depuis l'application

Une fois déployée, la fonction sera automatiquement accessible depuis votre application React Native via :

```typescript
const { data, error } = await supabase.functions.invoke('get-vehicle-info', {
  body: { plate: 'AA123BB' }
});
```

## Structure de la fonction

La fonction se trouve dans : `supabase/functions/get-vehicle-info/index.ts`

Elle :
- Accepte une requête POST avec `{ plate: "AA123BB" }`
- Nettoie et valide la plaque d'immatriculation
- Fait un appel à l'API Oscaro pour récupérer les informations
- Retourne les données formatées :
  ```json
  {
    "brand": "Tesla",
    "model": "Model 3",
    "year": 2023,
    "color": "Blanc",
    "motorization": "Électrique",
    "fiscalHorsepower": 6,
    "vin": "...",
    "name": "Tesla Model 3",
    "plate": "AA123BB"
  }
  ```

## Gestion des erreurs

La fonction gère plusieurs cas d'erreur :
- Plaque manquante ou invalide
- Véhicule non trouvé (404)
- Erreurs de connexion à l'API Oscaro
- Erreurs de parsing des données

## Variables d'environnement

Aucune variable d'environnement n'est nécessaire pour cette fonction, elle utilise directement l'API Oscaro.

## Notes importantes

⚠️ **Respect des conditions d'utilisation** :
- Cette fonction utilise l'API Oscaro pour récupérer des informations publiques
- Assurez-vous de respecter les conditions d'utilisation d'Oscaro
- Ne surchargez pas l'API avec trop de requêtes simultanées
- Considérez l'ajout d'un cache si vous avez beaucoup d'utilisateurs

## Mise à jour de la fonction

Pour mettre à jour la fonction après modification :

```bash
supabase functions deploy get-vehicle-info
```

## Logs

Pour voir les logs de la fonction :

```bash
supabase functions logs get-vehicle-info
```

Ou depuis le dashboard Supabase : **Edge Functions > get-vehicle-info > Logs**



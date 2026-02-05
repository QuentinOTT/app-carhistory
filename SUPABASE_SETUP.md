# Configuration Supabase pour CarHistory

Ce guide vous explique comment configurer Supabase pour votre application CarHistory.

## Étapes de configuration

### 1. Créer un projet Supabase

1. Allez sur [https://app.supabase.com](https://app.supabase.com)
2. Créez un compte ou connectez-vous
3. Cliquez sur "New Project"
4. Remplissez les informations de votre projet (nom, mot de passe de la base de données, région)
5. Attendez que le projet soit créé (cela peut prendre quelques minutes)

### 2. Créer les tables dans Supabase

1. Dans votre projet Supabase, allez dans l'éditeur SQL (SQL Editor dans le menu de gauche)
2. Ouvrez le fichier `app/lib/supabase-schema.sql` de ce projet
3. Copiez tout le contenu du fichier
4. Collez-le dans l'éditeur SQL de Supabase
5. Cliquez sur "Run" pour exécuter le script

Ce script va créer :
- La table `vehicles` (véhicules)
- La table `maintenance` (entretiens)
- La table `documents` (documents)
- La table `vehicle_photos` (photos des véhicules)
- Les politiques de sécurité RLS (Row Level Security)
- Les triggers pour mettre à jour automatiquement `updated_at`

### 3. Configurer les variables d'environnement

1. Dans votre projet Supabase, allez dans **Settings** > **API**
2. Vous trouverez deux valeurs importantes :
   - **Project URL** (ex: `https://xxxxx.supabase.co`)
   - **anon/public key** (une longue chaîne de caractères)

3. Créez un fichier `.env` à la racine de votre projet avec le contenu suivant :

```env
EXPO_PUBLIC_SUPABASE_URL=votre_url_supabase
EXPO_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_supabase
```

Remplacez `votre_url_supabase` et `votre_cle_anon_supabase` par les valeurs récupérées depuis Supabase.

**Important** : Ne commitez jamais le fichier `.env` dans Git ! Il contient des informations sensibles.

### 4. Activer l'authentification (REQUIS)

L'application supporte deux modes d'authentification :

#### A. Authentification anonyme (pour commencer rapidement)

1. Dans Supabase, allez dans **Authentication** > **Providers**
2. Activez le provider **"Anonymous"** (Authentification anonyme)
3. Sauvegardez les modifications

**Note** : L'authentification anonyme permet d'utiliser l'application sans créer de compte, mais les données peuvent être perdues si vous supprimez l'application.

#### B. Authentification par email (recommandé pour sauvegarder vos données)

1. Dans Supabase, allez dans **Authentication** > **Providers**
2. Activez le provider **"Email"** (Authentification par email)
3. Configurez les paramètres :
   - **Enable email confirmations** : Vous pouvez le désactiver pour les tests, ou l'activer pour la production
   - **Secure email change** : Recommandé de l'activer
4. Sauvegardez les modifications

**Important** : 
- L'authentification anonyme est nécessaire pour permettre l'utilisation de l'app sans compte
- L'authentification par email est recommandée pour sauvegarder vos données de manière permanente
- Vous pouvez activer les deux en même temps

**Pour créer un compte depuis l'application** :
1. Allez dans **Réglages** > **Sécurité**
2. Cliquez sur **"Créer un compte"**
3. Entrez votre email et un mot de passe (minimum 6 caractères)
4. Si la confirmation email est activée, vérifiez votre boîte mail
5. Une fois connecté, vos véhicules seront sauvegardés de manière permanente

### 5. Tester la connexion

1. Redémarrez votre serveur de développement Expo :
   ```bash
   npm start
   ```

2. L'application devrait maintenant se connecter à Supabase automatiquement
3. Si vous voyez des erreurs dans la console, vérifiez :
   - Que les variables d'environnement sont bien définies
   - Que le schéma SQL a été exécuté correctement
   - Que les politiques RLS sont correctement configurées

## Structure de la base de données

### Table `vehicles`
Contient toutes les informations sur les véhicules :
- Informations de base (nom, plaque, catégorie, etc.)
- Fiche d'identité technique (marque, modèle, année, VIN, etc.)
- Gestion administrative (statut, documents, assurances, etc.)
- Performances et coûts (consommation, TCO, prix d'achat)

### Table `maintenance`
Contient les entretiens de chaque véhicule :
- Titre et description
- Date et kilométrage
- Statut (fait ou à venir)
- Coût
- Date de rendez-vous (si pris)

### Table `documents`
Contient les documents administratifs des véhicules :
- Type de document (carte grise, assurance, contrôle technique)
- Nom du document
- Date d'expiration
- URL du fichier (si stocké)

### Table `vehicle_photos`
Contient les URLs des photos des véhicules

## Sécurité (RLS)

Les politiques Row Level Security (RLS) sont activées sur toutes les tables. Cela signifie que :
- Chaque utilisateur ne peut voir que ses propres véhicules
- Chaque utilisateur ne peut modifier que ses propres données
- Les données sont automatiquement filtrées par `user_id`

## Dépannage

### Erreur : "Unable to resolve @supabase/supabase-js" ou problèmes avec les modules ESM

Si vous rencontrez des erreurs de résolution de modules avec Supabase dans Expo :

1. **Vérifiez que les dépendances sont installées** :
   ```bash
   npm install @supabase/supabase-js react-native-url-polyfill
   ```

2. **Vérifiez que le fichier `metro.config.js` existe** à la racine du projet avec la configuration suivante :
   ```js
   const { getDefaultConfig } = require('expo/metro-config');
   const config = getDefaultConfig(__dirname);
   config.resolver = {
     ...config.resolver,
     sourceExts: [...config.resolver.sourceExts, 'mjs', 'cjs'],
     unstable_enablePackageExports: true,
   };
   module.exports = config;
   ```

3. **Redémarrez complètement le serveur Expo** :
   ```bash
   # Arrêtez le serveur (Ctrl+C)
   # Puis relancez-le
   npm start
   # Ou pour nettoyer le cache
   npm start -- --clear
   ```

4. **Vérifiez que le polyfill est importé** :
   - Le fichier `app/_layout.tsx` doit importer `'react-native-url-polyfill/auto'` en premier
   - Le fichier `app/lib/supabase.ts` doit aussi importer le polyfill avant `@supabase/supabase-js`

### Erreur : "Les clés Supabase ne sont pas configurées"
- Vérifiez que le fichier `.env` existe et contient les bonnes variables
- Redémarrez votre serveur de développement après avoir créé/modifié `.env`

### Erreur : "permission denied" ou "row-level security policy"
- Vérifiez que l'utilisateur est bien authentifié
- Vérifiez que les politiques RLS sont correctement configurées dans Supabase
- Vérifiez que le `user_id` correspond bien à l'utilisateur connecté

### Les données ne s'affichent pas
- Vérifiez que le schéma SQL a été exécuté correctement
- Vérifiez les logs dans la console de votre application
- Vérifiez les logs dans Supabase (Logs > Postgres Logs)

### Erreur avec "iceberg-js" ou autres dépendances Supabase
- Essayez de nettoyer le cache et réinstaller :
  ```bash
  rm -rf node_modules
  npm install
  npm start -- --clear
  ```
- Si le problème persiste, vous pouvez essayer une version spécifique de @supabase/supabase-js :
  ```bash
  npm install @supabase/supabase-js@2.39.0
  ```

## Support

Pour plus d'informations sur Supabase :
- Documentation : [https://supabase.com/docs](https://supabase.com/docs)
- Discord : [https://discord.supabase.com](https://discord.supabase.com)


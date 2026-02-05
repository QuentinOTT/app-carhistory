# Configuration de l'API pour la récupération automatique des informations véhicule

Cette fonctionnalité permet de récupérer automatiquement les informations d'un véhicule (marque, modèle, année, couleur, motorisation, chevaux fiscaux) à partir de sa plaque d'immatriculation.

## Options d'API disponibles

### Option 1: API SIVIN (AAA DATA) - Recommandée
- **Site**: https://www.aaa-data.fr/api-sivin/
- **Avantages**: 
  - Base de données de plus de 75 millions de véhicules
  - Informations techniques détaillées
  - API fiable et à jour
- **Inscription**: Gratuite avec plan de base
- **Documentation**: Disponible sur le site

### Option 2: API SIV (Gouvernement français)
- **Site**: https://www.api.gouv.fr/les-api/api_cartes_grises
- **Avantages**: 
  - API officielle du gouvernement
  - Données officielles et fiables
- **Inscription**: Gratuite, nécessite une inscription sur api.gouv.fr
- **Documentation**: https://www.api.gouv.fr/les-api/api_cartes_grises

### Option 3: API Plaque Immatriculation
- **Site**: https://www.api-plaque.com
- **Avantages**: 
  - API simple à utiliser
  - Résultats rapides
- **Inscription**: Nécessite une inscription (gratuite ou payante selon le plan)

## Configuration

### Étape 1: Obtenir une clé API

1. Choisissez l'une des APIs ci-dessus
2. Inscrivez-vous sur le site de l'API choisie
3. Obtenez votre clé API (généralement dans votre espace développeur)

### Étape 2: Configurer la clé API dans l'application

Créez ou modifiez le fichier `.env` à la racine du projet :

```env
# Pour l'API SIVIN (AAA DATA)
EXPO_PUBLIC_SIVIN_API_KEY=votre_cle_api_ici

# OU pour l'API SIV du gouvernement
EXPO_PUBLIC_SIV_API_KEY=votre_cle_api_ici
```

### Étape 3: Redémarrer l'application

Après avoir ajouté la clé API, redémarrez votre serveur de développement :

```bash
npm start
```

## Utilisation

1. Ouvrez l'application
2. Allez dans "Ajouter un véhicule"
3. Saisissez la plaque d'immatriculation (format: AA-123-BB)
4. Cliquez sur l'icône de recherche à côté du champ plaque
5. Les informations seront automatiquement remplies :
   - Marque
   - Modèle
   - Année
   - Couleur
   - Motorisation
   - Chevaux fiscaux (si disponible)

## Notes importantes

- **Format de plaque**: L'application accepte les formats français (AA-123-BB ou AA123BB)
- **Données récupérées**: Toutes les informations peuvent être modifiées manuellement après récupération
- **Sans clé API**: Si aucune clé API n'est configurée, vous pouvez toujours saisir les informations manuellement
- **Confidentialité**: Les plaques d'immatriculation sont envoyées uniquement à l'API choisie pour récupérer les informations publiques du véhicule

## Dépannage

### L'API ne retourne pas de données
- Vérifiez que votre clé API est correctement configurée dans le fichier `.env`
- Vérifiez que la clé API est valide et active
- Assurez-vous que le format de la plaque est correct
- Certaines plaques très récentes peuvent ne pas être dans la base de données

### Erreur de connexion
- Vérifiez votre connexion internet
- Vérifiez que l'API choisie est accessible
- Consultez la documentation de l'API pour vérifier les limites de taux

## Support

Pour toute question concernant les APIs :
- **API SIVIN**: Contactez le support sur https://www.aaa-data.fr
- **API SIV**: Consultez https://www.api.gouv.fr/les-api/api_cartes_grises
- **API Plaque**: Contactez le support sur https://www.api-plaque.com




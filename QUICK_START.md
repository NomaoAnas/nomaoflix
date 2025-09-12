# 🚀 Guide de Démarrage Rapide - Intégration TMDB

## Configuration en 3 étapes

### 1. Obtenez votre clé API TMDB

1. **Créez un compte** sur [themoviedb.org](https://www.themoviedb.org/signup)
2. **Confirmez votre email** 
3. **Allez dans Paramètres** → **API**
4. **Demandez une clé API** (gratuit, instantané)
5. **Copiez votre clé API**

### 2. Configurez votre projet

```bash
# 1. Ouvrez votre fichier .env à la racine du projet
# 2. Remplacez YOUR_TMDB_API_KEY_HERE par votre vraie clé

VITE_TMDB_API_KEY=votre_vraie_clé_api_ici
```

### 3. Redémarrez votre application

```bash
npm run dev
```

## ✅ Test de l'intégration

1. **Ouvrez** `test-tmdb.html` dans votre navigateur
2. **Entrez** votre clé API TMDB
3. **Testez** les différents endpoints
4. **Vérifiez** que les films et séries se chargent

## 🎯 Fonctionnalités disponibles

### Pages mises à jour
- ✅ **Accueil** - Contenu tendance, films populaires, séries
- ✅ **Films** - Films populaires, nouveautés, les mieux notés
- ✅ **Séries** - Séries populaires, tendances, les mieux notées  
- ✅ **Recherche** - Recherche globale avec filtres

### Nouvelles fonctionnalités
- 🔍 **Recherche en temps réel** avec debouncing
- 📱 **Interface responsive** optimisée
- ⚡ **États de chargement** avec spinners
- 🎭 **Gestion d'erreurs** gracieuse
- 🏷️ **Filtres par type** (films, séries)

## 🛠️ Dépannage rapide

### Problème : Aucun contenu ne s'affiche

**Solution :**
```bash
# 1. Vérifiez votre fichier .env
cat .env

# 2. Vérifiez que la variable commence par VITE_
VITE_TMDB_API_KEY=votre_clé

# 3. Redémarrez le serveur
npm run dev
```

### Problème : Erreur "API key not found"

**Solution :**
1. Assurez-vous que le fichier `.env` est à la **racine** du projet
2. La variable doit commencer par `VITE_` (obligatoire pour Vite)
3. Redémarrez complètement le serveur de développement

### Problème : Images ne se chargent pas

**Solution :**
- Désactivez temporairement votre bloqueur de publicité
- Vérifiez la console réseau (F12 → Network)
- Les images TMDB peuvent être bloquées par certains extensions

## 📊 Monitoring

### Console de développement
Ouvrez F12 → Console pour voir :
- ✅ Succès des appels API
- ❌ Erreurs éventuelles
- ⏱️ Temps de réponse

### Informations utiles
```javascript
// Dans la console navigateur, tapez :
console.log('API Key configurée:', import.meta.env.VITE_TMDB_API_KEY ? '✅ Oui' : '❌ Non');
```

## 🚀 Prêt !

Votre application NomaoFlix utilise maintenant l'API TMDB avec :
- **20 films populaires** sur la page d'accueil
- **20 séries populaires** 
- **Recherche** fonctionnelle
- **Données réelles** de films et séries

---

**Besoin d'aide ?** Consultez `TMDB_INTEGRATION.md` pour la documentation complète.

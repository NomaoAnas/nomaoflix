#!/bin/bash

echo
echo "================================================"
echo "  🎬 NomaoFlix - Démarrage avec intégration TMDB"
echo "================================================"
echo

# Vérifier si le fichier .env existe
if [ -f .env ]; then
    echo "✅ Fichier .env trouvé"
    if grep -q "VITE_TMDB_API_KEY" .env; then
        echo "✅ Variable TMDB API détectée"
    else
        echo "⚠️  Variable TMDB API manquante"
        echo
        echo "Pour utiliser l'API TMDB :"
        echo "1. Ajoutez VITE_TMDB_API_KEY=votre_clé dans le fichier .env"
        echo "2. Obtenez une clé sur https://www.themoviedb.org/settings/api"
        echo
    fi
else
    echo "⚠️  Fichier .env non trouvé"
    echo "Création du fichier .env avec template..."
    cat > .env << EOL
# Clé API TMDB - Remplacez par votre vraie clé
# Obtenez votre clé sur https://www.themoviedb.org/settings/api
VITE_TMDB_API_KEY=YOUR_TMDB_API_KEY_HERE

# Configuration optionnelle
VITE_TMDB_LANGUAGE=fr-FR
VITE_TMDB_REGION=FR
EOL
    echo
    echo "✅ Fichier .env créé avec template"
    echo "⚠️  N'oubliez pas de configurer votre clé TMDB !"
fi

echo
echo "🚀 Démarrage du serveur de développement..."
echo
echo "Fonctionnalités disponibles :"
echo "- Films et séries via API TMDB"
echo "- Recherche en temps réel"
echo "- Interface responsive"
echo "- Page de test : http://localhost:5173/test-tmdb.html"
echo
echo "📖 Documentation :"
echo "- README.md : Vue d'ensemble"
echo "- QUICK_START.md : Configuration rapide"
echo "- TMDB_INTEGRATION.md : Documentation complète"
echo

npm run dev

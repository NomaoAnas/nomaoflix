@echo off
echo.
echo ================================================
echo  🎬 NomaoFlix - Demarrage avec integration TMDB
echo ================================================
echo.

REM Vérifier si le fichier .env existe
if exist .env (
    echo ✅ Fichier .env trouve
    findstr /i "VITE_TMDB_API_KEY" .env >nul
    if %errorlevel%==0 (
        echo ✅ Variable TMDB API detectee
    ) else (
        echo ⚠️  Variable TMDB API manquante
        echo.
        echo Pour utiliser l'API TMDB :
        echo 1. Ajoutez VITE_TMDB_API_KEY=votre_cle dans le fichier .env
        echo 2. Obtenez une cle sur https://www.themoviedb.org/settings/api
        echo.
    )
) else (
    echo ⚠️  Fichier .env non trouve
    echo Creation du fichier .env avec template...
    echo # Cle API TMDB - Remplacez par votre vraie cle > .env
    echo # Obtenez votre cle sur https://www.themoviedb.org/settings/api >> .env
    echo VITE_TMDB_API_KEY=YOUR_TMDB_API_KEY_HERE >> .env
    echo. >> .env
    echo # Configuration optionnelle >> .env
    echo VITE_TMDB_LANGUAGE=fr-FR >> .env
    echo VITE_TMDB_REGION=FR >> .env
    echo.
    echo ✅ Fichier .env cree avec template
    echo ⚠️  N'oubliez pas de configurer votre cle TMDB !
)

echo.
echo 🚀 Demarrage du serveur de developpement...
echo.
echo Fonctionnalites disponibles :
echo - Films et series via API TMDB
echo - Recherche en temps reel
echo - Interface responsive
echo - Page de test : http://localhost:5173/test-tmdb.html
echo.
echo 📖 Documentation :
echo - README.md : Vue d'ensemble
echo - QUICK_START.md : Configuration rapide
echo - TMDB_INTEGRATION.md : Documentation complete
echo.

npm run dev

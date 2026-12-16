# NomaoFlix

Une plateforme de streaming de démonstration : catalogue de films et de séries alimenté par l'API TMDB, sur le web et sur mobile.

Projet personnel, conçu et développé seul · [nomaoflix.vercel.app](https://nomaoflix.vercel.app)

![Accueil du site](docs/screenshots/web-accueil.png)

## But du projet

Reproduire l'expérience d'une vraie plateforme de streaming, de la page d'accueil à la fiche d'un film, avec des données réelles et à jour. L'objectif est de travailler une interface riche et fluide, la consommation d'une API externe, et le partage d'une même identité visuelle entre un site et une application mobile.

## Ce que fait l'application

- accueil avec film à l'affiche, Top 10 et rangées par catégorie ;
- catalogues de films et de séries, avec tri et filtres par genre ;
- fiche détaillée : synopsis, distribution, bande-annonce ;
- recherche, « Ma liste » et profil ;
- application mobile avec les mêmes contenus et le même design.

La lecture vidéo, les comptes et les paiements sont simulés : c'est une démonstration, pas un service de streaming.

## Aperçu

| Recherche | Connexion |
|---|---|
| ![Recherche](docs/screenshots/web-recherche.png) | ![Connexion](docs/screenshots/web-connexion.png) |

### Application mobile

<p align="center">
  <img src="docs/screenshots/app-accueil.png" alt="Accueil" width="180">
  <img src="docs/screenshots/app-films.png" alt="Films" width="180">
  <img src="docs/screenshots/app-detail.png" alt="Fiche d'un film" width="180">
  <img src="docs/screenshots/app-recherche.png" alt="Recherche" width="180">
</p>
<p align="center">Accueil · Films · Fiche · Recherche</p>

## Technologies

- **Web** : React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query
- **Mobile** : React Native, Expo (iOS, Android)
- **Données** : API TMDB
- **Déploiement** : Vercel

Installation et structure du projet : [docs/DEVELOPPEMENT.md](docs/DEVELOPPEMENT.md)

## Crédits

Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB. Les affiches, images et informations sur les films appartiennent à leurs ayants droit.

## Auteur

Hamissou Nomao Anas · [LinkedIn](https://www.linkedin.com/in/hamissou-anas) · [GitHub](https://github.com/NomaoAnas) · [Site personnel](https://nomao.vercel.app)

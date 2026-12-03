# JH MADA OFISIALY — Plateforme professionnelle 2.0

## Ce qui a été ajouté
- Inscription et connexion client par e-mail / mot de passe avec Supabase Auth.
- Enregistrement des demandes de projets dans la base de données.
- Tableau de bord client avec historique et statut des commandes.
- Espace administrateur : consultation des commandes et mise à jour du statut.
- Politiques RLS pour limiter les accès aux données.

## Activation obligatoire (à faire une seule fois)
1. Créez un projet sur https://supabase.com/.
2. Dans Supabase > SQL Editor, exécutez le fichier `supabase-schema.sql` en entier.
3. Ouvrez `supabase-config.js` et remplacez `VOTRE-PROJET` et `VOTRE_CLE_ANON_OU_PUBLISHABLE` par le Project URL et la clé publique (anon/publishable) de Supabase.
4. Dans Authentication > URL Configuration, ajoutez l’adresse Vercel du site dans Site URL et Redirect URLs.
5. Déployez le dossier du site sur Vercel.
6. Créez votre propre compte depuis « Espace client ». Dans SQL Editor, exécutez ensuite la commande d’attribution du rôle admin indiquée à la fin de `supabase-schema.sql`, en remplaçant l’adresse e-mail.

## Sécurité
- La clé publique Supabase est prévue pour être utilisée dans le navigateur ; les règles RLS protègent les données.
- Ne mettez jamais la clé `service_role` dans `supabase-config.js`, dans GitHub public ou dans le navigateur.
- Le rôle administrateur doit être attribué uniquement depuis l’éditeur SQL Supabase par le propriétaire du projet.
- Le système de paiement n’est pas encore connecté : cette version permet le suivi des commandes, pas l’encaissement automatique. Ajoutez une intégration de paiement sécurisée avant d’accepter des paiements en ligne.

## Limite de livraison
Le code est préparé, mais les comptes réels et la synchronisation ne fonctionneront qu’après création/configuration du projet Supabase avec vos propres identifiants. Aucun identifiant privé n’a été inventé ou intégré.


## Mise à jour Premium 2.1
- Accueil, Expertises, Réalisations, Tarifs, Méthode, FAQ et Contact enrichis.
- À propos, Mentions légales et Confidentialité accessibles depuis le pied de page.
- Espace client accessible depuis le bouton principal de navigation.
- Couleur d'accent distincte pour chaque rubrique, y compris les pages légales.
- Ajout de détails sur les prestations, les étapes de travail, les livrables, les questions fréquentes et la demande de devis.
- Les exemples du portfolio restent explicitement identifiés comme des concepts, pas comme des projets clients réels.

## Publication
Déployez le contenu du dossier `J-H-main` sur votre hébergeur Vercel. Conservez ensemble `index.html`, `style.css`, `script.js`, `market-pricing.js`, `supabase-config.js`, `supabase-schema.sql` et le dossier `assets`.

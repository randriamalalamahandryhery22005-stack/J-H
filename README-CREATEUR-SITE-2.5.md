# JH MADA — Créateur de site Web et flux APK (2.5)

## Fonctionnement côté client
1. Le client ouvre **Espace client > Créer mon site**.
2. Il renseigne le nom, l'activité, le titre, la présentation, la couleur et les sections.
3. **Générer l’aperçu et le code** crée une page HTML autonome, visible dans l'aperçu.
4. Il peut télécharger son HTML ou choisir **Envoyer le code à l’administrateur**.
5. Le site crée une commande et transmet le code source dans le stockage privé Supabase.

## Traitement côté administrateur
1. Ouvrir **Espace administrateur > Codes sources générés par les clients**.
2. Télécharger le fichier HTML correspondant à la commande.
3. Pour une commande Site Web, compléter/tester le code puis livrer le fichier final (.html ou .zip) via **Livrer un site ou une application**.
4. Pour une commande APK, utiliser ce HTML comme base, réaliser l'application Android (WebView/Capacitor ou autre chaîne de build), signer et tester l'APK, puis téléverser le fichier `.apk` dans la livraison de la même commande.
5. Le client récupère le livrable dans **Espace client > Livraisons**.

## Configuration Supabase requise
- Conserver les schémas 2.4 déjà appliqués.
- Exécuter `supabase-schema-site-builder-2.5.sql` dans Supabase SQL Editor.
- Le script crée la table `jh_source_projects`, le bucket privé `jh-source-code` et les règles RLS / Storage.
- Vérifier que le compte administrateur possède `profiles.role = 'admin'`.
- Activer Realtime sur `jh_source_projects` si l'actualisation instantanée de la liste admin est souhaitée. Le rechargement manuel via reconnexion reste possible.

## Limites à connaître
- Le générateur produit actuellement un **site vitrine HTML autonome** à partir des champs et sections sélectionnés. Il ne génère pas automatiquement un backend, un domaine, une boutique avec paiement, une base de données ni une APK compilée.
- Le client peut prévisualiser et télécharger le HTML. La livraison finale reste soumise à l'étude, au devis, au paiement validé et au travail de finalisation de l'administrateur.
- La conversion en APK n'est pas effectuée dans le navigateur : l'administrateur télécharge le code source, construit et teste l'APK, puis le livre dans l'espace client.
